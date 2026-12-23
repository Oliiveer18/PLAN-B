'use strict';
const displays=new Image();
displays.src='../../assets/display_variants_atlas.png';
const zoom=3,first=2.15,smash=3.12,take=4.46,storeAt=5.43;
layer.width=180*zoom;layer.height=148*zoom;c.scale(zoom,zoom);
// Seconds, pelvis X, compression, lean, grip X/Y and tool rotation.
// Coordinates relative to Kay's planted stance, positive Y down.
const beats=[
  [1.32,0,0,.03,5,-44,0],
  // Step out to leave room for extension. The elbow leads the tool.
  [1.53,-14,5,.06,2,-51,.55],
  [1.73,-27,6,.03,-2,-79,-.08],
  [1.94,-29,4,-.08,-46,-101,-1.14],
  [2.01,-28,3,.02,-24,-103,-.87],
  [2.09,-25,3,.15,4,-94,.1],
  [first,-24,5,.24,15,-74,1.02],
  [2.21,-23,7,.28,12,-73,1.16],
  [2.38,-26,5,.14,2,-87,.75],
  [2.61,-30,6,-.04,-19,-96,-.43],
  [2.84,-32,5,-.17,-56,-99,-1.32],
  [2.94,-31,3,-.08,-49,-104,-1.11],
  [3.01,-28,2,.07,-24,-108,-.63],
  [3.065,-26,3,.20,4,-97,.02],
  [smash,-25,6,.27,15,-74,1.02],
  [3.19,-21,10,.39,17,-66,1.52],
  [3.36,-23,7,.24,5,-80,.98],
  [3.57,-20,5,.13,-4,-57,.64],
  [3.87,0,1,.04,5,-44,.25],
  [4.1,4,4,.22,29,-71,0],[take,7,8,.46,45,-53,0],
  [4.64,7,7,.40,43,-62,0],[4.92,2,2,.10,25,-65,0],
  [5.18,0,2,.08,12,-60,0],[storeAt,0,3,.12,4,-57,0],
  [5.53,0,3,.12,4,-57,0],[5.79,0,1,.06,9,-51,0],
  [6.12,0,0,.03,5,-44,0],[6.32,0,0,.03,5,-44,0]
];
function sample(t){
  const i=beats.findIndex(b=>b[0]>t);
  const a=beats[i-1],b=beats[i],u=(t-a[0])/(b[0]-a[0]);
  // Monotone cubic tangents avoid stopping at each intermediate pose.
  if(t>=3.87)return a.map((v,j)=>v+(b[j]-v)*u*u*(3-2*u));
  function slope(k,j){
    const l=beats[k-1],m=beats[k],n=beats[k+1];
    if(m[0]===1.32||m[0]===3.87)return 0;
    const v=(m[j]-l[j])/(m[0]-l[0]),w=(n[j]-m[j])/(n[0]-m[0]);
    if(m[0]===first||m[0]===smash)return k===i?v:0;
    return v*w<=0?0:2*v*w/(v+w);
  }
  return a.map((v,j)=>v+(b[j]-v)*u*u*(3-2*u)
    +(b[0]-a[0])*u*(1-u)*((1-u)*slope(i-1,j)-u*slope(i,j)));
}
function step(t,start,end){
  const u=Math.max(0,Math.min(1,(t-start)/(end-start)));
  return u*u*(3-2*u);
}
function pose(t){
  const [,x,dip,lean,gx,gy,rotation]=sample(t);
  const rear=step(t,1.32,1.54)-step(t,3.69,3.87);
  const front=step(t,1.54,1.73)-step(t,3.48,3.69);
  const r={hip:[x,-52+dip],lean,breath:0,swing:0,bend:.2,item:'none'};
  r.legs=[front,rear].map((w,i)=>{
    const ax=i?-13-29*w:13-20*w,ay=-10-6*Math.sin(Math.PI*w);
    r.hip[1]=Math.max(r.hip[1],ay-Math.sqrt(45.8**2-(ax-x)**2));
    return {ankle:[ax,ay],tilt:0};
  });
  for(const leg of r.legs){
    const dx=leg.ankle[0]-x,dy=leg.ankle[1]-r.hip[1];
    const h=Math.sqrt(529/(dx*dx+dy*dy)-.25);
    leg.knee=[x+dx/2+dy*h,r.hip[1]+dy/2-dx*h];
  }
  const shoulder=new DOMMatrix().translate(...r.hip).rotate(lean*180/Math.PI).translate(-2,-23);
  const local=shoulder.inverse().transformPoint({x:gx,y:gy});
  const fore=Math.hypot(2,14);
  const bend=Math.acos(Math.max(-1,Math.min(1,(local.x**2+local.y**2-484-200)/(44*fore))));
  const angle=Math.atan2(-local.x,local.y)+Math.atan2(fore*Math.sin(bend),22+fore*Math.cos(bend));
  const base=armPose(r,false);
  r.arms={mainAngle:angle-base.angle,mainFlex:bend-Math.atan2(2,14)-base.flex,
          supportAngle:-.25-lean+rear*(2.9*lean-.52),supportFlex:.45+.46*rear};
  r.supportBehind=true;
  const relax=step(t,3.87,4.52);
  r.arms.supportAngle+=.32*relax;
  r.arms.supportFlex-=.28*relax;
  r.capture=(far,m,p)=>{
    if(!far){
      const grip=m.rotate(p.angle*180/Math.PI).translate(0,22).rotate(-p.flex*180/Math.PI).translate(2,14);
      r.grip=[grip.e/zoom-90,grip.f/zoom-140];
    }
  };
  r.rotation=rotation;
  return r;
}
function diamond(x,y,size=1){
  // Extract only the gem silhouette from the intact pedestal.
  out.save();out.translate(x,y);out.scale(size,size);
  out.beginPath();out.moveTo(-9,-2);out.lineTo(-6,-6);out.lineTo(5,-6);
  out.lineTo(9,-2);out.lineTo(0,7);out.closePath();out.clip();
  out.drawImage(displays,439,20,20,14,-10,-7,20,14);
  out.restore();
}
function glass(t){
  const state=t<first?'intact':t<smash?'cracked':t<take?'broken':'empty';
  const frame=G.DISPLAY_ATLAS.sprites['pedestal_'+state];
  out.drawImage(displays,...frame.rect,30,-84,38,84);
  if(t>=smash&&t<take)diamond(49,-59);
  const age=t-smash;
  if(age>=0&&age<.8){
    for(let i=0;i<30;i++){
      const x=36+age*(15+88*Math.sin(13*i));
      const y=-65-age*(30+13*(i%9))+360*age*age;
      if(y>0)continue;
      out.save();out.translate(x,y);out.rotate(age*(4+i));
      out.fillStyle=['#dcfbff','#87becf','#fff7cc'][i%3];
      out.beginPath();out.moveTo(-1,-1);out.lineTo(1,3+i%3);out.lineTo(2,0);out.fill();out.restore();
    }
  }
  const pulse=t<smash?t-first:t-smash;
  if(pulse>=0&&pulse<.075){
    out.fillStyle='#fff7c0';
    for(let i=0;i<8;i++){
      out.save();out.translate(37,-78);out.rotate(i*tau/8);out.fillRect(3,0,10*(1-pulse/.075),1);out.restore();
    }
  }
}
// Keep the approved pose timestamps, start playback at the hammer draw.
const startTime=beats[0][0],duration=beats.at(-1)[0]-startTime;
function paintRobbery(t){
  const r=pose(t);
  c.clearRect(0,0,180,148);c.imageSmoothingEnabled=false;
  hybrid(r,false,false,false);
  out.fillStyle='#23133177';
  for(const x of [r.hip[0],49]){out.beginPath();out.ellipse(x,0,x===49?24:36,6,0,0,tau);out.fill()}
  glass(t);
  const [x,y]=r.grip;
  // The palm cups the gem from below, then turns inward against the vest.
  // Keep the same depth as the gem on the pedestal throughout the pickup.
  if(t>=take&&t<storeAt){
    const turn=step(t,4.96,5.39);
    diamond(x+4-8*turn,y-6+3*turn);
  }
  out.drawImage(layer,-90,-140,180,148);
  if(t<3.87){
    out.save();out.translate(x,y);out.rotate(r.rotation);
    // Extend the wooden shaft behind the original modular steel head.
    out.fillStyle='#160f20';out.fillRect(-2,-15,5,17);
    out.fillStyle='#a4613d';out.fillRect(-1,-15,3,14);
    out.fillStyle='#f0ac62';out.fillRect(-1,-15,1,13);
    G.drawEquipmentSprite(out,'hammer','side',0,-11,1,1);
    out.restore();
  }
  if(showBones){
    for(const [a,b] of [[x,y],[37,-78]]){
      out.strokeStyle='#7dffdc';out.lineWidth=.8;out.beginPath();out.arc(a,b,3,0,tau);out.stroke();
    }
  }
  return r.grip;
}
