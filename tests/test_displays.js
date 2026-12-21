/* Integration regression: map footprints, reachable approach and real manual looting. */
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const ctx={console};ctx.globalThis=ctx;vm.createContext(ctx);
for(const f of ['data','sim'])vm.runInContext(fs.readFileSync(path.join(__dirname,'..','js',f+'.js'),'utf8'),ctx);
const G=ctx.G, TS=G.TS;
const create=()=>G.createSim({target:0,style:'rapido',seed:13,crew:['kay'],gear:{},notoriety:0,upgrades:{}});
const s=create(), cases=s.objs.filter(o=>o.ch==='C');
assert.equal(cases.length,8);
assert.equal(cases.filter(o=>o.variant==='vertical').length,4);
assert.equal(cases.filter(o=>o.variant==='horizontal').length,3);
assert.equal(cases.filter(o=>o.variant==='pedestal').length,1);
assert.equal(s.tiles.flat().filter(ch=>ch==='c').length,3);
assert.equal(cases.reduce((v,o)=>v+o.def.value,0),G.LOOT.C.value*8);
for(const c of cases){
 assert.equal(G.simSolidT(s,c.tx,c.ty),true);
 assert.equal(s.tiles[c.ty][c.tx+1]==='c',c.span===2);
 assert.ok(s.path(20.5*TS,14.5*TS,(c.tx+.5)*TS,(c.ty+1.5)*TS,0,true),c.variant+' front unreachable');
 // Each fresh simulation is advanced with the real order and looting methods.
 const sim=create(), o=sim.objs.find(it=>it.tx===c.tx&&it.ty===c.ty);
 const th=sim.thieves[0]; sim.phase='heist'; sim.panel.done=true; sim.panelOff=true;
 th.x=(c.tx+.5)*TS; th.y=(c.ty+1.5)*TS;
 const center=G.lootCenterX(o);
 assert.equal(sim.order('kay',center,(o.ty+.5)*TS),'Va a por el botín');
 assert.equal(th.task.ref,o);
 assert.equal(th.orderTgt[0],center);
 for(let i=0;i<30*15&&!o.taken;i++)sim.update(1/30);
 assert.equal(o.taken,true,c.variant+' not looted');
 assert.ok(Number.isFinite(o.takenT));
 assert.ok(th.bag.some(item=>item.value===G.LOOT.C.value));
 if(c.span===2){
   const other=create(), ot=other.objs.find(it=>it.tx===c.tx&&it.ty===c.ty);
   other.phase='heist';
   assert.equal(other.order('kay',(c.tx+1.5)*TS,(c.ty+.5)*TS),'Va a por el botín');
   assert.equal(other.thieves[0].task.ref,ot);
 }
}
console.log('8/8 display targets reachable, targeted and looted; 3/3 horizontal second tiles select the same object; original total loot preserved.');
