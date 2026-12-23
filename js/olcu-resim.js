// Ölçülü teknik resimler (3. birim, Uygulama 1–3). Ölçüler özgündür, bütün sayılar mm
import { pic, t, line } from './topics-solder.js';

const BG = '#f7f5ef', EDGE = '#59646b', HOT = '#d0473a', BL = '#1f62a8', STEEL = '#cfd6da', WOOD = '#c99b5b';
const S2 = `stroke="${EDGE}" stroke-width="2"`;
const num = (x, y, s, c = BL) => `<rect x="${x - s.length * 4.3 - 3}" y="${y - 9}" width="${s.length * 8.6 + 6}" height="18" fill="${BG}"/>${t(x, y + 5, s, 'middle', 14).replace(/fill="[^"]*"/, `fill="${c}"`)}`;
const thin = (d) => line(d, BL, 1.2);
const arr = (x, y, dx, dy) => line(`M${x + dx * 6 - dy * 3} ${y + dy * 6 - dx * 3}L${x} ${y}L${x + dx * 6 + dy * 3} ${y + dy * 6 + dx * 3}`, BL, 1.6);
// Yatay ölçü: a–b arası, y hizasında. e: uzatma çizgisinin başladığı yer. Dar aralıkta sayı yana yazılır (yan: 1 sağ, -1 sol)
const dh = (a, b, y, s, e, yan = 0) => thin(`M${a} ${e}V${y + (y > e ? 4 : -4)}M${b} ${e}V${y + (y > e ? 4 : -4)}M${a} ${y}H${b}`) + arr(a, y, 1, 0) + arr(b, y, -1, 0) + num(yan ? (yan > 0 ? b + 14 : a - 14) : (a + b) / 2, y, s);
const dv = (a, b, x, s, e, yan = 0) => thin(`M${e} ${a}H${x + (x > e ? 4 : -4)}M${e} ${b}H${x + (x > e ? 4 : -4)}M${x} ${a}V${b}`) + arr(x, a, 0, 1) + arr(x, b, 0, -1) + num(x, yan ? (yan > 0 ? b + 13 : a - 13) : (a + b) / 2, s);
const hole = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${BG}" ${S2}/>${line(`M${x - r - 5} ${y}H${x + r + 5}M${x} ${y - r - 5}V${y + r + 5}`, EDGE, 1)}`;
const fold = (x, a, b) => `<path d="M${x} ${a}V${b}" stroke="${HOT}" stroke-width="2.5" stroke-dasharray="7 5"/>`;
// Aynı kenardan verilen ölçüler alt alta
const stack = (x0, k, y, e, l) => l.map((m, i) => dh(x0, x0 + m * k, y + i * 20, `${m}`, e, m * k < 30 ? 1 : 0)).join('');

/* ---------- Uygulama 1: askı ---------- */
export const ASKI = { d1: 15, d2: 45, b1: 68, b2: 98, L: 120, A: 70, B: 34, C: 24 };
// o: { d: yalnız delikler, b: yalnız bükümler }
export function askiAcik(o = {}) {
  const k = 2.25, X = 14, x = (m) => X + m * k, hep = !o.d && !o.b;
  const l = [...(hep || o.d ? [15, 45] : []), ...(hep || o.b ? [68, 98] : []), 120];
  return pic(320, 104 + l.length * 20, `<rect x="${X}" y="34" width="${120 * k}" height="${20 * k}" rx="11" fill="${STEEL}" ${S2}/>${t(X + 7, 76, 'Üst', 'start', 12)}
    ${hole(x(15), 56.5, 4.5)}${hole(x(45), 56.5, 4.5)}${hep || o.b ? fold(x(68), 28, 85) + fold(x(98), 28, 85) + t(x(83), 20, 'Büküm çizgileri', 'middle', 14) : ''}${hep || o.d ? t(x(30), 20, 'Delik çapı 4', 'middle', 14) : ''}
    ${dv(34, 79, 300, '20', X + 120 * k)}${stack(X, k, 100, 84, l)}`, `Askının açık hâli: boy 120, en 20 milimetre. Üst uçtan ölçüler: ${l.join(', ')}`);
}
export const askiBitmis = () => pic(320, 206, `<path d="M112 24H118V158H174V116H180V164H112Z" fill="${STEEL}" ${S2}/>${[54, 114].map((y) => line(`M106 ${y}H124`, EDGE, 1.6)).join('')}
  ${dv(24, 164, 74, '70', 110)}${dh(112, 180, 186, '34', 166)}${dv(116, 164, 214, '24', 182)}${t(128, 88, 'Sırt', 'start', 14)}${t(146, 150, 'Taban', 'middle', 14)}${t(188, 106, 'Kanca', 'start', 14)}`, 'Askının bitmiş hâli yandan: sırt 70, taban 34, kanca 24 milimetre');

