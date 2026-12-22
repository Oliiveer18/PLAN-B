const assert=require('node:assert/strict');
const {skeleton}=require('../tools/kay/rig');
for(const running of [false,true]){
  const stride=running?112:74, support=running?.35:.5;
  let max=0;
  for(let i=0;i<1000;i++){
    const distance=i*stride/1000;
    for(const weight of [0,.25,.5,.75,1]){
      const {legs,hip}=skeleton(distance,weight,running,0);
      for(const {knee,ankle,d} of legs){
        max=Math.max(max,d);
        for(const endpoint of [hip,ankle])
          assert(Math.abs(Math.hypot(knee[0]-endpoint[0],knee[1]-endpoint[1])-23)<1e-6);
        assert(ankle[1]<=-10);
      }
      if(weight===1 && i/1000<support)
        assert(Math.abs(distance+legs[1].ankle[0]-stride*support/2)<1e-6);
    }
  }
  assert.deepEqual(skeleton(stride,1,running,0),skeleton(0,1,running,0));
  console.log({running,max});
}

// Finite differences on either side of landing and takeoff, in world space.
for(const run of [false,true]){
  const stride=run?112:74;
  const foot=x=>{
    const [a,b]=skeleton(x,1,run,0).legs[1].ankle;
    return [a+x,b];
  };
  for(const join of [stride,stride*(run?.35:.5)]){
    const eps=.0001;
    for(const dir of [-1,1]){
      const delta=foot(join+dir*eps).map((v,i)=>v-foot(join)[i]);
      assert(Math.hypot(...delta)/eps<.001,'abrupt foot contact');
    }
  }
  for(let i=0;i<1000;i++){
    const l=skeleton(stride*i/1000,1,run,0).legs[1];
    for(const x of [-9,24])
      assert(l.ankle[1]+10*Math.cos(l.tilt)+x*Math.sin(l.tilt)<.001,'shoe below floor');
  }
}

// Escape cycle uses the exact v16 stride length and translational speed.
const {sprint}=require('../tools/kay/rig');
let airborne=0;
for(let i=0;i<1000;i++){
  const distance=112*i/1000;
  for(const w of [0,.25,.5,.75,1]){
    const {hip,legs}=sprint(distance,w,0);
    for(const {ankle,knee,tilt} of legs){
      for(const end of [hip,ankle])
        assert(Math.abs(Math.hypot(knee[0]-end[0],knee[1]-end[1])-23)<1e-6);
      for(const x of [-9,24])
        assert(ankle[1]+10*Math.cos(tilt)+x*Math.sin(tilt)<.001);
    }
    if(w===1){
      if(i<250)assert(Math.abs(distance+legs[1].ankle[0]-12)<1e-6);
      if(legs.every(l=>l.ankle[1]<-10))airborne++;
    }
  }
}
assert(airborne>=495 && airborne<=500);
assert.deepEqual(sprint(0,1,0),sprint(112,1,0));
