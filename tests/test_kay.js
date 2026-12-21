/* State, direction, timing and fallback coverage for Kay's original HD atlas. */
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const ctx={console};ctx.globalThis=ctx;vm.createContext(ctx);
for(const f of ['data','visual_config','kay_atlas','kay_hd_atlas','equipment','sprites'])vm.runInContext(fs.readFileSync(path.join(__dirname,'..','js',f+'.js'),'utf8'),ctx);
const G=ctx.G,m=G.KAY_HD_ATLAS;
assert.equal(Object.keys(m.sprites).length,75);
assert.equal(G.kayHDReady(),false);
G.SPR.kayHD={complete:true,naturalWidth:m.size[0],naturalHeight:m.size[1]};
assert.equal(G.kayHDReady(),true);
// Native equipment pixels are exercised in Canvas QA; stub their blitter here.
let attachmentDraws=[];G.drawEquipmentSprite=(c,item,variant,x,y)=>{attachmentDraws.push({item,variant,x,y});return true};
const cases=[
 [{state:'idle'},'idle'],
 [{state:'move',walk:0},'walk'],
 [{state:'move',walk:7,alarm:true},'run'],
 [{state:'idle',work:true,workKind:'hack',workTime:.4},'work'],
 [{state:'idle',work:true,workKind:'lock',workTime:.4},'work'],
 [{state:'idle',work:true,workKind:'quiet',workTime:.4},'work'],
 [{state:'idle',work:true,workKind:'drill',workTime:.4},'work'],
 [{state:'idle',work:true,workKind:'smash',workTime:.1},'smash'],
 [{state:'idle',smashAge:.04},'smash'],
 [{state:'idle',work:true,workKind:'revive',workTime:1},'revive'],
 [{state:'idle',pickupAge:.12},'pickup'],
 [{state:'fight'},'aim'],
 [{state:'fight',shotAge:.07},'fire'],
 [{state:'idle',hurtAge:.15},'hurt'],
 [{state:'down',downAge:.07},'down'],
 [{state:'down',downAge:.23},'down'],
 [{state:'down',downAge:.8},'down'],
 [{state:'down',downAge:2,rescueProgress:.90},'gettingUp'],
 [{state:'idle',revivedAge:.08},'gettingUp'],
 [{state:'idle',revivedAge:.20},'gettingUp'],
 [{state:'idle',revivedAge:.28},'gettingUp'],
 [{state:'move',walk:0,revivedAge:.08},'walk'],
 [{state:'fight',gun:true,revivedAge:.08},'aim'],
 [{state:'dead',downAge:20},'dead'],
 [{state:'cowered'},'cowered']
];
for(const face of [Math.PI/2,0,-Math.PI/2,Math.PI])for(const [extra,state] of cases){
 const o={x:150,y:110,masked:true,face,simT:10,...extra};
 const p=G.kayPose(o);assert.equal(p.state,state);assert.ok(m.sprites[p.key]);
 attachmentDraws=[];let draws=0;const c={save(){},restore(){},setTransform(){},translate(){},scale(){},fillRect(){},drawImage(){draws++}};
 assert.equal(G.drawKayHD(c,o),true);assert.equal(draws,1);assert.equal(attachmentDraws.length,G.kayEquipmentLayers(o,p).length);
}
for(const face of [Math.PI/2,0,-Math.PI/2])for(const masked of [true,false]){
 const p=G.kayPose({face,masked,state:'idle',simT:3.72});assert.ok(m.sprites[p.key]);if(face!==-Math.PI/2)assert.equal(p.blink,true);
}
const p1=G.kayPose({face:Math.PI/2,masked:true,state:'move',walk:0,simT:0}),p2=G.kayPose({face:Math.PI/2,masked:true,state:'move',walk:6.4,simT:0});
assert.notEqual(p1.key,p2.key);assert.notEqual(p1.flip,p2.flip);
const base={face:Math.PI/2,masked:true,state:'idle',simT:3};
assert.deepEqual(G.kayPose({...base,T:1}),G.kayPose({...base,T:500})); // pause/speed follows sim
assert.equal(G.kayPose({face:0,masked:false,state:'move'}),null); // legacy fallback outside normal heist loop
for(const dir of ['front','side','back'])for(const action of ['collapse','down','getup','dead']){
 const e=m.sprites[dir+'_'+action];assert.equal(e.sheet,'recovery');assert.equal(Object.keys(e.sockets).length,0);
}
for(const face of [Math.PI/2,0,-Math.PI/2,Math.PI]){
 const o={masked:true,state:'down',face,bag:3,downAge:0};
 const ph=[.05,.20,.44,1.3].map(downAge=>G.kayPose({...o,downAge}));
 assert.ok(ph[0].key.endsWith('_hurt'));assert.ok(ph[1].key.endsWith('_collapse'));assert.ok(ph[2].key.endsWith('_down'));assert.ok(ph[3].key.endsWith('_down'));
 assert.notEqual(ph[2].scaleY,ph[3].scaleY);
 const dead={...o,state:'dead'};assert.deepEqual(G.kayPose({...dead,simT:10,downAge:1}),G.kayPose({...dead,simT:99,downAge:100}));
 for(const q of [dead,{...o,downAge:2,rescueProgress:.9},{...o,state:'idle',revivedAge:.1}])assert.equal(G.kayEquipmentLayers(q,G.kayPose(q)).length,0);
 assert.equal(G.kayPose({...o,downAge:3,rescueProgress:.73}).state,'down');
 assert.equal(G.kayPose({...o,downAge:3,rescueProgress:.75}).state,'gettingUp');
}
for(const dir of ['front','side','back'])for(const action of ['aim','fire','smash_ready']){
 const e=m.sprites[dir+'_'+action];assert.equal(e.sheet,'modular_hands');assert.ok(e.sockets.hand);
}
for(const face of [Math.PI/2,0,-Math.PI/2,Math.PI]){
 const o={masked:true,state:'fight',face,bag:2},p=G.kayPose(o);
 const a=G.kayEquipmentLayers(o,p),b=G.kayEquipmentLayers({...o,weaponVisual:'compact'},p),n=G.kayEquipmentLayers({...o,equipment:{hand:null,bag:false}},p);
 assert.equal(a.find(i=>i.item==='pistol').socket,b.find(i=>i.item==='compact').socket);
 assert.equal(n.length,0);assert.equal(a.filter(i=>i.item==='bag').length,1);
 assert.equal(a.find(i=>i.item==='pistol').order,p.dir==='back'?'under':'over');
 const down={...o,state:'down',downAge:1};assert.equal(G.kayEquipmentLayers(down,G.kayPose(down)).length,0);
 const idle={...o,state:'idle',gun:false,bag:0};assert.equal(G.kayEquipmentLayers(idle,G.kayPose(idle)).length,0);
 for(const [kind,id] of [['hack','scanner'],['lock','pick'],['drill','drill'],['smash','hammer'],['quiet',null],['revive',null]]){
  const task={...o,bag:0,state:'idle',work:true,workKind:kind,workTime:.1};const ls=G.kayEquipmentLayers(task,G.kayPose(task));assert.equal(ls[0]?.item||null,id);
 }
}
for(const [id,variants] of Object.entries(G.EQUIPMENT_SPRITES))for(const [name,v] of Object.entries(variants)){
 assert.ok(v.rows.length&&v.pivot.length===2);assert.ok(v.pivot[0]>=0&&v.pivot[1]>=0&&v.pivot[0]<Math.max(...v.rows.map(r=>r.length))&&v.pivot[1]<v.rows.length,id+':'+name);
}
for(const e of Object.values(m.sprites))for(const [key,p] of Object.entries(e.sockets)){
 assert.ok(p[0]>=-20&&p[0]<e.rect[2]&&p[1]>=0&&p[1]<e.rect[3],key+':'+p);
}
delete G.SPR.kayHD;assert.equal(G.drawKayHD({},{}),false);
console.log('Kay: 75 atlas poses; 100 directional state cases; idle blink, gait alternation, simulation clock and legacy fallback and detachable equipment verified.');
