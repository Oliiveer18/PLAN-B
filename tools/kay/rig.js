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
