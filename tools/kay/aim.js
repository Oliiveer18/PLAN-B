'use strict';
let manual=null,left=false,lastShot=-Infinity;
const canvas=$('screen'),floorY=446,zoom=3;
// Rasterize articulated pieces at display resolution, keeping hard pixel edges.
layer.width=180*zoom;
layer.height=148*zoom;
c.scale(zoom,zoom);
function recoil(age){
  if(age<0||age>.32)return 0;
  const u=age/.045;
  return u*Math.exp(1-u)*(1-(age/.32)**2);
}
// Move only the swinging ankle on the final step. Re-solve both knees
// after limiting pelvis height so the planted foot keeps its world position.
function settle(r,t){
  if(t<=1.83)return;
  const u=clamp((t-1.83)/.37,0,1);
  r.legs[1].ankle[0]-=9*u*u*(3-2*u);
  for(const {ankle:[x,y]} of r.legs){
    r.hip[1]=Math.max(r.hip[1],y-Math.sqrt(45.75**2-x*x));
  }
  for(const leg of r.legs){
    const [x,y]=leg.ankle,dy=y-r.hip[1];
    const k=Math.sqrt(529/(x*x+dy*dy)-.25);
    leg.knee=[x/2+dy*k,r.hip[1]+dy/2-x*k];
  }
}
function drawAim(t){
  const r=kayMotion(5.1+t);
  settle(r,t);
  const sign=left?-1:1,origin=left?800:280;
  const age=Math.min(t-lastShot,...($('shots').checked?[.64,1.52,2.54,3.46].filter(at=>at<=t).map(at=>t-at):[]));
  const kick=recoil(age);
  const target=manual||[810+110*Math.cos(t*tau/4),216-151*Math.sin(t*tau/2)];
  const tx=left?1080-target[0]:target[0],ty=target[1];
  Object.assign(r,{refined:true,aim:1,item:$('item').value,lean:.055,
    flash:age>=0&&age<.075?1-age/.075:0});
  // Snap the whole upper body once, including breathing. Rotating a sprite
  // at a fractional origin otherwise resamples different rows on each frame.
  const x=r.hip[0]+Math.sin(r.lean)*r.breath;
  const y=r.hip[1]-Math.cos(r.lean)*r.breath;
  r.torso=[Math.round(x*zoom)/zoom,Math.round(y*zoom)/zoom];
  const joints=[];
  r.capture=(far,m,pose)=>{
    m=new DOMMatrix().scale(1/zoom).multiply(m);
    const elbow=m.rotate(pose.angle*180/Math.PI).translate(0,22);
    joints.push([m,elbow,elbow.rotate(-pose.flex*180/Math.PI).translate(2,14)]);
  };
  const shoulder=new DOMMatrix().translate(...r.torso).rotate(r.lean*180/Math.PI).translate(-2,-23);
  track(r,(target[0]-280)/zoom-shoulder.e,(ty-floorY)/zoom-shoulder.f,kick);
  showBones=$('rig').checked;
  c.clearRect(0,0,180,148);c.imageSmoothingEnabled=false;
  hybrid(r,false,left,false);
  if(showBones)for(const chain of joints){
    c.strokeStyle='#71ffdf';c.lineWidth=1;c.beginPath();
    for(const m of chain)c.lineTo(m.e,m.f);
    c.stroke();
    for(const m of chain){c.fillStyle='#ffcb68';c.fillRect(m.e-1.5,m.f-1.5,3,3)}
  }
  out.imageSmoothingEnabled=false;
  // Quantize camera travel in display pixels, not three-pixel source steps.
  const camera=Math.round(sign*(r.distance-700)*zoom);
  const tile=Math.floor(camera/zoom);
  out.drawImage(scene,600+tile,540,361,160,tile*zoom-camera,0,361*zoom,480);
  out.fillStyle='#13142266';out.fillRect(0,0,1080,480);
  out.fillStyle='#1f101c88';out.beginPath();out.ellipse(origin,floorY,98,15,0,0,tau);out.fill();
  out.drawImage(layer,origin-270,floorY-420,540,444);
  out.save();out.translate(tx,ty);
  out.strokeStyle='#17162a';out.lineWidth=9;
  out.beginPath();out.arc(0,0,24,0,tau);out.stroke();
  out.strokeStyle=manual?'#77ffde':'#ffd175';out.lineWidth=4;out.stroke();
  for(let i=0;i<4;i++){out.rotate(Math.PI/2);out.fillStyle=out.strokeStyle;out.fillRect(-2,15,4,19)}
  out.fillStyle='#fff';out.fillRect(-3,-3,6,6);out.restore();
  $('clock').textContent=(r.speed>95?'MARCHA':r.speed>.1?'FRENADA':'EN PIE')+' · '+t.toFixed(2)+' s';
  $('time').value=Math.floor(t*1000);
}
function aimAt(e){
  const box=canvas.getBoundingClientRect();
  const x=(e.clientX-box.left)*1080/box.width;
  manual=[clamp(left?1080-x:x,560,1040),clamp((e.clientY-box.top)*480/box.height,40,440)];
}
canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);aimAt(e)};
canvas.onpointermove=e=>{if(canvas.hasPointerCapture(e.pointerId))aimAt(e)};
$('auto').onclick=()=>manual=null;
$('flip').onclick=()=>left=!left;
function play(on){playing=on;$('pause').textContent=on?'Pausa':'Reproducir'}
$('pause').onclick=()=>play(!playing);
$('fire').onclick=()=>{lastShot=time;play(true)};
$('time').oninput=e=>{play(false);time=+e.target.value/1000;lastShot=-Infinity};
ready.then(()=>{
  let last=performance.now();
  document.addEventListener("visibilitychange",()=>{last=performance.now()});
  function frame(now){
    if(playing && !document.hidden)time+=clamp(now-last,0,100)*.001*Number($('speed').value);
    if(time>=4){time%=4;lastShot=-Infinity}
    last=now;drawAim(time);requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
});
