(() => {
'use strict';
const $ = id => document.getElementById(id);
const OM = 2.5, PERIOD = 2 * Math.PI / OM, MAXSRC = 1600, LV = 16;
const REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches;
const SHIM = REDUCED ? 0 : 0.04;
const FONT = 'ui-monospace,Menlo,Consolas,"DejaVu Sans Mono","Courier New",monospace';
const FRAME = '╔╗╚╝═║', FALLBACK = 'I am so glad you exist.';
const STOPS = [[0, [3, 8, 5]], [.3, [14, 72, 36]], [.65, [48, 224, 108]], [1, [212, 255, 226]]];
const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };

function warm(t) {
  for (let i = 1; i < 4; i++) {
    const a = STOPS[i - 1], b = STOPS[i];
    if (t <= b[0]) {
      const u = (t - a[0]) / (b[0] - a[0]);
      return a[1].map((v, k) => Math.round(v + (b[1][k] - v) * u));
    }
  }
  return STOPS[3][1];
}

const view = () => document.body.dataset.view;

/* ---------- built-in demo pictures ---------- */
function demoPlanet() {
  const c = mk(600, 800), g = c.getContext('2d');
  g.fillStyle = '#000'; g.fillRect(0, 0, 600, 800);
  let r = 19; const rnd = () => (r = (r * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 55; i++) {
    g.fillStyle = 'rgba(255,255,255,' + (.18 + rnd() * .62) + ')';
    g.beginPath(); g.arc(rnd() * 600, rnd() * 800, .8 + rnd() * 2.1, 0, 7); g.fill();
  }
  // back half of rings
  g.save();
  g.translate(300, 400);
  g.rotate(-0.34);
  for (let i = 0; i < 3; i++) {
    g.strokeStyle = ['#9e9e9e', '#d6d6d6', '#787878'][i];
    g.lineWidth = [14, 20, 10][i];
    g.beginPath();
    g.ellipse(0, 0, 245 - i * 24, 62 - i * 7, 0, Math.PI, Math.PI * 2);
    g.stroke();
  }
  g.restore();

  // shaded sphere
  const gr = g.createRadialGradient(235, 330, 22, 300, 400, 170);
  gr.addColorStop(0, '#ffffff');
  gr.addColorStop(.45, '#b8b8b8');
  gr.addColorStop(.82, '#3d3d3d');
  gr.addColorStop(1, '#0d0d0d');
  g.fillStyle = gr;
  g.beginPath(); g.arc(300, 400, 142, 0, 7); g.fill();

  // front half of rings
  g.save();
  g.translate(300, 400);
  g.rotate(-0.34);
  for (let i = 0; i < 3; i++) {
    g.strokeStyle = ['#b5b5b5', '#f2f2f2', '#8c8c8c'][i];
    g.lineWidth = [14, 20, 10][i];
    g.beginPath();
    g.ellipse(0, 0, 245 - i * 24, 62 - i * 7, 0, 0, Math.PI);
    g.stroke();
  }
  g.restore();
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
  for (let i = 0; i < 40; i++) {
    g.fillStyle = 'rgba(255,255,255,' + (.2 + rnd() * .6) + ')';
    g.beginPath(); g.arc(rnd() * 600, rnd() * 800, 1 + rnd() * 2.5, 0, 7); g.fill();
  }
  const gr = g.createRadialGradient(240, 340, 30, 300, 400, 230); gr.addColorStop(0, '#fff'); gr.addColorStop(1, '#8c8c8c');
  g.fillStyle = gr; g.beginPath(); g.arc(300, 400, 210, 0, 7); g.fill();
  g.fillStyle = '#000'; g.beginPath(); g.arc(395, 350, 190, 0, 7); g.fill();
  return c;
}

const DEMOS = {
  planet: { make: demoPlanet, msg: 'Across every orbit and quiet night, this signal still finds you.' },
  heart: { make: demoHeart, msg: 'Some things are too big to say out loud, so I wrote them small.' },
  moon: { make: demoMoon, msg: 'Wherever you are tonight, it is the same moon over both of us.' }
};

function boxBlur(a, w, h, r) {
  const t = new Float32Array(a.length), o = new Float32Array(a.length), d = 2 * r + 1, cl = (v, m) => v < 0 ? 0 : v > m ? m : v;
  for (let y = 0; y < h; y++) {
    const b = y * w; let s = 0;
    for (let x = -r; x <= r; x++) s += a[b + cl(x, w - 1)];
    for (let x = 0; x < w; x++) { t[b + x] = s / d; s += a[b + cl(x + r + 1, w - 1)] - a[b + cl(x - r, w - 1)]; }
  }
  for (let x = 0; x < w; x++) {
    let s = 0;
    for (let y = -r; y <= r; y++) s += t[cl(y, h - 1) * w + x];
    for (let y = 0; y < h; y++) { o[y * w + x] = s / d; s += t[cl(y + r + 1, h - 1) * w + x] - t[cl(y - r, h - 1) * w + x]; }
  }
  return o;
}

/* ---------- Scene: one canvas that renders an image as terminal ASCII ---------- */
class Scene {
  constructor(wrap, o) {
    this.o = o; this.wrap = wrap; this.cv = mk(1, 1); this.ctx = this.cv.getContext('2d');
    if (o.bloom) { this.bl = mk(1, 1); this.bl.className = 'bloom'; wrap.append(this.bl); this.bg = this.bl.getContext('2d'); }
    wrap.append(this.cv); wrap._s = this;
    this.msg = o.msg || FALLBACK; this.zoom = 1; this.con = 1; this.gain = 1;
    this.src = null; this.lum = null; this.inView = true; this.dirty = true;
    this.last = 0; this.n = 0; this.busy = false; this._rz = 0;

    new ResizeObserver(() => {
      if (this._rz) return;
      this._rz = requestAnimationFrame(() => { this._rz = 0; this.resize(); });
    }).observe(wrap);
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

  setMessage(s) {
    this.msg = (s || '').trim().slice(0, 200) || FALLBACK;
    if (this.cols) { this.buildAtlas(); this.dirty = true; }
  }

  makeAtlas(fpx) {
    const f = (wt, px) => wt + ' ' + px + 'px ' + FONT, m = mk(1, 1).getContext('2d');
    m.font = f(400, fpx);
    const pcw = Math.max(3, Math.round(m.measureText('M').width)), pch = Math.max(4, Math.round(fpx * 1.12));
    const chars = [...new Set(Array.from(this.msg).filter(c => c.trim()))], idx = new Map(chars.map((c, i) => [c, i]));
    const atlas = mk(Math.max(chars.length, FRAME.length) * pcw, (LV + 1) * pch), g = atlas.getContext('2d');
    g.textAlign = 'center'; g.textBaseline = 'middle';
    if ('textRendering' in g) g.textRendering = 'geometricPrecision';
    for (let k = 1; k < LV; k++) {
      const u = k / (LV - 1);
      g.font = f(u > .45 ? 700 : 400, Math.max(4, Math.round(fpx * (.55 + .45 * u))));
      g.fillStyle = 'rgb(' + warm(.24 + .76 * u).join(',') + ')';
      chars.forEach((c, i) => g.fillText(c, i * pcw + pcw / 2, k * pch + pch / 2));
    }
    g.font = f(400, fpx); g.fillStyle = 'rgb(' + warm(.62).join(',') + ')';
    [...FRAME].forEach((c, i) => g.fillText(c, i * pcw + pcw / 2, LV * pch + pch / 2));
    return { atlas, pcw, pch, seq: Array.from(this.msg + '   ').map(c => idx.has(c) ? idx.get(c) : -1) };
  }

  buildAtlas() {
    const A = this.makeAtlas(Math.round(this.o.fs(this.w) * this.dpr));
    this.atlas = A.atlas; this.pcw = A.pcw; this.pch = A.pch; this.seq = A.seq;
  }

  relayout() { this.w = 0; this.resize(); }

  setSource(el, w, h) {
    const s = Math.min(1, MAXSRC / Math.max(w, h)), c = mk(Math.round(w * s), Math.round(h * s)), g = c.getContext('2d');
    g.imageSmoothingQuality = 'high'; g.drawImage(el, 0, 0, c.width, c.height);
    this.src = { el: c, w: c.width, h: c.height };
    this.rebuild();
  }

  rebuild() {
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
    for (let i = 0; i < n; i++) {
      const v = Math.pow(Math.min(1, Math.max(0, (L[i] - lv) / span)), .9);
      L[i] = v < .5 ? .5 * Math.pow(2 * v, c) : 1 - .5 * Math.pow(2 * (1 - v), c);
    }
    const O = new Float32Array(n), B1 = boxBlur(L, iw, ih, 1), B2 = boxBlur(L, iw, ih, Math.max(4, Math.round(iw / 18)));
    for (let i = 0; i < n; i++) { const v = L[i]; O[i] = Math.min(1, Math.max(0, v + 1.0 * (v - B1[i]) + .55 * (v - B2[i]))); }
    const lum = this.lum = new Float32Array(cols * rows), fr = this.fr = new Uint8Array(cols * rows);
    for (let y = 0; y < ih; y++) lum.set(O.subarray(y * iw, y * iw + iw), (fy + 2 + y) * cols + fx + 2);
    const X1 = fx + fw - 1, Y1 = fy + fh - 1;
    for (let x = fx; x <= X1; x++) { fr[fy * cols + x] = 5; fr[Y1 * cols + x] = 5; }
    for (let y = fy; y <= Y1; y++) { fr[y * cols + fx] = 6; fr[y * cols + X1] = 6; }
    fr[fy * cols + fx] = 1; fr[fy * cols + X1] = 2; fr[Y1 * cols + fx] = 3; fr[Y1 * cols + X1] = 4;
    this.box = { x: fx, y: fy, w: fw, h: fh };
    this.ctx.clearRect(0, 0, CW, CH);
    this.dirty = true;
  }

  toAsciiText() {
    if (!this.lum || !this.box) return '';
    const { cols, fr, lum, seq, gain, box: { x: bx, y: by, w: bw, h: bh } } = this;
    const chars = Array.from(this.msg + '   '), Ls = seq.length;
    const lines = [];
    for (let j = by; j < by + bh; j++) {
      let rowStr = '';
      for (let i = bx; i < bx + bw; i++) {
        const idx = j * cols + i, f = fr[idx];
        if (f) { rowStr += FRAME[f - 1]; continue; }
        const l = lum[idx];
        if (l < .05 || (l * gain * LV) < 1) { rowStr += ' '; continue; }
        const pos = ((j - by) * (bw + 3) + (i - bx)) % Ls;
        rowStr += seq[pos] < 0 ? ' ' : chars[pos];
      }
      lines.push(rowStr);
    }
    return lines.join('\n');
  }

  draw(g, t, ox, oy, A) {
    g.imageSmoothingEnabled = false;
    const { cols, fr, lum, ph, seq, gain } = this, { pcw, pch, atlas } = A || this, Ls = seq.length;
    const tt = t * OM;
    const fl = SHIM ? 1 + .05 * Math.sin(tt * 3) + .03 * Math.sin(tt * 5 + 1.3) + .02 * Math.sin(tt) : 1;
    const { x: bx, y: by, w: bw, h: bh } = this.box, x1 = bx + bw, y1 = by + bh;
    for (let j = by; j < y1; j++) {
      const yp = (j - oy) * pch, row = j * cols;
      for (let i = bx; i < x1; i++) {
        const idx = row + i, f = fr[idx], xp = (i - ox) * pcw;
        if (f) { g.drawImage(atlas, (f - 1) * pcw, LV * pch, pcw, pch, xp, yp, pcw, pch); continue; }
        const l = lum[idx]; if (l < .05) continue;
        const c = seq[((j - by) * (bw + 3) + (i - bx)) % Ls]; if (c < 0) continue;
        let k = ((l * gain + Math.sin(ph[idx] + tt) * SHIM) * fl * LV) | 0;
        if (k <= 0) continue; if (k >= LV) k = LV - 1;
        g.drawImage(atlas, c * pcw, k * pch, pcw, pch, xp, yp, pcw, pch);
      }
    }
    return fl;
  }

  tick(ms) {
    if (!this.lum || !this.vis || this.busy) return;
    if (!SHIM && !this.dirty) return;
    if (!this.dirty && ms - this.last < 33) return;
    this.last = ms; this.dirty = false;

    const b = this.box;
    this.ctx.clearRect(b.x * this.pcw, b.y * this.pch, b.w * this.pcw, b.h * this.pch);
    const fl = this.draw(this.ctx, ms / 1000, 0, 0);
    if (this.bl && ((this.n++ & 1) || !SHIM)) {
      this.bg.clearRect(0, 0, this.bl.width, this.bl.height);
      this.bg.drawImage(this.cv, 0, 0, this.bl.width, this.bl.height);
      this.bl.style.opacity = (.32 * fl).toFixed(2);
    }
  }
}

/* ---------- scenes ---------- */
const words = $('words'), zoomEl = $('zoom'), conEl = $('con'), lightEl = $('light'), sizeEl = $('size');
const hint = $('hint'), gifBtn = $('gif'), copyBtn = $('copy'), ov = $('ov'), dropzone = $('dropzone'), gifMeta = $('gifMeta');
const defPx = () => innerWidth < 600 ? 7 : (devicePixelRatio >= 2 ? 8 : 10);
let letterPx = 0;

const say = (t, keep) => {
  hint.textContent = t; hint.style.opacity = 1;
  clearTimeout(say.t);
  if (!keep) say.t = setTimeout(() => { hint.style.opacity = 0; }, 3500);
};

const sliderCfg = [
  { el: sizeEl, out: $('sizeVal'), fmt: v => Math.round(v) + 'px' },
  { el: lightEl, out: $('lightVal'), fmt: v => (+v).toFixed(2) + '×' },
  { el: zoomEl, out: $('zoomVal'), fmt: v => (+v).toFixed(2) + '×' },
  { el: conEl, out: $('conVal'), fmt: v => (+v).toFixed(2) }
];

function syncSliders() {
  for (const { el, out, fmt } of sliderCfg) {
    const min = +el.min, max = +el.max, val = +el.value;
    el.style.setProperty('--pct', ((val - min) / (max - min) * 100).toFixed(1) + '%');
    if (out) out.textContent = fmt(val);
  }
}

const homeOn = () => view() === 'home';
const hero = new Scene($('heroWrap'), { bloom: true, fs: defPx, pad: () => [14, 14, 14, 14], msg: DEMOS.planet.msg, on: homeOn });
hero.setSource(DEMOS.planet.make(), 600, 800);

const studio = new Scene($('stageWrap'), {
  bloom: true,
  fs: () => letterPx || defPx(),
  on: () => view() === 'studio',
  pad: () => [$('top').offsetHeight + 22, 16, $('dock').offsetHeight + 26, 16]
});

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

/* ---------- GSAP motion & ScrollTrigger ---------- */
const hasGsap = typeof window.gsap !== 'undefined';
function initMotion() {
  if (!hasGsap || REDUCED) return;
  const { gsap, ScrollTrigger } = window;
  gsap.from(['.mast', '.hero h1', '.hero .lede', '.hero .cta', '.hero .fine'], {
    y: 18, opacity: 0, duration: .7, stagger: .07, ease: 'power3.out', clearProps: 'transform,opacity'
  });
  gsap.from('#heroWrap', {
    scale: .97, opacity: 0, duration: .85, delay: .1, ease: 'power3.out', clearProps: 'transform,opacity'
  });
  if (ScrollTrigger) {
    gsap.registerPlugin(ScrollTrigger);
    gsap.from('.demos h2', {
      y: 20, opacity: 0, duration: .6, ease: 'power3.out', clearProps: 'transform,opacity',
      scrollTrigger: { trigger: '.demos', start: 'top 86%', once: true }
    });
    gsap.from('.demos .card', {
      y: 24, opacity: 0, duration: .65, stagger: .09, ease: 'power3.out', clearProps: 'transform,opacity',
      scrollTrigger: { trigger: '.demos .grid', start: 'top 85%', once: true }
    });
    gsap.from('footer', {
      y: 14, opacity: 0, duration: .55, ease: 'power2.out', clearProps: 'transform,opacity',
      scrollTrigger: { trigger: 'footer', start: 'top 95%', once: true }
    });
  }
}
initMotion();

/* ---------- views & loading ---------- */
function show(v) {
  document.body.dataset.view = v; $('home').hidden = v !== 'home'; $('studio').hidden = v !== 'studio';
  if (v === 'studio') {
    requestAnimationFrame(() => studio.rebuild());
    if (hasGsap && !REDUCED) {
      gsap.fromTo('#top', { y: -14, opacity: 0 }, { y: 0, opacity: 1, duration: .42, ease: 'power3.out', clearProps: 'transform,opacity' });
      gsap.fromTo('#dock', { y: 18, xPercent: -50, opacity: 0 }, { y: 0, xPercent: -50, opacity: 1, duration: .48, delay: .05, ease: 'power3.out', clearProps: 'transform,opacity' });
    }
  } else {
    scrollTo({ top: 0, behavior: REDUCED ? 'auto' : 'smooth' });
    if (hasGsap && window.ScrollTrigger) ScrollTrigger.refresh();
  }
}

function openSource(el, w, h, msg) {
  letterPx = 0; sizeEl.value = defPx(); studio.relayout();
  studio.setSource(el, w, h); if (msg !== undefined) words.value = msg; studio.setMessage(words.value);
  zoomEl.value = conEl.value = lightEl.value = 1; studio.zoom = studio.con = studio.gain = 1;
  syncSliders();
  show('studio'); say('Edit your message or tweak the sliders below.');
}

function loadImg(f) {
  return new Promise((res, rej) => {
    const im = new Image(), u = URL.createObjectURL(f);
    im.onload = () => { URL.revokeObjectURL(u); res(im); };
    im.onerror = rej; im.src = u;
  });
}

async function loadFile(f) {
  if (!f || !f.type.startsWith('image/')) return;
  try {
    const b = window.createImageBitmap ? await createImageBitmap(f, { imageOrientation: 'from-image' }) : await loadImg(f);
    openSource(b, b.width || b.naturalWidth, b.height || b.naturalHeight);
  } catch (e) {
    if (view() === 'studio') say('Couldn’t read that image. Try a JPG or PNG.');
    else alert('Couldn’t read that image. Try a JPG or PNG.');
  }
}

async function selfie() {
  const v = $('v');
  try {
    const st = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' } });
    v.srcObject = st; await v.play(); await new Promise(r => setTimeout(r, 700));
    const c = mk(v.videoWidth, v.videoHeight), g = c.getContext('2d');
    g.translate(c.width, 0); g.scale(-1, 1); g.drawImage(v, 0, 0);
    st.getTracks().forEach(t => t.stop()); v.srcObject = null; openSource(c, c.width, c.height);
  } catch (e) {
    const m = 'Camera isn’t available here. Choose a photo instead.';
    if (view() === 'studio') say(m); else alert(m);
  }
}

/* ---------- copy ASCII to clipboard ---------- */
async function copyAscii() {
  const text = studio.toAsciiText();
  if (!text) return;
  try {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(text);
    } else {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.cssText = 'position:fixed;left:-9999px;top:-9999px;opacity:0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      ta.remove();
    }
    const prev = copyBtn.textContent;
    copyBtn.textContent = 'Copied!';
    clearTimeout(copyAscii.t);
    copyAscii.t = setTimeout(() => { copyBtn.textContent = prev; }, 1600);
    say('ASCII rendering copied to clipboard.');
  } catch (e) {
    say('Couldn’t copy to clipboard.');
  }
}

/* ---------- GIF export: 31-colour green ramp + 1 transparent index, delta-rect cropping ---------- */
const NC = 32, TRANSP = 31;
const PAL = Array.from({ length: NC }, (_, i) => i < TRANSP ? warm(i / (TRANSP - 1)) : [0, 0, 0]);
const PL = PAL.slice(0, TRANSP).map(c => .3 * c[0] + .59 * c[1] + .11 * c[2]);
const LUT = new Uint8Array(256);
for (let v = 0; v < 256; v++) {
  let b = 0, bd = 1e9;
  PL.forEach((p, i) => { const d = Math.abs(p - v); if (d < bd) { bd = d; b = i; } });
  LUT[v] = b;
}

class Buf {
  constructor(n = 65536) { this.a = new Uint8Array(n); this.n = 0; }
  push(b) {
    if (this.n === this.a.length) { const t = new Uint8Array(this.n * 2); t.set(this.a); this.a = t; }
    this.a[this.n++] = b;
  }
  out() { return this.a.subarray(0, this.n); }
}

function lzw(idx, mcs) {
  const CL = 1 << mcs, EOI = CL + 1, B = new Buf(1 << 17), tab = new Int16Array(4096 << mcs).fill(-1);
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
  const o = new Buf(512), p = b => o.push(b), w16 = n => { p(n & 255); p(n >> 8 & 255); };
  [...'GIF89a'].forEach(c => p(c.charCodeAt(0)));
  w16(w); w16(h); p(0xF4); p(0); p(0);
  PAL.forEach(c => c.forEach(p));
  p(0x21); p(0xFF); p(11); [...'NETSCAPE2.0'].forEach(c => p(c.charCodeAt(0))); [3, 1, 0, 0, 0].forEach(p);
  return o.out();
}

function gifFrame(ix, x, y, w, h, delay, hasTransp) {
  const o = new Buf(1 << 17), p = b => o.push(b), w16 = n => { p(n & 255); p(n >> 8 & 255); };
  [0x21, 0xF9, 4, hasTransp ? 0x05 : 0x04].forEach(p);
  w16(delay); p(hasTransp ? TRANSP : 0); p(0);
  p(0x2C); w16(x); w16(y); w16(w); w16(h); p(0); p(5);
  const d = lzw(ix, 5);
  for (let i = 0; i < d.length; i += 255) {
    const n = Math.min(255, d.length - i);
    p(n); for (let j = 0; j < n; j++) p(d[i + j]);
  }
  p(0);
  return o.out();
}

const tick = () => new Promise(r => setTimeout(r, 0));

async function exportGif() {
  const s = studio; if (s.busy || !s.lum) return;
  s.busy = true; gifBtn.disabled = true; gifBtn.textContent = 'Exporting…';
  try {
    const FR = 18, DELAY = 14;
    const fs = s.o.fs(s.w), sE = Math.max(1, Math.min(1.8, Math.sqrt(4.5e5 / (s.box.w * s.box.h * .66 * fs * fs))));
    const A = s.makeAtlas(Math.round(fs * sE)), pw = s.box.w * A.pcw, ph = s.box.h * A.pch;
    const tc = mk(pw, ph), tg = tc.getContext('2d'), sm = mk(Math.ceil(pw / 5), Math.ceil(ph / 5)), sg = sm.getContext('2d');
    const ec = mk(pw, ph), eg = ec.getContext('2d', { willReadFrequently: true });
    const bgG = eg.createRadialGradient(pw / 2, ph * .4, 0, pw / 2, ph / 2, Math.max(pw, ph) * .75);
    bgG.addColorStop(0, '#0a1f12'); bgG.addColorStop(1, '#020503');
    const vg = eg.createRadialGradient(pw / 2, ph / 2, Math.min(pw, ph) * .3, pw / 2, ph / 2, Math.max(pw, ph) * .7);
    vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,.55)');

    const parts = [gifHead(pw, ph)];
    let prev = null;

    for (let k = 0; k < FR; k++) {
      tg.clearRect(0, 0, pw, ph);
      const fl = s.draw(tg, PERIOD * k / FR, s.box.x, s.box.y, A);
      eg.globalCompositeOperation = 'source-over'; eg.globalAlpha = 1; eg.fillStyle = bgG; eg.fillRect(0, 0, pw, ph);
      sg.clearRect(0, 0, sm.width, sm.height); sg.drawImage(tc, 0, 0, sm.width, sm.height);
      eg.globalCompositeOperation = 'lighter'; eg.globalAlpha = .32 * fl; eg.drawImage(sm, 0, 0, pw, ph);
      eg.globalCompositeOperation = 'source-over'; eg.globalAlpha = 1; eg.drawImage(tc, 0, 0);
      eg.fillStyle = vg; eg.fillRect(0, 0, pw, ph);

      const d = eg.getImageData(0, 0, pw, ph).data, ix = new Uint8Array(pw * ph);
      for (let i = 0; i < ix.length; i++) ix[i] = LUT[(.3 * d[i * 4] + .59 * d[i * 4 + 1] + .11 * d[i * 4 + 2]) | 0];

      if (!prev) {
        parts.push(gifFrame(ix, 0, 0, pw, ph, DELAY, false));
      } else {
        let x0 = pw, y0 = ph, x1 = -1, y1 = -1;
        for (let y = 0; y < ph; y++) {
          const row = y * pw;
          for (let x = 0; x < pw; x++) {
            const p = row + x;
            if (ix[p] !== prev[p]) {
              if (x < x0) x0 = x;
              if (x > x1) x1 = x;
              if (y < y0) y0 = y;
              if (y > y1) y1 = y;
            }
          }
        }
        if (x1 < x0) {
          parts.push(gifFrame(new Uint8Array([TRANSP]), 0, 0, 1, 1, DELAY, true));
        } else {
          const dw = x1 - x0 + 1, dh = y1 - y0 + 1, sub = new Uint8Array(dw * dh);
          for (let y = 0; y < dh; y++) {
            const srcRow = (y0 + y) * pw + x0, dstRow = y * dw;
            for (let x = 0; x < dw; x++) {
              const p = srcRow + x;
              sub[dstRow + x] = ix[p] === prev[p] ? TRANSP : ix[p];
            }
          }
          parts.push(gifFrame(sub, x0, y0, dw, dh, DELAY, true));
        }
      }
      prev = ix;
      say('Exporting GIF… ' + Math.round((k + 1) / FR * 100) + '%', true);
      await tick();
    }

    parts.push(new Uint8Array([0x3B]));
    const blob = new Blob(parts, { type: 'image/gif' });
    if (exportGif.url) URL.revokeObjectURL(exportGif.url);
    exportGif.url = URL.createObjectURL(blob);
    $('oi').src = exportGif.url; $('dl').href = exportGif.url;
    if (gifMeta) {
      const kb = blob.size >= 1048576 ? (blob.size / 1048576).toFixed(2) + ' MB' : Math.round(blob.size / 1024) + ' KB';
      gifMeta.textContent = `${pw}×${ph} · ${FR} frames · ${kb}`;
    }
    ov.classList.add('open');
    if (hasGsap && !REDUCED) {
      gsap.fromTo('#ov .ov-card', { scale: .94, y: 12, opacity: 0 }, { scale: 1, y: 0, opacity: 1, duration: .32, ease: 'power3.out', clearProps: 'transform,opacity' });
    }
    hint.style.opacity = 0;
  } catch (e) {
    say('Couldn’t export the GIF. Try again.');
  }
  s.busy = false; gifBtn.disabled = false; gifBtn.textContent = 'Export GIF';
}

/* ---------- events ---------- */
const fileEl = $('file'), pick = () => fileEl.click();
$('pick').onclick = $('up').onclick = pick;
$('selfie').onclick = $('cam').onclick = selfie;
fileEl.onchange = e => { loadFile(e.target.files[0]); fileEl.value = ''; };
$('back').onclick = () => show('home');
$('rst').onclick = () => {
  zoomEl.value = conEl.value = lightEl.value = 1;
  studio.zoom = studio.con = studio.gain = 1;
  letterPx = 0; sizeEl.value = defPx();
  syncSliders(); studio.relayout();
};
copyBtn.onclick = copyAscii;
gifBtn.onclick = exportGif;
$('oc').onclick = () => ov.classList.remove('open');
addEventListener('keydown', e => { if (e.key === 'Escape' && ov.classList.contains('open')) ov.classList.remove('open'); });

let q = false, rq = false;
const queue = () => { if (q) return; q = true; requestAnimationFrame(() => { q = false; studio.rebuild(); }); };
const queueRelayout = () => { if (rq) return; rq = true; requestAnimationFrame(() => { rq = false; studio.relayout(); }); };

zoomEl.oninput = () => { studio.zoom = +zoomEl.value; syncSliders(); queue(); };
conEl.oninput = () => { studio.con = +conEl.value; syncSliders(); queue(); };
lightEl.oninput = () => { studio.gain = +lightEl.value; studio.dirty = true; syncSliders(); };
sizeEl.oninput = () => { letterPx = +sizeEl.value; syncSliders(); queueRelayout(); };

sliderCfg.forEach(({ el }) => {
  el.addEventListener('dblclick', () => {
    el.value = el === sizeEl ? defPx() : (el.dataset.default || 1);
    el.dispatchEvent(new Event('input'));
  });
});
syncSliders();

let wt; words.oninput = () => { clearTimeout(wt); wt = setTimeout(() => studio.setMessage(words.value), 120); };

let dragDepth = 0;
addEventListener('dragenter', e => {
  if (e.dataTransfer && [...e.dataTransfer.types].includes('Files')) {
    e.preventDefault(); dragDepth++; dropzone.classList.add('active');
  }
});
addEventListener('dragover', e => { e.preventDefault(); });
addEventListener('dragleave', () => {
  dragDepth = Math.max(0, dragDepth - 1);
  if (dragDepth === 0) dropzone.classList.remove('active');
});
addEventListener('drop', e => {
  e.preventDefault(); dragDepth = 0; dropzone.classList.remove('active');
  loadFile(e.dataTransfer.files[0]);
});
addEventListener('paste', e => {
  if (e.target === words) return;
  const f = e.clipboardData && e.clipboardData.files[0];
  if (f) loadFile(f);
});
})();
