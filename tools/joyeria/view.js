'use strict';
/* Un solo renderizador y una sola sala: solo cambia la proyección. */
const CSS_W = 844, CSS_H = 390, DPR = 3;
const rad = d => d * Math.PI / 180;
// Zonas ocupadas por el HUD real de v14 a 844×390.
const HUD_RECTS = [[0, 0, 844, 43], [0, 43, 136, 237], [685, 249, 159, 141]];

/* Cada proyección devuelve coordenadas homogéneas (a, b, w, profundidad) antes de escalar. */
const PROJECTIONS = {
  A: { name: '2D corregido', elev: null, raw: (x, y, z) => [x, y - z, 1, 30 - y - z] },
  B: (() => {
    const e = rad(30), s = Math.SQRT1_2;
    return { name: 'Isométrica', elev: e, yaw: rad(45), raw: (x, y, z) => [
      (x - y) * s, (x + y) * s * Math.sin(e) - z * Math.cos(e), 1,
      40 - (x + y) * s * Math.cos(e) - z * Math.sin(e)] };
  })(),
  C: (() => {
    const e = rad(40), dist = 30, tx = ROOM.W / 2, ty = ROOM.D / 2, tz = .5;
    return { name: '2.5D', elev: e, raw: (x, y, z) => {
      const dx = x - tx, dy = y - ty, dz = z - tz;
      const d = dist - dy * Math.cos(e) - dz * Math.sin(e);
      return [dx * dist, (dy * Math.sin(e) - dz * Math.cos(e)) * dist, d, d];
    } };
  })()
};

/* Escala máxima con la sala entera fuera del HUD. Mismo criterio para las tres. */
function outline() {
  const pts = [], { W, D, WALL, LOW } = ROOM;
  for (let i = 0; i <= 40; i++) {
    const x = W * i / 40, y = D * i / 40;
    pts.push([x, -.25, WALL], [x, 0, 0], [x, D + .25, 0], [x, D + .25, LOW], [0, y, 0], [W, y, 0]);
  }
  return pts;
}
function sideTops(key) {
  const pts = [], { W, D, WALL, LOW } = ROOM;
  for (let i = 0; i <= 40; i++) {
    const y = D * i / 40;
    pts.push([-.25, y, WALL], [W + .25, y, key === 'B' ? LOW : WALL]);
  }
  return pts;
}
function fit(key) {
  const P = PROJECTIONS[key];
  const unit = outline().concat(sideTops(key)).map(p => { const r = P.raw(...p); return [r[0] / r[2], r[1] / r[2]]; });
  const xs = unit.map(p => p[0]), ys = unit.map(p => p[1]);
  const minX = Math.min(...xs), maxX = Math.max(...xs), minY = Math.min(...ys), maxY = Math.max(...ys);
  for (let s = 80; s > 8; s -= .25) {
    const x0 = 3 - minX * s, x1 = CSS_W - 3 - maxX * s, y0 = 3 - minY * s, y1 = CSS_H - 3 - maxY * s;
    if (x1 < x0 || y1 < y0) continue;
    let best = null;
    const midX = CSS_W / 2 - (minX + maxX) / 2 * s, midY = 214 - (minY + maxY) / 2 * s;
    for (let cy = y0; cy <= y1; cy += 2) for (let cx = x0; cx <= x1; cx += 2) {
      const cost = (cx - midX) ** 2 + (cy - midY) ** 2;
      if (best && cost >= best.cost) continue;
      if (unit.every(([a, b]) => { const X = cx + a * s, Y = cy + b * s; return !HUD_RECTS.some(([u, v, w, h]) => X > u && X < u + w && Y > v && Y < v + h); })) best = { s, cx, cy, cost };
    }
    if (best) return best;
  }
  throw new Error('La sala no cabe: ' + key);
}

