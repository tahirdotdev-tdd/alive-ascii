(() => {
'use strict';
const $ = id => document.getElementById(id);
const OM = 2.5, PERIOD = 2 * Math.PI / OM, MAXSRC = 1600, LV = 16;
const SHIM = matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 0.04;
const FONT = 'ui-monospace,Menlo,Consolas,"DejaVu Sans Mono","Courier New",monospace';
const FRAME = '╔╗╚╝═║', FALLBACK = 'I am so glad you exist.';
const STOPS = [[0, [18, 13, 9]], [.3, [96, 56, 22]], [.65, [226, 142, 54]], [1, [255, 236, 200]]];
const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
function warm(t) {
  for (let i = 1; i < 4; i++) { const a = STOPS[i - 1], b = STOPS[i];
    if (t <= b[0]) { const u = (t - a[0]) / (b[0] - a[0]); return a[1].map((v, k) => Math.round(v + (b[1][k] - v) * u)); } }
  return STOPS[3][1];
}
const view = () => document.body.dataset.view;

/* ---------- built-in demo pictures (drawn, no real people) ---------- */
function demoPortrait() {
  const c = mk(600, 800), g = c.getContext('2d');
  g.fillStyle = '#000'; g.fillRect(0, 0, 600, 800);
  let r = 7; const rnd = () => (r = (r * 16807) % 2147483647) / 2147483647;
  g.fillStyle = '#3c3c3c'; g.beginPath(); g.ellipse(300, 380, 195, 330, 0, 0, 7); g.fill();
  g.lineWidth = 2; for (let i = 0; i < 260; i++) { const x = 120 + rnd() * 360, y = 100 + rnd() * 600; g.strokeStyle = 'rgba(215,215,215,' + (.12 + rnd() * .3) + ')'; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + (rnd() - .5) * 50, y + 60, x + (rnd() - .5) * 70, y + 150 + rnd() * 80); g.stroke(); }
  let s = g.createLinearGradient(0, 620, 0, 800); s.addColorStop(0, '#cfcfcf'); s.addColorStop(1, '#6a6a6a');
  g.fillStyle = s; g.beginPath(); g.ellipse(300, 820, 330, 190, 0, 0, 7); g.fill();
  g.fillStyle = '#8d8d8d'; g.fillRect(250, 480, 100, 170);
  let f = g.createRadialGradient(285, 320, 20, 300, 350, 170); f.addColorStop(0, '#f6f6f6'); f.addColorStop(.7, '#c4c4c4'); f.addColorStop(1, '#707070');
  g.fillStyle = f; g.beginPath(); g.ellipse(300, 350, 118, 158, 0, 0, 7); g.fill();
  g.fillStyle = '#262626'; g.beginPath(); g.moveTo(170, 330); g.quadraticCurveTo(190, 150, 300, 170); g.quadraticCurveTo(420, 150, 432, 330); g.quadraticCurveTo(400, 230, 300, 225); g.quadraticCurveTo(200, 235, 170, 330); g.fill();
  g.fillStyle = '#2a2a2a'; g.beginPath(); g.ellipse(258, 345, 22, 8, 0, 0, 7); g.ellipse(344, 345, 22, 8, 0, 0, 7); g.fill();
  g.strokeStyle = '#3a3a3a'; g.lineWidth = 7; g.beginPath(); g.moveTo(228, 318); g.quadraticCurveTo(258, 300, 284, 316); g.moveTo(318, 316); g.quadraticCurveTo(344, 300, 374, 318); g.stroke();
  g.strokeStyle = '#8a8a8a'; g.lineWidth = 5; g.beginPath(); g.moveTo(300, 360); g.quadraticCurveTo(286, 405, 304, 412); g.stroke();
  g.fillStyle = '#6b6b6b'; g.beginPath(); g.ellipse(300, 452, 34, 10, 0, 0, 7); g.fill();
  return c;
}
function demoHeart() {
  const c = mk(600, 800), g = c.getContext('2d'); g.fillStyle = '#000'; g.fillRect(0, 0, 600, 800);
  const gr = g.createRadialGradient(250, 330, 20, 300, 400, 280); gr.addColorStop(0, '#fff'); gr.addColorStop(.55, '#b0b0b0'); gr.addColorStop(1, '#383838');
  g.fillStyle = gr; g.beginPath(); g.moveTo(300, 620); g.bezierCurveTo(40, 440, 100, 160, 300, 290); g.bezierCurveTo(500, 160, 560, 440, 300, 620); g.fill();
  return c;
}
function demoMoon() {
  const c = mk(600, 800), g = c.getContext('2d'); g.fillStyle = '#000'; g.fillRect(0, 0, 600, 800);
  let r = 11; const rnd = () => (r = (r * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 40; i++) { g.fillStyle = 'rgba(255,255,255,' + (.2 + rnd() * .6) + ')'; g.beginPath(); g.arc(rnd() * 600, rnd() * 800, 1 + rnd() * 2.5, 0, 7); g.fill(); }
  const gr = g.createRadialGradient(240, 340, 30, 300, 400, 230); gr.addColorStop(0, '#fff'); gr.addColorStop(1, '#8c8c8c');
  g.fillStyle = gr; g.beginPath(); g.arc(300, 400, 210, 0, 7); g.fill();
  g.fillStyle = '#000'; g.beginPath(); g.arc(395, 350, 190, 0, 7); g.fill();
  return c;
}
const DEMOS = {
  portrait: { make: demoPortrait, msg: 'You are the reason I kept going. Thank you for never giving up on me.' },
  heart: { make: demoHeart, msg: 'Some things are too big to say out loud, so I wrote them small.' },
  moon: { make: demoMoon, msg: 'Wherever you are tonight, it is the same moon over both of us.' }
};

function boxBlur(a, w, h, r) {
  const t = new Float32Array(a.length), o = new Float32Array(a.length), d = 2 * r + 1, cl = (v, m) => v < 0 ? 0 : v > m ? m : v;
  for (let y = 0; y < h; y++) { const b = y * w; let s = 0; for (let x = -r; x <= r; x++) s += a[b + cl(x, w - 1)];
    for (let x = 0; x < w; x++) { t[b + x] = s / d; s += a[b + cl(x + r + 1, w - 1)] - a[b + cl(x - r, w - 1)]; } }
  for (let x = 0; x < w; x++) { let s = 0; for (let y = -r; y <= r; y++) s += t[cl(y, h - 1) * w + x];
    for (let y = 0; y < h; y++) { o[y * w + x] = s / d; s += t[cl(y + r + 1, h - 1) * w + x] - t[cl(y - r, h - 1) * w + x]; } }
  return o;
}
/* ---------- Scene: one canvas that renders an image as a lit portrait of letters ---------- */
class Scene {
  constructor(wrap, o) {
    this.o = o; this.wrap = wrap; this.cv = mk(1, 1); this.ctx = this.cv.getContext('2d');
    if (o.bloom) { this.bl = mk(1, 1); this.bl.className = 'bloom'; wrap.append(this.bl); this.bg = this.bl.getContext('2d'); }
    wrap.append(this.cv); wrap._s = this;
    this.msg = o.msg || FALLBACK; this.zoom = 1; this.con = 1; this.gain = 1; this.src = null; this.lum = null; this.inView = true;
    this.tx = this.ty = this.px = this.py = this.ptx = this.pty = this.spd = 0; this.on = false; this.last = 0; this.n = 0; this.busy = false;
    const mv = e => {
      const r = this.cv.getBoundingClientRect();
      this.tx = (e.clientX - r.left) * this.dpr / this.pcw; this.ty = (e.clientY - r.top) * this.dpr / this.pch;
      if (!this.on) { this.on = true; this.px = this.tx; this.py = this.ty; this.ptx = this.tx; this.pty = this.ty; }
      if (o.onTouch) o.onTouch();
    };
    wrap.addEventListener('pointermove', mv); wrap.addEventListener('pointerdown', mv);
    wrap.addEventListener('pointerleave', () => { this.on = false; });
    wrap.addEventListener('pointerup', e => { if (e.pointerType === 'touch') this.on = false; });
    wrap.addEventListener('pointercancel', () => { this.on = false; });
    new ResizeObserver(() => this.resize()).observe(wrap);
  }
  get vis() { return this.inView && this.o.on(); }
  resize() {
    const w = this.wrap.clientWidth, h = this.wrap.clientHeight, dpr = Math.min(devicePixelRatio || 1, 2);
    if (!w || !h || (w === this.w && h === this.h && dpr === this.dpr)) return;
    this.w = w; this.h = h; this.dpr = dpr;
    this.cv.width = Math.round(w * dpr); this.cv.height = Math.round(h * dpr);
    if (this.bl) { this.bl.width = Math.ceil(this.cv.width / 5); this.bl.height = Math.ceil(this.cv.height / 5); }
    this.buildAtlas();
    this.cols = Math.floor(this.cv.width / this.pcw); this.rows = Math.floor(this.cv.height / this.pch);
    this.ph = new Float32Array(this.cols * this.rows);
    for (let j = 0; j < this.rows; j++) for (let i = 0; i < this.cols; i++) this.ph[j * this.cols + i] = i * 12.99 + j * 78.23;
    this.rebuild();
  }
  setMessage(s) { this.msg = (s || '').trim().slice(0, 200) || FALLBACK; if (this.cols) this.buildAtlas(); }
  makeAtlas(fpx) { // every letter of the message, pre-drawn at each tone: small and dim in shadow, full-size and bold in light
    const f = (wt, px) => wt + ' ' + px + 'px ' + FONT, m = mk(1, 1).getContext('2d'); m.font = f(400, fpx);
    const pcw = Math.max(3, Math.round(m.measureText('M').width)), pch = Math.round(fpx * 1.08);
    const chars = [...new Set(Array.from(this.msg).filter(c => c.trim()))], idx = new Map(chars.map((c, i) => [c, i]));
    const atlas = mk(Math.max(chars.length, FRAME.length) * pcw, (LV + 1) * pch), g = atlas.getContext('2d');
    g.textAlign = 'center'; g.textBaseline = 'middle';
    for (let k = 1; k < LV; k++) {
      const u = k / (LV - 1);
      g.font = f(u > .45 ? 700 : 400, Math.max(4, Math.round(fpx * (.55 + .45 * u)))); g.fillStyle = 'rgb(' + warm(.24 + .76 * u).join(',') + ')';
      chars.forEach((c, i) => g.fillText(c, i * pcw + pcw / 2, k * pch + pch / 2));
    }
    g.font = f(400, fpx); g.fillStyle = 'rgb(' + warm(.62).join(',') + ')';
    [...FRAME].forEach((c, i) => g.fillText(c, i * pcw + pcw / 2, LV * pch + pch / 2));
    return { atlas, pcw, pch, seq: Array.from(this.msg + '   ').map(c => idx.has(c) ? idx.get(c) : -1) };
  }
  buildAtlas() { const A = this.makeAtlas(Math.round(this.o.fs(this.w) * this.dpr)); this.atlas = A.atlas; this.pcw = A.pcw; this.pch = A.pch; this.seq = A.seq; }
  relayout() { this.w = 0; this.resize(); }
  setSource(el, w, h) {
    const s = Math.min(1, MAXSRC / Math.max(w, h)), c = mk(Math.round(w * s), Math.round(h * s)), g = c.getContext('2d');
    g.imageSmoothingQuality = 'high'; g.drawImage(el, 0, 0, c.width, c.height);
    this.src = { el: c, w: c.width, h: c.height }; this.rebuild();
  }
  rebuild() { // tone-map the photo into a luminance grid inside an ASCII frame
    if (!this.src || !this.cols) return;
    const d = this.dpr, [pt, pr, pb, pl] = this.o.pad().map(v => Math.round(v * d)), { pcw, pch, cols, rows } = this, CW = this.cv.width, CH = this.cv.height;
    const aw = CW - pl - pr - 4 * pcw, ah = CH - pt - pb - 4 * pch, sc = Math.max(.01, Math.min(aw / this.src.w, ah / this.src.h));
    const iw = Math.max(8, Math.min(cols - 4, Math.round(this.src.w * sc / pcw))), ih = Math.max(8, Math.min(rows - 4, Math.round(this.src.h * sc / pch)));
    const fw = iw + 4, fh = ih + 4;
    const fx = Math.min(Math.max(0, cols - fw), Math.max(0, Math.round((pl + CW - pr) / 2 / pcw - fw / 2)));
    const fy = Math.min(Math.max(0, rows - fh), Math.max(0, Math.round((pt + CH - pb) / 2 / pch - fh / 2)));
    const W2 = iw * 2, H2 = ih * 2, wk = this.wk || (this.wk = mk(1, 1)); wk.width = W2; wk.height = H2;
    const g = wk.getContext('2d', { willReadFrequently: true });
    g.imageSmoothingQuality = 'high'; g.fillStyle = '#000'; g.fillRect(0, 0, W2, H2);
    const z = this.zoom, dw = W2 * z, dh = H2 * z; g.drawImage(this.src.el, (W2 - dw) / 2, (H2 - dh) / 2, dw, dh);
    const px = g.getImageData(0, 0, W2, H2).data, n = iw * ih, L = new Float32Array(n), hs = new Uint32Array(256);
    for (let y = 0; y < ih; y++) for (let x = 0; x < iw; x++) {
      const a = (2 * y * W2 + 2 * x) * 4, b = a + W2 * 4;
      const s = .299 * (px[a] + px[a + 4] + px[b] + px[b + 4]) + .587 * (px[a + 1] + px[a + 5] + px[b + 1] + px[b + 5]) + .114 * (px[a + 2] + px[a + 6] + px[b + 2] + px[b + 6]);
      const v = s / 1020; L[y * iw + x] = v; hs[(v * 255) | 0]++;
    }
    let lo = 0, hi = 255, acc = 0;
    for (let i = 0; i < 256; i++) { acc += hs[i]; if (acc > n * .015) { lo = i; break; } }
    acc = 0; for (let i = 0; i < 256; i++) { acc += hs[i]; if (acc > n * .985) { hi = i; break; } }
    const lv = lo / 255, span = Math.max(.08, (hi - lo) / 255), c = this.con;
    for (let i = 0; i < n; i++) { const v = Math.pow(Math.min(1, Math.max(0, (L[i] - lv) / span)), .9); L[i] = v < .5 ? .5 * Math.pow(2 * v, c) : 1 - .5 * Math.pow(2 * (1 - v), c); }
    const O = new Float32Array(n), B1 = boxBlur(L, iw, ih, 1), B2 = boxBlur(L, iw, ih, Math.max(4, Math.round(iw / 18)));
    for (let i = 0; i < n; i++) { const v = L[i]; O[i] = Math.min(1, Math.max(0, v + 1.0 * (v - B1[i]) + .55 * (v - B2[i]))); } // fine detail + local contrast
    const lum = this.lum = new Float32Array(cols * rows), fr = this.fr = new Uint8Array(cols * rows);
    for (let y = 0; y < ih; y++) lum.set(O.subarray(y * iw, y * iw + iw), (fy + 2 + y) * cols + fx + 2);
    const X1 = fx + fw - 1, Y1 = fy + fh - 1;
    for (let x = fx; x <= X1; x++) { fr[fy * cols + x] = 5; fr[Y1 * cols + x] = 5; }
    for (let y = fy; y <= Y1; y++) { fr[y * cols + fx] = 6; fr[y * cols + X1] = 6; }
    fr[fy * cols + fx] = 1; fr[fy * cols + X1] = 2; fr[Y1 * cols + fx] = 3; fr[Y1 * cols + X1] = 4;
    this.box = { x: fx, y: fy, w: fw, h: fh };
    this.ctx.clearRect(0, 0, CW, CH); this.last = 0;
  }
  draw(g, t, on, cx, cy, sp, ox, oy, A) {
    g.imageSmoothingEnabled = false;
    const { cols, fr, lum, ph, seq, gain } = this, { pcw, pch, atlas } = A || this, Ls = seq.length, asp = pch / pcw;
    const R = Math.max(10, Math.round(120 * this.dpr / pcw)), R2 = R * R, push = R * (.4 + sp * .05), tt = t * OM;
    const fl = SHIM ? 1 + .05 * Math.sin(tt * 3) + .03 * Math.sin(tt * 5 + 1.3) + .02 * Math.sin(tt) : 1; // lamp flicker
    const { x: bx, y: by, w: bw, h: bh } = this.box, x1 = bx + bw, y1 = by + bh;
    for (let j = by; j < y1; j++) {
      const dyc = (j - cy) * asp, yp = (j - oy) * pch, row = j * cols;
      for (let i = bx; i < x1; i++) {
        let sx = i, sy = j;
        if (on) {
          const ex = i - cx, d2 = ex * ex + dyc * dyc;
          if (d2 < R2) {
            const d = Math.sqrt(d2) + .001, f = 1 - d / R, m = f * f * push + Math.sin(d * .55 - tt * 3) * f * (1 + sp * .4);
            sx = Math.round(i - ex / d * m); sy = Math.round(j - dyc / d * m / asp);
            sx = sx < bx ? bx : sx >= x1 ? x1 - 1 : sx; sy = sy < by ? by : sy >= y1 ? y1 - 1 : sy;
          }
        }
        const idx = sy * cols + sx, f = fr[idx], xp = (i - ox) * pcw;
        if (f) { g.drawImage(atlas, (f - 1) * pcw, LV * pch, pcw, pch, xp, yp, pcw, pch); continue; }
        const l = lum[idx]; if (l < .05) continue;
        const c = seq[((sy - by) * (bw + 3) + (sx - bx)) % Ls]; if (c < 0) continue;
        let k = ((l * gain + Math.sin(ph[row + i] + tt) * SHIM) * fl * LV) | 0;
        if (k <= 0) continue; if (k >= LV) k = LV - 1;
        g.drawImage(atlas, c * pcw, k * pch, pcw, pch, xp, yp, pcw, pch);
      }
    }
    return fl;
  }
  tick(ms) {
    if (!this.lum || !this.vis || this.busy) return;
    const moving = this.on || this.spd > .05;
    if (!moving && ms - this.last < 33) return; this.last = ms;
    const sp = Math.min(Math.hypot(this.tx - this.ptx, this.ty - this.pty), 8); this.ptx = this.tx; this.pty = this.ty;
    this.spd += (sp - this.spd) * .12; this.px += (this.tx - this.px) * .22; this.py += (this.ty - this.py) * .22;
    const b = this.box; this.ctx.clearRect(b.x * this.pcw, b.y * this.pch, b.w * this.pcw, b.h * this.pch);
    const fl = this.draw(this.ctx, ms / 1000, this.on, this.px, this.py, this.spd, 0, 0);
    if (this.bl && (this.n++ & 1)) { this.bg.clearRect(0, 0, this.bl.width, this.bl.height); this.bg.drawImage(this.cv, 0, 0, this.bl.width, this.bl.height); this.bl.style.opacity = (.32 * fl).toFixed(2); }
  }
}

/* ---------- scenes ---------- */
const words = $('words'), zoomEl = $('zoom'), conEl = $('con'), lightEl = $('light'), hint = $('hint'), gifBtn = $('gif'), ov = $('ov');
const sizeEl = $('size'), defPx = () => innerWidth < 600 ? 7 : (devicePixelRatio >= 2 ? 8 : 10); let letterPx = 0, st;
const say = (t, keep) => { hint.textContent = t; hint.style.opacity = 1; clearTimeout(say.t); if (!keep) say.t = setTimeout(() => { hint.style.opacity = 0; }, 3500); };
const homeOn = () => view() === 'home';
const hero = new Scene($('heroWrap'), { bloom: true, fs: defPx, pad: () => [14, 14, 14, 14], msg: DEMOS.portrait.msg, on: homeOn });
hero.setSource(DEMOS.portrait.make(), 600, 800);
const studio = new Scene($('stageWrap'), { bloom: true, fs: () => letterPx || defPx(), on: () => view() === 'studio',
  pad: () => [$('top').offsetHeight + 22, 16, $('dock').offsetHeight + 26, 16], onTouch: () => { hint.style.opacity = 0; } });
const io = new IntersectionObserver(es => es.forEach(e => { e.target._s.inView = e.isIntersecting; }));
io.observe($('heroWrap')); hero.inView = true;
document.querySelectorAll('.card').forEach(card => {
  const d = DEMOS[card.dataset.demo], wrap = card.querySelector('.wrap');
  card.querySelector('em').textContent = '“' + d.msg + '”';
  const s = new Scene(wrap, { fs: () => 7, pad: () => [6, 6, 6, 6], msg: d.msg, on: homeOn });
  s.setSource(d.make(), 600, 800); io.observe(wrap);
  card.onclick = () => openSource(d.make(), 600, 800, d.msg);
});
const all = [hero, studio, ...[...document.querySelectorAll('.card .wrap')].map(w => w._s)];
(function loop(ms) { requestAnimationFrame(loop); if (!document.hidden) for (const s of all) s.tick(ms); })(0);

/* ---------- views & loading ---------- */
function show(v) {
  document.body.dataset.view = v; $('home').hidden = v !== 'home'; $('studio').hidden = v !== 'studio';
  if (v === 'studio') requestAnimationFrame(() => studio.rebuild()); else scrollTo(0, 0);
}
function openSource(el, w, h, msg) {
  letterPx = 0; sizeEl.value = defPx(); studio.relayout();
  studio.setSource(el, w, h); if (msg !== undefined) words.value = msg; studio.setMessage(words.value);
  zoomEl.value = conEl.value = lightEl.value = 1; studio.zoom = studio.con = studio.gain = 1;
  show('studio'); say('Move your cursor or finger over the portrait.');
}
function loadImg(f) { return new Promise((res, rej) => { const im = new Image(), u = URL.createObjectURL(f); im.onload = () => { URL.revokeObjectURL(u); res(im); }; im.onerror = rej; im.src = u; }); }
async function loadFile(f) {
  if (!f || !f.type.startsWith('image/')) return;
  try {
    const b = window.createImageBitmap ? await createImageBitmap(f, { imageOrientation: 'from-image' }) : await loadImg(f);
    openSource(b, b.width || b.naturalWidth, b.height || b.naturalHeight);
  } catch (e) { if (view() === 'studio') say('Couldn’t read that image. Try a JPG or PNG.'); else alert('Couldn’t read that image. Try a JPG or PNG.'); }
}
async function selfie() {
  const v = $('v');
  try {
    const st = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' } });
    v.srcObject = st; await v.play(); await new Promise(r => setTimeout(r, 700));
    const c = mk(v.videoWidth, v.videoHeight), g = c.getContext('2d'); g.translate(c.width, 0); g.scale(-1, 1); g.drawImage(v, 0, 0);
    st.getTracks().forEach(t => t.stop()); v.srcObject = null; openSource(c, c.width, c.height);
  } catch (e) { const m = 'Camera isn’t available here. Choose a photo instead.'; if (view() === 'studio') say(m); else alert(m); }
}

/* ---------- GIF export: 64-colour amber ramp, rendered at up to 2x, never downscaled ---------- */
const NC = 64, PAL = Array.from({ length: NC }, (_, i) => warm(i / (NC - 1))), PL = PAL.map(c => .3 * c[0] + .59 * c[1] + .11 * c[2]);
const LUT = new Uint8Array(256); for (let v = 0; v < 256; v++) { let b = 0, bd = 1e9; PL.forEach((p, i) => { const d = Math.abs(p - v); if (d < bd) { bd = d; b = i; } }); LUT[v] = b; }
class Buf { constructor(n = 65536) { this.a = new Uint8Array(n); this.n = 0; } push(b) { if (this.n === this.a.length) { const t = new Uint8Array(this.n * 2); t.set(this.a); this.a = t; } this.a[this.n++] = b; } out() { return this.a.subarray(0, this.n); } }
function lzw(idx, mcs) {
  const CL = 1 << mcs, EOI = CL + 1, B = new Buf(1 << 18), tab = new Int16Array(4096 << mcs).fill(-1);
  let cur = 0, nb = 0, size = mcs + 1, next = EOI + 1;
  const emit = c => { cur |= c << nb; nb += size; while (nb >= 8) { B.push(cur & 255); cur >>= 8; nb -= 8; } };
  emit(CL); let pre = idx[0];
  for (let i = 1; i < idx.length; i++) {
    const k = idx[i], key = (pre << mcs) | k, v = tab[key];
    if (v !== -1) { pre = v; continue; }
    emit(pre);
    if (next >= (1 << size) && size < 12) size++;
    if (next < 4096) tab[key] = next++; else { emit(CL); tab.fill(-1); next = EOI + 1; size = mcs + 1; }
    pre = k;
  }
  emit(pre); emit(EOI); if (nb > 0) B.push(cur & 255);
  return B.out();
}
function gifHead(w, h) {
  const o = new Buf(1024), p = b => o.push(b), w16 = n => { p(n & 255); p(n >> 8 & 255); };
  [...'GIF89a'].forEach(c => p(c.charCodeAt(0))); w16(w); w16(h); p(0xF5); p(0); p(0);
  PAL.forEach(c => c.forEach(p));
  p(0x21); p(0xFF); p(11); [...'NETSCAPE2.0'].forEach(c => p(c.charCodeAt(0))); [3, 1, 0, 0, 0].forEach(p);
  return o.out();
}
function gifFrame(ix, w, h, delay) {
  const o = new Buf(1 << 18), p = b => o.push(b), w16 = n => { p(n & 255); p(n >> 8 & 255); };
  [0x21, 0xF9, 4, 0].forEach(p); w16(delay); p(0); p(0);
  p(0x2C); w16(0); w16(0); w16(w); w16(h); p(0); p(6);
  const d = lzw(ix, 6); for (let i = 0; i < d.length; i += 255) { const n = Math.min(255, d.length - i); p(n); for (let j = 0; j < n; j++) p(d[i + j]); } p(0);
  return o.out();
}
const tick = () => new Promise(r => setTimeout(r, 0));
async function exportGif() {
  const s = studio; if (s.busy || !s.lum) return; s.busy = true; gifBtn.disabled = true;
  try {
    const FR = 25, fs = s.o.fs(s.w), sE = Math.max(1, Math.min(2.5, Math.sqrt(1.4e6 / (s.box.w * s.box.h * .66 * fs * fs))));
    const A = s.makeAtlas(Math.round(fs * sE)), pw = s.box.w * A.pcw, ph = s.box.h * A.pch;
    const tc = mk(pw, ph), tg = tc.getContext('2d'), sm = mk(Math.ceil(pw / 5), Math.ceil(ph / 5)), sg = sm.getContext('2d');
    const ec = mk(pw, ph), eg = ec.getContext('2d', { willReadFrequently: true });
    const bgG = eg.createRadialGradient(pw / 2, ph * .4, 0, pw / 2, ph / 2, Math.max(pw, ph) * .75); bgG.addColorStop(0, '#2a190c'); bgG.addColorStop(1, '#0a0705');
    const vg = eg.createRadialGradient(pw / 2, ph / 2, Math.min(pw, ph) * .3, pw / 2, ph / 2, Math.max(pw, ph) * .7); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,.5)');
    const parts = [gifHead(pw, ph)];
    for (let k = 0; k < FR; k++) {
      tg.clearRect(0, 0, pw, ph); const fl = s.draw(tg, PERIOD * k / FR, false, 0, 0, 0, s.box.x, s.box.y, A);
      eg.globalCompositeOperation = 'source-over'; eg.globalAlpha = 1; eg.fillStyle = bgG; eg.fillRect(0, 0, pw, ph);
      sg.clearRect(0, 0, sm.width, sm.height); sg.drawImage(tc, 0, 0, sm.width, sm.height);
      eg.globalCompositeOperation = 'lighter'; eg.globalAlpha = .32 * fl; eg.drawImage(sm, 0, 0, pw, ph);
      eg.globalCompositeOperation = 'source-over'; eg.globalAlpha = 1; eg.drawImage(tc, 0, 0);
      eg.fillStyle = vg; eg.fillRect(0, 0, pw, ph);
      const d = eg.getImageData(0, 0, pw, ph).data, ix = new Uint8Array(pw * ph);
      for (let i = 0; i < ix.length; i++) ix[i] = LUT[(.3 * d[i * 4] + .59 * d[i * 4 + 1] + .11 * d[i * 4 + 2]) | 0];
      parts.push(gifFrame(ix, pw, ph, 10)); say('Saving GIF… ' + Math.round((k + 1) / FR * 100) + '%', true); await tick();
    }
    parts.push(new Uint8Array([0x3B]));
    if (exportGif.url) URL.revokeObjectURL(exportGif.url);
    exportGif.url = URL.createObjectURL(new Blob(parts, { type: 'image/gif' }));
    $('oi').src = exportGif.url; $('dl').href = exportGif.url; ov.classList.add('open'); hint.style.opacity = 0;
  } catch (e) { say('Couldn’t save the GIF. Try again.'); }
  s.busy = false; gifBtn.disabled = false;
}

/* ---------- events ---------- */
const fileEl = $('file'), pick = () => fileEl.click();
$('pick').onclick = $('up').onclick = pick;
$('selfie').onclick = $('cam').onclick = selfie;
fileEl.onchange = e => { loadFile(e.target.files[0]); fileEl.value = ''; };
$('back').onclick = () => show('home');
$('rst').onclick = () => { zoomEl.value = conEl.value = lightEl.value = 1; studio.zoom = studio.con = studio.gain = 1; letterPx = 0; sizeEl.value = defPx(); studio.relayout(); };
gifBtn.onclick = exportGif;
$('oc').onclick = () => ov.classList.remove('open');
let q = false; const queue = () => { if (q) return; q = true; requestAnimationFrame(() => { q = false; studio.rebuild(); }); };
zoomEl.oninput = () => { studio.zoom = +zoomEl.value; queue(); };
conEl.oninput = () => { studio.con = +conEl.value; queue(); };
lightEl.oninput = () => { studio.gain = +lightEl.value; };
sizeEl.oninput = () => { letterPx = +sizeEl.value; clearTimeout(st); st = setTimeout(() => studio.relayout(), 120); };
let wt; words.oninput = () => { clearTimeout(wt); wt = setTimeout(() => studio.setMessage(words.value), 180); };
addEventListener('dragover', e => { e.preventDefault(); });
addEventListener('drop', e => { e.preventDefault(); loadFile(e.dataTransfer.files[0]); });
addEventListener('paste', e => { if (e.target === words) return; const f = e.clipboardData && e.clipboardData.files[0]; if (f) loadFile(f); });
})();