/* ---------- Uygulama 2: kablo sıkıştırma ---------- */
export const APARAT = { L1: 77, L2: 60, K: 20, D: 40 };
export function ustAcik(o = {}) {
  const k = 3.4, X = 16, x = (m) => X + m * k, hep = !o.d && !o.b, l = [...(hep || o.b ? [21, 30, 47, 56] : []), 77];
  return pic(320, 144 + l.length * 20, `<rect x="${X}" y="54" width="${77 * k}" height="${20 * k}" rx="3" fill="${STEEL}" ${S2}/>${hole(x(10), 88, 7.6)}${hole(x(67), 88, 7.6)}
    ${hep || o.b ? [21, 30, 47, 56].map((m) => fold(x(m), 48, 128)).join('') : ''}${hep || o.d ? dh(X, x(10), 38, '10', 52) + dh(x(67), x(77), 38, '10', 52) : ''}${hep || o.b ? t(x(38.5), 42, 'Büküm çizgileri', 'middle', 14) : t(x(38.5), 93, 'Delik çapı 4,5', 'middle', 14)}
    ${hep ? t(x(38.5), 16, 'Delik çapı 4,5', 'middle', 14) : ''}${dv(54, 122, 300, '20', x(77))}${stack(X, k, 142, 126, l)}`, `Üst parçanın açık hâli: boy 77, en 20 milimetre, delikler iki uçtan 10. Büküm çizgileri 21, 30, 47 ve 56`);
}
export function altParca() {
  const k = 3.4, X = 45, x = (m) => X + m * k;
  return pic(320, 158, `<rect x="${X}" y="16" width="${60 * k}" height="${20 * k}" rx="3" fill="${STEEL}" ${S2}/>${hole(x(10), 50, 7.6)}${hole(x(50), 50, 7.6)}${t(x(30), 55, 'Delik çapı 4,5', 'middle', 14)}
    ${dh(X, x(10), 106, '10', 88)}${dh(x(10), x(50), 106, '40', 62)}${dh(x(50), x(60), 106, '10', 88)}${dh(X, x(60), 134, '60', 88)}${dv(16, 84, 284, '20', x(60))}`, 'Alt parça: boy 60, en 20 milimetre, delik arası 40');
}
export const aparatKes = () => pic(320, 126, `<rect x="20" y="24" width="154" height="40" fill="${STEEL}" ${S2}/><rect x="178" y="24" width="120" height="40" fill="${STEEL}" ${S2}/><rect x="174" y="24" width="4" height="40" fill="${HOT}"/>${t(97, 50, 'Üst parça', 'middle', 15)}${t(238, 50, 'Alt parça', 'middle', 15)}
  ${dh(20, 174, 84, '77', 66)}${dh(178, 298, 84, '60', 66)}${t(176, 114, 'Testere payı 1', 'middle', 14)}`, 'Lamadan 77 ve 60 milimetrelik iki parça kesilir, arada 1 milimetre testere payı kalır');
export const aparatBitmis = () => pic(320, 196, `<ellipse cx="156" cy="92" rx="23" ry="20" fill="${BL}" stroke="#163f6b" stroke-width="2"/><ellipse cx="156" cy="92" rx="9" ry="8" fill="#d98a3a"/>
  <path d="M36 104H116V64H196V104H276V112H188V72H124V112H36Z" fill="${STEEL}" ${S2}/><rect x="36" y="113" width="240" height="8" fill="#aab4ba" ${S2}/>${[76, 236].map((x) => line(`M${x} 94V130`, EDGE, 1.6)).join('')}
  ${dh(116, 196, 40, '20', 62)}${dv(64, 112, 300, '12', 198).replace(`M198 112H304`, 'M278 112H304')}${dh(76, 236, 148, '40', 130)}${dh(36, 276, 176, '60', 124)}${t(46, 90, 'Üst', 'start', 14)}${t(8, 123, 'Alt', 'start', 14)}`, 'Aparatın bitmiş hâli yandan: kanal genişliği 20, yüksekliği 12, delik arası 40, boy 60 milimetre');

