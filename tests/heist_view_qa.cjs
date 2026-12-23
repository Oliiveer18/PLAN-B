/* QA opcional de «Vista: Atraco» en el juego real: node tests/heist_view_qa.cjs (requiere playwright). */
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path'), assert = require('node:assert/strict');
(async () => {
  const root = path.join(__dirname, '..'), out = path.join(root, 'docs', 'qa', 'vista_atraco'); fs.mkdirSync(out, { recursive: true });
  const types = { '.html': 'text/html', '.js': 'text/javascript', '.png': 'image/png', '.css': 'text/css', '.woff2': 'font/woff2' };
  const srv = http.createServer((q, r) => { let u = decodeURIComponent(q.url.split('?')[0]); if (u === '/') u = '/index.html'; fs.readFile(path.join(root, u), (e, d) => { if (e) { r.statusCode = 404; return r.end(); } r.setHeader('content-type', types[path.extname(u)] || ''); r.end(d); }); }).listen(0);
  const b = await chromium.launch();
  for (const [w, h, tag, target, expected] of [[844, 390, 'movil', 0, 'ATRACO'], [667, 375, 'movil_pequeno', 0, 'ATRACO'], [390, 844, 'vertical', 0, 'SEGUIR'], [1280, 800, 'escritorio', 0, 'ATRACO'], [844, 390, 'casino', 1, 'ATRACO'], [844, 390, 'banco', 2, 'ATRACO']]) {
    const p = await b.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: tag === 'escritorio' ? 1 : 2, hasTouch: true, serviceWorkers: 'block' }), errs = [];
    p.on('pageerror', e => errs.push(e.message)); p.on('console', m => m.type() === 'error' && errs.push(m.text()));
    await p.goto(`http://localhost:${srv.address().port}/`); await p.waitForFunction(() => window.__planb); await p.waitForTimeout(600);
    await p.evaluate(t => { __planb.hub(); __planb.save.target = t; __planb.save.money = 50000; __planb.startHeist(); }, target);
    await p.waitForFunction(() => __planb.sim.phase === 'heist', null, { timeout: 30000 }); await p.waitForTimeout(600);
    assert.equal(await p.textContent('#btnView'), 'VISTA: ' + expected, tag);
    assert.equal(await p.evaluate(() => document.documentElement.scrollWidth - innerWidth), 0, tag);
    await p.click('.speed .btn[data-sp="0"]'); await p.click('#cm_kay'); await p.waitForTimeout(2200);
    await p.screenshot({ path: path.join(out, tag + '.jpg'), type: 'jpeg', quality: 85 });
    if (tag === 'movil') {
      /* toque real: la casilla bajo el dedo es la que recibe la orden, con y sin lupa */
      const tap = (tx, ty) => p.evaluate(([tx, ty]) => {
        const c = document.getElementById('screen'), r = c.getBoundingClientRect(), st = r;
        const s = __planb.sim, box = { t: document.querySelector('#game .gtop').getBoundingClientRect().bottom - st.top, l: document.getElementById('crewRow').getBoundingClientRect().right - st.left, r: st.right - document.querySelector('#game .ctrls').getBoundingClientRect().left };
        const x0 = 75, x1 = 360, y0 = 37, y1 = 190; /* encuadre de la joyería en unidades de mundo */
        const sc = Math.min((st.width - box.l - box.r) / (x1 - x0), (st.height - box.t) / (y1 - y0));
        const x = st.left + box.l + (st.width - box.l - box.r) / 2 + (tx - (x0 + x1) / 2) * sc, y = st.top + box.t + (st.height - box.t) / 2 + (ty - (y0 + y1) / 2) * sc;
        c.dispatchEvent(new PointerEvent('pointerdown', { clientX: x, clientY: y, bubbles: true, cancelable: true }));
        const k = s.thieves.find(t => t.id === 'kay'); return { tgt: k.orderTgt, manual: k.manual };
      }, [tx, ty]);
      const got = await tap(160, 95);
      assert.ok(got.manual && Math.hypot(got.tgt[0] - 160, got.tgt[1] - 95) < 3, 'orden en la casilla tocada ' + JSON.stringify(got));
      await p.click('#btnLupa'); await p.waitForTimeout(300);
      await p.screenshot({ path: path.join(out, 'movil_lupa.jpg'), type: 'jpeg', quality: 85 });
    }
    const seen = []; for (let i = 0; i < 4; i++) { await p.click('#btnView'); seen.push((await p.textContent('#btnView')).slice(7)); }
    assert.deepEqual([...seen].sort(), ['ATRACO', 'CERCA', 'SEGUIR', 'TODO'], tag);
    assert.deepEqual(errs, [], tag); await p.close(); console.log(tag, 'OK');
  }
  await b.close(); srv.close();
})().catch(e => { console.error(e); process.exit(1); });
