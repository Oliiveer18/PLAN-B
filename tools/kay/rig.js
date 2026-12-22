// Profile study. Coordinates in native atlas pixels, origin at ground level.
const tau = 2*Math.PI;
function leg(phase, weight, running, hipY) {
  const support=running?.35:.5, stride=running?112:74;
  const swing=Math.max(0,(phase-support)/(1-support));
  const reach=stride*support/2;
  const x=phase<support ? reach-phase*stride :
    -reach*Math.cos(Math.PI*swing)-(running?10:4)*Math.sin(tau*swing);
  const lift=(running?22:10)*Math.sin(Math.PI*swing);
  const ankle=[weight*x-3*(1-weight),-10-weight*lift];
  const dx=ankle[0], dy=ankle[1]-hipY, d=Math.hypot(dx,dy);
  // Equal 23px links. Bend towards the leading edge of the character.
  const h=Math.sqrt(Math.max(0,23**2-d*d/4));
  return {ankle,knee:[dx/2+dy*h/d,hipY+dy/2-dx*h/d],
    tilt:weight*Math.sin(Math.PI*swing)*(.55+.35*Math.cos(Math.PI*swing)),d};
}
function skeleton(distance,weight,running,t) {
  const p=distance/(running?112:74)%1;
  const wave=Math.cos(tau*p);
  const y=-55+weight*((running?5.5:2)+2*Math.cos(2*tau*p));
  return {hip:[0,y],legs:[leg((p+.5)%1,weight,running,y),leg(p,weight,running,y)],
    shoulder:weight*wave*(running?1.04:.75), lean:weight*(running?.21:.045),
    breath:(1-weight)*Math.sin(t*2.7)*1.3};
}
if(typeof module!=='undefined') module.exports={skeleton};
