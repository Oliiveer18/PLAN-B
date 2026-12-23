'use strict';
// Local rehearsal only. No game state, inventory or save data is shared.
const held=new Set(),sticks={move:[0,0],aim:[0,0]};
let action=false,previous=false,connected=false;
for(const name of Object.keys(sticks)){
  const el=$(name);
  let pointer=null;
  function drag(e){
    if(pointer!==e.pointerId)return;
    const b=el.getBoundingClientRect();
    const x=(e.clientX-b.left-b.width/2)/(b.width*.36);
    const y=(e.clientY-b.top-b.height/2)/(b.height*.36);
    const length=Math.max(1,Math.hypot(x,y));
    sticks[name]=[x/length,y/length];
    if(name==='move')el.firstElementChild.style.transform='translate('+x/length*65+'%,'+y/length*65+'%)';
  }
  el.onpointerdown=e=>{
    pointer=e.pointerId;el.setPointerCapture(pointer);
    if(name==='aim')sticks.aim=[0,.001];else drag(e);
  };
  el.onpointermove=drag;
  el.onlostpointercapture=e=>{
    if(pointer!==e.pointerId)return;
    pointer=null;sticks[name]=[0,0];
    if(name==='move')el.firstElementChild.style.transform='';
  };
}
$('use').onclick=()=>action=true;
onkeydown=e=>{
  if(e.code==='Space'||e.code.startsWith('Arrow'))e.preventDefault();
  held.add(e.code);
  if(!e.repeat&&['Space','KeyE'].includes(e.code))action=true;
};
onkeyup=e=>held.delete(e.code);
onblur=()=>{held.clear();sticks.move=sticks.aim=[0,0];action=false};
function controls(){
  let pad;
  try{pad=Array.from(navigator.getGamepads?.()||[]).find(p=>p?.connected&&p.mapping==='standard')}catch{}
  connected=!!pad;
  const down=i=>pad?.buttons[i]?.pressed||false;
  const axis=i=>pad?.axes[i]||0;
  const stick=(i,j)=>Math.hypot(axis(i),axis(j))>.18?[axis(i),axis(j)]:[0,0];
  const [mx,my]=stick(0,1),[ax,ay]=stick(2,3);
  const key=(a,b)=>Number(held.has(a)||held.has(b));
  const x=sticks.move[0]||mx||Number(down(15))-Number(down(14))||key('KeyD','ArrowRight')-key('KeyA','ArrowLeft');
  const y=sticks.move[1]||my||Number(down(13))-Number(down(12))||key('KeyS','ArrowDown')-key('KeyW','ArrowUp');
  const press=down(0),use=action||(press&&!previous);
  previous=press;action=false;
  const run=down(7)||key('ShiftLeft','ShiftRight')||Math.hypot(...sticks.move)>.84;
  return {x,y,use,run,aim:!!(ax||ay||down(6)||held.has('KeyQ')||sticks.aim.some(Boolean)),
    dx:sticks.aim[0]||ax,dy:sticks.aim[1]||ay};
}
const stand=622,floor=267;
let player;
function restart(){
  player={x:156,y:floor,face:1,turn:0,phase:0,weight:0,run:0,raise:0,
          state:'approach',timer:0};
}
restart();
$('reset').onclick=restart;
function near(p){return Math.hypot(p.x-stand,p.y-floor)<76}
function update(dt,input){
  const p=player;
  p.timer+=dt;
  if(p.state==='done'){if(input.use)restart();return}
  if(p.state==='rob'){
    if(p.timer>=duration){p.state='escape';p.timer=0}
    return;
  }
  if(p.state==='align'){
    const u=step(p.timer,0,.32);
    p.x=p.fromX+(stand-p.fromX)*u;p.y=p.fromY+(floor-p.fromY)*u;
    p.weight=1-u;p.raise*=1-u;p.phase+=dt*1.6;
    if(u===1){p.state='rob';p.timer=0}
    return;
  }
  if(input.use&&near(p)&&p.state==='approach')p.pending=true;
  const direction=p.pending?1:Math.sign(Math.abs(input.dx)>.25?input.dx:Math.abs(input.x)>.15?input.x:0);
  if(!p.turn&&direction&&direction!==p.face)p.turn=.001;
  if(p.turn){
    p.turn+=dt/.45;
    if(p.turn>=1){p.turn=0;p.face*=-1;p.weight=0}
    return;
  }
  if(p.pending){
    p.pending=false;p.fromX=p.x;p.fromY=p.y;p.timer=0;p.state='align';return;
  }
  const length=Math.hypot(input.x,input.y);
  p.raise=clamp(p.raise+(input.aim?1:-1)*dt*6,0,1);
  p.pitch=Math.atan2(input.dy,Math.max(.35,Math.abs(input.dx)));
  const running=input.run&&!input.aim&&length>.15;
  p.run=clamp(p.run+(running?1:-1)*dt*5,0,1);
  const speed=(123+116*p.run)*(1-.42*p.raise);
  const stride=length>.15?speed*dt/Math.max(1,length):0;
  const x=clamp(p.x+stride*input.x,76,stand);
  const y=clamp(p.y+stride*input.y,215,310);
  const travel=Math.hypot(x-p.x,y-p.y);
  p.phase+=travel/(74+38*p.run);
  p.weight=clamp(p.weight+(travel>0?1:-1)*dt*7,0,1);
  p.x=x;p.y=y;
  if(p.state==="escape"&&x<=108){p.state='done';p.timer=0}
}
function body(p,t){
  const r=skeleton(p.phase*74,p.weight,false,t);
  const fast=sprint(p.phase*112,p.weight,t);
  const mix=(a,b)=>a+(b-a)*p.run;
  for(const key of ['lean','swing','bend'])r[key]=mix(r[key],fast[key]);
  r.sprint=p.run*fast.sprint;
  r.hip[1]=mix(r.hip[1],fast.hip[1]);
  r.legs.forEach((leg,i)=>{
    const other=fast.legs[i];
    for(const key of ['ankle','knee'])leg[key]=leg[key].map((v,j)=>mix(v,other[key][j]));
    leg.tilt=mix(leg.tilt,other.tilt);
  });
  if(p.raise){
    Object.assign(r,{refined:true,aim:p.raise,item:'pistol'});
    track(r,120*Math.cos(p.pitch),120*Math.sin(p.pitch),0);
    r.arms.mainAngle*=p.raise;r.arms.mainFlex*=p.raise;
  }
  c.clearRect(0,0,180,148);
  if(p.turn)drawTurn(p.turn,p.face<0);
  else hybrid(r,false,p.face<0,false);
  out.fillStyle='#23133177';out.beginPath();out.ellipse(0,0,33,6,0,0,tau);out.fill();
  out.drawImage(layer,-90,-140,180,148);
}
function draw(t){
  const p=player,rob=p.state==='rob',done=p.state==='done',loot=done||p.state==='escape';
  out.setTransform(2,0,0,2,0,0);out.imageSmoothingEnabled=false;
  out.drawImage(scene,130,300,800,380,0,0,800,380);
  out.fillStyle='#17132933';out.fillRect(0,0,800,380);
  out.save();out.translate(stand,floor);
  if(rob)paintRobbery(startTime+p.timer);
  else {
    glass(loot?6.32:1.32);
    out.translate(p.x-stand,p.y-floor);body(p,t);
  }
  out.restore();
  if(!rob&&!done){
    out.fillStyle=loot?'#65ffe1':'#ffd36a';
    const x=loot?85:stand+49,y=(loot?170:160)+4*Math.sin(t*4);
    out.beginPath();out.moveTo(x-9,y);out.lineTo(x+9,y);out.lineTo(x,y+9);out.fill();
  }
  const can=near(p)&&p.state==='approach';
  $('goal').textContent=done?'✓ Golpe completado':loot?'← Vuelve a la salida':rob?'En curso…':'Diamante →';
  $('pad').textContent=connected?'● Mando activo':'Pulsa ✕ en el mando';
  $('use').disabled=!can&&!done;
  $('use').textContent=done?'Repetir':'Robar';
  $('hint').textContent=done?'✕ · Repetir':loot?'← Huye con el diamante':rob?'Joyería · '+Math.floor(100*p.timer/duration)+' %':can?'✕ / E · Robar':connected?'R2 · Correr   /   L2 · Apuntar':'Acércate a la vitrina →';
}
Promise.all([ready,displays.decode()]).then(()=>{
  let last=performance.now();
  function frame(now){
    if(!document.hidden){update(clamp((now-last)/1000,0,.06),controls());draw(now/1000)}
    last=now;requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}).catch(()=>{$('goal').textContent='Error de carga · Recarga la página'});
