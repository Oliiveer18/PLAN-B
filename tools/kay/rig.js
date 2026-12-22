// Profile study. Coordinates in native atlas pixels, origin at ground level.
const tau = 2*Math.PI;
function leg(phase, weight, running, hipY,classic) {
  const support=running?.35:.5, stride=running?112:74;
  const swing=Math.max(0,(phase-support)/(1-support));
  const reach=stride*support/2;
  let x=phase<support ? reach-phase*stride :
    -reach*Math.cos(Math.PI*swing)-(running?10:4)*Math.sin(tau*swing);
  const arc=Math.sin(Math.PI*swing);
  let lift=(running?22:10)*arc;
  let tilt=arc*(.55+.35*Math.cos(Math.PI*swing));
  if(!classic && phase>=support){
    // Cubic flight joins the support at the same horizontal velocity.
    const u=swing, travel=stride*(1-support);
    x=-reach+(2*reach+travel)*u*u*(3-2*u)-travel*u;
    const early=Math.cos(Math.PI*u);
    lift=(running?24:11)*arc*arc*(1+.47*early);
    tilt=arc*arc*((running?.61:.32)+.69*early);
    // Bound the sole by its toe (24px) and heel (9px) at every blend weight.
    tilt=Math.max(-lift/9,Math.min(lift/24,tilt));
  }
  const ankle=[weight*x-3*(1-weight),-10-weight*lift];
  const dx=ankle[0], dy=ankle[1]-hipY, d=Math.hypot(dx,dy);
  // Equal 23px links. Bend towards the leading edge of the character.
  const h=Math.sqrt(Math.max(0,23**2-d*d/4));
  return {ankle,knee:[dx/2+dy*h/d,hipY+dy/2-dx*h/d],
    tilt:weight*tilt,d};
}
function skeleton(distance,weight,running,t,classic=false) {
  if(running && !classic)return sprint(distance,weight,t);
  const p=distance/(running?112:74)%1;
  const wave=Math.cos(tau*p);
  let y=-55+weight*((running?5.5:2)+2*Math.cos(2*tau*p));
  if(!classic){
    // Lowest just after contact. Keep enough reach for the trailing foot.
    y=-55+weight*((running?6.9:3.85)+(running?2.45:1.55)*Math.cos(2*tau*(p-.09)));
  }
  const drive=Math.cos(tau*(p-.045));
  const bend=weight*(running?1.06:.33);
  return {bend, swing:weight*(running ? .95 : .60)*drive,
    hip:[0,y],legs:[leg((p+.5)%1,weight,running,y,classic),leg(p,weight,running,y,classic)],
    shoulder:weight*wave*(running?1.04:.75), lean:weight*(running?.21:.045),
    breath:(1-weight)*Math.sin(t*2.7)*1.3};
}
if(typeof module!=='undefined') module.exports={skeleton};

// Escape study. Phase, ankle X/Y, toe angle, then derivatives per cycle.
// Both ends of stance travel backwards at exactly the speed of the ground.
const escapeKeys=[
  [0,12,-10,0,-112,0,0],
  [.25,-16,-10,0,-112,0,0],
  [.38,-34,-28,.76,-63,-172,5],
  [.52,-31,-41,1.15,87,-35,0],
  [.65,-13,-34,1,190,52,-3],
  [.79,15,-30,.22,181,70,-7],
  [.89,26,-24,-.24,0,156,0],
  [1,12,-10,0,-112,0,0]
];
function sprintLeg(p,y,w){
  const i=escapeKeys.findIndex(k=>k[0]>p);
  const a=escapeKeys[i-1],b=escapeKeys[i],dt=b[0]-a[0],u=(p-a[0])/dt;
  function channel(j){
    return a[j]+(b[j]-a[j])*u*u*(3-2*u)
      +dt*u*(1-u)*((1-u)*a[j+3]-u*b[j+3]);
  }
  const x=w*channel(1)-3*(1-w), lift=w*(-10-channel(2));
  const tilt=Math.max(-lift/9,Math.min(lift/24,w*channel(3)));
  const dy=-10-lift-y, d=Math.hypot(x,dy);
  const h=Math.sqrt(Math.max(0,529-d*d/4))/d;
  return {ankle:[x,-10-lift],knee:[x/2+dy*h,y+dy/2-x*h],tilt,d};
}
function sprint(distance,weight,t){
  const p=distance/112%1,w=weight*weight*(3-2*weight);
  const bounce=Math.cos(2*tau*(p-.125));
  const y=-55+w*(5+5*bounce);
  return {hip:[0,y],legs:[sprintLeg((p+.5)%1,y,w),sprintLeg(p,y,w)],
    breath:(1-w)*Math.sin(t*2.7)*1.3,lean:w*(.44+.04*bounce),
    sprint:w,swing:w*1.23*Math.cos(tau*(p+.105)),bend:1.28*w};
}
if(typeof module!=='undefined') module.exports.sprint=sprint;

// Same 396px course at both rates. Scale the ramps with the travel clock.
function runSample(seconds,rate=1.3){
  const u=Math.min(2.5,Math.max(0,seconds*rate));
  const edge=Math.min(u,2.5-u);
  const travel=edge<.25?2*edge*edge:edge-.125;
  return {distance:176*(u>1.25?2.25-travel:travel),weight:Math.min(1,edge*4)};
}
if(typeof module!=='undefined') module.exports.runSample=runSample;
