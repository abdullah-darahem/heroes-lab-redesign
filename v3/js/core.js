/* Heroes Lab v3 — core engine
   store · i18n · icons · sound · haptics · toasts · confetti · XP · GSAP motion helpers · modal · router */
(() => {
'use strict';
gsap.registerPlugin(ScrollTrigger, SplitText, Draggable, InertiaPlugin, Flip, CustomEase, ScrambleTextPlugin, DrawSVGPlugin);
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const FINE = matchMedia('(pointer: fine)').matches;
const HL = window.HL = { RM, FINE };

/* ---------------- store ---------------- */
const STORE_KEY = 'heroes-lab-v3', LANG_KEY = 'heroes-lab-language';
function load() {
  let v = {}, old = {}, lang = 'ar';
  try { v = JSON.parse(localStorage.getItem(STORE_KEY) || '{}'); } catch {}
  try { old = JSON.parse(localStorage.getItem('heroes-equilibrium-progress-v1') || '{}'); } catch {}
  try { lang = localStorage.getItem(LANG_KEY) || v.lang || 'ar'; } catch {}
  return {
    lang: lang === 'en' ? 'en' : 'ar', night: !!v.night, sound: v.sound !== false, xp: +v.xp || 0,
    wins: { ...(old.wins || {}), ...(v.wins || {}) }, correct: { ...(old.correct || {}), ...(v.correct || {}) },
    best: { ...(old.best || {}), ...(v.best || {}) }, trials: Array.isArray(v.trials) ? v.trials : [],
    stickers: v.stickers || {}, tmode: v.tmode === 'challenge' ? 'challenge' : 'learn',
  };
}
const saved = window.saved = load();   // `saved` is also used by the original study.js
HL.save = () => { try { localStorage.setItem(STORE_KEY, JSON.stringify(saved)); localStorage.setItem(LANG_KEY, saved.lang); } catch {} };

/* ---------------- i18n ---------------- */
window.tr = (ar, en) => (saved.lang === 'en' ? en : ar);
HL.applyLang = () => { document.documentElement.lang = saved.lang; document.documentElement.dir = saved.lang === 'ar' ? 'rtl' : 'ltr'; };
HL.applyLang();
HL.ltr = t => `<bdi dir="ltr">${t}</bdi>`;

/* ---------------- icons ---------------- */
const I = {
  home: '<path d="M4 11 12 4l8 7v8a1 1 0 0 1-1 1h-4v-6H9v6H5a1 1 0 0 1-1-1Z"/>',
  flask: '<path d="M9 3h6m-5 0v6l-5 9a2 2 0 0 0 1.8 3h10.4A2 2 0 0 0 19 18l-5-9V3M7.5 14h9"/>',
  scale: '<path d="M12 4v16M7 20h10M4 8h16M6 8l-3 6a3 3 0 0 0 6 0Zm12 0-3 6a3 3 0 0 0 6 0Z"/>',
  atom: '<ellipse cx="12" cy="12" rx="10" ry="4"/><ellipse cx="12" cy="12" rx="10" ry="4" transform="rotate(60 12 12)"/><ellipse cx="12" cy="12" rx="10" ry="4" transform="rotate(120 12 12)"/><circle cx="12" cy="12" r="1.2"/>',
  trophy: '<path d="M8 4h8v5a4 4 0 0 1-8 0Zm0 1H4v2a4 4 0 0 0 4 4m8-6h4v2a4 4 0 0 1-4 4M12 13v4m-4 3h8l-1-3H9Z"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4M2 12h2m16 0h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  moon: '<path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5Z"/>',
  sound: '<path d="M4 10h3l5-4v12l-5-4H4Zm12-1.5a4 4 0 0 1 0 7M18.5 6a7.5 7.5 0 0 1 0 12"/>',
  mute: '<path d="M4 10h3l5-4v12l-5-4H4Zm12 0 5 5m0-5-5 5"/>',
  play: '<path d="M8 5v14l11-7Z"/>', pause: '<path d="M8 5v14m8-14v14"/>',
  reset: '<path d="M4 12a8 8 0 1 0 2.3-5.7M4 4v4h4"/>',
  check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>', x: '<path d="M6 6l12 12M18 6 6 18"/>',
  arrow: '<path d="M5 12h14m-6-6 6 6-6 6"/>', back: '<path d="M19 12H5m6-6-6 6 6 6"/>',
  history: '<path d="M4 12a8 8 0 1 0 2.3-5.7M4 4v4h4m4-1v5l3 2"/>',
  book: '<path d="M12 6c-2-2-5-3-9-2v15c4-1 7 0 9 2 2-2 5-3 9-2V4c-4-1-7 0-9 2Zm0 0v15"/>',
  chart: '<path d="M4 4v16h16M7 15l4-5 3 3 5-7"/>',
  eye: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/>',
  drop: '<path d="M12 3C8.5 7.5 6 11 6 14.5a6 6 0 0 0 12 0C18 11 15.5 7.5 12 3Z"/>',
  swirl: '<path d="M4 8c3-3 6 3 9 0s4-3 7 0M4 13c3-3 6 3 9 0s4-3 7 0M4 18c3-3 6 3 9 0s4-3 7 0"/>',
  sparkle: '<path d="M12 3v4m0 10v4M3 12h4m10 0h4M6 6l2.5 2.5M15.5 15.5 18 18M6 18l2.5-2.5M15.5 8.5 18 6"/>',
  target: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="4"/><circle cx="12" cy="12" r=".8"/>',
  cap: '<path d="m2 9 10-5 10 5-10 5Zm4 2v5c3 2 9 2 12 0v-5"/>',
  clip: '<rect x="6" y="4" width="12" height="17" rx="2"/><path d="M9 4V3h6v1M9 10h6M9 14h6M9 18h3"/>',
  zoom: '<circle cx="11" cy="11" r="6"/><path d="m20 20-4.5-4.5M8.5 11h5M11 8.5v5"/>',
  expand: '<path d="M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5"/>',
  download: '<path d="M12 4v11m-5-5 5 5 5-5M5 20h14"/>',
  time: '<circle cx="12" cy="13" r="8"/><path d="M12 9v4l3 2M9 2h6"/>',
  pressure: '<path d="M4 20h16M5 16h14M12 4v9m-4-4 4 4 4-4"/>',
  temp: '<path d="M10 4a2 2 0 0 1 4 0v10a4 4 0 1 1-4 0Zm2 9V8"/>',
  run: '<circle cx="15" cy="4" r="2"/><path d="M7 20l4-5 4 2 3 5M4 13l5-4 4 1 5 3h3M10 16l3-6"/>',
  stairs: '<path d="M3 20h5v-5h5v-5h5V5h3M4 13l7-7M7 6h4v4"/>',
  box: '<path d="m3 7 9-5 9 5v10l-9 5-9-5V7Zm0 0 9 5 9-5M12 12v10"/>',
  bridge: '<path d="M2 18h20M4 18V9m16 9V9M4 9c2 4 5 6 8 6s6-2 8-6M8 13v5m4-3v3m4-5v5"/>',
  bolt: '<path d="M13 2 5 14h6l-1 8 9-12h-6l1-8Z"/>',
  hand: '<path d="M8 13V5.5a1.5 1.5 0 0 1 3 0V11m0-6.5a1.5 1.5 0 0 1 3 0V11m0-5a1.5 1.5 0 0 1 3 0v7c0 4-2.5 8-7 8-3 0-4.5-1.5-6-4l-2-3.5a1.5 1.5 0 0 1 2.6-1.5L8 14"/>',
  keyboard: '<rect x="2" y="6" width="20" height="12" rx="2"/><path d="M6 10h1m3 0h1m3 0h1m3 0h1M7 14h10"/>',
  star: '<path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9Z"/>',
  fire: '<path d="M12 22c4 0 7-2.7 7-7 0-4-3-6-4-9-1 2-2 3-4 3 0-2 0-4-2-6-1 5-4 7-4 12 0 4.3 3 7 7 7Z"/>',
  link: '<path d="M10 14a4 4 0 0 0 5.6 0l3-3a4 4 0 0 0-5.6-5.6l-1 1M14 10a4 4 0 0 0-5.6 0l-3 3a4 4 0 0 0 5.6 5.6l1-1"/>',
  lock: '<rect x="5" y="11" width="14" height="9" rx="2.5"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
  plus: '<path d="M12 5v14M5 12h14"/>', minus: '<path d="M5 12h14"/>',
};
window.icon = (n, cls = '') => `<svg class="ic ${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${I[n] || I.sparkle}</svg>`;

/* ---------------- sound: tiny Web Audio synth ---------------- */
let AC;
function blip(freq, dur = .09, type = 'sine', vol = .05, when = 0, slide) {
  if (!saved.sound) return;
  try {
    AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === 'suspended') AC.resume();
    const o = AC.createOscillator(), g = AC.createGain(), t = AC.currentTime + when;
    o.type = type; o.frequency.setValueAtTime(freq, t); if (slide) o.frequency.exponentialRampToValueAtTime(slide, t + dur);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .008); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
    o.connect(g).connect(AC.destination); o.start(t); o.stop(t + dur + .02);
  } catch {}
}
HL.sfx = {
  tap: () => blip(520, .05, 'triangle', .035), tick: () => blip(1500, .02, 'square', .01),
  drop: () => blip(950, .13, 'sine', .05, 0, 360), swish: () => blip(200, .28, 'triangle', .03, 0, 560),
  ok: () => { blip(523, .1, 'triangle', .05); blip(784, .16, 'triangle', .05, .08); },
  win: () => [523, 659, 784, 1047].forEach((f, i) => blip(f, .22, 'triangle', .05, i * .08)),
  bad: () => { blip(240, .14, 'sawtooth', .025); blip(180, .2, 'sawtooth', .025, .1); },
  pop: () => blip(660, .08, 'sine', .05, 0, 1250),
};
HL.haptic = (kind = 'light') => {
  try { navigator.vibrate && navigator.vibrate(kind === 'heavy' ? [16, 30, 16] : 8); } catch {}
  if (RM) return;
  gsap.fromTo('#app', { x: 0 }, kind === 'heavy'
    ? { keyframes: { x: [0, -3, 3, -2, 0] }, duration: .26, ease: 'none', clearProps: 'transform' }
    : { keyframes: { y: [0, 1.5, 0] }, duration: .12, clearProps: 'transform' });
};

