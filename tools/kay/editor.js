'use strict';
const fields={pitch:['Ángulo del arma',65],lean:['Torso',25],swing:['Balanceo',45],bend:['Codos',45],gripX:['Agarre horizontal',12],gripY:['Agarre vertical',12]};
const armDefaults={mainAngle:0,mainFlex:0,supportAngle:0,supportFlex:0,pitch:0};
const limits={mainAngle:Math.PI,mainFlex:Math.PI,supportAngle:Math.PI,supportFlex:Math.PI,hipX:12,hipY:12,x0:22,y0:22,x1:22,y1:22};
for(const [id,[name,max]] of Object.entries(fields)){
  limits[id]=max;
  $('controls').insertAdjacentHTML('beforeend','<label>'+name+'<output id="'+id+'Val"></output><input type="range" min="-'+max+'" max="'+max+'" id="'+id+'"></label>');
  $(id).onpointerdown=checkpoint;
  $(id).onkeydown=checkpoint;
  $(id).oninput=()=>edit({[id]:+$(id).value});
}
const zero=Object.fromEntries(Object.keys(limits).map(id=>[id,0]));
const previousStorage='planb.kay.editor.v18';
const storage=previousStorage+'.1';
function upgrade(p){
  if(p?.version===18 && Array.isArray(p.keys)){
    p.keys=p.keys.map(k=>({...armDefaults,...k}));
    p.version=18.1;
  }
  return p;
}
let project={version:18.1,base:'kay-17.3',item:'pistol',turn:450,keys:[]};
let ms=1500,run=false,drag=null,handles=[],dirty=true;
const past=[],future=[];
function valid(p){
  return p?.version===18.1 && p.base==='kay-17.3' && ['pistol','compact','none'].includes(p.item)
    && [450,320,300,220].includes(p.turn) && Array.isArray(p.keys) && p.keys.length<=10000
    && p.keys.every((k,i)=>Number.isInteger(k.t)&&k.t>=0&&k.t<10000&&(!i||p.keys[i-1].t<k.t)
      && Object.entries(limits).every(([id,max])=>Number.isFinite(k[id])&&Math.abs(k[id])<=max));
}
function checkpoint(){
  past.push(JSON.stringify(project));if(past.length>80)past.shift();
  future.length=0;
}
function restore(from,to){
  if(!from.length)return;
  to.push(JSON.stringify(project));project=JSON.parse(from.pop());changed();
}
$('undo').onclick=()=>restore(past,future);
$('redo').onclick=()=>restore(future,past);
function changed(){
  seek(ms);
  $('item').value=project.item;$('turn').value=project.turn;
  $('track').replaceChildren();
  for(const k of project.keys){
    const button=document.createElement('button');
    button.textContent='◆';button.title=k.t+' ms';button.style.left=k.t/100+'%';
    button.onclick=()=>seek(k.t);$('track').append(button);
  }
  $('undo').disabled=!past.length;$('redo').disabled=!future.length;
  try{localStorage.setItem(storage,JSON.stringify(project));$('notice').textContent='Borrador local · '+project.keys.length+' claves'}
  catch{$('notice').textContent='Guardado local no disponible. Exporta el JSON.'}
}
function values(t){
  const keys=project.keys;
  const i=keys.findIndex(k=>k.t>=t);
  const a=(i<0?keys.at(-1):keys[i-1])||{...zero,t:0};
  const b=keys[i]||{...zero,t:10000};
  const u=b.t===a.t?1:(t-a.t)/(b.t-a.t);
  const result={};
  for(const id in zero)result[id]=a[id]+(b[id]-a[id])*u*u*(3-2*u);
  return result;
}
function edit(patch){
  const key={...values(ms),...patch,t:ms};
  project.keys=project.keys.filter(k=>k.t!==ms).concat(key).sort((a,b)=>a.t-b.t);
  changed();
}
function seek(t){
  run=false;ms=Math.round(t);$('play').textContent='▶ Reproducir';dirty=true;
}
$('add').onclick=()=>{checkpoint();edit({})};
$('remove').onclick=()=>{checkpoint();project.keys=project.keys.filter(k=>k.t!==ms);changed()};
$('play').onclick=()=>{run=!run;$('play').textContent=run?'Ⅱ Pausa':'▶ Reproducir';dirty=true};
$('time').oninput=e=>seek(+e.target.value);
for(const id of ['side','bones','room','compare','ghost'])$(id).onchange=()=>dirty=true;
for(const id of ['item','turn'])$(id).onchange=()=>{checkpoint();project[id]=id==='turn'?+$(id).value:$(id).value;changed()};
for(const [name,t] of Object.entries({Reposo:0,Marcha:1500,Huida:3150,Frenada:4500,Apuntar:6100,Giro:8900})){
  const b=document.createElement('button');b.textContent=name;b.onclick=()=>seek(t);$('actions').append(b);
}
$('save').onclick=()=>{
  const link=document.createElement('a');
  link.href=URL.createObjectURL(new Blob([JSON.stringify(project,null,2)],{type:'application/json'}));
  link.download='Kay-v18.1.json';link.click();setTimeout(()=>URL.revokeObjectURL(link.href),1000);
};
$('file').onchange=async e=>{
  const file=e.target.files[0];if(!file)return;
  try{
    const p=upgrade(JSON.parse(await file.text()));
    if(!valid(p))throw Error();
    checkpoint();project=p;changed();
  }catch{$('notice').textContent='Archivo incompatible. Se conserva el borrador.'}
  e.target.value='';
};
// Offsets are relative to the approved clip, in native pixels and degrees.
function adjust(r,v){
  for(const id of ['lean','swing','bend'])r[id]+=v[id]*Math.PI/180;
  Object.assign(r,{arms:v,pitch:v.pitch*Math.PI/180,item:project.item,gripX:v.gripX,gripY:v.gripY});
  if(![v.hipX,v.hipY,v.x0,v.y0,v.x1,v.y1].some(Boolean))return;
  const [hx,hy]=r.hip=[v.hipX,r.hip[1]+v.hipY];
  r.legs.forEach((leg,i)=>{
    const x=leg.ankle[0]+v['x'+i]-hx,y=Math.min(-10,leg.ankle[1]+v['y'+i])-hy;
    const d=Math.hypot(x,y)||1,reach=Math.min(45.9,d);
    const h=Math.sqrt(529-reach*reach/4);
    leg.ankle=[hx+x*reach/d,hy+y*reach/d];
    leg.knee=[hx+(x*reach/2+y*h)/d,hy+(y*reach/2-x*h)/d];
    const lift=-10-leg.ankle[1];
    leg.tilt=Math.max(-lift/9,Math.min(lift/24,leg.tilt));
  });
}
function sprite(t,center,base=false,ghost=false){
  const sign=t>=8900?-1:1;
  const progress=(t-8900)/(base?450:project.turn)+.5;
  c.clearRect(0,0,180,148);
  showBones=!ghost&&!base&&$('bones').checked;
  if(progress>=0&&progress<1)drawTurn(progress,false);
  else{
    const r=kayMotion(t/1000);
    if(!base)adjust(r,values(t));
    let arm;
    if(showBones)r.capture=(far,matrix,pose)=>{
      if(far===($('side').value==='support'))arm={matrix,...pose,side:$('side').value,center};
    };
    refinedProfile(r,t/1000,sign<0,true);
    if(showBones)handles=[r.hip,...r.legs.map(l=>l.ankle)].map(([x,y],i)=>({
      x:center+3*sign*x,y:448+3*y,sign,xid:['hipX','x0','x1'][i],yid:['hipY','y0','y1'][i]}));
    if(arm)drawArm(arm);
  }
  out.globalAlpha=ghost?.22:1;out.drawImage(layer,center-270,28,540,444);out.globalAlpha=1;
}
function drawArm(arm){
  const {matrix,angle,flex,center}=arm;
  const joint=matrix.rotate(angle*180/Math.PI).translate(0,22);
  const grip=joint.rotate(-flex*180/Math.PI).translate(2,14);
  const point=m=>({x:center+3*(m.e-90),y:28+3*m.f});
  const shoulder=point(matrix),elbow=point(joint),hand=point(grip);
  out.strokeStyle='#76ffeb';out.lineWidth=3;
  out.beginPath();out.moveTo(shoulder.x,shoulder.y);out.lineTo(elbow.x,elbow.y);
  out.lineTo(hand.x,hand.y);out.stroke();
  handles.push({...elbow,arm,kind:'elbow'},{...hand,arm,kind:'hand'});
}
function moveArm(h,dx,dy){
  const {matrix,center,baseAngle,baseFlex,side}=h.arm;
  const {x,y}=matrix.inverse().transformPoint({x:(h.x+dx-center)/3+90,y:(h.y+dy-28)/3});
  if(Math.hypot(x,y)<.1)return;
  let angle=Math.atan2(-x,y);
  const patch={};
  if(h.kind==='hand'){
    // Two links, with the grip two pixels forward of the forearm axis.
    const length=Math.hypot(2,14);
    const cosine=(x*x+y*y-22**2-length**2)/(44*length);
    const bend=Math.min(2.55+Math.atan2(2,14),Math.acos(Math.max(-1,Math.min(1,cosine))));
    angle+=Math.atan2(length*Math.sin(bend),22+length*Math.cos(bend));
    patch[side+'Flex']=Math.max(-Math.PI,Math.min(Math.PI,bend-Math.atan2(2,14)-baseFlex));
  }
  const delta=angle-baseAngle;
  patch[side+'Angle']=Math.atan2(Math.sin(delta),Math.cos(delta));
  edit(patch);
}
function paint(){
  const split=$('compare').checked,center=split?750:500;
  handles=[];out.imageSmoothingEnabled=false;
  out.fillStyle='#111421';out.fillRect(0,0,1000,480);
  for(const x of split?[250,750]:[500]){
    out.save();out.beginPath();out.rect(x-center%500,0,split?500:1000,480);
    if(split)out.clip();
    if($('room').checked){
      out.drawImage(scene,470+Math.round(kayMotion(ms/1000).distance*.78),540,334,160,x-501,0,1002,480);
      out.fillStyle='#11132377';out.fillRect(0,0,1000,480);
    }
    out.fillStyle='#10091477';out.beginPath();out.ellipse(x,448,92,18,0,0,tau);out.fill();
    if(x===center&&$('ghost').checked)for(const dt of [-80,80])sprite((ms+dt+10000)%10000,x,false,true);
    sprite(ms,x,x!==center);
    out.fillStyle='#101118db';out.fillRect(x-(split?232:482),16,136,35);
    out.fillStyle='#ffce79';out.font='bold 18px monospace';out.fillText(x===center?'EDICIÓN':'REF. 17.3',x-(split?220:470),40);
    out.restore();
  }
  for(const h of handles){
    out.fillStyle=h.arm?'#76ffeb':'#ffc561';out.strokeStyle='#171624';out.lineWidth=3;
    out.beginPath();out.arc(h.x,h.y,9,0,tau);out.fill();out.stroke();
  }
  $('time').value=ms;$('clock').textContent=(ms/1000).toFixed(3)+' s';
  $('remove').disabled=!project.keys.some(k=>k.t===ms);
  const v=values(ms);
  for(const id in fields){
    $(id).value=Math.round(v[id]);$(id+'Val').textContent=$(id).value+(id.startsWith('grip')?' px':'°');
    $(id).disabled=Math.abs(ms-8900)<project.turn/2;
  }
}
const screenCanvas=$('screen');
function point(e){
  const box=screenCanvas.getBoundingClientRect();
  return [(e.clientX-box.left)*1000/box.width,(e.clientY-box.top)*480/box.height];
}
screenCanvas.onpointerdown=e=>{
  const [x,y]=point(e);
  const distance=h=>Math.hypot(h.x-x,h.y-y);
  const h=handles.sort((a,b)=>distance(a)-distance(b))[0];
  if(!h||distance(h)>32)return;
  seek(ms);checkpoint();drag={h,x,y,v:values(ms)};
  screenCanvas.setPointerCapture(e.pointerId);
};
screenCanvas.onpointermove=e=>{
  if(!drag)return;
  const [px,py]=point(e),{h,x,y,v}=drag;
  if(h.arm)return moveArm(h,px-x,py-y);
  const offset=(id,d)=>Math.min(limits[id],Math.max(-limits[id],Math.round(v[id]+d/3)));
  edit({[h.xid]:offset(h.xid,(px-x)*h.sign),[h.yid]:offset(h.yid,py-y)});
};
screenCanvas.onlostpointercapture=()=>drag=null;
ready.then(()=>{
  try{const p=upgrade(JSON.parse(localStorage.getItem(storage)??localStorage.getItem(previousStorage)));if(valid(p))project=p}catch{}
  changed();
  let last=performance.now(),fraction=0;
  function tick(now){
    if(run){
      fraction+=(now-last)*Number($('speed').value);
      ms=(ms+Math.floor(fraction))%10000;fraction%=1;
    }
    last=now;
    if(run||dirty)paint();
    dirty=false;requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
}).catch(()=>$('notice').textContent='No se pudieron cargar las imágenes.');
