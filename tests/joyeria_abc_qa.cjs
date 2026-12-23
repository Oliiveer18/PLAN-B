/*
 * QA de la comparativa aislada tools/joyeria/ (no toca el juego).
 * node tests/joyeria_abc_qa.cjs [carpetaSalida]   Requiere Playwright y Chromium.
 * Valida render, encuadre y selección en Chromium; no acredita Safari ni un iPhone físico.
 */
const { chromium } = require('playwright'), http = require('node:http'), fs = require('node:fs'), path = require('node:path'), assert = require('node:assert/strict');
const root = path.resolve(__dirname, '..'), out = path.resolve(process.argv[2] || path.join(root, 'docs/qa/joyeria_abc'));
const types = { '.html': 'text/html', '.js': 'text/javascript', '.png': 'image/png', '.jpg': 'image/jpeg' };
(async () => {
  fs.mkdirSync(out, { recursive: true });
  const server = http.createServer((q, r) => {
    const file = path.join(root, decodeURIComponent(q.url.split('?')[0]));
    fs.readFile(file, (e, d) => { if (e) { r.statusCode = 404; return r.end(); } r.setHeader('content-type', types[path.extname(file)] || 'application/octet-stream'); r.end(d); });
  });
  await new Promise(ok => server.listen(0, ok));
  const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  try {
    const page = await (await browser.newContext({ viewport: { width: 844, height: 390 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true })).newPage();
    const errors = []; page.on('pageerror', e => errors.push(e.message));
    await page.goto(`http://localhost:${server.address().port}/tools/joyeria/index.html`);
    await page.evaluate(() => window.ready);
    const metrics = await page.evaluate(() => measure());

    // La sala entera queda fuera del HUD en las tres vistas.
    for (const [key, hits] of await page.evaluate(() => VIEWS.map(k => [k, outline().concat(sideTops(k)).filter(p => {
      const [X, Y] = cameras[k].project(...p);
      return X < 0 || X > CSS_W || Y < 0 || Y > CSS_H || HUD_RECTS.some(([x, y, w, h]) => X > x && X < x + w && Y > y && Y < y + h);
    }).length]))) assert.equal(hits, 0, `${key}: la sala invade el HUD`);
    // Proyectar y deshacer devuelve el mismo punto del suelo.
    for (const [key, error] of await page.evaluate(() => VIEWS.map(k => [k, Math.max(...[[.5, .5], [6.5, 3.5], [12.5, 7.5]].map(([x, y]) => {
      const c = cameras[k], [u, v] = c.unproject(...c.project(x, y)); return Math.hypot(u - x, v - y);
    }))]))) assert.ok(error < 1e-6, `${key}: selección de suelo`);

    for (const key of ['A', 'B', 'C']) {
      await page.click(`nav [data-tab=${key}]`);
      for (const [world, expected] of [[[11.5, 3.3, .8], 'Diamante'], [[10.5, 6.5, 0], 'Suelo · casilla 11, 7']]) {
        const [x, y] = await page.evaluate(([k, p]) => cameras[k].project(...p), [key, world]);
        const box = await page.locator('#stage').boundingBox();
        await page.locator('#stage').dispatchEvent('pointerdown', { clientX: box.x + x / 844 * box.width, clientY: box.y + y / 390 * box.height });
        assert.equal(await page.evaluate(() => state.tap?.label), expected, `${key}: toque`);
      }
    }

    const save = async (name, url) => fs.writeFileSync(path.join(out, name + '.jpg'), Buffer.from(url.split(',')[1], 'base64'));
    const capture = (key, options) => page.evaluate(([k, o]) => {
      Object.assign(state, { hud: true, route: false, foot: false, touch: false, walk: false, tap: null }, o);
      const c = canvas(1688, 780); compose(c, k); return c.toDataURL('image/jpeg', .9);
    }, [key, options]);
    for (const key of ['A', 'B', 'C']) {
      await save(key, await capture(key, {}));
      await save(key + '_trayecto', await capture(key, { route: true }));
      await save(key + '_huellas', await capture(key, { foot: true, touch: true, hud: false }));
    }
    await save('comparativa', await page.evaluate(() => {
      Object.assign(state, { hud: true, route: false, foot: false, touch: false, walk: false, tap: null });
      const sheet = canvas(1688, 2340), g = sheet.getContext('2d');
      VIEWS.forEach((k, i) => { const c = canvas(1688, 780); compose(c, k); g.drawImage(c, 0, i * 780); });
      return sheet.toDataURL('image/jpeg', .9);
    }));
    assert.deepEqual(errors, []);
    fs.writeFileSync(path.join(out, 'mediciones.json'), JSON.stringify(metrics, null, 2) + '\n');
    console.log('Comparativa de joyería: encuadre, selección y capturas correctos →', path.relative(root, out));
  } finally { await browser.close(); server.close(); }
})().catch(e => { console.error(e); process.exit(1); });
