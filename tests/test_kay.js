/* State, direction, timing and fallback coverage for Kay's original HD atlas. */
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const ctx={console};ctx.globalThis=ctx;vm.createContext(ctx);
for(const f of ['data','visual_config','kay_atlas','kay_hd_atlas','sprites'])vm.runInContext(fs.readFileSync(path.join(__dirname,'..','js',f+'.js'),'utf8'),ctx);
const G=ctx.G,m=G.KAY_HD_ATLAS;
assert.equal(Object.keys(m.sprites).length,66);
assert.equal(G.kayHDReady(),false);
G.SPR.kayHD={complete:true,naturalWidth:m.size[0],naturalHeight:m.size[1]};
assert.equal(G.kayHDReady(),true);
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
 [{state:'cowered'},'cowered']
];
for(const face of [Math.PI/2,0,-Math.PI/2,Math.PI])for(const [extra,state] of cases){
 const o={x:150,y:110,masked:true,face,simT:10,...extra};
 const p=G.kayPose(o);assert.equal(p.state,state);assert.ok(m.sprites[p.key]);
 let draws=0;const c={save(){},restore(){},setTransform(){},translate(){},scale(){},fillRect(){},drawImage(){draws++}};
 assert.equal(G.drawKayHD(c,o),true);assert.equal(draws,1);
}
for(const face of [Math.PI/2,0,-Math.PI/2])for(const masked of [true,false]){
 const p=G.kayPose({face,masked,state:'idle',simT:3.72});assert.ok(m.sprites[p.key]);if(face!==-Math.PI/2)assert.equal(p.blink,true);
}
const p1=G.kayPose({face:Math.PI/2,masked:true,state:'move',walk:0,simT:0}),p2=G.kayPose({face:Math.PI/2,masked:true,state:'move',walk:6.4,simT:0});
assert.notEqual(p1.key,p2.key);assert.notEqual(p1.flip,p2.flip);
const base={face:Math.PI/2,masked:true,state:'idle',simT:3};
assert.deepEqual(G.kayPose({...base,T:1}),G.kayPose({...base,T:500})); // pause/speed follows sim
assert.equal(G.kayPose({face:0,masked:false,state:'move'}),null); // legacy fallback outside normal heist loop
delete G.SPR.kayHD;assert.equal(G.drawKayHD({},{}),false);
console.log('Kay: 66 atlas poses; 72 directional state cases; idle blink, gait alternation, simulation clock and legacy fallback verified.');
