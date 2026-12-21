/* Actual simulation rescue integration: timestamps and animation use the existing action. */
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const ctx={console};ctx.globalThis=ctx;vm.createContext(ctx);
for(const f of ['data','sim','visual_config','kay_atlas','kay_hd_atlas','equipment','sprites'])vm.runInContext(fs.readFileSync(path.join(__dirname,'..','js',f+'.js'),'utf8'),ctx);
const G=ctx.G,s=G.createSim({target:0,style:'sigilo',seed:13,crew:['kay','vega'],gear:{},notoriety:0,upgrades:{}});
s.phase='heist';s.panel.done=true;s.panelOff=true;s.staff=[];s.guards=[];s.cams=[];
const [kay,vega]=s.thieves;
Object.assign(kay,{x:205,y:145,mask:true,state:'down',hp:0,downT:-2,face:Math.PI/2});
Object.assign(vega,{x:211,y:145,mask:true,state:'idle',face:Math.PI,think:2});
assert.equal(s.order('vega',kay.x,kay.y),'Va a ayudar');
let gettingUp=false,unconscious=false,actualWork=false;
for(let i=0;i<150&&kay.state==='down';i++){
 s.update(1/30);
 const w=vega.work,progress=vega.state==='work'&&w?.kind==='revive'&&w.tgt===kay?w.prog:0;
 if(progress>0)actualWork=true;
 const p=G.kayPose({masked:true,face:kay.face,state:kay.state,simT:s.t,downAge:s.t-kay.downT,revivedAge:s.t-kay.revivedT,rescueProgress:progress});
 if(p.state==='down')unconscious=true;
 if(p.state==='gettingUp'&&kay.state==='down'){gettingUp=true;assert.ok(progress>=.74);assert.equal(kay.x,205);assert.equal(kay.y,145);}
}
assert.ok(actualWork&&unconscious&&gettingUp);assert.notEqual(kay.state,'down');assert.equal(kay.hp,kay.maxHp*.4);assert.ok(Number.isFinite(kay.revivedT));
assert.ok(s.t-kay.revivedT<.04);assert.equal(G.kayPose({masked:true,state:'idle',face:kay.face,revivedAge:s.t-kay.revivedT}).state,'gettingUp');
console.log('Real rescue: existing rescue order completes, HP restored to 40%, get-up during actual final revive phase, same position; visual timestamp recorded.');
