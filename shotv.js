const {chromium}=require('/opt/npm-tools/node_modules/playwright');
(async()=>{
 const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
 const ctx=await b.newContext({viewport:{width:844,height:390},deviceScaleFactor:3,isMobile:true,hasTouch:true});
 const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.goto('http://localhost:8765/index.html');await p.waitForTimeout(1000);
 await p.click('#btnNew');await p.waitForTimeout(300);await p.click('.modal .btn');await p.waitForTimeout(400);
 await p.click('.card >> nth=0');await p.click('.hubfoot .btn.pink');await p.waitForTimeout(6500);
 await p.click('#btnView');await p.waitForTimeout(300);
 await p.evaluate(()=>{const s=window.__planb.sim;const C=s.objs.filter(o=>o.ch==='C'&&o.ty===13&&o.tx>20);C[0].taken=true;C[0].takenT=s.t-0.4;C[1].taken=true;C[1].takenT=-9;});
 for(let i=0;i<3;i++){await p.waitForTimeout(60);await p.screenshot({path:'v_'+i+'.png'});}
 console.log(errs.slice(0,4));await b.close()})();