/* ---------- Uygulama 3: havya altlığı ---------- */
export const ALTLIK = { H: 200, W: 100, S: 80, F: 40, q: 60, L: 120 };
// Üstten yerleşim. o.s: sac, o.l: lama ayağı
export function tabanFig(o = {}) {
  const k = 1.2, X = 58, Y = 18, x = (m) => X + m * k, y = (m) => Y + m * k;
  return pic(320, 180, `<rect x="${X}" y="${Y}" width="${200 * k}" height="${100 * k}" rx="5" fill="${WOOD}" stroke="#7d5a2b" stroke-width="2"/>
    ${o.s ? `<rect x="${x(10)}" y="${y(10)}" width="${80 * k}" height="${80 * k}" fill="${STEEL}" ${S2}/>${[[18, 18], [82, 18], [18, 82], [82, 82]].map(([a, b]) => `<circle cx="${x(a)}" cy="${y(b)}" r="3.5" fill="${BG}" ${S2}/>`).join('')}` : t(x(100), y(54), 'Ahşap taban', 'middle', 15)}
    ${o.l ? `<rect x="${x(15)}" y="${y(40)}" width="${40 * k}" height="${20 * k}" fill="#8d979c" ${S2}/>${[25, 43].map((m) => `<circle cx="${x(m)}" cy="${y(50)}" r="3.5" fill="${BG}" ${S2}/>`).join('')}${t(x(100), y(31), 'Sac', 'start', 14)}${line(`M${x(98)} ${y(27)}H${x(84)}`, EDGE, 1.5)}${t(x(100), y(54), 'Lamanın ayağı', 'start', 14)}${line(`M${x(98)} ${y(50)}H${x(57)}`, EDGE, 1.5)}` : ''}
    ${dv(Y, y(100), 30, '100', X - 2)}${o.l ? dh(X, x(15), 160, '15', y(100) + 2, -1) + dh(x(15), x(55), 160, '40', y(62)) : dh(X, x(200), 160, '200', y(100) + 2)}`, o.l ? 'Üstten yerleşim: sac kenarlardan 10, lamanın ayağı sol kenardan 15 milimetre içeride' : 'Ahşap taban: 200 × 100 milimetre');
}
export function sacFig() {
  const k = 1.5, X = 96, Y = 40, x = (m) => X + m * k, y = (m) => Y + m * k;
  return pic(320, 200, `<rect x="${X}" y="${Y}" width="120" height="120" fill="${STEEL}" ${S2}/>${[[8, 8], [72, 8], [8, 72], [72, 72]].map(([a, b]) => hole(x(a), y(b), 3.5)).join('')}${t(x(40), y(44), 'Delik çapı 4', 'middle', 14)}
    ${dh(X, x(80), 182, '80', y(80) + 2)}${dv(Y, y(80), 252, '80', x(80) + 2)}${dh(X, x(8), 24, '8', Y - 2, -1)}${dv(Y, y(8), 74, '8', X - 2, 1)}`, 'Sac: 80 × 80 milimetre, köşe delikleri iki kenardan da 8');
}
// o.d: yalnız delikler, o.b: yalnız büküm, o.v: yalnız yuva
export function lamaAcik(o = {}) {
  const k = 2.2, X = 14, x = (m) => X + m * k, hep = !o.d && !o.b && !o.v, l = [...(hep || o.d ? [10, 28] : []), ...(hep || o.b ? [40] : []), 120], Y = 46, M = Y + 22;
  return pic(320, 116 + l.length * 20, `<path d="M${X} ${Y}H${x(120)}V${M - 17.6}L${x(108)} ${M}L${x(120)} ${M + 17.6}V${Y + 44}H${X}Z" fill="${STEEL}" ${S2}/>${hole(x(10), M, 4.4)}${hole(x(28), M, 4.4)}
    ${hep || o.b ? fold(x(40), Y - 6, Y + 50) + t(x(40), 34, 'Büküm', 'middle', 14) : ''}${hep || o.d ? t(x(43), M + 5, 'Delik çapı 4', 'start', 13) : ''}
    ${hep || o.v ? dh(x(108), x(120), 28, '12', M - 26, -1) + dv(M - 17.6, M + 17.6, 300, '16', x(120)) + t(x(104), M + 5, 'V yuva', 'end', 14) : ''}${stack(X, k, 112, Y + 48, l)}`, `Lamanın açık hâli: boy 120, en 20 milimetre. Delikli uçtan ölçüler: ${l.join(', ')}. V yuva 12 derin, ağzı 16`);
}
export const altlikBitmis = () => pic(320, 200, `<rect x="30" y="140" width="260" height="26" fill="${WOOD}" stroke="#7d5a2b" stroke-width="2"/><rect x="43" y="135" width="104" height="5" fill="#8d979c" ${S2}/>
  ${line('M52 131H102L152 45', EDGE, 8)}${line('M52 131H102L152 45', STEEL, 5)}<g transform="translate(146 57) rotate(30)"><path d="M-74 -4L-66 -7H34V1H-66Z" fill="#c3cbcf" ${S2}/><rect x="34" y="-14" width="116" height="22" rx="9" fill="${BL}" stroke="#163f6b" stroke-width="2"/></g>
  ${dh(50, 102, 184, '40', 136)}${line('M132 130A30 30 0 0 0 117 105', HOT, 2.5)}${t(136, 124, '60°', 'start', 14)}${dv(43, 135, 302, '≈70', 160).replace('M160 135H306', 'M286 135H306')}`, 'Altlığın bitmiş hâli yandan: ayak 40, açı 60 derece, uç yüksekliği yaklaşık 70 milimetre');
