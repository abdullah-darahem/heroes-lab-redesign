/* Heroes Lab launch page — same logic as original, upgraded visuals */
(() => {
  if (location.hash === '#titration') { location.replace('analysis/index.html#titration'); return; }
  const $ = id => document.getElementById(id);
  const FX = window.HeroesFX;
  const lang = $('language'), acid = $('acid'), fwd = $('forward');
  const ACID_M = .1;
  // same chemistry as original: strong acid (0.1 M) into 25 mL strong base (0.1 M)
  function pH(v, base = .1, extra = 0) {
    const i = (ACID_M * v - base * 25) / (25 + v + extra), a = Math.sqrt(i * i + 4e-14);
    const h = i >= 0 ? (i + a) / 2 : 2e-14 / (a - i);
    return -Math.log10(h);
  }
  let wasNeutral = false, wasEq = false, first = true;
  const state = { ph: 11.41, fill: .54, fluid: [105, 170, 246], u: 2 };

  function update() {
    const ar = document.documentElement.lang === 'ar', t = (a, e) => ar ? a : e;
    const v = acid.valueAsNumber, p = pH(v), neutral = Math.abs(p - 7) < .01;
    FX.count($('ph-number'), p, 2);
    const amt = $('acid-amount'); amt.textContent = v + ' mL'; bump(amt);
    $('analysis-status').textContent = neutral ? t('وصلت للتعادل.', 'You reached neutral pH.') :
      p > 7 ? t('المحلول قاعدي، زوّد الحمض.', 'The solution is basic. Add more acid.') :
              t('المحلول حمضي، قلّل الحمض.', 'The solution is acidic. Reduce the acid.');
    const m1 = acid.closest('.mission');
    m1.dataset.state = neutral ? 'complete' : p > 7 ? 'basic' : 'acidic';
    state.ph = p; state.fill = .42 + (v - 22) * .06;
    $('ph-thumb').style.setProperty('--p', (p / 14 * 100) + '%');
    setRange(acid);

    const u = fwd.valueAsNumber, eq = u === 5;
    const fr = $('forward-rate'); fr.textContent = u; bump(fr);
    $('equilibrium-status').textContent = eq ? t('المعدّلان متساويان والاتجاهان مستمرّان.', 'Both directions continue at the same rate.') :
      u < 5 ? t('المعدّل الطردي أبطأ من العكسي.', 'The forward rate is below the reverse rate.') :
              t('المعدّل الطردي أسرع من العكسي.', 'The forward rate exceeds the reverse rate.');
    const m2 = fwd.closest('.mission'); m2.dataset.state = eq ? 'complete' : 'changing';
    state.u = u;
    $('beam').style.setProperty('--tilt', ((5 - u) * 3.2) + 'deg');
    setRange(fwd);

    if (!first) {
      if (neutral && !wasNeutral) celebrate(m1, t('تعادل تام · pH 7.00', 'Perfect neutralisation · pH 7.00'));
      if (eq && !wasEq) celebrate(m2, t('اتزان ديناميكي!', 'Dynamic equilibrium!'));
    }
    wasNeutral = neutral; wasEq = eq; first = false;
  }
  function bump(el) { el.classList.remove('bump'); void el.offsetWidth; el.classList.add('bump'); }
  function setRange(r) {
    const k = (r.valueAsNumber - r.min) / (r.max - r.min);
    r.style.setProperty('--v', (k * 100) + '%');
    r.parentElement.querySelector('.range-ticks').style.setProperty('--n', (r.max - r.min) / r.step);
  }
  function celebrate(card, msg) {
    const r = card.querySelector('.preview').getBoundingClientRect();
    FX.burst(r.left + r.width / 2, r.top + r.height / 2);
    FX.toast(msg); FX.tone(523, .1); setTimeout(() => FX.tone(784, .16), 90);
  }
  function setLang() {
    const e = HeroesLanguage.get();
    document.documentElement.lang = e; document.documentElement.dir = e === 'ar' ? 'rtl' : 'ltr';
    lang.textContent = e === 'ar' ? 'English' : 'العربية'; lang.lang = e === 'ar' ? 'en' : 'ar';
    document.querySelectorAll('[data-ar][data-en]').forEach(n => { n.textContent = n.dataset[e]; });
    FX.split($('headline'));
    update();
  }
  lang.addEventListener('click', () => { HeroesLanguage.set(HeroesLanguage.get() === 'ar' ? 'en' : 'ar'); setLang(); });
  acid.addEventListener('input', update); fwd.addEventListener('input', update);
  addEventListener('pageshow', setLang);

  /* ---------- live flask canvas ---------- */
  const fc = $('flask-canvas'), fctx = fc.getContext('2d');
  const bubbles = Array.from({ length: 16 }, () => ({ x: Math.random(), y: Math.random(), s: Math.random() * .6 + .4 }));
  let drops = [], lastV = acid.valueAsNumber, curFill = state.fill, curCol = [105, 170, 246], wave = 0;
  acid.addEventListener('input', () => { const n = Math.abs(acid.valueAsNumber - lastV) * 4; lastV = acid.valueAsNumber;
    for (let i = 0; i < Math.max(1, n); i++) drops.push({ y: -i * 14, v: 2 + Math.random() }); });
  function fluidFor(p) { // original palette: basic blue, acidic amber, neutral green
    if (Math.abs(p - 7) < .01) return [126, 228, 175];
    return p > 7 ? [105, 170, 246] : [244, 197, 117];
  }
  function drawFlask(t) {
    const dpr = Math.min(2, devicePixelRatio || 1), W = fc.clientWidth, H = fc.clientHeight;
    if (fc.width !== W * dpr) { fc.width = W * dpr; fc.height = H * dpr; }
    fctx.setTransform(dpr, 0, 0, dpr, 0, 0); fctx.clearRect(0, 0, W, H);
    const tgt = fluidFor(state.ph); curCol = curCol.map((c, i) => c + (tgt[i] - c) * .08);
    curFill += (state.fill - curFill) * .08; wave += .05;
    // erlenmeyer flask geometry
    const cx = 64, base = H - 34, fw = 84, neckW = 22, top = 16, neckH = 30;
    const path = () => { fctx.beginPath(); fctx.moveTo(cx - neckW / 2, top); fctx.lineTo(cx - neckW / 2, top + neckH);
      fctx.lineTo(cx - fw / 2, base - 6); fctx.quadraticCurveTo(cx - fw / 2, base, cx - fw / 2 + 8, base);
      fctx.lineTo(cx + fw / 2 - 8, base); fctx.quadraticCurveTo(cx + fw / 2, base, cx + fw / 2, base - 6);
      fctx.lineTo(cx + neckW / 2, top + neckH); fctx.lineTo(cx + neckW / 2, top); };
    // liquid
    fctx.save(); path(); fctx.clip();
    const level = base - (base - top - neckH) * Math.min(.95, curFill) ;
    const col = `rgb(${curCol.map(Math.round)})`;
    const g = fctx.createLinearGradient(0, level, 0, base); g.addColorStop(0, col); g.addColorStop(1, '#16304f');
    fctx.fillStyle = g; fctx.beginPath(); fctx.moveTo(0, base + 2);
    for (let x = 0; x <= 140; x += 4) fctx.lineTo(x, level + Math.sin(x / 9 + wave) * 2.2 + Math.sin(x / 5 - wave * 1.6) * 1);
    fctx.lineTo(140, base + 2); fctx.fill();
    fctx.fillStyle = 'rgba(255,255,255,.7)';
    for (const b of bubbles) { b.y -= .006 * b.s; if (b.y < 0) { b.y = 1; b.x = Math.random(); }
      const by = level + (base - level) * b.y; if (by > level + 3) { fctx.globalAlpha = .25 + b.y * .4; fctx.beginPath(); fctx.arc(cx - fw / 2 + 10 + b.x * (fw - 20), by, 1.6 * b.s, 0, 7); fctx.fill(); } }
    fctx.globalAlpha = 1; fctx.restore();
    // glass
    path(); fctx.strokeStyle = 'rgba(200,220,255,.75)'; fctx.lineWidth = 1.6; fctx.stroke();
    fctx.strokeStyle = 'rgba(255,255,255,.25)'; fctx.beginPath(); fctx.moveTo(cx - fw / 2 + 10, base - 12); fctx.lineTo(cx - neckW / 2 - 2, top + neckH + 10); fctx.stroke();
    fctx.fillStyle = 'rgba(200,220,255,.8)'; fctx.fillRect(cx - neckW / 2 - 3, top - 2, neckW + 6, 3);
    // drops from burette tip
    fctx.fillStyle = 'rgba(255,170,190,.9)';
    drops = drops.filter(d => d.y < level);
    for (const d of drops) { d.v += .35; d.y += d.v; if (d.y > 0) { fctx.beginPath(); fctx.ellipse(cx, d.y, 2.2, 3.4, 0, 0, 7); fctx.fill(); } }
    requestAnimationFrame(drawFlask);
  }

  /* ---------- live forward/reverse particle canvas ---------- */
  const qc = $('flow-canvas'), qctx = qc.getContext('2d');
  const parts = [];
  for (let i = 0; i < 26; i++) parts.push({ x: Math.random(), y: Math.random(), side: i % 2, ph: Math.random() * 7 });
  let fAcc = 0, rAcc = 0;
  function drawFlow() {
    const dpr = Math.min(2, devicePixelRatio || 1), W = qc.clientWidth, H = qc.clientHeight;
    if (qc.width !== W * dpr) { qc.width = W * dpr; qc.height = H * dpr; }
    qctx.setTransform(dpr, 0, 0, dpr, 0, 0); qctx.clearRect(0, 0, W, H);
    const box = { x: 14, y: 14, w: Math.min(W * .58, 260), h: H - 52 };
    const mid = box.x + box.w / 2;
    qctx.strokeStyle = 'rgba(134,188,255,.25)'; qctx.setLineDash([3, 5]);
    qctx.beginPath(); qctx.moveTo(mid, box.y); qctx.lineTo(mid, box.y + box.h); qctx.stroke(); qctx.setLineDash([]);
    qctx.font = '700 10px JetBrains Mono, monospace'; qctx.fillStyle = 'rgba(255,107,125,.8)'; qctx.fillText('A', box.x + 4, box.y + 10);
    qctx.fillStyle = 'rgba(134,188,255,.8)'; qctx.fillText('B', box.x + box.w - 10, box.y + 10);
    // transfer events: forward rate u per tick vs reverse 5
    fAcc += state.u * .006; rAcc += 5 * .006;
    const flip = (from) => { const c = parts.filter(p => p.side === from && !p.mv); if (c.length) { const p = c[Math.random() * c.length | 0]; p.mv = 1; p.t = 0; } };
    while (fAcc >= 1) { fAcc--; flip(0); } while (rAcc >= 1) { rAcc--; flip(1); }
    for (const p of parts) {
      p.ph += .03;
      const half = box.w / 2 - 12;
      let x0 = box.x + 8 + p.x * half + (p.side ? box.w / 2 : 0);
      if (p.mv) { p.t += .03; const target = box.x + 8 + p.x * half + (p.side ? 0 : box.w / 2);
        x0 = x0 + (target - x0) * (1 - Math.pow(1 - p.t, 3)); if (p.t >= 1) { p.side = 1 - p.side; p.mv = 0; } }
      const y = box.y + 14 + p.y * (box.h - 22) + Math.sin(p.ph) * 3;
      const c = p.side ? '134,188,255' : '255,107,125';
      qctx.fillStyle = `rgba(${c},.95)`; qctx.shadowColor = `rgba(${c},.9)`; qctx.shadowBlur = p.mv ? 12 : 5;
      qctx.beginPath(); qctx.arc(x0, y, p.mv ? 3.6 : 3, 0, 7); qctx.fill();
    }
    qctx.shadowBlur = 0;
    // arrows, speed = rate
    const ay = box.y + box.h + 2;
    const tt = performance.now() / 1000;
    drawArrow(box.x, ay - 50 + box.h * 0 - 0, box.w, '255,107,125', (tt * state.u * .25) % 1, 1);
    requestAnimationFrame(drawFlow);
  }
  function drawArrow() { /* rate shown by particle flow; kept minimal */ }

  FX.field($('bg-field'));
  FX.glow(document.querySelector('.cursor-glow'));
  FX.tilt([...document.querySelectorAll('.hx-tilt')], 5);
  FX.magnetic([...document.querySelectorAll('.hx-magnetic')], .18);
  FX.transitions('a[data-wipe]', 'lab-logo-cutout.png');

  // draggable logo with spring back
  const stage = $('logo-stage');
  if (!FX.RM) {
    let sx, sy, drag = false;
    stage.addEventListener('pointerdown', e => { drag = true; sx = e.clientX; sy = e.clientY; stage.setPointerCapture(e.pointerId); stage.style.animation = 'none'; stage.style.transition = 'none'; });
    stage.addEventListener('pointermove', e => { if (!drag) return; const dx = e.clientX - sx, dy = e.clientY - sy;
      stage.style.transform = `translate(${dx * .5}px,${dy * .5}px) rotate(${dx * .08}deg)`; });
    stage.addEventListener('pointerup', () => { drag = false; stage.style.transition = 'transform .8s cubic-bezier(.34,1.8,.64,1)'; stage.style.transform = '';
      setTimeout(() => { stage.style.animation = ''; }, 800); FX.tone(440, .06, 'triangle'); });
  }

  setLang();
  requestAnimationFrame(drawFlask); requestAnimationFrame(drawFlow);
})();
