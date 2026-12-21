/* Fast regression checks for visual clock, atlas metadata and depth classification. */
const assert=require('node:assert/strict'), fs=require('node:fs'), vm=require('node:vm'), path=require('node:path');
const root=path.resolve(__dirname,'..'), ctx={console}; ctx.globalThis=ctx; vm.createContext(ctx);
for(const f of ['data','visual_config','props_atlas','sprites','art'])vm.runInContext(fs.readFileSync(path.join(root,'js',f+'.js'),'utf8'),ctx);
const G=ctx.G; const s={t:10,T:{theme:'joy'}};
const o={ch:'C',taken:false};
assert.equal(G.vitrinaFrame(s,o,0),0);
assert.equal(G.vitrinaFrame(s,o,.4),1);
Object.assign(o,{taken:true,takenT:9.8});
assert.equal(G.vitrinaFrame(s,o,0),2);
assert.equal(G.vitrinaFrame(s,o,0),2); // render/UI may advance while sim paused
s.t=11.2; assert.equal(G.vitrinaFrame(s,o,0),3);
o.takenT=undefined;assert.equal(G.vitrinaFrame(s,o,0),3);
assert.equal(G.isDepthObject(s,{ch:'R'}),true);
assert.equal(G.isDepthObject(s,{ch:'C'}),true);
assert.equal(G.isDepthObject({T:{theme:'ban'}},{ch:'R'}),false);
const m=G.PROP_ATLAS; const a=m.sprites.counter_intact,b=m.sprites.counter_robbed;
assert.deepEqual(a.pivot,b.pivot); assert.deepEqual(a.rect.slice(2),b.rect.slice(2));
assert.equal(G.propReady(),false);
G.SPR.props={complete:true,naturalWidth:m.size[0],naturalHeight:m.size[1]};
assert.equal(G.propReady(),true);
let call; assert.equal(G.drawProp({drawImage(...args){call=args}},'counter_intact',40,50),true);
assert.deepEqual(call.slice(5,7),[40-a.pivot[0]/m.art_scale,50-a.pivot[1]/m.art_scale]);
assert.equal(G.drawProp({drawImage(){throw Error('unknown sprite')}},'nonexistent',0,0),false);
console.log('Visual state, depth and atlas checks passed');
