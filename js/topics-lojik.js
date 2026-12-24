// 11. sınıf 1.3–1.5 Lojik entegreler, seviyeler, kapılar, ifade ve devre
import { $, $$, num } from './util.js';
import { mountTabs, mountMcq } from './topics-b6.js';
import { rows, chips } from './topics-diode.js';
import { pic, t, line, INK } from './topics-solder.js';
import { deckOf, tabs, choose, pick } from './topics-vam.js';
import { example } from './topics-guc.js';
import { fig, tw } from './topics-sim.js';

const KG = 'Kapı\u200b'; // lojik kapı etiketi: görünmez ek, İngilizcede "Door" yerine "Gate" çıksın diye
const BL = '#1f62a8', RED = '#c0392b', GR = '#1c8a4c', GY = '#8b949a', OR = '#e07b1f', ON = '#fbd3a6', YL = '#ffc928';
const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const kar = (a) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = rnd(0, i); [b[i], b[j]] = [b[j], b[i]]; } return b; };
const more = (b, h) => `<details class="st"><summary><span style="flex:1">Ek bilgi: ${b}</span><span class="chev">›</span></summary>${h}</details>`;
// Üstü çizgili (değil) yazı
export const ov = (s) => `<i style="font-style:normal;border-top:2px solid;padding-top:1px;display:inline-block;line-height:1.15" title="değili">${s}</i>`;

/* ===================== Kapılar ===================== */
// bir: tek girişli, not: çıkışta yuvarlak
export const KP = {
  not: { ad: 'DEĞİL', en: 'NOT', ic: '7404', bir: 1, yuv: 1, sek: 'buf', f: (a) => 1 - a, y: ov('A'), d: 'Girişin <b>tersini</b> verir.' },
  buf: { ad: 'TAMPON', en: 'BUFFER', ic: '7407', bir: 1, sek: 'buf', f: (a) => a, y: 'A', d: 'Çıkış, girişin <b>aynısıdır</b>. Zayıf sinyali güçlendirmek için kullanılır.' },
  and: { ad: 'VE', en: 'AND', ic: '7408', sek: 'and', f: (a, b) => a & b, y: 'A · B', d: 'Yalnız <b>bütün girişler 1</b> iken çıkış 1 olur.' },
  or: { ad: 'VEYA', en: 'OR', ic: '7432', sek: 'or', f: (a, b) => a | b, y: 'A + B', d: 'Girişlerden <b>en az biri 1</b> ise çıkış 1 olur.' },
  nand: { ad: 'VE DEĞİL', en: 'NAND', ic: '7400', yuv: 1, sek: 'and', f: (a, b) => 1 - (a & b), y: ov('A · B'), d: 'VE kapısının tersi. Yalnız <b>bütün girişler 1</b> iken çıkış 0 olur.' },
  nor: { ad: 'VEYA DEĞİL', en: 'NOR', ic: '7402', yuv: 1, sek: 'or', f: (a, b) => 1 - (a | b), y: ov('A + B'), d: 'VEYA kapısının tersi. Yalnız <b>bütün girişler 0</b> iken çıkış 1 olur.' },
  xor: { ad: 'ÖZEL VEYA', en: 'XOR', ic: '7486', sek: 'xor', f: (a, b) => a ^ b, y: 'A ⊕ B', d: 'Girişler <b>birbirinden farklıysa</b> çıkış 1 olur.' },
  xnor: { ad: 'ÖZEL VEYA DEĞİL', en: 'XNOR', ic: '4077', yuv: 1, sek: 'xor', f: (a, b) => 1 - (a ^ b), y: ov('A ⊕ B'), d: 'Girişler <b>birbirinin aynısıysa</b> çıkış 1 olur.' },
};
// Kapı gövdesi: sola bakan taban ortası (0,0), boyu 40, eni 40. Uç noktası: 40 ya da yuvarlakla 48
export const govde = (k, w = 2.5, fl = '#fff') => {
  const { sek, yuv } = KP[k], st = `fill="${fl}" stroke="${INK}" stroke-width="${w}"`;
  const p = { buf: 'M0 -20L40 0L0 20Z', and: 'M0 -20H20A20 20 0 0 1 20 20H0Z', or: 'M-4 -20Q26 -20 40 0Q26 20 -4 20Q8 0 -4 -20Z' };
  return `<path d="${p[sek] || p.or}" ${st}/>${sek === 'xor' ? `<path d="M-11 -20Q1 0 -11 20" fill="none" stroke="${INK}" stroke-width="${w}"/>` : ''}${yuv ? `<circle cx="44" cy="0" r="4.5" ${st}/>` : ''}`;
};
export const ucu = (k) => (KP[k].yuv ? 49 : 40);
const RK = (v) => (v === undefined ? INK : v ? OR : GY);
const LED = (x, y, v, ad = 'Y') => `${v ? `<circle cx="${x}" cy="${y}" r="25" fill="${YL}" opacity=".35"/>` : ''}<circle cx="${x}" cy="${y}" r="16" fill="${v ? YL : '#fff'}" stroke="${INK}" stroke-width="2.5"/>${tw(x, y + 6, v === undefined ? '?' : v, 17, INK)}${ad ? tw(x, y - 28, ad, 16, BL) : ''}`;
const GIR = (x, y, ad, v, tap) => `<g ${tap ? `class="hsw" data-in="${ad}" style="cursor:pointer"` : ''}><rect x="${x - 34}" y="${y - 19}" width="60" height="38" rx="8" fill="${v ? ON : '#fff'}" stroke="${v ? OR : INK}" stroke-width="2.5"/>${tw(x - 18, y + 6, ad, 18, BL)}${tw(x + 8, y + 7, v === undefined ? '?' : v, 20, INK)}</g>`;
const kapiCiz = (k, a, b, tap, y0 = 62, giz) => {
  const K = KP[k], y = K.f(a, b), u = ucu(k);
  return `${K.bir ? line(`M70 ${y0}H140`, RK(a), 4) : line(`M70 ${y0 - 24}H112V${y0 - 11}H142`, RK(a), 4) + line(`M70 ${y0 + 24}H112V${y0 + 11}H142`, RK(b), 4)}${line(`M${138 + u} ${y0}H262`, giz ? INK : RK(y), 4)}<g transform="translate(138 ${y0})">${govde(k)}</g>${K.bir ? GIR(44, y0, 'A', a, tap) : GIR(44, y0 - 24, 'A', a, tap) + GIR(44, y0 + 24, 'B', b, tap)}${LED(278, y0, giz ? undefined : y)}`;
};
export const kapiFig = (k, a, b, giz) => pic(320, 118, kapiCiz(k, a, b, 0, 62, giz), giz === 2 ? 'Bir lojik kapı sembolü' : `${KP[k].ad} kapısı, A ${a}${KP[k].bir ? '' : `, B ${b}`}`);
export const semFig = (k) => pic(200, 92, `${KP[k].bir ? line('M30 46H80', INK, 3) : line('M30 35H82M30 57H82', INK, 3)}${line(`M${78 + ucu(k)} 46H172`, INK, 3)}<g transform="translate(78 46)">${govde(k)}</g>`, 'Lojik kapı sembolü');

/* ---------- Anahtarlı eşdeğer devre ---------- */
// Yatay anahtar: sol ucu (x,y), boyu 44
const anh = (x, y, on, ad, dik) => `<g class="hsw" data-in="${ad}" style="cursor:pointer"><rect x="${x - 6}" y="${y - 30}" width="56" height="40" fill="transparent"/><g ${dik ? `transform="rotate(90 ${x} ${y})"` : ''}>${line(on ? `M${x} ${y}H${x + 44}` : `M${x} ${y}L${x + 38} ${y - 18}`, on ? OR : INK, 3.5)}<circle cx="${x}" cy="${y}" r="4" fill="${INK}"/><circle cx="${x + 44}" cy="${y}" r="4" fill="${INK}"/></g></g>`;
const lmb = (x, y, v) => `${v ? `<circle cx="${x}" cy="${y}" r="24" fill="${YL}" opacity=".4"/>` : ''}<circle cx="${x}" cy="${y}" r="15" fill="${v ? YL : '#fff'}" stroke="${INK}" stroke-width="2.5"/>${line(`M${x - 10} ${y - 10}L${x + 10} ${y + 10}M${x + 10} ${y - 10}L${x - 10} ${y + 10}`, INK, 2)}`;
const dg = (x, y) => `<circle cx="${x}" cy="${y}" r="4" fill="${INK}"/>`;
const anahCiz = (k, a, b, Y) => {
  const y = KP[k].f(a, b), w = (d) => line(d, INK, 2.5), son = `${w(`M252 ${Y}H292V${Y + 30}M280 ${Y + 30}H304M285 ${Y + 36}H299`)}${tw(236, Y + 38, 'Y', 15, BL)}`, art = tw(26, Y - 12, '+5 V', 14, RED);
  if (k === 'and') return `${art}${w(`M12 ${Y}H50M94 ${Y}H134M178 ${Y}H221`)}${anh(50, Y, a, 'A')}${anh(134, Y, b, 'B')}${tw(72, Y + 24, 'A', 16, BL)}${tw(156, Y + 24, 'B', 16, BL)}${lmb(236, Y, y)}${son}`;
  if (k === 'or') return `${art}${w(`M12 ${Y}H70M70 ${Y - 24}V${Y + 26}M70 ${Y - 24}H96M70 ${Y + 26}H96M140 ${Y - 24}H166V${Y + 26}H140M166 ${Y}H221`)}${dg(70, Y)}${dg(166, Y)}${anh(96, Y - 24, a, 'A')}${anh(96, Y + 26, b, 'B')}${tw(118, Y - 4, 'A', 16, BL)}${tw(118, Y + 45, 'B', 16, BL)}${lmb(236, Y, y)}${son}`;
  if (k === 'buf') return `${art}${w(`M12 ${Y}H90M134 ${Y}H221`)}${anh(90, Y, a, 'A')}${tw(112, Y + 24, 'A', 16, BL)}${lmb(236, Y, y)}${son}`;
  if (k === 'xor' || k === 'xnor') {
    // İki vavien: üst tel A = 1, alt tel A = 0. XOR'da B ters bağlı
    const ya = a ? Y - 20 : Y + 20, bu = k === 'xor' ? !b : b, yb = bu ? Y - 20 : Y + 20;
    const e = (x, yy, s, g) => `<g class="hsw" data-in="${g}" style="cursor:pointer"><rect x="${Math.min(x, x + s * 34) - 6}" y="${Y - 30}" width="46" height="60" fill="transparent"/>${line(`M${x} ${Y}L${x + s * 32} ${yy}`, OR, 3.5)}</g>`;
    const no = (x, h, v) => tw(x, h, v, 13, GY);
    return `${art}${w(`M12 ${Y}H62M96 ${Y - 20}H148M96 ${Y + 20}H148M182 ${Y}H221`)}${[[62, Y], [96, Y - 20], [96, Y + 20], [148, Y - 20], [148, Y + 20], [182, Y]].map((p) => dg(...p)).join('')}${e(62, ya, 1, 'A')}${e(182, yb, -1, 'B')}${tw(62, Y + 26, 'A', 16, BL)}${tw(182, Y + 26, 'B', 16, BL)}${no(96, Y - 27, 1)}${no(96, Y + 36, 0)}${no(148, Y - 27, k === 'xor' ? 0 : 1)}${no(148, Y + 36, k === 'xor' ? 1 : 0)}${lmb(236, Y, y)}${son}`;
  }
  // Tersleyenler: anahtar lambayı köprüler, akımı direnç sınırlar
  const T = Y - 34, B = Y + 40, x2 = k === 'nor' ? 190 : 0;
  const r = `<rect x="58" y="${T - 9}" width="44" height="18" rx="3" fill="#fff" stroke="${INK}" stroke-width="2.5"/>${tw(80, T + 28, 'R', 15, INK)}`, gnd = w(`M12 ${B}H270M12 ${B}V${B + 8}M2 ${B + 8}H22M6 ${B + 14}H18`);
  const lam = `${w(`M250 ${T}V${Y - 12}M250 ${Y + 18}V${B}`)}${lmb(250, Y + 3, y)}${tw(280, Y + 9, 'Y', 15, BL)}`, ust = `${tw(26, T - 10, '+5 V', 14, RED)}${w(`M12 ${T}H58M102 ${T}H250M250 ${B}H252`)}${r}`;
  const dik = (x, y1, on, ad) => `<g class="hsw" data-in="${ad}" style="cursor:pointer"><rect x="${x - 26}" y="${y1 - 4}" width="44" height="42" fill="transparent"/>${line(on ? `M${x} ${y1}V${y1 + 32}` : `M${x} ${y1 + 32}L${x - 16} ${y1 + 5}`, on ? OR : INK, 3.5)}${dg(x, y1)}${dg(x, y1 + 32)}</g>${tw(x + 14, y1 + 22, ad, 16, BL)}`;
  if (k === 'nand') return `${ust}${gnd.replace('H270', 'H250')}${dg(160, T)}${dg(160, B)}${line(`M160 ${T}V${T + 4}M160 ${T + 36}V${T + 38}M160 ${T + 70}V${B}`, INK, 2.5)}${dik(160, T + 4, a, 'A')}${dik(160, T + 38, b, 'B')}${lam}`;
  const tek = (x, on, ad) => `${dg(x, T)}${dg(x, B)}${w(`M${x} ${T}V${Y - 14}M${x} ${Y + 18}V${B}`)}${dik(x, Y - 14, on, ad)}`;
  return `${ust}${gnd.replace('H270', 'H250')}${tek(x2 ? 140 : 160, a, 'A')}${x2 ? tek(x2, b, 'B') : ''}${lam}`;
};
export const kA = (k) => `${KP[k].ad} KAPISI`;
const ANAC = {
  and: 'İki anahtar <b>seri</b>. Lamba, ikisi de kapanınca yanar.', or: 'İki anahtar <b>paralel</b>. Biri kapanınca lamba yanar.', buf: 'Anahtar kapanınca lamba yanar, açılınca söner.',
  not: 'Anahtar kapanınca akım lambadan değil <b>anahtardan</b> geçer, lamba söner.', nand: 'İki anahtar da kapanınca lambanın iki ucu birleşir, lamba söner.', nor: 'Anahtarlardan biri kapanınca lambanın iki ucu birleşir, lamba söner.',
  xor: 'İki vavien anahtar. Konumları <b>farklıysa</b> akım geçer.', xnor: 'İki vavien anahtar. Konumları <b>aynıysa</b> akım geçer.',
};
export const tabloH = (k, a, b, giz) => { const K = KP[k], r = K.bir ? [[0], [1]] : [[0, 0], [0, 1], [1, 0], [1, 1]]; return `<table class="tbl"><tr><th>A</th>${K.bir ? '' : '<th>B</th>'}<th>Y</th></tr>${r.map((x) => `<tr class="${x[0] === a && (K.bir || x[1] === b) ? 'hl' : ''}">${x.map((v) => `<td>${v}</td>`).join('')}<td>${giz ? '?' : K.f(...x)}</td></tr>`).join('')}</table>`; };
// Kapı + anahtarlı devre + tablo; girişlere dokunulur
function kapiDene(box, ks, ust = '') {
  const s = { k: ks[0], A: 0, B: 0 };
  const go = (f) => {
    const K = KP[s.k], tr = ['not', 'nand', 'nor'].includes(s.k);
    box.innerHTML = `${ust}${chips('k', ks.map((k) => [k, kA(k)]), s.k)}${fig(pic(320, tr ? 246 : 210, `${kapiCiz(s.k, s.A, s.B, 1)}${line('M12 122H308', '#d5d1c4', 2)}${anahCiz(s.k, s.A, s.B, tr ? 182 : 164)}`, `${K.ad} kapısı ve anahtarlı eşdeğeri, A ${s.A}${K.bir ? '' : `, B ${s.B}`}, çıkış ${K.f(s.A, s.B)}`))}<p class="small muted center" style="margin:6px 0">Girişe ya da anahtara dokun.</p><p>${K.d}</p>${tabloH(s.k, s.A, s.B)}<p>${ANAC[s.k]}</p>${rows([['İngilizcesi', K.en], ['İfadesi', `Y = ${K.y}`, 1], ['Entegresi', K.ic]])}`;
    $$('[data-k]', box).forEach((b) => b.addEventListener('click', () => { s.k = b.dataset.k; go(`[data-k="${s.k}"]`); }));
    $$('[data-in]', box).forEach((b) => b.addEventListener('click', () => { s[b.dataset.in] ^= 1; go(); }));
    if (f) $(f, box).focus({ preventScroll: true });
  };
  go();
}