function makeCamera(key) {
  const P = PROJECTIONS[key], f = fit(key);
  const project = (x, y, z = 0) => {
    const [a, b, w, d] = P.raw(x, y, z);
    return [f.cx + f.s * a / w, f.cy + f.s * b / w, d];
  };
  // Filas de la matriz (columna mayor para WebGL), obtenidas de la misma función de proyección.
  const probe = (x, y, z) => {
    const [a, b, w, d] = P.raw(x, y, z);
    const clipX = (2 * f.cx / CSS_W - 1) * w + 2 * f.s / CSS_W * a;
    const clipY = (1 - 2 * f.cy / CSS_H) * w - 2 * f.s / CSS_H * b;
    let clipZ;
    if (key === 'C') { const n = 10, F = 60; clipZ = (F + n) / (F - n) * d - 2 * F * n / (F - n); }
    else clipZ = d / 40 - 1;
    return [clipX, clipY, clipZ, w];
  };
  const o = probe(0, 0, 0), m = [];
  for (const axis of [[1, 0, 0], [0, 1, 0], [0, 0, 1]]) probe(...axis).forEach((v, i) => m.push(v - o[i]));
  m.push(...o);
  // Del punto de pantalla al suelo (z = 0): resuelve el sistema proyectivo.
  const unproject = (X, Y) => {
    const a = (X - f.cx) / f.s, b = (Y - f.cy) / f.s;
    const r0 = P.raw(0, 0, 0), rx = P.raw(1, 0, 0), ry = P.raw(0, 1, 0);
    const col = i => [rx[i] - r0[i], ry[i] - r0[i], r0[i]];
    const A = col(0), B = col(1), Wc = col(2);
    const e = [A[0] - a * Wc[0], A[1] - a * Wc[1]], g = [B[0] - b * Wc[0], B[1] - b * Wc[1]];
    const h = [a * Wc[2] - A[2], b * Wc[2] - B[2]], det = e[0] * g[1] - e[1] * g[0];
    return [(h[0] * g[1] - e[1] * h[1]) / det, (e[0] * h[1] - h[0] * g[0]) / det];
  };
  return { key, P, fit: f, matrix: new Float32Array(m), project, unproject };
}

