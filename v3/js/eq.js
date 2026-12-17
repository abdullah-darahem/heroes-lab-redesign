/* Heroes Lab v3 — Equilibrium: hub, arena (8 worlds) and Study Desk. Logic ported 1:1 from the original app.js / study.js */
(() => {
'use strict';
window.balanced = rates => rates[0] === rates[1] && rates[0] > 0;
const WORLD_ICON = { runner: 'run', stairs: 'stairs', water: 'drop', factory: 'box', bridge: 'bridge', vapor: 'flask', molecules: 'atom', study: 'book', battery: 'bolt' };
const hueOf = hex => { const m = hex.match(/\w\w/g).map(h => parseInt(h, 16) / 255), [r, g, b] = m, mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn;
  if (!d) return 0; let h = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; return Math.round(h * 60 + 360) % 360; };

/* ============================ HUB ============================ */
let hubRaf = 0;
Views.eqhub = {
  mount(root) {
    const done = Worlds.filter(w => saved.wins[w.id]).length;
    root.innerHTML = `
    <section class="eq-hero" data-screen-label="Equilibrium hero">
      <div class="eqh-copy">
        <span class="eyebrow">${tr('الاتزان الكيميائي', 'Chemical Equilibrium')} · 9 GAMES</span>
        <h1 class="h-display" id="eq-h">${tr('سرعة اللي رايح', 'Same rate forward')}<br><em>${tr('قد سرعة اللي راجع', 'and backward')}</em></h1>
        <p class="lede">${tr('اتحكّم في عمليّتين عكس بعض وحافظ على الاتزان. بعدها ادخل المفاعل وتوقّع اتجاه التفاعل.', 'Balance two opposing processes. Then enter the reactor and predict which way the equilibrium will shift.')}</p>
        <div class="row2">
          <a class="btn lg" href="#/equilibrium/world/runner" data-magnetic>${icon('play')} ${tr('العب التريدميل', 'Play Treadmill')}</a>
          <a class="btn ghost lg" href="#/equilibrium/reactor" data-magnetic>${icon('flask')} ${tr('ادخل المفاعل', 'Open Reactor')}</a>
        </div>
      </div>
      <div class="eqh-art" aria-hidden="true">
        <img src="assets/arena-cover.webp" alt="" class="eqh-img">
        <div class="eq-sticker" data-sticker data-r="-5"><img src="assets/lab-logo.png" alt=""><div><b>${tr('سرعة اللي رايح قد سرعة اللي راجع', 'Same rate forward and backward')}</b>
          <span><i class="f">${tr('معدّل التفاعل الطردي', 'Forward reaction rate')}</i><em>=</em><i class="r">${tr('معدّل التفاعل العكسي', 'Reverse reaction rate')}</i></span></div></div>
      </div>
    </section>

    <div class="sect-head"><h2 class="h2">${tr('ألعاب الاتزان', 'Equilibrium Games')}</h2>
      <div class="hub-prog"><small>${tr(`${done} من 9 تحدّيات مكتملة`, `${done} of 9 challenges complete`)}</small><div class="meter ok"><i style="width:${done / 9 * 100}%"></i></div></div></div>
    <div class="worlds">
      ${Worlds.map((w, i) => { const c = worldCopy(w); return `
      <a class="world ${saved.wins[w.id] ? 'won' : ''}" href="#/equilibrium/world/${w.id}" style="--h:${hueOf(w.theme)};--world:${w.theme}" data-rise>
        <div class="w-vis">${w.id === 'study' ? '<img src="assets/study-laptop.webp" alt="">' : `<canvas data-thumb="${w.id}"></canvas>`}<span class="w-n mono">${String(i + 1).padStart(2, '0')}</span>${saved.wins[w.id] ? `<span class="w-won">${icon('check')}</span>` : ''}</div>
        <div class="w-body"><b>${c.name}</b><span class="w-ic">${icon(WORLD_ICON[w.id])}</span></div>
      </a>`; }).join('')}
    </div>

    <section class="lc-band" data-rise>
      <div><span class="eyebrow">Le Chatelier</span><h3 class="h2">Le Chatelier</h3>
        <p class="lede">${tr('غيّر التركيز أو الضغط أو الحرارة في المفاعل. بعدها جرّب ٥٠ سؤال بالمعادلات.', 'Change concentration, pressure or temperature in the reactor. Then try 50 equation-based questions.')}</p></div>
      <div class="row2"><a class="btn ink lg" href="#/equilibrium/reactor">${icon('atom')} ${tr('المفاعل', 'Reactor')}</a><a class="btn gold lg" href="#/equilibrium/exam">${icon('trophy')} ${tr('تحدّي الامتحان', 'Exam Challenge')}</a></div>
    </section>`;
    // live thumbnails
    const cvs = [...root.querySelectorAll('[data-thumb]')];
    const st = {}; cvs.forEach(cv => { const w = Worlds.find(x => x.id === cv.dataset.thumb); st[w.id] = { world: w, rates: [5, 5], amount: w.id === 'molecules' ? 36 : 50, t: Math.random() * 5, travel: [0, 0], balanced: true, target: 50, mode: 'free', running: true }; });
    let hover = null; root.querySelectorAll('.world').forEach(a => { a.onpointerenter = () => hover = a.querySelector('canvas'); a.onpointerleave = () => hover = null; });
    let last = performance.now();
    const loop = now => { const dt = Math.min(.05, (now - last) / 1000); last = now;
      cvs.forEach(cv => { const s = st[cv.dataset.thumb]; const sp = cv === hover ? 1 : .25; s.t += dt * sp; s.travel = s.travel.map(v => v + dt * sp * 5); s.amount = (s.world.id === 'molecules' ? 36 : 50) + Math.sin(s.t * .8) * 6; Scene.draw(cv, s.world.id, s); });
      hubRaf = requestAnimationFrame(loop); };
    hubRaf = requestAnimationFrame(loop);
    HL.splitIn(root.querySelector('#eq-h'), .05);
    if (!HL.RM) {
      gsap.from('.eqh-img', { scale: 1.15, opacity: 0, duration: 1.4, ease: 'expo.out' });
      gsap.from('.eq-sticker', { y: 60, rotation: 20, scale: .6, opacity: 0, duration: 1.1, ease: 'elastic.out(1,.6)', delay: .4 });
      gsap.to('.eqh-img', { yPercent: 8, ease: 'none', scrollTrigger: { trigger: '.eq-hero', start: 'top top', end: 'bottom top', scrub: true } });
    }
    HL.stickers(root); HL.magnetic(root); HL.tilt(root, '.world', 8); HL.rise(root);
  },
  unmount() { cancelAnimationFrame(hubRaf); },
};

/* ============================ ARENA ============================ */
let A = null, raf = 0, last = 0, rootA, keyA;
function newArena(world) { const target = world.id === 'molecules' ? 36 : 50;
  return { world, target, amount: target, rates: [...world.start], t: 0, travel: [0, 0], running: true, speed: 1, mode: 'free', difficulty: 'normal', phase: 'ready', wave: 1, hold: 0, countdown: 0, readyUntil: 0, steadySince: null, pausedAt: null, samples: [], sampleTime: 0 }; }
function worldStatus(s) {
  const d = s.rates[0] - s.rates[1];
  if (!s.running) return [tr('متوقفة مؤقتًا', 'Paused'), 'still'];
  if (balanced(s.rates)) return [tr('اتزان ديناميكي', 'Dynamic equilibrium'), 'balanced'];
  if (s.rates[0] === 0 && s.rates[1] === 0) return [tr('سكون', 'Both processes stopped'), 'still'];
  if (s.amount <= 0 || s.amount >= 100) return [worldCopy(s.world).boundary[s.amount <= 0 ? 0 : 1], 'warn'];
  if (s.world.type === 'position') return [d > 0 ? tr('بيتحرّك للأمام', 'Moving forward') : tr('بيرجع للخلف', 'Moving backward'), ''];
  return [d > 0 ? tr('الكمية بتزيد', 'Amount rising') : tr('الكمية بتقل', 'Amount falling'), ''];
}
function reading(s) {
  if (!s.running) return tr('المحاكاة متوقفة مؤقتًا.', 'Simulation paused.');
  if (balanced(s.rates)) return tr('المعدّلان متساويان والعمليتان مستمرّتان. ثبات المؤشر يمثّل ثبات التركيز.', 'The rates are equal and both processes continue. A steady reading represents constant concentration.');
  if (s.rates[0] === 0 && s.rates[1] === 0) return tr('العمليتان متوقفتان. ثبات المؤشر هنا سببه السكون.', 'Both processes have stopped. The reading is steady because there is no activity.');
  return tr('المعدّلان مختلفان. في التفاعل الكيميائي، التركيزات بتتغيّر لحدّ ما المعدّلين يتساووا.', 'The rates differ. In a chemical reaction, concentrations change until the rates match.');
}
function rateCtl(i, c) {
  const lab = c.labels[i], an = i === 0 ? tr('يمثّل معدّل التفاعل الطردي', 'Represents the forward reaction rate') : tr('يمثّل معدّل التفاعل العكسي', 'Represents the reverse (backward) reaction rate');
  return `<div class="rate t-${i ? 'eq' : 'an'}">
    <div class="slider-top"><label for="rate-${i}">${lab}</label><output id="rate-out-${i}"></output></div>
    <small class="muted">${an}</small>
    <div class="slider-row"><button class="step" data-step="${i}" data-by="-.5" aria-label="${tr('قلّل', 'Decrease')}">−</button>
      <input class="rng" id="rate-${i}" type="range" min="0" max="10" step=".5" value="${A.rates[i]}" data-rate="${i}">
      <button class="step" data-step="${i}" data-by=".5" aria-label="${tr('زوّد', 'Increase')}">+</button></div>
  </div>`;
}
Views.arena = {
  mount(root, [id]) {
    const world = Worlds.find(w => w.id === id) || Worlds[0];
    if (world.id === 'study') return mountStudy(root);
    rootA = root; A = newArena(world); const c = worldCopy(world);
    root.style.setProperty('--h', hueOf(world.theme));
    root.innerHTML = `
    <div class="game-head">
      <a class="btn ghost sm" href="#/equilibrium">${icon('back')} ${tr('الألعاب الأخرى', 'Other games')}</a>
      <div><span class="eyebrow">${world.en}</span><h1 class="h2" id="g-h">${c.name}</h1></div>
      <div class="seg" id="g-mode"><button data-v="free" aria-pressed="true">${tr('لعب حر', 'Free Play')}</button><button data-v="challenge" aria-pressed="false">${icon('target')} ${tr('تحدّي الاتزان', 'Challenge')}</button></div>
    </div>
    <p class="lede g-story">${c.story}</p>
    <div class="arena">
      <section class="stage card stamp">
        <div class="stage-head"><span class="status" id="w-status" role="status"></span>
          <div class="row2"><button class="tbtn" id="w-pause" aria-label="${tr('وقّف', 'Pause')}">${icon('pause')}</button><button class="tbtn" id="w-reset" aria-label="${tr('إعادة', 'Reset')}">${icon('reset')}</button></div></div>
        <canvas id="scene" class="scene"></canvas>
        <div class="pos-track" id="pos-track" dir="ltr"><i class="tz" style="left:${A.target - 7}%;width:14%"></i><i class="mk" id="pos-mk"></i><span>${c.boundary[0]}</span><span>${c.boundary[1]}</span></div>
        <div class="hud">
          <div><span>${c.quantity}</span><b class="num" id="w-val">50%</b></div>
          <div><span>${tr('الفرق بين المعدّلين', 'Net rate')}</span><b class="num" id="w-diff">0</b></div>
          <div class="scope-w"><span>${tr('مع الوقت', 'over time')} · ${tr('من ٦ ثواني', '6 seconds ago')} → ${tr('دلوقتي', 'Now')}</span><canvas id="scope"></canvas></div>
        </div>
        <p class="eq-read" id="eq-read"></p>
      </section>
      <aside class="stack">
        <section class="card stamp ctl">
          <div class="card-h"><h3>${icon('scale')} ${tr('التحكّم', 'Controls')}</h3></div>
          ${rateCtl(0, c)}${rateCtl(1, c)}
          <div class="key3"><span><b>${c.labels[0]}</b><small>${tr('معدّل التفاعل الطردي', 'Forward reaction rate')}</small></span><span><b>${c.labels[1]}</b><small>${tr('معدّل التفاعل العكسي', 'Reverse reaction rate')}</small></span><span><b>${c.quantity}</b><small>${tr('تركيز المادة', 'Concentration')}</small></span></div>
          <div class="field" id="start-level"><span>${world.type === 'position' ? tr('غيّر نقطة البداية', 'Set starting position') : tr('غيّر الكمية الحالية', 'Set current amount')}</span><input class="rng" id="level" type="range" min="0" max="100" value="${A.target}" dir="ltr"></div>
          <div class="field"><span>${tr('سرعة العرض', 'Playback speed')}</span><div class="seg block" id="g-speed"><button data-v=".5" aria-pressed="false">${tr('نصف السرعة', 'Half speed')}</button><button data-v="1" aria-pressed="true">${tr('السرعة العادية', 'Normal speed')}</button><button data-v="1.5" aria-pressed="false">${tr('سرعة ونص', '1.5× speed')}</button></div></div>
        </section>
        <section class="card stamp chal" id="chal" hidden>
          <div class="card-h"><h3>${icon('target')} ${tr('تحدّي الاتزان', 'Challenge')}</h3></div>
          <div class="field"><span>${tr('نوع التحدّي', 'Challenge type')}</span><div class="seg block" id="g-diff"><button data-v="normal" aria-pressed="true">${tr('ثبّت الاتزان', 'Hold equilibrium')}</button><button data-v="double" aria-pressed="false">${tr('ثبّت الاتزان ورجّعه بعد الاختلال', 'Hold and restore equilibrium')}</button></div></div>
          <p class="chal-t" id="chal-t"></p>
          <div class="hold"><span>${tr('زمن الثبات', 'Time in equilibrium')}</span><div class="hold-ring"><svg viewBox="0 0 80 80"><circle cx="40" cy="40" r="34" class="bg"/><circle cx="40" cy="40" r="34" class="fg" id="hold-fg"/></svg><b class="num" id="hold-n">0.0</b></div></div>
          <button class="btn lg block" id="chal-start">${icon('play')} ${tr('ابدأ التحدّي', 'Start challenge')}</button>
        </section>
        <div class="insight card"><span class="k">INSIGHT</span><p>${c.insight}</p></div>
      </aside>
    </div>`;
    wireArena(root, c);
    if (!HL.RM) gsap.from('.stage, .stack > *', { y: 40, opacity: 0, duration: .8, ease: 'expo.out', stagger: .08 });
    last = performance.now(); raf = requestAnimationFrame(tick);
  },
  unmount() { cancelAnimationFrame(raf); removeEventListener('keydown', keyA); stopStudy(); },
};
function wireArena(root, c) {
  const $ = s => root.querySelector(s);
  [0, 1].forEach(i => { const r = $(`#rate-${i}`); HL.fill(r); r.oninput = () => { setRate(i, r.value); HL.sfx.tick(); }; setRate(i, A.rates[i], true); });
  root.querySelectorAll('[data-step]').forEach(b => b.onclick = () => { setRate(+b.dataset.step, A.rates[+b.dataset.step] + +b.dataset.by); HL.sfx.tap(); });
  const lv = $('#level'); HL.fill(lv); lv.oninput = () => { A.amount = +lv.value; HL.fill(lv); A.samples = []; };
  HL.seg($('#g-speed'), v => { A.speed = +v; });
  HL.seg($('#g-mode'), v => { A.mode = v; $('#chal').hidden = v !== 'challenge'; $('#start-level').hidden = v === 'challenge'; reset(); if (v === 'challenge' && !HL.RM) gsap.from('#chal', { y: 30, opacity: 0, duration: .6, ease: 'back.out(2)' }); });
  HL.seg($('#g-diff'), v => { A.difficulty = v; reset(); });
  $('#w-pause').onclick = togglePlay; $('#w-reset').onclick = reset;
  $('#chal-start').onclick = startChallenge;
  // drag the scene marker directly
  const track = $('#pos-track');
  track.onpointerdown = e => { if (A.mode === 'challenge') return; const r = track.getBoundingClientRect(); const mv = ev => { A.amount = Math.max(0, Math.min(100, (ev.clientX - r.left) / r.width * 100)); }; mv(e);
    addEventListener('pointermove', mv); addEventListener('pointerup', () => removeEventListener('pointermove', mv), { once: true }); };
  keyA = e => { if (e.target.closest('input,select')) return;
    if (e.key === 'ArrowUp') setRate(0, A.rates[0] + .5); if (e.key === 'ArrowDown') setRate(0, A.rates[0] - .5);
    if (e.key === 'ArrowRight') setRate(1, A.rates[1] + .5); if (e.key === 'ArrowLeft') setRate(1, A.rates[1] - .5);
    if (e.code === 'Space') { e.preventDefault(); togglePlay(); } };
  addEventListener('keydown', keyA);
}
function setRate(i, v, quiet) {
  if (!A) return; A.rates[i] = clamp(Math.round(Number(v) * 2) / 2, 0, 10);
  if (!balanced(A.rates)) { A.steadySince = null; A.hold = 0; }
  const r = rootA.querySelector(`#rate-${i}`); r.value = A.rates[i]; HL.fill(r);
  rootA.querySelector(`#rate-out-${i}`).innerHTML = `<bdi dir="ltr">${A.rates[i].toFixed(1)}</bdi> ${worldCopy(A.world).units}`;
  if (!quiet && balanced(A.rates)) { HL.sfx.ok(); gsap.fromTo('#w-status', { scale: 1 }, { keyframes: { scale: [1, 1.15, 1] }, duration: .5 }); }
}
function togglePlay() {
  const s = A, now = performance.now(); s.running = !s.running;
  if (!s.running) s.pausedAt = now; else if (s.pausedAt !== null) { if (s.phase === 'countdown') s.readyUntil += now - s.pausedAt; if (s.steadySince !== null) s.steadySince += now - s.pausedAt; s.pausedAt = null; }
  rootA.querySelector('#w-pause').innerHTML = icon(s.running ? 'pause' : 'play'); HL.sfx.tap();
}
function reset() {
  const { world, mode, speed, difficulty } = A; A = newArena(world); Object.assign(A, { mode, speed, difficulty });
  const b = rootA.querySelector('#chal-start');
  if (mode === 'challenge') { A.running = false; b.innerHTML = `${icon('play')} ${tr('ابدأ التحدّي', 'Start challenge')}`; b.disabled = false; }
  rootA.querySelector('#level').value = A.target; setRate(0, world.start[0], true); setRate(1, world.start[1], true);
  rootA.querySelector('#w-pause').innerHTML = icon(A.running ? 'pause' : 'play');
}
function startChallenge() {
  if (A.mode !== 'challenge') return;
  Object.assign(A, { phase: 'countdown', countdown: 2.4, readyUntil: performance.now() + 2400, hold: 0, steadySince: null, pausedAt: null, running: true, amount: A.target, samples: [], wave: 1 });
  setRate(0, A.world.start[0], true); setRate(1, A.world.start[1], true);
  const b = rootA.querySelector('#chal-start'); b.disabled = true; b.textContent = tr('التحدّي شغّال', 'Challenge in progress');
  rootA.querySelector('#w-pause').innerHTML = icon('pause');
  countdownFX();
}
function countdownFX() {
  if (HL.RM) return; const st = rootA.querySelector('.stage');
  [3, 2, 1].forEach((n, i) => setTimeout(() => { const el = document.createElement('div'); el.className = 'cd'; el.textContent = n; st.appendChild(el); HL.sfx.tick();
    gsap.fromTo(el, { scale: 2.4, opacity: 0, rotation: -15 }, { scale: 1, opacity: 1, rotation: 0, duration: .35, ease: 'back.out(2)', onComplete: () => gsap.to(el, { scale: .4, opacity: 0, duration: .3, delay: .2, onComplete: () => el.remove() }) }); }, i * 800));
}
function tick(now) {
  const dt = Math.min(.05, (now - last) / 1000); last = now; const s = A;
  if (s.running) {
    const el = dt * s.speed; s.t += el; s.travel = s.travel.map((v, i) => v + el * s.rates[i]);
    if (s.mode === 'challenge' && s.phase === 'countdown') { s.countdown = (s.readyUntil - now) / 1000; if (s.countdown <= 0) s.phase = 'active'; }
    else {
      const delta = s.rates[0] - s.rates[1], move = s.world.type === 'position' ? 3.9 : 3.1;
      s.amount = clamp(s.amount + delta * el * move, 0, 100);
      if (s.mode === 'challenge' && s.phase === 'active') {
        if (Math.abs(s.amount - s.target) <= 7 && balanced(s.rates)) s.steadySince ??= now; else s.steadySince = null;
        s.hold = s.steadySince === null ? 0 : Math.min(3, (now - s.steadySince) / 1000);
        if (s.hold >= 3) {
          if (s.difficulty === 'double' && s.wave === 1) { s.wave = 2; s.hold = 0; s.steadySince = null; setRate(1, s.rates[1] <= 8 ? s.rates[1] + 2 : s.rates[1] - 2, true); HL.haptic('heavy'); HL.sfx.bad(); }
          else win();
        }
      }
    }
    s.sampleTime += dt; if (s.sampleTime >= .1) { s.sampleTime -= .1; s.samples.push(s.amount); if (s.samples.length > 61) s.samples.shift(); }
  }
  Scene.draw(rootA.querySelector('#scene'), s.world.id, { ...s, balanced: balanced(s.rates) });
  Scene.scope(rootA.querySelector('#scope'), s.samples, s.mode === 'challenge' ? s.target : null);
  paintArena();
  raf = requestAnimationFrame(tick);
}
function win() {
  const s = A; s.phase = 'won'; saved.wins[s.world.id] = true; HL.save(); HL.sfx.win(); HL.haptic('heavy');
  const b = rootA.querySelector('#chal-start'); b.disabled = false; b.textContent = tr('العب التحدّي تاني', 'Play again');
  HL.burstFrom(rootA.querySelector('.stage'), { count: 120 });
  HL.award('w-' + s.world.id + (s.difficulty === 'double' ? '-2' : ''), s.difficulty === 'double' ? 35 : 20, `${worldCopy(s.world).name} · ${tr('التحدّي مكتمل', 'challenge complete')}`, rootA.querySelector('#hold-n'));
}
function paintArena() {
  const s = A, $ = q => rootA.querySelector(q); if (!$('#scene')) return;
  const [label, cls] = worldStatus(s), st = $('#w-status');
  const txt = s.phase === 'countdown' ? `${tr('استعد', 'Get ready')} · ${Math.max(1, Math.ceil(s.countdown))}` : label;
  if (st.textContent !== txt) { st.textContent = txt; st.className = 'status ' + cls; }
  $('#w-val').textContent = s.amount.toFixed(0) + '%';
  const d = s.rates[0] - s.rates[1]; $('#w-diff').textContent = (d > 0 ? '+' : '') + d.toFixed(1);
  const rd = reading(s); if ($('#eq-read').textContent !== rd) $('#eq-read').textContent = rd;
  $('#eq-read').classList.toggle('on', s.running && balanced(s.rates));
  $('#pos-mk').style.left = s.amount + '%';
  $('#pos-track').classList.toggle('show-t', s.mode === 'challenge');
  if (s.mode === 'challenge') {
    const inside = Math.abs(s.amount - s.target) <= 7;
    const hint = inside ? (balanced(s.rates) ? tr('كمّل ثبات لحد ما المؤشّر يتملي.', 'Hold steady until the bar fills.') : tr('إنت جوّه الهدف. ساوي المعدّلين وخليهُم أكبر من صفر.', 'You’re in the target zone. Match the rates and keep both above zero.'))
      : tr('رجّع المؤشّر للمنطقة المحددة الأول.', 'Bring the marker back into the target zone first.');
    const p = s.phase === 'won' ? tr('نجحت! المعدّلين متساويين والنظام ثابت في الهدف.', 'Success! Both rates match and the system held steady in the target zone.')
      : s.phase === 'active' ? `${s.wave === 2 ? tr('المعدّل التاني اتغيّر. ', 'The second rate changed. ') : ''}${hint}` : tr('ادخل المنطقة المحددة واثبت فيها ٣ ثواني والعمليتين شغّالين.', 'Stay inside the target zone for 3 seconds with both processes running.');
    if ($('#chal-t').textContent !== p) $('#chal-t').textContent = p;
    $('#hold-n').textContent = s.hold.toFixed(1);
    $('#hold-fg').style.strokeDashoffset = 213.6 * (1 - s.hold / 3);
    $('#hold-fg').classList.toggle('won', s.phase === 'won');
  }
}

/* ============================ STUDY DESK (study.js data) ============================ */
let sRaf = 0, sLast = null, sRoot, SP;
function stopStudy() { cancelAnimationFrame(sRaf); }
function mountStudy(root) {
  sRoot = root; SP = startStudyChallenge(0); sLast = null;
  root.style.setProperty('--h', 350);
  renderStudy();
  sRaf = requestAnimationFrame(studyTick);
}
function renderStudy() {
  const st = SP, complete = st.index === studyChallenges.length, spec = studyChallenges[st.index];
  const phase = st.index % 2 === 1 ? tr('الواجب', 'Homework') : tr('الحصة', 'Lesson');
  sRoot.innerHTML = `
  <div class="game-head"><a class="btn ghost sm" href="#/equilibrium">${icon('back')} ${tr('الألعاب الأخرى', 'Other games')}</a>
    <div><span class="eyebrow">STUDY DESK</span><h1 class="h2">${tr('مكتب المذاكرة', 'Study Desk')}</h1></div>
    <div class="study-dots">${studyChallenges.map((_, i) => `<i class="${i < st.index || complete ? 'done' : i === st.index ? 'on' : ''}"></i>`).join('')}</div></div>
  <p class="lede g-story">${tr('وازن التفاعل في الحصة والواجب عشان تفتح التحدّي اللي بعده.', 'Balance each reaction to unlock homework and the next lesson.')}</p>
  <div class="study">
    <div class="study-img"><img src="assets/study-laptop.webp" alt=""></div>
    <section class="card stamp study-card" id="sc">
      ${complete ? `<div class="study-done"><img src="assets/lab-logo.png" alt=""><h2 class="h2">${tr('خلصت كل تحدّيات المذاكرة', 'Study challenges complete')}</h2>
        <button class="btn lg" id="s-restart">${icon('reset')} ${tr('ابدأ التحدّيات من جديد', 'Restart challenges')}</button></div>` : `
      <div class="card-h"><span class="chip c">${phase} <bdi>${Math.floor(st.index / 2) + 1}</bdi></span><span class="chip mono"><bdi>${st.index + 1} / ${studyChallenges.length}</bdi></span></div>
      <h2 class="h2" id="s-title">${tr(...spec.title)}</h2>
      <p class="muted">${tr(...spec.goal)}</p>
      <div class="s-rx" dir="ltr"><div class="s-sp a"><b>A</b><span id="s-a"></span></div>
        <div class="s-streams"><canvas id="s-cv"></canvas></div>
        <div class="s-sp b"><b>B</b><span id="s-b"></span></div></div>
      <div class="s-comp" dir="ltr"><i id="s-fill"></i>${spec.target ? `<span class="s-tgt" style="left:${spec.target[0]}%;width:${spec.target[1] - spec.target[0]}%"></span>` : ''}</div>
      <div class="s-rates">${[0, 1].map(i => { const fixed = spec.fixed === i, lab = i === 0 ? tr('المعدّل الطردي', 'Forward rate') : tr('المعدّل العكسي', 'Reverse rate');
        return `<div class="rate t-${i ? 'eq' : 'an'}"><div class="slider-top"><label for="sr-${i}">${lab}</label><output id="so-${i}">${st.rates[i]}</output></div>
        ${fixed ? `<p class="chip">${icon('lock')} ${tr('ثابت في التحدّي ده', 'Fixed for this challenge')}</p>` : `<div class="slider-row"><button class="step" data-ss="${i}" data-by="-1">−</button><input class="rng" id="sr-${i}" type="range" min="0" max="10" step="1" value="${st.rates[i]}" data-sr="${i}"><button class="step" data-ss="${i}" data-by="1">+</button></div>`}</div>`; }).join('')}</div>
      <p class="s-state" id="s-state" role="status"></p>
      <div class="meter ok s-hold"><i id="s-hold"></i></div>`}
    </section>
  </div>`;
  const $ = q => sRoot.querySelector(q);
  if (complete) { $('#s-restart').onclick = () => { SP = startStudyChallenge(0); sLast = null; renderStudy(); }; HL.award('w-study', 30, tr('مكتب المذاكرة · مكتمل', 'Study Desk · complete'), $('.study-done img')); return; }
  sRoot.querySelectorAll('[data-sr]').forEach(r => { HL.fill(r); r.oninput = () => { setSR(+r.dataset.sr, r.value); HL.sfx.tick(); }; });
  sRoot.querySelectorAll('[data-ss]').forEach(b => b.onclick = () => { setSR(+b.dataset.ss, SP.rates[+b.dataset.ss] + +b.dataset.by); HL.sfx.tap(); });
  if (!HL.RM) gsap.from('#sc > *', { y: 24, opacity: 0, duration: .6, ease: 'expo.out', stagger: .05 });
  paintStudy();
}
function setSR(i, v) {
  const spec = studyChallenges[SP.index]; if (!spec || SP.solved || spec.fixed === i) return;
  const r = clamp(Math.round(Number(v)), 0, 10); if (r === SP.rates[i]) return; SP.rates[i] = r; SP.hold = 0;
  const inp = sRoot.querySelector('#sr-' + i); if (inp) { inp.value = r; HL.fill(inp); } paintStudy();
}
let sT = 0;
function paintStudy() {
  const st = SP, spec = studyChallenges[st.index], $ = q => sRoot.querySelector(q); if (!spec || !$('#s-state')) return;
  const [f, r] = st.rates, hold = studyIsBalanced(st, spec);
  $('#s-a').textContent = (100 - st.amount).toFixed(1) + '%'; $('#s-b').textContent = st.amount.toFixed(1) + '%';
  $('#s-fill').style.width = st.amount + '%'; $('#so-0').textContent = f; $('#so-1').textContent = r;
  $('#s-hold').style.width = Math.min(1, st.hold / studyHoldSeconds) * 100 + '%';
  $('#sc').classList.toggle('stable', hold || st.solved);
  const m = st.solved ? (st.index % 2 === 0 ? tr('الحصة خلصت. الواجب بيفتح…', 'Lesson complete. Opening homework…') : tr('الواجب خلص. التحدّي اللي بعده بيفتح…', 'Homework complete. Opening the next challenge…'))
    : hold ? tr('المعدّلان متساويان. ثبّت الاتزان لحظتين.', 'The rates match. Hold equilibrium for two seconds.')
    : f > r ? tr('الطردي أسرع. نسبة B بتزيد.', 'Forward is faster. The share of B is rising.')
    : f < r ? tr('العكسي أسرع. نسبة B بتقل.', 'Reverse is faster. The share of B is falling.') : tr('النسبة ثابتة. كمّل لحدّ هدف التحدّي اللي فوق.', 'The composition is steady. Adjust the controls to meet the goal above.');
  if ($('#s-state').textContent !== m) $('#s-state').textContent = m;
  // streams canvas
  const cv = $('#s-cv'); if (!cv) return; const d = Math.min(2, devicePixelRatio || 1), W = cv.clientWidth, H = cv.clientHeight;
  if (cv.width !== W * d) { cv.width = W * d; cv.height = H * d; } const x = cv.getContext('2d'); x.setTransform(d, 0, 0, d, 0, 0); x.clearRect(0, 0, W, H);
  const cs = getComputedStyle(document.body);
  [[f, cs.getPropertyValue('--an'), H * .32, 1], [r, cs.getPropertyValue('--eq'), H * .68, -1]].forEach(([rate, col, y, dir]) => {
    x.strokeStyle = col; x.lineWidth = 3; x.globalAlpha = .3; x.beginPath(); x.moveTo(6, y); x.lineTo(W - 6, y); x.stroke(); x.globalAlpha = 1;
    for (let i = 0; i < 6; i++) { const k = ((sT * rate * .09 + i / 6) % 1), px = dir > 0 ? 6 + k * (W - 12) : W - 6 - k * (W - 12);
      x.fillStyle = col; x.beginPath(); x.arc(px, y, rate ? 5 : 0, 0, 7); x.fill(); }
  });
}
function studyTick(now) {
  if (!sRoot?.isConnected) return;
  const dt = sLast === null ? 0 : Math.max(0, Math.min(.05, (now - sLast) / 1000)); sLast = now; sT += dt;
  const spec = studyChallenges[SP.index];
  if (spec) {
    const was = SP.solved, adv = studyStep(SP, spec, dt);
    if (SP.solved && !was) { HL.sfx.win(); HL.burstFrom(sRoot.querySelector('#sc'), { count: 70 }); HL.addXP(5, null, sRoot.querySelector('#s-title')); }
    if (adv) { const i = SP.index + 1; if (i === studyChallenges.length) { SP = { index: i }; saved.wins.study = true; HL.save(); } else SP = startStudyChallenge(i); renderStudy(); }
    else paintStudy();
  }
  sRaf = requestAnimationFrame(studyTick);
}
})();
