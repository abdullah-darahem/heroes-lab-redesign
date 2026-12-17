/* Heroes Lab v3 — Exam Challenge: same 50 questions (createQuestions), practice / timed, factor filter, streaks, review */
(() => {
'use strict';
const QS = createQuestions();
let setup = { factor: 'all', mode: 'practice' }, Q = null, R, raf = 0, keyE;
Views.exam = {
  mount(root) { R = root; intro(); keyE = e => { if (!Q || e.target.closest('input')) return;
    if (Q.answer === null && (e.key === '1' || e.key === 'ArrowRight' && saved.lang === 'en' || e.key === 'ArrowLeft' && saved.lang === 'ar')) answer('forward');
    else if (Q.answer === null && (e.key === '2' || e.key === 'ArrowLeft' && saved.lang === 'en' || e.key === 'ArrowRight' && saved.lang === 'ar')) answer('backward');
    else if (Q.answer !== null && (e.key === 'Enter' || e.code === 'Space')) { e.preventDefault(); next(); } }; addEventListener('keydown', keyE); },
  unmount() { cancelAnimationFrame(raf); removeEventListener('keydown', keyE); Q = null; },
};
const head = (sub, right = '') => `<div class="game-head"><a class="btn ghost sm" href="#/equilibrium/reactor">${icon('back')} ${tr('المفاعل', 'Reactor')}</a>
  <div><span class="eyebrow">EXAM CHALLENGE</span><h1 class="h2">${tr('تحدّي الامتحان', 'Exam Challenge')}</h1></div>${right}</div>${sub ? `<p class="lede g-story">${sub}</p>` : ''}`;
function intro() {
  Q = null; cancelAnimationFrame(raf);
  const bank = QS.filter(q => setup.factor === 'all' || q.factor === setup.factor), best = saved.best[setup.factor] || 0, right = Object.keys(saved.correct).length;
  R.innerHTML = head(tr('توقّع الـShift من المعادلة والتغيير اللي حصل.', 'Use the equation and the change described to predict the shift.')) + `
  <section class="exam-intro card stamp">
    <div class="ei-art" aria-hidden="true"><div class="ei-card c1">→</div><div class="ei-card c2">←</div><div class="ei-card c3">⇌</div></div>
    <div class="ei-body">
      <h2 class="h2">${tr('التفاعل هيمشي في أنهي اتجاه؟', 'Which way will equilibrium shift?')}</h2>
      <p class="muted">${tr(`${QS.length} سؤال بالمعادلات على التركيز والضغط والحرارة.`, `${QS.length} equation-based questions on concentration, pressure and temperature.`)}</p>
      <div class="field"><span>${tr('اختار نوع الأسئلة', 'Choose a question type')}</span>
        <div class="seg block" id="ex-f"><button data-v="all" aria-pressed="${setup.factor === 'all'}">${tr('الكل', 'All')}</button>${Object.keys(factorNames).map(f => `<button data-v="${f}" aria-pressed="${setup.factor === f}">${factorLabel(f)}</button>`).join('')}</div></div>
      <div class="modes">
        <button class="mode ${setup.mode === 'practice' ? 'on' : ''}" data-m="practice"><b>${icon('book')} ${tr('تمرين', 'Practice')}</b><span>${tr(`${bank.length} سؤال متاح مع تفسير بعد الإجابة`, `${bank.length} questions with explanations after each answer`)}</span></button>
        <button class="mode ${setup.mode === 'timed' ? 'on' : ''}" data-m="timed"><b>${icon('time')} ${tr('جولة بالوقت', 'Timed round')}</b><span>${tr('٨ أسئلة · ٣٠ ثانية لكل سؤال', '8 questions · 30 seconds each')}</span></button>
      </div>
      <div class="stats"><div><span>${tr('أسئلة جاوبتها صح', 'Questions answered correctly')}</span><b class="num">${right} <small>/ ${QS.length}</small></b><div class="meter ok"><i style="width:${right / QS.length * 100}%"></i></div></div>
        <div><span>${tr('أفضل نتيجة توقيت', 'Best timed score')}</span><b class="num">${best ? best + '%' : '—'}</b></div></div>
      <button class="btn lg" id="ex-go">${icon('play')} ${setup.mode === 'timed' ? tr('ابدأ الجولة', 'Start round') : tr('ابدأ التمرين', 'Start practice')}</button>
    </div>
  </section>`;
  HL.seg(R.querySelector('#ex-f'), v => { setup.factor = v; intro(); });
  R.querySelectorAll('[data-m]').forEach(b => b.onclick = () => { setup.mode = b.dataset.m; HL.sfx.tap(); intro(); });
  R.querySelector('#ex-go').onclick = begin;
  if (!HL.RM) { gsap.from('.ei-card', { y: 80, rotation: i => [-30, 25, -10][i], opacity: 0, duration: 1, ease: 'elastic.out(1,.6)', stagger: .1 });
    gsap.to('.ei-card', { y: '-=10', duration: 2, repeat: -1, yoyo: true, ease: 'sine.inOut', stagger: .3 }); }
}
function begin() {
  const items = shuffle(QS.filter(q => setup.factor === 'all' || q.factor === setup.factor));
  Q = { items: setup.mode === 'timed' ? items.slice(0, 8) : items, mode: setup.mode, factor: setup.factor, index: 0, score: 0, streak: 0, answer: null, log: [], deadline: 0, remaining: 30000 };
  question();
}
function question() {
  const q = Q.items[Q.index]; Q.answer = null; Q.deadline = performance.now() + 30000; Q.remaining = 30000;
  const prog = Q.mode === 'timed' ? 100 : Q.index / Q.items.length * 100;
  R.innerHTML = head('', `<button class="btn ghost sm" id="ex-end">${tr('إنهاء الجولة', 'End round')}</button>`) + `
  <section class="quiz card stamp">
    <div class="qz-meta"><span>${tr('سؤال', 'Question')} <b class="num" dir="ltr">${Q.index + 1} / ${Q.items.length}</b></span>
      <span>${tr('صح', 'Correct')} <b class="num" id="qz-score">${Q.score}</b></span>
      ${Q.streak > 1 ? `<span class="chip gold-c">${icon('fire')} ${Q.streak}</span>` : ''}
      ${Q.mode === 'timed' ? `<span class="qz-time">${icon('time')} <b class="num" id="qz-t">30s</b></span>` : ''}</div>
    <div class="meter qz-bar"><i id="qz-bar" style="width:${prog}%"></i></div>
    <div class="qz-body">
      <span class="chip c">${factorLabel(q.factor)}${tr(` · <bdi dir="ltr">${factorNames[q.factor]}</bdi>`, '')}</span>
      <h2 class="h2">${reactionTitle(q.r)}</h2>
      ${equation(q.r)}
      <p class="qz-q">${changePhrase(q)} <b>${tr('الاتزان هيتحرّك في أنهي اتجاه؟', 'Which way does the equilibrium shift?')}</b></p>
      <div class="pick big" id="qz-pick">${Object.keys(chooseDirection).map((d, i) => `<button class="dir" data-pick="${d}"><span class="dir-ar">${d === 'forward' ? '→' : '←'}</span><b dir="ltr">${chooseDirection[d]}</b><small>${directionLabel(d)}</small><span class="kbd">${i + 1}</span></button>`).join('')}</div>
      <div id="qz-fb" class="feedback" role="status" hidden></div>
      <button class="btn lg" id="qz-next" hidden>${Q.index + 1 === Q.items.length ? tr('شوف النتيجة', 'See results') : tr('السؤال اللي بعده', 'Next question')} ${icon('arrow', 'arr')}</button>
    </div>
  </section>`;
  R.querySelector('#ex-end').onclick = () => finish(false);
  R.querySelector('#qz-pick').onclick = e => { const b = e.target.closest('[data-pick]'); if (b && !b.disabled) answer(b.dataset.pick); };
  R.querySelector('#qz-next').onclick = next;
  if (!HL.RM) { gsap.from('.qz-body > *', { y: 30, opacity: 0, duration: .6, ease: 'expo.out', stagger: .05 });
    gsap.from('.qz-body .species', { scale: 0, rotation: -20, duration: .6, ease: 'back.out(3)', stagger: .05, delay: .2 }); }
  cancelAnimationFrame(raf); if (Q.mode === 'timed') raf = requestAnimationFrame(timer);
}
function timer(now) {
  if (!Q || Q.answer !== null) return; const rem = Math.max(0, Q.deadline - now); Q.remaining = rem;
  const t = R.querySelector('#qz-t'); if (!t) return; const s = Math.ceil(rem / 1000); if (t.textContent !== s + 's') { t.textContent = s + 's'; if (s <= 5) { HL.sfx.tick(); gsap.fromTo(t, { scale: 1.4 }, { scale: 1, duration: .3 }); } }
  R.querySelector('#qz-bar').style.width = rem / 300 + '%';
  R.querySelector('.qz-time').classList.toggle('hot', s <= 5);
  if (rem === 0) answer(null); else raf = requestAnimationFrame(timer);
}
function answer(choice) {
  if (!Q || Q.answer !== null) return; Q.answer = choice || 'timeout';
  const q = Q.items[Q.index], right = expectedDirection(q.r, q.factor, q.change, q.index), ok = choice === right;
  if (ok) { Q.score++; Q.streak++; saved.correct[q.id] = true; HL.save(); } else Q.streak = 0;
  Q.log.push({ q, choice, right, correct: ok });
  R.querySelector('#qz-score').textContent = Q.score;
  R.querySelectorAll('#qz-pick button').forEach(b => { const d = b.dataset.pick; b.disabled = true; if (d === right) b.classList.add('correct'); else if (d === choice) b.classList.add('incorrect'); });
  const fb = R.querySelector('#qz-fb');
  const out = ok ? tr('صح', 'Correct') : choice ? tr('الاتجاه الصحيح', 'Correct direction') : tr('الوقت خلص', 'Time is up');
  const st = Q.streak > 1 ? tr(` · ${Q.streak} إجابات صح ورا بعض`, ` · ${Q.streak} in a row`) : '';
  fb.innerHTML = `<strong>${out} · <bdi dir="ltr">${chooseDirection[right]}</bdi>${st}</strong>${reason(q)}`; fb.className = 'feedback ' + (ok ? 'good' : 'bad'); fb.hidden = false;
  R.querySelector('#qz-next').hidden = false;
  if (!HL.RM) { gsap.from(fb, { y: 20, opacity: 0, duration: .5, ease: 'back.out(2)' }); gsap.from('#qz-next', { scale: .8, opacity: 0, duration: .5, ease: 'back.out(3)' }); }
  if (ok) { HL.sfx.ok(); HL.burstFrom(R.querySelector('.correct'), { count: Q.streak > 2 ? 70 : 30 }); if (Q.streak > 0 && Q.streak % 5 === 0) HL.addXP(10, tr(`${Q.streak} ورا بعض!`, `${Q.streak} in a row!`), R.querySelector('.correct')); }
  else { HL.sfx.bad(); HL.haptic('heavy'); }
}
function next() { if (!Q || Q.answer === null) return; Q.index++; if (Q.index === Q.items.length) finish(true); else question(); }
function finish(complete) {
  cancelAnimationFrame(raf);
  if (!Q?.log.length) return intro();
  const pct = Math.round(Q.score / Q.log.length * 100);
  if (complete && Q.mode === 'timed') { saved.best[Q.factor] = Math.max(saved.best[Q.factor] || 0, pct); HL.save(); }
  const { score, log } = Q; Q = null; const wrong = log.filter(a => !a.correct);
  R.innerHTML = head('') + `
  <section class="result card stamp">
    <div class="res-top"><div class="res-ring"><svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="52" class="bg"/><circle cx="60" cy="60" r="52" class="fg" id="res-fg"/></svg><b class="num"><span id="res-n">0</span>%</b></div>
      <div><span class="eyebrow">${tr('نتيجة الجولة', 'Round Results')}</span><h2 class="h2"><bdi dir="ltr">${score} / ${log.length}</bdi> ${tr('إجابات صحيحة', 'correct')}</h2></div></div>
    <div class="stats three">${Object.keys(factorNames).map(id => { const l = log.filter(i => i.q.factor === id); return `<div><span>${factorLabel(id)}</span><b class="num">${l.length ? `${l.filter(x => x.correct).length} / ${l.length}` : '—'}</b></div>`; }).join('')}</div>
    ${wrong.length ? `<h3>${tr('راجع الأسئلة اللي فاتتك', 'Review missed questions')}</h3><div class="review">${wrong.map(a => `<details><summary>${reactionTitle(a.q.r)} · ${changePhrase(a.q)}</summary>${equation(a.q.r)}<p><strong dir="ltr">${chooseDirection[a.right]}</strong> · ${reason(a.q)}</p></details>`).join('')}</div>`
      : `<p class="lede">${tr('جاوبت كل أسئلة الجولة صح.', 'You got every question in this round right.')}</p>`}
    <div class="row2"><button class="btn lg" id="ex-again">${tr('جولة جديدة', 'New round')}</button><a class="btn ghost lg" href="#/equilibrium/reactor">${tr('ارجع للمفاعل', 'Back to Reactor')}</a></div>
  </section>`;
  R.querySelector('#ex-again').onclick = intro;
  const o = { v: 0 }; gsap.to(o, { v: pct, duration: 1.4, ease: 'power3.out', onUpdate: () => { R.querySelector('#res-n').textContent = Math.round(o.v); R.querySelector('#res-fg').style.strokeDashoffset = 326.7 * (1 - o.v / 100); } });
  if (pct >= 80) { HL.sfx.win(); setTimeout(() => HL.confetti(innerWidth / 2, innerHeight * .4, { count: 140 }), 600); HL.award('exam-' + log.length + '-' + (pct === 100 ? 'perfect' : 'ace'), pct === 100 ? 40 : 20, tr('نتيجة أبطال!', 'Hero score!'), R.querySelector('.res-ring')); }
  if (!HL.RM) gsap.from('.result > *', { y: 30, opacity: 0, duration: .7, ease: 'expo.out', stagger: .07 });
}
})();
