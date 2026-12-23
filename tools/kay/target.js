const clamp=(v,a,b)=>Math.max(a,Math.min(v,b));
// Coordinates relative to the primary shoulder. Align the barrel, 3.5 px
// above the grip, with the target. Fold the elbow to absorb the impulse.
function track(r,dx,dy,kick){
  const pitch=clamp(Math.atan2(dy,dx)+Math.asin(3.5/Math.hypot(dx,dy)),-.8,.72);
  const reach=34-5*kick,fore=Math.hypot(2,14);
  const bend=Math.acos((reach**2-22**2-fore**2)/(44*fore));
  const angle=pitch-Math.PI/2+Math.atan2(fore*Math.sin(bend),22+fore*Math.cos(bend))-.095*kick;
  const base=armPose(r,false);
  r.arms={mainAngle:angle-base.angle,mainFlex:bend-Math.atan2(2,14)-base.flex,
          supportAngle:0,supportFlex:0};
  r.pitch=pitch-.24*kick;
}
