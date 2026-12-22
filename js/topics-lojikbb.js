// 11. sınıf 1.5 Lojik devreyi breadboarda kurma: tak, kur, dene, hata bul
// Tahta tek bir parça listesinden çizilir; LED'in durumu da aynı listeden, delikler izlenerek hesaplanır (coz)
import { $, $$ } from './util.js';
import { mountTabs, mountMcq } from './topics-b6.js';
import { rows, chips } from './topics-diode.js';
import { pic, line, INK } from './topics-solder.js';
import { deckOf, tabs } from './topics-vam.js';
import { fig, tw } from './topics-sim.js';
import { KP, IC, govde, ucu, degH, ifade, harf, satirlar, kA, KULD, chipFig } from './topics-lojik.js';

const BL = '#1f62a8', RED = '#d32f2f', SY = '#263238', GR = '#1c8a4c', OR = '#e07b1f', ON = '#fbd3a6', YL = '#ffc928';
const RENK = { A: '#1565c0', B: '#c79100', C: '#7b1fa2', M: '#2e7d32', Y: '#e0591f' };
const RAD = { A: 'Mavi', B: 'Sarı', C: 'Mor', M: 'Yeşil', Y: 'Turuncu' };

/* ===================== Devreler ===================== */
// ic: soldan sağa entegreler; sol: soldaki anahtarlar (üst, alt), sag: sağdaki anahtar
export const DB = {
  ve: { ad: 'VE KAPISI', d: ['and', 'A', 'B'], ic: ['7408'], sol: ['A', 'B'], Y: ['LED', 'yanmaz', 'yanar'] },
  pompa: { ad: 'Su pompası', d: KULD.pompa.d, ic: ['7404', '7408'], sol: ['A'], sag: 'B', k: KULD.pompa },
  alarm: { ad: 'Panik butonlu alarm', d: KULD.alarm.d, ic: ['7408', '7432'], sol: ['A', 'B'], sag: 'C', k: KULD.alarm },
  kapi: { ad: 'Otomatik kapı', d: KULD.kapi.d, ic: ['7432', '7408'], sol: ['A', 'B'], sag: 'C', k: KULD.kapi },
};
const ilk = [5, 13];
const bacD = (col, p) => (p <= 7 ? `d${col + p - 1}` : `u${col + 14 - p}`);   // bacağın bağlandığı sütun yarısı
const ucY = (o) => ilk[o.ic.length - 1] + 8;                                  // çıkış direncinin ilk sütunu

const rayOnce = (c) => ((c - 1) % 6 ? c - 1 : c - 2);                         // soldaki ilk ray deliği
// Parça listesi. s: hangi adımda takıldığı
export function parcalar(o) {
  const P = [], iki = o.ic.length > 1, c1 = ilk[0], c2 = ilk[1], son = iki ? c2 : c1, y = ucY(o);
  let s = 0;
  const w = (id, a, b, c, via) => P.push({ t: 'w', id, a, b, c, via, s });
  const sw = (h, col, ust) => { P.push({ t: 'sw', h, col, ust, s }); const n = ust ? 'ust' : 'alt', r = ust ? 'a' : 'j'; w(`${h}+`, `${r}${col}`, `${n}+${col}`, RED); w(`${h}-`, `${r}${col + 2}`, `${n}-${col + 2}`, SY); };
  o.ic.forEach((no, i) => P.push({ t: 'ic', no, col: ilk[i], s }));
  s = 1; P.push({ t: 'kay', s });
  s = 2; o.ic.forEach((no, i) => { w(`v${i}`, `a${ilk[i]}`, `ust+${ilk[i]}`, RED); w(`g${i}`, `j${ilk[i] + 6}`, `alt-${ilk[i] + 6}`, SY); });
  s = 3; sw(o.sol[0], 1, 1); w('A', 'e2', `g${c1}`, RENK.A, [[iki ? 4.17 : 4.3, 'e'], [iki ? 4.17 : 4.3, 'g']]);
  if (o.sol[1]) { s += 1; sw(o.sol[1], 1, 0); w('B', 'f2', `h${c1 + 1}`, RENK.B, [[3.7, 'f'], [3.7, 'h']]); }
  if (iki) {
    s += 1; const m = IC[o.ic[0]][1][0][1]; w('M', `g${c1 + m - 1}`, `g${c2}`, RENK.M);
    s += 1; sw(o.sag, y, 0); w(o.sag, `f${y + 1}`, `h${c2 + 1}`, RENK[o.sag], [[y - 0.75, 'f'], [y - 0.75, 'h']]);
  }
  s += 1;
  w('Y', `g${son + 2}`, `e${y}`, RENK.Y, [[y - 1.3, 'g'], [y - 1.3, 'e']]);
  P.push({ t: 'r', a: `c${y}`, b: `c${y + 3}`, s }, { t: 'led', an: `e${y + 3}`, ka: `e${y + 4}`, s });
  w('L', `a${y + 4}`, `ust-${rayOnce(y + 4)}`, SY);
  P.n = y + 4; P.son = s;
  return P;
}

