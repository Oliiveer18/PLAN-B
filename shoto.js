const {chromium}=require('/opt/npm-tools/node_modules/playwright');
(async()=>{
 const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
 const ctx=await b.newContext({viewport:{width:844,height:390},deviceScaleFactor:3,isMobile:true,hasTouch:true});
 const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.goto('http://localhost:8765/index.html');await p.waitForTimeout(1000);
 await p.click('#btnNew');await p.waitForTimeout(300);await p.click('.modal .btn');await p.waitForTimeout(400);
 await p.click('.card >> nth=0');await p.click('.hubfoot .btn.pink');await p.waitForTimeout(6500);
 await p.click('#btnView');await p.waitForTimeout(300);
 p.on('console',m=>console.log('C:',m.text()));await p.evaluate(()=>{const s=window.__planb.sim;const t=s.thieves[0];window.__planb.rend&&(window.__planb.rend.selId=t.id);console.log(s.order(t.id,270,135));});
 for(let i=0;i<4;i++){await p.waitForTimeout(1800);await p.screenshot({path:'o_'+i+'.png'});}
 page=0;console.log(errs.slice(0,4));await b.close()})();
