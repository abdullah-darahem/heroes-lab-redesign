/* Heroes Lab v3 — Home: the two missions, live */
(() => {
'use strict';
let raf = 0, cleanup = [];
Views.home = {
  mount(root) {
    const winsEq = Object.keys(saved.wins).length, trials = saved.trials.length;
    root.innerHTML = `
    <section class="home-hero">
      <div class="hh-copy">
        <span class="eyebrow">${tr('معمل البطل · للأبطال فقط', 'Heroes Lab · For heroes only')}</span>
        <h1 class="h-display" id="home-h">${tr('اختار <em>تجربتك</em>', 'Choose your <em>experiment</em>')}</h1>
        <p class="lede">${tr('تجربتين، كل واحدة فيها رحلة كاملة. ظبّط، شوف، وافهم الكيميا وهي بتحصل قدامك.', 'Two experiments, each a complete journey. Adjust, watch and understand chemistry as it happens.')}</p>
        <p class="credit" dir="ltr">powered by <b>Dr Nasser Elbatal</b></p>
      </div>
      <div class="hh-art" aria-hidden="true">
        <div class="hh-ring"></div>
        <img class="hh-logo" src="assets/lab-logo.png" alt="" data-sticker data-r="-4">
        <div class="stk t-an hh-s1" data-sticker data-r="7">pH 7<small>NEUTRAL</small></div>
        <div class="stk t-eq hh-s2" data-sticker data-r="-8">⇌<small>FORWARD = REVERSE</small></div>
        <div class="stk t-gold hh-s3" data-sticker data-r="4" style="color:#2d2100">${saved.xp}<small>XP</small></div>
      </div>
    </section>

    <div class="missions">
      ${mission('an')}
      ${mission('eq')}
    </div>

    <section class="home-strip" data-rise>
      <a class="hs-item" href="#/titration"><b class="num">${trials}</b><span>${tr('محاولة معايرة محفوظة', 'saved titration trials')}</span></a>
      <a class="hs-item" href="#/equilibrium"><b class="num">${winsEq}<small>/9</small></b><span>${tr('تحدّيات اتزان مكتملة', 'equilibrium challenges complete')}</span></a>
      <a class="hs-item" href="#/equilibrium/exam"><b class="num">${Object.keys(saved.correct).length}<small>/50</small></b><span>${tr('سؤال اتجاه صح', 'shift questions correct')}</span></a>
      <a class="hs-item go" href="#/journey">${tr('افتح رحلتك', 'Open your journey')} ${icon('arrow', 'arr')}</a>
    </section>`;

    // ----- analysis mission: same logic as the original launch page -----
    const acid = root.querySelector('#acid'), fwd = root.querySelector('#forward');
    let wasN = false, wasE = false, first = true;
    const sim = { ph: 11.4, fill: .54, col: [105, 170, 246], u: 2 };
    function update() {
      const v = acid.valueAsNumber, p = Chem.pH(v, .1), neutral = Math.abs(p - 7) < .01;
      HL.count(root.querySelector('#ph-number'), p, 2);
      root.querySelector('#acid-amount').textContent = v + ' mL';
      root.querySelector('#analysis-status').textContent = neutral ? tr('وصلت للتعادل.', 'You reached neutral pH.') :
        p > 7 ? tr('المحلول قاعدي، زوّد الحمض.', 'The solution is basic. Add more acid.') : tr('المحلول حمضي، قلّل الحمض.', 'The solution is acidic. Reduce the acid.');
      const m1 = acid.closest('.mission'); m1.dataset.state = neutral ? 'complete' : p > 7 ? 'basic' : 'acidic';
      sim.ph = p; sim.fill = .42 + (v - 22) * .06; HL.fill(acid);
      gsap.to(root.querySelector('#ph-thumb'), { left: (p / 14 * 100) + '%', duration: .6, ease: 'elastic.out(1,.6)' });

      const u = fwd.valueAsNumber, eq = u === 5;
      root.querySelector('#forward-rate').textContent = u;
      root.querySelector('#equilibrium-status').textContent = eq ? tr('المعدّلان متساويان والاتجاهان مستمرّان.', 'Both directions continue at the same rate.') :
        u < 5 ? tr('المعدّل الطردي أبطأ من العكسي.', 'The forward rate is below the reverse rate.') : tr('المعدّل الطردي أسرع من العكسي.', 'The forward rate exceeds the reverse rate.');
      const m2 = fwd.closest('.mission'); m2.dataset.state = eq ? 'complete' : 'changing';
      sim.u = u; HL.fill(fwd);
      gsap.to(root.querySelector('#beam'), { rotation: (5 - u) * 3.4, duration: .9, ease: 'elastic.out(1,.45)' });
      if (!first) {
        if (neutral && !wasN) win(m1, tr('تعادل تام · pH 7.00', 'Perfect neutralisation · pH 7.00'), 'home-neutral');
        if (eq && !wasE) win(m2, tr('اتزان ديناميكي!', 'Dynamic equilibrium!'), 'home-eq');
      }
      wasN = neutral; wasE = eq; first = false;
    }
    function win(card, msg, id) {
      HL.burstFrom(card.querySelector('.preview'), { count: 70 }); HL.sfx.win(); HL.haptic('heavy');
      gsap.fromTo(card.querySelector('.readout b, .readout output'), { scale: 1 }, { keyframes: { scale: [1, 1.35, 1] }, duration: .6, ease: 'power2.out' });
      if (!HL.award(id, 10, msg, card.querySelector('.preview'))) HL.toast(msg);
    }
    acid.addEventListener('input', () => { update(); HL.sfx.tick(); drip(Math.abs(acid.valueAsNumber - lastV) * 4); lastV = acid.valueAsNumber; });
    fwd.addEventListener('input', () => { update(); HL.sfx.tick(); });
    let lastV = acid.valueAsNumber;

    // ----- live canvases -----
    const fc = root.querySelector('#flask-canvas'), qc = root.querySelector('#flow-canvas');
    const fctx = fc.getContext('2d'), qctx = qc.getContext('2d');
    let drops = [], wave = 0, curFill = sim.fill, bubbles = Array.from({ length: 18 }, () => ({ x: Math.random(), y: Math.random(), s: Math.random() * .6 + .4 }));
    function drip(n) { for (let i = 0; i < Math.max(1, n); i++) drops.push({ y: -i * 16, v: 2 + Math.random() }); HL.sfx.drop(); }
    const parts = Array.from({ length: 30 }, (_, i) => ({ x: Math.random(), y: Math.random(), side: i % 2, ph: Math.random() * 7, mv: 0, t: 0 }));
    let fAcc = 0, rAcc = 0;
    const css = () => getComputedStyle(document.body);
    function size(c) { const d = Math.min(2, devicePixelRatio || 1), W = c.clientWidth, H = c.clientHeight; if (c.width !== W * d) { c.width = W * d; c.height = H * d; } c.getContext('2d').setTransform(d, 0, 0, d, 0, 0); return [W, H]; }
    function frame() {
      const s = css(), ink = s.getPropertyValue('--ink').trim(), an = s.getPropertyValue('--an').trim(), eqc = s.getPropertyValue('--eq').trim();
      // flask
      let [W, H] = size(fc); fctx.clearRect(0, 0, W, H);
      const tgt = Math.abs(sim.ph - 7) < .01 ? [110, 220, 160] : sim.ph > 7 ? [105, 170, 246] : [244, 197, 117];
      sim.col = sim.col.map((c, i) => c + (tgt[i] - c) * .08); curFill += (sim.fill - curFill) * .08; wave += .05;
      const cx = Math.min(80, W * .22), base = H - 18, fw = 96, nw = 24, top = 24, nh = 34;
      const path = () => { fctx.beginPath(); fctx.moveTo(cx - nw / 2, top); fctx.lineTo(cx - nw / 2, top + nh); fctx.lineTo(cx - fw / 2, base - 8);
        fctx.quadraticCurveTo(cx - fw / 2, base, cx - fw / 2 + 9, base); fctx.lineTo(cx + fw / 2 - 9, base); fctx.quadraticCurveTo(cx + fw / 2, base, cx + fw / 2, base - 8);
        fctx.lineTo(cx + nw / 2, top + nh); fctx.lineTo(cx + nw / 2, top); };
      fctx.save(); path(); fctx.clip();
      const level = base - (base - top - nh) * Math.min(.95, curFill);
      fctx.fillStyle = `rgb(${sim.col.map(Math.round)})`; fctx.beginPath(); fctx.moveTo(0, base + 4);
      for (let x = 0; x <= cx * 2 + 20; x += 4) fctx.lineTo(x, level + Math.sin(x / 9 + wave) * 2.4 + Math.sin(x / 5 - wave * 1.7) * 1.1);
      fctx.lineTo(cx * 2 + 20, base + 4); fctx.fill();
      fctx.fillStyle = 'rgba(255,255,255,.75)';
      for (const b of bubbles) { b.y -= .006 * b.s; if (b.y < 0) { b.y = 1; b.x = Math.random(); }
        const by = level + (base - level) * b.y; if (by > level + 4) { fctx.globalAlpha = .3 + b.y * .4; fctx.beginPath(); fctx.arc(cx - fw / 2 + 12 + b.x * (fw - 24), by, 1.8 * b.s, 0, 7); fctx.fill(); } }
      fctx.globalAlpha = 1; fctx.restore();
      path(); fctx.lineWidth = 2.4; fctx.strokeStyle = ink; fctx.stroke();
      fctx.fillStyle = ink; fctx.fillRect(cx - nw / 2 - 4, top - 3, nw + 8, 4);
      fctx.strokeStyle = 'rgba(255,255,255,.6)'; fctx.lineWidth = 2; fctx.beginPath(); fctx.moveTo(cx - fw / 2 + 12, base - 14); fctx.lineTo(cx - nw / 2 - 3, top + nh + 12); fctx.stroke();
      fctx.fillStyle = an; drops = drops.filter(d => d.y < level);
      for (const d of drops) { d.v += .38; d.y += d.v; if (d.y > 0) { fctx.beginPath(); fctx.ellipse(cx, d.y, 2.6, 3.8, 0, 0, 7); fctx.fill(); } }
      // flow
      [W, H] = size(qc); qctx.clearRect(0, 0, W, H);
      const bx = 16, by = 16, bw = Math.min(W * .56, 280), bh = H - 34, mid = bx + bw / 2;
      qctx.strokeStyle = ink; qctx.globalAlpha = .18; qctx.setLineDash([4, 6]); qctx.beginPath(); qctx.moveTo(mid, by); qctx.lineTo(mid, by + bh); qctx.stroke(); qctx.setLineDash([]); qctx.globalAlpha = 1;
      qctx.font = '800 12px Bricolage Grotesque, sans-serif'; qctx.fillStyle = an; qctx.fillText('A', bx + 4, by + 10); qctx.fillStyle = eqc; qctx.fillText('B', bx + bw - 12, by + 10);
      fAcc += sim.u * .006; rAcc += 5 * .006;
      const flip = from => { const c = parts.filter(p => p.side === from && !p.mv); if (c.length) { const p = c[Math.random() * c.length | 0]; p.mv = 1; p.t = 0; } };
      while (fAcc >= 1) { fAcc--; flip(0); } while (rAcc >= 1) { rAcc--; flip(1); }
      for (const p of parts) {
        p.ph += .03; const half = bw / 2 - 14;
        let x = bx + 8 + p.x * half + (p.side ? bw / 2 : 0);
        if (p.mv) { p.t += .028; const tx = bx + 8 + p.x * half + (p.side ? 0 : bw / 2); const e = 1 - Math.pow(1 - Math.min(1, p.t), 3); x += (tx - x) * e; if (p.t >= 1) { p.side = 1 - p.side; p.mv = 0; } }
        const y = by + 18 + p.y * (bh - 26) + Math.sin(p.ph) * 3;
        qctx.fillStyle = p.side ? eqc : an; qctx.beginPath(); qctx.arc(x, y, p.mv ? 5 : 4.2, 0, 7); qctx.fill();
        qctx.lineWidth = 1.5; qctx.strokeStyle = ink; qctx.stroke();
      }
      raf = requestAnimationFrame(frame);
    }

    update();
    raf = requestAnimationFrame(frame);
    // motion
    HL.splitIn(root.querySelector('#home-h'), .1);
    if (!HL.RM) {
      gsap.from('.hh-art > *', { scale: 0, rotation: -40, duration: 1.1, ease: 'elastic.out(1,.55)', stagger: .09, delay: .2 });
      gsap.from('.mission', { y: 60, opacity: 0, rotation: (i) => i ? 2 : -2, duration: 1, ease: 'expo.out', stagger: .12, delay: .3 });
      gsap.to('.hh-ring', { rotation: 360, duration: 40, repeat: -1, ease: 'none' });
      gsap.to('.hh-logo', { y: -10, duration: 2.6, yoyo: true, repeat: -1, ease: 'sine.inOut' });
    }
    HL.stickers(root); HL.magnetic(root); HL.tilt(root, '.mission', 5); HL.rise(root);
  },
  unmount() { cancelAnimationFrame(raf); },
};

function mission(k) {
  if (k === 'an') return `
  <section class="mission t-an" data-state="basic" aria-labelledby="mh-an">
    <div class="m-spot" aria-hidden="true"></div>
    <header class="m-head"><span class="m-num">01</span><h2 id="mh-an">${tr('التحليل الكيميائي', 'Chemical Analysis')}</h2></header>
    <p class="m-sub">${tr('ظبّط كمية الحمض لحد ما المحلول يوصل لـ pH 7.', 'Adjust the acid volume until the solution reaches pH 7.')}</p>
    <div class="preview">
      <canvas id="flask-canvas" class="sim" aria-hidden="true"></canvas>
      <div class="readout"><span>pH</span><output id="ph-number" dir="ltr" class="num">11.41</output></div>
      <div class="ph-scale" dir="ltr" aria-hidden="true"><i class="ph-target"></i><i class="ph-thumb" id="ph-thumb"></i><span>0</span><span>7</span><span>14</span></div>
    </div>
    <div class="slider">
      <div class="slider-top"><label for="acid">${tr('كمية الحمض', 'Acid volume')}</label><output id="acid-amount" for="acid">24 mL</output></div>
      <input class="rng" id="acid" type="range" min="22" max="28" step=".5" value="24" dir="ltr">
    </div>
    <p id="analysis-status" class="m-status" role="status"></p>
    <a class="btn lg block" href="#/titration" data-magnetic><span>${tr('ادخل تجربة المعايرة', 'Open Titration Lab')}</span>${icon('arrow', 'arr')}</a>
  </section>`;
  return `
  <section class="mission t-eq" data-state="changing" aria-labelledby="mh-eq">
    <div class="m-spot" aria-hidden="true"></div>
    <header class="m-head"><span class="m-num">02</span><h2 id="mh-eq">${tr('الاتزان الكيميائي', 'Chemical Equilibrium')}</h2></header>
    <p class="m-sub">${tr('ظبّط المعدّل الطردي لحد ما يساوي العكسي.', 'Adjust the forward rate until it equals the reverse rate.')}</p>
    <div class="preview">
      <canvas id="flow-canvas" class="sim" aria-hidden="true"></canvas>
      <div class="readout"><span>${tr('العكسي', 'Reverse')}</span><b class="num">5</b></div>
      <div class="balance" dir="ltr" aria-hidden="true"><div class="beam" id="beam"><i class="pan f"></i><i class="pan r"></i></div><div class="post"></div></div>
    </div>
    <div class="slider">
      <div class="slider-top"><label for="forward">${tr('المعدّل الطردي', 'Forward rate')}</label><output id="forward-rate" for="forward">2</output></div>
      <input class="rng" id="forward" type="range" min="1" max="9" step="1" value="2" dir="ltr">
    </div>
    <p id="equilibrium-status" class="m-status" role="status"></p>
    <a class="btn lg block" href="#/equilibrium" data-magnetic><span>${tr('ادخل ألعاب الاتزان', 'Open Equilibrium Games')}</span>${icon('arrow', 'arr')}</a>
  </section>`;
}
})();