/* ===================== Entegre bacakları ===================== */
const DORT = [[[1, 2], 3], [[4, 5], 6], [[9, 10], 8], [[12, 13], 11]], TEK6 = [[[1], 2], [[3], 4], [[5], 6], [[9], 8], [[11], 10], [[13], 12]];
export const IC = {
  7404: ['not', TEK6], 7407: ['buf', TEK6], 7408: ['and', DORT], 7432: ['or', DORT], 7400: ['nand', DORT], 7486: ['xor', DORT],
  7402: ['nor', [[[2, 3], 1], [[5, 6], 4], [[8, 9], 10], [[11, 12], 13]]],
  4077: ['xnor', [[[1, 2], 3], [[5, 6], 4], [[8, 9], 10], [[12, 13], 11]]],
};
const PX = (p) => (p <= 7 ? 40 + (p - 1) * 40 : 40 + (14 - p) * 40), alt = (p) => p <= 7;
// 14 bacaklı entegre, üstten görünüş. o.l: { bacak: [yazı, renk] }, o.g: vurgulu kapı sırası, o.bos: kapılar gizli, o.q: bacak numarası yerine ? konan bacak
export const chipFig = (no, o = {}) => {
  const [k, G] = IC[no] || [], T = 44, B = 212, wr = (d, on) => line(d, on ? OR : INK, on ? 3 : 2);
  const kapi = ([gi, c], i) => {
    const a = alt(c), s = a ? -1 : 1, y0 = a ? B - 14 : T + 14, on = o.g === i, xs = gi.map(PX).sort((m, n) => m - n), cx = xs.length > 1 ? (xs[0] + xs[1]) / 2 : xs[0], xo = PX(c), sc = 0.72, uc = y0 + s * (ucu(k) * sc), yt = uc + s * 7, kenar = a ? B : T;
    return `${xs.length > 1 ? xs.map((x, j) => wr(`M${x} ${kenar}V${y0 - s * 6}H${cx + (j ? 7 : -7)}V${y0 + s * 3}`, on)).join('') : wr(`M${cx} ${kenar}V${y0}`, on)}${wr(`M${cx} ${uc}V${yt}H${xo}V${kenar}`, on)}<g transform="translate(${cx} ${y0}) rotate(${a ? -90 : 90}) scale(${sc})">${govde(k, 2.8, on ? ON : '#fff')}</g>`;
  };
  const bac = (p) => { const x = PX(p), a = alt(p), l = o.l?.[p], y = a ? B : T - 22; return `<rect x="${x - 9}" y="${y}" width="18" height="22" fill="${l ? l[1] || OR : '#c9d0d4'}" stroke="${INK}" stroke-width="1.5"/>${tw(x, y + 16, o.q === p ? '?' : p, 13, l && l[1] !== YL ? '#fff' : INK)}${l ? tw(x, a ? B + 40 : T - 30, l[0], 14, l[1] === YL ? INK : l[1] || OR) : ''}`; };
  return pic(320, 262, `<rect x="14" y="${T}" width="292" height="${B - T}" rx="6" fill="#eef0ee" stroke="${INK}" stroke-width="3"/><path d="M14 ${128 - 13}A13 13 0 0 1 14 ${128 + 13}" fill="#c9d0d4" stroke="${INK}" stroke-width="2.5"/><circle cx="22" cy="${B - 9}" r="3.5" fill="${INK}"/>${o.bos || !k ? '' : G.map(kapi).join('')}${tw(160, 133, o.ad ?? no, 15, INK)}${Array.from({ length: 14 }, (_, i) => bac(i + 1)).join('')}`, `${o.ad ?? no} entegresi, üstten görünüş`, 0, -6);
};
const BES = { 14: ['+5 V', RED], 7: ['GND', INK] };
const gAd = (no) => kA(IC[no][0]);

/* ===================== 5. Lojik entegreler ===================== */
const AILE = {
  ttl: ['TTL', '74LS08', [['İçinde', 'Transistör (BJT)'], ['Besleme', '5 V', 1], ['Boş giriş', '1 gibi davranır'], ['Serisi', '74LS, 74F']], 'Beslemesi tam <b>5 V</b> ister. 5,25 V’u geçme.'],
  cmos: ['CMOS', '4077', [['İçinde', 'MOSFET'], ['Besleme', '3 – 15 V', 1], ['Boş giriş', 'Belirsiz, bazen 0 bazen 1'], ['Serisi', '4000, 74HC']], 'Az akım çeker. <b>Statik elektriğe</b> karşı hassastır, bacaklarına dokunma. 74HC serisi 2 – 6 V ile çalışır.'],
};
const KOD = {
  sn: ['SN', 'Üretici', 'Firmanın kısaltması. SN: Texas Instruments, HD: Hitachi, DM: National.'], s: ['74', 'Seri', '74: genel kullanım, 0 – 70 °C. 54: askerî, −55 – 125 °C.'],
  t: ['LS', 'Teknoloji', 'LS: az güç harcayan TTL. HC: hızlı CMOS. HCT: TTL ile uyumlu CMOS. Yazmıyorsa eski standart TTL.'], i: ['08', 'İşi', 'İçinde ne olduğunu bu sayı söyler. 08: dört tane VE kapısı.'], k: ['N', 'Kılıf', 'N: breadboard’a takılan iki sıra bacaklı plastik kılıf. D: yüzeye lehimlenen küçük kılıf.'],
};
const kodFig = (k) => { const P = Object.entries(KOD), W = [52, 52, 52, 52, 32]; let x = 40; return pic(320, 124, `<rect x="24" y="30" width="272" height="64" rx="6" fill="#33393d"/><path d="M24 50A12 12 0 0 1 24 74" fill="#6b747a"/>${Array.from({ length: 7 }, (_, i) => `<rect x="${42 + i * 36}" y="16" width="16" height="14" fill="#c9d0d4" stroke="${INK}"/><rect x="${42 + i * 36}" y="94" width="16" height="14" fill="#c9d0d4" stroke="${INK}"/>`).join('')}${P.map(([a, v], i) => { const c = x + W[i] / 2, s = `<rect x="${x + 1}" y="42" width="${W[i] - 2}" height="40" rx="5" fill="${a === k ? OR : 'none'}"/>${tw(c, 71, v[0], 25, '#fff')}`; x += W[i]; return s; }).join('')}`, 'SN74LS08N yazılı entegre'); };
const icAd = ['7404', '7408', '7432', '7407', '7400', '7402', '7486', '4077'];
const eNext = deckOf(() => [
  ...Array(4).fill(0).map(() => () => { const n = pick(icAd); return [`<b>${n}</b> entegresinde hangi kapılar vardır?`, gAd(n), kar(icAd.filter((x) => x !== n)).slice(0, 3).map(gAd), `${n}: ${IC[n][1].length} tane ${gAd(n)} vardır.`]; }),
  ...Array(3).fill(0).map(() => () => { const n = pick(icAd), g = rnd(0, IC[n][1].length - 1), [gi, c] = IC[n][1][g]; return ['Boyalı kapının çıkışı kaç numaralı bacaktır?', String(c), kar([...gi, c + 1, c - 1, c + 2, c - 2].filter((x, i, a) => x !== c && x > 0 && x < 15 && a.indexOf(x) === i)).slice(0, 3).map(String), 'Çıkış, kapının sivri ucundan çıkan bacaktır.', chipFig(n, { g })]; }),
  () => ['14 bacaklı lojik entegrede +5 V hangi bacağa bağlanır?', '14', ['7', '1', '8'], '14 besleme, 7 GND’dir.', chipFig('', { bos: 1, ad: '' })],
  () => { const p = pick([8, 9, 13, 6, 10]); return ['Soru işaretli bacağın numarası kaçtır?', String(p), kar([...new Set([15 - p, p + 1, p - 1, p + 2])].filter((x) => x !== p && x < 15)).slice(0, 3).map(String), 'Çentik solda iken 1 numara sol alttadır. Saat yönünün tersine sayılır.', chipFig('', { bos: 1, ad: '', q: p, l: { [p]: ['', OR] } })]; },
  () => ['SN74<b>LS</b>08 yazısında LS neyi gösterir?', 'Teknolojiyi', ['Üreticiyi', 'Kılıfı', 'Kapı sayısını'], 'LS, az güç harcayan TTL’dir.'],
  () => ['Hangisi CMOS entegredir?', '4077', ['74LS08', '74LS32', '7404'], '4000 serisi CMOS’tur.'],
  () => ['74LS serisi kaç voltla beslenir?', '5 V', ['12 V', '3 V', '9 V'], 'En çok 5,25 V verilebilir.'],
  () => ['Kullanılmayan giriş bacağı ne yapılır?', '+5 V’a ya da GND’ye bağlanır', ['Boş bırakılır', 'Çıkışa lehimlenir', 'Kesilir'], 'Boş giriş belirsizdir, çıkış kendiliğinden değişebilir.'],
]);
export const ENTEGRE_TOPIC = {
  id: 'lojik-entegre', title: 'Lojik Entegreler', short: 'TTL ve CMOS, kod okuma, bacak sayma',
  html: tabs([['ned', 'Nedir?'], ['kod', 'Kod'], ['bac', 'Bacaklar'], ['orn', 'Örnek'], ['soru', 'Alıştırma']], 'le'),
  mount: (el) => {
    choose($('#lened', el), [['k', Object.entries(AILE).map(([k, v]) => [k, v[0]])]], ([k], g) => { const [a, no, r, y] = AILE[k]; return `<p><b>Lojik entegre</b>, içinde hazır lojik kapılar bulunan elemandır. 0 ve 1 ile çalışır. İki ailesi vardır.</p>${g(0)}${fig(chipFig(k === 'ttl' ? '7408' : '4077', { ad: no, l: k === 'ttl' ? BES : { 14: ['+', RED], 7: ['GND', INK] } }))}${rows(r)}<p>${y}</p>`; });
    choose($('#lekod', el), [['k', Object.entries(KOD).map(([k, v]) => [k, v[1]])]], ([k], g) => `<p>Entegrenin üstündeki yazı parça parça okunur.</p>${g(0)}${fig(kodFig(k))}${rows([[KOD[k][1], KOD[k][0], 1]])}<p>${KOD[k][2]}</p>`);
    $('#lekod', el).insertAdjacentHTML('afterend', '<div class="note"><b>Adını kısa söyleriz</b>Atölyede <b class="in">7408</b> deyince 74LS08, 74HC08 gibi hepsi anlaşılır. Kapıları ve bacakları aynıdır.</div>');
    choose($('#lebac', el), [['n', icAd.map((n) => [n, n])]], ([n], g) => `<p>Çentiği <b>sola</b> al. 1 numara <b>sol alttadır</b>. Saat yönünün <b>tersine</b> say.</p>${g(0)}${fig(chipFig(n, { l: BES }))}${rows([['İçinde', `${IC[n][1].length} tane ${gAd(n)}`, 1], ['14. bacak', '+5 V'], ['7. bacak', 'GND']])}${n === '7402' ? '<div class="warn"><b>7402 farklıdır</b>Çıkış <b class="in">1. bacaktır</b>, girişler 2 ve 3’tür. 7408’in yerine takılırsa çalışmaz.</div>' : n === '4077' ? '<div class="note"><b>Çıkışların yeri</b>3, 4, 10 ve 11. bacaklar çıkıştır.</div>' : n === '7407' ? '<div class="note"><b>Çıkışına direnç ister</b>7407’nin çıkışı tek başına 1 veremez. Çıkıştan +5 V’a bir direnç bağlanır (pull-up).</div>' : ''}`);
    $('#lebac', el).insertAdjacentHTML('afterend', '<div class="warn"><b>Beslemeyi ters bağlama</b>+5 V ile GND yer değişirse entegre ısınır ve bozulur. Önce 14 ile 7. bacağı kontrol et.</div><div class="tip"><b>Boş giriş bırakma</b>Kullandığın kapının girişi boşta kalmasın. Kullanmadığın kapıların girişlerini de GND’ye bağla.</div>');
    example($('#leorn', el), { k: 'g', n: '7408', g: 0 }, () => { const k = pick(['g', 'g', 'n', 'c']), n = pick(icAd); return k === 'g' ? { k, n, g: rnd(0, IC[n][1].length - 1) } : k === 'n' ? { k, n } : { k, i: rnd(0, 2) }; }, (r, o) => {
      if (r.k === 'g') { const [gi, c] = IC[r.n][1][r.g]; return `<p><b>${r.n}</b> entegresinde <b>${c}</b> numaralı bacak hangi kapının çıkışıdır, girişleri hangileridir?</p>${fig(chipFig(r.n, o ? { g: r.g } : {}))}${o ? rows([['Kapı', gAd(r.n)], [gi.length > 1 ? 'Girişler' : 'Giriş', gi.join(' ve '), 1]]) : ''}`; }
      if (r.k === 'n') { const m = r.n === '4077'; return `<p>Üstünde <b>${m ? 'CD4077BE' : `SN74LS${r.n.slice(2)}N`}</b> yazan entegre nedir?</p>${o ? rows([['Ailesi', m ? 'CMOS' : 'TTL, az güç harcayan'], ['İçinde', `${IC[r.n][1].length} tane ${gAd(r.n)}`, 1], ['Besleme', m ? '3 – 15 V' : '5 V']]) : ''}`; }
      const S = [['Entegre çok ısındı. Ne yaparsın?', 'Hemen enerjiyi kes. Beslemenin ters bağlanıp bağlanmadığına bak.'], ['Entegrenin çentiği yok, köşesinde nokta var. Ne anlama gelir?', 'Nokta 1 numaralı bacağı gösterir.'], ['74LS08 yerine 74HC08 takılır mı?', 'Beslemesi 5 V olan basit devrelerde takılır. Kapıları ve bacakları aynıdır.']][r.i];
      return `<p>${S[0]}</p>${o ? `<div class="note"><span>${S[1]}</span></div>` : ''}`;
    });
    mountMcq($('#lesoru', el), eNext); mountTabs(el);
  },
};

