/* Heroes Lab — chapter motion layer. Event-delegated so it survives app re-renders. */
(() => {
  const FX = window.HeroesFX; if (!FX) return;
  const logo = document.currentScript?.dataset.logo || '../lab-logo-cutout.png';
  function boot() {
    const b = document.body;
    const field = document.createElement('canvas'); field.id = 'bg-field'; b.prepend(field);
    const glow = document.createElement('div'); glow.className = 'cursor-glow'; b.prepend(glow);
    const prog = document.createElement('div'); prog.className = 'hx-progress'; b.appendChild(prog);
    FX.field(field); FX.glow(glow);
    FX.transitions('a.experiment-link[href]:not([href^="#"]), a.brand[href], a[data-wipe]', logo);

    // scroll progress
    const onScroll = () => { const h = document.documentElement.scrollHeight - innerHeight; prog.style.setProperty('--p', h > 0 ? scrollY / h : 0); };
    addEventListener('scroll', onScroll, { passive: true }); onScroll();

    // delegated spotlight + tilt on cards / switcher
    const TILT = '.card-grid>*, .experiment-link';
    document.addEventListener('pointermove', e => {
      const el = e.target.closest?.(TILT); if (!el) return;
      const r = el.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      el.style.setProperty('--sx', x * 100 + '%'); el.style.setProperty('--sy', y * 100 + '%');
      if (FX.fine && !FX.RM && el.matches('.card-grid>*')) {
        if (!el.querySelector(':scope>.hx-spot')) { const s = document.createElement('i'); s.className = 'hx-spot'; el.appendChild(s); if (getComputedStyle(el).position === 'static') el.style.position = 'relative'; }
        el.style.transform = `perspective(900px) rotateX(${(.5 - y) * 7}deg) rotateY(${(x - .5) * 7}deg) translateY(-4px)`;
      }
    });
    document.addEventListener('pointerout', e => {
      const el = e.target.closest?.('.card-grid>*'); if (el && !el.contains(e.relatedTarget)) el.style.transform = '';
    });

    // hero parallax (equilibrium)
    document.addEventListener('pointermove', e => {
      const art = document.querySelector('.hero-art'); if (!art || FX.RM) return;
      art.style.setProperty('--px', ((e.clientX / innerWidth) - .5) * -18 + 'px');
      art.style.setProperty('--py', ((e.clientY / innerHeight) - .5) * -12 + 'px');
    });

    // ripple on every button
    document.addEventListener('pointerdown', e => {
      const btn = e.target.closest?.('.button, .pick, button'); if (!btn || btn.disabled || FX.RM) return;
      const r = btn.getBoundingClientRect(), d = Math.max(r.width, r.height);
      const s = document.createElement('span'); s.className = 'hx-ripple';
      s.style.cssText = `width:${d}px;height:${d}px;left:${e.clientX - r.left - d / 2}px;top:${e.clientY - r.top - d / 2}px`;
      if (getComputedStyle(btn).position === 'static') btn.style.position = 'relative';
      btn.style.overflow = 'hidden'; btn.appendChild(s); setTimeout(() => s.remove(), 650);
    });

    // celebrate success states (polled, cheap; no DOM-mutating observers)
    const seen = new WeakSet();
    setInterval(() => {
      document.querySelectorAll('.status.balanced, .feedback.correct, .feedback.good, .locked-result, .result-section .precise, [data-result="precise"]').forEach(el => {
        if (seen.has(el) || !el.offsetParent) return; seen.add(el);
        const r = el.getBoundingClientRect(); FX.burst(r.left + r.width / 2, r.top + r.height / 2, { count: 50 });
      });
    }, 500);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
