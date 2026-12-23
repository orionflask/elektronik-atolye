// Tesisat şeması parçaları (5.3): solda Mp ve R uçları, sigorta; buatlar büyük daire, anahtar ve prizler daire içinde, lamba çarpı
import { svg } from './topics-b6.js';
import { L, dotAt, RED, BGC } from './topics-devre.js';

export const U = 34, F = 66;
const YEL = '#ffc928';
export const yazi = (x, y, s, z = 16, a = 'middle', c) => L(x, y, s, a, c).replace(/font-size="[^"]*"/, `font-size="${z}"`);
export const uc = (x, y) => `<circle cx="${x}" cy="${y}" r="3.500" fill="${BGC}"/>`;
export const hot = (d, w = 4.5) => `<path d="${d}" stroke="${RED}" stroke-width="${w}"/>`;
// Sigorta: kutu, içinde daire ve çapraz çizgi. on 0 ise inik
export const sig = (x, y, on = 1, c) => `<g${c ? ` stroke="${c}"` : ''}><rect x="${x - 17}" y="${y - 8}" width="34" height="16" fill="${BGC}"/>${on ? `<path d="M${x - 17} ${y - 8}L${x + 17} ${y + 8}"/><circle cx="${x}" cy="${y}" r="6"/>` : `<path d="M${x - 17} ${y}h8M${x + 17} ${y}h-8M${x - 9} ${y}l15 -13" stroke-width="3"/>`}</g>`;
// Kaçak akım rölesi: kutu, içinde kontak ve hattı saran halka. on 0 ise inik
export const role = (x, y, on = 1, c) => `<g${c ? ` stroke="${c}"` : ''}><rect x="${x - 17}" y="${y - 13}" width="34" height="26" fill="${BGC}"/><path d="M${x - 17} ${y}h5M${x + 1} ${y}H${x + 17}M${x - 12} ${y}${on ? 'h13' : 'l11 -9'}"/><ellipse cx="${x + 9}" cy="${y}" rx="3.500" ry="8"/></g>`;
export const buat = (x, y = 58, r = 36) => `<circle cx="${x}" cy="${y}" r="${r}" stroke-width="1.500"/>`;
const kutu = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" stroke-width="1.800"/>`;
const kol = (d, c) => `<path d="${d}" stroke-width="3.500"${c ? ` stroke="${RED}"` : ''}/>`;
// Uçlar: adi x±10, komütatör ve vaviyen x−16, x, x+16
export const anahtar = (x, y, n, on) => `${kutu(x, y, 24)}${kol(on ? `M${x - 10} ${y}H${x + 10}` : `M${x - 10} ${y}L${x + 7} ${y + 11}`)}${uc(x - 10, y)}${uc(x + 10, y)}${yazi(x, y + 44, n, 18)}`;
export const komA = (x, y, s, h) => `${kutu(x, y, 30)}${kol(s.S1 ? `M${x} ${y}H${x - 16}` : `M${x} ${y}L${x - 13} ${y + 13}`, h && s.S1)}${kol(s.S2 ? `M${x} ${y}H${x + 16}` : `M${x} ${y}L${x + 13} ${y + 13}`, h && s.S2)}${uc(x - 16, y)}${uc(x, y)}${uc(x + 16, y)}${yazi(x - 34, y + 34, 'S1', 18, 'end')}${yazi(x + 34, y + 34, 'S2', 18, 'start')}`;
export const vavA = (x, y, n, sag, h) => `${kutu(x, y, 30)}${kol(`M${x} ${y + 12}L${x + (sag ? 16 : -16)} ${y - 6}`, h)}${uc(x - 16, y - 6)}${uc(x + 16, y - 6)}${uc(x, y + 12)}${yazi(x, y + 50, n, 18)}`;
// Lamba: teller soldan ve sağdan ortaya gelir (x±22)
export const lamba = (x, y, n, v) => `${v ? `<circle cx="${x}" cy="${y}" r="${14 + 9 * v}" fill="${YEL}" fill-opacity="${0.35 + 0.5 * v}" stroke="none"/>` : ''}<path d="M${x - 10} ${y - 10}L${x + 10} ${y + 10}M${x + 10} ${y - 10}L${x - 10} ${y + 10}" stroke-width="4"${v ? ' stroke="#3a2c00"' : ''}/>${yazi(x, y + 40, n, 18)}`;
export const prizA = (x, y, n, pe) => `${kutu(x, y, pe ? 28 : 24)}${(pe ? [-15, 0, 15] : [-10, 10]).map((d) => uc(x + d, y)).join('')}${yazi(x, y + 48, n, 18)}`;
// Uçlar ve sigorta ile birlikte bütün şema
export const sema = (h, b, n, a = '10 A', pe) => svg(`0 0 400 ${h}`, `${[[U, 'Mp'], [F, 'R'], ...(pe ? [[98, 'PE']] : [])].map(([y, t]) => `${uc(32, y)}${yazi(26, y + 5, t, 15, 'end')}`).join('')}${a ? `<path d="M36 ${F}H60"/>` : ''}${b}${a ? sig(76, F) + yazi(76, F + 27, a) : ''}`, ` role="img" aria-label="${n}"`);