/* ---------- Föy devresi ---------- */
// Tek kapı, her anahtarın yanında giriş LED'i. o.g: kaçıncı kapı, o.bir: girişler birleşik, o.cift: iki DEĞİL arka arkaya, o.pu: pull-up
// s: 1 entegre ve besleme, 2 anahtarlar, 3 giriş LED'leri, 4 çıkış LED'i, 9 sonradan değişen yer
export function foyParca(no, o = {}) {
  const P = [], [k, G] = IC[no], K = KP[k], [gi, c] = G[o.g || 0], ck = 13, col = (p) => ck + p - 1, tek = K.bir || o.bir, son = o.cift ? 4 : c, yer = o.g ? 9 : 0;
  let s = 1;
  const w = (id, a, b, r, via, z = s) => P.push({ t: 'w', id, a, b, c: r, via, s: z });
  P.push({ t: 'ic', no, col: ck, s: 0, goster: [...new Set([...gi, son, 7, 14, ...(o.cift ? [2, 3] : [])])] }, { t: 'kay', s });
  w('v', `a${ck}`, `ust+${ck}`, RED); w('g', `j${ck + 6}`, `alt-${ck + 6}`, SY);
  if (no === '4077') {
    // kullanılmayan girişler GND'de
    w('n8', 'a19', 'ust-19', SY); w('n9', 'b18', 'b19', SY); w('n12', 'a15', 'ust-15', SY); w('n13', 'b14', 'b15', SY);
    if (o.g) { w('n2', 'j14', 'alt-14', SY, 0, 9); w('n1', 'i13', 'i14', SY, 0, 9); } else { w('n6', 'g18', 'g19', SY); w('n5', 'h17', 'h18', SY); }
  }
  [['A', 1, col(gi[0])], ...(tek ? [] : [['B', 0, col(gi[1])]])].forEach(([h, ust, x]) => {
    const [d, r, e, f, n] = ust ? ['a', 'd', 'e', 'g', 'ust'] : ['j', 'g', 'f', 'h', 'alt'], [vx, vy] = ust ? [12.2, 132] : [11.5, 149];
    s = 2; P.push({ t: 'sw', h, col: 1, ust, s });
    w(`${h}+`, `${d}1`, `${n}+1`, RED); w(`${h}-`, `${d}3`, `${n}-3`, SY); w(`${h}n`, `${e}2`, `${e}5`, RENK[h]);
    w(h, `${r}5`, `${f}${x}`, RENK[h], [[6.1, r], [6.1, vy], [vx, vy], [vx, f]], yer || s);
    s = 3; P.push({ t: 'r', a: `${d}5`, b: `${d}8`, et: 0, s }, { t: 'led', g: h, an: `${e}8`, ka: `${e}9`, cy: ust ? 93 : 187, s });
    w(`${h}L`, `${d}9`, `${n}-9`, SY);
  });
  if (o.bir) w('bir', `j${col(gi[0])}`, `j${col(gi[1])}`, RENK.M, 0, 9);
  if (o.cift) w('cift', 'h14', 'h15', RENK.M, 0, 9);
  s = 4;
  w('Y', `i${col(son)}`, 'e21', RENK.Y, [[20.2, 'i'], [20.2, 'e']], o.cift ? 9 : yer || s);
  P.push({ t: 'r', a: 'c21', b: 'c24', s }, { t: 'led', an: 'e24', ka: 'e25', s });
  w('L', 'a25', 'ust-23', SY);
  if (o.pu) P.push({ t: 'pu', a: 'a21', b: 'ust+21', s: o.g ? 4 : 9 });
  P.n = 25; P.son = 9; P.kay = [16, 17];
  return P;
}
// 4 anahtar, 4 LED: ikilik sayı göstergesi. Anahtarın adı basamak değeridir. s: 1 anahtarlar, 2 LED'ler
export function sayiParca() {
  const P = [{ t: 'kay', s: 1 }], w = (id, a, b, c, s) => P.push({ t: 'w', id, a, b, c, s });
  ['8', '4', '2', '1'].forEach((h, i) => {
    const b = 2 + i * 6;
    P.push({ t: 'sw', h, col: b, ust: 1, s: 1 });
    w(`${h}+`, `a${b}`, `ust+${b}`, RED, 1); w(`${h}-`, `a${b + 2}`, `ust-${b + 2}`, SY, 1);
    w(h, `e${b + 1}`, `f${b + 1}`, RENK.A, 2); P.push({ t: 'r', a: `h${b + 1}`, b: `h${b + 4}`, s: 2 }, { t: 'led', g: h, deg: 1, an: `f${b + 4}`, ka: `f${b + 5}`, s: 2 });
    w(`${h}L`, `j${b + 5}`, `alt-${b + 5}`, SY, 2);
  });
  P.n = 26; P.son = 2; P.kay = [13, 15];
  return P;
}
// Yarım toplayıcı: 7486 toplamı, 7408 eldeyi verir. s: 1 besleme, 2 anahtarlar ve 7486, 3 7408'in girişleri, 4 LED'ler
export function toplaParca() {
  const P = [], w = (id, a, b, c, s, via) => P.push({ t: 'w', id, a, b, c, via, s });
  [['7486', 5], ['7408', 13]].forEach(([no, c]) => { P.push({ t: 'ic', no, col: c, s: 0 }); w(`v${c}`, `a${c}`, `ust+${c}`, RED, 1); w(`g${c}`, `j${c + 6}`, `alt-${c + 6}`, SY, 1); });
  P.push({ t: 'kay', s: 1 });
  [['A', 1, 'a', 'ust'], ['B', 0, 'j', 'alt']].forEach(([h, ust, r, n]) => { P.push({ t: 'sw', h, col: 1, ust, s: 2 }); w(`${h}+`, `${r}1`, `${n}+1`, RED, 2); w(`${h}-`, `${r}3`, `${n}-3`, SY, 2); });
  w('A', 'e2', 'g5', RENK.A, 2, [[4.17, 'e'], [4.17, 'g']]); w('B', 'f2', 'i6', RENK.B, 2, [[3.7, 'f'], [3.7, 'i']]);
  w('A2', 'h5', 'h13', RENK.A, 3); w('B2', 'g6', 'g14', RENK.B, 3);
  w('E', 'g15', 'e21', RENK.C, 4, [[20.2, 'g'], [20.2, 'e']]); w('T', 'i7', 'i21', RENK.Y, 4);
  P.push({ t: 'r', a: 'a21', b: 'a24', et: 0, s: 4 }, { t: 'led', g: 'E', yaz: 'Elde', an: 'e24', ka: 'e25', cy: 93, s: 4 }, { t: 'r', a: 'j21', b: 'j24', et: 0, s: 4 }, { t: 'led', g: 'T', yaz: 'Toplam', an: 'f24', ka: 'f25', cy: 187, s: 4 });
  w('EL', 'a25', 'ust-23', SY, 4); w('TL', 'j25', 'alt-23', SY, 4);
  P.n = 25; P.son = 4;
  return P;
}
export const bbCiz = (P, o = {}) => tahta(P, o).replace('<svg ', '<svg class="fy-bb" ');
export const foyTahta = (no, o = {}) => tahta(foyParca(no, o), { i: o.i ?? 9, ad: `${no} deneyi, breadboard` }).replace('<svg ', '<svg class="fy-bb" ');

/* ===================== Elektriksel çözüm ===================== */
const dugum = (h) => (/^(ust|alt)/.test(h) ? h.replace(/\d+$/, '') : `${'abcde'.includes(h[0]) ? 'u' : 'd'}${h.slice(1)}`);
// v: anahtar değerleri. Boş giriş 74LS'de 1 gibi okunur. Döner: { led, ters, ate }
export function coz(P, v) {
  const u = {}, bul = (x) => { while (u[x] && u[x] !== x) x = u[x]; return x; }, bir = (a, b) => { a = bul(a); b = bul(b); if (a !== b) u[a] = b; };
  P.forEach((p) => {
    if (p.t === 'w') bir(dugum(p.a), dugum(p.b));
    if (p.t === 'kay') { bir('ust+', 'alt+'); bir('ust-', 'alt-'); }
    if (p.t === 'sw') { const y = p.ust ? 'u' : 'd'; bir(`${y}${p.col + 1}`, `${y}${v[p.h] ? p.col : p.col + 2}`); }
    if (p.t === 'r') bir(dugum(p.a), dugum(p.b));
  });
  const N = {}, art = bul('ust+'), eks = bul('ust-');
  if (P.some((p) => p.t === 'kay')) { N[art] = 1; N[eks] = 0; }
  const kisa = art === eks;
  let ters = false;
  for (let k = 0; k < 6; k++) P.filter((p) => p.t === 'ic').forEach((p) => {
    const b = (n) => bul(bacD(p.col, p.ters ? ((n + 6) % 14) + 1 : n));
    if (b(14) === eks && b(7) === art) ters = true;
    if (b(14) !== art || b(7) !== eks) return;
    IC[p.no][1].forEach(([g, c]) => { const n = b(c); if (n === art || n === eks) return; const y = KP[IC[p.no][0]].f(...g.map((x) => N[b(x)] ?? 1)); if (y && String(p.no) === '7407' && !P.some((q) => q.t === 'pu' && bul(dugum(q.a)) === n && bul(dugum(q.b)) === art)) delete N[n]; else N[n] = y; });
  });
  const yan = (L) => (!!L && !kisa && N[bul(dugum(L.an))] === 1 && N[bul(dugum(L.ka))] === 0 ? 1 : 0);
  return { led: yan(P.find((p) => p.t === 'led' && !p.g)), g: Object.fromEntries(P.filter((p) => p.g).map((p) => [p.g, yan(p)])), ters, kisa };
}

