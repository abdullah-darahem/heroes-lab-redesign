/* Heroes Lab — shared FX engine (v2). No dependencies. */
(() => {
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(pointer: fine)').matches;
  const FX = window.HeroesFX = {};

  /* ---------- molecular background field ---------- */
  FX.field = function (canvas, opts = {}) {
    if (!canvas || RM) return;
    const ctx = canvas.getContext('2d');
    const colors = opts.colors || ['255,77,99', '134,188,255'];
    let W, H, dpr, nodes = [], mouse = { x: -999, y: -999 };
    function size() {
      dpr = Math.min(2, devicePixelRatio || 1);
      W = canvas.width = innerWidth * dpr; H = canvas.height = innerHeight * dpr;
      const n = Math.round(Math.min(90, innerWidth * innerHeight / 16000));
      nodes = Array.from({ length: n }, (_, i) => ({
        x: Math.random() * W, y: Math.random() * H,
        vx: (Math.random() - .5) * .25 * dpr, vy: (Math.random() - .5) * .25 * dpr,
        r: (Math.random() * 1.6 + .6) * dpr, c: colors[i % colors.length], z: Math.random() * .7 + .3
      }));
    }
    addEventListener('resize', size); size();
    addEventListener('pointermove', e => { mouse.x = e.clientX * dpr; mouse.y = e.clientY * dpr; });
    const link = 130;
    (function loop() {
      ctx.clearRect(0, 0, W, H);
      for (const p of nodes) {
        p.x += p.vx * p.z; p.y += p.vy * p.z;
        const dx = p.x - mouse.x, dy = p.y - mouse.y, d = Math.hypot(dx, dy);
        if (d < 160 * dpr) { p.x += dx / d * .9; p.y += dy / d * .9; }
        if (p.x < 0) p.x = W; if (p.x > W) p.x = 0; if (p.y < 0) p.y = H; if (p.y > H) p.y = 0;
      }
      for (let i = 0; i < nodes.length; i++) for (let j = i + 1; j < nodes.length; j++) {
        const a = nodes[i], b = nodes[j], d = Math.hypot(a.x - b.x, a.y - b.y);
        if (d < link * dpr) {
          ctx.strokeStyle = `rgba(${a.c},${(1 - d / (link * dpr)) * .16})`;
          ctx.lineWidth = dpr * .7; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
        }
      }
      for (const p of nodes) {
        ctx.fillStyle = `rgba(${p.c},${.25 + p.z * .45})`;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r * p.z, 0, 7); ctx.fill();
      }
      requestAnimationFrame(loop);
    })();
  };

  /* ---------- cursor glow ---------- */
  FX.glow = function (el) {
    if (!el || !fine) return el && (el.style.display = 'none');
    addEventListener('pointermove', e => {
      el.style.setProperty('--mx', e.clientX + 'px'); el.style.setProperty('--my', e.clientY + 'px');
    });
  };

  /* ---------- 3D tilt + spotlight ---------- */
  FX.tilt = function (els, max = 6) {
    if (RM || !fine) return;
    els.forEach(el => {
      el.addEventListener('pointermove', e => {
        const r = el.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
        if (e.target.closest('input')) return;
        el.style.transform = `perspective(1100px) rotateX(${(.5 - y) * max}deg) rotateY(${(x - .5) * max}deg) translateZ(0)`;
        el.style.setProperty('--sx', x * 100 + '%'); el.style.setProperty('--sy', y * 100 + '%');
      });
      el.addEventListener('pointerleave', () => { el.style.transform = ''; });
    });
  };

  /* ---------- magnetic buttons ---------- */
  FX.magnetic = function (els, strength = .25) {
    if (RM || !fine) return;
    els.forEach(el => {
      el.addEventListener('pointermove', e => {
        const r = el.getBoundingClientRect();
        el.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * strength}px,${(e.clientY - r.top - r.height / 2) * strength}px)`;
      });
      el.addEventListener('pointerleave', () => { el.style.transform = ''; });
    });
  };

  /* ---------- reveal ---------- */
  FX.reveal = function (els) {
    const io = new IntersectionObserver(es => es.forEach(en => {
      if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
    }), { threshold: .12 });
    els.forEach((el, i) => { el.classList.add('hx-reveal'); if (!el.style.getPropertyValue('--d')) el.style.setProperty('--d', (i * .08) + 's'); io.observe(el); });
  };

  /* ---------- split words ---------- */
  FX.split = function (el) {
    if (!el) return;
    const words = el.textContent.trim().split(/\s+/);
    el.innerHTML = words.map((w, i) => `<span class="w"><span style="--i:${i}">${w}</span></span>`).join(' ');
    el.classList.add('hx-split');
    requestAnimationFrame(() => requestAnimationFrame(() => el.classList.add('in')));
  };

  /* ---------- confetti / molecule burst ---------- */
  let burstCanvas, bctx, parts = [], running = false;
  FX.burst = function (x, y, opts = {}) {
    if (RM) return;
    burstCanvas = burstCanvas || document.getElementById('burst');
    if (!burstCanvas) { burstCanvas = document.createElement('canvas'); burstCanvas.id = 'burst'; document.body.appendChild(burstCanvas); }
    bctx = burstCanvas.getContext('2d');
    const dpr = Math.min(2, devicePixelRatio || 1);
    burstCanvas.width = innerWidth * dpr; burstCanvas.height = innerHeight * dpr;
    const cols = opts.colors || ['#6ef0b0', '#86bcff', '#ff4d63', '#ffd36e', '#ffffff'];
    const n = opts.count || 70;
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2, s = (Math.random() * 7 + 3) * dpr;
      parts.push({ x: x * dpr, y: y * dpr, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 4 * dpr, life: 1,
        r: (Math.random() * 4 + 2) * dpr, c: cols[i % cols.length], rot: Math.random() * 6, vr: (Math.random() - .5) * .3, sq: Math.random() < .5 });
    }
    if (!running) { running = true; requestAnimationFrame(step); }
    function step() {
      bctx.clearRect(0, 0, burstCanvas.width, burstCanvas.height);
      parts = parts.filter(p => p.life > 0);
      for (const p of parts) {
        p.vy += .25 * dpr; p.vx *= .985; p.x += p.vx; p.y += p.vy; p.rot += p.vr; p.life -= .012;
        bctx.save(); bctx.globalAlpha = Math.max(0, p.life); bctx.fillStyle = p.c; bctx.translate(p.x, p.y); bctx.rotate(p.rot);
        if (p.sq) bctx.fillRect(-p.r, -p.r / 2, p.r * 2, p.r); else { bctx.beginPath(); bctx.arc(0, 0, p.r * .8, 0, 7); bctx.fill(); }
        bctx.restore();
      }
      if (parts.length) requestAnimationFrame(step); else { running = false; bctx.clearRect(0, 0, burstCanvas.width, burstCanvas.height); }
    }
  };

  /* ---------- toast ---------- */
  let toastEl, toastT;
  FX.toast = function (msg) {
    if (!toastEl) { toastEl = document.createElement('div'); toastEl.className = 'hx-toast'; toastEl.setAttribute('role', 'status'); document.body.appendChild(toastEl); }
    toastEl.innerHTML = `<b>✓</b><span>${msg}</span>`;
    toastEl.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => toastEl.classList.remove('on'), 2600);
  };

  /* ---------- tiny synth (opt-in, user gesture) ---------- */
  let ac;
  FX.tone = function (freq = 660, dur = .08, type = 'sine', vol = .04) {
    try {
      ac = ac || new (window.AudioContext || window.webkitAudioContext)();
      const o = ac.createOscillator(), g = ac.createGain();
      o.type = type; o.frequency.value = freq; g.gain.value = vol;
      g.gain.exponentialRampToValueAtTime(.0001, ac.currentTime + dur);
      o.connect(g).connect(ac.destination); o.start(); o.stop(ac.currentTime + dur);
    } catch {}
  };

  /* ---------- page transitions ---------- */
  FX.transitions = function (selector = 'a[data-wipe]', logo) {
    const enter = document.createElement('div'); enter.className = 'hx-enter'; document.body.appendChild(enter);
    setTimeout(() => enter.remove(), 900);
    if (RM) return;
    document.addEventListener('click', e => {
      const a = e.target.closest(selector);
      if (!a || e.metaKey || e.ctrlKey || a.target === '_blank') return;
      e.preventDefault();
      const c = document.createElement('div'); c.className = 'hx-curtain';
      c.style.setProperty('--c', a.dataset.wipe || '#c2273d');
      c.style.setProperty('--cx', e.clientX + 'px'); c.style.setProperty('--cy', e.clientY + 'px');
      c.innerHTML = `<i></i><i></i>${logo ? `<img src="${logo}" alt="">` : ''}`;
      document.body.appendChild(c);
      requestAnimationFrame(() => requestAnimationFrame(() => c.classList.add('on')));
      setTimeout(() => { location.href = a.href; }, 820);
    });
    addEventListener('pageshow', ev => { if (ev.persisted) document.querySelectorAll('.hx-curtain').forEach(n => n.remove()); });
  };

  /* ---------- animated number ---------- */
  FX.count = function (el, to, decimals = 2, ms = 380) {
    const from = parseFloat(el.dataset.v ?? el.textContent) || 0; el.dataset.v = to;
    if (RM) { el.textContent = to.toFixed(decimals); return; }
    const t0 = performance.now(); cancelAnimationFrame(el._raf);
    const step = t => { const k = Math.min(1, (t - t0) / ms), e = 1 - Math.pow(1 - k, 3);
      el.textContent = (from + (to - from) * e).toFixed(decimals); if (k < 1) el._raf = requestAnimationFrame(step); };
    el._raf = requestAnimationFrame(step);
  };

  FX.RM = RM; FX.fine = fine;
})();
