/*
 * Optional Canvas-only QA: node tests/render_qa.cjs [projectRoot] [outputDir].
 * Requires @napi-rs/canvas in the executing environment. This validates actual
 * game-renderer pixels in Node, NOT Safari/Chromium, CSS/HUD or device performance.
 */
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const assert=require('node:assert/strict');
const {createCanvas,loadImage}=require('@napi-rs/canvas');
(async()=>{
 const root=path.resolve(process.argv[2]||path.join(__dirname,'..'));
 const out=path.resolve(process.argv[3]||path.join(root,'docs','qa')); fs.mkdirSync(out,{recursive:true});
 let rng=987654321;const deterministicMath=Object.create(Math);
 deterministicMath.random=()=>{rng=(Math.imul(rng,1664525)+1013904223)|0;return(rng>>>0)/4294967296;};
 const ctx={console,Math:deterministicMath,Float32Array,Uint8Array,Int16Array,Array,Object,JSON,Date,document:{createElement:()=>createCanvas(1,1)},window:{devicePixelRatio:3}};
 ctx.globalThis=ctx; vm.createContext(ctx);
 for(const f of ['data','sim','visual_config','kay_atlas','kay_hd_atlas','vitrina_hd_atlas','props_atlas','display_variants_atlas','equipment','sprites','art','deco','scenes','render']){
   const file=path.join(root,'js',f+'.js'); if(fs.existsSync(file))vm.runInContext(fs.readFileSync(file,'utf8'),ctx,{filename:f});
 }
 const G=ctx.G; const sources={atlas:'kay_atlas.png',kayHD:'kay_hd_atlas.png',vit:'vitrina2_atlas.png',vitHD:'vitrinas_HD_atlas.png',props:'props_A1_atlas.png',displays:'display_variants_atlas.png'};
 for(const [key,file] of Object.entries(sources)){
   const full=path.join(root,'assets',file);if(!fs.existsSync(full))continue;
   const im=await loadImage(full);
   for(const [k,v] of [['naturalWidth',im.width],['naturalHeight',im.height],['complete',true]])if(!im[k])Object.defineProperty(im,k,{value:v});
   G.SPR[key]=im;
 }
 const s=G.createSim({target:0,style:'rapido',seed:13,crew:['kay','vega','brisa','tano'],gear:{},notoriety:0,upgrades:{}});
 const display=createCanvas(1,1);
 Object.defineProperties(display,{clientWidth:{value:844},clientHeight:{value:390}});
 const r=new G.Renderer(display);r.setSim(s);r.padL=.17;
 const observed={frames:[],props:{}};
 if(G.propReady){
   assert.equal(G.kayHDReady(),true); assert.equal(G.propReady(),true); assert.equal(G.vitrinaHDReady(),true); assert.equal(G.displayAtlasReady(),true); assert.equal(r.cv.width,2400);assert.equal(r.static.height,1320);
   assert.equal(r.depthPlants.length,4); assert.ok(r.visualSconces.length>0);
   const dp=G.drawProp;G.drawProp=(c,id,x,y)=>{observed.props[id]=(observed.props[id]||0)+1;return dp(c,id,x,y)};
   const draw=G.drawAtlasSprite; observed.displays={}; G.drawAtlasSprite=(c,a,m,id,x,y)=>{if(m===G.DISPLAY_ATLAS||m===G.VIT_HD_ATLAS)observed.displays[id]=(observed.displays[id]||0)+1;return draw(c,a,m,id,x,y)};
   const vf=G.vitrinaFrame;G.vitrinaFrame=(st,o,pr)=>{const fr=vf(st,o,pr);if(o.taken)observed.frames.push({sim:st.t,age:st.t-o.takenT,frame:fr});return fr};
 }
 let elapsed=0, snappedBroken=false, snappedSettled=false, snappedEmpty=false;
 function capture(name,near){
    r.draw(s,elapsed,1/30);r.present(s,elapsed);
    fs.writeFileSync(path.join(out,name+'.png'),r.cv.toBuffer('image/png'));
    if(near){r.camInit=false;r.mode='follow';r.selId='kay';r.blit(s);fs.writeFileSync(path.join(out,name+'_near.png'),display.toBuffer('image/png'));}
 }
 for(let i=0;i<36*30;i++){
   s.update(1/30);elapsed=(i+1)/30;
   if(i+1===14*30)capture('scene_14',true);
   if(i+1===24*30)capture('scene_24',false);
   const loot=s.objs.find(o=>o.ch==='C' && o.taken);
   if(loot&&!snappedBroken){capture('scene_broken',true);snappedBroken=true;}
   if(loot&&snappedBroken&&!snappedSettled&&s.t-loot.takenT>=.65){capture('scene_broken_settled',true);snappedSettled=true;}
   if(loot&&snappedBroken&&!snappedEmpty&&s.t-loot.takenT>=1.4){capture('scene_empty',false);snappedEmpty=true;}
 }
 if(G.propReady){
    assert.ok(observed.frames.some(f=>f.frame===2 && f.age>=0 && f.age<1.3));
    assert.ok(observed.frames.some(f=>f.frame===3 && f.age>=1.3));
    assert.ok(observed.props.palm && observed.props.counter_intact && observed.props.counter_robbed);
    // Controlled fixture: exercise every variant and every state in the actual renderer.
    const fixture=G.createSim({target:0,style:'rapido',seed:13,crew:['kay'],gear:{},notoriety:0,upgrades:{}});
    fixture.phase='heist'; fixture.t=10; r.setSim(fixture);
    const cases=fixture.objs.filter(o=>o.ch==='C');
    for(const state of [0,1,2,3]){
      for(const o of cases){
        o.taken=state>=2; o.takenT=state===2?9.8:8;
      }
      fixture.thieves.length=0;
      if(state===1) for(const o of cases) fixture.thieves.push({id:'fixture'+o.tx+'_'+o.ty, state:'work', work:{prog:.5},task:{ref:o},x:0,y:0, def:G.CREW[0],name:'Fixture',color:'#fff',hp:100,maxHp:100,bag:[],face:0});
      r.draw(fixture,10,1/30);
      if(state===0)fs.writeFileSync(path.join(out,'display_layout.png'),r.cv.toBuffer('image/png'));
    }
    for(const state of ['intact','cracked','broken','empty'])for(const variant of ['', 'horizontal_', 'pedestal_'])assert.ok(observed.displays[variant+state],variant+state);
    r.setSim(s);
    // Fallback when atlas absent must retain old decoration and render.
    const props=G.SPR.props, vitHD=G.SPR.vitHD, displays=G.SPR.displays;delete G.SPR.props;delete G.SPR.vitHD;delete G.SPR.displays;
    r.setSim(s);assert.equal(r.depthPlants.length,0);r.draw(s,elapsed,1/30);G.SPR.props=props;G.SPR.vitHD=vitHD;G.SPR.displays=displays;
    // Other levels share the new framebuffer; smoke checks leave their art/maps intact.
    for(const target of [1,2]) {
      const other=G.createSim({target,style:'rapido',seed:13,crew:['kay','vega','brisa','tano'],gear:{},notoriety:0,upgrades:{}});
      for(let i=0;i<8*30;i++)other.update(1/30);
      r.setSim(other);r.draw(other,8,1/30);r.present(other,8);r.blit(other);
      assert.equal(r.cv.width,2400); assert.equal(r.cv.height,1320);
      const thumb=createCanvas(1,1);G.drawThumb(thumb,other.T);G.drawThumb(thumb,other.T);assert.equal(thumb.width,400);
    }
    // Real simulated chase (same program, not invented state).
    r.setSim(s);
    for(let i=0;i<400*30 && s.phase!=='chase' && s.phase!=='done';i++)s.update(1/30);
    assert.ok(s.chase);
    r.drawChase(s,elapsed);r.blit(s);
    // Viewport-to-world center in 'all' mode (Canvas-only).
    r.mode='all';r.camInit=false;
    display.getBoundingClientRect=()=>({left:0,top:0,width:844,height:390});
    const q=r.toWorld(422,195);assert.ok(Math.abs(q[0]-200)<.5&&Math.abs(q[1]-110)<.5);
    observed.smoke={otherLevels:2,chase:true,centerHitTest:true};
 }
 fs.writeFileSync(path.join(out,'render_checks.json'),JSON.stringify({snappedBroken,snappedEmpty,observed},null,2));
 console.log('Canvas renderer QA complete',JSON.stringify({snappedBroken,snappedEmpty,props:observed.props,frameTypes:[...new Set(observed.frames.map(f=>f.frame))]}));
})().catch(err=>{console.error(err);process.exit(1)});