/* ===================== Tahta çizimi ===================== */
const SY_ = { 'ust+': 30, 'ust-': 44, a: 66, b: 79, c: 92, d: 105, e: 118, f: 162, g: 175, h: 188, i: 201, j: 214, 'alt+': 236, 'alt-': 250 };
const koyu = (c, w) => `stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" fill="none"`;
// o.i: bu adıma kadar (o adım parlak), o.v: anahtar değerleri, o.tap, o.isaret: kırmızı halka [[sütun, satır, r]], o.yanlis: oluğa takılmamış entegre
export function tahta(P, o = {}) {
  const n = P.n, p = 282 / n, X = (c) => 24 + (c - 0.5) * p, son = o.i ?? 99, par = P.filter((q) => q.s <= son), v = o.v || {}, R = coz(par, v);
  const yer = (h) => { const m = h.match(/^(ust[+-]|alt[+-]|[a-j])(\d+)$/); return [X(+m[2]), SY_[m[1]]]; };
  const yeni = (q) => o.i !== undefined && q.s >= (o.i0 ?? o.i) && q.s <= o.i;
  let s = `<rect width="320" height="264" rx="9" fill="#fff"/><rect x="2" y="18" width="316" height="244" rx="9" fill="#f7f4ec" stroke="#cfc8b8" stroke-width="1.5"/><rect x="3" y="133" width="314" height="14" fill="#e2dccd"/>`;
  s += [['ust+', RED], ['ust-', '#1565c0'], ['alt+', RED], ['alt-', '#1565c0']].map(([r, c]) => `<path d="M22 ${SY_[r] + (r[3] === '+' ? -7 : 7)}H306" stroke="${c}" stroke-width="1.3"/>${tw(12, SY_[r] + 5, r[3] === '+' ? '+' : '−', 14, c)}`).join('');
  for (let c = 1; c <= n; c++) for (const r in SY_) if (r.length < 2 || c % 6) s += `<rect x="${X(c) - 2.3}" y="${SY_[r] - 2.3}" width="4.6" height="4.6" rx="1" fill="#77736a"/>`;
  s += 'abcdefghij'.split('').map((r) => tw(12, SY_[r] + 3.5, r, 10, '#6b665b')).join('');
  const kablo = (q) => {
    const [x1, y1] = yer(q.a), [x2, y2] = yer(q.b), ara = (q.via || []).map(([c, r]) => [X(c), SY_[r] ?? r]), N = [[x1, y1], ...ara, [x2, y2]];
    const d = N.map(([x, y], i) => {
      if (!i) return `M${x} ${y}`; if (i === N.length - 1) return `L${x} ${y}`;
      const [a, b] = N[i - 1], [e, f] = N[i + 1], k = (px, py) => { const L = Math.hypot(px - x, py - y) || 1, t = Math.min(5, L / 2); return `${x + ((px - x) / L) * t} ${y + ((py - y) / L) * t}`; };
      return `L${k(a, b)}Q${x} ${y} ${k(e, f)}`;
    }).join('');
    return `${yeni(q) ? `<path d="${d}" ${koyu('#ffd54a', 10)} opacity=".75"/>` : ''}<path d="${d}" ${koyu('#fff', 5.6)}/><path d="${d}" ${koyu(q.c, 3.8)}/>${[[x1, y1], [x2, y2]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.8" fill="${q.c}" stroke="#fff" stroke-width=".8"/>`).join('')}`;
  };
  const cizIc = (q) => {
    const x0 = X(q.col) - p * 0.48, x1 = X(q.col + 6) + p * 0.48, t = o.yanlis ? SY_.b + 6 : SY_.e + 7, b = o.yanlis ? SY_.e - 6 : SY_.f - 7, ub = t - (o.yanlis ? 6 : 7), dar = p < 14, z = 11, ort = (t + b) / 2;
    const bac = Array.from({ length: 7 }, (_, i) => `<rect x="${X(q.col + i) - 2.6}" y="${ub - 2}" width="5.2" height="10" fill="#b8c0c5" stroke="#6f7a80" stroke-width=".7"/><rect x="${X(q.col + i) - 2.6}" y="${b - 1}" width="5.2" height="10" fill="#b8c0c5" stroke="#6f7a80" stroke-width=".7"/>`).join('');
    const no = o.yanlis ? '' : Array.from({ length: 7 }, (_, i) => [q.ters ? 7 - i : 14 - i, q.ters ? 8 + i : i + 1].map((m, a) => (dar && !(q.goster || [1, 2, 3, 7, 14]).includes(m) ? '' : tw(X(q.col + i), a ? b - 2.5 : t + z - 1.5, m, z, '#fff'))).join('')).join('');
    const cen = q.ters ? `M${x1} ${ort - 5}A5 5 0 0 0 ${x1} ${ort + 5}` : `M${x0} ${ort - 5}A5 5 0 0 1 ${x0} ${ort + 5}`;
    return `${yeni(q) ? `<rect x="${x0 - 3}" y="${t - 3}" width="${x1 - x0 + 6}" height="${b - t + 6}" rx="5" fill="#ffd54a" opacity=".8"/>` : ''}${bac}<rect x="${x0}" y="${t}" width="${x1 - x0}" height="${b - t}" rx="2.5" fill="#2b3035"/><path d="${cen}Z" fill="#8f999f"/>${o.yanlis ? '' : tw((x0 + x1) / 2, ort + 3.5, q.no, 10, '#ffd98a')}${no}`;
  };
  const cizSw = (q) => {
    const y = SY_[q.ust ? 'c' : 'h'], x0 = X(q.col) - p * 0.55, w = X(q.col + 2) - X(q.col) + p * 1.1, a = v[q.h] ? 1 : 0, yr = w / 2;
    const g = `<rect x="${x0 - 9}" y="${q.ust ? 54 : 156}" width="${w + 18}" height="70" fill="transparent"/>${yeni(q) ? `<rect x="${x0 - 3}" y="${y - 17}" width="${w + 6}" height="34" rx="6" fill="#ffd54a" opacity=".8"/>` : ''}<rect x="${x0}" y="${y - 14}" width="${w}" height="28" rx="4" fill="#3d464c" stroke="#20262a"/><rect x="${x0 + (a ? 2 : yr)}" y="${y - 12}" width="${yr - 2}" height="24" rx="3" fill="#fff"/>${tw(x0 + (a ? yr / 2 + 1 : yr * 1.5 - 1), y + 5, q.h, 14, RENK[q.h] || INK)}${o.v ? tw(x0 + (a ? yr * 1.5 : yr / 2), y + 5, a, 14, a ? '#ffb74d' : '#fff') : ''}`;
    return o.tap ? `<g class="hsw" data-in="${q.h}" role="button" tabindex="0" aria-pressed="${!!a}" aria-label="${q.h} anahtarı, ${a}" style="cursor:pointer">${g}</g>` : g;
  };
  const cizR = (q) => { const [x1, y] = yer(q.a), [x2] = yer(q.b), m = (x1 + x2) / 2, h = Math.min(13, (x2 - x1) * 0.36); return `${yeni(q) ? `<path d="M${x1} ${y}H${x2}" ${koyu('#ffd54a', 15)} opacity=".75"/>` : ''}<path d="M${x1} ${y}H${x2}" stroke="#8d969b" stroke-width="2"/><rect x="${m - h}" y="${y - 5}" width="${2 * h}" height="10" rx="4" fill="#e3c48f" stroke="#8a6d3b" stroke-width=".8"/>${['#ef6c00', '#ef6c00', '#6d3b1d', '#c9a227'].map((c, i) => `<rect x="${m - h + 3 + i * (h * 0.42) + (i > 2 ? 1.5 : 0)}" y="${y - 5}" width="2.4" height="10" fill="${c}"/>`).join('')}${q.et === 0 ? '' : `<rect x="${m - 17}" y="${y - 19}" width="34" height="12" rx="3" fill="#fff" opacity=".9"/>${tw(m, y - 9.5, '330 Ω', 10, INK)}`}`; };
  const cizPu = (q) => { const [x, y1] = yer(q.a), [, y2] = yer(q.b), m = (y1 + y2) / 2; return `${yeni(q) ? `<path d="M${x} ${y1}V${y2}" ${koyu('#ffd54a', 16)} opacity=".75"/>` : ''}<path d="M${x} ${y1}V${y2}" stroke="#8d969b" stroke-width="2"/><rect x="${x - 4.5}" y="${m - 11}" width="9" height="22" rx="3.5" fill="#e3c48f" stroke="#8a6d3b" stroke-width=".8"/>${['#ef6c00', '#ef6c00', '#6d3b1d', '#c9a227'].map((c, i) => `<rect x="${x - 4.5}" y="${m - 8 + i * 4.4}" width="9" height="2.2" fill="${c}"/>`).join('')}`; };
  const cizL = (q) => {
    const [xa, y] = yer(q.an), [xk] = yer(q.ka), m = (xa + xk) / 2, cy = q.cy || 143, r = p < 14 ? 10 : 11, yon = xa < xk ? 1 : -1, yan = o.v && (q.g ? R.g[q.g] : R.led), uc = cy > y ? cy - 6 : cy + 6;
    return `${yeni(q) ? `<circle cx="${m}" cy="${cy}" r="${r + 4}" fill="#ffd54a" opacity=".85"/>` : ''}${yan ? `<circle cx="${m}" cy="${cy}" r="21" fill="${YL}" opacity=".5"/>` : ''}<path d="M${xa} ${y}V${uc}M${xk} ${y}V${uc}" stroke="#8d969b" stroke-width="2"/><circle cx="${m}" cy="${cy}" r="${r}" fill="${yan ? '#ff5a4d' : '#c98983'}" stroke="#7a2d27" stroke-width="1.5"/><path d="M${m + yon * 8.6} ${cy - 7}V${cy + 7}" stroke="#7a2d27" stroke-width="2.6"/>${tw(m - yon * 3, cy + 4, '+', 12, '#fff')}${q.deg ? `<rect x="${m - 9}" y="106" width="18" height="21" rx="4" fill="#fff" stroke="#cfc8b8"/>${tw(m, 123, q.g, 18, BL)}` : q.yaz ? `<rect x="${m - 57}" y="${cy - 8}" width="43" height="15" rx="3" fill="#fff" opacity=".9"/>${tw(m - 35.5, cy + 4, q.yaz, 11, INK)}` : q.g ? tw(m + 19, cy + 5, q.g, 13, RENK[q.g]) : ''}`;
  };
  if (par.some((q) => q.t === 'kay')) {
    const yk = par.find((q) => q.t === 'kay'), e = n, hat = (a, b, x, c) => { const d = `M${X(e - (e % 6 ? 0 : 1))} ${SY_[a]}H${x}V${SY_[b]}H${X(e - (e % 6 ? 0 : 1))}`; return `${yeni(yk) ? `<path d="${d}" ${koyu('#ffd54a', 8)} opacity=".75"/>` : ''}<path d="${d}" ${koyu(c, 3)}/>`; };
    s += `${hat('ust+', 'alt+', 309, RED)}${hat('ust-', 'alt-', 314, SY)}`;
    const [k1, k2] = P.kay || [8, 9];
    s += [[k1, 'ust+', RED], [k2, 'ust-', SY]].map(([c, r, k]) => `<path d="M${X(c)} 8V${SY_[r]}" ${koyu(k, 3.4)}/><circle cx="${X(c)}" cy="${SY_[r]}" r="2.8" fill="${k}"/>`).join('') + tw(X(k1) - 8, 12, '+5 V', 12, RED, 'end') + tw(X(k2) + 8, 12, 'GND', 12, SY, 'start');
  }
  const ciz = { r: cizR, led: cizL, pu: cizPu };
  s += par.filter((q) => q.t === 'ic').map(cizIc).join('') + par.filter((q) => q.t === 'sw').map(cizSw).join('') + par.filter((q) => q.t === 'w').map(kablo).join('') + par.filter((q) => ciz[q.t]).map((q) => ciz[q.t](q)).join('');
  if (o.isaret) s += o.isaret.map(([c, y, rx, ry]) => `<ellipse cx="${X(c)}" cy="${SY_[y] ?? y}" rx="${rx}" ry="${ry || rx}" fill="none" stroke="#fff" stroke-width="5"/><ellipse cx="${X(c)}" cy="${SY_[y] ?? y}" rx="${rx}" ry="${ry || rx}" fill="none" stroke="${RED}" stroke-width="3"/>`).join('');
  return `<svg viewBox="0 0 320 264" role="img" aria-label="${o.ad || 'Breadboard üzerinde lojik devre'}">${s}</svg>`;
}

/* ===================== Şema ===================== */
// i: bu adıma kadar bağlanan teller renkli; v: değerler
export function sema(o, P, i = 99, v, i0 = i) {
  const iki = o.ic.length > 1, g1 = IC[o.ic[0]], k1 = g1[0], tek = KP[k1].bir, y1 = tek ? 34 : 46, x1 = iki ? 78 : 118, sc = 0.8, u1 = x1 + ucu(k1) * sc, z = 11;
  const w = (id, d) => { const q = P.find((x) => x.id === id), ok = q.s <= i, ye = q.s >= i0 && q.s <= i; return `${ye ? `<path d="${d}" ${koyu('#ffd54a', 10)} opacity=".75"/>` : ''}${line(d, ok ? q.c : '#c3cace', ok ? 4 : 2.5)}`; };
  const gir = (h, y) => `<rect x="4" y="${y - 13}" width="${v ? 40 : 24}" height="26" rx="6" fill="${v?.[h] ? ON : '#fff'}" stroke="${v?.[h] ? OR : INK}" stroke-width="2"/>${tw(16, y + 5, h, 15, RENK[h])}${v ? tw(33, y + 5, v[h], 15, INK) : ''}`, xb = v ? 45 : 29;
  const bn = (x, y, t, a = 'end') => tw(x, y, t, z, GR, a);
  const kp = (no, x, y) => `<g transform="translate(${x} ${y}) scale(${sc})">${govde(IC[no][0], 3)}</g>${tw(x + 16, y + 31, no, 12, INK)}`;
  let s = '', H;
  const [gi1, c1] = g1[1][0];
  if (tek) s += `${w('A', `M${xb} ${y1}H${x1 + 2}`)}${bn(x1 - 4, y1 - 6, gi1[0])}`;
  else s += `${w('A', `M${xb} 28H${x1 - 18}V${y1 - 9}H${x1 + 3}`)}${w('B', `M${xb} 66H${x1 - 18}V${y1 + 9}H${x1 + 3}`)}${bn(x1 - 4, y1 - 14, gi1[0])}${bn(x1 - 4, y1 + 23, gi1[1])}`;
  let ux = u1, uy = y1, cn = c1;
  if (iki) {
    const x2 = 172, y2 = tek ? 62 : 74, yc = tek ? 98 : 112, g2 = IC[o.ic[1]], h = o.sag, xm = 148;
    s += `${w('M', `M${u1} ${y1}H${xm}V${y2 - 9}H${x2 + 3}`)}${bn(u1 + 3, y1 - 6, c1, 'start')}${w(h, `M${xb} ${yc}H${xm}V${y2 + 9}H${x2 + 3}`)}${bn(x2 - 4, y2 - 14, g2[1][0][0][0])}${bn(x2 - 4, y2 + 23, g2[1][0][0][1])}${gir(h, yc)}`;
    ux = x2 + ucu(g2[0]) * sc; uy = y2; cn = g2[1][0][1]; H = yc + 22;
    s += w('Y', `M${ux} ${uy}H226`) + kp(o.ic[1], x2, y2);
  } else { H = 104; s += w('Y', `M${ux} ${uy}H226`); }
  const lit = v && degH(o.d, v), cl = P.find((q) => q.id === 'L').s <= i ? INK : '#c3cace';
  s += `${bn(ux + 4, uy - 6, cn, 'start')}${kp(o.ic[0], x1, y1)}${gir('A', tek ? y1 : 28)}${tek ? '' : gir('B', 66)}`;
  s += `<g>${line(`M254 ${uy}H272M292 ${uy}H308V${uy + 14}M299 ${uy + 14}H317M303 ${uy + 19}H313`, cl, 2.5)}<rect x="226" y="${uy - 7}" width="28" height="14" rx="2" fill="#fff" stroke="${cl}" stroke-width="2.2"/>${lit ? `<circle cx="282" cy="${uy}" r="17" fill="${YL}" opacity=".6"/>` : ''}<path d="M272 ${uy - 10}V${uy + 10}L291 ${uy}Z" fill="${lit ? YL : '#fff'}" stroke="${cl}" stroke-width="2.2"/>${line(`M292 ${uy - 10}V${uy + 10}`, cl, 2.6)}${tw(240, uy - 13, '330 Ω', 11, INK)}${tw(282, uy - 15, 'Y', 14, BL)}</g>`;
  return pic(320, H, s, `${o.ad} şeması, bacak numaralı`);
}

/* ===================== Kur ===================== */
const bk = (no, b) => `${no}, ${b}. bacak`;
// Sinyal kablolarının listesi: [adım, nereden, nereye, renk]
export function kablolar(o, P) {
  const son = o.ic.at(-1), L = [], ek = (id, a, b) => L.push([P.find((q) => q.id === id).s, a, b, id]), g = (no) => IC[no][1][0];
  ek('A', 'A anahtarının orta ucu', bk(o.ic[0], g(o.ic[0])[0][0]));
  if (o.sol[1]) ek('B', 'B anahtarının orta ucu', bk(o.ic[0], g(o.ic[0])[0][1]));
  if (o.sag) { ek('M', bk(o.ic[0], g(o.ic[0])[1]), bk(son, g(son)[0][0])); ek(o.sag, `${o.sag} anahtarının orta ucu`, bk(son, g(son)[0][1])); }
  ek('Y', bk(son, g(son)[1]), '330 Ω direnç');
  return L;
}
function adimlar(o, P) {
  const K = kablolar(o, P), iki = o.ic.length > 1, icAd = o.ic.map((no) => `<b>${no}</b> (${kA(IC[no][0])})`).join(' ve ');
  return Array.from({ length: P.son + 1 }, (_, i) => {
    const k = K.find((x) => x[0] === i), h = k?.[3];
    if (i === 0) return ['Entegreleri tak', `Şemada ${iki ? 'iki kapı' : 'bir kapı'} var: ${icAd}. ${iki ? 'Entegreleri' : 'Entegreyi'} <b>orta oluğun</b> üstüne, çentiği solda tak.`];
    if (i === 1) return ['Besleme hatlarını hazırla', '5 V kaynağını üstteki kırmızı ve mavi hatta bağla. Üst ve alt hatları birer kabloyla birleştir. <b>Kaynak şimdilik kapalı kalsın.</b>'];
    if (i === 2) return [`Entegre${iki ? 'leri' : 'yi'} besle`, `${iki ? 'Her entegrede 14.' : '14.'} bacağı <b>+5 V</b> hattına, 7. bacağı <b>GND</b> hattına bağla. Bu teller şemada görünmez ama onlarsız kapı çalışmaz.`];
    if (h === 'M') return ['Kapıları birbirine bağla', `İlk kapının <b>çıkışı</b>, ikinci kapının <b>girişidir</b>. ${RAD.M} kabloyu tak.`, k];
    if (h === 'Y') return ['Çıkışa LED bağla', `Çıkıştan dirence, dirençten LED’in <b>uzun</b> bacağına git. Kısa bacak GND hattına bağlanır.`, k];
    return [`${h} anahtarını bağla`, `Anahtarın kenar uçlarından biri <b>+5 V</b>’a, öbürü <b>GND</b>’ye gider. Orta uç kapının girişine bağlanır (${RAD[h].toLocaleLowerCase('tr')} kablo).`, k];
  });
}
const nere = (k) => rows([['Nereden', k[1]], ['Nereye', k[2], 1]]);
const secim = (s) => chips('d', Object.entries(DB).map(([k, o]) => [k, o.ad]), s);
const odak = (box, f) => f && $(f, box)?.focus({ preventScroll: true });
function kur(box) {
  const s = { d: 've', i: 0 };
  const go = (f) => {
    const o = DB[s.d], P = parcalar(o), A = adimlar(o, P), [ad, met, k] = A[s.i], son = s.i === P.son;
    box.innerHTML = `<p>Şemadaki her tel, tahtada bir <b>kablodur</b>. Yeşil sayılar <b>bacak numaralarıdır</b>. Yeni eklenen yer sarı parlar.</p>${secim(s.d)}<p class="center" style="font-weight:800">Y = ${ifade(o.d)}</p>${fig(sema(o, P, s.i))}${fig(tahta(P, { i: s.i, ad: `${o.ad} devresi, breadboard, ${s.i + 1}. adım` }))}<button class="btn block" data-n style="margin:10px 0">${son ? 'Baştan başla' : 'Sonraki adım'}</button><div aria-live="polite" data-r><p><b>${s.i + 1}. adım: ${ad}.</b> ${met}</p>${k ? nere(k) : ''}${son ? `<div class="note"><b>Devre tamam</b>Kabloları listeden bir kez daha kontrol et, sonra kaynağı aç.</div><table class="tbl"><tr><th>Kablo</th><th>Nereden</th><th>Nereye</th></tr>${kablolar(o, P).map((x) => `<tr><td style="white-space:nowrap"><b style="color:${RENK[x[3]]}">●</b> ${RAD[x[3]]}</td><td>${x[1].replace('nın orta ucu', '')}</td><td>${x[2].replace('. ', '.&nbsp;')}</td></tr>`).join('')}</table>` : ''}</div>`;
    $$('[data-d]', box).forEach((b) => b.addEventListener('click', () => { s.d = b.dataset.d; s.i = 0; go(`[data-d="${s.d}"]`); }));
    $('[data-n]', box).addEventListener('click', () => { s.i = son ? 0 : s.i + 1; go('[data-n]'); });
    odak(box, f);
  };
  go();
  box.insertAdjacentHTML('afterend', '<div class="tip"><b>Önce şemaya numara yaz</b>Kabloya başlamadan şemadaki her uca entegre adını ve bacak numarasını yaz. Sonra tahtada yalnız numaraları izlersin.</div><div class="note"><b>Boş kalan kapılar</b>Entegrede dört ya da altı kapı var, sen birini kullanıyorsun. 74HC ve 4000 serisinde boş kalan kapıların <b class="in">girişlerini</b> GND’ye bağla. Çıkışlarını boş bırak.</div>');
}

/* ===================== Dene ===================== */
const anahtar = (box, s, go) => $$('[data-in]', box).forEach((x) => { const h = x.dataset.in, c = (t) => { s[h] ^= 1; go(t && `[data-in="${h}"]`); }; x.addEventListener('click', () => c()); x.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); c(1); } }); });
function dene(box) {
  const s = { d: 've', A: 1, B: 0, C: 0 };
  const go = (f) => {
    const o = DB[s.d], P = parcalar(o), hs = harf(o.d), y = coz(P, s).led, v = Object.fromEntries(hs.map((h) => [h, s[h]])), Y = o.k ? o.k.Y : o.Y;
    box.innerHTML = `<p>Devre kuruldu, kaynak açık. Tahtadaki <b>anahtarlara dokun</b>, LED’e bak.</p>${secim(s.d)}${fig(tahta(P, { v, tap: 1, ad: `${o.ad} devresi, LED ${y ? 'yanıyor' : 'sönük'}` }))}<p class="small muted center" style="margin:6px 0">Düğme +5 V tarafında 1, GND tarafında 0.</p><p aria-live="polite">${o.k ? `${o.k.n(v)} ` : ''}LED <b>${y ? 'yanar (1)' : 'yanmaz (0)'}</b>.</p>${fig(sema(o, P, 99, v))}<h3>Doğruluk tablosu</h3>${o.k ? `<p class="small muted">${hs.map((h) => `<b>${h}:</b> ${o.k.G[h][0]}`).join(', ')}. LED, ${Y[0].toLocaleLowerCase('tr')} yerine geçer.</p>` : ''}<table class="tbl"><tr>${hs.map((h) => `<th>${h}</th>`).join('')}<th>LED</th></tr>${satirlar(hs).map((r) => `<tr class="${hs.every((h) => r[h] === s[h]) ? 'hl' : ''}">${hs.map((h) => `<td>${r[h]}</td>`).join('')}<td><b>${degH(o.d, r) ? 'Yanar (1)' : 'Yanmaz (0)'}</b></td></tr>`).join('')}</table>`;
    $$('[data-d]', box).forEach((b) => b.addEventListener('click', () => { s.d = b.dataset.d; go(`[data-d="${s.d}"]`); }));
    anahtar(box, s, go); odak(box, f);
  };
  go();
  box.insertAdjacentHTML('afterend', '<div class="tip"><b>Aynı kablolar, farklı devre</b>Alarm ile otomatik kapının kabloları aynıdır, yalnız 7408 ile 7432 yer değiştirmiştir. İkisinin bacak düzeni aynı olduğu için bu olur.</div>');
}

/* ===================== Tak ===================== */
const TAK = [
  ['Orta oluk', 'Tahtanın ortasındaki <b>oluk</b>, her sütunu ikiye ayırır. Üstteki a–e delikleri kendi arasında, alttaki f–j delikleri kendi arasında bağlıdır. Oluğun iki yanı birbirine <b>bağlı değildir</b>.'],
  ['Entegreyi tak', 'Entegreyi oluğun <b>üstüne</b> oturt. Bir sıra bacak e deliklerine, öbür sıra f deliklerine girer. <b>Çentik solda</b> olsun. 1. bacak sol altta kalır.'],
  ['Besleme hatları', '5 V kaynağını üstteki hatlara bağla. Alttaki hatlar üsttekilere bağlı değildir, sağdaki iki kabloyla birleştir.'],
  ['14. bacak: +5 V', '14. bacak sol üsttedir. Aynı sütundaki <b>a</b> deliğinden kırmızı hatta bir kablo çek.'],
  ['7. bacak: GND', '7. bacak sağ alttadır. Aynı sütundaki <b>j</b> deliğinden mavi hatta bir kablo çek. Entegre artık çalışmaya hazır.'],
];
function tak(box) {
  const T = [{ t: 'ic', no: '7408', col: 5, s: 1 }, { t: 'kay', s: 2 }, { t: 'w', a: 'a5', b: 'ust+5', c: RED, s: 3 }, { t: 'w', a: 'j11', b: 'alt-11', c: SY, s: 4 }], s = { i: 0 };
  T.n = 17;
  const go = (f) => {
    const son = s.i === TAK.length - 1;
    box.innerHTML = `<p>Kâğıttaki kapı, gerçekte bir <b>entegrenin</b> içindedir. Devreyi kurmak için önce entegreyi tahtaya doğru takarsın.</p>${fig(tahta(T, { i: s.i, isaret: s.i ? null : [[9, 140, 146, 12]], ad: `Breadboard, ${TAK[s.i][0]}` }))}<button class="btn block" data-n style="margin:10px 0">${son ? 'Baştan başla' : 'Sonraki adım'}</button><p aria-live="polite" data-r><b>${s.i + 1}. adım: ${TAK[s.i][0]}.</b> ${TAK[s.i][1]}</p>`;
    $('[data-n]', box).addEventListener('click', () => { s.i = son ? 0 : s.i + 1; go('[data-n]'); }); odak(box, f);
  };
  go();
  const Yn = [{ t: 'ic', no: '7408', col: 5, s: 0 }]; Yn.n = 17;
  box.insertAdjacentHTML('afterend', `<h3>Oluğun dışına takılırsa</h3>${fig(tahta(Yn, { yanlis: 1, isaret: [[5, 99, 9, 32]], ad: 'Yanlış takılmış entegre' }))}<p>Karşılıklı iki bacak <b>aynı sütuna</b> girer. 1. bacak ile 14. bacak birbirine bağlanmış olur. Bütün karşılıklı bacaklar kısa devredir, entegre çalışmaz.</p><h3>Bacağı bul</h3>${fig(chipFig('7408', { l: { 14: ['+5 V', RED], 7: ['GND', INK] } }))}<p>Çentik soldayken sayma <b>sol alttan</b> başlar. Altta sağa doğru 1–7, üstte sola doğru 8–14 gider.</p><div class="warn"><b>Ters takma</b>Çentik sağa gelirse +5 V 7. bacağa, GND 14. bacağa gider. Entegre ısınır ve bozulur. Kaynağı açmadan çentiğe bak.</div>`);
}

/* ===================== Hata bul ===================== */
// boz: sağlam listeden arızalı liste; hepsi VE KAPISI devresi üzerinde
const boz = (f) => { const P = parcalar(DB.ve), Q = f(P.map((q) => ({ ...q }))); Q.n = P.n; Q.son = P.son; return Q; };
const cek = (P, id, x) => P.map((q) => (q.id === id ? { ...q, ...x } : q));
export const ARIZA = [
  { b: 'LED hiç yanmıyor. A ve B 1 yapılsa da değişmiyor.', P: () => boz((P) => P.filter((q) => q.id !== 'v0')), m: [[5, 'b', 10, 24]], ad: '14. bacağın kablosu yok', n: '14. bacak +5 V hattına bağlanmamış. Beslemesi olmayan kapı çalışmaz.', c: '14. bacağın sütunundan kırmızı hatta kablo tak.' },
  { b: 'LED, A anahtarını izliyor. B anahtarı hiçbir şeyi değiştirmiyor.', P: () => boz((P) => P.filter((q) => q.id !== 'B')), m: [[6, 'h', 10, 22]], ad: 'B’nin kablosu yok', n: '2. bacak boşta. 74LS serisinde boş giriş <b>1 gibi</b> davranır. Bu yüzden çıkış yalnız A’ya bağlı kalır. 74HC’de ise sonuç belirsizdir.', c: 'B anahtarının orta ucunu 2. bacağa bağla.' },
  { b: 'Ölçü aletinde 3. bacak 1 oluyor ama LED yanmıyor.', P: () => boz((P) => P.map((q) => (q.t === 'led' ? { ...q, an: q.ka, ka: q.an } : q))), m: [[16.5, 143, 19]], ad: 'LED ters takılmış', n: 'LED’in uzun bacağı GND tarafında kalmış. LED akımı tek yönde geçirir, ters takılınca yanmaz.', c: 'LED’i çıkar, bacaklarının yerini değiştir.' },
  { b: 'LED hiç yanmıyor. Entegre elle hissedilecek kadar ısınıyor.', P: () => boz((P) => P.map((q) => (q.t === 'ic' ? { ...q, ters: 1 } : q))), m: [[11.2, 140, 12, 16]], ad: 'Entegre ters takılmış', n: 'Çentik sağda kalmış. +5 V 7. bacağa, GND 14. bacağa gidiyor. Besleme ters olduğu için entegre ısınır.', c: 'Kaynağı <b>hemen kapat</b>. Entegreyi çentik sola gelecek şekilde tak. Isınan entegre bozulmuş olabilir, yenisiyle dene.' },
  { b: 'LED hiç yanmıyor. Entegrenin beslemesi doğru.', P: () => boz((P) => cek(P, 'Y', { a: 'g8' })), m: [[8, 'g', 11]], ad: 'Çıkış kablosu yanlış bacakta', n: 'Turuncu kablo 3. bacak yerine 4. bacağa takılmış. 4. bacak 2. kapının <b>girişidir</b>, oradan çıkış alınmaz.', c: 'Kabloyu bir sütun sola, 3. bacağa al.' },
  { b: 'LED hiç yanmıyor. 14. bacakta 5 V var.', P: () => boz((P) => cek(P, 'g0', { a: 'j10', b: 'alt-10' })), m: [[10, 'j', 11]], ad: 'GND kablosu yanlış bacakta', n: 'Siyah kablo 7. bacak yerine 6. bacağa takılmış. Entegrenin GND’si olmadığı için kapı çalışmaz.', c: 'Kabloyu bir sütun sağa, 7. bacağa al.' },
];
function hata(box) {
  const s = { i: 0, g: 0, A: 1, B: 1 };
  const go = (f) => {
    const a = ARIZA[s.i], P = s.g === 2 ? parcalar(DB.ve) : a.P(), v = { A: s.A, B: s.B }, y = coz(P, v).led;
    box.innerHTML = `<p>Hepsi aynı <b>VE KAPISI</b> devresi, her birinde <b>tek hata</b> var. Belirtiyi oku, tahtaya bak, hatayı bul.</p>${chips('i', ARIZA.map((_, j) => [String(j), `${j + 1}. arıza`]), String(s.i))}<p><b>Belirti:</b> ${a.b}</p>${fig(tahta(P, { v, tap: 1, isaret: s.g === 1 ? a.m : null, ad: s.g === 2 ? 'Düzeltilmiş devre' : 'Arızalı devre' }))}<p class="center small" style="margin:6px 0">A = ${s.A}, B = ${s.B}. LED <b>${y ? 'yanıyor' : 'yanmıyor'}</b>, ${s.A & s.B ? 'yanması' : 'yanmaması'} gerekir.</p><button class="btn block" data-n style="margin:10px 0">${['Cevabı göster', 'Düzelt', 'Sıradaki arıza'][s.g]}</button><div aria-live="polite" data-r>${s.g ? `<div class="${s.g === 1 ? 'warn' : 'note'}"><b>${s.g === 1 ? a.ad : 'Düzeltildi'}</b><span>${s.g === 1 ? a.n : `${a.c} ${s.i === 3 ? '' : 'Kabloyu değiştirmeden önce kaynağı kapat. '}Şimdi anahtarları dene.`}</span></div>` : '<p class="small muted">Anahtarlara dokunup devreyi deneyebilirsin.</p>'}</div>`;
    $$('[data-i]', box).forEach((b) => b.addEventListener('click', () => { s.i = +b.dataset.i; s.g = 0; s.A = 1; s.B = s.i === 1 ? 0 : 1; go(`[data-i="${s.i}"]`); }));
    $('[data-n]', box).addEventListener('click', () => { if (s.g === 2) { s.i = (s.i + 1) % ARIZA.length; s.g = 0; s.A = 1; s.B = s.i === 1 ? 0 : 1; } else s.g += 1; go('[data-n]'); });
    anahtar(box, s, go); odak(box, f);
  };
  go();
  box.insertAdjacentHTML('afterend', '<h3>Kontrol sırası</h3><ol><li><b>Çentik</b> doğru yönde mi?</li><li>14. bacakta <b>5 V</b>, 7. bacakta <b>0 V</b> var mı? Ölçü aletiyle bacağın kendisinden ölç.</li><li>Anahtar değişince <b>giriş bacağındaki</b> gerilim değişiyor mu?</li><li><b>Çıkış bacağı</b> tabloya uyuyor mu?</li><li>Çıkış doğruysa hata <b>direnç ya da LED</b> tarafındadır.</li></ol><p>Beslemeden başla, girişten çıkışa doğru ilerle. Doğru çıkan yerden sonrasına bak.</p>');
}

/* ===================== Alıştırma ===================== */
const bacaklar = (no, dogru) => [1, 2, 3, 7, 14, 4].filter((x) => x !== dogru).slice(0, 3).map((x) => bk(no, x));
const sirada = deckOf(() => {
  const L = [];
  Object.values(DB).forEach((o) => {
    const P = parcalar(o), hs = harf(o.d);
    kablolar(o, P).filter((k) => k[3] !== 'Y').forEach((k) => { const no = k[2].slice(0, 4), b = +k[2].match(/, (\d+)/)[1], q = P.find((x) => x.id === k[3]).s; L.push(() => [`Şemadaki <b>sarı parlayan</b> tel hangi bacağa gider?`, k[2], bacaklar(no, b), `${k[1]} → ${k[2]}.`, sema(o, P, q)]); });
    const v = Object.fromEntries(hs.map((h) => [h, Math.round(Math.random())])), y = degH(o.d, v);
    L.push(() => [`Bu devrede ${hs.map((h) => `${h} = ${v[h]}`).join(', ')}. LED yanar mı?`, y ? 'Yanar' : 'Yanmaz', [y ? 'Yanmaz' : 'Yanar', 'Belirsiz'], `Y = ${ifade(o.d)} = ${y}.`, tahta(P, { ad: 'Breadboard devresi' })]);
  });
  ARIZA.forEach((a) => L.push(() => [`${a.b} Hata nedir?`, a.ad, ARIZA.filter((x) => x !== a).sort(() => Math.random() - 0.5).slice(0, 3).map((x) => x.ad), a.n, tahta(a.P(), { v: { A: 1, B: 1 }, ad: 'Arızalı devre' })]));
  return [...L,
    () => ['Entegre neden orta oluğun üstüne takılır?', 'Karşılıklı bacaklar birbirine değmesin diye', ['Daha sağlam dursun diye', 'Besleme kendiliğinden gelsin diye', 'Daha az ısınsın diye'], 'Oluğun iki yanındaki delikler birbirine bağlı değildir.'],
    () => ['Şemada görünmeyen ama mutlaka bağlanan teller hangileridir?', '14. bacak +5 V, 7. bacak GND', ['1. bacak +5 V, 2. bacak GND', '14. bacak GND, 7. bacak +5 V', 'Hepsi şemada görünür'], 'Besleme telleri şemada çoğunlukla çizilmez.'],
    () => ['Çentik soldayken 1. bacak nerededir?', 'Sol altta', ['Sol üstte', 'Sağ altta', 'Sağ üstte'], 'Sayma sol alttan başlar, altta sağa doğru gider.'],
    () => ['İlk kapının çıkışı ikinci kapıya verilecek. Kablo nereye takılır?', 'İkinci kapının girişine', ['İkinci kapının çıkışına', '+5 V hattına', 'İlk kapının girişine'], 'Çıkış, bir sonraki kapının girişi olur.'],
    () => ['İki kapının çıkışı birbirine bağlanır mı?', 'Hayır, biri 1 öbürü 0 iken kısa devre olur', ['Evet, sonuç VE olur', 'Evet, akım artar', 'Yalnız LED varsa bağlanır'], 'Normal çıkışlar birbirine bağlanmaz. Yalnız açık kollektörlü entegrelerde (7407 gibi) yapılabilir.'],
  ];
});

export const LOJIKBB_TOPIC = {
  id: 'lojik-bb', title: 'Lojik Devreyi Breadboarda Kurma', short: 'Şemadan tahtaya: entegre, kablo, deneme, arıza',
  html: tabs([['tak', 'Tak'], ['kur', 'Kur'], ['den', 'Dene'], ['hat', 'Hata bul'], ['soru', 'Alıştırma']], 'lb'),
  mount: (el) => { tak($('#lbtak', el)); kur($('#lbkur', el)); dene($('#lbden', el)); hata($('#lbhat', el)); mountMcq($('#lbsoru', el), sirada); mountTabs(el); },
};
