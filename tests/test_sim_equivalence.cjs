/* Compare two checked-out PLAN B versions under identical deterministic RNG.
 * Usage: node tests/test_sim_equivalence.cjs /path/to/baseline [candidateRoot]
 * No render calls, no performance claim; excludes presentation-only timestamps.
 */
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path'),assert=require('node:assert/strict');
if(!process.argv[2]){console.error('Usage: node tests/test_sim_equivalence.cjs BASELINE [CANDIDATE]');process.exit(2);}
const roots=[path.resolve(process.argv[2]),path.resolve(process.argv[3]||path.join(__dirname,'..'))];
assert.notEqual(roots[0],roots[1],'Baseline and candidate must be different folders');
function run(root,cfg){
 let val=cfg.seed*1117;const math=Object.create(Math);math.random=()=>{val=(Math.imul(val,1664525)+1013904223)|0;return(val>>>0)/4294967296};
 const ctx={console,Math:math};ctx.globalThis=ctx;vm.createContext(ctx);
 for(const f of ['data','sim'])vm.runInContext(fs.readFileSync(path.join(root,'js',f+'.js'),'utf8'),ctx);
 const s=ctx.G.createSim(cfg);for(let i=0;i<400*30&&s.phase!=='done';i++)s.update(1/30);
 assert.equal(s.phase,'done','Simulation failed to finish: '+JSON.stringify(cfg));assert.ok(s.result);
 return JSON.stringify({result:s.result,phase:s.phase,t:s.t,loots:s.objs.map(o=>[o.tx,o.ty,o.taken]),crew:s.thieves.map(t=>[t.id,t.x,t.y,t.hp,t.state,t.bag]),stats:s.stats});
}
let count=0;
for(let target=0;target<3;target++)for(const style of ['sigilo','rapido','agresivo'])for(let i=1;i<=8;i++){
 const cfg={target,style,seed:i*13+target,crew:['kay','vega','brisa','tano'],gear:{},notoriety:0,upgrades:{}};
 assert.equal(run(roots[0],cfg),run(roots[1],cfg),JSON.stringify(cfg));count++;
}
console.log(count+' paired deterministic simulations identical in result, map loot, crew positions/HP and stats.');