/* ---------- Açık şemalar ---------- */
const Y = 164;
// ic: anahtarın yerine çizilen (dimmer), v: lambanın parlaklığı
export function tekLamba(n, ic, v, b, ad = 'L1', h = 214) {
  const r = `M36 ${F}H170V${Y}`, d = `M190 ${Y}V${F}H328V${Y}H350`, m = `M36 ${U}H372V${Y}H350`;
  return sema(h, `<path d="${r}${d}${m}"/>${v && !b ? hot(`${r}H190${d.replace(`M190 ${Y}`, '')}M36 ${U}H372V${Y}H350`) : ''}${buat(180)}${ic}${lamba(350, Y, ad, b ? 0 : v)}`, n);
}
export const adiS = (on, b) => tekLamba('Adi anahtarlı lamba devresinin açık şeması', anahtar(180, Y, 'S1', on), on ? 1 : 0, b);
export function lambaPriz() {
  return sema(214, `<path d="M36 ${F}H140V${Y}M140 ${F}L152 84H250V${Y}M160 ${Y}V${F}H332V${Y}H354M36 ${U}H376V${Y}H354M270 ${U}V${Y}"/>${dotAt(140, F)}${dotAt(270, U)}${buat(150)}${buat(260)}${anahtar(150, Y, 'S1', 0)}${prizA(260, Y, 'Priz')}${lamba(354, Y, 'L1', 0)}`, 'Bir lamba ve bir prizin açık şeması', '6 A');
}
export function prizler(a = 'Priz 1', b = 'Priz 2', f = '16 A') {
  const x = 190, z = 340, w = [[F, -15], [98, 0], [U, 15]];
  return sema(222, `<path d="${w.map(([y, d]) => `M36 ${y}H${z + d}V${Y}M${x + d} ${y}V${Y}`).join('')}"/>${w.map(([y, d]) => dotAt(x + d, y)).join('')}${buat(x, 66, 46)}${prizA(x, Y, a, 1)}${prizA(z, Y, b, 1)}`, 'İki topraklı prizin açık şeması', f, 1);
}
// Uygulama 7'nin panosu: röle, iki sigorta ve linyelere giden üçer tel
export function panoS() {
  const D = 100, B = { [F]: 118, 98: 104, [U]: 132 }, kon = (y) => `<path d="M48 ${y}h10M58 ${y}l13 -9M74 ${y}h14"/>`;
  const sira = (d, n, p) => `<path d="${[U, F, 98].map((y) => `M${B[y]} ${y + d}H312`).join('')}"/>${[U, F, 98].map((y) => uc(315, y + d)).join('')}${sig(180, F + d)}${yazi(230, F + d - 6, `F${n} 16 A`, 15)}${yazi(326, F + d + 6, p, 18, 'start')}`;
  return sema(214, `<path d="M36 ${U}H48M36 ${F}H48M36 98H104V${98 + D}M88 ${U}H132V${U + D}M88 ${F}H118V${F + D}"/>${dotAt(132, U)}${dotAt(118, F)}${dotAt(104, 98)}<rect x="48" y="21" width="40" height="58" rx="2" fill="${BGC}"/>${kon(U)}${kon(F)}<ellipse cx="80" cy="50" rx="4" ry="24"/>${yazi(68, 14, 'Röle 30 mA', 15)}${sira(0, 1, 'P1, P2')}${sira(D, 2, 'P3, P4')}`, 'Kaçak akım rölesi ve iki sigortanın açık şeması; her linyeye nötr, faz ve toprak gidiyor', '', 1);
}
export function komS(s, b) {
  const x = 150, l1 = s.S1 && !b, l2 = s.S2 && !b, r = `M36 ${F}H${x}V${Y}`;
  const d1 = `V82H238V${Y}H260`, d2 = `V${F}H332V${Y}H354`, m = `M36 ${U}H376V${Y}H354`, m1 = `M282 ${U}V${Y}H260`;
  return sema(214, `<path d="${r}M${x - 16} ${Y}${d1}M${x + 16} ${Y}${d2}${m}${m1}"/>${l1 ? hot(`${r}H${x - 16}${d1}M36 ${U}H282V${Y}H260`) : ''}${l2 ? hot(`${r}H${x + 16}${d2}${m}`) : ''}${dotAt(282, U)}${buat(x)}${buat(260)}${komA(x, Y, s, !b)}${lamba(260, Y, 'L1', l1 ? 1 : 0)}${lamba(354, Y, 'L2', l2 ? 1 : 0)}`, 'Komütatörlü iki lamba devresinin açık şeması');
}
// S = 0 üstteki, 1 alttaki ara tel. S1’de üst tel sol uçta, S2’de sağ uçta
export function vavS(s, b, on) {
  const a = 142, c = 256, T = Y - 6, h = on && !b;
  const r = `M36 ${F}H${a}V${Y + 12}`, d = `M${c} ${Y + 12}V${F}H332V${Y}H354`, m = `M36 ${U}H376V${Y}H354`, ust = `M${a - 16} ${T}V82H${c + 16}V${T}`, alt = `M${a + 16} ${T}V98H${c - 16}V${T}`;
  return sema(220, `<path d="${r}${d}${m}${ust}${alt}"/>${h ? hot(r + (s.S1 ? alt : ust) + d + m) : ''}${buat(a, 62, 38)}${buat(c, 62, 38)}${yazi(199, 120, 'Ara teller', 14)}${vavA(a, Y, 'S1', s.S1, h)}${vavA(c, Y, 'S2', !s.S2, h)}${lamba(354, Y, 'L1', h ? 1 : 0)}`, 'Vaviyen anahtarlı lamba devresinin açık şeması');
}