class Renderer {
  constructor(assets) {
    this.cv = canvas(CSS_W * DPR, CSS_H * DPR);
    const gl = this.gl = this.cv.getContext('webgl2', { antialias: false, preserveDrawingBuffer: true, premultipliedAlpha: false });
    if (!gl) throw new Error('Este navegador no ofrece WebGL 2');
    const shader = (type, src) => {
      const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
      return s;
    };
    const prog = gl.createProgram();
    gl.attachShader(prog, shader(gl.VERTEX_SHADER, `#version 300 es
      in vec3 pos; in vec2 uv; uniform mat4 m; out vec2 t; void main(){ t=uv; gl_Position=m*vec4(pos,1.); }`));
    gl.attachShader(prog, shader(gl.FRAGMENT_SHADER, `#version 300 es
      precision highp float; in vec2 t; uniform sampler2D tex; uniform vec4 tint; uniform float flatMode, cut; out vec4 o;
      void main(){ vec4 c=texture(tex,t); if(c.a*tint.a<cut) discard;
        o = flatMode>.5 ? tint : c*tint; }`));
    gl.linkProgram(prog); gl.useProgram(prog);
    this.loc = { pos: gl.getAttribLocation(prog, 'pos'), uv: gl.getAttribLocation(prog, 'uv') };
    for (const n of ['m', 'tint', 'flatMode', 'cut']) this.loc[n] = gl.getUniformLocation(prog, n);
    this.buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, this.buf);
    gl.enableVertexAttribArray(this.loc.pos); gl.vertexAttribPointer(this.loc.pos, 3, gl.FLOAT, false, 20, 0);
    gl.enableVertexAttribArray(this.loc.uv); gl.vertexAttribPointer(this.loc.uv, 2, gl.FLOAT, false, 20, 12);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    this.assets = assets;
    this.build();
  }
  texture(src, smooth) {
    const gl = this.gl, t = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, smooth ? gl.LINEAR_MIPMAP_LINEAR : gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    if (smooth) gl.generateMipmap(gl.TEXTURE_2D);
    return t;
  }
  sprite(image, rect) {
    const c = canvas(rect[2], rect[3]);
    c.getContext('2d').drawImage(image, rect[0], rect[1], rect[2], rect[3], 0, 0, rect[2], rect[3]);
    return this.texture(c);
  }
  build() {
    const { images, atlases } = this.assets, { W, D } = ROOM;
    this.tex = {
      white: this.texture(Object.assign(canvas(1, 1), {})),
      floor: this.texture(floorTexture(), true),
      back: this.texture(wallTexture(W, { door: true, lamps: [2.5, 5.4, 8.4, 12.1], emblem: 4 }), true),
      side: this.texture(wallTexture(D, { lamps: [2, 6] }), true),
      street: this.texture(streetTexture(), true), sprites: {}, boxes: {}
    };
    const w = canvas(1, 1); w.getContext('2d').fillStyle = '#fff'; w.getContext('2d').fillRect(0, 0, 1, 1);
    this.tex.white = this.texture(w);
    for (const [kind, b] of Object.entries(BOXES)) {
      const f = boxTextures(kind, images[b.atlas], atlases[b.atlas].sprites[b.id].rect);
      this.tex.boxes[kind] = { front: this.texture(f.front), top: this.texture(f.top), side: this.texture(f.side) };
    }
    for (const [key, atlas, id] of [['horizontal', 'display', 'horizontal_intact'], ['vertical', 'vit', 'intact'],
      ['counter', 'props', 'counter_intact'], ['pedestal', 'display', 'pedestal_intact'], ['palm', 'props', 'palm']]) {
      const e = atlases[atlas].sprites[id];
      this.tex.sprites[key] = { tex: this.sprite(images[atlas], e.rect), w: e.rect[2], h: e.rect[3], px: e.pivot[0], py: e.pivot[1] };
    }
    // El mostrador en volumen lleva la caja registradora como recorte sobre su tapa.
    const c = atlases.props.sprites.counter_intact.rect;
    this.tex.register = this.sprite(images.props, [c[0] + 17, c[1], 29, 19]);
    for (const [id, e] of Object.entries(atlases.kay.sprites)) {
      if (!/^(side_walk|front_walk|back_walk|m_(side|front|back)_idle)/.test(id)) continue;
      this.tex.sprites[id] = { tex: this.sprite(images.kay, e.rect), w: e.rect[2], h: e.rect[3], px: e.pivot[0], py: e.pivot[1] };
    }
  }
  quad(tex, p, uv = [0, 0, 1, 1], tint = [1, 1, 1, 1], cut = .5) {
    const gl = this.gl, [u0, v0, u1, v1] = uv, t = [[u0, v0], [u1, v0], [u1, v1], [u0, v1]], data = [];
    for (const i of [0, 1, 2, 0, 2, 3]) data.push(...p[i], ...t[i]);
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(data), gl.STREAM_DRAW);
    gl.uniform4fv(this.loc.tint, tint); gl.uniform1f(this.loc.cut, cut);
    gl.drawArrays(gl.TRIANGLES, 0, 6);
  }
  flat(z, x0, y0, x1, y1, tex, tint, uv, cut = .02) {
    this.quad(tex, [[x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z]], uv, tint, cut);
  }
  /* Recorte vertical orientado a cámara, anclado en los pies. */
  billboard(cam, s, x, y, tint, z = 0, flip = false) {
    const P = cam.P, k = P.elev == null ? 1 : 1 / Math.cos(P.elev), yaw = P.yaw || 0;
    const ux = Math.cos(yaw), uy = -Math.sin(yaw);
    const l = -s.px / 60, r = (s.w - s.px) / 60, top = z + s.py / 60 * k, bottom = z + (s.py - s.h) / 60 * k;
    const a = flip ? -r : l, b = flip ? -l : r;
    const p = [[x + a * ux, y + a * uy, top], [x + b * ux, y + b * uy, top], [x + b * ux, y + b * uy, bottom], [x + a * ux, y + a * uy, bottom]];
    // En perspectiva se compensa la deformación trapezoidal sin perder la profundidad vertical.
    if (cam.key === 'C') for (const [t, f] of [[0, 3], [1, 2]]) p[t][0] = ROOM.W / 2 + (p[f][0] - ROOM.W / 2) * P.raw(...p[t])[3] / P.raw(...p[f])[3];
    this.quad(s.tex, p, flip ? [1, 0, 0, 1] : undefined, tint);
  }
  /* Prisma con tapa y tres caras visibles. */
  prism(x0, y0, x1, y1, h, t) {
    const shade = v => [v, v, v, 1];
    this.quad(t.side, [[x0, y0, h], [x0, y1, h], [x0, y1, 0], [x0, y0, 0]], undefined, shade(.62));
    this.quad(t.side, [[x1, y1, h], [x1, y0, h], [x1, y0, 0], [x1, y1, 0]], undefined, shade(.7));
    this.quad(t.front, [[x0, y1, h], [x1, y1, h], [x1, y1, 0], [x0, y1, 0]]);
    this.quad(t.top, [[x0, y0, h], [x1, y0, h], [x1, y1, h], [x0, y1, h]], undefined, [1.08, 1.06, 1.02, 1]);
  }
  solid(p, hex, f = 1) {
    const n = parseInt(hex.slice(1), 16);
    this.quad(this.tex.white, p, undefined, [(n >> 16) / 255 * f, (n >> 8 & 255) / 255 * f, (n & 255) / 255 * f, 1]);
  }
  walls(cam) {
    const { W, D, WALL, LOW, ENTRY } = ROOM, t = .25, tex = this.tex;
    const cap = (x0, y0, x1, y1, z) => {
      this.solid([[x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z]], '#b4853a');
      this.solid([[x0 + .06, y0 + .06, z + .002], [x1 - .06, y0 + .06, z + .002], [x1 - .06, y1 - .06, z + .002], [x0 + .06, y1 - .06, z + .002]], '#2b5a63');
    };
    this.quad(tex.back, [[0, 0, WALL], [W, 0, WALL], [W, 0, 0], [0, 0, 0]]);
    cap(-t, -t, W + t, 0, WALL);
    this.quad(tex.side, [[0, D, WALL], [0, 0, WALL], [0, 0, 0], [0, D, 0]], undefined, [.78, .78, .84, 1]);
    cap(-t, 0, 0, cam.key === 'B' ? D : D + t, WALL);
    // En B el muro este queda entre la cámara y la sala: se recorta como el de la calle.
    if (cam.key === 'B') {
      this.solid([[W + t, 0, LOW], [W + t, D, LOW], [W + t, D, 0], [W + t, 0, 0]], '#173c46', .8);
      cap(W, 0, W + t, D, LOW);
    } else {
      this.quad(tex.side, [[W, 0, WALL], [W, D, WALL], [W, D, 0], [W, 0, 0]], undefined, [.78, .78, .84, 1]);
      cap(W, 0, W + t, D + t, WALL);
      this.solid([[0, D + t, WALL], [-t, D + t, WALL], [-t, D + t, 0], [0, D + t, 0]], '#173c46');
      this.solid([[W + t, D + t, WALL], [W, D + t, WALL], [W, D + t, 0], [W + t, D + t, 0]], '#173c46');
    }
    for (const [a, b] of [[-t, ENTRY[0]], [ENTRY[1], W + t]]) {
      this.solid([[a, D + t, LOW], [b, D + t, LOW], [b, D + t, 0], [a, D + t, 0]], '#1d4650');
      cap(a, D, b, D + t, LOW);
    }
    for (const x of ENTRY) {
      const x0 = x - .1, x1 = x + .1, y0 = D - .05, y1 = D + t + .05, h = .55;
      this.solid([[x0, y0, h], [x0, y1, h], [x0, y1, 0], [x0, y0, 0]], '#8d6528', .7);
      this.solid([[x1, y1, h], [x1, y0, h], [x1, y0, 0], [x1, y1, 0]], '#8d6528', .8);
      this.solid([[x0, y1, h], [x1, y1, h], [x1, y1, 0], [x0, y1, 0]], '#b4853a');
      this.solid([[x0, y0, h], [x1, y0, h], [x1, y1, h], [x0, y1, h]], '#f4d98a');
    }
  }
  object(cam, o) {
    const b = BOXES[o.kind], x = o.tx + o.span / 2;
    if (!b) return this.billboard(cam, this.tex.sprites[o.kind], x, o.ty + (o.kind === 'palm' ? .62 : .68));
    const y1 = o.ty + 1 - b.gap;
    if (cam.key === 'A') return this.billboard(cam, this.tex.sprites[o.kind], x, y1);
    this.prism(x - b.w / 2, y1 - b.d, x + b.w / 2, y1, b.h, this.tex.boxes[o.kind]);
    if (o.kind === 'counter') this.billboard(cam, { tex: this.tex.register, w: 29, h: 19, px: 14, py: 19 }, x, y1 - b.d / 2, undefined, b.h);
  }
  kayShadow(a, alpha) {
    this.flat(.004, a.x - .42, a.y - .2, a.x + .42, a.y + .18, this.disc(), [.08, .03, .12, alpha], undefined, .01);
  }
  disc() {
    if (this.discTex) return this.discTex;
    const c = canvas(64, 64), g = c.getContext('2d'), r = g.createRadialGradient(32, 32, 8, 32, 32, 31);
    r.addColorStop(0, '#fff'); r.addColorStop(1, '#fff0'); box(g, 0, 0, 64, 64, r);
    return this.discTex = this.texture(c);
  }
  render(cam, actors) {
    const gl = this.gl, { W, D } = ROOM;
    gl.viewport(0, 0, this.cv.width, this.cv.height);
    gl.clearColor(.055, .045, .1, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.uniformMatrix4fv(this.loc.m, false, cam.matrix); gl.uniform1f(this.loc.flatMode, 0);
    // Suelo y calle sin escribir profundidad: todo lo demás se apoya encima.
    gl.disable(gl.DEPTH_TEST); gl.disable(gl.BLEND);
    for (let x = -18; x < W + 18; x += 4) for (let y = -14; y < D + 16; y += 4) this.flat(0, x, y, x + 4, y + 4, this.tex.street, [.82, .82, .95, 1]);
    this.flat(0, 0, 0, W, D, this.tex.floor, [1, 1, 1, 1]);
    this.flat(0, ROOM.ENTRY[0], D, ROOM.ENTRY[1], D + .25, this.tex.white, [.5, .38, .2, 1]);
    gl.enable(gl.BLEND);
    for (const a of actors) this.kayShadow(a, .55 * (a.alpha ?? 1));
    gl.disable(gl.BLEND); gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.depthMask(true);
    this.walls(cam);
    for (const o of ROOM.objects) this.object(cam, o);
    for (const a of actors.filter(a => (a.alpha ?? 1) === 1)) this.billboard(cam, this.tex.sprites[a.pose], a.x, a.y, undefined, 0, a.flip);
    gl.enable(gl.BLEND); gl.depthMask(false);
    for (const a of actors.filter(a => (a.alpha ?? 1) < 1)) this.billboard(cam, this.tex.sprites[a.pose], a.x, a.y, [1, 1, 1, a.alpha], 0, a.flip);
    gl.depthMask(true); gl.disable(gl.BLEND);
  }
  /* Fracción de Kay que sigue visible en un punto: cuenta píxeles con y sin mobiliario delante. */
  visibility(cam, actor) {
    const gl = this.gl, s = this.tex.sprites[actor.pose];
    const count = occluded => {
      gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.uniformMatrix4fv(this.loc.m, false, cam.matrix); gl.enable(gl.DEPTH_TEST); gl.disable(gl.BLEND);
      gl.uniform1f(this.loc.flatMode, 0);
      if (occluded) { this.walls(cam); for (const o of ROOM.objects) this.object(cam, o); }
      // Máscara: lo anterior queda en negro y Kay en magenta puro.
      gl.colorMask(true, true, true, true);
      if (occluded) { gl.clear(gl.COLOR_BUFFER_BIT); }
      gl.uniform1f(this.loc.flatMode, 1);
      this.billboard(cam, s, actor.x, actor.y, [1, 0, 1, 1], 0, actor.flip);
      const px = new Uint8Array(this.cv.width * this.cv.height * 4);
      gl.readPixels(0, 0, this.cv.width, this.cv.height, gl.RGBA, gl.UNSIGNED_BYTE, px);
      let n = 0; for (let i = 0; i < px.length; i += 4) if (px[i] > 250 && px[i + 1] < 5 && px[i + 2] > 250) n++;
      gl.uniform1f(this.loc.flatMode, 0);
      return n;
    };
    const all = count(false);
    return count(true) / all;
  }
}