/* ===================== 6. Lojik seviyeler ===================== */
const SEV = { ttl: ['TTL', 0.8, 2], cmos: ['CMOS', 1.5, 3.5] };
const sevD = (a, v) => (v <= SEV[a][1] ? 0 : v >= SEV[a][2] ? 1 : 'Belirsiz');
export const sevFig = (a, v, giz) => {
  const [ad, l, h] = SEV[a], Y = (x) => 184 - x * 32, d = sevD(a, v);
  return pic(320, 204, `<rect x="70" y="${Y(5)}" width="86" height="${Y(h) - Y(5)}" fill="${ON}"/><rect x="70" y="${Y(h)}" width="86" height="${Y(l) - Y(h)}" fill="#e6e6e2"/><rect x="70" y="${Y(l)}" width="86" height="${Y(0) - Y(l)}" fill="#cfe0f2"/><rect x="70" y="${Y(5)}" width="86" height="160" fill="none" stroke="${INK}" stroke-width="2.5"/>${tw(113, (Y(5) + Y(h)) / 2 + 7, 1, 20, INK)}${tw(113, (Y(h) + Y(l)) / 2 + 5, 'Belirsiz', 14, INK)}${tw(113, (Y(l) + Y(0)) / 2 + 7, 0, 20, INK)}${[0, l, h, 5].map((x) => tw(62, Y(x) + 5, `${num(x)} V`, 14, BL, 'end')).join('')}${v === undefined ? '' : `${line(`M160 ${Y(v)}H206M170 ${Y(v) - 7}L160 ${Y(v)}L170 ${Y(v) + 7}`, RED, 4)}${tw(258, Math.min(Y(v), 160) + 5, `${num(v)} V`, 18, RED)}${giz ? '' : tw(258, Math.min(Y(v), 160) + 27, d === 'Belirsiz' ? d : `Lojik ${d}`, 16, INK)}`}`, `${ad} girişinde lojik seviyeler${v === undefined ? '' : `, gerilim ${num(v)} volt`}`);
};
const sinFig = (k) => { const g = `${line('M44 14V136H308', INK, 2.5)}${tw(38, 32, '5 V', 13, BL, 'end')}${tw(38, 140, '0', 13, BL, 'end')}${tw(292, 156, 'zaman', 13, BL)}`; return pic(320, 162, `${g}${k === 'a' ? line('M46 90C76 20 96 20 120 70S170 140 196 86S250 30 304 60', RED, 4) : line('M46 132H86V28H136V132H166V28H236V132H270V28H304', RED, 4) + [[66, 0], [111, 1], [151, 0], [201, 1], [253, 0], [287, 1]].map(([x, b]) => tw(x, b ? 50 : 122, b, 16, INK)).join('')}`, k === 'a' ? 'Analog sinyal' : 'Dijital sinyal'); };
// Çıkışa bağlı LED: h: 1 iken yanar, l: 0 iken yanar
export const aktFig = (k, v, giz) => { const on = k === 'h' ? v : 1 - v, w = (d, c) => line(d, c, 3), c = on && !giz ? OR : INK, res = (y) => `<rect x="221" y="${y}" width="18" height="34" rx="3" fill="#fff" stroke="${INK}" stroke-width="2.5"/>${tw(250, y + 22, '330 Ω', 14, INK, 'start')}`, led = (y) => `${on && !giz ? `<circle cx="230" cy="${y + 12}" r="24" fill="${YL}" opacity=".5"/>` : ''}<path d="M216 ${y}H244L230 ${y + 24}Z" fill="${on && !giz ? YL : '#fff'}" stroke="${INK}" stroke-width="2.5"/>${line(`M216 ${y + 24}H244`, INK, 3)}`;
  return pic(320, 176, `<rect x="24" y="54" width="104" height="68" rx="6" fill="#eef0ee" stroke="${INK}" stroke-width="3"/>${tw(76, 82, 'Çıkış', 16, INK)}${tw(76, 108, v, 22, v ? OR : BL)}${k === 'h' ? `${w('M128 88H180V26H230V34M230 68V84M230 108V146', c)}${line('M214 146H246M220 153H240M226 160H234', INK, 3)}${res(34)}${led(84)}` : `${w('M230 24V32M230 66V80M230 104V134H180V88H128', c)}${tw(230, 18, '+5 V', 15, RED)}${res(32)}${led(80)}`}`, `${k === 'h' ? 'High' : 'Low'} aktif LED, çıkış ${v}`); };
