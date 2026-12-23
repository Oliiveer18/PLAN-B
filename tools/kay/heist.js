'use strict';
function drawHeist(elapsed){
  const t=elapsed+startTime;
  showBones=$('rig').checked;
  out.save();out.imageSmoothingEnabled=false;
  out.drawImage(scene,534,540,360,160,0,0,1080,480);
  out.fillStyle='#17132966';out.fillRect(0,0,1080,480);
  out.translate(456,435);out.scale(zoom,zoom);
  const grip=paintRobbery(t);
  out.restore();
  const label=t<first?'PREPARACIÓN':t<smash?'CRISTAL AGRIETADO':t<take?'ROTURA':t<storeAt?'RECOGIDA':'BOTÍN GUARDADO';
  $('clock').textContent=label+' · '+elapsed.toFixed(2)+' s';
  $('time').value=Math.floor(elapsed*1000);
  return grip;
}
function play(on){playing=on;$('pause').textContent=on?'Pausa':'Reproducir'}
$('pause').onclick=()=>play(!playing);
$('fire').onclick=()=>{time=0;play(true)};
$('time').oninput=e=>{time=+e.target.value/1000;play(false)};
for(const button of document.querySelectorAll('[data-t]'))button.onclick=()=>{time=+button.dataset.t;play(true)};
Promise.all([ready,displays.decode()]).then(()=>{
  let last=performance.now();
  function frame(now){
    if(playing)time=(time+Math.max(0,Math.min(100,now-last))*.001*Number($('speed').value))%duration;
    last=now;drawHeist(time);requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
});
