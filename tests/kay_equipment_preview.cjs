/* Standalone visual QA of detachable layers, through the actual game renderer.
 * node tests/kay_equipment_preview.cjs /absolute/output.png
 */
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const {createCanvas,loadImage}=require('@napi-rs/canvas');
(async()=>{
 const root=path.resolve(__dirname,'..'),ctx={console,document:{createElement:()=>createCanvas(1,1)}};ctx.globalThis=ctx;vm.createContext(ctx);
 for(const f of ['data','visual_config','kay_atlas','kay_hd_atlas','equipment','sprites'])vm.runInContext(fs.readFileSync(path.join(root,'js',f+'.js'),'utf8'),ctx);
 const G=ctx.G,im=await loadImage(path.join(root,'assets','kay_hd_atlas.png'));Object.defineProperties(im,{naturalWidth:{value:im.width},naturalHeight:{value:im.height},complete:{value:true}});G.SPR.kayHD=im;
 const dirs=[Math.PI/2,0,-Math.PI/2],names=['Frontal','Perfil','Espalda'];
 const cases=[{label:'Sin equipamiento',equipment:{hand:null,bag:false}},{label:'Pistola',equipment:{hand:'pistol',bag:false}},{label:'Compacta (visual)',equipment:{hand:'compact',bag:false}},{label:'Martillo + bolsa',state:'idle',work:true,workKind:'smash',workTime:.1,bag:3}];
 const cv=createCanvas(1312,1375),c=cv.getContext('2d');c.imageSmoothingEnabled=false;c.fillStyle='#111b28';c.fillRect(0,0,cv.width,cv.height);c.fillStyle='#f6dca3';c.font='bold 27px sans-serif';c.fillText('KAY · Equipamiento independiente',20,35);c.font='16px sans-serif';c.fillStyle='#bac6d0';c.fillText('Mismas poses base, objetos acoplados a la mano y bolsa independiente · render real',20,61);
 const panel=createCanvas(152,140),pc=panel.getContext('2d');
 function drawPanel(o,col,row,label){
  pc.setTransform(1,0,0,1,0,0);pc.fillStyle='#394451';pc.fillRect(0,0,152,140);pc.fillStyle='#303945';pc.fillRect(0,122,152,18);pc.fillStyle='#26313e';pc.beginPath();pc.ellipse(76,132,22,4,0,0,Math.PI*2);pc.fill();
  assert.equal(G.drawKayHD(pc,{x:76/6,y:132/6,masked:true,simT:10,...o}),true);
  const x=22+col*325,y=78+row*323;c.drawImage(panel,x,y+27,304,280);
  c.fillStyle='#dbe4ed';c.font='bold 16px sans-serif';c.fillText(label,x+3,y+19);
 }
 for(let r=0;r<3;r++)for(let i=0;i<4;i++){const o={face:dirs[r],state:'fight',...cases[i]};drawPanel(o,i,r,names[r]+' · '+cases[i].label);}
 const extras=[{label:'Escáner',workKind:'hack'},{label:'Ganzúa',workKind:'lock'},{label:'Taladro',workKind:'drill'},{label:'Bolsa de botín',state:'idle',work:false,bag:4,face:-Math.PI/2}];
 for(let i=0;i<4;i++)drawPanel({face:0,state:'idle',work:true,workTime:.19,...extras[i]},i,3,extras[i].label);
 fs.writeFileSync(process.argv[2]||'kay_equipment.png',cv.toBuffer('image/png'));
 // Pixel-level proof: body pose stays exactly the same while switch changes output.
 function sample(equipment){const q=createCanvas(200,160),x=q.getContext('2d');const o={masked:true,state:'fight',face:0,x:100/6,y:143/6,equipment};assert.equal(G.drawKayHD(x,o),true);return {pose:G.kayPose(o).key,data:Buffer.from(x.getImageData(0,0,q.width,q.height).data)};}
 const bare=sample({hand:null,bag:false}),pistol=sample({hand:'pistol',bag:false}),compact=sample({hand:'compact',bag:false});assert.equal(bare.pose,pistol.pose);assert.equal(pistol.pose,compact.pose);assert.notDeepEqual(bare.data,pistol.data);assert.notDeepEqual(pistol.data,compact.data);
 console.log('Canvas modular QA: 16 examples, changing equipment changes pixels without changing body pose.');
})().catch(err=>{console.error(err);process.exit(1)});
