/* Heroes Lab v3 — titration chemistry (ported 1:1 from the original chemistry module) */
(() => {
'use strict';
const ACID_M = 0.1, INITIAL = 1.2, DROP = 0.05, CAPACITY = 50 - INITIAL, SAMPLE = 25;
const INDICATORS = {
  phenolphthalein: { ar: 'فينولفثالين', en: 'Phenolphthalein', range: '8.2 – 10.0',
    before: ['وردي', 'Pink'], after: ['عديم اللون', 'Colourless'],
    hint: ['وقف عند أول اختفاء للون الوردي بعد التقليب.', 'Stop when the pink first disappears after swirling.'] },
  bromothymol: { ar: 'بروموثيمول أزرق', en: 'Bromothymol blue · BTB', range: '6.0 – 7.6',
    before: ['أزرق', 'Blue'], after: ['أخضر قرب التعادل', 'Green near neutrality'],
    hint: ['استهدف الأخضر قرب التعادل؛ الأصفر معناه زيادة حمض.', 'Aim for green near neutrality. Yellow means excess acid.'] },
};
// equivalence volume of acid for a base concentration (mL)
const equivalence = baseM => baseM * SAMPLE / ACID_M;
// pH after adding v mL of acid to 25 mL base (+ distilled water)
function pH(v, baseM, water = 0) {
  const i = (ACID_M * v - baseM * SAMPLE) / (SAMPLE + v + water), a = Math.sqrt(i * i + 4e-14);
  const h = i >= 0 ? (i + a) / 2 : 2e-14 / (a - i);
  return -Math.log10(h);
}
const hex = (a, b, k) => '#' + a.map((x, i) => Math.round(x + (b[i] - x) * k).toString(16).padStart(2, '0')).join('');
function colour(p, ind, added) {
  if (!added) return { color: '#b7dce2', opacity: .27, label: ['شفاف · لم يُضف الدليل', 'Clear · Indicator not added'] };
  if (ind === 'phenolphthalein') {
    const k = Math.min(1, Math.max(0, (p - 8.2) / 1.8));
    return { color: k === 0 ? '#b7dce2' : '#ee489d', opacity: .22 + .53 * k,
      label: k === 0 ? ['عديم اللون', 'Colourless'] : k < .55 ? ['وردي فاتح', 'Pale pink'] : ['وردي', 'Pink'] };
  }
  const c = p >= 7 ? hex([70, 185, 114], [61, 142, 228], Math.min(1, (p - 7) / .6)) : hex([238, 199, 51], [70, 185, 114], Math.max(0, Math.min(1, p - 6)));
  return { color: c, opacity: .64,
    label: p > 7.6 ? ['أزرق', 'Blue'] : p < 6 ? ['أصفر', 'Yellow'] : p >= 6.8 && p <= 7.2 ? ['أخضر', 'Green'] : ['أخضر مُزرق / مُصفر', 'Blue-green / yellow-green'] };
}
const atEndpoint = (p, ind) => (ind === 'phenolphthalein' ? p <= 8.2 : p <= 7.2);
const concentration = (finalReading, initial = INITIAL) => ACID_M * (finalReading - initial) / SAMPLE;
function verdict(volume, baseM) {
  const d = volume - equivalence(baseM);
  return d < -0.100001 ? 'early' : d > 0.100001 ? 'late' : 'precise';
}
function newSample(prev) {
  const opts = [.076, .084, .092, .104, .112, .124, .136].filter(x => x !== prev);
  return opts[Math.floor(Math.random() * opts.length)];
}
window.Chem = { ACID_M, INITIAL, DROP, CAPACITY, SAMPLE, INDICATORS, equivalence, pH, colour, atEndpoint, concentration, verdict, newSample };
})();