/* ---------------- toasts ---------------- */
HL.toast = (msg, o = {}) => {
  let w = document.querySelector('.toasts');
  if (!w) { w = document.createElement('div'); w.className = 'toasts'; w.setAttribute('role', 'status'); document.body.appendChild(w); }
  const t = document.createElement('div'); t.className = 'toast' + (o.xp ? ' xp' : '');
  t.innerHTML = `<b>${o.xp ? '+' + o.xp : '✓'}</b><span>${msg}</span>`; w.appendChild(t);
  gsap.timeline({ onComplete: () => t.remove() })
    .from(t, { y: -30, scale: .8, opacity: 0, duration: .55, ease: 'back.out(2)' })
    .to(t, { y: -16, opacity: 0, duration: .3, ease: 'power2.in' }, '+=2.4');
};

/* ---------------- confetti: canvas physics ---------------- */
let cf, cx, bits = [], running = false;
HL.confetti = (x = innerWidth / 2, y = innerHeight / 3, o = {}) => {
  if (RM) return;
  if (!cf) { cf = document.createElement('canvas'); cf.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:130'; document.body.appendChild(cf); cx = cf.getContext('2d'); }
  const d = Math.min(2, devicePixelRatio || 1); if (cf.width !== innerWidth * d) { cf.width = innerWidth * d; cf.height = innerHeight * d; }
  const cs = getComputedStyle(document.body);
  const cols = o.colors || ['--an', '--eq', '--gold', '--ok'].map(v => cs.getPropertyValue(v).trim()).concat(['#17151C', '#ffffff']);
  for (let i = 0; i < (o.count || 90); i++) {
    const a = o.up ? -Math.PI / 2 + (Math.random() - .5) * 1.6 : Math.random() * Math.PI * 2, s = (Math.random() * 9 + 5) * d;
    bits.push({ x: x * d, y: y * d, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 5 * d, w: (Math.random() * 8 + 6) * d, h: (Math.random() * 5 + 3) * d,
      r: Math.random() * 6, vr: (Math.random() - .5) * .35, c: cols[i % cols.length], life: 1, k: i % 5 });
  }
  if (!running) { running = true; requestAnimationFrame(step); }
  function step() {
    cx.clearRect(0, 0, cf.width, cf.height);
    bits = bits.filter(b => b.life > 0 && b.y < cf.height + 60);
    for (const b of bits) {
      b.vy += .32 * d; b.vx *= .986; b.vy *= .992; b.x += b.vx; b.y += b.vy; b.r += b.vr; b.life -= .0075;
      cx.save(); cx.globalAlpha = Math.min(1, b.life * 1.6); cx.translate(b.x, b.y); cx.rotate(b.r); cx.fillStyle = b.c;
      if (b.k === 0) { cx.beginPath(); cx.arc(0, 0, b.h * .75, 0, 7); cx.fill(); cx.lineWidth = 1.2 * d; cx.strokeStyle = '#17151C'; cx.stroke(); }
      else if (b.k === 1) { cx.beginPath(); cx.moveTo(0, -b.h); cx.lineTo(b.h, b.h); cx.lineTo(-b.h, b.h); cx.closePath(); cx.fill(); }
      else { cx.scale(1, Math.cos(b.r * 2)); cx.fillRect(-b.w / 2, -b.h / 2, b.w, b.h); }
      cx.restore();
    }
    if (bits.length) requestAnimationFrame(step); else { running = false; cx.clearRect(0, 0, cf.width, cf.height); }
  }
};
HL.burstFrom = (el, o) => { if (!el) return HL.confetti(undefined, undefined, o); const r = el.getBoundingClientRect(); HL.confetti(r.left + r.width / 2, r.top + r.height / 2, o); };

/* ---------------- odometer + counters ---------------- */
HL.odometer = (el, value) => {
  const s = String(value); if (el.dataset.v === s) return; el.dataset.v = s; el.classList.add('odo');
  if (el.querySelectorAll('.d,.sep').length !== s.length)
    el.innerHTML = [...s].map(ch => /\d/.test(ch) ? `<span class="d"><span>${[...Array(10).keys()].map(k => `<i>${k}</i>`).join('')}</span></span>` : `<span class="sep">${ch}</span>`).join('');
  [...s].forEach((ch, i) => { const d = el.children[i]; if (d && d.classList.contains('d')) d.firstElementChild.style.transform = `translateY(${-(+ch)}em)`; });
  el.setAttribute('aria-label', s);
};
HL.count = (el, to, dec = 2, dur = .45) => {
  if (!el) return; const o = { v: parseFloat(el.dataset.n ?? el.textContent) || 0 }; el.dataset.n = to;
  gsap.to(o, { v: to, duration: dur, ease: 'power3.out', overwrite: true, onUpdate: () => { el.textContent = o.v.toFixed(dec); } });
};

/* ---------------- XP ---------------- */
HL.renderXP = (bump) => {
  document.querySelectorAll('[data-xp]').forEach(el => HL.odometer(el, saved.xp));
  if (bump && !RM) gsap.fromTo('.xp', { scale: 1 }, { keyframes: { scale: [1, 1.2, 1], rotation: [0, -5, 0] }, duration: .55, ease: 'power2.out' });
};
HL.addXP = (n, reason, fromEl) => {
  saved.xp += n; HL.save(); HL.sfx.pop();
  const target = document.querySelector('.xp i');
  if (fromEl && target && !RM && target.offsetParent) {
    const a = fromEl.getBoundingClientRect(), b = target.getBoundingClientRect();
    const chip = document.createElement('div'); chip.className = 'xp-fly'; chip.textContent = '+' + n;
    chip.style.left = (a.left + a.width / 2 - 26) + 'px'; chip.style.top = (a.top + a.height / 2 - 18) + 'px';
    document.body.appendChild(chip);
    const dx = b.left + b.width / 2 - (a.left + a.width / 2), dy = b.top + b.height / 2 - (a.top + a.height / 2);
    gsap.timeline({ onComplete: () => { chip.remove(); HL.renderXP(true); } })
      .from(chip, { scale: 0, rotation: -30, duration: .35, ease: 'back.out(3)' })
      .to(chip, { motionPath: undefined, x: dx * .45, y: Math.min(dy, 0) - 80, rotation: 14, duration: .38, ease: 'power2.out' })
      .to(chip, { x: dx, y: dy, scale: .3, rotation: 0, duration: .45, ease: 'power3.in' });
  } else HL.renderXP(true);
  if (reason) HL.toast(reason, { xp: n });
};
HL.award = (id, xp, reason, el) => { if (saved.stickers[id]) return false; saved.stickers[id] = Date.now(); HL.save(); HL.addXP(xp, reason, el); return true; };

/* ---------------- GSAP motion helpers ---------------- */
HL.seg = (root, onPick) => {
  let th = root.querySelector(':scope>.thumb');
  if (!th) { th = document.createElement('span'); th.className = 'thumb'; root.prepend(th); }
  const cur = () => root.querySelector('button[aria-pressed=true]') || root.querySelector('button');
  const place = (b, inst) => b && gsap.to(th, { x: b.offsetLeft, width: b.offsetWidth, duration: inst ? 0 : .6, ease: 'elastic.out(1,.78)', overwrite: true });
  root.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b || b.disabled || !root.contains(b)) return;
    root.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
    place(b); HL.sfx.tap(); onPick && onPick(b.dataset.v, b);
  });
  requestAnimationFrame(() => place(cur(), true));
  const ro = new ResizeObserver(() => place(cur(), true)); ro.observe(root);
  return { set(v) { const b = root.querySelector(`button[data-v="${v}"]`); root.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', String(x === b))); place(b); } };
};
HL.fill = (inp) => { const k = (inp.valueAsNumber - +inp.min) / (+inp.max - +inp.min); inp.style.setProperty('--v', (k * 100) + '%'); };
HL.magnetic = (root) => {
  if (!FINE || RM) return;
  root.querySelectorAll('[data-magnetic]').forEach(el => {
    const xTo = gsap.quickTo(el, 'x', { duration: .6, ease: 'elastic.out(1,.4)' }), yTo = gsap.quickTo(el, 'y', { duration: .6, ease: 'elastic.out(1,.4)' });
    el.addEventListener('pointermove', e => { const r = el.getBoundingClientRect(); xTo((e.clientX - r.left - r.width / 2) * .22); yTo((e.clientY - r.top - r.height / 2) * .3); });
    el.addEventListener('pointerleave', () => { xTo(0); yTo(0); });
  });
};
HL.tilt = (root, sel, max = 7) => {
  if (!FINE || RM) return;
  root.querySelectorAll(sel).forEach(el => {
    gsap.set(el, { transformPerspective: 900 });
    const rx = gsap.quickTo(el, 'rotationX', { duration: .6, ease: 'power3' }), ry = gsap.quickTo(el, 'rotationY', { duration: .6, ease: 'power3' });
    el.addEventListener('pointermove', e => {
      if (e.target.closest('input,select')) return;
      const r = el.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      rx((.5 - y) * max); ry((x - .5) * max); el.style.setProperty('--sx', x * 100 + '%'); el.style.setProperty('--sy', y * 100 + '%');
    });
    el.addEventListener('pointerleave', () => { rx(0); ry(0); });
  });
};
HL.splitIn = (el, delay = 0) => {
  if (!el || RM) return;
  const ar = saved.lang === 'ar';
  const st = SplitText.create(el, { type: ar ? 'words' : 'words,chars', mask: 'words' });
  gsap.from(ar ? st.words : st.chars, { yPercent: 120, rotation: ar ? 5 : 12, duration: 1, ease: 'expo.out', stagger: ar ? .08 : .02, delay });
  return st;
};
HL.rise = (root) => {
  const els = root.querySelectorAll('[data-rise]'); if (!els.length || RM) return;
  gsap.set(els, { y: 40, opacity: 0 });
  ScrollTrigger.batch(els, { start: 'top 94%', once: true, onEnter: b => gsap.to(b, { y: 0, opacity: 1, duration: .9, ease: 'expo.out', stagger: .08, overwrite: true }) });
};
HL.stickers = (root) => {
  root.querySelectorAll('[data-sticker]').forEach(el => {
    const home = () => gsap.to(el, { x: 0, y: 0, rotation: +el.dataset.r || 0, scale: 1, duration: 1.2, ease: 'elastic.out(1,.42)' });
    gsap.set(el, { rotation: +el.dataset.r || 0 });
    Draggable.create(el, { type: 'x,y', inertia: true, zIndexBoost: true,
      onPress() { gsap.to(el, { scale: 1.08, rotation: (+el.dataset.r || 0) + 5, duration: .25, ease: 'back.out(3)' }); HL.sfx.tap(); },
      onRelease() { if (!this.isThrowing) home(); },
      onThrowComplete: home });
  });
};
HL.ripple = (e) => {
  const b = e.target.closest('.btn'); if (!b || b.disabled || RM) return;
  const r = b.getBoundingClientRect(), s = document.createElement('span');
  s.className = 'rip'; s.style.left = (e.clientX - r.left) + 'px'; s.style.top = (e.clientY - r.top) + 'px'; b.appendChild(s);
  gsap.fromTo(s, { scale: 0, opacity: .45 }, { scale: Math.max(r.width, r.height) / 6, opacity: 0, duration: .6, ease: 'power2.out', onComplete: () => s.remove() });
};
document.addEventListener('pointerdown', HL.ripple);

/* ---------------- modal / sheet ---------------- */
HL.modal = (html, { onClose, cls = '', onOpen } = {}) => {
  const s = document.createElement('div'); s.className = 'scrim';
  s.innerHTML = `<div class="modal ${cls}" role="dialog" aria-modal="true"><button class="tbtn x" aria-label="${tr('إغلاق', 'Close')}">${icon('x')}</button>${html}</div>`;
  document.body.appendChild(s); document.body.style.overflow = 'hidden';
  const m = s.firstElementChild, mob = innerWidth < 640;
  gsap.from(s, { opacity: 0, duration: .25 });
  gsap.from(m, mob ? { yPercent: 100, duration: .6, ease: 'expo.out' } : { y: 50, scale: .92, rotation: -1.5, opacity: 0, duration: .6, ease: 'back.out(1.5)' });
  if (!RM) gsap.from(m.querySelectorAll('[data-in]'), { y: 18, opacity: 0, duration: .6, ease: 'expo.out', stagger: .05, delay: .15 });
  const esc = e => { if (e.key === 'Escape') close(); };
  function close() {
    removeEventListener('keydown', esc);
    gsap.to(m, mob ? { yPercent: 100, duration: .3, ease: 'power2.in' } : { y: 24, scale: .96, opacity: 0, duration: .22, ease: 'power2.in' });
    gsap.to(s, { opacity: 0, duration: .25, delay: .05, onComplete: () => { s.remove(); document.body.style.overflow = ''; onClose && onClose(); } });
  }
  addEventListener('keydown', esc);
  s.addEventListener('click', e => { if (e.target === s || e.target.closest('.x')) close(); });
  m.querySelector('.x').focus({ preventScroll: true });
  onOpen && onOpen(m);
  return { el: m, close };
};

/* ---------------- router (hash) with GSAP curtain ---------------- */
const Views = window.Views = {};
const ROUTES = [
  [/^\/?$/, 'home'], [/^\/titration\/?$/, 'titration'], [/^\/equilibrium\/?$/, 'eqhub'],
  [/^\/equilibrium\/world\/([a-z]+)$/, 'arena'], [/^\/equilibrium\/reactor\/?$/, 'reactor'],
  [/^\/equilibrium\/exam\/?$/, 'exam'], [/^\/journey\/?$/, 'journey'],
];
HL.section = n => (n === 'titration' ? 'an' : ['eqhub', 'arena', 'reactor', 'exam'].includes(n) ? 'eq' : n === 'journey' ? 'gold' : 'home');
let cur = null, point = null, busy = false;
addEventListener('pointerdown', e => { point = [e.clientX, e.clientY]; }, true);
HL.go = p => { if (location.hash === '#' + p) route(); else location.hash = p; };
const parse = () => {
  const p = decodeURIComponent(location.hash.replace(/^#/, '')) || '/';
  for (const [re, name] of ROUTES) { const m = p.match(re); if (m) return { name, params: m.slice(1), path: p }; }
  return { name: 'home', params: [], path: '/' };
};
function curtainIn(sec) {
  const c = document.createElement('div'); c.className = 'curtain';
  const col = { an: 'var(--an)', eq: 'var(--eq)', gold: 'var(--gold)', home: 'var(--ink)' }[sec];
  const [x, y] = point || [innerWidth / 2, innerHeight / 2];
  c.innerHTML = `<i style="background:${col}"></i><img src="assets/lab-logo.png" alt="">`;
  document.body.appendChild(c);
  const i = c.firstElementChild;
  gsap.set(i, { clipPath: `circle(0px at ${x}px ${y}px)` });
  const tl = gsap.timeline()
    .to(i, { clipPath: `circle(${Math.hypot(innerWidth, innerHeight)}px at ${x}px ${y}px)`, duration: .62, ease: 'expo.inOut' })
    .fromTo(c.querySelector('img'), { scale: .3, rotation: -25, opacity: 0 }, { scale: 1, rotation: -6, opacity: 1, duration: .45, ease: 'back.out(2.4)' }, '-=.28');
  return { c, tl };
}
function curtainOut(c) {
  const i = c.firstElementChild;
  gsap.timeline({ onComplete: () => c.remove() })
    .to(c.querySelector('img'), { scale: .5, rotation: 12, opacity: 0, duration: .3, ease: 'back.in(2)' })
    .to(i, { clipPath: `circle(0px at ${innerWidth / 2}px ${innerHeight / 2}px)`, duration: .65, ease: 'expo.inOut' }, '-=.1');
}
async function route() {
  if (busy) return; busy = true;
  const next = parse(), app = document.getElementById('app');
  const sec = HL.section(next.name), crossing = cur && HL.section(cur.name) !== sec;
  let cur_c = null;
  try {
    if (cur && Views[cur.name]?.unmount) Views[cur.name].unmount();
    if (cur) {
      if (crossing && !RM) { cur_c = curtainIn(sec); await cur_c.tl; }
      else await gsap.to('main.view', { opacity: 0, y: -12, duration: .18, ease: 'power2.in' });
    }
    ScrollTrigger.getAll().forEach(t => t.kill());
    cur = next;
    document.body.dataset.section = sec;
    document.body.classList.remove('t-an', 't-eq', 't-gold'); if (sec !== 'home') document.body.classList.add('t-' + sec);
    window.scrollTo(0, 0);
    const main = document.createElement('main'); main.className = 'view'; main.dataset.screenLabel = next.name; main.id = 'view';
    app.replaceChildren(main);
    (Views[next.name] || Views.home).mount(main, next.params);
    HL.shell && HL.shell.update(next);
    if (cur_c) curtainOut(cur_c.c);
    else gsap.from(main, { opacity: 0, y: 16, duration: .55, ease: 'expo.out', clearProps: 'opacity,transform' });
    requestAnimationFrame(() => ScrollTrigger.refresh());
  } catch (err) { console.error(err); }
  busy = false;
}
HL.route = route; HL.current = () => cur;
addEventListener('hashchange', route);
})();
