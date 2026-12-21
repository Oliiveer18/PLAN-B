/* Capture a controlled animation showcase using the actual Kay renderer.
 * Run from anywhere: node tests/kay_animation_preview.cjs [frameOutputDirectory]
 * Encode at 12 FPS using ffmpeg, as documented. This is a state fixture, not live gameplay.
 */
const fs=require('fs'),vm=require('vm'),path=require('path'),assert=require('node:assert/strict');
const {createCanvas,loadImage}=require('@napi-rs/canvas');
(async()=>{
 const root=path.resolve(__dirname,'..'),out=path.resolve(process.argv[2]||'kay-preview-frames');fs.mkdirSync(out,{recursive:true});
 const ctx={console,Math,Float32Array,Uint8Array,Int16Array,Array,Object,JSON,Date,document:{createElement:()=>createCanvas(1,1)},window:{devicePixelRatio:3}};
 ctx.globalThis=ctx;vm.createContext(ctx);
 for(const f of ['data','sim','visual_config','kay_atlas','kay_hd_atlas','vitrina_hd_atlas','props_atlas','display_variants_atlas','equipment','sprites','art','deco','scenes','render'])vm.runInContext(fs.readFileSync(path.join(root,'js',f+'.js'),'utf8'),ctx,{filename:f});
 const G=ctx.G;
 for(const [key,file] of Object.entries({atlas:'kay_atlas.png',kayHD:'kay_hd_atlas.png',vit:'vitrina2_atlas.png',vitHD:'vitrinas_HD_atlas.png',props:'props_A1_atlas.png',displays:'display_variants_atlas.png'})){
   const im=await loadImage(path.join(root,'assets',file));for(const [k,v] of [['naturalWidth',im.width],['naturalHeight',im.height],['complete',true]])if(!im[k])Object.defineProperty(im,k,{value:v});G.SPR[key]=im;
 }
 assert.equal(G.kayHDReady(),true);
 // Smoke test all menu surfaces (including the old-atlas fallback).
 const title=createCanvas(1,1);G.title.init(title);G.title.draw(3.72);
 const hub=createCanvas(1,1);G.drawHubBanner(hub);
 const port=createCanvas(64,76);G.portrait(port,G.CREW[0],4);
 fs.writeFileSync(path.join(out,'portrait.png'),port.toBuffer('image/png'));
 // Render the game's marble background, without a character; the demo is a controlled fixture.
 const s=G.createSim({target:0,style:'rapido',seed:13,crew:['kay'],gear:{},notoriety:0,upgrades:{}});
 s.phase='heist';s.thieves[0].state='gone';s.staff.length=0;s.t=10;
 const r=new G.Renderer(createCanvas(1,1));r.setSim(s);r.draw(s,10,0);r.present(s,10);
 const ground=createCanvas(182,164),gc=ground.getContext('2d');gc.drawImage(r.cv,800,550,182,164,0,0,182,164);
 const panel=createCanvas(182,164),pc=panel.getContext('2d');
 const cv=createCanvas(1128,430),c=cv.getContext('2d');c.imageSmoothingEnabled=false;
 const segments=[
 {label:'Respiración y parpadeo',frames:31,make:t=>({state:'idle',simT:t+2.6})},
 {label:'Caminar',frames:24,make:t=>({state:'move',walk:t*26})},
 {label:'Correr con bolsa independiente',frames:24,make:t=>({state:'move',alarm:true,walk:t*30,bag:3})},
 {label:'Correr',frames:24,make:t=>({state:'move',alarm:true,walk:t*30})},
 {label:'Manipular / abrir / hackear',frames:24,make:t=>({state:'idle',work:true,workKind:'hack',workTime:t})},
 {label:'Romper cristal',frames:24,make:t=>({state:'idle',work:true,workKind:'smash',workTime:t})},
 {label:'Apuntar y retroceso',frames:25,make:t=>({state:'fight',gun:true,shotAge:t%0.8})},
 {label:'Cambiar equipo sin cambiar pose',frames:42,make:t=>({state:'fight',equipment:{hand:t<1.17?null:t<2.34?'pistol':'compact',bag:false}})},
 {label:'Daño y caída',frames:22,make:t=>t<.42?({state:'idle',hurtAge:t%0.29}):({state:'down',downAge:t-.42})},
 {label:'Auxiliar y recuperar',frames:22,make:t=>({state:'idle',work:true,workKind:'revive',workTime:t})}
 ];
 let n=0;const observed=new Set();
 for(const seg of segments)for(let f=0;f<seg.frames;f++){
   const t=f/12; c.fillStyle='#13202a';c.fillRect(0,0,cv.width,cv.height);c.fillStyle='#f6dca3';c.font='bold 25px sans-serif';c.fillText('KAY HD · '+seg.label,20,36);
   c.font='15px sans-serif';c.fillStyle='#aebeca';c.fillText('Cuerpo y equipo en capas separadas · render real · prueba controlada',20,60);
   for(let i=0;i<3;i++){
     pc.setTransform(1,0,0,1,0,0);pc.drawImage(ground,0,0);pc.fillStyle='rgba(12,6,18,.30)';pc.beginPath();pc.ellipse(91,141,25,7,0,Math.PI*2);pc.fill();
     const o={id:'kay',x:91/6,y:141/6,face:[Math.PI/2,0,-Math.PI/2][i],masked:true,simT:t,...seg.make(t)};
     const pose=G.kayPose(o);observed.add(pose.key);assert.equal(G.drawKayHD(pc,o),true);
     c.drawImage(panel,20+i*370,76,364,328);
     c.fillStyle='#e2e8eb';c.font='16px sans-serif';c.textAlign='center';c.fillText(['Frontal','Perfil derecho','Espalda'][i],202+i*370,424);c.textAlign='left';
   }
   fs.writeFileSync(path.join(out,'frame_'+String(n++).padStart(4,'0')+'.png'),cv.toBuffer('image/png'));
 }
 console.log(n+' preview frames; '+observed.size+' distinct animated source poses; portrait, title and hub verified.');
})().catch(err=>{console.error(err);process.exit(1)});
