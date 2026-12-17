/* Heroes Lab v3 — Equilibrium scenes: one canvas renderer per world.
   Every scene is driven by the original model numbers: rates[0] (forward), rates[1] (reverse), amount (0–100), travel[] (distance per process). */
(() => {
'use strict';
const runner = new Image(); runner.src = 'assets/runner-avatar.webp';
const C = () => { const s = getComputedStyle(document.body); return { ink: s.getPropertyValue('--ink').trim(), paper: s.getPropertyValue('--paper').trim(),
  card: s.getPropertyValue('--card').trim(), line: s.getPropertyValue('--line').trim(), an: s.getPropertyValue('--an').trim(), eq: s.getPropertyValue('--eq').trim(),
  ok: s.getPropertyValue('--ok').trim(), gold: s.getPropertyValue('--gold').trim(), mute: s.getPropertyValue('--mute').trim(), night: document.body.classList.contains('night') }; };
function fit(cv) {
  const d = Math.min(2, devicePixelRatio || 1), W = cv.clientWidth || 600, H = cv.clientHeight || 340;
  if (cv.width !== Math.round(W * d) || cv.height !== Math.round(H * d)) { cv.width = Math.round(W * d); cv.height = Math.round(H * d); }
  const x = cv.getContext('2d'); x.setTransform(d, 0, 0, d, 0, 0); return [x, W, H];
}
const rr = (x, X, Y, w, h, r) => { x.beginPath(); x.roundRect ? x.roundRect(X, Y, w, h, r) : x.rect(X, Y, w, h); };
function stroke(x, c, w = 2) { x.lineWidth = w; x.strokeStyle = c; x.stroke(); }
function grid(x, W, H, c) {
  x.fillStyle = c.night ? '#0e1830' : '#fbf8f2'; x.fillRect(0, 0, W, H);
  x.strokeStyle = c.night ? 'rgba(160,190,255,.06)' : 'rgba(23,21,28,.06)'; x.lineWidth = 1;
  for (let i = 0; i < W; i += 28) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i, H); x.stroke(); }
  for (let j = 0; j < H; j += 28) { x.beginPath(); x.moveTo(0, j); x.lineTo(W, j); x.stroke(); }
}
function arrowRow(x, X, Y, w, dir, speed, t, col) {          // conveyor chevrons whose speed = rate
  x.save(); x.beginPath(); x.rect(X, Y - 8, w, 16); x.clip(); x.strokeStyle = col; x.lineWidth = 3; x.lineCap = 'round';
  const gap = 26, off = ((t * speed * 14) % gap) * dir;
  for (let i = -gap; i < w + gap; i += gap) { const px = X + i + off; x.beginPath(); x.moveTo(px - 4 * dir, Y - 5); x.lineTo(px + 3 * dir, Y); x.lineTo(px - 4 * dir, Y + 5); x.stroke(); }
  x.restore();
}
function target(x, X, Y, w, h, c, show) {
  if (!show) return; x.save(); x.setLineDash([6, 6]); rr(x, X, Y, w, h, 10); x.fillStyle = c.ok + '22'; x.fill(); stroke(x, c.ok, 2); x.restore();
}
function rnd(i) { const s = Math.sin(i * 127.1) * 43758.5453; return s - Math.floor(s); }

