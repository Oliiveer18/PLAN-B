/* QA opcional del estudio del atraco completo: node tests/joyeria_atraco_qa.cjs (requiere playwright). */
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path'), assert = require('node:assert/strict');
(async () => {
  const root = path.join(__dirname, '..'), out = path.join(root, 'docs', 'qa', 'joyeria_atraco'); fs.mkdirSync(out, { recursive: true });
  const types = { '.html': 'text/html', '.js': 'text/javascript', '.png': 'image/png' };
  const srv = http.createServer((q, r) => { const f = path.join(root, decodeURIComponent(q.url.split('?')[0])); fs.readFile(f, (e, d) => { if (e) { r.statusCode = 404; return r.end(); } r.setHeader('content-type', types[path.extname(f)] || ''); r.end(d); }); }).listen(0);
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 864, height: 700 }, deviceScaleFactor: 2 }), errs = [];
  p.on('pageerror', e => errs.push(e.message)); p.on('console', m => m.type() === 'error' && errs.push(m.text()));
  await p.goto(`http://localhost:${srv.address().port}/tools/joyeria/atraco.html`); await p.waitForFunction(() => window.atraco && atraco.ready, null, { timeout: 30000 });
  await p.evaluate(() => atraco.pause());
  for (const [t, name] of [[16, 'dentro'], ['alarm', 'policia']]) {
    await p.evaluate(t => atraco.at(t), t);
    for (const v of ['hoy', 'encuadre', 'maqueta']) { await p.evaluate(v => atraco.set(v), v); await p.locator('#stage').screenshot({ path: path.join(out, `${v}_${name}.jpg`), type: 'jpeg', quality: 86 }); }
  }
  assert.ok(await p.evaluate(() => atraco.sim().cops.length > 0), 'la escena policial debe tener policías');
  for (const v of ['encuadre', 'maqueta']) {
    const msg = await p.evaluate(v => { atraco.at(6); atraco.set(v); atraco.select('vega'); const f = atraco.frame(), ky = v === 'maqueta' ? .82 : 1, o = atraco.sim().objs.find(o => o.tx === 26 && o.ty === 10); return atraco.tap(f.ox + (o.tx + .5) * 10 * f.u, f.oy + (o.ty + .5) * 10 * ky * f.u); }, v);
    assert.equal(msg, 'Vega: Va a por el botín', v);
  }
  await p.evaluate(() => { atraco.at(16); atraco.set('encuadre'); atraco.select('kay'); atraco.lupa(true); });
  await p.locator('#stage').screenshot({ path: path.join(out, 'encuadre_lupa.jpg'), type: 'jpeg', quality: 86 });
  const m = await p.evaluate(() => atraco.measure()); fs.writeFileSync(path.join(out, 'mediciones.json'), JSON.stringify(m, null, 1) + '\n');
  assert.deepEqual(errs, []); await b.close(); srv.close(); console.log('atraco completo: OK', JSON.stringify(m));
})().catch(e => { console.error(e); process.exit(1); });
