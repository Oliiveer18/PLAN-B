// v17.2: time-symmetric sampling keeps scrubbing independent of display rate.
(function(sequence){
function ease(x){
  const u=Math.min(1,Math.max(0,x));
  return u*u*(3-2*u);
}
function pose(t){
  const r=sequence(t,true);
  if(t<.55 || t>7.55)return r;
  const samples=[-.04,-.02,0,.02,.04].map(dt=>dt?sequence(t+dt,true):r);
  const mean=f=>(f(samples[0])+4*f(samples[1])+6*f(r)+4*f(samples[3])+f(samples[4]))/16;
  let pelvis=mean(s=>s.hip[1]);
  r.legs=r.legs.map(({ankle,tilt},i)=>{
    // Filter only in flight. Preserve takeoff, touchdown and planted world X.
    const lift=-10-ankle[1],w=ease(lift/5);
    const x=ankle[0]+w*(mean(s=>s.legs[i].ankle[0])-ankle[0]);
    const height=lift+w*(mean(s=>-10-s.legs[i].ankle[1])-lift);
    const y=-10-height+.19*r.sprint*height*ease(height/22);
    // Soft reach limit keeps the knee away from a straight-leg snap.
    const limit=y-Math.sqrt(45.25**2-x*x);
    pelvis+=ease(r.speed/45)*.78*Math.log1p(Math.exp((limit-pelvis)/.78));
    return {ankle:[x,y],tilt:Math.max((y+10)/9,Math.min((-10-y)/24,tilt))};
  });
  r.hip=[0,pelvis];
  for(const leg of r.legs){
    const [x,y]=leg.ankle,dy=y-pelvis,d=Math.hypot(x,dy);
    const h=Math.sqrt(529-d*d/4)/d;
    leg.knee=[x/2+dy*h,pelvis+dy/2-x*h];
  }
  return r;
}
if(typeof module!=='undefined')module.exports=pose;
else globalThis.kayMotion=pose;
})(typeof module!=='undefined'?require('./sequence').sequence:kaySequence);