const S = {
  runner(x, W, H, s, c) {
    const beltY = H * .74, L = W * .08, R = W * .92, tt = s.t;
    rr(x, L - 10, beltY - 6, R - L + 20, 26, 13); x.fillStyle = c.card; x.fill(); stroke(x, c.ink, 2.5);
    arrowRow(x, L + 10, beltY + 7, R - L - 20, -1, s.rates[1], tt, c.eq);
    target(x, L + (R - L) * ((s.target - 7) / 100), beltY - 150, (R - L) * .14, 140, c, s.mode === 'challenge');
    const px = L + (R - L) * (s.amount / 100), bob = Math.abs(Math.sin(s.travel[0] * 1.6)) * 6;
    x.save(); x.fillStyle = c.ink + '22'; x.beginPath(); x.ellipse(px, beltY - 2, 34, 6, 0, 0, 7); x.fill(); x.restore();
    if (runner.complete && runner.naturalWidth) { const h = 132, w = h * runner.naturalWidth / runner.naturalHeight; x.drawImage(runner, px - w / 2, beltY - h - bob, w, h); }
    else { x.fillStyle = c.an; x.beginPath(); x.arc(px, beltY - 60 - bob, 22, 0, 7); x.fill(); }
    // speed bubbles
    label(x, px, beltY - 150 - bob, '→ ' + s.rates[0].toFixed(1), c.an, c);
    label(x, (L + R) / 2, beltY + 44, '← ' + s.rates[1].toFixed(1), c.eq, c);
  },
  stairs(x, W, H, s, c) {
    const x0 = W * .1, y0 = H * .86, x1 = W * .9, y1 = H * .16, n = 14, tt = s.t;
    x.save(); x.beginPath(); x.moveTo(x0, y0); x.lineTo(x1, y1); x.lineTo(x1, y1 + 30); x.lineTo(x0, y0 + 30); x.closePath(); x.fillStyle = c.card; x.fill(); stroke(x, c.ink, 2.5);
    const off = (tt * s.rates[1] * .18) % 1;
    for (let i = -1; i < n + 1; i++) { const k = (i + off) / n; if (k < 0 || k > 1) continue; const px = x0 + (x1 - x0) * k, py = y0 + (y1 - y0) * k;
      x.beginPath(); x.moveTo(px, py); x.lineTo(px + 18, py); x.strokeStyle = c.eq; x.lineWidth = 3; x.stroke(); }
    x.restore();
    target(x, x0 + (x1 - x0) * ((s.target - 7) / 100) - 10, y0 + (y1 - y0) * ((s.target + 7) / 100) - 120, (x1 - x0) * .16, 130, c, s.mode === 'challenge');
    const k = s.amount / 100, px = x0 + (x1 - x0) * k, py = y0 + (y1 - y0) * k, bob = Math.abs(Math.sin(s.travel[0] * 1.8)) * 5;
    if (runner.complete && runner.naturalWidth) { const h = 110, w = h * runner.naturalWidth / runner.naturalHeight; x.drawImage(runner, px - w / 2, py - h - bob + 6, w, h); }
    label(x, px, py - 128, '↑ ' + s.rates[0].toFixed(1), c.an, c);
    label(x, W * .78, H * .78, '↓ ' + s.rates[1].toFixed(1), c.eq, c);
  },
  water(x, W, H, s, c) {
    const tx = W * .3, tw = W * .4, ty = H * .14, th = H * .72, tt = s.t;
    pipe(x, 0, ty + 18, tx, c, c.an, s.rates[0], tt, 1); pipe(x, tx + tw, ty + th - 22, W - tx - tw, c, c.eq, s.rates[1], tt, 1);
    rr(x, tx, ty, tw, th, 18); x.fillStyle = c.card; x.fill();
    const lvl = ty + th - th * (s.amount / 100);
    x.save(); rr(x, tx, ty, tw, th, 18); x.clip();
    x.fillStyle = '#53deec'; x.globalAlpha = .75; x.beginPath(); x.moveTo(tx, ty + th);
    for (let i = 0; i <= tw; i += 6) x.lineTo(tx + i, lvl + Math.sin(i / 16 + tt * 3) * 3 + Math.sin(i / 7 - tt * 4) * 1.5); x.lineTo(tx + tw, ty + th); x.fill();
    x.globalAlpha = 1; for (let i = 0; i < 14; i++) { const bx = tx + 10 + rnd(i) * (tw - 20), by = ty + th - ((tt * 40 * (0.5 + rnd(i + 9)) + rnd(i + 3) * th) % (ty + th - lvl)); x.fillStyle = 'rgba(255,255,255,.7)'; x.beginPath(); x.arc(bx, by, 2.2, 0, 7); x.fill(); }
    if (s.rates[0] > 0) { x.fillStyle = '#53deec'; x.globalAlpha = .7; x.fillRect(tx + 6, ty + 18, 6 + s.rates[0] * .8, lvl - ty - 18); x.globalAlpha = 1; }
    x.restore();
    target(x, tx - 12, ty + th - th * ((s.target + 7) / 100), tw + 24, th * .14, c, s.mode === 'challenge');
    rr(x, tx, ty, tw, th, 18); stroke(x, c.ink, 3);
    for (let p = 0; p <= 100; p += 25) { const yy = ty + th - th * p / 100; x.beginPath(); x.moveTo(tx + tw - 14, yy); x.lineTo(tx + tw, yy); stroke(x, c.ink, 1.5); }
  },
  factory(x, W, H, s, c) {
    const tt = s.t, beltY = H * .82;
    belt(x, 0, beltY, W * .32, c, s.rates[0], tt, 1, c.an); belt(x, W * .68, beltY, W * .32, c, s.rates[1], tt, 1, c.eq);
    const sx = W * .32, sw = W * .36, sy = H * .2, sh = H * .58;
    rr(x, sx, sy, sw, sh, 16); x.fillStyle = c.card; x.fill(); stroke(x, c.ink, 2.5);
    for (let r = 1; r < 4; r++) { x.beginPath(); x.moveTo(sx, sy + sh * r / 4); x.lineTo(sx + sw, sy + sh * r / 4); stroke(x, c.line, 2); }
    const n = Math.round(s.amount / 100 * 32);
    for (let i = 0; i < n; i++) { const col = i % 8, row = 3 - Math.floor(i / 8); boxAt(x, sx + 10 + col * (sw - 20) / 8, sy + sh * row / 4 + sh / 4 - 26, (sw - 20) / 8 - 4, 22, c); }
    target(x, sx - 8, sy + sh * (1 - (s.target + 7) / 100), sw + 16, sh * .14, c, s.mode === 'challenge');
    for (let i = 0; i < 4; i++) { const k = ((tt * s.rates[0] * .12 + i / 4) % 1); boxAt(x, k * W * .3, beltY - 26, 22, 20, c); const k2 = ((tt * s.rates[1] * .12 + i / 4) % 1); boxAt(x, W * .68 + k2 * W * .3, beltY - 26, 22, 20, c); }
    arm(x, sx - 10, sy + 10, tt, s.rates[0], c, c.an); arm(x, sx + sw + 10, sy + 10, tt + 1, s.rates[1], c, c.eq);
  },
  bridge(x, W, H, s, c) {
    const tt = s.t, roadY = H * .78;
    for (let i = 0; i < 12; i++) { const bw = W / 13, bh = 40 + rnd(i) * 110; rr(x, i * W / 12 + 6, roadY - 20 - bh, bw, bh, 4); x.fillStyle = c.night ? '#1d2a47' : '#ece5d8'; x.fill(); stroke(x, c.ink, 1.5);
      for (let w = 0; w < bh / 18 - 1; w++) { x.fillStyle = (rnd(i * 9 + w + Math.floor(tt)) > .5) ? c.gold : c.line; x.fillRect(i * W / 12 + 12, roadY - bh - 10 + w * 18, 6, 8); x.fillRect(i * W / 12 + bw - 6, roadY - bh - 10 + w * 18, 6, 8); } }
    rr(x, 0, roadY - 14, W, 34, 0); x.fillStyle = c.ink; x.fill();
    x.setLineDash([14, 12]); x.beginPath(); x.moveTo(0, roadY + 3); x.lineTo(W, roadY + 3); stroke(x, c.gold, 2); x.setLineDash([]);
    gate(x, W * .18, roadY, c, c.an); gate(x, W * .82, roadY, c, c.eq);
    const n = Math.round(s.amount / 100 * 22);
    for (let i = 0; i < n; i++) car(x, W * .24 + (i % 11) * (W * .52 / 11), roadY - (i < 11 ? 8 : -6), c, ['#ff8a96', '#86bcff', '#ffd36e', '#88ebb9'][i % 4]);
    for (let i = 0; i < 3; i++) { car(x, ((tt * s.rates[0] * .07 + i / 3) % 1) * W * .18, roadY - 8, c, c.an); car(x, W * .82 + ((tt * s.rates[1] * .07 + i / 3) % 1) * W * .18, roadY + 6, c, c.eq); }
    target(x, W * .24, roadY - 60, W * .52, 22, c, false);
  },
  vapor(x, W, H, s, c) {
    const bx = W * .2, bw = W * .6, by = H * .1, bh = H * .78, tt = s.t, lvl = by + bh - bh * .7 * (s.amount / 100);
    rr(x, bx, by, bw, bh, 22); x.fillStyle = c.card; x.fill();
    x.save(); rr(x, bx, by, bw, bh, 22); x.clip();
    x.fillStyle = '#79b8ff'; x.globalAlpha = .7; x.beginPath(); x.moveTo(bx, by + bh);
    for (let i = 0; i <= bw; i += 6) x.lineTo(bx + i, lvl + Math.sin(i / 18 + tt * 2.5) * 3); x.lineTo(bx + bw, by + bh); x.fill(); x.globalAlpha = 1;
    for (let i = 0; i < 40; i++) {                                   // vapour particles: up (evaporation, rate[1]) and down (condensation, rate[0])
      const up = i % 2, sp = up ? s.rates[1] : s.rates[0], k = ((tt * sp * .05 + rnd(i)) % 1);
      const px = bx + 14 + rnd(i + 4) * (bw - 28), py = up ? lvl - k * (lvl - by) : by + k * (lvl - by);
      x.fillStyle = up ? c.eq : c.an; x.beginPath(); x.arc(px, py, sp ? 3.5 : 0, 0, 7); x.fill();
    }
    x.restore();
    target(x, bx - 10, by + bh - bh * .7 * ((s.target + 7) / 100), bw + 20, bh * .7 * .14, c, s.mode === 'challenge');
    rr(x, bx, by, bw, bh, 22); stroke(x, c.ink, 3);
    x.fillStyle = c.ink; rr(x, bx + bw * .3, by - 10, bw * .4, 12, 6); x.fill();
  },
  molecules(x, W, H, s, c) {
    const bx = W * .12, bw = W * .76, by = H * .12, bh = H * .74, tt = s.t, N = 44, nB = Math.round(s.amount / 100 * N);
    rr(x, bx, by, bw, bh, 26); x.fillStyle = c.card; x.fill(); stroke(x, c.ink, 3);
    x.setLineDash([6, 8]); x.beginPath(); x.moveTo(W / 2, by + 10); x.lineTo(W / 2, by + bh - 10); stroke(x, c.ink + '44', 2); x.setLineDash([]);
    for (let i = 0; i < N; i++) {
      const isB = i < nB, px = bx + 20 + ((rnd(i) * (bw - 40) + Math.sin(tt * (0.6 + rnd(i + 1)) + i) * 26) % (bw - 40) + (bw - 40)) % (bw - 40),
        py = by + 20 + ((rnd(i + 7) * (bh - 40) + Math.cos(tt * (0.7 + rnd(i + 2)) + i) * 22) % (bh - 40) + (bh - 40)) % (bh - 40);
      x.fillStyle = isB ? c.eq : c.an; x.beginPath(); x.arc(px, py, 7, 0, 7); x.fill(); stroke(x, c.ink, 1.8);
      x.fillStyle = '#fff'; x.font = '800 8px Bricolage Grotesque'; x.textAlign = 'center'; x.fillText(isB ? 'B' : 'A', px, py + 3);
    }
    label(x, bx + 40, by - 2, 'A ' + (100 - s.amount).toFixed(0) + '%', c.an, c); label(x, bx + bw - 40, by - 2, 'B ' + s.amount.toFixed(0) + '%', c.eq, c);
  },
  battery(x, W, H, s, c) {
    const bx = W * .22, bw = W * .56, by = H * .26, bh = H * .46, tt = s.t, cells = 10, on = Math.round(s.amount / 100 * cells);
    wire(x, 0, by + bh / 2, bx, c, c.an, s.rates[0], tt); wire(x, bx + bw + 14, by + bh / 2, W - bx - bw - 14, c, c.eq, s.rates[1], tt);
    rr(x, bx, by, bw, bh, 18); x.fillStyle = c.card; x.fill(); stroke(x, c.ink, 3);
    rr(x, bx + bw, by + bh * .32, 14, bh * .36, 4); x.fillStyle = c.ink; x.fill();
    for (let i = 0; i < cells; i++) { rr(x, bx + 10 + i * (bw - 20) / cells, by + 10, (bw - 20) / cells - 6, bh - 20, 6);
      x.fillStyle = i < on ? (s.balanced ? c.ok : '#6af5c8') : c.line; x.globalAlpha = i < on ? (.8 + .2 * Math.sin(tt * 4 + i)) : 1; x.fill(); x.globalAlpha = 1; }
    x.fillStyle = c.gold; x.font = '800 44px Bricolage Grotesque'; x.textAlign = 'center'; x.fillText('⚡', bx + bw / 2, by + bh / 2 + 15);
    target(x, bx + (bw - 20) * ((s.target - 7) / 100) + 10, by - 12, (bw - 20) * .14, bh + 24, c, s.mode === 'challenge');
  },
};
S.study = S.molecules;
function label(x, X, Y, t, col, c) {
  x.font = '800 13px Bricolage Grotesque, sans-serif'; const w = x.measureText(t).width + 16;
  rr(x, X - w / 2, Y - 13, w, 24, 8); x.fillStyle = col; x.fill(); stroke(x, c.ink, 2);
  x.fillStyle = '#fff'; x.textAlign = 'center'; x.fillText(t, X, Y + 4); x.textAlign = 'start';
}
function pipe(x, X, Y, w, c, col, rate, t) { rr(x, X, Y - 9, w, 18, 9); x.fillStyle = c.card; x.fill(); stroke(x, c.ink, 2); arrowRow(x, X + 6, Y, w - 12, 1, rate, t, col); }
function wire(x, X, Y, w, c, col, rate, t) { x.beginPath(); x.moveTo(X, Y); x.lineTo(X + w, Y); stroke(x, c.ink, 4);
  for (let i = 0; i < 5; i++) { const k = ((t * rate * .1 + i / 5) % 1); x.fillStyle = col; x.beginPath(); x.arc(X + k * w, Y, rate ? 5 : 0, 0, 7); x.fill(); } }