const vNext = deckOf(() => [
  ...Array(4).fill(0).map(() => () => { const a = pick(['ttl', 'cmos']), v = pick(a === 'ttl' ? [0.2, 0.5, 0.7, 1.1, 1.5, 2.4, 3.3, 5] : [0.3, 0.8, 1.2, 2, 2.5, 3, 4, 5]), d = sevD(a, v), f = (x) => (x === 'Belirsiz' ? x : `Lojik ${x}`); return [`${SEV[a][0]} girişine ${num(v)} V geldi. Entegre bunu nasıl okur?`, f(d), [0, 1, 'Belirsiz'].filter((x) => x !== d).map(f), `${SEV[a][0]}’de en çok ${num(SEV[a][1])} V lojik 0, en az ${num(SEV[a][2])} V lojik 1 sayılır.`, sevFig(a, v, 1)]; }),
  ...Array(2).fill(0).map(() => () => { const k = pick(['h', 'l']), v = rnd(0, 1), on = k === 'h' ? v : 1 - v; return [`Çıkış ${v} iken LED ne durumdadır?`, on ? 'Yanar' : 'Söner', [on ? 'Söner' : 'Yanar', 'Yanıp söner'], k === 'h' ? 'LED’in katodu GND’de. Çıkış 1 olunca akım geçer.' : 'LED’in anodu +5 V tarafında. Çıkış 0 olunca akım geçer.', aktFig(k, v, 1)]; }),
  () => ['Bu sinyalin türü nedir?', 'Dijital', ['Analog', 'Belirsiz'], 'Yalnız iki değeri vardır: 0 ve 5 V.', sinFig('d')],
  () => ['Bu sinyalin türü nedir?', 'Analog', ['Dijital', 'Belirsiz'], 'Arada her değeri alabilir.', sinFig('a')],
  () => ['Hangisi analog sinyaldir?', 'Sıcaklık sensörünün gerilimi', ['Butonun çıkışı', 'Lojik kapının çıkışı', 'Sayacın çıkışı'], 'Sıcaklık yavaş yavaş, ara değerlerden geçerek değişir.'],
  () => [`Bacağın adının üstünde çizgi var: ${ov('E')}. Ne demektir?`, 'Low aktif, 0 gelince çalışır', ['High aktif, 1 gelince çalışır', 'Kullanılmaz', 'Besleme bacağıdır'], 'Üst çizgi “değil” anlamındadır.'],
  () => ['Bir sinyal 2 V’tan 3 V’a çıkarken bütün ara değerlerden geçiyor. Türü nedir?', 'Analog', ['Dijital', 'Belirsiz'], 'Analog sinyal kesintisiz değişir, ara değerleri atlamaz.'],
  () => ['Analog sinyali sayıya çeviren devreye ne denir?', 'Analog-dijital çevirici (ADC)', ['Lojik kapı', 'Tampon', 'Regülatör'], 'Arduino’nun A0 – A5 girişlerinde bu çevirici vardır.'],
  () => ['5 V’luk dijital sinyale gürültü karıştı, girişe 4,8 V geldi. Entegre ne okur?', 'Lojik 1', ['Lojik 0', 'Belirsiz'], 'Dijital sinyal küçük gürültüden etkilenmez.'],
  () => ['Low aktif röle modülünü çektirmek için girişine ne gönderilir?', '0', ['1', 'Hiçbir şey, boş bırakılır'], 'Low aktif uç 0 gelince çalışır.'],
  () => ['Low aktif bağlanan LED’in anodu hangi taraftadır?', '+5 V tarafında', ['GND tarafında', 'Çıkış tarafında'], 'Çıkış 0 olunca akım +5 V’tan çıkışa doğru geçer.', aktFig('l', 0, 1)],
  () => ['Lojik seviye ne demektir?', '0 ya da 1 sayılan gerilim aralığı', ['Entegrenin bacak sayısı', 'Beslemenin akımı', 'Kapının giriş sayısı'], 'Gerilim tam 0 V ya da 5 V olmaz, bu yüzden aralık kullanılır.'],
  () => ['Entegrenin çıkışı kendiliğinden 0 ile 1 arasında gidip geliyor. En olası neden nedir?', 'Giriş boşta kalmıştır', ['Girişe 5 V gelmiştir', 'Giriş GND’ye bağlıdır', 'LED ters takılmıştır'], 'Boş girişin gerilimi belirsiz bölgede kalabilir.'],
  () => ['Girişe 2,4 V geldi. Hangisi bunu kesin olarak 1 okur?', 'TTL', ['CMOS', 'İkisi de okumaz'], 'TTL’de sınır 2 V, CMOS’ta 3,5 V’tur.'],
  () => ['TTL girişinde 0,8 V ile 2 V arasına ne ad verilir?', 'Belirsiz bölge', ['Lojik 0', 'Lojik 1', 'Besleme'], 'Entegre bu aralıkta 0 da 1 de okuyabilir.'],
]);
const SIN = {
  a: `<p><b>Analog sinyal</b>, zamanla <b>kesintisiz</b> değişen sinyaldir. En küçük değerle en büyük değer arasındaki <b>her değeri</b> alabilir.</p><p>Gerilim 2 V’tan 3 V’a çıkarken aradan atlamaz. 2,1 V, 2,15 V, 2,157 V gibi bütün ara değerlerden geçer.</p><div class="tip"><b>Şöyle düşün</b>Ayarlı lamba anahtarı analogdur. Düğmeyi çevirdikçe ışık yavaş yavaş artar, istediğin parlaklıkta durursun.</div><p><b>Örnek:</b> Sıcaklık sensöründe hava ısındıkça gerilim azar azar değişir. Mikrofonun gerilimi de sesle birlikte dalgalanır.</p><p><b>Zayıf yanı:</b> Sinyale karışan küçük bir gürültü bile değeri değiştirir. 2,50 V yerine 2,58 V okunursa sonuç yanlış çıkar.</p>`,
  d: `<p><b>Dijital sinyal</b>, yalnız <b>iki değeri</b> olan sinyaldir: <b>0</b> ve <b>1</b>. Ara değerlerin anlamı yoktur. Sinyal bir değerden ötekine <b>birden</b> geçer.</p><p>Gerilim yoksa ya da çok düşükse <b>lojik 0</b> (Low), yüksekse <b>lojik 1</b> (High) denir. 5 V ile çalışan devrede 0 yaklaşık 0 V, 1 yaklaşık 5 V’tur.</p><div class="tip"><b>Şöyle düşün</b>Normal lamba anahtarı dijitaldir. Lamba ya yanar ya söner, ortası yoktur.</div><p><b>Örnek:</b> Buton ya basılıdır ya değildir. Lojik kapının çıkışı da ya 0 ya 1’dir. Büyük sayılar, yan yana gelen 0 ve 1’lerle yazılır.</p><p><b>Güçlü yanı:</b> Gürültüden az etkilenir. 5 V yerine 4,8 V gelse de entegre bunu yine 1 okur.</p>`,
};
const AKT = {
  h: `<p><b>High aktif</b> uç, <b>1</b> (High) gelince çalışır, <b>0</b> gelince durur.</p><p><b>Devrede ne olur?</b> LED’in katodu GND’dedir. Çıkış 1 olunca 5 V olur. Akım çıkıştan çıkar, direnç ve LED’den geçip GND’ye gider, LED yanar. Çıkış 0 olunca LED’in iki ucu da 0 V’tadır, akım geçmez.</p><div class="tip"><b>Şöyle düşün</b>Kapı zili High aktiftir. Basınca çalar, bırakınca susar.</div><p><b>Örnek:</b> Arduino pini ile GND arasına bağlanan LED, hareket görünce 1 veren PIR sensörü.</p>`,
  l: `<p><b>Low aktif</b> uç, <b>0</b> (Low) gelince çalışır, <b>1</b> gelince durur. High aktifin tam tersidir.</p><p><b>Devrede ne olur?</b> LED’in anodu direnç üzerinden +5 V’a bağlıdır. Çıkış 0 olunca GND gibi davranır. Akım +5 V’tan direnç ve LED’den geçip çıkışa girer, LED yanar. Çıkış 1 olunca iki uç da yaklaşık 5 V’tadır, akım geçmez.</p><div class="tip"><b>Şöyle düşün</b>Buzdolabının lamba düğmesi Low aktiftir. Kapı düğmeye <b class="in">basarken</b> lamba söner, <b class="in">bırakınca</b> yanar.</div><p><b>Örnek:</b> Arduino’nun RESET ucu, çoğu röle modülü, <code>INPUT_PULLUP</code> ile bağlanan buton. Bu butona basınca pin <b>0</b> okur.</p>`,
};
export const SEVIYE_TOPIC = {
  id: 'lojik-seviye', title: 'Lojik Seviyeler', short: 'Kaç volt 0, kaç volt 1; Low ve High aktif',
  html: tabs([['sin', 'Sinyal'], ['sev', 'Seviye'], ['akt', 'Aktif'], ['orn', 'Örnek'], ['soru', 'Alıştırma']], 'lv'),
  mount: (el) => {
    choose($('#lvsin', el), [['k', [['a', 'Analog'], ['d', 'Dijital']]]], ([k], g) => `<p><b>Sinyal</b>, bilgi taşıyan gerilimdir. Gerilim değiştikçe bilgi de değişir. Sinyaller iki türlüdür: <b>analog</b> ve <b>dijital</b>.</p>${g(0)}${fig(sinFig(k))}${SIN[k]}`);
    $('#lvsin', el).insertAdjacentHTML('afterend', `<h3>Farkları</h3><table class="tbl"><tr><th></th><th>Analog</th><th>Dijital</th></tr>${[['Değer', 'Sonsuz çeşit', 'Yalnız 0 ve 1'], ['Değişim', 'Kesintisiz, atlamadan', 'Birden, atlayarak'], ['Çizgisi', 'Eğri', 'Köşeli'], ['Gürültü', 'Değeri bozar', 'Az etkiler'], ['Örnek', 'Mikrofon, NTC, LDR', 'Buton, lojik kapı']].map(([a, b, c]) => `<tr><td><b>${a}</b></td><td>${b}</td><td>${c}</td></tr>`).join('')}</table><div class="note"><b>Birlikte çalışırlar</b>Sıcaklık, ses ve ışık analogdur. Arduino ve bilgisayar ise içinde 0 ve 1 ile çalışır. Bu yüzden analog sinyal önce sayıya çevrilir. Bu işi yapan devreye <b class="in">analog-dijital çevirici (ADC)</b> denir.</div>`);
    const S = $('#lvsev', el), s = { a: 'ttl', v: 1.4 };
    const ciz = () => { const d = sevD(s.a, s.v), [, l, h] = SEV[s.a]; $('[data-f]', S).innerHTML = fig(sevFig(s.a, s.v)); $('[data-g]', S).innerHTML = `${num(s.v)} V`; $('[data-r]', S).innerHTML = `${rows([['Lojik 0', `0 – ${num(l)} V`], ['Lojik 1', `${num(h)} – 5 V`], ['Entegre okur', d, 1]])}<p>${d === 0 ? `Gerilim ${num(l)} V’u geçmiyor. Entegre bunu kesin olarak <b>0</b> okur.` : d === 1 ? `Gerilim en az ${num(h)} V. Entegre bunu kesin olarak <b>1</b> okur.` : `Gerilim ${num(l)} V ile ${num(h)} V arasında. Entegre 0 da 1 de okuyabilir, sonuca <b>güvenilmez</b>.`}</p>`; };
    const kur = () => { S.innerHTML = `<p><b>Lojik seviye</b>, 0 ya da 1 sayılan <b>gerilim aralığıdır</b>.</p><p>Gerçek devrede gerilim tam 0 V ya da tam 5 V olmaz. Teller, dirençler ve bağlı elemanlar onu biraz değiştirir. Bu yüzden 0 ve 1 için tek değer değil, <b>aralık</b> belirlenmiştir.</p>${chips('a', [['ttl', 'TTL'], ['cmos', 'CMOS']], s.a)}<div data-f></div><label class="field"><span class="lbl">Girişteki gerilim: <b data-g></b></span><input type="range" min="0" max="5" step="0.1" value="${s.v}"></label><div data-r aria-live="polite"></div>`; $$('[data-a]', S).forEach((b) => b.addEventListener('click', () => { s.a = b.dataset.a; kur(); $(`[data-a="${s.a}"]`, S).focus({ preventScroll: true }); })); $('input', S).addEventListener('input', (e) => { s.v = +e.target.value; ciz(); }); ciz(); };
    kur();
    S.insertAdjacentHTML('afterend', `<div class="tip"><b>Şöyle düşün</b>Su deposunda iki çizgi olsun. Su alt çizginin altındaysa depo boştur, üst çizginin üstündeyse doludur. İki çizginin arasında ne boş ne dolu diyebilirsin.</div><h3>TTL ve CMOS sınırları</h3><table class="tbl"><tr><th></th><th>TTL</th><th>CMOS</th></tr>${[['Lojik 0', '0 – 0,8 V', '0 – 1,5 V'], ['Belirsiz', '0,8 – 2 V', '1,5 – 3,5 V'], ['Lojik 1', '2 – 5 V', '3,5 – 5 V']].map(([a, b, c]) => `<tr><td><b>${a}</b></td><td>${b}</td><td>${c}</td></tr>`).join('')}</table><p class="small muted">Değerler 5 V besleme içindir. CMOS’ta sınırlar beslemenin yaklaşık %30’u ve %70’idir. Besleme değişirse sınırlar da değişir.</p><div class="warn"><b>Belirsiz bölge</b>Giriş bu aralıkta kalırsa çıkış kendiliğinden 0 ile 1 arasında gidip gelebilir. Devre bazen çalışır, bazen çalışmaz.</div><h3>Giriş neden belirsiz kalır?</h3><ul><li>Giriş bacağı <b>boşta</b> bırakılmıştır.</li><li>Butona <b>pull-up</b> ya da <b>pull-down</b> direnci takılmamıştır.</li><li>Girişi süren çıkışa çok fazla yük bağlanmıştır, gerilimi düşmüştür.</li><li>İki devrenin <b>GND</b> uçları birleştirilmemiştir.</li></ul><div class="note"><b>Ölçerek bul</b>Multimetreyi DCV’ye al. Siyah ucu GND’ye, kırmızı ucu giriş bacağına değdir. Okuduğun değeri tabloyla karşılaştır.</div>${more('TTL çıkışı CMOS girişine bağlanır mı?', '<p>TTL çıkışı 1 iken gerilimi <b>2,4 V</b>’a kadar düşebilir. TTL girişine bu yeter, çünkü sınırı 2 V’tur. CMOS girişi ise en az <b>3,5 V</b> ister, 2,4 V belirsiz kalır.</p><p>Çözüm: çıkış ile +5 V arasına <b>pull-up</b> direnci bağlanır ya da girişi TTL ile uyumlu <b>74HCT</b> serisi kullanılır.</p>')}`);
    choose($('#lvakt', el), [['k', [['h', 'High aktif'], ['l', 'Low aktif']]], ['v', [['0', 'Çıkış 0'], ['1', 'Çıkış 1']]]], ([k, v], g) => `<p><b>Aktif</b>, “iş yapıyor” demektir: LED yanar, röle çeker, motor döner. Bazı elemanlar <b>1</b> gelince, bazıları <b>0</b> gelince iş yapar.</p>${g(0)}${g(1)}${fig(aktFig(k, +v))}${rows([['Çıkış', v], ['LED', (k === 'h') === (v === '1') ? 'Yanar' : 'Söner', 1]])}${AKT[k]}`);
    $('#lvakt', el).insertAdjacentHTML('afterend', `<h3>Farkları</h3><table class="tbl"><tr><th></th><th>High aktif</th><th>Low aktif</th></tr>${[['1 gelince', 'Çalışır', 'Durur'], ['0 gelince', 'Durur', 'Çalışır'], ['LED’in öbür ucu', 'GND', '+5 V'], ['Akım', 'Çıkıştan çıkar', 'Çıkışa girer'], ['Yazılışı', 'E', ov('E')]].map(([a, b, c]) => `<tr><td><b>${a}</b></td><td>${b}</td><td>${c}</td></tr>`).join('')}</table><div class="note"><b>Şemada nasıl anlaşılır?</b>Low aktif ucun adının üstünde <b class="in">çizgi</b> (${ov('E')}) ya da sembolünde <b class="in">yuvarlak</b> vardır. İkisi de yoksa uç High aktiftir.</div><div class="warn"><b>Karıştırırsan ters çalışır</b>Low aktif röle modülüne 1 gönderirsen röle bırakır, 0 gönderirsen çeker. Devre her şeyi tersine yapıyorsa önce buna bak.</div>${more('Neden Low aktif?', '<p>TTL çıkışlar 0 iken 1’dekine göre çok daha fazla akım taşır. 74LS serisinde çıkış 0 iken 8 mA, 1 iken yalnız 0,4 mA akım taşıyabilir. Bu yüzden LED ve röle çoğu zaman Low aktif bağlanır.</p>')}`);
    example($('#lvorn', el), { k: 's', a: 'ttl', v: 0.4 }, () => (Math.random() < 0.6 ? { k: 's', a: pick(['ttl', 'cmos']), v: rnd(0, 50) / 10 } : { k: 'l', a: pick(['h', 'l']), v: rnd(0, 1) }), (r, o) => (r.k === 's' ? `<p>${SEV[r.a][0]} entegrenin girişinde <b>${num(r.v)} V</b> ölçtün. Bu lojik kaçtır?</p>${fig(sevFig(r.a, r.v, !o))}${o ? rows([['Sınırlar', `${num(SEV[r.a][1])} V ve ${num(SEV[r.a][2])} V`], ['Sonuç', sevD(r.a, r.v) === 'Belirsiz' ? 'Belirsiz' : `Lojik ${sevD(r.a, r.v)}`, 1]]) : ''}` : `<p>Çıkış <b>${r.v}</b>. LED yanar mı?</p>${fig(aktFig(r.a, r.v, !o))}${o ? rows([['Bağlantı', r.a === 'h' ? 'High aktif' : 'Low aktif'], ['LED', (r.a === 'h') === !!r.v ? 'Yanar' : 'Söner', 1]]) : ''}`));
    mountMcq($('#lvsoru', el), vNext); mountTabs(el);
  },
};

/* ===================== Kapı soruları ===================== */
const kd = (l) => kar(l);
const kSoru = (ks) => [
  ...Array(3).fill(0).map(() => () => { const k = pick(ks), K = KP[k], a = rnd(0, 1), b = rnd(0, 1), y = K.f(a, b); return ['Çıkış (Y) kaçtır?', String(y), [String(1 - y), 'Belirsiz'], `${kA(k)}: ${K.d}`, kapiFig(k, a, b, 1)]; }),
  ...Array(2).fill(0).map(() => () => { const k = pick(ks); return ['Bu sembol hangi kapıya aittir?', kA(k), kd(Object.keys(KP).filter((x) => x !== k)).slice(0, 3).map((x) => kA(x)), `${kA(k)}${KP[k].yuv ? '. Çıkıştaki yuvarlak “değil” demektir.' : '.'}`, semFig(k)]; }),
  ...Array(2).fill(0).map(() => () => { const k = pick(ks.filter((x) => !KP[x].bir)); return ['Bu tablo hangi kapınındır?' + tabloH(k), kA(k), kd(['and', 'or', 'nand', 'nor', 'xor', 'xnor'].filter((x) => x !== k)).slice(0, 3).map((x) => kA(x)), KP[k].d]; }),
];
const kapiMk = (ks) => () => ({ k: pick(ks), a: rnd(0, 1), b: rnd(0, 1) });
const kapiOrn = (r, o) => { const K = KP[r.k]; return `<p>Çıkışı bul.</p>${fig(kapiFig(r.k, r.a, r.b, !o))}${o ? rows([[KG, kA(r.k)], ['İfade', `Y = ${K.y}`], ['Çıkış', K.f(r.a, r.b), 1]]) : ''}`; };
const gunluk = (box, l, mk, ks) => example(box, { k: ks[0], a: 1, b: 1 }, () => (Math.random() < 0.4 ? { i: rnd(0, l.length - 1) } : mk()), (r, o) => (r.i === undefined ? kapiOrn(r, o) : `<p>${l[r.i][0]} Hangi kapı kullanılır?</p>${o ? `${fig(semFig(l[r.i][1]))}${rows([[KG, kA(l[r.i][1]), 1]])}<p>${l[r.i][2]}</p>` : ''}`));

