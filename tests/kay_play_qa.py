"""Optional Chromium smoke test. Requires Playwright and Chromium."""
import shutil
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread

from playwright.sync_api import sync_playwright


def check(page, base):
    errors = []
    page.on("pageerror", lambda exc: errors.append(str(exc)))
    page.on("response", lambda r: errors.append(r.url) if r.status >= 400 else None)
    for name in ("index", "editor", "aim", "heist", "play"):
        page.goto(f"{base}/tools/kay/{name}.html")
        page.wait_for_function("document.querySelector('canvas') !== null")
        page.wait_for_timeout(400)
        assert not errors, (name, errors)
    page.wait_for_function("document.querySelector('#goal').textContent.includes('Diamante')")
    result = page.evaluate("""() => {
      let pad = {connected:true, mapping:'standard', axes:[1,0,0,0], buttons:[]};
      Object.defineProperty(navigator,'getGamepads',{value:()=>[pad]});
      function tick(count) {
        for(let i=0;i<count;i++){
          update(1/60,controls());
          if(i%12===0)draw(i/60);
        }
      }
      pad.buttons[7]={pressed:true};
      function check(ok, label){if(!ok)throw Error(label)}
      tick(1);
      check(player.run===0,'R2 must not sprint');
      pad.buttons[10]={pressed:true};
      tick(1);
      pad.buttons[10]={pressed:false};
      tick(15);
      check(player.run===1,'L3 click must latch');
      pad.axes=[0,-1,0,0];
      tick(1);
      check(player.view==='back'&&player.y<267,'up');
      pad.axes=[0,1,0,0];
      tick(1);
      check(player.view==='front'&&player.y===267,'immediate reversal');
      pad.buttons[6]={pressed:true};
      pad.axes=[-1,0,1,0];
      const start=player.x;
      tick(12);
      check(player.x<start&&player.lookX===1&&!sprintLatch,'backpedal');
      pad.axes=[-1,0,0,0];
      tick(1);
      check(player.lookX===1,'L2 heading lock');
      for(const sign of [-1,1]){
        pad.axes=[1,0,0,sign];
        tick(1);
        check(player.lookY===sign&&player.view===(sign<0?'back':'front'),'vertical aim');
      }
      pad.buttons[6]={pressed:false};
      pad.axes=[1,0,0,0];
      tick(1);
      check(player.lookX===1,'resume movement heading');
      pad.buttons[10]={pressed:true};
      tick(15);
      pad.axes=[0,0,0,0];
      tick(15);
      check(!sprintLatch&&player.run===0,'stop clears sprint');
      restart();
      pad.axes=[1,0,0,0];
      pad.buttons[10]={pressed:false};
      tick(1);
      pad.buttons[10]={pressed:true};
      tick(145);
      pad.buttons[10]={pressed:false};
      const states=[near(player)];
      pad.axes=[0,0,.8,-.4];
      tick(20);
      states.push(player.raise);
      pad.axes=[0,0,0,0];
      pad.buttons[0]={pressed:true};
      tick(45);
      states.push(player.state);
      tick(310);
      states.push(player.state);
      pad.axes[0]=-1;
      pad.buttons[10]={pressed:true};
      tick(190);
      states.push(player.state);
      pad=null;
      tick(1);
      states.push(connected);
      restart();
      return states;
    }""")
    assert result == [True, 1, "rob", "escape", "done", False], result
    session = page.context.new_cdp_session(page)

    def move(offset, condition):
        box = page.locator("#move").bounding_box()
        x, y = box["x"] + box["width"]/2, box["y"] + box["height"]/2
        for kind, delta in (("touchStart", 0), ("touchMove", offset)):
            session.send("Input.dispatchTouchEvent", {
                "type": kind, "touchPoints": [{"x": x+delta, "y": y}]})
        page.wait_for_function(condition)
        session.send("Input.dispatchTouchEvent", {"type": "touchEnd", "touchPoints": []})

    move(40, "!document.querySelector('#use').disabled")
    page.locator("#use").tap()
    page.wait_for_function("player.state==='escape'")
    move(-40, "player.state==='done'")
    assert not errors, errors
    print("Kay v21.1 OK · Chromium · simulated gamepad and touch")


if __name__ == "__main__":
    root = Path(__file__).resolve().parents[1]
    handler = partial(SimpleHTTPRequestHandler, directory=root)
    with ThreadingHTTPServer(("127.0.0.1", 0), handler) as server, sync_playwright() as pw:
        Thread(target=server.serve_forever, daemon=True).start()
        browser = pw.chromium.launch(executable_path=shutil.which("chromium"))
        try:
            check(browser.new_page(viewport={"width": 844, "height": 390}, has_touch=True),
                  f"http://127.0.0.1:{server.server_port}")
        finally:
            browser.close()
            server.shutdown()