function belt(x, X, Y, w, c, rate, t, dir, col) { rr(x, X, Y - 4, w, 18, 9); x.fillStyle = c.card; x.fill(); stroke(x, c.ink, 2); arrowRow(x, X + 6, Y + 5, w - 12, dir, rate, t, col); }
function boxAt(x, X, Y, w, h, c) { rr(x, X, Y, w, h, 4); x.fillStyle = '#f6c866'; x.fill(); stroke(x, c.ink, 1.6); x.beginPath(); x.moveTo(X + w / 2, Y); x.lineTo(X + w / 2, Y + h); stroke(x, c.ink + '66', 1); }
function arm(x, X, Y, t, rate, c, col) { const a = Math.sin(t * (rate || .01) * .8) * .5; x.save(); x.translate(X, Y); x.rotate(a); rr(x, -5, 0, 10, 50, 5); x.fillStyle = col; x.fill(); stroke(x, c.ink, 2); x.restore(); }
function gate(x, X, Y, c, col) { x.fillStyle = c.ink; x.fillRect(X - 3, Y - 70, 6, 70); rr(x, X - 14, Y - 84, 28, 18, 6); x.fillStyle = col; x.fill(); stroke(x, c.ink, 2); }
function car(x, X, Y, c, col) { rr(x, X - 13, Y - 8, 26, 12, 4); x.fillStyle = col; x.fill(); stroke(x, c.ink, 1.6); x.fillStyle = c.ink; x.beginPath(); x.arc(X - 7, Y + 5, 3, 0, 7); x.arc(X + 7, Y + 5, 3, 0, 7); x.fill(); }