/* ===================== 7. Lojik kapılar ===================== */
const K1 = ['not', 'and', 'or', 'buf'];
const G1 = [
  ['Alarm, kapı açıksa <b>ve</b> sistem kuruluysa çalsın.', 'and', 'İki şart birden gerekir.'], ['Arabada sürücü kapısı <b>ya da</b> yolcu kapısı açılınca tavan lambası yansın.', 'or', 'Kapılardan biri yeter.'],
  ['Hava karanlık olunca lamba yansın. Sensör aydınlıkta 1 veriyor.', 'not', 'Sensör 0 verince lamba 1 olmalı, sinyal terslenir.'], ['Pres makinesi, iki butona <b>birlikte</b> basılınca çalışsın.', 'and', 'İşçinin iki eli de butonlarda olur, elini kaptırmaz.'], ['Zil, ön <b>ya da</b> arka kapıdaki butonla çalsın.', 'or', 'Butonlardan birine basmak yeter.'],
];
const satirT = () => { const n = pick([1, 2, 3, 4]); return [`${n} girişli bir kapının doğruluk tablosu kaç satırdır?`, String(2 ** n), [...new Set([n, 2 * n, 2 ** n + 1, 2 ** (n + 1), 10])].filter((x) => x !== 2 ** n).slice(0, 3).map(String), `2 üzeri ${n} = ${2 ** n}.`]; };
const k1Next = deckOf(() => [...kSoru(K1), ...G1.slice(0, 4).map(([q, k, e]) => () => [`${q} Hangi kapı kullanılır?`, kA(k), K1.filter((x) => x !== k).map((x) => kA(x)), e]), satirT, satirT,
  () => ['Kullanılmayan giriş boş bırakılırsa ne olur?', 'Çıkış belirsiz olur', ['Çıkış hep 0 olur', 'Entegre kapanır', 'Hiçbir şey olmaz'], 'Boş girişler +5 V’a ya da GND’ye bağlanır.']]);
// Kullan: A/B [ne olduğu, 0 hâli, 1 hâli, tablo başlığı], Y [adı, 0 hâli, 1 hâli], d: durum açıklamaları (00, 01, 10, 11)
const KUL = {
  alarm: { ad: 'Alarm', k: 'and', is: 'Evden çıkarken alarmı kuruyorsun. Sonra biri kapıyı açarsa alarm çalmalı. Sen evdeyken alarm kurulu değildir, kapı açılınca çalmamalı.', A: ['kapıdaki sensör', 'Kapalı', 'Açık', 'Kapı'], B: ['alarm kurma anahtarı', 'Kurulu değil', 'Kurulu', 'Sistem'], Y: ['Alarm', 'Çalmaz', 'Çalar'],
    d: ['Kapı kapalı, alarm da kurulu değil. Çalması için bir neden yok.', 'Alarm kurulu ama kapı kapalı. Eve giren yok, alarm bekler.', 'Kapı açık ama alarm kurulu değil. Ev sahibi evdedir, alarm susar.', 'Alarm kurulu ve kapı açıldı. Eve biri girdi, alarm çalar.'], n: 'Alarmın çalması için iki şart da gerekir: kapı açık <b class="in">ve</b> sistem kurulu. Biri eksikse çıkış 0 kalır.' },
  araba: { ad: 'Araba lambası', k: 'or', is: 'Arabanın kapısı açılınca tavan lambası yanar. Hangi kapının açıldığı önemli değildir. Sürücü kapısı da yolcu kapısı da lambayı yakar.', A: ['sürücü kapısının anahtarı', 'Kapalı', 'Açık', 'Sürücü kapısı'], B: ['yolcu kapısının anahtarı', 'Kapalı', 'Açık', 'Yolcu kapısı'], Y: ['Lamba', 'Yanmaz', 'Yanar'],
    d: ['İki kapı da kapalı. Lamba yanmaz.', 'Yolcu kapısı açıldı. Bir kapı yeter, lamba yanar.', 'Sürücü kapısı açıldı. Bir kapı yeter, lamba yanar.', 'İki kapı da açık. Lamba yine yanar.'], n: 'Lambanın yanması için bir şart yeter: sürücü kapısı <b class="in">ya da</b> yolcu kapısı açık. Lamba yalnız ikisi de kapalıyken söner.' },
  gece: { ad: 'Gece lambası', k: 'not', is: 'Hava kararınca lamba kendiliğinden yansın istiyoruz. Ama ışık sensörü ters çalışıyor: hava <b>aydınlıkken 1</b>, <b>karanlıkken 0</b> veriyor.', A: ['ışık sensörü', 'Karanlık', 'Aydınlık', 'Hava'], Y: ['Lamba', 'Yanmaz', 'Yanar'],
    d: ['Hava karanlık, sensör 0 verdi. DEĞİL KAPISI bunu 1 yaptı, lamba yanar.', 'Hava aydınlık, sensör 1 verdi. DEĞİL KAPISI bunu 0 yaptı, lamba yanmaz.'], n: 'Sensörü lambaya doğrudan bağlasaydık lamba gündüz yanar, gece sönerdi. DEĞİL KAPISI sinyali <b class="in">tersine çevirir</b>.' },
};
// Girişleri düğme olan çizim: kutuda durum adı ve 0/1 yazar
const kulFig = (o, a, b) => {
  const K = KP[o.k], y = K.f(a, b), m = K.bir ? 60 : 96, u = ucu(o.k);
  const kutu = (g, d, v, c) => `${tw(8, c - 36, `${g.toUpperCase()} · ${d[3]}`, 14, BL, 'start')}<g class="hsw" data-in="${g}" role="button" tabindex="0" aria-pressed="${!!v}" aria-label="${d[3]}: ${d[1 + v]}, ${v}" style="cursor:pointer"><rect x="6" y="${c - 29}" width="138" height="58" rx="10" fill="${v ? ON : '#fff'}" stroke="${v ? OR : INK}" stroke-width="2.5"/>${tw(18, c + 6, d[1 + v], 16, INK, 'start')}${tw(128, c + 7, v, 20, v ? OR : INK)}</g>`;
  const tel = K.bir ? line(`M145 ${m}H180`, RK(a), 4) : line(`M145 52H157V${m - 11}H182`, RK(a), 4) + line(`M145 142H157V${m + 11}H182`, RK(b), 4);
  return pic(320, K.bir ? 108 : 178, `${tel}${line(`M${176 + u} ${m}H264`, RK(y), 4)}<g transform="translate(178 ${m})">${govde(o.k)}</g>${K.bir ? kutu('a', o.A, a, m) : kutu('a', o.A, a, 52) + kutu('b', o.B, b, 142)}${LED(280, m, y, o.Y[0])}${tw(280, m + 38, o.Y[1 + y], 16, INK)}`, `${K.ad} kapısı. ${o.A[3]}: ${o.A[1 + a]}. ${K.bir ? '' : `${o.B[3]}: ${o.B[1 + b]}. `}${o.Y[0]}: ${o.Y[1 + y]}`);
};
// Günlük hayattan örnekler: T tablosundan düğmeli çizim, açıklama ve sözlü doğruluk tablosu kurar
function kulKur(U, T) {
  const u = { i: Object.keys(T)[0], a: 1, b: 0 };
  const kullan = (f) => {
    const o = T[u.i], bir = KP[o.k].bir, y = KP[o.k].f(u.a, u.b), D = bir ? [[0], [1]] : [[0, 0], [0, 1], [1, 0], [1, 1]], no = bir ? u.a : u.a * 2 + u.b;
    U.innerHTML = `${chips('i', Object.entries(T).map(([k, v]) => [k, v.ad]), u.i)}<p>${o.is}</p><p class="small muted"><b>A:</b> ${o.A[0]}${bir ? '' : `, <b>B:</b> ${o.B[0]}`}</p>${fig(kulFig(o, u.a, u.b))}<p class="small muted center" style="margin:6px 0">Kutulara dokun, durumu değiştir.</p><p aria-live="polite">${o.d[no]}</p><h3>Bütün durumlar</h3><table class="tbl"><tr><th>${o.A[3]}</th>${bir ? '' : `<th>${o.B[3]}</th>`}<th>${o.Y[0]}</th></tr>${D.map((x, n) => `<tr class="${n === no ? 'hl' : ''}"><td>${o.A[1 + x[0]]} (${x[0]})</td>${bir ? '' : `<td>${o.B[1 + x[1]]} (${x[1]})</td>`}<td><b>${o.Y[1 + KP[o.k].f(...x)]} (${KP[o.k].f(...x)})</b></td></tr>`).join('')}</table><div class="tip"><b>Neden ${kA(o.k)}?</b>${o.n}</div>`;
    $$('[data-i]', U).forEach((x) => x.addEventListener('click', () => { u.i = x.dataset.i; kullan(`[data-i="${u.i}"]`); }));
    $$('[data-in]', U).forEach((x) => { const g = x.dataset.in, cevir = (tus) => { u[g] ^= 1; kullan(tus && `[data-in="${g}"]`); }; x.addEventListener('click', () => cevir()); x.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); cevir(1); } }); });
    if (f) $(f, U).focus({ preventScroll: true });
  };
  kullan();
}
export const KAPI_TOPIC = {
  id: 'lojik', title: 'Lojik Kapılar', short: 'DEĞİL, VE, VEYA, TAMPON ve doğruluk tabloları',
  html: tabs([['den', 'Dene'], ['kul', 'Kullan'], ['orn', 'Örnek'], ['soru', 'Alıştırma']], 'lk'),
  mount: (el) => {
    kapiDene($('#lkden', el), K1, '<p><b>Lojik kapı</b>, girişindeki 0 ve 1’lere bakıp çıkışını 0 ya da 1 yapan devredir.</p>');
    kulKur($('#lkkul', el), KUL);
    $('#lkkul', el).insertAdjacentHTML('afterend', `<h3>Doğruluk tablosu</h3><p>Girişlerin <b>bütün</b> durumlarını ve çıkışı gösterir.</p>${rows([['1 giriş', '2 satır'], ['2 giriş', '4 satır'], ['3 giriş', '8 satır'], ['n giriş', '2ⁿ satır', 1]])}${more('Tampon ne işe yarar?', '<p>Çıkışı girişiyle aynıdır ama daha çok akım verebilir. Mikrodenetleyici ile röle ya da LED dizisi arasına konur.</p>')}`);
    gunluk($('#lkorn', el), G1, kapiMk(K1), ['and']);
    mountMcq($('#lksoru', el), k1Next); mountTabs(el);
  },
};

/* ===================== İfade ağacı ===================== */
// Düğüm: 'A' ya da [kapı, giriş...]
export const degH = (d, v) => (typeof d === 'string' ? v[d] : KP[d[0]].f(...d.slice(1).map((x) => degH(x, v))));
export const harf = (d) => (typeof d === 'string' ? [d] : [...new Set(d.slice(1).flatMap(harf))].sort());
export const ifade = (d, ust) => {
  if (typeof d === 'string') return d;
  const [k, ...g] = d, i = { and: ' · ', nand: ' · ', or: ' + ', nor: ' + ', xor: ' ⊕ ', xnor: ' ⊕ ' }[k];
  if (k === 'not') return ov(ifade(g[0]));
  if (k === 'buf') return ifade(g[0]);
  const s = g.map((x) => ifade(x, i)).join(i);
  return KP[k].yuv ? ov(s) : ust && !(ust === ' + ' && k === 'and') ? `(${s})` : s;
};
export const satirlar = (hs) => Array.from({ length: 2 ** hs.length }, (_, n) => Object.fromEntries(hs.map((h, i) => [h, (n >> (hs.length - 1 - i)) & 1])));
const imza = (d, hs) => satirlar(hs).map((v) => degH(d, v)).join('');
const derin = (d) => (typeof d === 'string' ? 0 : 1 + Math.max(...d.slice(1).map(derin)));
// Kapıları işlem sırasıyla listeler (içten dışa)
const kapilar = (d) => (typeof d === 'string' ? [] : [...d.slice(1).flatMap(kapilar), d]);
// v: giriş değerleri (yoksa yazılmaz), son: kaç kapı çizilsin, on: vurgulu kapı, tap
export const devreFig = (d, o = {}) => {
  const G = kapilar(d), n = o.son ?? G.length, D = derin(d), dx = Math.min(84, 196 / D), x1 = 62, P = new Map(), kt = o.kut, ar = kt ? 90 : 46, y0 = kt ? 56 : 30;
  let sat = 0;
  const yer = (x) => { if (typeof x === 'string') { sat += 1; return { y: y0 + (sat - 1) * ar, x: x1 - 8, h: x }; } const g = x.slice(1).map(yer), q = { y: g.reduce((s, a) => s + a.y, 0) / g.length, x: kt ? 148 + (derin(x) - 1) * 58 : x1 + (derin(x) - 1) * dx + 26, g, d: x, i: G.indexOf(x) }; P.set(x, q); return q; };
  const kok = yer(d), H = y0 + (sat - 1) * ar + 32, val = (x) => (o.v && (typeof x === 'string' || P.get(x).i < n) ? degH(x, o.v) : undefined);
  let tel = '', gov = '';
  const ciz = (q) => {
    if (q.h && kt) { const c = kt[q.h], v = o.v[q.h]; return `${tw(6, q.y - 37, `${q.h} · ${c[3]}`, 14, BL, 'start')}<g class="hsw" data-in="${q.h}" role="button" tabindex="0" aria-pressed="${!!v}" aria-label="${c[3]}: ${c[1 + v]}, ${v}" style="cursor:pointer"><rect x="4" y="${q.y - 30}" width="122" height="60" rx="10" fill="${v ? ON : '#fff'}" stroke="${v ? OR : INK}" stroke-width="2.5"/>${tw(13, q.y + 6, c[1 + v], 15, INK, 'start')}${tw(114, q.y + 7, v, 19, v ? OR : INK)}</g>`; }
    if (q.h) return `<g ${o.tap ? `class="hsw" data-in="${q.h}" style="cursor:pointer"` : ''}><rect x="4" y="${q.y - 16}" width="${o.v ? 46 : 28}" height="32" rx="7" fill="${o.v?.[q.h] ? ON : '#fff'}" stroke="${o.v?.[q.h] ? OR : INK}" stroke-width="2.2"/>${tw(18, q.y + 6, q.h, 17, BL)}${o.v ? tw(37, q.y + 6, o.v[q.h], 17, INK) : ''}</g>`;
    const k = q.d[0], sc = 0.8, m = q.g.length > 1, var1 = q.i < n;
    q.g.forEach((c, i) => { const hd = m ? q.y + (i ? 9 : -9) : q.y, xs = c.h ? (kt ? 127 : o.v ? 50 : 32) : c.x + ucu(c.d[0]) * sc, xm = q.x - 16; if (var1) tel += line(Math.abs(hd - c.y) < 1 ? `M${xs} ${c.y}H${q.x + 3}` : `M${xs} ${c.y}H${xm}V${hd}H${q.x + 3}`, RK(val(c.h || c.d)), 3); });
    if (var1) gov += `<g transform="translate(${q.x} ${q.y}) scale(${sc})">${govde(k, 3, o.on === q.i ? ON : '#fff')}</g>${o.no ? tw(q.x + (KP[k].bir ? 9 : 14), q.y + 5, q.i + 1, 14, BL) : ''}`;
    return q.g.map(ciz).join('');
  };
  const gir = ciz(kok), xe = kok.x + ucu(d[0]) * 0.8;
  const cik = n >= G.length ? kt ? `${line(`M${xe} ${kok.y}H268`, RK(val(d)), 3)}${LED(284, kok.y, val(d), o.cik[0])}${tw(282, kok.y + 38, o.cik[1 + val(d)], 15, INK)}` : `${line(`M${xe} ${kok.y}H280`, RK(val(d)), 3)}${o.v ? LED(294, kok.y, o.giz ? undefined : val(d), '') : tw(294, kok.y + 6, 'Y', 18, BL)}` : '';
  return pic(320, H, tel + gov + gir + cik, o.ad || `${G.length} kapılı lojik devre`);
};
const tabloD = (d, v) => { const hs = harf(d); return `<table class="tbl"><tr>${hs.map((h) => `<th>${h}</th>`).join('')}<th>Y</th></tr>${satirlar(hs).map((r) => `<tr class="${v && hs.every((h) => r[h] === v[h]) ? 'hl' : ''}">${hs.map((h) => `<td>${r[h]}</td>`).join('')}<td>${degH(d, r)}</td></tr>`).join('')}</table>`; };
const dokun = (box, s, go) => $$('[data-in]', box).forEach((b) => b.addEventListener('click', () => { s[b.dataset.in] ^= 1; go(); }));

