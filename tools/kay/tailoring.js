// Profile pieces, in local joint coordinates. Keep the pocket on the outer thigh.
function cargoLeg(hip,{knee,ankle,tilt,foreshorten=0},far){
  c.save();
  if(far)c.filter='brightness(69%)';
  c.save(); c.translate(...ankle); c.rotate(tilt);
  if(foreshorten)c.scale(1-.35*foreshorten,1);
  piece('m_side_idle',5,105,33,19,-9,-9,[[6,112],[11,109],[24,106],[27,113],[38,117],[38,124],[5,124]]);
  c.restore();
  link(knee,ankle,()=>{
    panel('#190f21',[[-10,-4],[6,-7],[10,0],[9,9],[7,14],[8,18],[5,22],[-8,22],[-10,19],[-9,16],[-12,14],[-10,10]]);
    panel('#49324b',[[-9,-3],[6,-4],[8,2],[5,14],[7,18],[2,20],[-7,19],[-5,15],[-10,14]]);
    panel('#79556f',[[-8,4],[5,4],[0,9],[-8,13],[-4,8]]);
    panel('#2c1a34',[[-7,14],[6,9],[3,15],[6,17],[-6,19],[0,14]]);
    panel('#b57771',[[-10,13],[-6,9],[-8,14]]);
    panel('#64455e',[[-7,17],[2,15],[-4,18]]);
  });
  link(hip,knee,()=>{
    panel('#1b0e21',[[-12,-5],[-5,-10],[8,-9],[13,-3],[12,17],[10,25],[5,30],[-5,30],[-10,26],[-12,17]]);
    panel('#543951',[[-11,-2],[7,-7],[11,0],[10,20],[6,27],[-4,28],[-9,23]]);
    panel('#362039',[[-10,1],[-4,15],[8,20],[0,21],[8,24],[-6,27],[-10,19]]);
    panel('#855c76',[[0,1],[9,0],[9,16],[6,18],[3,13],[7,15]]);
    panel('#674660',[[-6,26],[4,23],[9,20],[6,26],[1,28]]);
    panel('#ac777d',[[6,24],[9,21],[8,24],[5,26]]);
    if(!far){
      // Flap, inset seam and clasp rotate with the thigh, clear of the knee.
      panel('#221329',[[-14,2],[3,3],[2,19],[-12,18],[-15,15]]);
      panel('#76526a',[[-12,5],[1,5],[0,17],[-11,16],[-13,14]]);
      panel('#52374e',[[-10,9],[0,10],[-3,12],[-4,16],[-10,15]]);
      panel('#322037',[[-13,3],[2,4],[2,9],[-5,11],[-13,8]]);
      panel('#976981',[[-13,3],[2,4],[0,8],[-5,9],[-13,7]]);
      panel('#ecac81',[[-13,3],[-7,3],[-11,5],[-13,12]]);
      c.fillStyle='#edc088';c.fillRect(-6,7,2,2);
    }
  });
  c.restore();
}
// Use the same joint angles for rendering, grip tracking and editor handles.
function armPose(r,far){
  const swing=far?-r.swing:r.swing;
  const raise=r.aim||0;
  let angle=(1-raise)*(.06+r.bend*.20+swing-(r.sprint||0)*.43)-raise*(far?1.13:1.28);
  let flex=(1-raise)*(.16+r.bend-.16*swing)+raise*(far?.89:.53);
  if(r.refined && far && raise>0){
    const primary=armPose(r,false);
    const a=primary.angle,b=a-primary.flex;
    const x=-5-22*Math.sin(a)+2*Math.cos(b)-14*Math.sin(b)+1;
    const y=22*Math.cos(a)+2*Math.sin(b)+14*Math.cos(b)+3;
    const fore=Math.hypot(2,14);
    const elbow=Math.acos(Math.max(-1,Math.min(1,(x*x+y*y-484-fore*fore)/(44*fore))));
    const shoulder=Math.atan2(-x,y)+Math.atan2(fore*Math.sin(elbow),22+fore*Math.cos(elbow));
    const u=Math.min(1,raise/.72),blend=u*u*(3-2*u);
    angle+=(shoulder-angle)*blend;
    flex+=(elbow-Math.atan2(2,14)-flex)*blend;
  }
  const baseAngle=angle,baseFlex=flex;
  if(r.arms){
    const side=far?'support':'main';
    angle+=r.arms[side+'Angle'];
    flex+=r.arms[side+'Flex'];
    if(r.arms[side+'Flex'])flex=Math.max(-.14,Math.min(2.55,flex));
  }
  return {angle,flex,baseAngle,baseFlex};
}
function sleeve(r,far){
  const raise=r.aim||0;
  const pose=armPose(r,far);
  const {angle,flex}=pose;
  c.save(); c.translate(far?3:-2,-23);
  if(r.capture)r.capture(far,c.getTransform(),pose);
  c.rotate(angle);
  if(far)c.filter='brightness(64%)';
  piece('m_side_idle',8,40,22,32,-11,-6,
    [[12,40],[24,41],[29,49],[28,69],[11,72],[8,60]]);
  c.translate(0,22); c.rotate(-flex);
  panel('#211126',[[-9,-4],[7,-4],[9,4],[6,16],[-6,15],[-9,6]]);
  panel('#46263e',[[-8,-2],[5,-3],[7,3],[-5,9],[-8,5]]);
  piece('m_side_idle',12,62,20,22,-8,-2,
    [[14,62],[27,62],[31,79],[28,84],[19,83],[12,70]]);
  if(!far && r.item!=='none' && raise>(r.refined?0:.08)){
    c.translate(2,14);
    c.rotate(-r.lean-angle+flex+(1-raise)*1.25+(r.pitch||0));
    if(r.refined && raise<.32){
      const reach=40*raise/.32;
      c.beginPath();c.rect(-12,-20,reach*1.3,40);c.clip();
    }
    G.drawEquipmentSprite(c,r.item||'pistol','side',r.gripX||0,r.gripY||0,1,1);
    if(r.flash){
      c.translate(r.item==='compact'?24:19,-3);
      c.scale(r.flash,r.flash);
      panel('#ffad38',[[0,0],[5,-5],[4,-2],[14,0],[4,2],[5,5]]);
      c.fillStyle='#fffaad';c.fillRect(0,-1,7,2);
    }
  }
  c.restore();
}
function vest(){
  panel('#201126',[[-13,-28],[5,-25],[9,-1],[-13,-1]]);
  panel('#42283e',[[-11,-24],[2,-22],[3,-7],[-10,-8]]);
  panel('#69445b',[[-10,-21],[-7,-23],[-7,-11],[-10,-12]]);
  panel('#301b30',[[-11,-8],[13,-6],[13,-1],[-12,-2]]);
  c.fillStyle='#664357';c.fillRect(-8,-7,4,5);c.fillRect(6,-6,3,5);
}
