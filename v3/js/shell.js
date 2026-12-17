/* Heroes Lab v3 — app shell: top bar, mobile tab bar, footer, language / Night Lab / sound */
(() => {
'use strict';
const NAV = () => [
  ['/', 'home', tr('الرئيسية', 'Home')],
  ['/titration', 'flask', tr('التحليل الكيميائي', 'Chemical Analysis')],
  ['/equilibrium', 'scale', tr('الاتزان الكيميائي', 'Chemical Equilibrium')],
  ['/journey', 'trophy', tr('رحلتي', 'My Journey')],
];
const top = () => document.getElementById('shell-top');
const foot = () => document.getElementById('shell-foot');

function render() {
  const nav = NAV();
  top().innerHTML = `
  <header class="topbar" id="topbar">
    <a class="brand" href="#/" aria-label="${tr('معمل البطل، الرئيسية', 'Heroes Lab, home')}">
      <img src="assets/lab-logo.png" alt="" width="46" height="51">
      <span><b>${tr('معمل البطل', 'Heroes Lab')}</b><small>FOR HEROES ONLY</small></span>
    </a>
    <nav class="nav" aria-label="${tr('أقسام المعمل', 'Lab sections')}">
      <span class="pill" aria-hidden="true"></span>
      ${nav.map(([p, i, l]) => `<a href="#${p}" data-path="${p}">${icon(i)}<span>${l}</span></a>`).join('')}
    </nav>
    <div class="tools">
      <a class="xp" href="#/journey" title="XP"><i>★</i><span data-xp>0</span></a>
      <button class="tbtn lang" id="t-lang" lang="${saved.lang === 'ar' ? 'en' : 'ar'}">${saved.lang === 'ar' ? 'EN' : 'ع'}</button>
      <button class="tbtn" id="t-night" aria-pressed="${saved.night}" aria-label="Night Lab" title="Night Lab">${icon(saved.night ? 'sun' : 'moon')}</button>
      <button class="tbtn" id="t-sound" aria-pressed="${saved.sound}" aria-label="${tr('الصوت', 'Sound')}">${icon(saved.sound ? 'sound' : 'mute')}</button>
    </div>
  </header>
  <nav class="tabbar" aria-label="${tr('أقسام المعمل', 'Lab sections')}">
    ${nav.map(([p, i, l]) => `<a href="#${p}" data-path="${p}">${icon(i)}<span>${l.split(' ')[0]}</span></a>`).join('')}
  </nav>`;
  foot().innerHTML = `
  <footer class="foot">
    <span>${tr('محاكاة تعليمية · محاليل مثالية عند 25°C', 'Educational simulation · Ideal solutions at 25°C')}</span>
    <span><a href="https://openstax.org/books/chemistry-2e/pages/13-3-shifting-equilibria-le-chateliers-principle" target="_blank" rel="noopener">OpenStax</a> · <a href="https://openstax.org/books/chemistry/pages/14-7-acid-base-titrations" target="_blank" rel="noopener">${tr('المراجع العلمية', 'Scientific references')}</a></span>
    <span class="sig"><img src="assets/dr-nasser-logo.png" alt="Dr Nasser Elbatal"><span dir="ltr">powered by <b>Dr Nasser Elbatal</b></span></span>
  </footer>`;
  HL.renderXP(false);
  wire();
}

function wire() {
  const tb = document.getElementById('topbar');
  addEventListener('scroll', () => tb.classList.toggle('scrolled', scrollY > 8), { passive: true });
  document.getElementById('t-lang').onclick = () => {
    saved.lang = saved.lang === 'ar' ? 'en' : 'ar'; HL.save(); HL.applyLang(); HL.sfx.tap();
    render(); HL.route();
  };
  document.getElementById('t-sound').onclick = e => {
    saved.sound = !saved.sound; HL.save(); e.currentTarget.innerHTML = icon(saved.sound ? 'sound' : 'mute');
    e.currentTarget.setAttribute('aria-pressed', saved.sound); HL.sfx.ok();
  };
  document.getElementById('t-night').onclick = e => toggleNight(e);
  HL.magnetic(tb);
}

function toggleNight(e) {
  const btn = e.currentTarget, r = btn.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
  const apply = () => {
    saved.night = !saved.night; HL.save();
    document.body.classList.toggle('night', saved.night);
    document.querySelector('meta[name=theme-color]').content = saved.night ? '#0B1222' : '#F7F3EC';
    btn.innerHTML = icon(saved.night ? 'sun' : 'moon'); btn.setAttribute('aria-pressed', saved.night);
  };
  HL.sfx.swish();
  if (document.startViewTransition && !HL.RM) {
    const t = document.startViewTransition(apply);
    t.ready.then(() => document.documentElement.animate(
      { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${Math.hypot(innerWidth, innerHeight)}px at ${x}px ${y}px)`] },
      { duration: 750, easing: 'cubic-bezier(.7,0,.2,1)', pseudoElement: '::view-transition-new(root)' }));
  } else apply();
}

HL.shell = {
  update(route) {
    const path = '/' + (route.path.split('/')[1] || '');
    document.querySelectorAll('.nav a, .tabbar a').forEach(a => {
      const on = a.dataset.path === path || (a.dataset.path === '/' && path === '/');
      a.toggleAttribute('aria-current', false); if (on) a.setAttribute('aria-current', 'page');
    });
    const a = document.querySelector('.nav a[aria-current]'), pill = document.querySelector('.nav .pill');
    if (a && pill) {
      const first = !pill.dataset.on; pill.dataset.on = 1;
      gsap.to(pill, { x: a.offsetLeft - 5, width: a.offsetWidth, duration: first ? 0 : .7, ease: 'elastic.out(1,.72)' });
      gsap.set(pill, { left: 5 });
    }
  },
};

HL.boot = () => {
  document.body.classList.toggle('night', saved.night);
  render();
  HL.route();
  addEventListener('resize', () => { const c = HL.current(); c && HL.shell.update(c); });
};
})();