/* ===================== 8. VE DEĞİL ve VEYA DEĞİL ===================== */
const nA = (k, x) => [k, x, x];
export const EVR = {
  nand: { not: ['nand', 'A', 'A'], and: nA('nand', ['nand', 'A', 'B']), or: ['nand', nA('nand', 'A'), nA('nand', 'B')] },
  nor: { not: ['nor', 'A', 'A'], or: nA('nor', ['nor', 'A', 'B']), and: ['nor', nA('nor', 'A'), nA('nor', 'B')] },
};
// Aynı sinyal iki girişe gidiyorsa tek telle çizilir
const evrFig = (d, v, tap) => {
  const [k, x, y] = d, bir = (e) => typeof e !== 'string' && e[1] === e[2], u = ucu(k) * 0.8, E = (cx, cy) => `<g transform="translate(${cx} ${cy}) scale(.8)">${govde(k, 3)}</g>`, c = (e) => RK(degH(e, v)), g = (h, cy) => GIR(40, cy, h, v[h], tap), iki = (x0, cx, cy, col) => line(`M${x0} ${cy}H${cx - 14}M${cx - 14} ${cy - 9}V${cy + 9}M${cx - 14} ${cy - 9}H${cx + 3}M${cx - 14} ${cy + 9}H${cx + 3}`, col, 3) + `<circle cx="${cx - 14}" cy="${cy}" r="4" fill="${col}"/>`, son = (x0, cy) => `${line(`M${x0} ${cy}H270`, c(d), 3)}${LED(282, cy, degH(d, v), '')}`;
  let s, H = 90;
  if (d[1] === 'A' && d[2] === 'A') s = `${iki(66, 140, 45, c('A'))}${E(140, 45)}${son(140 + u, 45)}${g('A', 45)}`;
  else if (bir(d)) { H = 124; s = `${line('M66 36H92V53H113', c('A'), 3)}${line('M66 88H92V71H113', c('B'), 3)}${iki(110 + u, 200, 62, c(x))}${E(110, 62)}${E(200, 62)}${son(200 + u, 62)}${g('A', 36)}${g('B', 88)}`; }
  else { H = 140; s = `${iki(66, 112, 36, c('A'))}${iki(66, 112, 104, c('B'))}${line(`M${112 + u} 36H182V61H203`, c(x), 3)}${line(`M${112 + u} 104H182V79H203`, c(y), 3)}${E(112, 36)}${E(112, 104)}${E(200, 70)}${son(200 + u, 70)}${g('A', 36)}${g('B', 104)}`; }
  return pic(320, H, s, `Yalnız ${KP[k].ad} kapılarıyla kurulmuş devre`);
};
const K2 = ['nand', 'nor'];
const G2 = [['İki kapı da kapalıyken (ikisi de 0) “Hazır” lambası yansın.', 'nor', 'Yalnız 0 – 0 iken 1 veren kapı budur.'], ['Kemerler takılı değilse uyarı çalsın. İki kemer de takılınca (1 – 1) sussun.', 'nand', 'Yalnız 1 – 1 iken 0 veren kapı budur.'], ['Depoda gaz <b>ya da</b> duman algılanınca (1) makine dursun (0).', 'nor', 'Girişlerden biri 1 olunca çıkış 0 olmalı.']];
// Aynı kapının çıkışı iki yere gidiyorsa bir kez sayılır
const say = (d) => new Set(kapilar(d)).size;
const k2Next = deckOf(() => [...kSoru(K2), ...G2.map(([q, k, e]) => () => [`${q} Hangi kapı kullanılır?`, kA(k), kd(['and', 'or', 'xor', 'nand', 'nor'].filter((x) => x !== k)).slice(0, 3).map((x) => kA(x)), e]),
  ...Array(3).fill(0).map(() => () => { const k = pick(K2), h = pick(['not', 'and', 'or']); return ['Bu devre hangi kapı gibi çalışır?', kA(h), kd(['not', 'and', 'or', 'xor'].filter((x) => x !== h)).map((x) => kA(x)), `${say(EVR[k][h])} tane ${kA(k)} ile ${kA(h)} elde edilir.`, evrFig(EVR[k][h], { A: 0, B: 0 })]; }),
  () => ['Evrensel kapı ne demektir?', 'Bütün kapılar yalnız onunla kurulabilir', ['Her gerilimde çalışır', 'Her ülkede satılır', 'Girişi yoktur'], 'VE DEĞİL ve VEYA DEĞİL evrensel kapılardır.'],
  () => ['VE DEĞİL kapısının iki girişi birleştirilirse ne olur?', 'DEĞİL kapısı olur', ['VE kapısı olur', 'Çıkış hep 1 olur', 'Çıkış hep 0 olur'], '0 – 0 iken 1, 1 – 1 iken 0 verir.', evrFig(EVR.nand.not, { A: 0 })]]);
const KUL2 = {
  kemer: { ad: 'Kemer uyarısı', k: 'nand', is: 'Arabada sürücü ve yolcu oturuyor. Birinin bile kemeri takılı değilse uyarı sesi çalmalı. Ses yalnız iki kemer de takılınca susmalı.', A: ['sürücü kemerinin kilidi', 'Takılı değil', 'Takılı', 'Sürücü'], B: ['yolcu kemerinin kilidi', 'Takılı değil', 'Takılı', 'Yolcu'], Y: ['Uyarı', 'Susar', 'Çalar'],
    d: ['İki kemer de takılı değil. Uyarı çalar.', 'Yolcu kemerini taktı ama sürücü takmadı. Uyarı çalar.', 'Sürücü kemerini taktı ama yolcu takmadı. Uyarı çalar.', 'İki kemer de takılı. Uyarı susar.'], n: 'Çıkışın 0 olması için <b class="in">iki girişin de 1</b> olması gerekir. VE KAPISI kullansaydık tersi olurdu: kemerler takılınca ses çalardı.' },
  otopark: { ad: 'Otopark', k: 'nand', is: 'Otoparkta iki araçlık yer var. Girişteki “Boş yer var” lambası, en az bir yer boşken yanmalı. İki yer de dolunca sönmeli.', A: ['1. yerdeki sensör', 'Boş', 'Dolu', '1. yer'], B: ['2. yerdeki sensör', 'Boş', 'Dolu', '2. yer'], Y: ['Lamba', 'Yanmaz', 'Yanar'],
    d: ['İki yer de boş. Lamba yanar.', '1. yer boş, 2. yer dolu. Bir araç daha girebilir, lamba yanar.', '1. yer dolu, 2. yer boş. Bir araç daha girebilir, lamba yanar.', 'İki yer de dolu. Girecek yer yok, lamba yanmaz.'], n: 'Lamba yalnız <b class="in">iki yer de doluyken</b> söner. VE DEĞİL KAPISI da yalnız 1 – 1 iken 0 verir.' },
  makine: { ad: 'Makine güvenliği', k: 'nor', is: 'Atölyede gaz ve duman sensörü var. İkisi de tehlike görmüyorsa makine çalışır. Biri bile tehlike görürse makine hemen durmalı.', A: ['gaz sensörü', 'Gaz yok', 'Gaz var', 'Gaz'], B: ['duman sensörü', 'Duman yok', 'Duman var', 'Duman'], Y: ['Makine', 'Durur', 'Çalışır'],
    d: ['Gaz da duman da yok. Ortam güvenli, makine çalışır.', 'Gaz yok ama duman var. Tehlike var, makine durur.', 'Duman yok ama gaz var. Tehlike var, makine durur.', 'Hem gaz hem duman var. Makine durur.'], n: 'Girişlerden <b class="in">biri bile 1</b> olursa çıkış 0 olmalı. VEYA KAPISI kullansaydık makine tam tehlike anında çalışırdı.' },
  asansor: { ad: 'Asansör', k: 'nor', is: 'Asansörün iki kapısı var: kabin kapısı ve kat kapısı. Asansör yalnız ikisi de kapalıyken gitmeli. Biri açık kalırsa beklemeli.', A: ['kabin kapısındaki sensör', 'Kapalı', 'Açık', 'Kabin kapısı'], B: ['kat kapısındaki sensör', 'Kapalı', 'Açık', 'Kat kapısı'], Y: ['Asansör', 'Bekler', 'Gider'],
    d: ['İki kapı da kapalı. Asansör gider.', 'Kat kapısı açık. Asansör bekler.', 'Kabin kapısı açık. Asansör bekler.', 'İki kapı da açık. Asansör bekler.'], n: 'Bu kapı yalnız <b class="in">iki giriş de 0</b> iken 1 verir. Burada 0, “kapı kapalı” demektir.' },
};
export const NAND_TOPIC = {
  id: 've-degil', title: 'VE DEĞİL ve VEYA DEĞİL', short: 'NAND, NOR ve evrensel kapılar',
  html: tabs([['den', 'Dene'], ['kul', 'Kullan'], ['evr', 'Evrensel'], ['orn', 'Örnek'], ['soru', 'Alıştırma']], 'nd'),
  mount: (el) => {
    kapiDene($('#ndden', el), K2, '<p>VE ve VEYA kapılarının çıkışı terslenirse bu iki kapı elde edilir. Çıkıştaki <b>yuvarlak</b> “değil” demektir.</p>');
    kulKur($('#ndkul', el), KUL2);
    const B = $('#ndevr', el), s = { A: 0, B: 0, k: 'nand', h: 'not' };
    const go = (f) => { const d = EVR[s.k][s.h], y = degH(d, s); B.innerHTML = `<p>Bu iki kapıya <b>evrensel kapı</b> denir. Öbür kapıların hepsi yalnız bunlarla kurulabilir.</p>${chips('k', K2.map((k) => [k, kA(k)]), s.k)}${chips('h', ['not', 'and', 'or'].map((k) => [k, `${kA(k)} yap`]), s.h)}${fig(evrFig(d, s, 1))}<p class="small muted center" style="margin:6px 0">Girişe dokun.</p>${rows([['Kapı sayısı', say(d)], [`${kA(s.h)} çıkışı`, KP[s.h].f(s.A, s.B)], ['Devrenin çıkışı', y, 1]])}<p>${s.h === 'not' ? 'İki giriş birleştirilir. Kapıya hep aynı değer gider.' : (s.k === 'nand') === (s.h === 'and') ? 'İkinci kapı, birincinin çıkışını yeniden tersler.' : 'Önce girişler terslenir, sonra kapıya verilir.'}</p>`; for (const g of ['k', 'h']) $$(`[data-${g}]`, B).forEach((b) => b.addEventListener('click', () => { s[g] = b.dataset[g]; go(`[data-${g}="${s[g]}"]`); })); dokun(B, s, go); if (f) $(f, B).focus({ preventScroll: true }); };
    go();
    B.insertAdjacentHTML('afterend', '<div class="tip"><b>Ne işe yarar?</b>Devrede tek çeşit entegre kullanılır. Boş kalan VE DEĞİL kapısı, DEĞİL kapısı olarak değerlendirilir.</div>');
    gunluk($('#ndorn', el), G2, kapiMk(K2), ['nand']);
    mountMcq($('#ndsoru', el), k2Next); mountTabs(el);
  },
};

