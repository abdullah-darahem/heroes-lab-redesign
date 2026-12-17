/* Heroes Lab v3 — Le Chatelier Reactor (makeExperiment / expectedDirection / reason from the original model.js) */
(() => {
'use strict';
let E, raf = 0, last = 0, R;
const counts = r => termsOf(r).map((_, i) => [13, 11, 17, 10][i]);
function fresh(r = Reactions[0]) { return { r, factor: 'concentration', index: 0, change: 1, strength: 3, prediction: null, model: null, started: null, counts: counts(r), volume: 1, heat: 0, reported: false, parts: [] }; }
const pal = i => moleculePalette[i % moleculePalette.length];

Views.reactor = {
  mount(root) {
    R = root; E = fresh();
    root.innerHTML = `
    <div class="game-head"><a class="btn ghost sm" href="#/equilibrium">${icon('back')} ${tr('الألعاب', 'Games')}</a>
      <div><span class="eyebrow">LE CHATELIER</span><h1 class="h2">${tr('مفاعل Le Chatelier', 'Le Chatelier Reactor')}</h1></div>
      <a class="btn gold sm" href="#/equilibrium/exam">${icon('trophy')} ${tr('تحدّي الامتحان', 'Exam Challenge')}</a></div>
    <p class="lede g-story">${tr('اختار معادلة، غيّر عامل واحد، وتوقّع اتجاه التفاعل قبل ما تشغّل التجربة.', 'Choose an equation, change one condition, and predict the shift before running the experiment.')}</p>
    <div class="arena">
      <section class="stage card stamp reactor-stage">
        <div class="stage-head"><span class="status balanced" id="lab-status" role="status"></span>
          <button class="btn ghost sm" id="lab-reset">${icon('reset')} ${tr('إعادة الاتزان', 'Reset equilibrium')}</button></div>
        <div id="lab-eq"></div>
        <div class="vessel" id="vessel"><canvas id="rx-cv"></canvas><div class="piston" id="piston"></div><div class="flame" id="flame"></div></div>
        <div class="bars" id="bars"></div>
      </section>
      <aside class="stack">
        <section class="card stamp ctl">
          <label class="field"><span>${tr('المعادلة', 'Reaction')}</span><select class="select" id="rx-pick">${Reactions.map(r => `<option value="${r.id}">${reactionTitle(r)}</option>`).join('')}</select></label>
          <div class="field"><span>${tr('العامل', 'Factor')}</span><div class="seg block" id="factor-tabs"></div></div>
          <div id="factor-ctl" class="fctl"></div>
          <div class="slider"><div class="slider-top"><label for="strength">${tr('قوة التغيير في النموذج', 'Size of change in the model')}</label><output id="str-out"></output></div>
            <input class="rng" id="strength" type="range" min="1" max="5" value="3" dir="ltr"></div>
          <div class="field"><span>${tr('توقّع الاتجاه', 'Predict the shift')}</span>
            <div class="pick" id="pick">${Object.keys(chooseDirection).map(d => `<button class="dir" data-pick="${d}" aria-pressed="false"><span class="dir-ar">${d === 'forward' ? '→' : '←'}</span><b dir="ltr">${chooseDirection[d]}</b><small>${directionLabel(d)}</small></button>`).join('')}</div></div>
          <button class="btn lg block" id="apply">${icon('play')} ${tr('نفّذ التغيير', 'Apply change')}</button>
          <p class="muted sm">${tr('كل تجربة بتبدأ من نفس اتزان البداية. ألوان الجسيمات بتميّز المواد في النموذج.', 'Each trial starts at the same equilibrium. Particle colors distinguish the gases in the model.')}</p>
          <div id="fb" class="feedback" role="status" hidden></div>
        </section>
      </aside>
    </div>`;
    const $ = s => root.querySelector(s);
    $('#rx-pick').onchange = () => { E = fresh(Reactions.find(r => r.id === $('#rx-pick').value)); controls(); resetParts(); paint(); HL.sfx.tap(); };
    $('#strength').oninput = () => { E.strength = +$('#strength').value; HL.fill($('#strength')); $('#str-out').textContent = E.strength + ' / 5'; soft(); };
    $('#pick').onclick = e => { const b = e.target.closest('[data-pick]'); if (!b) return; if (E.model) soft(); E.prediction = b.dataset.pick;
      $('#pick').querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', String(x === b))); HL.sfx.tap(); gsap.fromTo(b, { scale: .92 }, { scale: 1, duration: .5, ease: 'elastic.out(1,.5)' }); };
    $('#apply').onclick = launch; $('#lab-reset').onclick = () => { soft(); };
    controls(); resetParts(); paint();
    if (!HL.RM) gsap.from('.stage, .stack > *', { y: 40, opacity: 0, duration: .8, ease: 'expo.out', stagger: .08 });
    last = performance.now(); raf = requestAnimationFrame(loop);
  },
  unmount() { cancelAnimationFrame(raf); },
};
function controls() {
  const $ = s => R.querySelector(s);
  $('#factor-tabs').innerHTML = allowed(E.r).map(f => `<button data-v="${f}" aria-pressed="${E.factor === f}">${icon({ concentration: 'drop', pressure: 'pressure', temperature: 'temp' }[f])} ${factorLabel(f)}</button>`).join('');
  if (!R._seg) { R._seg = HL.seg($('#factor-tabs'), v => { E.factor = v; E.index = 0; soft(); controls(); }); } else { $('#factor-tabs').prepend(Object.assign(document.createElement('span'), { className: 'thumb' })); R._seg = HL.seg($('#factor-tabs'), v => { E.factor = v; E.index = 0; soft(); controls(); }); }
  const inc = { concentration: tr('زيادة التركيز', 'Increase concentration'), pressure: tr('تقليل حجم الوعاء', 'Decrease volume'), temperature: tr('رفع درجة الحرارة', 'Raise temperature') }[E.factor];
  const dec = { concentration: tr('تقليل التركيز', 'Decrease concentration'), pressure: tr('زيادة حجم الوعاء', 'Increase volume'), temperature: tr('خفض درجة الحرارة', 'Lower temperature') }[E.factor];
  $('#factor-ctl').innerHTML = (E.factor === 'concentration' ? `<div class="field"><span>${tr('المادة اللي هيتغيّر تركيزها', 'Gas whose concentration changes')}</span>
    <div class="species-pick" dir="ltr">${termsOf(E.r).map((x, i) => `<button data-sp="${i}" class="${i === E.index ? 'on' : ''}" style="--p:${pal(i)}">${x.symbol}</button>`).join('')}</div></div>` : '') +
    `<div class="field"><span>${tr('التغيير', 'Change')}</span><div class="seg block c" id="chg"><button data-v="1" aria-pressed="${E.change > 0}">${icon('plus')} ${inc}</button><button data-v="-1" aria-pressed="${E.change < 0}">${icon('minus')} ${dec}</button></div></div>`;
  HL.seg($('#chg'), v => { E.change = +v; soft(); });
  R.querySelectorAll('[data-sp]').forEach(b => b.onclick = () => { E.index = +b.dataset.sp; R.querySelectorAll('[data-sp]').forEach(x => x.classList.toggle('on', x === b)); soft(); paintEq(); HL.sfx.tap(); });
  $('#strength').value = E.strength; HL.fill($('#strength')); $('#str-out').textContent = E.strength + ' / 5';
  paintEq();
}
function paintEq() { R.querySelector('#lab-eq').innerHTML = equation(E.r, E.factor === 'concentration' ? E.index : undefined); }
function soft() {
  E.model = null; E.started = null; E.reported = false; E.volume = 1; E.heat = 0; E.counts = counts(E.r);
  R.querySelector('#fb').hidden = true; R.querySelector('#apply').disabled = false;
  R.querySelectorAll('#pick button').forEach(b => b.classList.remove('correct', 'incorrect'));
  gsap.to('#piston', { top: '0%', duration: .5, ease: 'back.out(2)' }); gsap.to('#flame', { opacity: 0, duration: .3 });
  syncParts(); paint();
}
function resetParts() { E.parts = []; syncParts(); }
function syncParts() {               // particles mirror counts (×1)
  const want = E.counts.map(n => Math.max(0, Math.round(n)));
  want.forEach((n, sp) => { let have = E.parts.filter(p => p.sp === sp && !p.dead); while (have.length < n) { const p = { sp, x: Math.random(), y: Math.random(), vx: (Math.random() - .5) * .3, vy: (Math.random() - .5) * .3, s: 0 }; E.parts.push(p); have.push(p); }
    while (have.length > n) { const p = have.pop(); p.dead = true; } });
}
function launch() {
  if (!E.prediction) { HL.sfx.bad(); const p = R.querySelector('#pick'); p.classList.add('shake'); setTimeout(() => p.classList.remove('shake'), 450); return HL.toast(tr('اختار توقّعك الأول', 'Pick your prediction first')); }
  E.model = makeExperiment(E.r, E.factor, E.change, E.index, E.strength); E.started = performance.now(); E.reported = false;
  E.counts = [...E.model.adjusted]; syncParts();
  R.querySelector('#apply').disabled = true; HL.sfx.swish();
  if (E.factor === 'pressure') gsap.to('#piston', { top: (1 - E.model.volume) * 100 * 2.2 + '%', duration: .9, ease: 'expo.out' });
  if (E.factor === 'temperature') gsap.to('#flame', { opacity: 1, '--hot': E.change > 0 ? 1 : 0, duration: .5 });
  R.querySelector('#flame').classList.toggle('cold', E.change < 0);
  gsap.fromTo('#vessel', { x: 0 }, { keyframes: { x: [0, -4, 4, -2, 0] }, duration: .35 });
}
function report() {
  E.reported = true; const right = expectedDirection(E.r, E.factor, E.change, E.index), ok = E.prediction === right;
  R.querySelectorAll('#pick button').forEach(b => { if (b.dataset.pick === right) b.classList.add('correct'); else if (b.dataset.pick === E.prediction) b.classList.add('incorrect'); });
  const fb = R.querySelector('#fb'); fb.className = 'feedback ' + (ok ? 'good' : 'bad'); fb.hidden = false;
  fb.innerHTML = `<strong>${ok ? tr('توقّعك صح!', 'Your prediction was right!') : tr('الاتجاه الصحيح', 'Correct direction')} · <bdi dir="ltr">${chooseDirection[right]}</bdi></strong> ${reason({ r: E.r, factor: E.factor, change: E.change, index: E.index })}`;
  if (!HL.RM) gsap.from(fb, { y: 20, opacity: 0, scale: .95, duration: .6, ease: 'back.out(2)' });
  R.querySelector('#apply').disabled = false;
  if (ok) { HL.sfx.win(); HL.burstFrom(R.querySelector('#vessel'), { count: 60 }); HL.addXP(5, null, fb); HL.award('rx-' + E.r.id, 10, tr('المفاعل · توقّع صح', 'Reactor · correct prediction'), fb); }
  else { HL.sfx.bad(); HL.haptic('heavy'); }
}
function paint() {
  const st = R.querySelector('#lab-status'), running = E.model && !E.reported;
  st.className = 'status ' + (running ? 'warn' : 'balanced');
  st.textContent = running ? tr('النظام بيرجع للاتزان…', 'Shifting back to equilibrium…') : E.model ? tr('اتزان جديد', 'New equilibrium') : tr('اتزان البداية', 'Starting equilibrium');
  const max = 30;
  R.querySelector('#bars').innerHTML = termsOf(E.r).map((s, i) => `<div class="bar"><b dir="ltr">${s.symbol}</b><div class="bt"><i style="width:${Math.min(100, E.counts[i] / max * 100)}%;background:${pal(i)}"></i></div><span class="num">${E.counts[i].toFixed(1)}</span></div>`).join('');
}
function loop(now) {
  const dt = Math.min(.05, (now - last) / 1000); last = now;
  if (E.model && !E.reported) {
    const k = Math.min(1, (now - E.started) / 2600), e = 1 - Math.pow(1 - k, 3);
    E.counts = E.model.adjusted.map((a, i) => a + (E.model.final[i] - a) * e); syncParts(); paint();
    if (k >= 1) report();
  }
  draw(dt); raf = requestAnimationFrame(loop);
}
function draw(dt) {
  const cv = R.querySelector('#rx-cv'); if (!cv) return; const d = Math.min(2, devicePixelRatio || 1), W = cv.clientWidth, H = cv.clientHeight;
  if (cv.width !== W * d) { cv.width = W * d; cv.height = H * d; } const x = cv.getContext('2d'); x.setTransform(d, 0, 0, d, 0, 0); x.clearRect(0, 0, W, H);
  const top = E.factor === 'pressure' && E.model ? (1 - E.model.volume) * 2.2 * H : 0, ink = getComputedStyle(document.body).getPropertyValue('--ink');
  const speed = 1 + (E.factor === 'temperature' && E.model ? E.change * .8 : 0);
  E.parts = E.parts.filter(p => !(p.dead && p.s <= 0));
  for (const p of E.parts) {
    p.s += (p.dead ? -1 : 1) * dt * 4; p.s = Math.max(0, Math.min(1, p.s));
    p.x += p.vx * dt * speed; p.y += p.vy * dt * speed;
    if (p.x < 0 || p.x > 1) p.vx *= -1; const minY = top / H; if (p.y < minY) { p.y = minY; p.vy = Math.abs(p.vy); } if (p.y > 1) p.vy *= -1;
    p.x = Math.max(0, Math.min(1, p.x)); p.y = Math.max(minY, Math.min(1, p.y));
    const px = 12 + p.x * (W - 24), py = 12 + p.y * (H - 24), r = 7 * p.s;
    x.fillStyle = pal(p.sp); x.beginPath(); x.arc(px, py, r, 0, 7); x.fill(); x.lineWidth = 1.6; x.strokeStyle = ink; x.stroke();
  }
}
})();
