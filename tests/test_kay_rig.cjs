const assert=require('node:assert/strict');
const {skeleton}=require('../tools/kay/rig');
for(const running of [false,true]){
  const stride=running?112:74, support=running?.25:.5;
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
        assert(Math.abs(distance+legs[1].ankle[0]-(running?12:stride*support/2))<1e-6);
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
  for(const join of [stride,stride*(run?.25:.5)]){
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

const {runSample}=require('../tools/kay/rig');
for(const rate of [1,1.3]){
  assert.equal(runSample(2.5/rate,rate).distance,396);
  assert.equal(runSample(2.5,rate).weight,0);
  const delta=runSample(1,rate).distance-runSample(.5,rate).distance;
  assert(Math.abs(2*delta-176*rate)<1e-8);
}
for(let i=0;i<150;i++){
  const {distance,weight}=runSample(i/60);
  assert.deepEqual(skeleton(distance,weight,true,i/60),sprint(distance,weight,i/60));
}

// Scrub the v17 trip at 1 ms intervals, including both speed ramps.
const {sequence}=require('../tools/kay/sequence');
assert.equal(sequence(3).speed,228.8);
assert.equal(sequence(6).speed,96);
assert.equal(sequence(6).aim,1);
assert.deepEqual(sequence(8).legs,sequence(10).legs);
let prev=sequence(0),drift=0;
for(let i=1;i<=10000;i++){
  const now=sequence(i/1000);
  assert(now.distance>=prev.distance-1e-8);
  now.legs.forEach(({ankle,knee,tilt},j)=>{
    const [x,y]=prev.legs[j].ankle;
    assert(Math.hypot(ankle[0]-x,ankle[1]-y)<1.2);
    for(const point of [now.hip,ankle])
      assert(Math.abs(Math.hypot(knee[0]-point[0],knee[1]-point[1])-23)<1e-6);
    for(const toe of [-9,24])
      assert(ankle[1]+10*Math.cos(tilt)+toe*Math.sin(tilt)<.001);
    if(y===-10 && ankle[1]===-10)
      drift+=Math.abs(x+prev.distance-ankle[0]-now.distance);
  });
  prev=now;
}
console.log('Total planted ankle drift (px)',drift);
assert(drift<.1);