/* ===================== 9. ÖZEL VEYA ===================== */
const K3 = ['xor', 'xnor'];
const G3 = [['Merdiven lambası, alttaki ya da üstteki anahtarın yeri değişince durum değiştirsin.', 'xor', 'Anahtarların konumu farklıysa 1, aynıysa 0 olur.'], ['İki bit aynıysa “Eşit” lambası yansın.', 'xnor', 'Girişler aynı iken 1 veren kapı budur.'], ['Gönderilen bit ile alınan bit farklıysa hata lambası yansın.', 'xor', 'Farkı yakalayan kapı budur.']];
const toplFig = (a, b, tap) => { const s = a ^ b, c = a & b, d = (x, y) => `<circle cx="${x}" cy="${y}" r="4" fill="${INK}"/>`; return pic(320, 184, `${line('M66 40H143M106 40V120H143', RK(a), 3)}${line('M66 88H86V62H143M86 88V142H143', RK(b), 3)}${d(106, 40)}${d(86, 88)}${line('M178 51H266', RK(s), 3)}${line('M178 131H266', RK(c), 3)}<g transform="translate(140 51)">${govde('xor')}</g><g transform="translate(140 131)">${govde('and')}</g>${GIR(40, 40, 'A', a, tap)}${GIR(40, 88, 'B', b, tap)}${LED(276, 51, s, 'Toplam')}${LED(276, 131, c, 'Elde')}`, `Yarım toplayıcı, A ${a}, B ${b}, toplam ${s}, elde ${c}`); };
const k3Next = deckOf(() => [...kSoru(K3), ...G3.map(([q, k, e]) => () => [`${q} Hangi kapı kullanılır?`, kA(k), kd(['and', 'or', 'nor', 'xor', 'xnor'].filter((x) => x !== k)).slice(0, 3).map((x) => kA(x)), e]),
  () => ['ÖZEL VEYA ile VEYA kapısı hangi satırda farklıdır?', 'A = 1, B = 1', ['A = 0, B = 0', 'A = 0, B = 1', 'A = 1, B = 0'], 'İki giriş de 1 iken VEYA 1, ÖZEL VEYA 0 verir.'],
  () => ['ÖZEL VEYA’nın bir girişi hep 1 yapılırsa ne olur?', 'Öbür girişi tersler', ['Çıkış hep 1 olur', 'Çıkış hep 0 olur', 'Öbür girişi aynen verir'], '0 ⊕ 1 = 1, 1 ⊕ 1 = 0. DEĞİL kapısı gibi çalışır.'],
  () => ['Hangisi ÖZEL VEYA kapısının işaretidir?', '⊕', ['·', '+', '×'], '· VE, + VEYA işaretidir.'],
  () => { const a = rnd(0, 1), b = rnd(0, 1); return [`Yarım toplayıcıya A = ${a}, B = ${b} verildi. Toplam ve elde kaçtır?`, `Toplam ${a ^ b}, elde ${a & b}`, [[0, 0], [1, 0], [0, 1], [1, 1]].filter(([x, y]) => x !== (a ^ b) || y !== (a & b)).map(([x, y]) => `Toplam ${x}, elde ${y}`), 'Toplam ÖZEL VEYA’dan, elde VE’den çıkar.']; }]);
const KUL3 = {
  merdiven: { ad: 'Merdiven lambası', k: 'xor', is: 'Merdivenin altında ve üstünde birer anahtar var. Lambayı alttan yakıp üstten söndürebilmelisin. Hangi anahtarın yeri değişirse değişsin, lamba da durum değiştirmeli.', A: ['alt kattaki anahtar', 'Solda', 'Sağda', 'Alt kat'], B: ['üst kattaki anahtar', 'Solda', 'Sağda', 'Üst kat'], Y: ['Lamba', 'Yanmaz', 'Yanar'],
    d: ['İki anahtar da solda. Konumları aynı, lamba yanmaz.', 'Üst kattaki anahtar sağda, alttaki solda. Konumları farklı, lamba yanar.', 'Alt kattaki anahtar sağda, üstteki solda. Konumları farklı, lamba yanar.', 'İki anahtar da sağda. Konumları aynı, lamba yanmaz.'], n: 'Lamba, anahtarların konumu <b class="in">farklıyken</b> yanar. VEYA KAPISI kullansaydık iki anahtar da sağdayken lamba yanık kalırdı, tek anahtarla söndüremezdin.' },
  kilit: { ad: 'Dijital kilit', k: 'xnor', is: 'Dijital kilit, şifreyi 0 ve 1’lerle saklar. Tuşlara basınca girilen bit, kayıtlı bitle karşılaştırılır. İkisi aynıysa kilit açılır.', A: ['hafızadaki şifre biti', 'Sıfır', 'Bir', 'Kayıtlı bit'], B: ['tuşlardan gelen bit', 'Sıfır', 'Bir', 'Girilen bit'], Y: ['Kilit', 'Açılmaz', 'Açılır'],
    d: ['Kayıtlı bit 0, girilen bit de 0. Aynılar, kilit açılır.', 'Kayıtlı bit 0 ama 1 girildi. Şifre yanlış, kilit açılmaz.', 'Kayıtlı bit 1 ama 0 girildi. Şifre yanlış, kilit açılmaz.', 'Kayıtlı bit 1, girilen bit de 1. Aynılar, kilit açılır.'], n: 'Bu kapı girişler <b class="in">aynıyken</b> 1 verir. VE KAPISI olmazdı, çünkü o 0 – 0 eşitliğinde 1 vermez. Gerçek kilitte her bit için bir kapı bulunur.' },
  hata: { ad: 'Hata bulma', k: 'xor', is: 'Bir bit uzun bir kabloyla karşıya gönderiliyor. Yolda gürültü karışırsa 0, 1’e ya da 1, 0’a dönebilir. Gönderilen bit ile alınan bit karşılaştırılıp hata bulunur.', A: ['yola çıkan bit', 'Sıfır', 'Bir', 'Gönderilen'], B: ['karşıya ulaşan bit', 'Sıfır', 'Bir', 'Alınan'], Y: ['Hata', 'Yok', 'Var'],
    d: ['0 gönderildi, 0 alındı. Bit bozulmamış, hata yok.', '0 gönderildi ama 1 alındı. Bit yolda bozulmuş, hata var.', '1 gönderildi ama 0 alındı. Bit yolda bozulmuş, hata var.', '1 gönderildi, 1 alındı. Bit bozulmamış, hata yok.'], n: 'Aradığımız şey <b class="in">farktır</b>. ÖZEL VEYA KAPISI yalnız girişler birbirinden farklıyken 1 verir, hatayı hemen gösterir.' },
};
export const XOR_TOPIC = {
  id: 'ozel-veya', title: 'ÖZEL VEYA Kapıları', short: 'Aynı mı, farklı mı? XOR ve XNOR',
  html: tabs([['den', 'Dene'], ['kul', 'Kullan'], ['orn', 'Örnek'], ['soru', 'Alıştırma']], 'xr'),
  mount: (el) => {
    kapiDene($('#xrden', el), K3, '<p>Bu iki kapı girişlerin <b>aynı mı, farklı mı</b> olduğuna bakar.</p>');
    $('#xrden', el).insertAdjacentHTML('afterend', '<div class="tip"><b>Tanıdık geldi mi?</b>Anahtarlı devre, merdivendeki <b class="in">vavien</b> tesisatıdır. İki anahtardan biri değişince lamba da değişir.</div>');
    $('#xrkul', el).innerHTML = '<div></div><h3>Yarım toplayıcı</h3><div></div>';
    kulKur($('#xrkul > div', el), KUL3);
    const B = $('#xrkul > div:last-child', el), s = { A: 1, B: 1 };
    const go = () => { const t0 = s.A ^ s.B, c = s.A & s.B; B.innerHTML = `<p>İki biti toplayan devreye <b>yarım toplayıcı</b> denir. ÖZEL VEYA KAPISI <b>toplamı</b>, VE KAPISI <b>eldeyi</b> verir.</p>${fig(toplFig(s.A, s.B, 1))}<p class="small muted center" style="margin:6px 0">Girişe dokun.</p>${rows([['İşlem', `${s.A} + ${s.B}`], ['Elde ve toplam', `${c}${t0}`, 1], ['Onlukta', s.A + s.B]])}`; dokun(B, s, go); };
    go();
    B.insertAdjacentHTML('afterend', `${rows([['ÖZEL VEYA KAPISI', 'Farkı bulur: hata, vavien, toplama'], ['ÖZEL VEYA DEĞİL KAPISI', 'Eşitliği bulur: karşılaştırma']])}${more('4077 yerine 74266', '<p>74266 entegresinde de dört ÖZEL VEYA DEĞİL kapısı vardır ve bacakları aynıdır. Ama çıkışı tek başına 1 veremez. Çıkışla +5 V arasına <b>pull-up</b> direnci bağlanır.</p>')}`);
    gunluk($('#xrorn', el), G3, kapiMk(K3), ['xor']);
    mountMcq($('#xrsoru', el), k3Next); mountTabs(el);
  },
};

