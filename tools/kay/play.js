'use strict';
// Local rehearsal only. No game state, inventory or save data is shared.
const held=new Set(),sticks={move:[0,0],aim:[0,0]};
let sprintHeld=false,sprintLatch=false,touchAim=false,action=false,previous=false,connected=false;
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
    if(name==='aim')touchAim=true;else drag(e);
  };
  el.onpointermove=drag;
  el.onlostpointercapture=e=>{
    if(pointer!==e.pointerId)return;
    if(name==='aim')touchAim=false;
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
onblur=()=>{sprintLatch=false;touchAim=false;held.clear();sticks.move=sticks.aim=[0,0];action=false};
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

  const [dx,dy]=touchAim?sticks.aim:[ax,ay];
  const aim=!!(touchAim||down(6)||ax||ay||held.has('KeyQ'));
  // Standard Gamepad mapping: left stick click is button 10.
  if(!connected||aim||Math.hypot(mx,my)<=.18||!['approach','escape'].includes(player.state)){
    sprintLatch=false;
  }else if(down(10)&&!sprintHeld){
    sprintLatch=true;
  }
  sprintHeld=down(10);
  const run=sprintLatch||key('ShiftLeft','ShiftRight')||Math.hypot(...sticks.move)>.84;
  return {x,y,use,run,aim,dx,dy};
}
function orient(p,x,y){
  const length=Math.hypot(x,y);
  if(length<=.18)return;
  p.lookX=x/length;p.lookY=y/length;
  // Hysteresis prevents noisy sticks from alternating views at a boundary.
  const vertical=Math.abs(y)>Math.abs(x)*(p.view==='side'?1.55:1.28);
  p.view=vertical?(y<0?'back':'front'):'side';
  if(!vertical)p.face=Math.sign(x);
  p.pitch=Math.atan2(p.lookY,Math.abs(p.lookX));
}
const stand=622,floor=267;
let player;
function restart(){
  sprintLatch=false;
  player={x:156,y:floor,face:1,view:"side",lookX:1,lookY:0,pitch:0,phase:0,weight:0,run:0,raise:0,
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
  if(input.use&&near(p)&&p.state==='approach'){
    orient(p,1,0);
    p.fromX=p.x;p.fromY=p.y;p.timer=0;p.state='align';return;
  }
  // With the trigger held, neutral aim preserves heading even while retreating.
  if(input.aim)orient(p,input.dx,input.dy);
  else orient(p,input.x,input.y);
  const length=Math.hypot(input.x,input.y);
  p.raise=clamp(p.raise+(input.aim?1:-1)*dt*6,0,1);

  const running=input.run&&!input.aim&&length>.18;
  p.run=clamp(p.run+(running?1:-1)*dt*5,0,1);
  const speed=(123+116*p.run)*(1-.42*p.raise);
  const stride=length>.18?speed*dt/Math.max(1,length):0;
  const x=clamp(p.x+stride*input.x,76,stand);
  const y=clamp(p.y+stride*input.y,215,310);
  const travel=Math.hypot(x-p.x,y-p.y);
  const forward=(x-p.x)*p.lookX+(y-p.y)*p.lookY;
  const direction=forward<-.1*travel?-1:1;
  p.phase=(p.phase+1+direction*travel/(74+38*p.run))%1;
  p.weight=clamp(p.weight+(travel>0?1:-1)*dt*7,0,1);
  p.x=x;p.y=y;
  if(p.state==="escape"&&x<=108){p.state='done';p.timer=0}
}
// Keep the hands and weapon on the same torso while the feet alternate.
function verticalBody(p){
  const aiming=p.raise>.35;
  const key=p.view+(aiming?'_aim':'_idle');
  const {rect:[x,y,w,h],pivot:[cx,cy],sockets}=G.KAY_HD_ATLAS.sprites[key];
  const wave=Math.sin(tau*p.phase)*p.weight;
  const bob=Math.round(Math.abs(wave)*(2+3*p.run));
  const split=cy-38;
  const spread=aiming?1:1.3;
  c.save();c.translate(90,140);
  for(const side of [-1,1]){
    const offset=side<0?0:cx,width=side<0?cx:w-cx;
    const lift=Math.max(0,side*wave)*(7+9*p.run);
    c.save();c.translate(0,-38+bob);
    c.rotate(side*wave*.045*spread);
    c.drawImage(atlas,x+offset,y+split,width,h-split,offset-cx,-1,width,39-lift-bob);
    c.restore();
  }
  c.translate(0,bob);
  function weapon(){
    const [hx,hy]=sockets.hand;
    c.save();c.translate(hx-cx,hy-cy);
    if(p.view==='back'){c.translate(5,-3);c.rotate(Math.atan2(p.lookY,p.lookX))}
    G.drawEquipmentSprite(c,'pistol',p.view,0,0,1,1);
    c.restore();
  }
  if(aiming&&p.view==='back')weapon();
  c.drawImage(atlas,x,y,w,split,-cx,-cy,w,split);
  if(aiming&&p.view==='front')weapon();
  c.restore();
}
function sight(p){
  if(p.raise<.35)return;
  out.save();
  out.translate(82*p.lookX,-70+82*p.lookY);
  out.strokeStyle='#18121f';out.lineWidth=3;
  out.beginPath();out.arc(0,0,7,0,tau);
  for(let i=0;i<4;i++){
    out.moveTo(5,0);out.lineTo(11,0);out.rotate(Math.PI/2);
  }
  out.stroke();out.strokeStyle='#9cfff0';out.lineWidth=1.5;out.stroke();
  out.restore();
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
  if(p.view!=='side')verticalBody(p);
  else hybrid(r,false,p.face<0,false);
  out.fillStyle='#23133177';out.beginPath();out.ellipse(0,0,33,6,0,0,tau);out.fill();
  out.drawImage(layer,-90,-140,180,148);
  sight(p);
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
  $('hint').textContent=done?'✕ · Repetir':loot?'← Huye con el diamante':rob?'Joyería · '+Math.floor(100*p.timer/duration)+' %':can?'✕ / E · Robar':connected?'L3 · Correr   /   L2 · Apuntar':'Acércate a la vitrina →';
}
Promise.all([ready,displays.decode()]).then(()=>{
  let last=performance.now();
  function frame(now){
    if(!document.hidden){update(clamp((now-last)/1000,0,.06),controls());draw(now/1000)}
    last=now;requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}).catch(()=>{$('goal').textContent='Error de carga · Recarga la página'});
