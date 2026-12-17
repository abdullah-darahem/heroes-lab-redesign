/* Heroes Lab v3 — Titration Lab (Chemical Analysis)
   Same experiment, same chemistry and copy as the original — rebuilt as a focused, hands-on journey. */
(() => {
'use strict';
const TP = p => { const k = Object.keys(TD).find(x => x.startsWith(p)); return T(k || p); };
const f2 = n => Number(n).toFixed(2);
let S, raf = 0, last = 0, root, keyH, dropAcc = 0, pointV = -1, slowSaid = false, bubAcc = 0;

function fresh(baseM) {
  return { baseM: baseM ?? Chem.newSample(), code: 'A-' + String(Math.floor(Math.random() * 90) + 10).padStart(2, '0'),
    burette: false, sample: false, ind: 'phenolphthalein', indAdded: false, started: false,
    added: 0, flowing: false, rate: .75, water: 0, swirled: true, autoSwirl: true,
    recorded: null, step: 1, points: [], demo: false, checked: false, revealed: false, busy: false, lens: false };
}
const mode = () => saved.tmode;
const reading = () => Chem.INITIAL + S.added;
const curPH = () => Chem.pH(S.added, S.baseM, S.water);
const eqV = () => Chem.equivalence(S.baseM);

/* ======================= view ======================= */
Views.titration = {
  mount(el) {
    root = el; S = fresh(); slowSaid = false; pointV = -1;
    root.innerHTML = `
    <section class="page-hero lab-hero" data-screen-label="Titration hero">
      <div class="ph-copy">
        <span class="eyebrow">${T('Experiment 01')} · ACID–BASE TITRATION</span>
        <h1 class="h-display" id="lab-h">${T('Every drop')} <em>${T('counts.')}</em></h1>
        <p class="lede">${TP('Find the unknown concentration of a base.')}</p>
        <div class="lab-tools">
          <button class="btn ghost sm" id="b-history">${icon('history')} ${T('Trial history')} <span class="chip ink" id="hist-n">${saved.trials.length}</span></button>
          <button class="btn ghost sm" id="b-guide">${icon('book')} ${T('Titration guide')}</button>
          <span class="chip">${T('Secondary school chemistry')}</span>
        </div>
      </div>
      <div class="ph-side">
        <img class="ph-logo" src="assets/lab-logo.png" alt="" data-sticker data-r="6">
        <div class="seg c" id="mode-seg" role="group" aria-label="${T('Experiment mode')}">
          <button data-v="learn" aria-pressed="${mode() === 'learn'}">${icon('cap')} ${T('Learn')}</button>
          <button data-v="challenge" aria-pressed="${mode() === 'challenge'}">${icon('target')} ${T('Challenge')}</button>
        </div>
        <button class="link" id="b-demo">${icon('play')} ${T('Watch a demonstration')}</button>
      </div>
    </section>

    <div class="lab-steps">
      <nav class="stepper" id="stepper" aria-label="${T('Experiment steps')}">
        <button data-s="1"><b>01</b>${T('Set up')}</button><span class="sep"></span>
        <button data-s="2"><b>02</b>${T('Control the flow')}</button><span class="sep"></span>
        <button data-s="3"><b>03</b>${T('Calculate concentration')}</button>
      </nav>
      <span class="chip sample">${tr('العيّنة', 'Sample')} <b class="mono" id="s-code">${S.code}</b></span>
    </div>

    <div class="lab-grid">
      <section class="bench card stamp" aria-label="${T('Interactive titration bench')}">
        <div class="bench-top">
          <span class="chip c"><span class="dot live"></span>${T('Virtual lab')}</span>
          <span class="bench-temp"><b class="num">25°C</b> ${T('Temperature')}</span>
          <div class="bench-btns">
            <button class="tbtn" id="b-lens" aria-pressed="false" title="${T('Magnify the burette reading')}">${icon('zoom')}</button>
            <button class="tbtn" id="b-full" title="${T('Enlarge lab view')}">${icon('expand')}</button>
          </div>
        </div>
        <div class="bench-stage">${benchSVG()}</div>
        <div class="bench-foot">
          <span class="flask-state"><i id="fs-dot"></i><span id="fs-label">${T('Flask ready for sample')}</span></span>
          <button class="btn soft sm" id="b-swirl">${icon('swirl')} ${T('Swirl flask')}</button>
        </div>
      </section>

      <aside class="deck">
        <div class="mentor" id="mentor"><div class="av"><img src="assets/lab-logo.png" alt=""></div>
          <div><div class="who">${T('Lab guide')} ${icon('sparkle')}</div><p id="mentor-t"></p></div></div>
        <div class="deck-card card stamp" id="deck"></div>
      </aside>
    </div>

    <div class="lab-row">
      <section class="card readings" aria-live="polite">
        <div class="card-h"><h3>${icon('eye')} ${T('Live readings')}</h3><span class="chip" id="r-chip">${T('Stopcock closed')}</span></div>
        <div class="big-read"><span>${T('Acid volume added')}</span><b class="num" id="r-vol">0.00</b><small>mL · ${T('Final − initial')}</small></div>
        <div class="pair">
          <div><span>${tr('الابتدائية', 'Initial')}</span><b class="num" id="r-init">—</b><small>mL</small></div>
          <div><span>${T('Final / current')}</span><b class="num" id="r-cur">—</b><small>mL</small></div>
        </div>
        <p class="hint">${icon('zoom')} ${T('Read the bottom of the meniscus')}</p>
        <div class="acid-meter">
          <div class="am-top"><span>${T('Acidity')}</span><b id="r-ph">pH —</b><span class="chip" id="r-phs">${T('Before adding the sample')}</span></div>
          <div class="am-bar" dir="ltr"><i id="r-thumb"></i></div>
          <div class="am-ends" dir="ltr"><span>${tr('حمضي', 'Acidic')}</span><span>${tr('متعادل', 'Neutral')}</span><span>${tr('قاعدي', 'Basic')}</span></div>
        </div>
      </section>
      <section class="card curve">
        <div class="card-h"><h3>${icon('chart')} ${T('Titration curve')}</h3><span class="chip c"><span class="dot live"></span>LIVE</span></div>
        <div class="curve-box">${curveSVG()}<div class="curve-lock" id="curve-lock">${icon('lock')}<b>${T('Titration curve hidden in challenge mode')}</b><span>${T('The curve appears after you record the reading')}</span></div></div>
        <div class="legend"><span><i class="lg-band"></i>${T('Indicator range')}</span><span><i class="lg-dot"></i>${T('Recorded readings')}</span></div>
        <p class="hint">${T('Each addition reveals more of the curve.')}</p>
      </section>
      <section class="card notes">
        <div class="note-pad"><span class="k">${T('Lab note')}</span><p id="lab-note"></p></div>
        <div class="reaction">
          <span class="k">${T('Reaction')}</span>
          <div class="rx" dir="ltr"><b>HCl</b><i>+</i><b>NaOH</b><i class="ar">→</i><b>NaCl</b><i>+</i><b>H₂O</b></div>
          <small>${T('Mole ratio')} <b dir="ltr">1 : 1</b></small>
        </div>
        <button class="btn ghost sm block" id="b-particles">${icon('atom')} ${T('View particles')}</button>
      </section>
    </div>`;

    wire();
    renderDeck(true);
    paint(true);
    HL.splitIn(root.querySelector('#lab-h'), .05);
    if (!HL.RM) {
      gsap.from('.bench, .deck > *, .lab-row > *', { y: 40, opacity: 0, duration: .9, ease: 'expo.out', stagger: .08, delay: .15 });
      gsap.from('#bench-svg .rig > *', { y: -30, opacity: 0, duration: .8, ease: 'back.out(1.6)', stagger: .04, delay: .35 });
    }
    HL.stickers(root); HL.magnetic(root);
    last = performance.now(); raf = requestAnimationFrame(loop);
  },
  unmount() { cancelAnimationFrame(raf); removeEventListener('keydown', keyH); S && (S.flowing = false); },
};

/* ======================= SVG bench ======================= */
function benchSVG() {
  let ticks = '';
  for (let v = 0; v <= 50; v++) {
    const y = 50 + v * 6, big = v % 5 === 0;
    ticks += `<line x1="${big ? 288 : 292}" x2="296" y1="${y}" y2="${y}"/>`;
    if (v % 10 === 0) ticks += `<text x="322" y="${y + 3.5}">${v}</text>`;
  }
  return `
  <svg id="bench-svg" viewBox="0 0 600 570" role="img" aria-label="${T('Interactive titration bench')}">
    <defs>
      <clipPath id="cp-bur"><rect x="290" y="30" width="20" height="330" rx="4"/></clipPath>
      <clipPath id="cp-flask"><path d="M287 426V458L237 530Q231 544 247 544H353Q369 544 363 530L313 458V426Z"/></clipPath>
      <clipPath id="cp-lens"><circle cx="455" cy="150" r="60"/></clipPath>
      <linearGradient id="g-glass" x1="0" x2="1"><stop offset="0" stop-color="#fff" stop-opacity=".55"/><stop offset=".5" stop-color="#fff" stop-opacity=".12"/><stop offset="1" stop-color="#fff" stop-opacity=".4"/></linearGradient>
    </defs>
    <g class="rig">
      <ellipse class="shadow" cx="300" cy="556" rx="230" ry="10"/>
      <rect class="metal" x="110" y="546" width="380" height="12" rx="5"/>
      <rect class="metal" x="166" y="18" width="10" height="530" rx="5"/>
      <rect class="metal" x="171" y="118" width="122" height="8" rx="4"/>
      <rect class="jaw" x="280" y="108" width="40" height="26" rx="7"/>
      <!-- burette -->
      <g id="bur">
        <rect class="glass" x="288" y="28" width="24" height="334" rx="7"/>
        <g clip-path="url(#cp-bur)">
          <rect id="bur-liq" class="acid" x="288" y="362" width="24" height="0"/>
          <path id="bur-men" class="men" d="M290 362 Q300 368 310 362" />
        </g>
        <g class="ticks">${ticks}</g>
        <path class="glass" d="M288 360 L296 376 H304 L312 360"/>
        <rect class="cock-body" x="291" y="374" width="18" height="16" rx="4"/>
        <g id="cock" class="cock"><rect x="276" y="379" width="48" height="7" rx="3.5"/><circle cx="300" cy="382.5" r="6"/></g>
        <path class="glass" d="M296 390 L298.5 414 H301.5 L304 390"/>
        <g id="funnel" opacity="0"><path class="glass f" d="M276 4 H324 L306 26 V36 H294 V26 Z"/></g>
      </g>
      <!-- flask -->
      <g id="flask">
        <g clip-path="url(#cp-flask)">
          <rect id="fl-liq" x="220" y="545" width="160" height="0" fill="#b7dce2" opacity=".3"/>
          <path id="fl-wave" d="" fill="#b7dce2" opacity=".3"/>
          <g id="fl-bub"></g>
          <path id="fl-streak" d="" opacity="0"/>
        </g>
        <path class="glass thick" d="M287 426V458L237 530Q231 544 247 544H353Q369 544 363 530L313 458V426"/>
        <rect class="lip" x="283" y="421" width="34" height="6" rx="3"/>
        <path class="hl" d="M250 526 L292 462"/>
        <text class="fl-txt" x="300" y="500">100 mL</text>
        <text class="fl-txt b" x="300" y="536">HEROES</text>
      </g>
      <!-- bottles -->
      <g class="bottle" id="bt-hcl" transform="translate(40 452)">
        <rect class="cap" x="16" y="0" width="22" height="12" rx="3"/><rect class="body" x="4" y="12" width="46" height="82" rx="10"/>
        <rect class="lbl" x="9" y="40" width="36" height="30" rx="4"/><text x="27" y="54">HCl</text><text class="s" x="27" y="65">0.100 M</text>
      </g>
      <g class="bottle" id="bt-naoh" transform="translate(500 452)">
        <rect class="cap" x="16" y="0" width="22" height="12" rx="3"/><rect class="body" x="4" y="12" width="46" height="82" rx="10"/>
        <rect class="lbl" x="9" y="40" width="36" height="30" rx="4"/><text x="27" y="54">NaOH</text><text class="s" x="27" y="65">? M</text>
      </g>
      <g class="bottle ind" id="bt-ind" transform="translate(440 486)">
        <rect class="cap rd" x="10" y="0" width="14" height="16" rx="4"/><rect class="body amber" x="4" y="16" width="26" height="44" rx="7"/>
        <rect class="lbl" x="7" y="30" width="20" height="16" rx="3"/><text class="s" x="17" y="41">IND</text>
      </g>
      <!-- pipette -->
      <g id="pip" opacity="0">
        <rect class="glass" x="296" y="250" width="8" height="150" rx="4"/><ellipse class="glass" cx="300" cy="300" rx="12" ry="22"/>
        <rect id="pip-liq" class="base" x="297.5" y="262" width="5" height="134"/>
      </g>
      <g id="dropper" opacity="0"><rect class="body amber" x="292" y="360" width="16" height="40" rx="5"/><path class="glass" d="M296 400 L299 418 H301 L304 400"/></g>
      <g id="drops"></g>
    </g>
    <!-- callouts -->
    <g class="callout" id="co-acid" transform="translate(338 168)"><rect width="128" height="46" rx="12"/><circle cx="16" cy="23" r="5" class="d-acid"/><text x="28" y="21" class="t1">HCl</text><text x="28" y="36" class="t2">${T('In burette')}</text><rect class="tag" x="82" y="12" width="38" height="20" rx="6"/><text class="tg" x="101" y="26">${tr('معلوم', 'Known')}</text></g>
    <g class="callout" id="co-base" transform="translate(110 392)"><rect width="128" height="46" rx="12"/><circle cx="16" cy="23" r="5" class="d-base"/><text x="28" y="21" class="t1">NaOH</text><text x="28" y="36" class="t2">${T('In flask')}</text><rect class="tag u" x="78" y="12" width="44" height="20" rx="6"/><text class="tg" x="100" y="26">${tr('مجهول', 'Unknown')}</text></g>
    <!-- magnifier -->
    <g id="lens" opacity="0">
      <line class="lens-arm" x1="312" y1="0" x2="400" y2="150"/>
      <circle cx="455" cy="150" r="62" class="lens-rim"/>
      <g clip-path="url(#cp-lens)"><rect x="390" y="85" width="130" height="130" class="lens-bg"/><g id="lens-in"></g></g>
      <text class="lens-t" x="455" y="232" id="lens-t"></text>
    </g>
  </svg>`;
}

function curveSVG() {
  let g = '';
  for (const p of [0, 3, 7, 10, 14]) { const y = 176 - p / 14 * 164; g += `<line x1="36" x2="310" y1="${y}" y2="${y}" class="${p === 7 ? 'mid' : ''}"/><text x="28" y="${y + 3}" class="ax">${p}</text>`; }
  for (const v of [0, 10, 20, 30, 40, 50]) { const x = 36 + v / 50 * 274; g += `<text x="${x}" y="192" class="ax c">${v}</text>`; }
  return `<svg id="curve-svg" viewBox="0 0 320 200" dir="ltr" role="img" aria-label="${T('Graph of pH versus acid volume added')}">
    <rect id="cv-band" x="36" width="274" class="band"/>
    <g class="grid">${g}</g>
    <path id="cv-line" class="line" d=""/>
    <line id="cv-eq" class="eqline" y1="12" y2="176" x1="0" x2="0" opacity="0"/>
    <g id="cv-dots"></g><circle id="cv-head" r="5" class="head" cx="-20" cy="-20"/>
  </svg>`;
}

/* ======================= deck (step cards) ======================= */
function renderDeck(first) {
  const deck = root.querySelector('#deck'), step = S.step;
  const html = step === 1 ? deckSetup() : step === 2 ? deckFlow() : deckCalc();
  const swap = () => { deck.innerHTML = html; wireDeck(); paint(); if (!first && !HL.RM) gsap.from(deck.children, { y: 24, opacity: 0, filter: 'blur(6px)', duration: .6, ease: 'expo.out', stagger: .05 }); };
  if (first || HL.RM) swap();
  else gsap.to(deck.children, { y: -16, opacity: 0, duration: .2, stagger: .02, ease: 'power2.in', onComplete: swap });
  root.querySelectorAll('#stepper button').forEach(b => {
    const n = +b.dataset.s; b.classList.toggle('on', n === step); b.classList.toggle('done', n < step);
    b.disabled = !(n === 1 || (n === 2 && S.started) || (n === 3 && S.recorded != null));
  });
}
function prep(n, done, title, body, btn, enabled) {
  return `<div class="prep ${done ? 'done' : ''} ${enabled && !done ? 'now' : ''}">
    <div class="prep-n">${done ? icon('check') : n}</div>
    <div class="prep-b"><h4>${title}</h4>${body}${btn && !done ? `<button class="btn sm ${enabled ? '' : 'soft'}" ${enabled && !S.demo ? '' : 'disabled'} data-act="${btn[0]}">${btn[1]}</button>` : ''}
    ${done && btn ? `<span class="chip ok">${icon('check')} ${btn[2]}</span>` : ''}</div></div>`;
}
function deckSetup() {
  const indSel = `<div class="ind-pick" role="group" aria-label="${T('Choose an indicator')}">${Object.entries(Chem.INDICATORS).map(([k, v]) =>
    `<button class="ind ${S.ind === k ? 'on' : ''}" data-ind="${k}" ${S.indAdded || S.demo ? 'disabled' : ''}><i class="sw ${k}"></i><b>${saved.lang === 'ar' ? v.ar : v.en}</b><small dir="ltr">pH ${v.range}</small></button>`).join('')}</div>
    <p class="ind-flow"><i class="sw ${S.ind}"></i>${tr(Chem.INDICATORS[S.ind].before[0], Chem.INDICATORS[S.ind].before[1])} → ${tr(Chem.INDICATORS[S.ind].after[0], Chem.INDICATORS[S.ind].after[1])}</p>`;
  return `
    <div class="card-h"><h3>${icon('flask')} ${T('Setup')}</h3><span class="chip c"><b class="num">${[S.burette, S.sample, S.indAdded].filter(Boolean).length}</b>/3</span></div>
    <div class="pair-tags"><span>${T('Strong acid')}</span>⇄<span>${T('Strong base')}</span></div>
    ${prep(1, S.burette, T('Burette solution'), `<p class="muted">${T('Choose the solution of known concentration')}</p>
      <div class="sol-pick"><button class="sol on" data-sol="hcl"><b>HCl</b><small>${T('Acid · 0.100 M')}</small>${icon('check')}</button><button class="sol" data-sol="naoh"><b>NaOH</b><small>${T('Base · Unknown')}</small></button></div>
      <p class="muted sm">${T('Includes clearing air bubbles and removing the funnel')}</p>`, ['fill', `${icon('plus')} ${T('Rinse and fill the burette')}`, T('Burette ready')], true)}
    ${prep(2, S.sample, T('Base sample in the flask'), `<div class="kv"><span>${T('Volumetric pipette')}</span><b class="num">25.00 <small>mL</small></b></div>`, ['pipette', `${icon('drop')} ${T('Transfer sample with pipette')}`, T('Sample transferred')], S.burette)}
    ${prep(3, S.indAdded, `${T('Indicator')}`, indSel, ['indicator', `${icon('drop')} ${T('Add two drops')}`, T('Indicator added')], S.burette && S.sample)}
    <button class="btn lg block" data-act="start" ${S.burette && S.sample && S.indAdded && !S.demo ? '' : 'disabled'}>${icon('play')} ${T('Start titration')} ${icon('arrow', 'arr')}</button>`;
}
function deckFlow() {
  return `
    <div class="card-h"><h3>${icon('drop')} ${T('Burette controls')}</h3><span class="chip" id="cock-chip"><span class="dot"></span>${T('Stopcock closed')}</span></div>
    <div class="slider">
      <div class="slider-top"><label for="rate">${T('Flow rate')}</label><output id="rate-out">${f2(S.rate)} mL/s</output></div>
      <input class="rng" id="rate" type="range" min=".1" max="1.5" step=".05" value="${S.rate}" dir="ltr">
      <div class="slider-ends"><span>${T('Slow and precise')}</span><span>${tr('سريع', 'Fast')}</span></div>
    </div>
    <div class="flow-btns">
      <button class="btn lg" id="b-cock" data-act="cock" ${S.demo ? 'disabled' : ''}>${icon('play')} <span>${T('Open stopcock')}</span></button>
      <button class="btn ink lg" data-act="drop" ${S.demo ? 'disabled' : ''}>${icon('drop')} <span>${T('One drop')}<small class="mono">0.05 mL</small></span></button>
    </div>
    <p class="keys"><span class="kbd">Space</span> ${T('One drop')} · <span class="kbd">F</span> ${tr('المحبس', 'Stopcock')} · <span class="kbd">S</span> ${tr('تقليب', 'Swirl')} · <span class="kbd">R</span> ${tr('سجّل', 'Record')}</p>
    <div class="flow-opts">
      <label class="tgl"><input type="checkbox" id="auto-swirl" ${S.autoSwirl ? 'checked' : ''}><span class="sw"></span>${T('Auto-swirl')}</label>
      <button class="btn soft sm" data-act="rinse" ${S.demo ? 'disabled' : ''}>${icon('swirl')} ${T('Rinse flask walls')}</button>
    </div>
    <p class="muted sm">${mode() === 'learn' ? T('Training mode slows the flow near the endpoint. Close the stopcock and record the reading yourself.') : TP('Training mode slows the flow near equivalence. Challenge mode')}</p>
    <button class="btn gold lg block" data-act="record" id="b-record">${icon('clip')} ${T('Reached the endpoint? Record the reading')} ${icon('arrow', 'arr')}</button>`;
}
function deckCalc() {
  const vol = S.recorded - Chem.INITIAL, expected = Chem.concentration(S.recorded);
  const v = Chem.verdict(vol, S.baseM);
  const title = v === 'precise' ? T('Well done!') : v === 'early' ? T('Before the endpoint') : T('Past the endpoint');
  const err = (expected - S.baseM) / S.baseM * 100;
  return `
    <div class="card-h"><h3>${icon('target')} ${T('Calculate concentration')}</h3><span class="chip ${v === 'precise' ? 'ok' : 'bad'}">${title}</span></div>
    <p class="muted">${T('Use your readings to find the unknown base concentration.')}</p>
    <div class="calc">
      <div class="calc-row"><span class="k">${T('① Acid volume')}</span><div class="eqn" dir="ltr">V = <b>${f2(S.recorded)}</b> − <b>${f2(Chem.INITIAL)}</b> = <b class="hl">${f2(vol)}</b> mL</div></div>
      <div class="calc-row"><span class="k">${T('② Base concentration')}</span><div class="eqn" dir="ltr">C<sub>b</sub> = (0.100 × <b>${f2(vol)}</b>) ÷ 25.00</div>
        <small class="muted">${T('The reaction has a 1 : 1 mole ratio')}</small></div>
    </div>
    <label class="field"><span>${T('What is the base concentration?')}</span>
      <div class="ans-row"><input class="input num" id="ans" inputmode="decimal" placeholder="0.000" ${S.checked ? 'disabled' : ''} value="${S.answer ?? ''}"><span class="unit">mol/L</span></div></label>
    <div class="row2">
      <button class="btn lg" data-act="check" ${S.checked ? 'disabled' : ''}>${icon('check')} ${T('Check my answer')}</button>
      <button class="link" data-act="reveal">${T('Show solution and assessment')}</button>
    </div>
    <div class="assess" id="assess" ${S.revealed ? '' : 'hidden'}>
      <div class="as-grid">
        <div><span>${T('Measured result')}</span><b class="num">${expected.toFixed(3)}</b><small>M</small></div>
        <div><span>${T('Reference concentration')}</span><b class="num">${S.baseM.toFixed(3)}</b><small>M</small></div>
        <div><span>${T('Relative error')}</span><b class="num">${err >= 0 ? '+' : ''}${err.toFixed(1)}%</b></div>
        <div><span>${T('Acid volume at equivalence')}</span><b class="num">${f2(eqV())}</b><small>mL</small></div>
      </div>
      <p class="as-verdict ${v}"><b>${T(['Accurate titration', 'Stopped early', 'Excess acid'][['precise', 'early', 'late'].indexOf(v)])}</b> · ${v === 'precise' ? TP('Your calculation and endpoint agree') : v === 'late' ? TP('Excess acid made') : TP('Stopping before neutralisation')}</p>
      <p class="muted sm">${icon('check')} ${T('Saved to trial history on this device')}</p>
    </div>
    <div class="row2 end">
      <button class="btn ghost" data-act="repeat">${icon('reset')} ${T('Repeat with the same sample')}</button>
      <button class="btn soft" data-act="new">${icon('sparkle')} ${T('New unknown sample')}</button>
    </div>`;
}

/* ======================= wiring ======================= */
function wire() {
  HL.seg(root.querySelector('#mode-seg'), v => { saved.tmode = v; HL.save(); if (S.started) resetTrial(true); else renderDeck(); paint(); HL.toast(v === 'learn' ? T('Learn') : T('Challenge')); });
  root.querySelector('#b-history').onclick = openHistory;
  root.querySelector('#b-guide').onclick = openGuide;
  root.querySelector('#b-demo').onclick = runDemo;
  root.querySelector('#b-particles').onclick = openParticles;
  root.querySelector('#b-swirl').onclick = swirl;
  root.querySelector('#b-lens').onclick = e => { S.lens = !S.lens; e.currentTarget.setAttribute('aria-pressed', S.lens); gsap.to('#lens', { opacity: S.lens ? 1 : 0, scale: S.lens ? 1 : .6, transformOrigin: '455px 150px', duration: .5, ease: 'back.out(2)' }); paint(); };
  root.querySelector('#b-full').onclick = () => { const b = root.querySelector('.bench'); b.requestFullscreen ? (document.fullscreenElement ? document.exitFullscreen() : b.requestFullscreen()) : null; };
  root.querySelector('#stepper').onclick = e => { const b = e.target.closest('button'); if (!b || b.disabled) return; const n = +b.dataset.s; if (n !== S.step) { S.step = n; renderDeck(); } };
  // stopcock: drag to turn (Draggable rotation)
  Draggable.create('#cock', { type: 'rotation', bounds: { minRotation: 0, maxRotation: 90 }, inertia: false,
    onDrag() { if (S.step !== 2 || S.demo) return; const open = this.rotation > 30; if (open !== S.flowing) setFlow(open, true); },
    onPress() { HL.sfx.tap(); }, onRelease() { gsap.to('#cock', { rotation: S.flowing ? 90 : 0, svgOrigin: '300 382.5', duration: .4, ease: 'back.out(2)' }); } });
  gsap.set('#cock', { svgOrigin: '300 382.5' });
  keyH = e => {
    if (e.target.closest('input,select,textarea') || S.demo) return;
    if (S.step === 2) {
      if (e.code === 'Space') { e.preventDefault(); act('drop'); }
      if (e.key === 'f' || e.key === 'F') act('cock');
      if (e.key === 'r' || e.key === 'R') act('record');
    }
    if (e.key === 's' || e.key === 'S') swirl();
  };
  addEventListener('keydown', keyH);
}
function wireDeck() {
  const d = root.querySelector('#deck');
  d.onclick = e => {
    const b = e.target.closest('[data-act],[data-ind],[data-sol]'); if (!b || b.disabled) return;
    if (b.dataset.ind) { S.ind = b.dataset.ind; HL.sfx.tap(); renderDeck(true); paint(); gsap.from(d.querySelector(`[data-ind=${S.ind}]`), { scale: .9, duration: .5, ease: 'elastic.out(1,.5)' }); return; }
    if (b.dataset.sol) { if (b.dataset.sol === 'naoh') { HL.sfx.bad(); b.classList.add('shake'); setTimeout(() => b.classList.remove('shake'), 450); mentor(TP('To find the base concentration, choose the HCl'), 'warn'); } return; }
    act(b.dataset.act, b);
  };
  const r = d.querySelector('#rate');
  if (r) { HL.fill(r); r.oninput = () => { S.rate = r.valueAsNumber; HL.fill(r); d.querySelector('#rate-out').textContent = f2(S.rate) + ' mL/s'; HL.sfx.tick(); }; }
  const as = d.querySelector('#auto-swirl'); if (as) as.onchange = () => { S.autoSwirl = as.checked; HL.sfx.tap(); if (as.checked) S.swirled = true; paint(); };
  const ans = d.querySelector('#ans'); if (ans) { ans.oninput = () => { S.answer = ans.value; }; ans.onkeydown = e => { if (e.key === 'Enter') act('check'); }; }
}

/* ======================= actions ======================= */
async function act(a, btn) {
  if (S.busy) return;
  switch (a) {
    case 'fill': S.busy = true; await animFill(); S.burette = true; S.busy = false; mentor(TP('The burette has been rinsed'), 'ok'); HL.sfx.ok(); renderDeck(); break;
    case 'pipette': if (!S.burette) return mentor(T('Prepare the burette before transferring the sample.'), 'warn');
      S.busy = true; await animPipette(); S.sample = true; S.busy = false; mentor(TP('A base-rinsed volumetric pipette'), 'ok'); HL.sfx.ok(); renderDeck(); break;
    case 'indicator': if (!S.burette || !S.sample) return mentor(T('Prepare the burette and transfer the base sample first.'), 'warn');
      S.busy = true; await animIndicator(); S.indAdded = true; S.busy = false;
      mentor(`${T('The setup is ready. The base is')} ${tr(Chem.INDICATORS[S.ind].before[0], Chem.INDICATORS[S.ind].before[1]).toLowerCase()}${T('. Now add the acid gradually.')}`, 'ok'); HL.sfx.ok(); renderDeck(); break;
    case 'start': S.started = true; S.step = 2; renderDeck(); mentor(TP('Open the stopcock. The acid concentration is known'));
      HL.award('t-first-start', 5, tr('أول معايرة!', 'First titration!'), btn); break;
    case 'cock': if (S.step !== 2) return; setFlow(!S.flowing); break;
    case 'drop': if (S.step !== 2) return; if (S.flowing) setFlow(false); addAcid(Chem.DROP); spawnDrop(); HL.haptic(); break;
    case 'rinse': if (S.water >= 20) return mentor(T('The flask walls have already been rinsed with 20 mL of distilled water.'), 'warn');
      S.water += 5; animRinse(); mentor(TP('The flask walls were rinsed with 5 mL'), 'ok'); paint(); break;
    case 'record': record(btn); break;
    case 'check': check(btn); break;
    case 'reveal': reveal(); break;
    case 'repeat': resetTrial(true); break;
    case 'new': resetTrial(false); break;
  }
  paint();
}
function setFlow(on, fromDrag) {
  if (on && reading() >= 50 - .001) return;
  S.flowing = on; HL.sfx.tap();
  if (!fromDrag) gsap.to('#cock', { rotation: on ? 90 : 0, svgOrigin: '300 382.5', duration: .45, ease: 'back.out(2.2)' });
  const b = root.querySelector('#b-cock');
  if (b) { b.classList.toggle('ink', on); b.innerHTML = `${icon(on ? 'pause' : 'play')} <span>${on ? T('Close stopcock') : T('Open stopcock')}</span>`; }
  if (on && S.added === 0) mentor(TP('Add acid and swirl. Each drop'));
  paint();
}
function addAcid(v) {
  const before = S.added;
  S.added = Math.min(Chem.CAPACITY, S.added + v);
  if (!S.autoSwirl) S.swirled = false;
  if (S.added >= Chem.CAPACITY) setFlow(false);
  if (Math.abs(S.added - pointV) >= .2 || v === Chem.DROP) { pointV = S.added; S.points.push([S.added, curPH()]); }
  return S.added - before;
}
function swirl() {
  if (!S.sample) return;
  S.swirled = true; HL.sfx.swish();
  gsap.timeline().to('#flask', { rotation: 7, svgOrigin: '300 544', duration: .14, ease: 'sine.inOut' })
    .to('#flask', { rotation: -7, duration: .22, repeat: 3, yoyo: true, ease: 'sine.inOut' }).to('#flask', { rotation: 0, duration: .3, ease: 'back.out(3)' });
  slosh = 1; paint();
}
let slosh = 0;
function record(btn) {
  if (!S.started || S.added <= 0) return mentor(T('Add some acid first.'), 'warn');
  if (S.flowing) setFlow(false);
  if (!S.swirled) return mentor(T('Swirl the flask before checking the colour and recording the reading.'), 'warn');
  S.recorded = reading(); S.step = 3; S.revealed = false; S.checked = false; S.answer = '';
  const v = Chem.verdict(S.added, S.baseM);
  mentor(v === 'precise' ? TP('Now calculate the volume') : v === 'early' ? TP('You stopped before the endpoint') : TP('You added acid past the endpoint'), v === 'precise' ? 'ok' : 'warn');
  HL.sfx.ok(); renderDeck(); paint();
  if (mode() === 'challenge') gsap.from('#cv-line', { drawSVG: '0%', duration: 1.4, ease: 'power2.inOut', delay: .3 });
}
function check(btn) {
  const inp = root.querySelector('#ans'), val = parseFloat(String(inp.value).replace(',', '.').replace('٫', '.'));
  if (!(val > 0)) { inp.classList.add('shake'); setTimeout(() => inp.classList.remove('shake'), 450); HL.sfx.bad(); return mentor(T('Enter a positive concentration in mol/L, such as 0.100.'), 'warn'); }
  const expected = Chem.concentration(S.recorded);
  const ok = Math.abs(val - expected) <= Math.max(.0006, expected * .006);
  if (!ok) { inp.classList.add('shake'); setTimeout(() => inp.classList.remove('shake'), 450); HL.sfx.bad(); HL.haptic('heavy'); return mentor(TP('Subtract the initial reading from the final reading'), 'warn'); }
  S.checked = true; S.answer = val;
  mentor(T('Correct! You calculated the concentration from your reading.'), 'ok');
  HL.sfx.win(); HL.burstFrom(btn, { count: 110 }); HL.haptic('heavy');
  const v = Chem.verdict(S.added, S.baseM);
  HL.addXP(v === 'precise' ? 30 : 15, v === 'precise' ? T('Accurate titration') : tr('حساب صح', 'Correct calculation'), btn);
  if (v === 'precise') HL.award('t-precise', 25, tr('ستيكر: إيد جرّاح', 'Sticker: Surgeon hands'));
  if (mode() === 'challenge' && v === 'precise') HL.award('t-challenge', 40, tr('ستيكر: بطل التحدّي', 'Sticker: Challenge hero'));
  reveal(true);
}
function reveal(fromCheck) {
  if (S.revealed) return;
  S.revealed = true;
  const vol = S.recorded - Chem.INITIAL, expected = Chem.concentration(S.recorded);
  saved.trials.unshift({ t: Date.now(), acid: +vol.toFixed(2), conc: +expected.toFixed(4), ref: S.baseM, verdict: Chem.verdict(vol, S.baseM), mode: mode(), ind: S.ind, code: S.code, solved: !!fromCheck });
  saved.trials = saved.trials.slice(0, 60); HL.save();
  root.querySelector('#hist-n').textContent = saved.trials.length;
  renderDeck(true);
  const as = root.querySelector('#assess');
  if (as && !HL.RM) { gsap.from(as, { height: 0, opacity: 0, duration: .6, ease: 'expo.out' }); gsap.from(as.querySelectorAll('.as-grid > div'), { y: 20, opacity: 0, rotation: -3, duration: .6, ease: 'back.out(2)', stagger: .07, delay: .15 }); }
  paint();
}
function resetTrial(same) {
  const base = same ? S.baseM : Chem.newSample(S.baseM), lens = S.lens;
  S = fresh(base); S.lens = lens; pointV = -1; slowSaid = false;
  root.querySelector('#s-code').textContent = S.code;
  gsap.fromTo('#s-code', { scrambleText: { text: '----', chars: '0123456789' } }, { scrambleText: { text: S.code, chars: 'AB0123456789' }, duration: .8 });
  gsap.set('#cock', { rotation: 0 }); root.querySelector('#drops').innerHTML = '';
  mentor(TP('To find the concentration of the base, start by adding acid'));
  renderDeck(); paint(true);
}

/* ======================= animations ======================= */
function animFill() {
  const liq = root.querySelector('#bur-liq');
  const top = 50 + Chem.INITIAL * 6;
  HL.sfx.swish();
  return gsap.timeline()
    .to('#funnel', { opacity: 1, y: 0, duration: .3 })
    .fromTo(liq, { attr: { y: 362, height: 0 } }, { attr: { y: 40, height: 322 }, duration: 1.1, ease: 'power1.inOut' })
    .to(liq, { attr: { y: top, height: 362 - top }, duration: .6, ease: 'power2.out' })
    .to('#funnel', { opacity: 0, y: -20, duration: .35 }, '-=.2')
    .fromTo('#co-acid', { scale: .6, opacity: 0 }, { scale: 1, opacity: 1, transformOrigin: '0 50%', duration: .6, ease: 'back.out(2.5)' }, '-=.2')
    .then();
}
function animPipette() {
  const L = root.querySelector('#pip-liq');
  return gsap.timeline()
    .fromTo('#pip', { opacity: 0, x: 220, y: -60 }, { opacity: 1, x: 0, y: 0, duration: .8, ease: 'power3.out' })
    .to('#pip', { y: 30, duration: .3 })
    .call(() => { S.sample = true; paint(); slosh = 1; })
    .to(L, { attr: { height: 0, y: 396 }, duration: 1.1, ease: 'power1.in' }, '<')
    .to('#pip', { x: 220, y: -80, opacity: 0, duration: .6, ease: 'power3.in' })
    .set(L, { attr: { height: 134, y: 262 } })
    .fromTo('#co-base', { scale: .6, opacity: 0 }, { scale: 1, opacity: 1, transformOrigin: '100% 50%', duration: .6, ease: 'back.out(2.5)' }, '-=.3')
    .then();
}
function animIndicator() {
  const tl = gsap.timeline().fromTo('#dropper', { opacity: 0, x: 140, y: 80 }, { opacity: 1, x: 0, y: 0, duration: .6, ease: 'power3.out' });
  for (let i = 0; i < 2; i++) tl.call(() => spawnDrop(S.ind === 'phenolphthalein' ? '#f4a3c9' : '#5aa0e8', 420)).to({}, { duration: .4 });
  tl.call(() => { S.indAdded = true; paint(); slosh = 1; }).to('#dropper', { opacity: 0, x: 140, y: 60, duration: .5, ease: 'power3.in' });
  return tl.then();
}
function animRinse() {
  const g = root.querySelector('#drops');
  for (let i = 0; i < 10; i++) {
    const c = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    c.setAttribute('r', 2.4); c.setAttribute('class', 'water'); c.setAttribute('cx', 288 + Math.random() * 24); c.setAttribute('cy', 426); g.appendChild(c);
    gsap.to(c, { attr: { cy: 520, cx: (i % 2 ? 250 : 350) }, duration: .7 + Math.random() * .3, delay: i * .05, ease: 'power2.in', onComplete: () => c.remove() });
  }
  HL.sfx.swish(); slosh = 1;
}
function spawnDrop(color, toY) {
  const g = root.querySelector('#drops'); if (!g) return;
  const c = document.createElementNS('http://www.w3.org/2000/svg', 'ellipse');
  c.setAttribute('cx', 300); c.setAttribute('cy', 414); c.setAttribute('rx', 2.8); c.setAttribute('ry', 3.8);
  c.setAttribute('class', 'drop'); if (color) c.style.fill = color; g.appendChild(c);
  const y = toY || surfaceY();
  HL.sfx.drop();
  gsap.to(c, { attr: { cy: y }, duration: Math.max(.18, (y - 414) / 420), ease: 'power2.in', onComplete: () => {
    c.remove(); slosh = Math.min(1, slosh + .35);
    const r = document.createElementNS('http://www.w3.org/2000/svg', 'ellipse');
    r.setAttribute('cx', 300); r.setAttribute('cy', y); r.setAttribute('rx', 2); r.setAttribute('ry', .8); r.setAttribute('class', 'ripple'); g.appendChild(r);
    gsap.to(r, { attr: { rx: 22, ry: 4 }, opacity: 0, duration: .6, ease: 'power2.out', onComplete: () => r.remove() });
  } });
}
function surfaceY() {
  const vol = (S.sample ? 25 : 0) + S.added + S.water;
  return 544 - Math.min(1, vol / 125) * 92;
}

/* ======================= loop ======================= */
function loop(now) {
  const dt = Math.min(.05, (now - last) / 1000); last = now;
  if (S.flowing && S.step === 2) {
    let r = S.rate;
    const left = eqV() - S.added;
    if ((mode() === 'learn' || S.demo) && left < 1.2 && left > -0.6) {
      r = Math.min(r, S.demo ? .05 : .06);
      if (!slowSaid && !S.demo) { slowSaid = true; mentor(TP('You are close. Training mode has slowed the flow')); }
    }
    addAcid(r * dt);
    dropAcc += dt; const every = Math.max(.07, Chem.DROP / r);
    if (dropAcc >= every) { dropAcc = 0; spawnDrop(); }
    if (S.demo && S.indAdded && Chem.atEndpoint(curPH(), S.ind)) { setFlow(false); S.demo = false; S.swirled = true; mentor(T('Complete. Record the reading and calculate the result.'), 'ok'); renderDeck(); HL.sfx.win(); }
    paint();
  }
  // flask wave + bubbles
  slosh *= .97;
  const wave = root.querySelector('#fl-wave');
  if (wave && (S.sample || S.water)) {
    const y = surfaceY(), t = now / 400, a = 1.2 + slosh * 5; let d = `M220 ${y + 6}`;
    for (let x = 220; x <= 380; x += 8) d += ` L${x} ${(y + Math.sin(x / 11 + t) * a + Math.sin(x / 6 - t * 1.4) * a * .4).toFixed(1)}`;
    wave.setAttribute('d', d + ' L380 560 L220 560Z');
    bubAcc += dt * (S.flowing ? 10 : 1.2);
    if (bubAcc > 1) { bubAcc = 0; bubble(y); }
  }
  raf = requestAnimationFrame(loop);
}
function bubble(top) {
  const g = root.querySelector('#fl-bub'); if (!g || HL.RM) return;
  const c = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
  const x = 260 + Math.random() * 80; c.setAttribute('cx', x); c.setAttribute('cy', 540); c.setAttribute('r', 1 + Math.random() * 2); c.setAttribute('class', 'bub'); g.appendChild(c);
  gsap.to(c, { attr: { cy: top + 4, cx: x + (Math.random() - .5) * 12 }, opacity: 0, duration: 1.4 + Math.random(), ease: 'power1.out', onComplete: () => c.remove() });
}

/* ======================= paint (state → UI) ======================= */
function paint(init) {
  if (!root || !root.isConnected) return;
  const $ = s => root.querySelector(s);
  const ph = curPH(), col = Chem.colour(ph, S.ind, S.indAdded), chal = mode() === 'challenge' && S.recorded == null;
  // burette
  const liq = $('#bur-liq');
  if (S.burette && !S.busy) { const top = 50 + reading() * 6; liq.setAttribute('y', top); liq.setAttribute('height', 362 - top); $('#bur-men').setAttribute('d', `M290 ${top} Q300 ${top + 5} 310 ${top}`); }
  else if (!S.burette && !S.busy) { liq.setAttribute('y', 362); liq.setAttribute('height', 0); $('#bur-men').setAttribute('d', ''); }
  if (init && !S.burette) gsap.set(['#co-acid', '#co-base'], { opacity: 0 });
  // flask liquid
  const fl = $('#fl-liq'), wave = $('#fl-wave');
  const show = S.sample || S.water > 0;
  const y = surfaceY();
  fl.setAttribute('y', y + 4); fl.setAttribute('height', show ? 560 - y : 0);
  const fillC = S.sample ? col.color : '#cfe7ee', op = S.sample ? Math.max(.3, col.opacity) : .25;
  gsap.to([fl, wave], { attr: { fill: fillC }, opacity: show ? op : 0, duration: .5, overwrite: 'auto' });
  if (!show) wave.setAttribute('d', '');
  // streak when not swirled
  $('#fl-streak').setAttribute('opacity', 0);
  // lens
  if (S.lens) {
    const r = S.burette ? reading() : 0, cy = 150, k = 22; let inner = '';
    for (let v = Math.floor((r - 3) * 10) / 10; v <= r + 3; v = +(v + .1).toFixed(1)) {
      const yy = cy + (v - r) * k; const big = Math.abs(v * 10 % 10) < .01, mid = Math.abs(v * 10 % 5) < .01;
      inner += `<line x1="${big ? 405 : mid ? 415 : 422}" x2="440" y1="${yy}" y2="${yy}" class="lt"/>`;
      if (big && v >= 0 && v <= 50) inner += `<text x="398" y="${yy + 4}" class="lnum">${v.toFixed(0)}</text>`;
    }
    if (S.burette) inner += `<rect x="440" y="${cy}" width="60" height="120" class="lacid"/><path d="M440 ${cy - 2} Q470 ${cy + 12} 500 ${cy - 2}" class="lmen"/><line x1="392" x2="520" y1="${cy + 5}" y2="${cy + 5}" class="leye"/>`;
    $('#lens-in').innerHTML = inner;
    $('#lens-t').textContent = S.burette ? T('Reading: %1 mL at the bottom of the meniscus', f2(reading())) : T('Fill the burette before reading the liquid level.');
  }
  // flask state footer
  $('#fs-dot').style.background = S.sample ? col.color : 'var(--line)';
  $('#fs-label').textContent = !S.sample ? T('Flask ready for sample') : !S.swirled ? T('Swirl the flask') : tr(col.label[0], col.label[1]);
  $('#b-swirl').classList.toggle('pulse', S.sample && !S.swirled);
  // readings
  HL.count($('#r-vol'), S.added, 2, .25);
  $('#r-init').textContent = S.burette ? f2(Chem.INITIAL) : '—';
  $('#r-cur').textContent = S.burette ? f2(reading()) : '—';
  $('#r-chip').innerHTML = S.flowing ? `<span class="dot live"></span>${T('Stopcock open')}` : T('Stopcock closed');
  $('#r-chip').className = 'chip ' + (S.flowing ? 'c' : '');
  const phTxt = !S.sample ? 'pH —' : chal ? 'pH ?' : 'pH ' + ph.toFixed(2);
  $('#r-ph').textContent = phTxt;
  const phs = !S.sample ? T('Before adding the sample') : chal ? T('Watch the indicator') : !S.swirled ? T('Swirl the flask') : Math.abs(ph - 7) < .5 ? T('Near neutral') : ph > 7 ? T('Basic solution') : T('Acidic solution');
  $('#r-phs').textContent = phs;
  gsap.to('#r-thumb', { left: (S.sample && !chal ? ph / 14 * 100 : 50) + '%', opacity: S.sample && !chal ? 1 : .3, duration: .5, ease: 'elastic.out(1,.6)' });
  // deck live bits
  const cc = $('#cock-chip'); if (cc) { cc.innerHTML = `<span class="dot ${S.flowing ? 'live' : ''}"></span>${S.flowing ? T('Stopcock open') : T('Stopcock closed')}`; cc.className = 'chip ' + (S.flowing ? 'c' : ''); }
  const rb = $('#b-record'); if (rb) rb.disabled = !S.started || S.added <= 0 || S.demo;
  // curve
  drawCurve(chal);
  // note
  $('#lab-note').textContent = S.ind === 'phenolphthalein' ? TP('The base is in the flask and the acid is in the burette') : TP('Bromothymol blue is blue in base');
  // mentor default
  if (init) mentor(TP('To find the concentration of the base, start by adding acid'));
  else autoMentor(ph);
}
let lastAuto = '';
function autoMentor(ph) {
  if (S.step !== 2 || S.demo || !S.started) return;
  let m = '';
  if (S.indAdded && Chem.atEndpoint(ph, S.ind) && S.added > 0) m = S.ind === 'phenolphthalein' ? TP('The pink has disappeared!') : TP('The solution is green near neutrality');
  else if (!S.swirled && S.added > 0) m = T('Acid has been added. Swirl the flask before checking the colour.');
  else if (S.flowing && !slowSaid) m = TP('Watch the colour. Close the stopcock');
  if (m && m !== lastAuto) { lastAuto = m; mentor(m, m.includes(T('The pink has disappeared!').slice(0, 6)) ? 'ok' : ''); }
}
function drawCurve(locked) {
  const $ = s => root.querySelector(s);
  const X = v => 36 + v / 50 * 274, Y = p => 176 - p / 14 * 164;
  const band = Chem.INDICATORS[S.ind].range.split('–').map(Number);
  $('#cv-band').setAttribute('y', Y(band[1])); $('#cv-band').setAttribute('height', Y(band[0]) - Y(band[1]));
  $('#curve-lock').classList.toggle('on', locked);
  $('#curve-svg').classList.toggle('blur', locked);
  const pts = S.sample ? [[0, Chem.pH(0, S.baseM, S.water)], ...S.points] : [];
  $('#cv-line').setAttribute('d', pts.length ? 'M' + pts.map(([v, p]) => `${X(v).toFixed(1)} ${Y(p).toFixed(1)}`).join(' L') : '');
  const h = $('#cv-head');
  if (pts.length) { const [v, p] = pts[pts.length - 1]; h.setAttribute('cx', X(v)); h.setAttribute('cy', Y(p)); } else { h.setAttribute('cx', -20); }
  const eq = $('#cv-eq');
  if (S.recorded != null) { eq.setAttribute('x1', X(S.recorded - Chem.INITIAL)); eq.setAttribute('x2', X(S.recorded - Chem.INITIAL)); eq.setAttribute('opacity', 1);
    $('#cv-dots').innerHTML = `<circle cx="${X(S.recorded - Chem.INITIAL)}" cy="${Y(Chem.pH(S.recorded - Chem.INITIAL, S.baseM, S.water))}" r="6" class="rec"/>`; }
  else { eq.setAttribute('opacity', 0); $('#cv-dots').innerHTML = ''; }
}

/* ======================= mentor ======================= */
let mentorText = '';
function mentor(text, tone = '') {
  if (!root) return; const p = root.querySelector('#mentor-t'), box = root.querySelector('#mentor');
  if (!p || text === mentorText) return; mentorText = text;
  box.className = 'mentor' + (tone ? ' tone-' + tone : '');
  p.textContent = text;
  if (!HL.RM) { gsap.fromTo(box, { scale: .97, rotation: tone === 'warn' ? -1 : 0 }, { scale: 1, rotation: 0, duration: .6, ease: 'elastic.out(1,.5)' });
    gsap.fromTo(box.querySelector('.av'), { rotation: -6 }, { keyframes: { rotation: [-6, -18, 6, -6] }, duration: .6 });
    gsap.from(p, { opacity: 0, y: 6, duration: .35 }); }
}

/* ======================= demo ======================= */
async function runDemo() {
  if (S.demo) return;
  if (S.started || S.burette) resetTrial(true);
  S.demo = true; saved.tmode = saved.tmode; mentor(T('Worked demonstration. Watch the burette level and colour change. The flow stops at the first endpoint.'));
  renderDeck(true);
  await animFill(); S.burette = true; paint();
  await animPipette(); S.sample = true; paint();
  await animIndicator(); S.indAdded = true; S.started = true; S.step = 2; S.rate = 1.2; renderDeck(); paint();
  setTimeout(() => { if (S.demo) setFlow(true); }, 600);
}

/* ======================= modals ======================= */
function openHistory() {
  const rows = saved.trials;
  const html = `<span class="eyebrow" data-in>${T('Trial history')}</span><h2 class="h2" data-in>${T('Trial history')}</h2>
    <p class="muted" data-in>${rows.length ? `<b class="num">${rows.length}</b> ${T('trial(s) saved on this device')}` : T('Complete a titration and check your calculation to see it here.')}</p>
    ${rows.length ? `<div class="tw" data-in><table class="tbl"><thead><tr><th>#</th><th>${tr('العيّنة', 'Sample')}</th><th>${T('Acid mL')}</th><th>${T('Concentration M')}</th><th>${T('Reference concentration')}</th><th></th></tr></thead><tbody>
      ${rows.map((r, i) => `<tr><td class="n">${rows.length - i}</td><td class="mono">${r.code || '—'}</td><td class="n">${r.acid.toFixed(2)}</td><td class="n">${r.conc.toFixed(3)}</td><td class="n">${r.ref.toFixed(3)}</td>
        <td><span class="chip ${r.verdict === 'precise' ? 'ok' : 'bad'}">${T(['Accurate titration', 'Stopped early', 'Excess acid'][['precise', 'early', 'late'].indexOf(r.verdict)])}</span></td></tr>`).join('')}
      </tbody></table></div><p class="muted sm" data-in>${TP('Repeat with the same sample to obtain concordant readings')}</p>
      <div class="row2" data-in><button class="btn" id="csv">${icon('download')} ${T('Download CSV')}</button><button class="btn ghost" id="clr">${icon('reset')} ${tr('امسح السجل', 'Clear history')}</button></div>`
    : `<div class="empty" data-in><img src="assets/lab-logo.png" alt=""><b>${T('Ready for your first trial?')}</b></div>`}`;
  const m = HL.modal(html);
  if (!HL.RM) gsap.from(m.el.querySelectorAll('tbody tr'), { x: saved.lang === 'ar' ? 30 : -30, opacity: 0, stagger: .04, duration: .5, ease: 'expo.out', delay: .2 });
  m.el.querySelector('#csv')?.addEventListener('click', () => {
    const csv = 'trial,sample,acid_mL,concentration_M,reference_M,verdict,mode,indicator,date\n' + rows.map((r, i) => [rows.length - i, r.code, r.acid, r.conc, r.ref, r.verdict, r.mode, r.ind, new Date(r.t).toISOString()].join(',')).join('\n');
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' })); a.download = 'heroes-lab-titrations.csv'; a.click();
  });
  m.el.querySelector('#clr')?.addEventListener('click', () => { saved.trials = []; HL.save(); root.querySelector('#hist-n').textContent = 0; m.close(); });
}
function openGuide() {
  const steps = [['Prepare the apparatus:', 'Rinse the burette with distilled water'], ['Transfer the sample:', 'Rinse the pipette with base'], ['Add two drops of indicator:', 'Phenolphthalein is pink in base'], ['Titrate gradually:', 'Swirl continuously'], ['Read and calculate:', 'Read the bottom of the meniscus at eye level']];
  const html = `<span class="eyebrow" data-in>${T('Titration guide')}</span>
    <h2 class="h2" data-in>${T('Titration from the first drop to the final calculation')}</h2>
    <p class="lede" data-in>${T('Find the unknown concentration of')} <b>NaOH</b> ${T('in')} <b>25.00 mL</b> ${T('using')} <b>HCl 0.100 M</b> ${T('in the burette.')}</p>
    <ol class="guide" data-in>${steps.map(([h, b], i) => `<li><span class="gn">${i + 1}</span><div><b>${T(h)}</b><p>${TP(b)}</p></div></li>`).join('')}</ol>
    <div class="g2" data-in>
      <div class="card"><h4>${T('Endpoint and equivalence point')}</h4><p>${TP('At equivalence, the amounts match')}</p></div>
      <div class="card"><h4>${T('About the model')}</h4><p>${TP('The model uses fully dissociated')}</p><p class="muted sm">${TP('Training mode slows the flow near equivalence. Challenge mode')}</p></div>
    </div>
    <div class="refs" data-in><span class="k">${T('Scientific references')}</span>
      <a href="https://openstax.org/books/chemistry/pages/14-7-acid-base-titrations" target="_blank" rel="noopener">${icon('link')} OpenStax · Acid–Base Titrations</a>
      <a href="https://edu.rsc.org/concentration-of-solutions-and-titration/titrating-sodium-hydroxide-with-hydrochloric-acid/697.article" target="_blank" rel="noopener">${icon('link')} RSC · Titrating NaOH with HCl</a>
      <a href="https://www.ch.ic.ac.uk/rzepa/aptonge/mdl/indi/indicator.html" target="_blank" rel="noopener">${icon('link')} Imperial College · Indicators</a></div>
    <button class="btn block" data-close>${icon('back')} ${T('Back to the lab')}</button>`;
  const m = HL.modal(html, { cls: 'wide' });
  m.el.querySelector('[data-close]').onclick = m.close;
  if (!HL.RM) gsap.from(m.el.querySelectorAll('.guide li'), { y: 24, opacity: 0, duration: .6, ease: 'back.out(1.8)', stagger: .07, delay: .25 });
}
function openParticles() {
  const nB = S.sample ? Chem.SAMPLE * S.baseM : 0, nA = Chem.ACID_M * S.added;
  const oh = Math.max(0, nB - nA), h = Math.max(0, nA - nB);
  const scale = 14 / Math.max(.0001, Chem.SAMPLE * .136);
  const cnt = { oh: Math.round(oh * scale), h3o: Math.round(h * scale), na: Math.round(nB * scale), cl: Math.round(Math.min(nA, nB * 2) * scale), w: Math.round(Math.min(nA, nB) * scale) };
  const txt = !S.sample ? T('The flask has no base yet. Transfer a sample to observe the reaction.') :
    Math.abs(nA - nB) < 1e-5 ? TP('At equivalence, the moles of acid') : nA < nB ? T('Before equivalence, excess hydroxide keeps the solution basic.') : T('After equivalence, excess acid makes the solution acidic.');
  const html = `<span class="eyebrow" data-in>${T('View particles')}</span><h2 class="h2" data-in>${T('What happens inside the flask?')}</h2>
    <div class="ion-eq" dir="ltr" data-in><span class="ion h3o">H₃O⁺</span><small>${T('From acid')}</small><b>+</b><span class="ion oh">OH⁻</span><small>${T('From base')}</small><b>→</b><span class="ion w">2 H₂O</span></div>
    <div class="ion-box" id="ion-box" data-in role="img" aria-label="${T('Diagram of the reaction between hydronium and hydroxide ions')}"></div>
    <div class="ion-legend" data-in><span><i class="ion oh"></i>OH⁻ <b>${cnt.oh}</b></span><span><i class="ion h3o"></i>H₃O⁺ <b>${cnt.h3o}</b></span><span><i class="ion na"></i>Na⁺</span><span><i class="ion cl"></i>Cl⁻</span><span><i class="ion w"></i>H₂O</span></div>
    <p class="lede" data-in>${txt}</p><p class="muted sm" data-in>${TP('One mole of hydronium reacts')}</p><p class="muted sm" data-in>${T('The diagram illustrates the reaction. It does not count individual ions.')}</p>`;
  const m = HL.modal(html, { cls: 'wide' });
  const box = m.el.querySelector('#ion-box');
  const add = (k, n) => { for (let i = 0; i < n; i++) { const e = document.createElement('i'); e.className = 'ion ' + k; e.textContent = { oh: 'OH⁻', h3o: 'H₃O⁺', na: 'Na⁺', cl: 'Cl⁻', w: 'H₂O' }[k]; e.style.left = (4 + Math.random() * 86) + '%'; e.style.top = (6 + Math.random() * 78) + '%'; box.appendChild(e); } };
  add('w', Math.min(cnt.w, 18)); add('na', Math.min(cnt.na, 12)); add('cl', Math.min(cnt.cl, 12)); add('oh', Math.min(cnt.oh, 16)); add('h3o', Math.min(cnt.h3o, 16));
  if (!HL.RM) { const ions = box.querySelectorAll('.ion'); gsap.from(ions, { scale: 0, duration: .5, ease: 'back.out(3)', stagger: .015, delay: .2 });
    ions.forEach(el => gsap.to(el, { x: () => gsap.utils.random(-14, 14), y: () => gsap.utils.random(-12, 12), duration: () => gsap.utils.random(1.4, 2.6), repeat: -1, yoyo: true, ease: 'sine.inOut' })); }
}
})();
