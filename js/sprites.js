/* PLAN B - personajes de pixel art nativo (atlas 64x64 por fotograma, 1 px de arte = 1 px del mundo hi-res) */
(function () {
  var G = globalThis.G, Z = 3, D = G.ART_SCALE || 1; G.SPR = {};
  G.loadSprites = function (done) {
    var files = { atlas: 'assets/kay_atlas.png', vit: 'assets/vitrina2_atlas.png', vitHD: 'assets/vitrinas_HD_atlas.png', props: 'assets/props_A1_atlas.png', displays: 'assets/display_variants_atlas.png' };
    var keys = Object.keys(files), left = keys.length;
    keys.forEach(function (key) {
      var im = new Image(), fin = function (ok) { if (ok) G.SPR[key] = im; if (--left === 0 && done) done(); };
      im.onload = function () { fin(true); }; im.onerror = function () { fin(false); }; im.src = files[key];
    });
  };
  G.spriteReady = function () { var a = G.SPR.atlas; return a && a.complete && a.naturalWidth; };
  G.atlasReady = function (a, m) {
    return !!(a && a.complete && m && a.naturalWidth === m.size[0] && a.naturalHeight === m.size[1]);
  };
  G.propReady = function () { return G.atlasReady(G.SPR.props, G.PROP_ATLAS); };
  G.vitrinaHDReady = function () { return G.atlasReady(G.SPR.vitHD, G.VIT_HD_ATLAS); };
  G.displayAtlasReady = function () { return G.atlasReady(G.SPR.displays, G.DISPLAY_ATLAS); };
  /* Atlas-native pixels and legacy art coordinates are separate. At 60px/tile,
     2x artwork maps 1:1 to render pixels, while anchors remain in world units. */
  G.drawAtlasSprite = function (c, a, atlas, id, x, y) {
    if (!G.atlasReady(a, atlas)) return false;
    var m = atlas.sprites[id]; if (!m) return false;
    var r = m.rect, p = m.pivot, scale=atlas.art_scale||1;
    c.drawImage(a,r[0],r[1],r[2],r[3],Math.round(x*D)/D-p[0]/scale,Math.round(y*D)/D-p[1]/scale,r[2]/scale,r[3]/scale);
    return true;
  };
  G.drawProp = function (c, id, x, y) { return G.drawAtlasSprite(c,G.SPR.props,G.PROP_ATLAS,id,x,y); };
  function frame(c, name, i, dx, dy, flip) {
    var m = G.KAY_ATLAS[name]; if (!m) return false; i = ((i % m[1]) + m[1]) % m[1];
    if (flip) { c.save(); c.translate(dx + 64, dy); c.scale(-1, 1); c.drawImage(G.SPR.atlas, i * 64, m[0] * 64, 64, 64, 0, 0, 64, 64); c.restore(); }
    else c.drawImage(G.SPR.atlas, i * 64, m[0] * 64, 64, 64, dx, dy, 64, 64);
    return true;
  }
  /* dibuja un personaje del atlas en la capa de escena (px de arte, sin escalar) */
  G.drawSpriteChar = function (c, o) {
    if (!G.spriteReady()) return;
    var fa = o.face || 0, cs = Math.cos(fa), sn = Math.sin(fa), dir = Math.abs(cs) > Math.abs(sn) * 1.15 ? 'side' : (sn > 0 ? 'front' : 'back'), flip = dir === 'side' && cs < 0;
    var pre = (o.masked ? 'm_' : '') + dir + '_', st = o.state, T = o.T || 0, name, i = 0, rot = false, squash = 1;
    var moving = st === 'move' || st === 'patrol';
    if (st === 'down') { name = pre + 'ko'; if (!G.KAY_ATLAS[name]) name = pre + 'idle'; rot = true; }
    else if (st === 'cowered') { name = G.KAY_ATLAS[pre + 'scared'] ? pre + 'scared' : pre + 'idle'; squash = .86; }
    else if (o.work) { name = pre + 'work'; i = Math.floor(T * 5 + (o.id ? o.id.length : 0)); }
    else if (st === 'fight' || o.gun) { name = G.KAY_ATLAS[pre + 'aim'] ? pre + 'aim' : (G.KAY_ATLAS[pre + 'angry'] ? pre + 'angry' : pre + 'idle'); }
    else if (moving) { var run = o.alarm || o.flee; name = pre + (run ? 'run' : 'walk'); i = Math.floor((o.walk || 0) * (run ? .6 : .86)); }
    else if (o.alarm && G.KAY_ATLAS[pre + 'worried']) { name = pre + 'worried'; }
    else { name = pre + 'idle'; i = Math.floor(T * 4 + (o.id ? o.id.charCodeAt(0) : 0)); }
    c.save(); c.setTransform(D, 0, 0, D, 0, 0); c.imageSmoothingEnabled = false;
    var X = Math.round(o.x * Z), Y = Math.round(o.y * Z);
    if (rot) { c.translate(X, Y - 4); c.rotate(Math.PI / 2 * (cs < 0 ? -1 : 1)); c.translate(-32, -58); frame(c, name, 0, 0, 0, flip); }
    else if (squash !== 1) { c.translate(X, Y); c.scale(1, squash); frame(c, name, i, -32, -61, flip); }
    else frame(c, name, i, X - 32, Y - 61, flip);
    c.restore();
  };
})();
