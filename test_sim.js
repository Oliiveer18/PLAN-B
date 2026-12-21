const fs=require('fs'),vm=require('vm');
const ctx={console,Math,Float32Array,Uint8Array,Int16Array,Array,Object,JSON,Date};ctx.globalThis=ctx;vm.createContext(ctx);
['data','sim'].forEach(f=>vm.runInContext(fs.readFileSync(__dirname+'/js/'+f+'.js','utf8'),ctx,{filename:f}));
const G=ctx.G;
function run(target,style,seed,crew,gear,notor){
  const s=G.createSim({target,style,seed,crew:crew||['vega','nico','brisa','tano'],gear:gear||{},notoriety:notor||0,upgrades:{}});
  let t=0;const dt=1/30;
  while(s.phase!=='done'&&t<400){s.update(dt);t+=dt;}
  return s;
}
const names=['joyeria','casino','banco'];
const styles=['sigilo','rapido','agresivo'];
const out=[];
for(let tg=0;tg<3;tg++)for(const st of styles){
  let ok=0,sum=0,alarm=0,times=0,N=8,busts=0,viol=0,kos=0,down=0;
  for(let sd=1;sd<=N;sd++){
    try{const s=run(tg,st,sd*13+tg);const r=s.result;
      if(!r){out.push('no result '+names[tg]+st+sd+' phase '+s.phase+' t'+s.t.toFixed(0));continue}
      if(r.success)ok++;sum+=r.kept;if(r.alarm)alarm++;times+=r.time;if(r.outcome==='bust')busts++;if(r.violence)viol++;down+=s.stats.downs}
    catch(e){out.push('ERR '+names[tg]+st+sd+' '+e.stack.split('\n').slice(0,4).join(' | '));}
  }
  out.push(`${names[tg]} ${st}: éxito ${ok}/${N}  botín medio $${Math.round(sum/N)}  alarma ${alarm}/${N}  t=${Math.round(times/N)}s  bust ${busts} violencia ${viol} caídos ${down}`);
}
console.log(out.join('\n'));
