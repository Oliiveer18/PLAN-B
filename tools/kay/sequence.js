(function({skeleton,sprint}){
const tau=2*Math.PI;
// Absolute-time sampling keeps playback, slow motion and scrubbing identical.
const mix=(a,b,u)=>a+(b-a)*u;
function smooth(x){
  const u=Math.max(0,Math.min(x,1));
  return u*u*(3-2*u);
}
// Integrated smooth velocity step, including the constant-speed tail.
function ramp(t,start,width){
  const x=(t-start)/width;
  if(x<=0)return 0;
  if(x>=1)return width*(x-.5);
  return width*x*x*x*(1-x/2);
}
function route(t){
  const change=(a,b,w)=>smooth((t-a)/w)-smooth((t-b)/w);
  const walk=change(.6,6.8,.6),run=change(2.2,4.2,.7);
  const moving=ramp(t,.6,.6)-ramp(t,6.8,.6);
  const fast=ramp(t,2.2,.7)-ramp(t,4.2,.7);
  const distance=96*moving+(228.8-96)*fast;
  const phase=.25+96/74*(moving-fast)+228.8/112*fast;
  return {distance,phase,walk,run,aim:change(5.1,7.65,.55),speed:96*walk+132.8*run};
}
function sequence(t,softRelease=false){
  const {distance,phase,walk,run,aim,speed}=route(t);
  const p=phase%1;
  const a=skeleton(p*74,1,false,t),b=sprint(p*112,1,t);
  const blend=(x,y)=>mix(x,y,run);
  const hip=[0,mix(-55,blend(a.hip[1],b.hip[1]),walk)];
  const legs=a.legs.map((l,i)=>{
    const other=b.legs[i],q=(p+(i?0:.5))%1;
    const ankle=l.ankle.map((v,k)=>mix(k?-10:-3,blend(v,other.ankle[k]),walk));
    // Anchor each planted foot to a world coordinate during speed changes.
    // Fade the correction away during flight, before switching to the next step.
    const delta=q>.75?q-1:q;
    // The last landing during braking stays planted for a walking half-cycle.
    const release=phase-delta>=Math.floor(route(4.9).phase*2)/2 ? .5 : .25;
    const lock=smooth((delta+.18)/.18)*(1-smooth((delta-release)/.2));
    if(lock && t>1.5 && t<5.7){
      let lo=0,hi=8;
      for(let j=0;j<30;j++){
        const mid=(lo+hi)/2;
        if(route(mid).phase<phase-delta)lo=mid;else hi=mid;
      }
      const touch=route(hi);
      ankle[0]=mix(ankle[0],touch.distance+mix(18.5,12,touch.run)-distance,softRelease?lock*(1-smooth((t-5.3)/.4)):lock);
    }
    // First and last stance have no full preceding/following cycle.
    if(t<1.2 && i===1)
      ankle[0]=mix(-distance,ankle[0],smooth((distance-18.5)/10));
    if(t>6.8 && i===0)
      ankle[0]=mix(ankle[0],18.5-(phase-9.5)*74,smooth((phase-9.39)/.11));
    if(t<1.2 && i===0)ankle[0]=mix(ankle[0],l.ankle[0],smooth((phase-.28)/.22));
    if(t>6.8 && i===1)ankle[0]=mix(l.ankle[0],ankle[0],smooth((phase-9.5)/.22));
    const lift=-10-ankle[1];
    const tilt=Math.max(-lift/9,Math.min(lift/24,walk*blend(l.tilt,other.tilt)));
    return {ankle,tilt};
  });
  // Keep the pelvis inside both leg reach circles before solving knees.
  for(const {ankle:[x,y]} of legs)hip[1]=Math.max(hip[1],y-Math.sqrt(45.9**2-x*x));
  for(const l of legs){
    const x=l.ankle[0],dy=l.ankle[1]-hip[1],d=Math.hypot(x,dy);
    const h=Math.sqrt(Math.max(0,529-d*d/4))/d;
    l.knee=[x/2+dy*h,hip[1]+dy/2-x*h];
  }
  return {distance,speed,hip,legs,aim,sprint:run,
    lean:walk*blend(a.lean,b.lean)*(1-aim),
    swing:walk*blend(a.swing,b.swing),bend:walk*blend(a.bend,b.bend),
    breath:(1-walk)*1.3*Math.sin(tau*t/2.5)};
}
if(typeof module!=="undefined")module.exports={sequence,route};
else globalThis.kaySequence=sequence;
})(typeof module!=="undefined"?require("./rig"):{skeleton,sprint});
