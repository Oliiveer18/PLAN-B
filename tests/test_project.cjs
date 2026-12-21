/* Validate every listed offline cache asset and script path; not a browser offline test. */
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..'),ctx={self:{addEventListener(){}}};vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(root,'sw.js'),'utf8'),ctx);
const files=vm.runInContext('FILES',ctx),version=vm.runInContext('V',ctx);
assert.equal(new Set(files).size,files.length);
for(const f of files){assert.ok(fs.existsSync(path.resolve(root,f)),`Missing cache path: ${f}`);}
const html=fs.readFileSync(path.join(root,'index.html'),'utf8');
for(const m of html.matchAll(/<script\s+src="([^"\n]+)"/g))assert.ok(files.includes(m[1]),`Script not cached: ${m[1]}`);
const manifest=JSON.parse(fs.readFileSync(path.join(root,'manifest.webmanifest'),'utf8'));
for(const i of manifest.icons)assert.ok(files.includes(i.src));
assert.ok(files.includes('assets/kay_hd_atlas.png'));assert.ok(files.includes('js/kay_hd_atlas.js'));assert.ok(files.includes('js/equipment.js'));
console.log(`PWA ${version}: ${files.length} cache entries, HTML scripts and icons verified.`);