// Uygulama 8: ana hat, dağıtım tablosu ve iki lambalı vaviyen
const PEY = 98, dik = (x, y) => `<g transform="rotate(90 ${x} ${y})">${sig(x, y)}</g>`;
export function anaS() {
  const kon = (y) => `<path d="M132 ${y}h9M141 ${y}l13 -9M157 ${y}h15"/>`;
  return sema(142, `<path d="M36 ${U}H132M172 ${U}H232M302 ${U}H368M36 ${F}H132M172 ${F}H232M302 ${F}H368M36 ${PEY}H368"/>${sig(84, F)}${yazi(84, 52, 'e1 25 A', 15)}
    <rect x="132" y="21" width="40" height="58" rx="2" fill="${BGC}"/>${kon(U)}${kon(F)}<ellipse cx="164" cy="50" rx="4" ry="24"/>${yazi(152, 14, 'Röle 30 mA', 15)}
    <rect x="232" y="21" width="70" height="58" fill="${BGC}"/>${yazi(267, 14, 'Sayaç', 15)}${yazi(267, 56, 'kWh', 16)}${yazi(241, 39, '4', 13)}${yazi(293, 39, '6', 13)}${yazi(241, 71, '1', 13)}${yazi(293, 71, '3', 13)}
    ${[U, F, PEY].map((y) => uc(371, y)).join('')}${yazi(376, 130, 'Dağıtım tablosuna', 15, 'end')}`, 'Ana hattın açık şeması: faz e1 sigortasından, faz ve nötr röleden ve sayaçtan geçer, toprak doğrudan tabloya gider', '', 1);
}
export function tabloS() {
  const X = [[110, 'e2', '10 A', 'Lamba'], [200, 'e3', '16 A', 'Priz'], [290, 'e4', '16 A', 'Priz']];
  const bara = (y) => `<rect x="236" y="${y}" width="140" height="16" rx="3" fill="${BGC}"/>${[256, 289, 322, 355].map((x) => uc(x, y + 8)).join('')}`;
  return sema(232, `<path d="M36 ${U}H236M36 ${F}H290M36 ${PEY}H60V198H236${X.map(([x]) => `M${x} ${F}V146`).join('')}"/>${dotAt(110, F)}${dotAt(200, F)}${bara(26)}${bara(190)}${yazi(306, 18, 'Nötr barası', 15)}${yazi(306, 224, 'Toprak barası', 15)}
    ${X.map(([x, n, a, p]) => `${dik(x, 108)}${yazi(x + 14, 105, n, 15, 'start')}${yazi(x + 14, 122, a, 15, 'start')}${uc(x, 149)}${yazi(x, 172, p, 15)}`).join('')}`, 'Dağıtım tablosunun açık şeması: faz üç sigortaya bölünür, nötr ve toprak kendi barasına bağlanır', '', 1);
}
export function vav2S() {
  const a = 130, c = 220, T = Y - 6;
  return sema(220, `<path d="M36 ${F}H${a}V${Y + 12}M${c} ${Y + 12}V${F}H340V${Y}H366M272 ${F}V${Y}H298M36 ${U}H392V${Y}H366M324 ${U}V${Y}H298M${a - 16} ${T}V82H${c + 16}V${T}M${a + 16} ${T}V98H${c - 16}V${T}"/>${dotAt(272, F)}${dotAt(324, U)}${buat(a, 62, 33)}${buat(c, 62, 33)}${buat(298, 50, 34)}${yazi(175, 119, 'Ara teller', 12)}${vavA(a, Y, 'S1', 0)}${vavA(c, Y, 'S2', 0)}${lamba(298, Y, 'L1', 0)}${lamba(366, Y, 'L2', 0)}`, 'İki vaviyen anahtarla yanan iki paralel lambanın açık şeması', 'e2 10 A');
}