window.Scene = {
  draw(cv, id, state) { if (!cv) return; const [x, W, H] = fit(cv), c = C(); grid(x, W, H, c); (S[id] || S.molecules)(x, W, H, state, c);
    if (state.balanced && state.running !== false) { x.save(); x.globalAlpha = .9; label(x, W / 2, 22, '⇌  ' + tr('اتزان ديناميكي', 'Dynamic equilibrium'), c.ok, c); x.restore(); } },
  scope(cv, samples, target) {                                   // oscilloscope of the last 6 s
    if (!cv) return; const [x, W, H] = fit(cv), c = C();
    x.clearRect(0, 0, W, H); x.strokeStyle = c.line; x.lineWidth = 1;
    for (let i = 1; i < 4; i++) { x.beginPath(); x.moveTo(0, H * i / 4); x.lineTo(W, H * i / 4); x.stroke(); }
    if (target != null) { x.fillStyle = c.ok + '30'; x.fillRect(0, H - H * (target + 7) / 100, W, H * .14); }
    if (samples.length < 2) return;
    x.beginPath(); samples.forEach((v, i) => { const px = i / 60 * W, py = H - H * v / 100; i ? x.lineTo(px, py) : x.moveTo(px, py); });
    x.lineWidth = 3; x.lineJoin = 'round'; x.strokeStyle = c.eq; x.stroke();
    const v = samples[samples.length - 1]; x.fillStyle = '#fff'; x.beginPath(); x.arc((samples.length - 1) / 60 * W, H - H * v / 100, 5, 0, 7); x.fill(); stroke(x, c.ink, 2);
  },
  thumb(cv, id) { const st = { rates: [5, 5], amount: id === 'molecules' ? 36 : 50, t: 3.2, travel: [4, 4], balanced: false, target: 50, mode: 'free', running: true };
    this.draw(cv, id, st); },
};
})();
