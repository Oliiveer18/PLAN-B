const $=id=>document.getElementById(id);
const out=$('screen').getContext('2d');
const layer=document.createElement('canvas');
layer.width=180; layer.height=148;
const c=layer.getContext('2d');
const atlas=G.SPR.kayHD=new Image(), scene=new Image();
atlas.src='../../assets/kay_hd_atlas.png';
scene.src='../../docs/qa/kay_scene_14_near.png';
let showBones=false, playing=true, time=0;

// Reuse the original shading and outlines. Clip only inside the isolated study.
function piece(key,x,y,w,h,dx,dy,outline) {
  const [u,v]=G.KAY_HD_ATLAS.sprites[key].rect;
  c.save();
  c.translate(dx-x,dy-y);
  if(outline){
    c.beginPath();
    for(const [a,b] of outline)c.lineTo(a,b);
    c.closePath(); c.clip();
  }
  c.drawImage(atlas,u+x,v+y,w,h,x,y,w,h);
  c.restore();
}
function link(a,b,paint){
  c.save(); c.translate(...a); c.rotate(-Math.atan2(b[0]-a[0],b[1]-a[1]));
  paint(); c.restore();
}
function panel(color,points){
  c.fillStyle=color;c.beginPath();
  for(const [x,y] of points)c.lineTo(x,y);
  c.closePath();c.fill();
}
function drawLeg(hip,{knee,ankle,tilt},far){
  c.save();
  if(far)c.filter='brightness(68%)';
  c.translate(...ankle); c.rotate(tilt);
  piece('m_side_idle',5,105,33,19,-9,-9,[[6,112],[11,109],[24,106],[27,113],[38,117],[38,124],[5,124]]);
  c.rotate(-tilt); c.translate(-ankle[0],-ankle[1]);
  link(knee,ankle,()=>{
    panel('#180f21',[[-11,-3],[-5,-8],[6,-7],[10,-2],[10,8],[7,23],[-9,23],[-12,14]]);
    panel('#473049',[[-9,-2],[-4,-6],[5,-5],[8,-1],[8,9],[5,21],[-7,21],[-10,13]]);
    panel('#75506a',[[-9,2],[-3,-4],[5,-2],[6,1],[0,9],[-8,14],[-4,8]]);
    panel('#291c31',[[-8,16],[7,10],[5,17],[0,19],[3,15]]);
    c.fillStyle='#24172d';c.fillRect(-8,19,15,3);
  });
  link(hip,knee,()=>piece('side_aim',16,66,29,30,-14,-7,
    [[22,66],[45,67],[37,89],[28,96],[16,88]]));
  c.restore();
}
function arm(angle,far){
  c.save();c.translate(-1,-23);c.rotate(angle);
  if(far)c.filter='brightness(65%)';
  piece('m_side_idle',8,40,22,32,-11,-5,
    [[12,40],[24,41],[29,49],[28,69],[11,72],[8,60]]);
  c.translate(0,20); c.rotate(-.16-Math.abs(angle)*.52);
  piece('m_side_idle',12,62,20,22,-8,-4,
    [[14,62],[27,62],[31,79],[28,84],[19,83],[12,70]]);
  c.restore();
}
function hybrid(r,aim,left,classic){
  const legPainter=classic?drawLeg:cargoLeg;
  c.save();c.translate(90,140);if(left)c.scale(-1,1);
  // In profile the far glove must also pass behind the hips and thighs.
  const behind=!classic&&!aim&&r.supportBehind;
  if(behind){
    c.save();c.translate(...r.hip);c.rotate(r.lean);
    sleeve(r,true);c.restore();
  }
  legPainter(r.hip,r.legs[0],true);
  legPainter(r.hip,r.legs[1],false);
  c.save();c.translate(...(r.torso||r.hip));c.rotate(aim?0:r.lean);
  if(!r.torso)c.translate(0,-r.breath);
  if(aim){
    piece('side_aim',0,0,83,68,-39,-67);
    G.drawEquipmentSprite(c,'pistol','side',34,-20,1,1);
  }else{
    if(classic)arm(-r.shoulder,true);else if(!behind)sleeve(r,true);
    if(r.sprint){
      // Counter-rotate at the neck to keep the gaze ahead during the drive.
      piece('m_side_idle',0,32,41,39,-21,-38);
      c.save();c.translate(0,-36);c.rotate(-.30*r.sprint);
      piece('m_side_idle',0,0,41,39,-21,-34);
      c.restore();
    }else if(r.look){
      piece('m_side_idle',0,34,41,37,-21,-36);
      piece('m_front_idle',0,0,61,39,-32,-70);
    }else piece('m_side_idle',0,0,41,71,-21,-70);
    // Cover the sleeve baked into the reference jacket.
    panel('#26172c',[[-12,-26],[4,-23],[5,-2],[-12,-2]]);
    c.fillStyle='#442c46';c.fillRect(-10,-19,11,10);
    if(classic)arm(r.shoulder,false);else {vest();sleeve(r,false);}
  }
  c.restore();
  if(showBones){
    c.strokeStyle='#76ffeb';c.lineWidth=1.5;
    for(const l of r.legs){
      c.beginPath();c.moveTo(...r.hip);c.lineTo(...l.knee);c.lineTo(...l.ankle);c.stroke();
      for(const p of [r.hip,l.knee,l.ankle]){c.beginPath();c.arc(...p,2,0,tau);c.stroke()}
    }
  }
  c.restore();
}
// Continuous travel with a short acceleration and braking ramp at each end.
function motion(t){
  const n=Math.floor(t/2.5), u=t%2.5, ramp=.25, running=n===2;
  const s=Math.min(u,2.5-u), weight=n?Math.min(1,s/ramp):0;
  let d=s<ramp?s*s/(2*ramp):s-ramp/2;
  if(u>1.25)d=2.25-d;
  if(running)return {n,running,left:true,aim:false,...runSample(u)};
  const distance=n?d*96:0;
  return {n,weight,running,distance,left:n===2,aim:n===3};
}
function render(t){
  const whole=$('mode').selectedIndex===7;
  const latest=$('mode').selectedIndex>=6;
  const compare=$('mode').selectedIndex>=5;
  const continuous=compare || $('mode').selectedIndex===4;
  const returning=continuous && t>=10;
  if(continuous)t%=10;
  const turning=continuous && t>=8.75 && t<9.05;
  const facingLeft=returning!==(t>=9.05);
  const r=continuous?kaySequence(t):null;
  const escape=$('mode').selectedIndex===3;
  const sample=continuous?{n:0,running:r.speed>155,left:facingLeft,aim:r.aim>.5,
    distance:r.distance,weight:r.speed}:motion(escape?5+t%2.5:t);
  const {n,running,left,aim}=sample;

  const mode=$('mode').selectedIndex, rhythm=mode===2;
  out.imageSmoothingEnabled=false;
  out.fillStyle='#202232';out.fillRect(0,0,1080,510);
  out.font='bold 20px system-ui';out.fillStyle='#ffcb74';
  const label=(latest?Math.abs(t-8.9)<.44:turning)?'GIRO':t<.6?'REPOSO':t<2.2?'MARCHA':t<2.9?'ACELERACIÓN':t<4.2?'HUIDA':
    t<4.9?'FRENADA':t<5.1?'MARCHA':t<6.8?'MARCHA APUNTANDO':t<7.65?'ALTO':t<8.2?'BAJAR ARMA':'REPOSO';
  out.fillText(continuous?label+'    /    '+Math.round(r.speed)+' px/s':escape?"KAY    /    CARRERA DE HUIDA":['01   REPOSO','02   MARCHA','03   CARRERA','04   MARCHA APUNTANDO'][n],22,32);
  out.fillText((t+(returning?10:0)).toFixed(2)+' s',963,32);
  for(let i=0;i<2;i++){
    const a=540*i;
    const {weight,distance}=escape&&!i?runSample(t%2.5,1):sample;
    const travel=returning?860.8-distance:distance;
    const camera=continuous?Math.round(travel*.78):0;
    const x=continuous?165+travel-camera:270+(left?-1:1)*(distance-(n?(running?198:108):0));
    c.clearRect(0,0,180,148);c.imageSmoothingEnabled=false;
    if(whole && i){
      const offset=t-8.9, seconds=Number($('tempo').value)/1000;
      if(Math.abs(offset)<seconds/2) drawTurn(offset/seconds+.5,returning);
      else refinedProfile(kayMotion(t),t,returning!==(offset>=0),true);
    }else if(latest){
      if(!i && !whole) refinedProfile(r,t,left);
      else if(Math.abs(t-8.9)<.44) pivot(t-8.9,returning,r);
      else refinedProfile(kayMotion(t),t,left);
    }else if(compare){
      if(i) refinedProfile(r,t,left);
      else if(turning) G.drawKayHD(c,{masked:true,x:15,y:23,face:Math.PI/2,simT:t,state:'idle'});
      else hybrid(r,false,left,false);
    }else if(turning){
      G.drawKayHD(c,{masked:true,x:15,y:23,face:Math.PI/2,simT:t,state:'idle'});
    }else if(continuous&&i)hybrid(r,false,left,false);
    else if(escape)hybrid(sprint(distance,weight,t),false,left,false);
    else if((i&&!rhythm)||(!i&&mode===0))hybrid(skeleton(distance,weight,running,t,!i),aim,left,!i);
    else G.drawKayHD(c,{masked:true,x:15,y:23,face:left?Math.PI:0,simT:t,
      state:weight?'move':'idle',gun:aim,alarm:running,
      walk:distance/(i?(running?112:74)/(4*(running?2.45:3.1)):6)});
    out.drawImage(scene,380+camera,continuous?538:475,540,170,a,48,540,170);
    out.fillStyle='#210f2455';out.beginPath();out.ellipse(a+x,201,34,8,0,0,tau);out.fill();
    out.drawImage(layer,a+Math.round(x)-90,61);
    out.fillStyle='#151624';out.fillRect(a,218,538,292);
    out.fillStyle='#383646';out.fillRect(a,493,538,1);
    out.drawImage(layer,a+90,213,360,296);
    out.fillStyle='#fff';out.fillText(whole?(i?'v17.3':'v17.2'):latest?(i?'v17.2':'v17.1'):compare?(i?'v17.1':'v17'):continuous?(i?'v17':'v14'):escape?(i?'v16   +30 %':'Base'):i?(rhythm?'Ritmo':'v16'):(mode?'v14':'v15'),a+18,249);
    out.fillStyle='#a5a9bd';out.fillText('2×',a+486,249);
  }
  out.fillStyle='#36384c';out.fillRect(539,48,2,462);
}
if($('mode')){
$('mode').onchange=()=>{time=0;$('tempo').hidden=$('mode').selectedIndex!==7;$('marks').style.display=$('mode').selectedIndex>=4?'':'none'};
$('marks').onclick=e=>{
  if(!e.target.dataset.at)return;
  time=Number(e.target.dataset.at);
  playing=true;
  $('pause').textContent='Pausa';
};
$('pause').onclick=()=>{$('pause').textContent=(playing=!playing)?'Pausa':'Reproducir'};
$('bones').onclick=()=>{$('bones').textContent=(showBones=!showBones)?'Ocultar huesos':'Ver huesos'};
$('time').oninput=e=>{time=+e.target.value;playing=false;$('pause').textContent='Reproducir'};
}
// Source rectangles and ground pivots in original pixels. Mirror the entire pose.
const turnSource=new Image();
turnSource.src='turn-source.png';
const turnViews=[
  [102,210,203,125],[430,205,526,124],[730,262,859,122],
  [1055,292,1199,121],[1400,316,1558,121]
];
function drawTurn(progress,returning){
  const frame=Math.min(8,Math.floor(progress*9));
  const [x,width,pivotX,height]=turnViews[Math.min(frame,8-frame)];
  const scale=height/610;
  c.save();
  c.translate(90,140);
  if(returning!==(frame>4))c.scale(-1,1);
  c.imageSmoothingEnabled=true;
  c.imageSmoothingQuality='high';
  c.drawImage(turnSource,x,130,width,610,Math.round((x-pivotX)*scale),-height,
              Math.round(width*scale),height);
  c.restore();
}
const ready=Promise.all([atlas.decode(),scene.decode(),turnSource.decode()]);
if($('mode'))ready.then(()=>{
  let last=performance.now();
  function frame(now){
    const duration=[10,10,10,2.5,20,20,20,20][$('mode').selectedIndex];
    $('time').max=duration-.01;
    time=(time+(playing?(now-last)*.001*Number($('speed').value):0))%duration;
    last=now;$('time').value=time;render(time);requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
});

// Shift weight before the pivot. The eyes lead the shoulders into the turn.
function refinedProfile(base,t,left,profileOnly=false){
  const r={...base,refined:true};
  const pulse=(center,width)=>Math.max(0,1-Math.abs(t-center)/width);
  r.lean+=.09*pulse(.92,.32)+.06*pulse(2.48,.35)
          -.105*pulse(4.55,.38)-.08*pulse(7.08,.32);
  const offset=t-8.9, edge=profileOnly?Infinity:Math.abs(offset);
  if(edge<.16){
    const shift=Math.round(3*Math.sin(offset*10))*(left?1:-1);
    c.save();
    c.translate(90,140);
    piece('m_front_idle',0,71,61,52,-32,-52);
    c.translate(shift,Math.round(3*pulse(0,.16)));
    piece('m_front_idle',0,0,61,75,-32,-123);
    c.restore();
    return;
  }
  r.look=offset<0 && edge<.28;
  if(edge<.4){
    const weight=pulse(.16,.24);
    r.hip=[0,base.hip[1]+4*weight];
    r.breath*=1-weight;
    r.swing+=.32*weight;
    r.legs=base.legs.map((leg,i)=>{
      const x=leg.ankle[0]+(i?12:0)*weight;
      const y=leg.ankle[1]-(i?4*Math.sin(Math.PI*weight):0);
      const dy=y-r.hip[1],d=Math.hypot(x,dy);
      const h=Math.sqrt(23**2-d*d/4)/d;
      return {...leg,ankle:[x,y],knee:[x/2+dy*h,r.hip[1]+dy/2-x*h]};
    });
  }
  hybrid(r,false,left,false);
}

// Two steps around a planted foot. Project hips, knees and shoulders separately.
function pivot(dt,returning,r){
  const u=(dt+.44)/.88;
  const smooth=x=>.5-.5*Math.cos(Math.PI*Math.min(1,Math.max(0,x)));
  const yaw=Math.PI*smooth(u),side=Math.cos(yaw),front=Math.sin(yaw);
  const open=smooth((u-.04)/.36),close=smooth((u-.60)/.36);
  const spread=open-close,transfer=smooth((u-.4)/.2);
  const shift=-6*spread+3*Math.sin(2*yaw);
  const hipY=-55+3*spread+2*Math.sin(2*yaw)**2;
  c.save();c.translate(90,140);if(returning)c.scale(-1,1);
  for(const i of [0,1]){
    const sign=i?-1:1,step=i?open+close:transfer;
    const x=r.legs[i].ankle[0]*(1-(i?step:2*step))+ (i?-18*spread:0);
    const y=-10-5*Math.sin(Math.PI*step)**2;
    const hip=[shift+sign*8*front,hipY];
    const knee=[(x+hip[0])/2+side*(4+4*spread), (hipY+y)/2];
    const flip=i?step>1.5:step>.5;
    c.save();
    if(flip)c.scale(-1,1);
    const orient=([a,b])=>[flip?-a:a,b];
    cargoLeg(orient(hip),{ankle:orient([x,y]),knee:orient(knee),tilt:0,foreshorten:front},!i);
    c.restore();
    if(showBones){
      c.strokeStyle='#76ffeb';c.beginPath();c.moveTo(...hip);c.lineTo(...knee);c.lineTo(x,y);c.stroke();
    }
  }
  c.translate(shift,hipY-r.breath*(1-spread));
  if(side<0)c.scale(-1,1);
  const arm={swing:.20*spread*Math.abs(side),bend:.22*spread};
  c.save();c.translate(16*front,0);sleeve(arm,true);c.restore();
  if(front<.46){
    piece('m_side_idle',0,0,41,71,-21,-70);
    vest();
  }else{
    // Three-quarter chest with the near shoulder overlapping the vest.
    c.save();c.scale(.7+.3*front,1);
    piece('m_front_idle',10,33,42,39,-21,-35);
    c.restore();
    piece('m_front_idle',0,0,61,40,-32+Math.round(6*Math.abs(side)),-69);
  }
  c.translate(-18*front,0);sleeve(arm,false);
  c.restore();
}