/* ---------- Kapalı şema ---------- */
// Hat üzerindeki tel sayısı: her tel için bir eğik çizgi. Soruda '?' yazılır
export const cnt = (x, y, n, up) => {
  const q = typeof n === 'number', k = q ? n : 1, at = Array.from({ length: k }, (_, i) => (i - (k - 1) / 2) * 7);
  return `<path d="${at.map((d) => (up ? `M${x - 8} ${y + d + 4}l16 -8` : `M${x + d - 4} ${y + 8}l8 -16`)).join('')}"/>${q ? '' : up ? L(x - 12, y + 6, n, 'end') : L(x, y + 24, n)}`;
};
export const tel = (x, y, k, a) => yazi(x, a ? y - 4 : y - 13, `${k} NV(NYA)`, a ? 13 : 14, a || 'middle') + yazi(x, a ? y + 13 : y + 24, '14 PVC', a ? 13 : 14, a || 'middle');
// d: [x, sembol, ad, tel kesiti, tel sayısı]. Kesit yoksa yazılmaz
export function kapali(n, a, D, SY, o = {}) {
  const y = 56, d = o.kesik ? ' stroke-dasharray="12 5 2 5"' : '', son = D.at(-1)[0], bas = o.trafo ? 88 : 77;
  let s = `<path d="M24 ${y}H${son}V146"${d}/>${D.slice(0, -1).map(([x]) => `<path d="M${x} ${y}V146"${d}/>${dotAt(x, y)}`).join('')}${uc(20, y)}`;
  s += o.trafo ? `<circle cx="54" cy="${y}" r="15" fill="${BGC}"/><circle cx="73" cy="${y}" r="15" fill="${BGC}"/><circle cx="54" cy="${y}" r="15"/>${yazi(64, y + 36, 'Trafo')}` : sig(60, y) + yazi(60, y + 27, a);
  D.forEach(([x, k, ad, , m], i) => {
    const p = i ? D[i - 1][0] : bas, c = (p + x) / 2;
    s += cnt(c, y, o.hat[i][1]) + (o.hat[i][0] ? tel(c, y, o.hat[i][0]) : '') + SY[k][2](x, 146) + yazi(x, 196, ad, 18);
    s += cnt(x, 104, m, 1); if (D[i][3]) s += tel(x + 13, 104, D[i][3], 'start');
  });
  return svg('0 0 400 208', s, ` role="img" aria-label="${n}"`);
}
