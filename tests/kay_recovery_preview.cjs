/* Kay collapse / recovery / inert pose, through actual drawPerson code.
 * node tests/kay_recovery_preview.cjs [frameOutputDirectory]
 * Render controlled state fixtures; the simulated rescue integration is test_kay_recovery.js.
 * Encode using ffmpeg at 18 fps.
 */
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const {createCanvas,loadImage}=require('@napi-rs/canvas');
(async()=>{
 const root=path.resolve(__dirname,'..'),out=path.resolve(process.argv[2]||'kay-recovery-frames');fs.mkdirSync(out,{recursive:true});
 const ctx={console,document:{createElement:()=>createCanvas(1,1)},window:{devicePixelRatio:3}};ctx.globalThis=ctx;vm.createContext(ctx);
 for(const f of ['data','sim','visual_config','kay_atlas','kay_hd_atlas','vitrina_hd_atlas','props_atlas','display_variants_atlas','equipment','sprites','art','deco','scenes','render'])vm.runInContext(fs.readFileSync(path.join(root,'js',f+'.js'),'utf8'),ctx,{filename:f});
 const G=ctx.G;
 for(const [key,file] of Object.entries({atlas:'kay_atlas.png',kayHD:'kay_hd_atlas.png',vit:'vitrina2_atlas.png',vitHD:'vitrinas_HD_atlas.png',props:'props_A1_atlas.png',displays:'display_variants_atlas.png'})){
  const im=await loadImage(path.join(root,'assets',file));for(const [k,v] of [['naturalWidth',im.width],['naturalHeight',im.height],['complete',true]])if(!im[k])Object.defineProperty(im,k,{value:v});G.SPR[key]=im;
 }
 assert.equal(G.kayHDReady(),true);
 const s=G.createSim({target:0,style:'rapido',seed:13,crew:['kay'],gear:{},notoriety:0,upgrades:{}});s.phase='heist';s.thieves[0].state='gone';s.staff.length=0;s.t=10;
 const r=new G.Renderer(createCanvas(1,1));r.setSim(s);r.draw(s,10,0);r.present(s,10);
 const ground=createCanvas(200,180),gc=ground.getContext('2d');gc.drawImage(r.cv,800,550,200,180,0,0,200,180);
 const panel=createCanvas(200,180),pc=panel.getContext('2d'),cv=createCanvas(1240,458),c=cv.getContext('2d');c.imageSmoothingEnabled=false;
 const segments=[
  {frames:48,label:t=>t<.42?'Impacto · recibiendo daño':t<.84?'Caída brusca · pierde el equilibrio':'Inconsciente · cuerpo extendido',make:t=>t<.42?{state:'idle',hurtAge:Math.min(t,.28)}:{state:'down',downAge:t-.42}},
  {frames:66,label:t=>t<1.92?'Rescate · espera de ayuda':t<2.6?'Rescate · se incorpora con ayuda':'Recuperado · vuelve a estar de pie',make:t=>t<2.6?{state:'down',downAge:3+t,rescueProgress:t/2.6}:{state:'idle',revivedAge:t-2.6}},
  {frames:32,label:()=> 'Estado inerte · reservado para futura mecánica',make:()=>({state:'dead',downAge:99})}
 ];
 let n=0;const observed=new Set();for(const seg of segments)for(let f=0;f<seg.frames;f++){
  const t=f/18;c.fillStyle='#13202a';c.fillRect(0,0,cv.width,cv.height);c.fillStyle='#f6dca3';c.font='bold 26px sans-serif';c.fillText('KAY · '+seg.label(t),20,34);c.fillStyle='#aebeca';c.font='16px sans-serif';c.fillText('Animaciones del renderizador real · prueba controlada · sin armas ni equipo en el cuerpo',20,60);
  for(let i=0;i<3;i++){
   pc.setTransform(1,0,0,1,0,0);pc.drawImage(ground,0,0);pc.setTransform(6,0,0,6,0,0);
   const o={id:'kay',kind:'thief',look:G.CREW[0].look,color:G.CREW[0].color,masked:true,face:[Math.PI/2,0,-Math.PI/2][i],x:100/6,y:135/6,simT:t,...seg.make(t)};
   const p=G.kayPose(o);observed.add(p.key);assert.equal(G.kayEquipmentLayers(o,p).length,0);G.drawPerson(pc,o);
   c.drawImage(panel,12+i*410,76,400,360);c.fillStyle='#e2e8eb';c.font='16px sans-serif';c.textAlign='center';c.fillText(['Frontal','Perfil derecho','Espalda'][i],212+i*410,453);c.textAlign='left';
  }
  fs.writeFileSync(path.join(out,'frame_'+String(n++).padStart(4,'0')+'.png'),cv.toBuffer('image/png'));
 }
 for(const d of ['front','side','back'])for(const p of ['collapse','down','getup','dead'])assert.ok(observed.has(d+'_'+p),d+'_'+p);
 console.log(`${n} frames; ${observed.size} poses, 12 new recovery poses displayed; real Canvas character and shadows.`);
})().catch(err=>{console.error(err);process.exit(1)});
