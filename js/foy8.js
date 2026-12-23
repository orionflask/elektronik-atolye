// 8. öğrenme birimi uygulama föyleri. Satır biçimi foy.js'te açıklanır
import { si } from './util.js';
import { dot, RED } from './topics-measure.js';
import { pic, t, line, OUT, INK, CU } from './topics-solder.js';
import { BOARD } from './topics-pcb.js';
import { tray, arrows } from './topics-etch.js';
import { svg } from './topics-b6.js';
import { SCH, resV, cpV, nd, L, HV, HVP, CAP, FIN, figTr } from './foy7.js';

/* ---------- Baskı devre kartları (üstten görünüş) ---------- */
// W, H: çizim ölçüsü (yoksa 320 × 200), fs: yazı boyu, sign: + ve − yazılarının yeri
// pads: ad → [x, y]. nets: [bağlantı adı, pedler, yollar]. parts: [tür, pedler]. names: [yazı, x, y, hiza]
// Yollar değişirse bağlantılar şemayla yeniden karşılaştırılmalı
// Dirençlerin ilk üç renk bandı
const K1 = ['#6d3b1e', '#23282b', '#c0392b'], K10 = ['#6d3b1e', '#23282b', '#ef6c00'];
export const BRD = {
  ldr: {
    pads: { jp: [48, 60], jn: [48, 140], r2a: [112, 36], r2b: [112, 84], l1: [112, 108], l2: [112, 152], r3a: [276, 36], r3b: [276, 92], a: [240, 92], k: [206, 92], b: [182, 138], c: [206, 138], e: [230, 138] },
    nets: [
      ['12 V', ['jp', 'r2a', 'r3a'], [[[48, 60], [72, 36], [276, 36]]]],
      ['Beyz', ['r2b', 'l1', 'b'], [[[112, 84], [112, 108]], [[112, 96], [140, 96], [182, 138]]]],
      ['R3 – LED', ['r3b', 'a'], [[[276, 92], [240, 92]]]],
      ['LED – C', ['k', 'c'], [[[206, 92], [206, 138]]]],
      ['0 V', ['jn', 'l2', 'e'], [[[48, 140], [76, 168], [214, 168], [230, 152], [230, 138]], [[112, 152], [112, 168]]]],
    ],
    parts: [['term', 'jp', 'jn'], ['res', 'r2a', 'r2b', ['#2f5f8f', '#8b9499', '#ef6c00']], ['ldr', 'l1', 'l2'], ['res', 'r3a', 'r3b', K1], ['led', 'a', 'k'], ['npn', 'b', 'e', -1]],
    names: [['R2', 128, 65, 'start'], ['LDR', 136, 141, 'start'], ['R3', 262, 65, 'end'], ['LED', 194, 66, 'end'], ['TR1', 252, 144, 'start']],
  },
  flip: {
    H: 228, sign: [[36, 94], [36, 134]],
    pads: { jp: [36, 60], jn: [36, 152], r1a: [64, 28], r1b: [64, 72], d1a: [64, 96], d1k: [90, 96], c1p: [116, 96], c1n: [160, 96], r2a: [140, 28], r2b: [140, 68], r3a: [204, 28], r3b: [204, 68], c2n: [184, 132], c2p: [228, 132], r4a: [280, 28], r4b: [280, 72], d2a: [280, 96], d2k: [254, 96], e1: [92, 174], k1: [116, 174], b1: [140, 174], b2: [204, 174], k2: [228, 174], e2: [252, 174] },
    nets: [
      ['12 V', ['jp', 'r1a', 'r2a', 'r3a', 'r4a'], [[[36, 60], [36, 44], [52, 28], [280, 28]]]],
      ['R1 – D1', ['r1b', 'd1a'], [[[64, 72], [64, 96]]]],
      ['R4 – D2', ['r4b', 'd2a'], [[[280, 72], [280, 96]]]],
      ['TR1 C', ['d1k', 'c1p', 'k1'], [[[90, 96], [116, 96], [116, 174]]]],
      ['TR2 C', ['d2k', 'c2p', 'k2'], [[[254, 96], [238, 96], [228, 106], [228, 174]]]],
      ['TR1 B', ['r2b', 'c2n', 'b1'], [[[140, 68], [140, 174]], [[184, 132], [140, 132]]]],
      ['TR2 B', ['r3b', 'c1n', 'b2'], [[[204, 68], [204, 174]], [[160, 96], [204, 96]]]],
      ['0 V', ['jn', 'e1', 'e2'], [[[36, 152], [36, 182], [52, 198], [236, 198], [252, 182], [252, 174]], [[92, 174], [92, 198]]]],
    ],
    parts: [['term', 'jp', 'jn'], ['res', 'r1a', 'r1b', K1], ['res', 'r2a', 'r2b', K10], ['res', 'r3a', 'r3b', K10], ['res', 'r4a', 'r4b', K1], ['led', 'd1a', 'd1k', 22], ['led', 'd2a', 'd2k', 22], ['cap', 'c1p', 'c1n', 27], ['cap', 'c2p', 'c2n', 27], ['npn', 'e1', 'b1', 1], ['npn', 'b2', 'e2', -1]],
    names: [['R1', 78, 56, 'start'], ['R2', 126, 54, 'end'], ['R3', 218, 54, 'start'], ['R4', 266, 56, 'end'], ['D1', 77, 136, 'middle'], ['D2', 270, 136, 'middle'], ['C1', 168, 84, 'start'], ['C2', 239, 131, 'start'], ['TR1', 108, 158, 'end'], ['TR2', 236, 158, 'start']],
  },
  guc: {
    W: 440, H: 300, fs: 17, sign: [], bold: [2, 3], // kalın yollar: doğrultulmuş + ve 0 V
    pads: { j1: [34, 110], j2: [34, 190], d1a: [72, 50], d1k: [130, 50], d3k: [72, 100], d3a: [164, 100], d4k: [72, 200], d4a: [164, 200], d2a: [72, 250], d2k: [130, 250], c1p: [130, 150], c1n: [164, 150], c4a: [194, 36], c4b: [194, 72], i2: [226, 64], o2: [250, 64], g2: [274, 64], r1a: [324, 36], r1b: [324, 84], p1: [274, 116], p2: [298, 116], p3: [322, 116], c5p: [366, 36], c5n: [366, 70], oa: [406, 64], og: [406, 150], c2a: [194, 264], c2b: [194, 228], i1: [226, 236], g1: [250, 236], o1: [274, 236], c3a: [318, 236], c3b: [318, 200], ob: [406, 236] },
    nets: [
      ['AC 1', ['j1', 'd1a', 'd3k'], [[[34, 110], [44, 100], [72, 100], [72, 50]]]],
      ['AC 2', ['j2', 'd2a', 'd4k'], [[[34, 190], [44, 200], [72, 200], [72, 250]]]],
      ['Doğrultulmuş +', ['d1k', 'd2k', 'c1p', 'c2a', 'c4a', 'i1', 'i2'], [[[226, 64], [226, 50], [212, 36], [144, 36], [130, 50], [130, 250], [144, 264], [212, 264], [226, 250], [226, 236]]]],
      ['0 V', ['d3a', 'd4a', 'c1n', 'c2b', 'c3b', 'c4b', 'c5n', 'g1', 'p2', 'p3', 'og'], [[[164, 100], [164, 200]], [[164, 150], [406, 150]], [[194, 72], [194, 228]], [[250, 236], [250, 150]], [[318, 200], [318, 150]], [[366, 70], [366, 150]], [[322, 116], [298, 116], [298, 150]]]],
      ['+12 V', ['o1', 'c3a', 'ob'], [[[274, 236], [406, 236]]]],
      ['Ayarlı çıkış', ['o2', 'r1a', 'c5p', 'oa'], [[[250, 64], [250, 46], [260, 36], [390, 36], [406, 52], [406, 64]]]],
      ['ADJ', ['g2', 'r1b', 'p1'], [[[274, 64], [274, 116]], [[324, 84], [274, 84]]]],
    ],
    parts: [['dio', 'd1a', 'd1k'], ['dio', 'd2a', 'd2k'], ['dio', 'd3a', 'd3k'], ['dio', 'd4a', 'd4k'], ['cap', 'c1p', 'c1n', 32], ['mkt', 'c2a', 'c2b'], ['mkt', 'c3a', 'c3b'], ['mkt', 'c4a', 'c4b'], ['cap', 'c5p', 'c5n', 21], ['res', 'r1a', 'r1b', ['#c0392b', '#c0392b', '#6d3b1e']], ['npn', 'i1', 'o1', 1], ['npn', 'i2', 'g2', -1], ['pot', 'p1', 'p3'], ['wire', 'j1'], ['wire', 'j2'], ['wire', 'oa'], ['wire', 'og'], ['wire', 'ob']],
    names: [['~', 34, 88, 'middle'], ['~', 34, 223, 'middle'], ['D1', 101, 38, 'middle'], ['D3', 101, 88, 'middle'], ['D4', 101, 224, 'middle'], ['D2', 101, 274, 'middle'], ['C1', 97, 156, 'middle'], ['C4', 182, 60, 'end'], ['C2', 182, 252, 'end'], ['LM317', 242, 98, 'middle'], ['7812', 250, 268, 'middle'], ['R1', 301, 64, 'middle'], ['POT', 256, 123, 'end'], ['C5', 357, 100, 'end'], ['C3', 332, 222, 'start'], ['Ayar', 404, 93, 'middle'], ['0 V', 406, 179, 'middle'], ['+12', 406, 265, 'middle']],
  },
};
// Kol: iki ped arasında, soldan sağa çizilen eleman
const stick = ([x1, y1], [x2, y2], f) => `<g transform="translate(${(x1 + x2) / 2} ${(y1 + y2) / 2}) rotate(${(Math.atan2(y2 - y1, x2 - x1) * 180) / Math.PI})">${f(Math.hypot(x2 - x1, y2 - y1) / 2)}</g>`;
const PART = {
  term: (a, b) => `<rect x="${a[0] - 16}" y="${a[1] - 18}" width="32" height="${b[1] - a[1] + 36}" rx="3" fill="#4f9a6a" fill-opacity=".35" stroke="#1b5a42" stroke-width="2"/>`,
  res: (a, b) => stick(a, b, (h) => `${line(`M${-h} 0H${h}`, '#7d8589', 3)}<rect x="${14 - h}" y="-9" width="${2 * h - 28}" height="18" rx="6" fill="#e2c48d" fill-opacity=".75" stroke="#7a5b24" stroke-width="1.800"/>`),
  ldr: (a, b) => stick(a, b, () => `<circle r="19" fill="#f0d9b5" fill-opacity=".8" stroke="#7a5b24" stroke-width="1.800"/>${line('M-9 -8H-2V8H5V-8H11', '#b0522a', 2.5)}`),
  // Düz kenar katot (ikinci ped) tarafında
  led: (a, b, r = 26) => stick(a, b, () => `<path d="M${r * 0.846} ${-r * 0.54}A${r} ${r} 0 1 0 ${r * 0.846} ${r * 0.54}Z" fill="#e0463a" fill-opacity=".3" stroke="#8e1f17" stroke-width="2"/>`),
  // Şerit eksi (ikinci ped) tarafında
  cap: (a, b, r) => stick(a, b, () => `<circle r="${r}" fill="#274a74" fill-opacity=".28" stroke="#16304e" stroke-width="2"/><path d="M${r * 0.5} ${-r * 0.866}A${r} ${r} 0 0 1 ${r * 0.5} ${r * 0.866}Z" fill="#16304e" fill-opacity=".45"/>`),
  mkt: (a, b) => stick(a, b, (h) => `<rect x="${-h - 4}" y="-9" width="${2 * h + 8}" height="18" rx="5" fill="#d9a03a" fill-opacity=".55" stroke="#8a5a12" stroke-width="1.800"/>`),
  // Çizgi katot (ikinci ped) tarafında
  dio: (a, b) => stick(a, b, (h) => `${line(`M${-h} 0H${h}`, '#7d8589', 3)}<rect x="-18" y="-9" width="36" height="18" rx="3" fill="#2c3033" fill-opacity=".85"/><rect x="8" y="-9" width="5" height="18" fill="#f4f6f7"/>`),
  pot: (a, b) => `<rect x="${a[0] - 13}" y="${a[1] - 14}" width="${b[0] - a[0] + 26}" height="28" rx="4" fill="#2f5f8f" fill-opacity=".35" stroke="#1d3d5e" stroke-width="2"/>`,
  wire: (a) => `<rect x="${a[0] - 13}" y="${a[1] - 13}" width="26" height="26" rx="4" fill="#4f9a6a" fill-opacity=".35" stroke="#1b5a42" stroke-width="2"/>`,
  // s: yazılı yüzün yönü (-1 yukarı). Karşı kenardaki kalın çizgi metal sırttır
  npn: (a, b, s) => `<rect x="${a[0] - 14}" y="${a[1] - 11}" width="${b[0] - a[0] + 28}" height="22" rx="3" fill="#2c3033" fill-opacity=".35" stroke="#2c3033" stroke-width="2"/>${line(`M${a[0] - 12} ${a[1] - 10 * s}H${b[0] + 12}`, '#59646b', 5)}`,
};
// Takılı kart: elemanlar dolu renkli, alt yüzde kalan pedler görünmez
const REAL = {
  term: (a, b) => PART.term(a, b) + [a, b].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="9" fill="#d7dcdf" stroke="#59646b" stroke-width="1.500"/>${line(`M${x - 5} ${y - 5}L${x + 5} ${y + 5}`, '#59646b', 2.5)}`).join(''),
  wire: (a) => PART.wire(a) + `<circle cx="${a[0]}" cy="${a[1]}" r="8" fill="#d7dcdf" stroke="#59646b" stroke-width="1.500"/>${line(`M${a[0] - 4} ${a[1] - 4}L${a[0] + 4} ${a[1] + 4}`, '#59646b', 2.5)}`,
  res: (a, b, c) => stick(a, b, (h) => { const w = h - 6; return `${line(`M${-h} 0H${h}`, '#7d8589', 3)}<rect x="${-w}" y="-9" width="${2 * w}" height="18" rx="6" fill="#e2c48d" stroke="#7a5b24" stroke-width="1.800"/>${[...c, '#c9a227'].map((q, i) => `<rect x="${[-0.66, -0.3, 0.06, 0.52][i] * w - 1.5}" y="-8" width="3.500" height="16" fill="${q}"/>`).join('')}`; }),
  ldr: (a, b) => stick(a, b, (h) => line(`M${-h} 0H${h}`, '#7d8589', 3)) + PART.ldr(a, b),
  led: (a, b, r = 26) => PART.led(a, b, r) + `<circle cx="${(a[0] + b[0]) / 2}" cy="${(a[1] + b[1]) / 2}" r="${r * 0.42}" fill="#ff8a80"/>`,
  cap: (a, b, r) => stick(a, b, () => `<circle r="${r}" fill="#274a74" stroke="#16304e" stroke-width="2"/><path d="M${r * 0.5} ${-r * 0.866}A${r} ${r} 0 0 1 ${r * 0.5} ${r * 0.866}Z" fill="#cdd9e6"/>${line(`M${r * 0.75} -4V4`, '#16304e', 2.5)}`),
  pot: (a, b) => PART.pot(a, b) + `<circle cx="${(a[0] + b[0]) / 2}" cy="${a[1]}" r="10" fill="#d7dcdf" stroke="#1d3d5e" stroke-width="1.500"/>${line(`M${(a[0] + b[0]) / 2} ${a[1]}V${a[1] - 7}`, INK, 2.5)}`,
  npn: (a, b, s) => PART.npn(a, b, s).replaceAll('#59646b', '#aab3b8'),
};
// o: parts · real takılı kart · pads · tracks · names · m ayna · ink boyalı bakır yüz · e eriyen oran · hole delikli bakır yüz · grid
export function brd(k, o = {}) {
  const B = BRD[k], W = B.W || 320, H = B.H || 200, fs = B.fs || 14, X = (x) => (o.m ? W - x : x), col = o.ink ? INK : CU;
  let s = `<rect x="${W === 320 ? 18 : 10}" y="14" width="${W - (W === 320 ? 36 : 20)}" height="${H - 28}" rx="6" fill="${o.ink ? CU : o.grid ? '#fff' : BOARD}" stroke="#8f7740" stroke-width="2"/>`;
  if (o.e) s += `<rect x="${W === 320 ? 19 : 11}" y="15" width="${W - (W === 320 ? 38 : 22)}" height="${H - 30}" rx="5" fill="${BOARD}" fill-opacity="${o.e}"/>`;
  if (o.grid) { let g = ''; for (let x = 28; x < W - 20; x += 10) g += `M${x} 15V${H - 15}`; for (let y = 24; y < H - 14; y += 10) g += `M19 ${y}H${W - 19}`; s += line(g, '#e3b9a0', 0.8); }
  if (o.tracks) s += B.nets.map(([, , p], i) => p.map((q) => line(`M${q.map(([x, y]) => `${X(x)} ${y}`).join('L')}`, col, B.bold?.includes(i) ? 14 : 8)).join('')).join('');
  if (o.parts) s += B.parts.map(([f, a, b, z]) => PART[f](B.pads[a], B.pads[b] ?? b, z)).join('');
  if (o.real) s += B.parts.map(([f, a, b, z]) => (REAL[f] || PART[f])(B.pads[a], B.pads[b] ?? b, z).replace(/ fill-opacity="[^"]*"/g, '')).join('');
  if (o.pads) s += Object.values(B.pads).map(([x, y]) => `<circle cx="${X(x)}" cy="${y}" r="9" fill="${col}"${o.ink ? '' : ' stroke="#8d5216" stroke-width="1.200"'}/>${o.ink ? '' : `<circle cx="${X(x)}" cy="${y}" r="3.500" fill="${o.hole ? '#2c3033' : '#fff'}"/>`}`).join('');
  if (o.names) s += B.names.map(([n, x, y, a]) => t(X(x), y, n, o.m ? { start: 'end', end: 'start' }[a] || a : a, fs)).join('') + (B.sign || [[28, B.pads.jp[1] - 22], [28, B.pads.jn[1] + 34]]).map(([x, y], i) => t(X(x), y + (B.sign ? 6 : 0), i ? '−' : '+', 'middle', 18)).join('');
  return s;
}
const card = (k, o, n) => () => pic(BRD[k].W || 320, BRD[k].H || 200, brd(k, o), n);
// Kart, 320 × 200 alana sığdırılıp banyoya konur
const bath = (k) => () => { const { W = 320, H = 200 } = BRD[k], z = Math.min(320 / W, 200 / H); return pic(320, 214, tray(`<g transform="translate(${(320 - W * z) / 2} ${(200 - H * z) / 2}) scale(${z})">${brd(k, { pads: 1, tracks: 1, ink: 1, m: 1, e: 0.65 })}</g>`) + arrows, 'Plaket banyoda, kap hafifçe sallanır'); };

/* ---------- U1 çizimleri ---------- */
const tin = (d, w) => line(d, '#6d7579', w + 2) + line(d, '#dfe5e8', w);
const blob = (x, y, r = 6) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#dfe5e8" stroke="#6d7579" stroke-width="1.500"/>`;
const cable = (x1, x2, y, c = '#c0392b') => line(`M${x1} ${y}H${x2}`, '#7e2118', 24).replace('stroke-linecap', 'data-x') + line(`M${x1} ${y}H${x2}`, c, 20);
const strands = (x1, x2, y) => [-6, -2, 2, 6].map((d) => line(`M${x1} ${y + d}Q${(x1 + x2) / 2} ${y - d} ${x2} ${y + d / 2}`, CU, 3)).join('');
const UCU = `${cable(0, 110, 48)}${strands(122, 196, 48)}${t(214, 53, 'Önce: teller bükülü', 'start', 13)}${cable(0, 110, 118)}${tin('M126 118H192', 11)}${line('M134 115H184', '#fff', 2.5)}${t(214, 123, 'Sonra: lehimli', 'start', 13)}`;
const MAK = (y) => `<rect x="14" y="${y - 14}" width="44" height="28" rx="3" fill="#2c3033"/>`;
const EK = `${cable(0, 78, 48)}${MAK(48)}${t(36, 84, 'Makaron', 'middle', 13)}${cable(242, 320, 48, '#2f5f8f')}${strands(90, 190, 46)}${strands(130, 230, 50)}${t(160, 84, 'Uçları sar', 'middle', 13)}${cable(0, 78, 122)}${MAK(122)}${cable(242, 320, 122, '#2f5f8f')}${tin('M98 122Q130 112 160 122T222 122', 15)}${line('M112 117Q140 111 160 118', '#fff', 2.5)}${t(160, 156, 'Lehimle', 'middle', 13)}`;
const KUP = (() => {
  const f = [[92, 66], [192, 66], [192, 160], [92, 160]], b = f.map(([x, y]) => [x + 44, y - 36]);
  const sq = (q) => `M${q.map((p) => p.join(' ')).join('L')}Z`;
  return `${line(sq(b), '#b06a24', 6)}${f.map((p, i) => line(`M${p.join(' ')}L${b[i].join(' ')}`, '#c77a2e', 6)).join('')}${line(sq(f), CU, 7)}${[...b, ...f].map(([x, y]) => blob(x, y)).join('')}${t(160, 184, '12 tel, 8 köşe', 'middle', 13)}`;
})();
const DELIKLI = (() => {
  let h = '';
  for (let x = 38; x < 300; x += 22) for (let y = 34; y < 160; y += 22) h += `<circle cx="${x}" cy="${y}" r="7" fill="${CU}"/><circle cx="${x}" cy="${y}" r="3" fill="#3a2f1a"/>`;
  return `<rect x="20" y="16" width="280" height="140" rx="6" fill="${BOARD}" stroke="#8f7740" stroke-width="2"/>${h}${blob(104, 78, 9)}${blob(214, 78, 9)}${line('M104 78H214', '#59646b', 3).replace('/>', ' stroke-dasharray="6 6"/>')}${t(159, 180, 'Alttan görünüş: eleman öbür yüzde', 'middle', 13)}`;
})();
const fig = (w, h, b, n) => () => pic(w, h, b, n);
const SHINY = ['Lehim parlak ve düzgün', 'Soğurken kıpırdatmadım'];

/* ---------- U2 ölçüm şemaları ---------- */
const LBL = ['R2', '68 kΩ', 'LDR', 'R3', '1 kΩ', 'LED', 'TR1 BD139', '12 V'];
const ldrSch = (a, b) => () => SCH.ldr(LBL, (a ? dot(...a, RED) : '') + (b ? dot(...b) : ''));
const BASE = ldrSch([160, 150], [214, 216]);
const ACID = 'Gözlük, eldiven ve önlük taktım';
// U3 ve U4'ün ortak yapım adımları. n: kartın adı, net: bağlantı sayısı
const make = (k, n, net, sch, x) => [
  ['Şema ve elemanlar', 'K', 1, 'Elemanlar', 'Şemayı kâğıda çiz, elemanları topla ve ölç.', sch, x.part],
  ['Yerleşim', 'K', 1, 'Yerleşim', 'Elemanları milimetrik kâğıda <b>üstten bakar gibi</b> diz, bacakların yerini işaretle.', card(k, { pads: 1, parts: 1, names: 1, grid: 1 }, `${n}: elemanların yerleşimi, üstten`), ['Ped aralıklarını elemandan ölçtüm', ...x.place]],
  ['Patern', 'K', 1, 'Patern', `Pedleri yollarla birleştir. Şemadaki <b>${net} bağlantıyı</b> tek tek işaretle.`, card(k, { pads: 1, tracks: 1, names: 1, grid: 1 }, `${n}: patern, üstten`), [`${net} bağlantının hepsi var`, 'Yollar kesişmiyor', ...x.track]],
  ['Aktarma', 'K', 1, 'Aktarma', 'Bakırı zımparala. Çizimin <b>aynasını</b> karbon kâğıdıyla bakıra geçir, kalemle doldur.', card(k, { pads: 1, tracks: 1, ink: 1, m: 1 }, `${n}: bakır yüze çizilen ayna görüntüsü`), ['Bakır temiz ve parlak', x.side, 'Boyada boşluk yok', 'Yollar birbirine değmiyor']],
  ['Eritme', 'K', 1, 'Eritme', 'Plaketi plastik maşayla banyoya koy. Açık bakır bitince çıkar, yıka, boyayı sil.', bath(k), [ACID, 'Karışımı öğretmen hazırladı', 'Açık yerlerde bakır kalmadı', 'Bol suyla yıkayıp kuruttum', 'Boyayı sildim']],
  ['Delme ve yol ölçme', 'K', 1, 'Delme', `Pedleri del, ${x.big} için <b>1,3 mm</b> uç kullan. Boş kartta yolları buzzerla ölç.`, card(k, { pads: 1, tracks: 1, hole: 1, m: 1 }, `${n}: delinmiş kart, bakır yüz`), ['Delikler pedlerin ortasında', `${net} bağlantının hepsi ötüyor`, 'Yan yana yollar ötmüyor', 'Kısa devre varsa maket bıçağıyla kazıdım']],
  ['Montaj', 'K', 1, 'Montaj', x.how, card(k, { real: 1, names: 1 }, `${n}: elemanlar takılı, üstten`), ['Elemanlar tam oturdu, bacaklarını hafifçe kıvırdım', ...x.dir, 'Lehimler parlak, köprü yok', 'Fazla bacakları kestim']],
];

/* ---------- U3 ve U4 şemaları ---------- */
const flipSch = () => SCH.flip(['1 kΩ', '10 kΩ', '220 µF', 'TR1', 'TR2', '+12 V']);
const gnd = (x, y) => `<path d="M${x - 10} ${y}h20M${x - 6} ${y + 5}h12M${x - 2} ${y + 10}h4"/>`;
const box = (x, y, n) => `<rect x="${x}" y="${y - 19}" width="76" height="38" rx="3" fill="var(--card-2)"/>${L(x + 38, y + 6, n, 'middle', 16)}`;
const probe2 = (a, b) => dot(...a, RED) + dot(...b);
const gucSch = (x = '') => () => svg('0 0 400 316', `<path d="M14 92H36M14 132H36M86 92H140V106M112 92V40H186M112 92V178H186M61 144V156M140 118V140M160 40V56M160 62V78M224 59V78M262 40H368M304 40V56M304 62V78M160 178V196M160 202V222M262 178H368M304 178V182M224 197V232H304V228M304 232V246M304 292V298M346 178V196M346 208V226"/>
  <circle cx="10" cy="92" r="4"/><circle cx="10" cy="132" r="4"/>${L(2, 78, '12 V', 'start', 14)}${L(10, 118, '~', 'middle', 18)}
  <rect x="36" y="80" width="50" height="64" rx="3" fill="var(--card-2)"/><path d="M50 102L72 113L50 124Z"/><path d="M73 102V124" stroke-width="3.500"/>${L(61, 72, 'D1–D4', 'middle', 14)}${gnd(61, 156)}
  ${cpV(140, 112, true)}${L(156, 112, 'C1')}${L(156, 128, '1000 µF')}${gnd(140, 140)}
  ${box(186, 40, '7812')}${gnd(224, 78)}${cpV(160, 59)}${L(146, 64, 'C2', 'end')}${gnd(160, 78)}${cpV(304, 59)}${L(320, 64, 'C3')}${gnd(304, 78)}<circle cx="372" cy="40" r="4"/>${L(372, 26, '+12 V', 'middle', 15)}
  ${box(186, 178, 'LM317')}${cpV(160, 199)}${L(146, 204, 'C4', 'end')}${gnd(160, 222)}${resV(304, 182)}${L(292, 206, 'R1', 'end')}${L(292, 221, '220 Ω', 'end')}${L(216, 214, 'ADJ', 'end')}
  ${resV(304, 246)}<path d="M286 284L320 254M320 254l-9 1.500M320 254l-2.500 8.500"/>${L(328, 272, 'POT 5 kΩ')}${gnd(304, 298)}${cpV(346, 199, true)}${L(362, 204, 'C5')}${gnd(346, 226)}<circle cx="372" cy="178" r="4"/>${L(366, 164, 'Ayarlı', 'middle', 15)}
  ${[[112, 92], [160, 40], [304, 40], [160, 178], [304, 178], [346, 178], [304, 232]].map((p) => nd(...p)).join('')}${x}`, ' role="img" aria-label="Köprü diyot, filtre kondansatörü, 7812 ile 12 volt ve LM317 ile ayarlı çıkış veren güç kaynağı"');
const G7 = [224, 78];

export const UYG8 = {
  1: {
    title: 'Lehimleme ve Lehim Sökme', short: 'Kablo, tel küp, delikli plaket, pompa ve fitil',
    amac: 'Altı küçük işle lehimlemeyi ve lehim sökmeyi öğrenmek.',
    malzeme: ['Havya ve standı', 'Lehim teli 0,8 – 1 mm', 'Lehim pastası', 'Lehim pompası', 'Emme fitili', 'Delikli plaket', 'Birkaç direnç', 'Çok telli kablo', 'Tek telli kablo (1 m)', 'Makaron', 'Zımpara', 'Yan keski ve kargaburnu', 'Cımbız', 'Gözlük ve önlük'],
    warn: 'Havyayı yalnız sapından tut, işin bitince <b class="in">standına</b> koy. Pencereyi aç, gözlük tak. İş bitince ellerini yıka.',
    start: 'İşe başla', tab: 'Yap', inputs: [], why: '',
    rows: () => [
      ['Kablo ucu', 'K', 1, 'Kablo ucu', 'Çok telli kablodan <b>10 cm</b> kes. Ucunu soy, telleri bük, lehimle.', fig(350, 152, UCU, 'Lehimden önce ve sonra kablo ucu'), ['Ucu 5 – 7 mm soydum', 'Telleri büküp az pasta sürdüm', 'Lehim bütün tellere yayıldı', ...SHINY]],
      ['Kablo eki', 'K', 1, 'Kablo eki', 'İki kablonun uçlarını soy. <b>Önce makaronu geçir</b>, sonra uçları birbirine sar ve lehimle.', fig(320, 168, EK, 'İki kablonun sarılıp lehimlenmesi'), ['Makaronu sarmadan önce geçirdim', 'Uçları sıkıca sardım', 'Lehimi havyaya değil, ek yerine verdim', 'Hafifçe çekince ayrılmıyor', ...SHINY, 'Soğuyunca makaronu ek yerine kaydırıp ısıttım']],
      ['Tel küp', 'K', 1, 'Tel küp', 'Tek telli kablodan <b>8 cm’lik 12 tel</b> kes. Önce iki kare yap, sonra dik tellerle birleştir.', fig(320, 194, KUP, 'Telden yapılmış küp'), ['Uçları açıp zımparaladım', 'Köşelere az pasta sürdüm', 'İki kareyi lehimledim', 'Dik telleri lehimledim', 'Sekiz köşe de sağlam', 'Küp düzgün duruyor']],
      ['Delikli plaket', 'K', 1, 'Delikli plaket', 'Direnci deliklere tak, kartı çevir, iki bacağını lehimle.', fig(320, 190, DELIKLI, 'Delikli plaketin alt yüzü'), ['Havyayı ped ve bacağa birlikte değdirdim', 'Lehim pedi kapladı, yandaki pede taşmadı', 'Fazla bacağı kestim', ...SHINY]],
      ['Pompayla sökme', 'K', 1, 'Pompa', 'Lehimlediğin direncin <b>bir bacağını</b> pompayla sök.', fig(320, 214, OUT.pompa.L[2][3](), 'Havya ve pompayla sökme'), ['Pompayı önceden kurdum', 'Lehim tam eriyince düğmeye bastım', 'Delik temizlendi', 'Ped yerinde, kalkmadı']],
      ['Fitille sökme', 'K', 1, 'Fitil', '<b>Öbür bacağı</b> fitille sök, direnci çıkar.', fig(320, 214, OUT.fitil.L[1][3](), 'Havya ve fitille sökme'), ['Havyayı fitilin üstüne bastırdım', 'Havyayı ve fitili birlikte kaldırdım', 'Fitilin kullanılan ucunu kestim', 'Direnç zorlamadan çıktı', 'Ped yerinde, kalkmadı', 'Havyayı fişten çektim']],
    ],
    extra: () => '',
    learn: 'Lehimlerin mat, pütürlü ya da top gibi çıktıysa <a href="#/konu/lehimleme?birim=tee9-8">Lehimleme</a> konusunda Hatalar bölümüne bak.',
  },
  2: {
    title: 'LDR\'li Devre Kartı', short: 'Karanlıkta LED yakan devrenin baskı devresi',
    amac: 'LDR\'li devrenin baskı devresini yapmak, kartı çalıştırmak ve ölçmek.',
    malzeme: ['Bakırlı plaket', 'BD139 (TR1)', 'LDR', '68 kΩ direnç (R2)', '1 kΩ direnç (R3)', 'Kırmızı LED', '2\'li klemens', '12 V DC güç kaynağı', 'Baskı devre kalemi', 'Milimetrik ve karbon kâğıdı', 'Matkap', '0,8 – 1 – 1,3 mm uç', 'Plastik maşa', 'Havya ve lehim', 'Lehim pompası', 'Zımpara', 'Maket bıçağı', 'Yan keski', 'Multimetre', 'Gözlük, eldiven, önlük'],
    warn: 'Asit karışımını <b class="in">yalnız öğretmen</b> hazırlar. Delerken, eritirken ve bacak keserken gözlük tak. Enerjiyi öğretmenin kontrol ettikten sonra ver.',
    start: 'Karta başla', tab: 'Yap', inputs: [],
    rows: () => [
      ['Şema ve elemanlar', 'K', 1, 'Elemanlar', 'Şemayı kâğıda çiz, elemanları topla ve ölç.', ldrSch(), ['R2 = 68 kΩ, R3 = 1 kΩ ölçtüm', 'LDR\'yi kapatınca direnci arttı', 'LED\'i ve transistörü diyot kademesinde denedim', 'BD139\'un bacaklarını kataloğundan buldum']],
      ['Yerleşim', 'K', 1, 'Yerleşim', 'Elemanları milimetrik kâğıda <b>üstten bakar gibi</b> diz, bacakların yerini işaretle.', card('ldr', { pads: 1, parts: 1, names: 1, grid: 1 }, 'Elemanların yerleşimi, üstten'), ['Ped aralıklarını elemandan ölçtüm', 'LED\'in düz kenarı transistörün orta bacağına yakın', 'TR1\'in yazılı yüzü LED\'e bakıyor', 'Klemens kartın kenarında']],
      ['Patern', 'K', 1, 'Patern', 'Pedleri yollarla birleştir. Şemadaki <b>5 bağlantıyı</b> tek tek işaretle.', card('ldr', { pads: 1, tracks: 1, names: 1, grid: 1 }, 'LDR’li devrenin paterni, üstten'), ['5 bağlantının hepsi var', 'Yollar kesişmiyor', 'Köşeler eğik', 'Yollar arası en az 1 mm']],
      ['Aktarma', 'K', 1, 'Aktarma', 'Bakırı zımparala. Çizimin <b>aynasını</b> karbon kâğıdıyla bakıra geçir, kalemle doldur.', card('ldr', { pads: 1, tracks: 1, ink: 1, m: 1 }, 'Bakır yüze çizilen ayna görüntüsü'), ['Bakır temiz ve parlak', 'Klemens tarafı bakır yüzde sağda', 'Boyada boşluk yok', 'Yollar birbirine değmiyor']],
      ['Eritme', 'K', 1, 'Eritme', 'Plaketi plastik maşayla banyoya koy. Açık bakır bitince çıkar, yıka, boyayı sil.', bath('ldr'), [ACID, 'Karışımı öğretmen hazırladı', 'Açık yerlerde bakır kalmadı', 'Bol suyla yıkayıp kuruttum', 'Boyayı sildim']],
      ['Delme ve yol ölçme', 'K', 1, 'Delme', 'Pedleri del, klemens için <b>1,3 mm</b> uç kullan. Boş kartta yolları buzzerla ölç.', card('ldr', { pads: 1, tracks: 1, hole: 1, m: 1 }, 'Delinmiş kart, bakır yüz'), ['Delikler pedlerin ortasında', '5 bağlantının hepsi ötüyor', 'Yan yana yollar ötmüyor', 'Kısa devre varsa maket bıçağıyla kazıdım']],
      ['Montaj', 'K', 1, 'Montaj', 'Önce dirençleri, sonra LDR, LED, transistör ve klemensi tak. Bakır yüzden lehimle.', card('ldr', { real: 1, names: 1 }, 'Elemanlar takılı kart, üstten'), ['Elemanlar tam oturdu, bacaklarını hafifçe kıvırdım', 'LED\'in düz kenarı R3\'ün karşı tarafında', 'TR1\'in yazılı yüzü LED\'e bakıyor', 'Lehimler parlak, köprü yok', 'Fazla bacakları kestim']],
      ['Kısa devre ölçümü', 'G', 1, 'Kısa devre', 'Enerji <b>yokken</b> buzzer kademesinde artı ve eksi girişe dokun. Ne oldu?', ldrSch([112, 30], [112, 216]), ['Ötmedi', 'Öttü'], { bad: 'Kısa devre var. Enerji verme, lehim köprüsü ya da bakır artığı ara.' }],
      ['Aydınlıkta LED', 'G', 2, 'Aydınlıkta', 'Öğretmeninle <b>12 V</b> ver. LDR iyi ışık alsın. LED ne durumda?', ldrSch(), ['Yanıyor', 'Yanmıyor'], { bad: 'Yanmaması gerekirdi. LDR\'ye daha çok ışık tut. Sönmüyorsa LDR\'nin ve transistörün bağlantısına bak.' }],
      ['Aydınlıkta beyz', 'V', 0.3, 'Beyz, aydınlık', 'Kırmızı prob <b>beyzde</b>, siyah prob <b>0 V</b>\'ta. Kademe: <b>DCV</b>.', BASE, '', { range: [0.05, 0.6], far: 'LDR yeterince ışık alıyor mu? R2\'nin değerini kontrol et.' }],
      ['Karanlıkta LED', 'G', 1, 'Karanlıkta', 'LDR\'nin üstünü <b>tamamen kapat</b>. LED ne yaptı?', ldrSch(), ['Yandı', 'Yanmadı'], { bad: 'Yanması gerekirdi. LED\'in yönüne, transistörün bacaklarına ve lehimlere bak.' }],
      ['Karanlıkta beyz', 'V', 0.7, 'Beyz, karanlık', 'LDR kapalı kalsın. Beyz ile 0 V arasını yeniden ölç.', BASE, '', { range: [0.6, 0.85], far: 'Daha yüksekse transistörün beyz ya da emiter lehimi açıktır. Düşükse LDR ışık alıyordur.' }],
      ['R3 uçları', 'V', 9, 'R3, karanlık', 'LDR kapalıyken R3\'ün <b>iki ucunu</b> ölç.', ldrSch([214, 33], [214, 81]), '', { range: [5.5, 10.4], far: 'LED yanıyor mu? R3\'ün değerini ve kaynağın 12 V olduğunu kontrol et.' }],
    ],
    extra: (m) => (m[12] > 0 ? `<span>LED akımı = R3 gerilimi / R3</span><span class="oh-f">${si(m[12], 'V')} / 1 kΩ = <b>${si(m[12] / 1000, 'A')}</b></span>` : ''),
    why: 'LDR\'nin direnci ışığa göre çok değişir. Her transistörün kazancı da farklıdır. Bu yüzden tek değer değil, <b>aralık</b> verilir.',
    learn: 'Karanlıkta LDR\'nin direnci artar, beyz yaklaşık <b>0,7 V</b> olur, transistör iletime geçer ve LED yanar.',
    after: 'LDR\'nin üstünü yavaşça kapat. LED\'in hangi ışıkta yanmaya başladığını izle.',
    end: 'Enerjiyi kes, havyayı fişten çek, masanı topla.',
  },
  3: {
    title: 'Flip Flop Kartı', short: 'İki LED\'i sırayla yakan devrenin baskı devresi',
    amac: 'Flip flop devresinin baskı devresini yapmak ve yanıp sönme süresini ölçmek.',
    malzeme: ['Bakırlı plaket', '2 BD139 (TR1, TR2)', '2 adet 1 kΩ (R1, R4)', '2 adet 10 kΩ (R2, R3)', '2 adet 220 µF 25 V (C1, C2)', '2 kırmızı LED', '2\'li klemens', '12 V DC güç kaynağı', 'Baskı devre kalemi', 'Milimetrik ve karbon kâğıdı', 'Matkap', '0,8 – 1 – 1,3 mm uç', 'Plastik maşa', 'Havya ve lehim', 'Lehim pompası', 'Zımpara', 'Maket bıçağı', 'Yan keski', 'Multimetre', 'Süreölçer (telefon)', 'Gözlük, eldiven, önlük'],
    warn: 'Asit karışımını <b class="in">yalnız öğretmen</b> hazırlar. Delerken, eritirken ve bacak keserken gözlük tak. Kondansatör ters takılırsa patlayabilir. Enerjiyi öğretmenin kontrol ettikten sonra ver.',
    start: 'Karta başla', tab: 'Yap', inputs: [],
    rows: () => [
      ...make('flip', 'Flip flop kartı', 8, flipSch, {
        big: 'klemens',
        part: ['R1 ve R4: 1 kΩ ölçtüm', 'R2 ve R3: 10 kΩ ölçtüm', 'C1 ve C2\'nin eksi şeridini buldum', 'İki transistörü diyot kademesinde denedim'],
        place: ['Kart iki yarım: sol ve sağ birbirine benziyor', 'TR1 ile TR2\'nin yazılı yüzleri ters yöne bakıyor', 'Klemens kartın kenarında'],
        track: ['C1\'in + ucu TR1\'in orta bacağında', 'C2\'nin + ucu TR2\'nin orta bacağında'],
        side: 'Klemens tarafı bakır yüzde sağda',
        how: 'Önce dirençleri, sonra LED, transistör, klemens ve kondansatörleri tak. Bakır yüzden lehimle.',
        dir: ['LED\'lerin düz kenarı kondansatör tarafında', 'Kondansatörlerin şeridi kartın ortasına bakıyor', 'TR1\'in yazılı yüzü aşağı, TR2\'ninki yukarı'],
      }),
      ['Kısa devre ölçümü', 'G', 1, 'Kısa devre', 'Enerji <b>yokken</b> buzzer kademesinde artı ve eksi girişe dokun. Ne oldu?', flipSch, ['Ötmedi', 'Sürekli öttü'], { bad: 'Kısa devre var. Enerji verme, lehim köprüsü ya da bakır artığı ara.' }],
      ['LED\'ler', 'G', 1, 'LED\'ler', 'Öğretmeninle <b>12 V</b> ver. LED\'ler ne yapıyor?', flipSch, ['Sırayla yanıp sönüyor', 'Biri hep yanıyor', 'İkisi de hep yanıyor', 'Hiçbiri yanmıyor'], { bad: 'Sırayla yanmalıydı. Enerjiyi kes. Kondansatörlerin yönüne, transistörlerin bacaklarına ve R2 ile R3\'ün lehimlerine bak.' }],
      ['10 yanma süresi', 'T', 28, '10 yanma', 'Bir LED\'in <b>10 kez</b> yanmasını say. Yandığı an 0 diyerek başla, 10 deyince durdur.', flipSch, '', { range: [14, 42], du: 's', ph: '', far: 'Aynı LED\'i mi saydın? C1, C2, R2 ve R3\'ün değerlerini kontrol et.' }],
    ],
    extra: (m) => (m[9] > 0 ? `<span>Bir tur = süre / 10</span><span class="oh-f">${si(m[9], 's')} / 10 = <b>${si(m[9] / 10, 's')}</b></span><span>Hesap: 0,69 × (R2 × C1 + R3 × C2) ≈ <b>3 s</b></span>` : ''),
    why: 'Elektrolitik kondansatörün değeri yazandan <b>%20</b> farklı olabilir. 12 V beslemede kapalı transistörün beyzi kısa süre yaklaşık <b>−9 V</b>\'a iner. BD139\'un beyz – emiter arası ters yönde en çok 5 V\'a dayanır. Fazlasında akım geçer, kondansatör erken boşalır ve süre hesaptan <b>kısa</b> çıkabilir.',
    learn: 'Kondansatörler sırayla dolup boşalır, transistörler sırayla iletime geçer. Kondansatör ya da beyz direnci büyüdükçe yanıp sönme <b>yavaşlar</b>.',
    end: 'Enerjiyi kes, havyayı fişten çek, masanı topla.',
  },
  4: {
    title: 'Güç Kaynağı Kartı', short: '+12 V ve ayarlı çıkışlı güç kaynağı',
    amac: 'Sabit 12 V ve ayarlı çıkış veren güç kaynağının baskı devresini yapmak ve ölçmek.',
    malzeme: ['Bakırlı plaket 8 × 10 cm', 'Trafo 230 / 12 V', '4 diyot 1N4001 (D1–D4)', '1000 µF 35 V (C1)', '3 adet 100 nF (C2, C3, C4)', '1 µF 50 V (C5)', '7812', 'LM317', '220 Ω direnç (R1)', 'Potansiyometre 5 kΩ (POT)', 'Plastik kutu', 'Sigorta ve anahtar', 'Born vida', '2 soğutucu', 'Bağlantı kablosu', 'Baskı devre kalemi', 'Milimetrik ve karbon kâğıdı', 'Matkap', '0,8 – 1 – 1,3 mm uç', 'Plastik maşa', 'Havya ve lehim', 'Lehim pompası', 'Zımpara', 'Maket bıçağı', 'Yan keski', 'Multimetre', 'Gözlük, eldiven, önlük'],
    warn: `${HVP} ${CAP('1 dakika')} Asit karışımını <b class="in">yalnız öğretmen</b> hazırlar.`,
    hv: `${HV} 1 dakika bekle, kondansatör boşalsın.`,
    start: 'Karta başla', tab: 'Yap', inputs: [],
    rows: () => [
      ...make('guc', 'Güç kaynağı kartı', 7, gucSch(), {
        big: 'POT ve kablo uçları',
        part: ['Dört diyodu diyot kademesinde denedim', 'C1 ve C5\'in eksi şeridini buldum', '7812 ve LM317\'nin bacaklarını kataloğundan buldum', 'POT\'un uçları arasında yaklaşık 5 kΩ ölçtüm'],
        place: ['Trafo kartın dışında', 'Her entegreye ayrı soğutucu yeri var, birbirine değmiyor', 'POT\'a kutunun dışından ulaşılır', '7812 ile LM317\'nin yazılı yüzleri ters yöne bakıyor'],
        track: ['Besleme ve 0 V yolları kalın', 'POT\'un orta ucu 0 V\'a bağlı'],
        side: 'Trafo girişi bakır yüzde sağda',
        how: 'Önce dirençle diyotları, sonra küçük kondansatörleri, entegreleri, POT\'u ve C1\'i tak. Bakır yüzden lehimle.',
        dir: ['D1 ve D2\'nin çizgisi C1\'in + ucuna giden yolda', 'D3 ve D4\'ün çizgisi trafo girişinde', 'C1\'in şeridi 0 V tarafında', 'C5\'in şeridi 0 V tarafında', 'Soğutucuları vidaladım, birbirine değmiyorlar', '7812\'nin yazılı yüzü aşağı, LM317\'ninki yukarı'],
      }),
      ['Kutu ve bağlantılar', 'K', 1, 'Kutu', '<b>Fiş çekiliyken</b> kartı ve trafoyu kutuya sabitle, kabloları bağla. 230 V tarafını öğretmenin kontrol etsin.', card('guc', { real: 1, names: 1 }, 'Güç kaynağı kartının giriş ve çıkış uçları'), ['Trafonun 12 V uçları ~ pedlerinde', '230 V tarafında sigorta var', '230 V uçlarının hepsi yalıtılmış', 'Açıkta metal uç yok', 'Kapağı vidalarla kapattım', 'Öğretmenim kontrol etti']],
      ['Kısa devre ölçümü', 'G', 1, 'Kısa devre', 'Fiş çekiliyken buzzer kademesinde <b>+12 V</b> çıkışı ile <b>0 V</b> arasına dokun. Ne oldu?', gucSch(probe2([372, 40], G7)), ['Ötmedi ya da kısa bir bip', 'Sürekli öttü'], { bad: 'Kısa devre var. Enerji verme, lehim köprüsü ya da bakır artığı ara.' }],
      ['Trafo çıkışı', 'V', 12, 'Trafo, AC', 'Öğretmenin enerjiyi versin. Kademe: <b>ACV</b>. Yalnız trafonun <b>12 V</b> uçlarını ölç.', figTr, '', { range: [11, 16], far: 'Kademeyi ve trafonun uçlarını kontrol et.' }],
      ['C1 uçları', 'V', 15.6, 'C1', 'Kademe: <b>DCV</b>. C1\'in iki ucunu ölç.', gucSch(probe2([140, 99], [140, 133])), '', FIN],
      ['+12 V çıkışı', 'V', 12, '+12 V', 'Kırmızı prob <b>+12 V</b> çıkışında, siyah prob <b>0 V</b>\'ta.', gucSch(probe2([372, 40], G7)), '', { range: [11.4, 12.6], far: '7812\'nin bacaklarını ve girişini kontrol et. Girişte en az 14 V olmalı.' }],
      ['Ayarlı çıkış: en düşük', 'V', 1.25, 'Ayarlı, en düşük', 'Kırmızı probu <b>ayarlı</b> çıkışa al. POT\'u en düşüğe çevir.', gucSch(probe2([372, 178], [346, 226])), '', { range: [1.15, 1.4], far: 'R1\'i, POT\'un orta ucunu ve LM317\'nin bacaklarını kontrol et.' }],
      ['Ayarlı çıkış: en yüksek', 'V', 14, 'Ayarlı, en yüksek', 'POT\'u yavaşça en yükseğe çevir.', gucSch(probe2([372, 178], [346, 226])), '', { range: [12, 20.5], far: 'C1 gerilimi normal mi? POT\'un değerini kontrol et.' }],
      ['5 V ayarı', 'V', 5, '5 V ayarı', 'POT\'u çevirip çıkışı <b>5 V</b> yap.', gucSch(probe2([372, 178], [346, 226])), '', { range: [4.8, 5.2], far: 'POT\'u çok az çevirerek yeniden ayarla.' }],
    ],
    extra: (m) => (m[10] > 0 && m[13] > 0 ? `<span>C1\'de <b>${si(m[10], 'V')}</b>, ayarlı çıkışta en çok <b>${si(m[13], 'V')}</b> var. ${m[13] < m[10] ? `Aradaki <b>${si(m[10] - m[13], 'V')}</b> LM317\'nin çalışması için gereken paydır.` : 'Çıkış girişten büyük olamaz. Yeniden ölç.'}</span>` : ''),
    why: 'Trafonun çıkışı yüke ve şebekeye göre değişir. 7812\'nin çıkışı <b>11,4 – 12,6 V</b> arasında olabilir.',
    learn: 'Formüle göre 5 kΩ ile çıkış 25 V\'u geçerdi. Ama çıkış, girişten büyük olamaz. Bu yüzden C1 geriliminin yaklaşık <b>2 V altında</b> durur.',
    end: 'Fişi çek, 1 dakika bekle, masanı topla.',
  },
};