/* ===================== 10. Lojik ifade ve devre ===================== */
const N = (x) => ['not', x];
export const DV = [
  ['or', ['and', 'A', 'B'], 'C'], ['and', ['or', 'A', 'B'], 'C'], ['and', N('A'), 'B'], ['or', ['and', N('A'), 'B'], ['and', 'A', N('B')]],
  ['and', 'A', N('B')], ['or', N('A'), 'B'], ['or', ['and', 'A', 'B'], N('C')], ['and', ['or', N('A'), 'B'], 'C'], ['nand', ['or', 'A', 'B'], 'C'], ['nor', ['and', 'A', 'B'], 'C'], ['or', ['and', 'A', 'B'], ['and', 'B', 'C']], ['and', ['or', 'A', 'B'], ['or', 'A', 'C']], ['xor', ['and', 'A', 'B'], 'C'],
];
const yanlis = (d, l = DV) => { const h = harf(d), gor = new Set([ifade(d)]); return kar(l).filter((x) => harf(x).join() === h.join() && imza(x, h) !== imza(d, h) && !gor.has(ifade(x)) && gor.add(ifade(x))).slice(0, 3); };
const EK2 = [['or', 'A', N('B')], ['nand', 'A', 'B'], ['xnor', 'A', 'B']];
const HAV = [...DV, ...EK2];
const Y = (d) => `Y = ${ifade(d)}`;
const kapAdi = (g) => `${KP[g[0]].ad}: <i style="font-style:normal;white-space:nowrap">${ifade(g)}</i>`;
function devAdim(box, giris, l, ters) {
  const s = { d: 0, i: ters ? 0 : 0 };
  const go = (f) => {
    const d = DV[l[s.d]], G = kapilar(d), n = G.length, son = s.i >= n;
    box.innerHTML = `${giris}${chips('d', l.map((k, j) => [String(j), ters ? `${j + 1}. devre` : ifade(DV[k])]), String(s.d))}${ters ? '' : `<p class="center" style="font-size:1.25rem;font-weight:800">${Y(d)}</p>`}${fig(ters ? devreFig(d, { on: s.i - 1, no: 1 }) : s.i ? devreFig(d, { son: s.i, on: s.i - 1, no: 1 }) : devreFig(d, { son: 0 }))}<button class="btn block" data-n style="margin:10px 0">${son ? 'Baştan başla' : 'Sonraki adım'}</button><div aria-live="polite" data-r>${s.i ? `<p><b>${s.i}. adım:</b> ${ters ? yazNe(G[s.i - 1]) : cizNe(G[s.i - 1], s.i - 1, G)}</p>${rows(G.slice(0, s.i).map((g, j) => [`${j + 1}. kapı`, kapAdi(g), j === s.i - 1 ? 1 : 0]))}${son ? `<div class="note"><b>${ters ? 'İfade' : 'Devre'} tamam</b>${ters ? Y(d) : 'Son kapının çıkışı Y’dir.'}</div>` : ''}` : `<p>${ters ? 'Kapılar soldan sağa numaralı. 1. kapıdan başla, her kapının çıkışına ifadesini yaz. Bir sonraki kapı bu ifadeyi giriş olarak kullanır.' : 'Önce girişler sola çizilir. “Sonraki adım”a bas, kapıları sırayla ekle.'}</p>`}</div>`;
    $$('[data-d]', box).forEach((b) => b.addEventListener('click', () => { s.d = +b.dataset.d; s.i = 0; go(`[data-d="${s.d}"]`); }));
    $('[data-n]', box).addEventListener('click', () => { s.i = son ? 0 : s.i + 1; go('[data-n]'); });
    if (f) $(f, box).focus({ preventScroll: true });
  };
  go();
}
// Kapının neden çizildiğini / ifadesinin nasıl yazıldığını anlatan cümleler
const ISR = { and: '·', nand: '·', or: '+', nor: '+', xor: '⊕', xnor: '⊕' };
const cizNe = (g, j, G) => {
  const [k, a, b] = g;
  if (k === 'not') return `${ifade(a)} harfinin üstünde <b>çizgi</b> var. Çizgi “değil” demektir. ${ifade(a)} girişine DEĞİL KAPISI bağla.`;
  const once = j === G.length - 1 ? 'En son bu işlem kaldı. ' : k === 'or' ? 'Parantezin içi önce yapılır. ' : k === 'and' && G.some((x) => x[0] === 'or') ? 'Çarpma (·), toplamadan (+) önce yapılır. ' : '';
  return `${once}${ifade(a)} ile ${ifade(b)} arasında <b>${ISR[k]}</b> işareti var. ${kA(k)} çiz.`;
};
const yazNe = (g) => {
  const [k, a, b] = g;
  if (k === 'not') return `DEĞİL KAPISI girişini tersler. ${ifade(a)} harfinin üstüne <b>çizgi</b> çek.`;
  const par = !KP[k].yuv && k === 'and' && [a, b].some((x) => x[0] === 'or') ? ' Toplama, çarpmaya girdiği için <b>parantez</b> içine alınır.' : '';
  return `Bu bir ${kA(k)}. Girişlerinde ${ifade(a)} ile ${ifade(b)} var, aralarına <b>${ISR[k]}</b> koy.${par}${KP[k].yuv ? ' Ucunda yuvarlak var, bütün ifadenin üstüne <b>çizgi</b> çek.' : ''}`;
};
// Seçilen girişlerle kapı kapı hesap
const hesap = (d, v) => { const G = kapilar(d); return rows(G.map((g, j) => [`${j + 1}. kapı: ${KP[g[0]].ad}`, `<span style="white-space:nowrap">${g.slice(1).map((x) => degH(x, v)).join(' ve ')} → ${degH(g, v)}</span>`, j === G.length - 1 ? 1 : 0])); };
// Kullan: A, B, C [ne olduğu, 0 hâli, 1 hâli, kısa adı], Y [adı, 0 hâli, 1 hâli], c: cümleden ifadeye, n: durum açıklaması
export const KULD = {
  alarm: { ad: 'Panik butonlu alarm', d: ['or', ['and', 'A', 'B'], 'C'], is: 'Alarm kuruluyken kapı açılırsa alarm çalmalı. Ayrıca bir panik butonu var. Ona basılınca alarm her durumda çalmalı.', G: { A: ['kapıdaki sensör', 'Kapalı', 'Açık', 'Kapı'], B: ['alarm kurma anahtarı', 'Kurulu değil', 'Kurulu', 'Sistem'], C: ['panik butonu', 'Boşta', 'Basılı', 'Buton'] }, Y: ['Alarm', 'Çalmaz', 'Çalar'],
    c: [['Kapı açık <b>ve</b> sistem kurulu', 'A · B'], ['<b>ya da</b> panik butonu basılı', '+ C']],
    n: (v) => (v.C ? `Panik butonuna basıldı. ${v.A && v.B ? 'Zaten kurulu sistemde kapı da açık.' : 'Kapıya ve sisteme bakılmaz.'} Alarm çalar.` : v.A && v.B ? 'Sistem kurulu ve kapı açıldı. Alarm çalar.' : v.A ? 'Kapı açık ama sistem kurulu değil, butona da basılmadı. Alarm çalmaz.' : v.B ? 'Sistem kurulu ama kapı kapalı, butona da basılmadı. Alarm çalmaz.' : 'Kapı kapalı, sistem kurulu değil, butona da basılmadı. Alarm çalmaz.') },
  kapi: { ad: 'Otomatik kapı', d: ['and', ['or', 'A', 'B'], 'C'], is: 'Mağazanın kapısı, içeriden ya da dışarıdan biri yaklaşınca açılmalı. Ama mağaza kapalıyken kimseye açılmamalı.', G: { A: ['içerideki hareket sensörü', 'Kimse yok', 'Biri var', 'İçerisi'], B: ['dışarıdaki hareket sensörü', 'Kimse yok', 'Biri var', 'Dışarısı'], C: ['mağaza anahtarı', 'Kapalı', 'Açık', 'Mağaza'] }, Y: ['Kapı', 'Açılmaz', 'Açılır'],
    c: [['İçeride <b>ya da</b> dışarıda biri var', '(A + B)'], ['<b>ve</b> mağaza açık', '· C']],
    n: (v) => (v.A || v.B ? `${v.A && v.B ? 'İçeride de dışarıda da biri var' : v.A ? 'İçeride biri var' : 'Dışarıda biri var'}${v.C ? ', mağaza da açık. Kapı açılır.' : ' ama mağaza kapalı. Kapı açılmaz.'}` : `Yaklaşan yok${v.C ? '. Mağaza açık olsa da kapı açılmaz.' : ', mağaza da kapalı. Kapı açılmaz.'}`) },
  pompa: { ad: 'Su pompası', d: ['and', ['not', 'A'], 'B'], is: 'Pompa, çatıdaki depoya su basıyor. Anahtar açıkken çalışmalı ama depo dolunca kendiliğinden durmalı. Yoksa su taşar.', G: { A: ['depodaki su sensörü', 'Dolu değil', 'Dolu', 'Depo'], B: ['pompanın anahtarı', 'Kapalı', 'Açık', 'Anahtar'] }, Y: ['Pompa', 'Durur', 'Çalışır'],
    c: [['Depo dolu <b>değil</b>', ov('A')], ['<b>ve</b> anahtar açık', '· B']],
    n: (v) => (v.B ? (v.A ? 'Anahtar açık ama depo dolu. Pompa durur, su taşmaz.' : 'Depo dolu değil, anahtar da açık. Pompa çalışır.') : `Anahtar kapalı. Depo ${v.A ? 'dolu olsa da' : 'dolu olmasa da'} pompa durur.`) },
};
function devreKul(U) {
  const s = { i: 'alarm', A: 1, B: 0, C: 0 };
  const go = (f) => {
    const o = KULD[s.i], hs = harf(o.d), y = degH(o.d, s);
    U.innerHTML = `${chips('i', Object.entries(KULD).map(([k, v]) => [k, v.ad]), s.i)}<p>${o.is}</p><h3>1. Cümleyi ifadeye çevir</h3>${rows(o.c.map(([a, b]) => [a, `<span style="padding-left:10px;white-space:nowrap">${b}</span>`]))}<p class="center" style="font-size:1.25rem;font-weight:800">${Y(o.d)}</p><h3>2. Devresini dene</h3><p class="small muted">${hs.map((h) => `<b>${h}:</b> ${o.G[h][0]}`).join(', ')}</p>${fig(devreFig(o.d, { v: s, kut: o.G, cik: o.Y, ad: `${o.ad} devresi. ${o.Y[0]}: ${o.Y[1 + y]}` }))}<p class="small muted center" style="margin:6px 0">Kutulara dokun, durumu değiştir.</p><p aria-live="polite">${o.n(s)}</p>${hesap(o.d, s)}<h3>3. Bütün durumlar</h3><table class="tbl"><tr>${hs.map((h) => `<th>${o.G[h][3]}</th>`).join('')}<th>${o.Y[0]}</th></tr>${satirlar(hs).map((r) => `<tr class="${hs.every((h) => r[h] === s[h]) ? 'hl' : ''}">${hs.map((h) => `<td>${r[h]}</td>`).join('')}<td><b>${o.Y[1 + degH(o.d, r)]} (${degH(o.d, r)})</b></td></tr>`).join('')}</table>`;
    $$('[data-i]', U).forEach((x) => x.addEventListener('click', () => { s.i = x.dataset.i; go(`[data-i="${s.i}"]`); }));
    $$('[data-in]', U).forEach((x) => { const h = x.dataset.in, cevir = (tus) => { s[h] ^= 1; go(tus && `[data-in="${h}"]`); }; x.addEventListener('click', () => cevir()); x.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); cevir(1); } }); });
    if (f) $(f, U).focus({ preventScroll: true });
  };
  go();
}
const dNext = deckOf(() => [
  ...kar(DV).slice(0, 5).map((d) => () => ['Bu devrenin ifadesi hangisidir?', Y(d), yanlis(d, HAV).map(Y), kapilar(d).map((g, i) => `${i + 1}. ${kapAdi(g)}`).join('<br>'), devreFig(d)]),
  ...kar(DV).slice(0, 4).map((d) => () => { const v = Object.fromEntries(harf(d).map((h) => [h, rnd(0, 1)])), y = degH(d, v); return ['Çıkış kaçtır?', String(y), [String(1 - y), 'Belirsiz'], kapilar(d).map((g, i) => `${i + 1}. ${KP[g[0]].ad} çıkışı ${degH(g, v)}`).join('<br>'), devreFig(d, { v, son: say(d), giz: 1 }).replace(new RegExp(`stroke="${OR}"|stroke="${GY}"`, 'g'), `stroke="${INK}"`)]; }),
  ...kar(DV).slice(0, 2).map((d) => () => [`<b>${Y(d)}</b> için kaç kapı gerekir?`, String(say(d)), [1, 2, 3, 4, 5, 6].filter((x) => x !== say(d)).slice(0, 3).map(String), kapilar(d).map(kapAdi).join('<br>')]),
  ...Object.values(KULD).map((o) => () => [`${o.is} Hangi ifade doğrudur?<br><span class="small muted">${harf(o.d).map((h) => `${h}: ${o.G[h][3]} ${o.G[h][2].toLocaleLowerCase('tr')}`).join(', ')}</span>`, Y(o.d), yanlis(o.d, HAV).map(Y), o.c.map(([a, b]) => `${a}: ${b}`).join('<br>')]),
  () => ['İfadede + işareti hangi kapıdır?', 'VEYA', ['VE', 'DEĞİL', 'ÖZEL VEYA'], '· VE, + VEYA, üst çizgi DEĞİL demektir.'],
  () => ['A + B · C ifadesinde önce hangi işlem yapılır?', 'B · C', ['A + B', 'A + C', 'Fark etmez'], 'Parantez yoksa önce çarpma (VE) yapılır.'],
]);
export const DEVRE_TOPIC = {
  id: 'lojik-devre', title: 'Lojik İfade ve Devre', short: 'İfadeden devre, devreden ifade, günlük örnekler',
  html: tabs([['ifd', 'Çiz'], ['dvi', 'Yaz'], ['tab', 'Tablo'], ['kul', 'Kullan'], ['orn', 'Örnek'], ['soru', 'Alıştırma']], 'ld'),
  mount: (el) => {
    devAdim($('#ldifd', el), '<p><b>Lojik ifade</b>, bir devrenin ne yaptığını harf ve işaretlerle anlatır. Harfler <b>girişleri</b>, işaretler <b>kapıları</b> gösterir. Y ise çıkıştır.</p><p>İfadedeki her işaret için bir kapı çizilir. Bir örnek seç, devreyi adım adım kur.</p>', [2, 0, 1, 3]);
    $('#ldifd', el).insertAdjacentHTML('afterend', `<h3>İşaretler</h3>${rows([['Nokta  ·', 'VE KAPISI'], ['Artı  +', 'VEYA KAPISI'], [`Üst çizgi  ${ov('A')}`, 'DEĞİL KAPISI'], ['⊕', 'ÖZEL VEYA KAPISI']])}<h3>İşlem sırası</h3><p>Matematikteki sıranın aynısıdır:</p><ol><li>Tek harfin üstündeki <b>çizgi</b> (değil)</li><li><b>Parantez</b> içi</li><li><b>Çarpma</b> · (VE)</li><li><b>Toplama</b> + (VEYA)</li></ol><div class="note"><b>Uzun çizgi</b>Çizgi bütün ifadenin üstündeyse önce altındaki işlem yapılır, sonuç en son terslenir. ${ov('A · B')} bir VE DEĞİL KAPISI’dır.</div><div class="warn"><b>Parantez sonucu değiştirir</b>A + B · C ile (A + B) · C aynı devre değildir. Birincide önce B ile C çarpılır, ikincide önce A ile B toplanır.</div><div class="tip"><b>Aynı harf aynı uçtur</b>Çizimde A iki yerde görünse de tek giriştir. Gerçek devrede tel ikiye ayrılır.</div>`);
    devAdim($('#lddvi', el), '<p>Elinde bir devre varsa ne yaptığını anlamak için ifadesini yazarsın. <b>Girişten çıkışa</b>, yani soldan sağa ilerlenir.</p>', [6, 7, 8, 10], 1);
    $('#lddvi', el).insertAdjacentHTML('afterend', '<div class="tip"><b>Kapıyı tanı</b>Arkası düz olan VE, arkası içe kavisli olan VEYA, üçgen olan DEĞİL KAPISI’dır. VE ya da VEYA’nın ucunda <b class="in">yuvarlak</b> varsa adına “değil” eklenir.</div><div class="note"><b>Doğru mu yazdın?</b>Bir giriş durumu seç. Çıkışı hem devreden hem ifadeden bul. İkisi aynı çıkmalı.</div>');
    devreKul($('#ldkul', el));
    const B = $('#ldtab', el), s = { A: 0, B: 0, C: 0, d: 0 }, L = [0, 1, 3, 9];
    const go = (f) => { const d = DV[L[s.d]]; B.innerHTML = `<p><b>Doğruluk tablosu</b>, girişlerin bütün durumlarında çıkışın kaç olduğunu gösterir. Her satır için kapılar sırayla hesaplanır.</p>${chips('d', L.map((k, j) => [String(j), ifade(DV[k])]), String(s.d))}${fig(devreFig(d, { v: s, tap: 1 }))}<p class="small muted center" style="margin:6px 0">Girişe dokun. Turuncu tel 1, gri tel 0’dır.</p>${hesap(d, s)}<p>Çıkış <b>${degH(d, s)}</b>. Tabloda boyalı satır, şu anki durumdur.</p>${tabloD(d, s)}<div class="tip"><b>Satırları atlama</b>${harf(d).length} giriş varsa ${2 ** harf(d).length} satır olur. Satırları ikilik sayar gibi sırayla yaz: ${satirlar(harf(d)).slice(0, 4).map((r) => Object.values(r).join('')).join(', ')}${harf(d).length > 2 ? '…' : ''}</div>`; $$('[data-d]', B).forEach((b) => b.addEventListener('click', () => { s.d = +b.dataset.d; go(`[data-d="${s.d}"]`); })); dokun(B, s, go); if (typeof f === 'string') $(f, B).focus({ preventScroll: true }); };
    go();
    example($('#ldorn', el), { k: 'd', i: 0 }, () => ({ k: pick(['d', 'i', 't']), i: rnd(0, DV.length - 1) }), (r, o) => { const d = DV[r.i], G = kapilar(d), ad = rows(G.map((g, j) => [`${j + 1}. kapı`, kapAdi(g), j === G.length - 1 ? 1 : 0]));
      if (r.k === 'd') return `<p>Bu ifadenin devresini defterine çiz.</p><p class="center" style="font-size:1.25rem;font-weight:800">${Y(d)}</p>${o ? `${fig(devreFig(d, { no: 1 }))}${ad}` : ''}`;
      if (r.k === 'i') return `<p>Bu devrenin ifadesini yaz.</p>${fig(devreFig(d, o ? { no: 1 } : {}))}${o ? `${ad}<div class="note"><b>Sonuç</b>${Y(d)}</div>` : ''}`;
      return `<p>Bu devrenin doğruluk tablosunu çıkar.</p>${fig(devreFig(d))}${o ? `<p>${Y(d)}</p>${tabloD(d)}` : ''}`; });
    mountMcq($('#ldsoru', el), dNext); mountTabs(el);
  },
};
