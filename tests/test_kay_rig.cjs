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
