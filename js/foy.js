// Uygulama föyleri: Hazırlık, adım adım Ölç ve Sonuç sekmeleri
import { $, $$, store, si, num, esc, parseNum, UNITS } from './util.js';
import { birimById } from './kitap.js';
import { svg, label, zigH, foyBoard, foyLive } from './topics-b6.js';
import { dmm, lead, dot, RED } from './topics-measure.js';
import { UYG4 } from './foy4.js';
import { UYG1 } from './foy1.js';
import { UYG2 } from './foy2.js';
import { UYG3 } from './foy3.js';
import { UYG5 } from './foy5.js';
import { UYG7 } from './foy7.js';
import { UYG8 } from './foy8.js';
import { UYG10 } from './foy10.js';
import { UYG11 } from './foy11.js';
import { UYG12 } from './foy12.js';
import { codeBox } from './topics-sim.js';

/* ---------- Şemalar ---------- */
const bat = (x) => `<path d="M${x - 16} 108h32" stroke-width="3"/><path d="M${x - 8} 118h16" stroke-width="3"/>${label(x - 20, 101, '+', 15)}`;
const BLK = 'currentColor';
// Seri: at = 'I' | 'uc' (kaynak yok, iki uç arası) | direnç sırası
function serial(names, at, E) {
  const xs = names.length === 1 ? [140] : [80, 154, 228], src = E !== undefined, B = 178, mid = at === 'I' || at === 'uc';
  let d = 'M30 108V46';
  xs.forEach((x) => { d += `H${x}M${x + 60} 46`; });
  d += `H308V${B}${mid ? 'H232M106 178' : ''}H30V118`;
  if (!src) d += 'M30 106V120';
  let s = `<path d="${d}"/>${xs.map((x, i) => `<path d="${zigH(x, 46)}"/>${label(x + 30, 26, names[i], 15)}`).join('')}${src ? bat(30) + label(42, 162, E, 15, 'start') : ''}`;
  if (mid) s += lead(`M232 ${B}H208`, RED) + lead(`M106 ${B}H130`, BLK) + dot(232, B, RED) + dot(106, B) + dmm(169, B, '');
  else { const a = xs[at] - 7, b = xs[at] + 67; s += lead(`M${a} 46V84`, RED) + lead(`M${b} 46V84`, BLK) + dot(a, 46, RED) + dot(b, 46) + dmm(xs[at] + 30, 112, ''); }
  return svg('2 6 318 208', s, ` role="img" aria-label="Seri devre ${names.join(', ')}; multimetre ${at === 'I' ? 'devreye seri' : at === 'uc' ? 'iki uca' : `${names[at]} uçlarına`} bağlı"`);
}
// Tek direnç, devrede değil
const single = (n) => svg('14 6 306 150', `<path d="M92 46H136M196 46H240"/><path d="${zigH(136, 46)}"/>${label(166, 26, n, 15)}${lead('M100 46V116H126', RED)}${lead('M232 46V116H206', BLK)}${dot(100, 46, RED)}${dot(232, 46)}${dmm(166, 112, '')}`, ` role="img" aria-label="${n} direnci multimetreye bağlı"`);
// Paralel ve karışık: at = 'I' (ana kol) | 'uc' | kol sırası; mix: R1 ana kolda, at = 'r1' (R1 uçları) ve 'kol' (paralel kol uçları) da olur
function parallel(at, E, mix) {
  const src = E !== undefined, X0 = src ? 28 : 56, B = src ? 212 : 196, X = mix ? [206, 284] : [160, 226, 292], T = 46;
  const names = mix ? ['R2', 'R3'] : ['R1', 'R2', 'R3'], last = X.at(-1), y = 66, gap = at === 'I' && !mix, low = at === 'I' && mix;
  let s = `<path d="M${X0} ${src ? 108 : 96}V${T}${gap ? 'H36M148 46' : ''}${mix ? 'H92M152 46' : ''}H${last}M${X0} ${src ? 118 : 158}V${B}${low ? `H60M172 ${B}` : ''}H${last}"/>${mix ? `<path d="${zigH(92, T)}"/>${label(122, 26, 'R1', 15)}` : ''}`;
  X.forEach((x, i) => {
    const on = at === i;
    s += `<path d="M${x} ${T}V${y}M${x} ${y + 60}V${on ? y + 66 : B}"/><g transform="rotate(90 ${x} ${y + 30})"><path d="${zigH(x - 30, y + 30)}"/></g>${label(x - 13, y + 35, names[i], 14, 'end')}`;
    if (on) s += lead(`M${x} 128V140`, RED) + dmm(x, 168, '') + lead(`M${x} 199V${B}`, BLK);
    if (i < X.length - 1) s += dot(x, T) + dot(x, B);
  });
  if (src) s += bat(X0) + label(40, 140, E, 15, 'start');
  if (gap) s += lead('M36 46H52', RED) + lead('M148 46H132', BLK) + dot(36, T, RED) + dot(148, T) + dmm(92, T, '');
  if (low) s += lead(`M172 ${B}H156`, RED) + lead(`M60 ${B}H76`, BLK) + dot(172, B, RED) + dot(60, B) + dmm(116, B, '');
  if (at === 'r1') s += lead('M85 46V68', RED) + lead('M159 46V68', BLK) + dot(85, T, RED) + dot(159, T) + dmm(122, 97, '');
  if (at === 'kol') s += lead('M168 46V122', RED) + lead(`M131 178V${B}`, BLK) + dot(168, T, RED) + dot(131, B) + dmm(130, 150, '');
  if (at === 'uc') s += lead(`M${X0} 80V98`, RED) + lead(`M${X0} 154V172`, BLK) + dmm(X0, 127, '');
  return svg(`0 6 ${src ? 340 : 310} ${B + (low ? 32 : 8)}`, s, ` role="img" aria-label="${mix ? 'R1 seri, R2 ile R3 paralel' : 'Üç direnç paralel'}; multimetre ${at === 'I' ? 'ana kola seri' : at === 'uc' ? 'iki uca' : at === 'r1' ? 'R1 uçlarına' : at === 'kol' ? 'paralel kolun uçlarına' : `${names[at]} koluna seri`} bağlı"`);
}

/* ---------- Föyler ---------- */
// rows: [ad, tür, hesaplanan, kısa ad, yönerge, şema, formül, ek]; sıra kayıtlı değerlerle eşleşir, değiştirme
// ek: { tol: [uyumlu %, kabul %] } ya da { range: [en az, en çok], far: uyarı }
// ek.exp, ek.bad, ek.lbl, ek.ph: "Hesaplanan", büyük fark uyarısı, kutu başlığı ve ipucu yerine geçer. ek.dig: aralığın basamak sayısı
// ek.du: kutuda seçili gelen birim
// ek.kod: yönergenin altında kopyalanabilen program
// ek.free: beklenen değeri yok, yalnız yazılır
// ek.neg: eksi gerilim. Ölçülen değer eksisiz de yazılabilir, tabloda eksi gösterilir
// rows(v, g): g(i, tür, ek.du) önceki adımda ölçülen değer, tür yazılmazsa gerilim. hv: ölçüm adımlarında görünen 230 V uyarısı
// Tür 'G' gözlem: hesaplanan = doğru şıkkın sırası (1'den), formül = şıklar, ek.bad = uyarı
// inH, inP: değer kutularının başlığı ve açıklaması
// resim: Hazırlık bölümündeki ölçülü resimler, [başlık, çizim, açıklama]
// draw: çizim föyü, adımlara "Çizim" denir
// Tür 'K' kontrol listesi: formül = maddeler. Hepsi işaretlenince tamam sayılır
// u.ver: adımlar değişince artır, eski kayıt yeni adımlarla karışmaz. extra "!" ile başlarsa kırmızı kutu
const R3 = ['R1', 'R2', 'R3'];
const volt = (v) => si(v.E, 'V');
// Değerden büyük olan en yakın kademe
const RANGES = {
  V: [[0.2, '200 mV'], [2, '2 V'], [20, '20 V'], [200, '200 V'], [600, '600 V']],
  A: [[0.002, '2 mA'], [0.02, '20 mA'], [0.2, '200 mA'], [10, '10 A']],
  R: [[200, '200 Ω'], [2e3, '2 kΩ'], [2e4, '20 kΩ'], [2e5, '200 kΩ'], [2e7, '20 MΩ']],
};
const kademe = (x, k) => { const r = RANGES[k].find(([m]) => x * 1.08 < m) || RANGES[k].at(-1); return `Kademe: <b class="nw">${{ V: 'DCV', A: 'mA', R: 'Ω' }[k]}, ${r[1].replace(' ', '\u00a0')}</b>.${r[1] === '10 A' ? ' Kırmızı prob <b>10A</b> soketine.' : ''}`; };
const END = 'Multimetreyi <b>OFF</b> yap, devreyi sök, malzemeleri öğretmenine teslim et.';
const withBoard = (f, b) => `${f}${b}<p class="small muted fy-bn">Yeşil sütunun delikleri birbirine bağlıdır.</p>`;
// Kaynağı bağlı devrelerin tahtaları. Akım ölçülürken sarı kablo çıkar, yerine problar girer
const KR = '#d32f2f', SR = '#f9a825', SY = '#263238';
const ikili = (sema, tahta, not) => `${sema}${tahta}<p class="small muted fy-bn">${not}</p>`;
const NOT_I = 'Sarı kablo çıktı, multimetre onun yerine girdi.', NOT_V = 'Multimetre direncin iki ucunda. Hiçbir kablo çıkmadı.';
const tekT = (r, ohm, E, at) => ikili(serial([r], at, E), foyLive({ E, res: [['c3', 'c7', ohm, 0, r]], w: [['ust+:2', 'a3', KR], ...(at === 'I' ? [] : [['e7', 'e10', SR]]), ['ust-:12', 'a10', SY]], cols: at === 'I' ? [7, 10] : [3, 7], probes: at === 'I' ? ['e7', 'e10'] : ['e3', 'd7'], aria: `Breadboardda ${r}; multimetre ${at === 'I' ? 'sarı kablonun yerinde, 7. ve 10. sütunda' : 'direncin iki ucunda, 3. ve 7. sütunda'}` }), at === 'I' ? NOT_I : NOT_V);
const seriT = (v, at) => { const E = volt(v), c = at === 'I' ? [11, 14] : [2 + 3 * at, 5 + 3 * at]; return ikili(serial(R3, at, E), foyLive({ E, res: [['b2', 'b5', v.R1], ['c5', 'c8', v.R2], ['b8', 'b11', v.R3]], w: [['ust+:1', 'a2', KR], ...(at === 'I' ? [] : [['d11', 'd14', SR]]), ['ust-:13', 'a14', SY]], cols: c, probes: [`e${c[0]}`, `e${c[1]}`, -1, at === 'I' ? -1 : 1], aria: `Breadboardda üç direnç seri; multimetre ${c[0]}. ve ${c[1]}. sütunda` }), at === 'I' ? NOT_I : NOT_V); };
const paraT = (v, at) => {
  const E = volt(v), I = at === 'I';
  return ikili(parallel(at, E), foyLive({ E, res: ['b', 'c', 'd'].map((s, k) => [`${s}5`, s + (at === k ? 13 : 10), v[R3[k]], 1]), w: [['ust+:1', 'a2', KR], ...(I ? [] : [['e2', 'e5', SR]]), ['ust-:12', 'a10', SY]], cols: I ? [2, 5] : [10, 13], probes: I ? ['e2', 'e5'] : ['e13', 'e10', 1, -1], aria: `Breadboardda üç direnç paralel; multimetre ${I ? 'ana kolda, 2. ve 5. sütunda' : `${R3[at]} kolunda, 13. ve 10. sütunda`}` }), I ? NOT_I : `${R3[at]}’${['in', 'nin', 'ün'][at]} sağ ucu boş sütuna alındı, multimetre araya girdi.`);
};
const karT = (v, at) => {
  const E = volt(v), I = at === 'I', c = I ? [10, 14] : at === 'r1' ? [2, 6] : [6, 10];
  return ikili(parallel(at, E, true), foyLive({ E, res: [['c2', 'c6', v.R1], ['b6', 'b10', v.R2, 1], ['d6', 'd10', v.R3, 1]], w: [['ust+:1', 'a2', KR], ...(I ? [] : [['a10', 'b14', SR]]), ['ust-:13', 'a14', SY]], cols: c, probes: [`e${c[0]}`, `e${c[1]}`, -1, at === 'I' ? -1 : 1], aria: `Breadboardda R1 seri, R2 ile R3 paralel; multimetre ${c[0]}. ve ${c[1]}. sütunda` }), I ? NOT_I : at === 'r1' ? NOT_V : 'Multimetre R2 ile R3’ün ortak uçlarında.');
};
// Sonuçta yasa denetimi: ölçülen iki değer %10 içinde tutuyor mu
const tut = (a, b) => Math.abs(a - b) <= b * 0.1;
const yasa = (ok) => (ok ? '<span class="fy-s"><b>✓ Uyuyor.</b></span>' : '<span class="fy-s"><b>✗ Uymuyor.</b> Bağlantıyı ve kademeyi kontrol et, yeniden ölç.</span>');
const UYG = {
  1: {
    title: 'Dirençli Devrelerde Eşdeğer Direnç Ölçümü', short: 'Seri, paralel ve karışık bağlantıda eşdeğer direnç',
    amac: 'Üç direnci seri, paralel ve karışık bağlayıp eşdeğer direnci ölçmek.',
    malzeme: ['Breadboard', '3 farklı direnç', 'Multimetre', 'Bağlantı kabloları'],
    warn: 'Bu uygulamada <b>kaynak bağlanmaz</b>. Direnç enerjisiz ölçülür.',
    inputs: [['R1', 'R', 'kΩ', '1'], ['R2', 'R', 'kΩ', '2,2'], ['R3', 'R', 'kΩ', '4,7']],
    rows: (v) => {
      const s = v.R1 + v.R2 + v.R3, p = 1 / (1 / v.R1 + 1 / v.R2 + 1 / v.R3), k = v.R1 + (v.R2 * v.R3) / (v.R2 + v.R3);
      return [
        ...R3.map((r, i) => [`${r} direnci`, 'R', v[r], r, `${r}’${['i', 'yi', 'ü'][i]} tek başına ölç. ${kademe(v[r], 'R')}`, () => single(r), 'Renk kodundan']),
        ['Seri bağlantı', 'R', s, 'Seri', `Üç direnci <b>uç uca</b> bağla. İki uç arasını ölç. ${kademe(s, 'R')}`, () => withBoard(serial(R3, 'uc'), foyBoard({ res: [['b2', 'b5', v.R1], ['c5', 'c8', v.R2], ['b8', 'b11', v.R3]], probes: ['e2', 'e11'], cols: [5, 8], aria: 'Breadboardda üç direnç uç uca, problar 2. ve 11. sütunda' })), 'R1 + R2 + R3'],
        ['Paralel bağlantı', 'R', p, 'Paralel', `Üç direnci <b>aynı iki noktaya</b> bağla. İki nokta arasını ölç. ${kademe(p, 'R')}`, () => withBoard(parallel('uc'), foyBoard({ res: [['a4', 'a9', v.R1, 1], ['c4', 'c9', v.R2, 1], ['e4', 'e9', v.R3, 2]], probes: ['d4', 'd9'], cols: [4, 9], aria: 'Breadboardda üç direnç 4. ve 9. sütunlar arasında, problar aynı sütunlarda' })), '1 / (1/R1 + 1/R2 + 1/R3)'],
        ['Karışık bağlantı', 'R', k, 'Karışık', `R2 ile R3’ü paralel, R1’i onlara <b>seri</b> bağla. İki uç arasını ölç. ${kademe(k, 'R')}`, () => withBoard(parallel('uc', undefined, true), foyBoard({ res: [['c2', 'c6', v.R1], ['b6', 'b11', v.R2, 1], ['d6', 'd11', v.R3, 1]], probes: ['e2', 'e11'], cols: [6, 11], aria: 'Breadboardda R1 2. ve 6. sütun arasında, R2 ile R3 6. ve 11. sütun arasında' })), 'R1 + (R2 × R3) / (R2 + R3)'],
      ];
    },
    extra: (m) => (m[3] > 0 && m[4] > 0 ? `${m[3] > m[4] ? '' : '!'}<span>Seri bağlantı <b>${si(m[3], 'Ω')}</b>, paralel bağlantı <b>${si(m[4], 'Ω')}</b>. ${m[3] > m[4] ? 'Seride direnç büyür, paralelde küçülür.' : 'Seri daha büyük çıkmalıydı. Bağlantıları kontrol et.'}</span>` : ''),
    end: END,
  },
  2: {
    ver: 3, eski: { v_E1: '6', v_E2: '12' }, guc: (v) => ['R1', 'R2', 'R3'].map((r) => [r, Math.max(v.E1, v.E2) ** 2 / v[r]]),
    title: 'Tek Dirençli Devrede Akım ve Gerilim Ölçümü', short: 'Ohm Kanunu’nu ölçerek doğrulama',
    amac: 'Önce gerilimi, sonra direnci değiştirip akımın nasıl değiştiğini ölçmek.',
    malzeme: ['Ayarlı DC güç kaynağı', 'Breadboard', '3 farklı direnç', 'Multimetre', 'Bağlantı kabloları'],
    inputs: [['E1', 'V', 'V', '5', 'Kaynak gerilimi (E), önce'], ['E2', 'V', 'V', '10', 'Kaynak gerilimi (E), sonra'], ['R1', 'R', 'kΩ', '1'], ['R2', 'R', 'kΩ', '2,2'], ['R3', 'R', 'kΩ', '4,7']],
    rows: (v) => {
      const e = (k) => si(v[k], 'V');
      return [
        ['R1 direnci', 'R', v.R1, 'R1', `<b>Kaynağı bağlamadan</b> önce direnci ölç. ${kademe(v.R1, 'R')}`, () => single('R1'), 'Renk kodundan'],
        [`${e('E1')}: gerilim`, 'V', v.E1, `V (${e('E1')})`, `Kaynağı <b>${e('E1')}</b> yap, enerjiyi ver. Probları R1’in <b>iki ucuna</b> değdir. ${kademe(v.E1, 'V')}`, () => tekT('R1', v.R1, e('E1'), 0), 'V = E'],
        [`${e('E2')}: gerilim`, 'V', v.E2, `V (${e('E2')})`, `Kaynağı <b>${e('E2')}</b> yap. Yine R1’in iki ucunu ölç. ${kademe(v.E2, 'V')}`, () => tekT('R1', v.R1, e('E2'), 0), 'V = E'],
        [`${e('E1')}: akım`, 'A', v.E1 / v.R1, `I (${e('E1')})`, `Enerjiyi kes, sarı kabloyu çıkar, multimetreyi yerine <b>seri</b> tak. Kaynağı <b>${e('E1')}</b> yap. ${kademe(v.E1 / v.R1, 'A')}`, () => tekT('R1', v.R1, e('E1'), 'I'), 'I = E / R1'],
        [`${e('E2')}: akım`, 'A', v.E2 / v.R1, `I (${e('E2')})`, `Kaynağı <b>${e('E2')}</b> yap, akımı yeniden oku. ${kademe(v.E2 / v.R1, 'A')}`, () => tekT('R1', v.R1, e('E2'), 'I'), 'I = E / R1'],
        ['R2 ile akım', 'A', v.E2 / v.R2, 'I (R2)', `Enerjiyi kes, R1’in yerine <b>R2</b> tak, enerjiyi ver. Kaynak ${e('E2')} kalsın. ${kademe(v.E2 / v.R2, 'A')}`, () => tekT('R2', v.R2, e('E2'), 'I'), 'I = E / R2'],
        ['R3 ile akım', 'A', v.E2 / v.R3, 'I (R3)', `Enerjiyi kes, R2’nin yerine <b>R3</b> tak, enerjiyi ver. Kaynak ${e('E2')} kalsın. ${kademe(v.E2 / v.R3, 'A')}`, () => tekT('R3', v.R3, e('E2'), 'I'), 'I = E / R3'],
      ];
    },
    extra: (m, v) => {
      const out = [], x = (a) => num(Math.round(a * 10) / 10);
      if ([1, 2, 3, 4].every((i) => m[i] > 0)) out.push(`<b>Gerilim değişince</b><span>Gerilim <b>${x(m[2] / m[1])}</b> katına, akım <b>${x(m[4] / m[3])}</b> katına çıktı. İkisi <b>aynı oranda</b> değişir.</span>`);
      if ([4, 5, 6].every((i) => m[i] > 0)) out.push(`<b>Direnç değişince</b>${[['R1', 4], ['R2', 5], ['R3', 6]].map(([r, i]) => `<span class="fy-s">${si(v[r], 'Ω')} → <b>${si(m[i], 'A')}</b></span>`).join('')}<span>Direnç büyüdükçe akım <b>azalır</b>.</span>`);
      return out.join('<br><br>');
    },
    end: END,
  },
  3: {
    ver: 3, eski: { v_E: '12' }, guc: (v) => R3.map((r) => [r, v.E ** 2 / v[r]]),
    title: 'Çok Dirençli Devrelerde Akım ve Gerilim Ölçümü', short: 'Kirchhoff yasalarını ölçerek doğrulama',
    amac: 'Seri, paralel ve karışık devrede akım ve gerilim ölçüp Kirchhoff yasalarını denemek.',
    malzeme: ['Ayarlı DC güç kaynağı', 'Breadboard', '3 farklı direnç', 'Multimetre', 'Bağlantı kabloları'],
    inputs: [['E', 'V', 'V', '10', 'Kaynak gerilimi (E)'], ['R1', 'R', 'kΩ', '1'], ['R2', 'R', 'kΩ', '2,2'], ['R3', 'R', 'kΩ', '4,7']],
    rows: (v) => {
      const i = v.E / (v.R1 + v.R2 + v.R3), Rp = (v.R2 * v.R3) / (v.R2 + v.R3), im = v.E / (v.R1 + Rp), it = v.E / v.R1 + v.E / v.R2 + v.E / v.R3;
      return [
        ['Seri: devre akımı', 'A', i, 'Seri I', `Üç direnci <b>seri</b> bağla. Sarı kablonun yerine multimetreyi tak, enerjiyi ver. ${kademe(i, 'A')}`, () => seriT(v, 'I'), 'I = E / (R1 + R2 + R3)'],
        ...R3.map((r, k) => [`Seri: ${r} gerilimi`, 'V', i * v[r], `Seri V${k + 1}`, `${k ? '' : 'Enerjiyi kes, multimetreyi çıkar, kabloyu <b>yerine tak</b>, enerjiyi ver. '}Probları ${r}’${['in', 'nin', 'ün'][k]} <b>iki ucuna</b> değdir. ${kademe(i * v[r], 'V')}`, () => seriT(v, k), `V${k + 1} = I × ${r}`]),
        ...R3.map((r, k) => [`Paralel: ${r} akımı`, 'A', v.E / v[r], `Paralel I${k + 1}`, `Enerjiyi kes${k ? '' : ', üç direnci <b>paralel</b> bağla'}. Multimetreyi ${r} <b>koluna</b> seri bağla, enerjiyi ver. ${kademe(v.E / v[r], 'A')}`, () => paraT(v, k), `I${k + 1} = E / ${r}`]),
        ['Paralel: ana akım', 'A', it, 'Paralel I', `Enerjiyi kes. Multimetreyi kaynaktan çıkan <b>ana kola</b> seri bağla, enerjiyi ver. ${kademe(it, 'A')}`, () => paraT(v, 'I'), 'I = I1 + I2 + I3'],
        ['Karışık: devre akımı', 'A', im, 'Karışık I', `Enerjiyi kes. R2 ile R3’ü paralel, R1’i onlara <b>seri</b> bağla. Multimetreyi ana kola tak, enerjiyi ver. ${kademe(im, 'A')}`, () => karT(v, 'I'), 'I = E / (R1 + (R2 × R3) / (R2 + R3))'],
        ['Karışık: R1 gerilimi', 'V', im * v.R1, 'Karışık V1', `Enerjiyi kes, multimetreyi çıkar, kabloyu <b>yerine tak</b>, enerjiyi ver. R1’in <b>iki ucunu</b> ölç. ${kademe(im * v.R1, 'V')}`, () => karT(v, 'r1'), 'V1 = I × R1'],
        ['Karışık: kol gerilimi', 'V', im * Rp, 'Karışık V2', `R2 ile R3’ün <b>iki ortak ucunu</b> ölç. ${kademe(im * Rp, 'V')}`, () => karT(v, 'kol'), 'V2 = E − V1'],
      ];
    },
    extra: (m, v) => {
      const out = [], all = (a) => a.every((x) => m[x] > 0);
      let bad = false;
      const de = (a, b) => { const ok = tut(a, b); if (!ok) bad = true; return yasa(ok); };
      if (all([1, 2, 3])) out.push(`<b>Seri: Gerilimler Yasası</b><span class="oh-f">V1 + V2 + V3 = <b>${si(m[1] + m[2] + m[3], 'V')}</b></span>Kaynak: ${si(v.E, 'V')}${de(m[1] + m[2] + m[3], v.E)}`);
      if (all([4, 5, 6])) out.push(`<b>Paralel: Akımlar Yasası</b><span class="oh-f">I1 + I2 + I3 = <b>${si(m[4] + m[5] + m[6], 'A')}</b></span>${m[7] > 0 ? `Ölçülen ana akım: ${si(m[7], 'A')}${de(m[4] + m[5] + m[6], m[7])}` : ''}`);
      if (all([9, 10])) out.push(`<b>Karışık: Gerilimler Yasası</b><span class="oh-f">V1 + V2 = <b>${si(m[9] + m[10], 'V')}</b></span>Kaynak: ${si(v.E, 'V')}${de(m[9] + m[10], v.E)}`);
      return (bad ? '!' : '') + out.join('<br>');
    },
    end: END,
  },
};

// Her birimin föyleri kendi içinde 1'den numaralanır
export const uygOf = (bid, n) => ({ 'tee9-1': UYG1, 'tee9-2': UYG2, 'tee9-3': UYG3, 'tee9-4': UYG4, 'tee9-5': UYG5, 'tee9-7': UYG7, 'tee9-8': UYG8, 'mk11-1': UYG10, 'mk11-2': UYG11, 'mk11-3': UYG12 }[bid] || UYG)[n];

// Kaydın adı
export const foyKey = (bid, n) => `uyg_${bid}_${n}${uygOf(bid, n)?.ver ? `_v${uygOf(bid, n).ver}` : ''}`;
// Kayıt; adımlar aynı kalıp yalnız başlangıç değeri değiştiyse (u.eski) önceki sürümün kaydı eski değerleriyle taşınır
export function foyKayit(bid, n) {
  const u = uygOf(bid, n), s = store.get(foyKey(bid, n), null);
  if (s || !u?.eski) return s;
  const o = store.get(`uyg_${bid}_${n}_v${u.ver - 1}`, null);
  return o && { ...u.eski, ...o };
}
// Direncin harcadığı güç: 1/4 W dirence göre uyarı
function gucNotu(list) {
  const [r, p] = list.reduce((a, b) => (b[1] > a[1] ? b : a)), w = `<b class="in">${r}</b> en çok <b class="in">${num(p, 2)} W</b> harcar.`;
  if (!(p > 0) || !isFinite(p)) return '';
  if (p <= 0.125) return '<p class="small muted">Bu değerlerde 1/4 W dirençler yeter.</p>';
  if (p <= 0.25) return `<div class="tip"><b>1/4 W direnç çok ısınır</b>${w} 1/2 W direnç kullan ya da gerilimi düşür.</div>`;
  return `<div class="warn"><b>1/4 W direnç yanar</b>${w} Gerilimi düşür ya da daha büyük değerli direnç kullan.</div>`;
}

/* ---------- Sayfa ---------- */
export const DEF_UNIT = { R: 'kΩ', V: 'V', A: 'mA', C: 'nF', L: 'mH', T: 'ms', M: 'mV', W: 'W', H: 'Hz', E: 'kWh', X: '', N: 'kez', J: 'imp/kWh', D: 'dk', U: 'm', S: 'm²', Z: 'mm', Y: 'lx', P: 'd/dk', B: 'dB(A)', O: '°C', Q: '°', I: '' };
export const SYM = { R: 'Ω', V: 'V', A: 'A', C: 'F', L: 'H', T: 's', M: 'V', W: 'W', H: 'Hz', E: 'kWh', X: '', N: 'kez', U: 'm', S: 'm²', Z: 'mm', Y: 'lx', P: 'd/dk', B: 'dB(A)', O: '°C', Q: '°', I: '' };
// Bu türler önek almadan yazılır. Sayı: en çok basamak
const PLAIN = { H: 4, E: 9, X: 2, N: 4, U: 5, S: 5, Z: 5, Y: 5, P: 5, B: 4, O: 4, Q: 4, I: 5 };
export const fmt = (x, kind) => (kind === 'P' || kind === 'Y' ? `${Math.round(x)} ${SYM[kind]}` : PLAIN[kind] ? `${num(+x.toFixed(3), PLAIN[kind])}${kind === 'Q' ? '' : ' '}${SYM[kind]}`.trim() : si(x, SYM[kind]));
const unitSel = (id, kind, val, du = DEF_UNIT[kind]) => (UNITS[kind].length < 2 ? (du ? `<b class="fy-u">${du}</b>` : '') : `<select id="${id}" aria-label="Birim">${UNITS[kind].map(([n, m]) => `<option value="${m}"${(val ? String(m) === val : n === du) ? ' selected' : ''}>${n}</option>`).join('')}</select>`);

export function mountFoy(el, bid, n) {
  const hand = bid === 'tee9-2' || bid === 'tee9-3'; // Ekranı olmayan aletler
  const b = birimById(bid), u = uygOf(bid, n), key = foyKey(b.id, n), saved = foyKayit(b.id, n) || {};
  const unit = (k) => Number(saved[k]);
  const vals = () => Object.fromEntries(u.inputs.map(([id, kind, , val, , du = DEF_UNIT[kind]]) => [id, parseNum(saved['v_' + id] ?? val) * (unit('vu_' + id) || UNITS[kind].find(([x]) => x === du)[1])]));
  const readNum = (i, kind, du = DEF_UNIT[kind]) => parseNum(saved['m_' + i]) * (unit('mu_' + i) || UNITS[kind].find(([x]) => x === du)[1]);
  const rowsOf = () => u.rows(vals(), (i, kind = 'V', du) => Math.abs(readNum(i, kind, du)));
  const ready = () => Object.values(vals()).every((x) => x > 0);
  const total = rowsOf().length;
  const read = (i, kind, o) => (kind === 'G' || kind === 'K' ? parseNum(saved['m_' + i]) : o?.neg ? Math.abs(readNum(i, kind)) : readNum(i, kind, o?.du));
  const measured = () => rowsOf().map(([, kind, , , , , , o], i) => read(i, kind, o));
  const set = (x) => { saved[x.id] = x.value; store.set(key, saved); };
  const firstEmpty = () => { const i = measured().findIndex((x) => !(x > 0)); return i < 0 ? 0 : i; };
  const judge = (m, calc, o = {}) => {
    if (o.range) { const ok = m >= o.range[0] && m <= o.range[1]; return { cls: ok ? 'ok' : 'far', t: ok ? '✓' : '✗', msg: ok ? 'Beklenen aralıkta' : `Aralığın dışında. ${o.far || ''}` }; }
    const [t1, t2] = o.tol || [5, 10];
    const p = ((m - calc) / calc) * 100, a = Math.abs(p);
    return { cls: a <= t1 ? 'ok' : a <= t2 ? 'mid' : 'far', t: `%${num(Math.round(a * 10) / 10)}`, msg: a <= t1 ? 'Uyumlu' : a <= t2 ? 'Kabul edilebilir' : o.bad || 'Fark büyük. Bağlantıyı, kademeyi ve birimi kontrol et.' };
  };
  const val = (x, kind, o) => `<span${kind === 'E' ? '' : ' class="nw"'}>${o?.neg ? '−' : ''}${fmt(x, kind)}</span>`;
  const span = (o, kind) => (o.neg ? `<span class="nw">−${num(o.range[0])} ile</span> <span class="nw">−${num(o.range[1])} ${SYM[kind]}</span>` : `<span class="nw">${num(o.range[0], o.dig)}–${num(o.range[1], o.dig)}</span>${kind === 'Q' ? '' : ' '}${SYM[kind]}`);
  let step = 0;

  el.innerHTML = `
    <a class="back" href="#/birim/${b.id}">← ${b.no}. Öğrenme Birimi</a>
    <article class="card fade-in">
      <div class="eyebrow">${b.no}. Öğrenme Birimi · Uygulama ${n}</div>
      <h1>${u.title}</h1>
      <div class="seg bb-tabs" role="tablist" aria-label="Sayfa bölümleri"><button role="tab" data-t="hazir">Hazırlık</button><button role="tab" data-t="olc">${u.tab || 'Ölç'}</button><button role="tab" data-t="sonuc">Sonuç</button></div>
      <section data-p="hazir">
        <p><b>Amaç:</b> ${u.amac}</p>
        <div class="chips fy-mat" aria-label="Malzemeler">${u.malzeme.map((x) => `<span>${x}</span>`).join('')}</div>
        ${u.note ? `<div class="note">${u.note}</div>` : `<div class="warn"><b>Güvenlik</b>${u.warn || 'Devreyi kurarken ve değiştirirken <b class="in">enerjiyi kes</b>. Enerjiyi öğretmenin kontrol ettikten sonra ver.'}</div>`}
        ${u.resim ? `<h2>Ölçülü resim</h2><p>Bütün ölçüler <b>milimetredir</b> (mm).</p>${u.resim.map(([a, f, c]) => `<h3>${a}</h3><div class="figure mt-fig">${f()}</div>${c ? `<p>${c}</p>` : ''}`).join('')}` : ''}
        ${u.inputs.length ? `<h2>${u.inH || 'Kullandığın değerler'}</h2>${u.inP ? `<p>${u.inP}</p>` : ''}` : ''}
        <div id="uIn">${u.inputs.map(([id, kind, , val, lb, du]) => `<label class="field"><span class="lbl">${lb || (id === 'E' ? 'Kaynak gerilimi' : id === 'R' ? 'Direnç (renk kodundan)' : `${id} (renk kodundan)`)}</span>
          <span class="ui"><input id="v_${id}" type="text" inputmode="decimal" autocomplete="off" value="${esc(saved['v_' + id] ?? val)}">${unitSel('vu_' + id, kind, saved['vu_' + id], du)}</span></label>`).join('')}</div>
        ${u.guc ? '<div id="uGuc" aria-live="polite" style="margin-bottom:12px"></div>' : ''}
        <button class="btn block" data-a="start">${u.start || 'Ölçmeye başla'}</button>
        <a class="btn ghost block fy-yaz" href="#/yazdir/${b.id}/${n}">Föyü yazdır</a>
      </section>
      <section data-p="olc"></section>
      <section data-p="sonuc"></section>
    </article>`;
  const P = (k) => $(`[data-p=${k}]`, el);

  function drawStep(focus) {
    if (!ready()) { P('olc').innerHTML = `<div class="warn"><b>Değer eksik</b>Önce Hazırlık bölümünde kullandığın değerleri yaz.</div>`; return; }
    const [name, kind, calc, , how, fig, formula, opt] = rowsOf()[step], i = step;
    P('olc').innerHTML = `<div class="q-meta"><span><b>${name}</b></span><span>${u.draw ? 'Çizim' : 'Adım'} ${i + 1} / ${total}</span></div><div class="progress"><i style="width:${((i + 1) / total) * 100}%"></i></div>
      ${u.hv && kind !== 'K' ? `<div class="warn fy-hv"><span>${u.hv}</span></div>` : ''}<div class="figure mt-fig">${fig()}</div><p class="fy-how">${how}</p>${opt?.kod ? codeBox(opt.kod) : ''}
      ${kind === 'G' ? `<div class="fy-opt" role="group" aria-label="Gözlemin">${formula.map((t, k) => `<button class="btn ghost" data-g="${k + 1}">${t}</button>`).join('')}</div>`
    : kind === 'K' ? `<div class="fy-chk">${formula.map((t, k) => `<label><input type="checkbox" data-c="${k}"><span>${t}</span></label>`).join('')}</div>` : `<label class="lbl" for="m_${i}">${opt?.lbl || 'Ölçtüğün değer'}</label>
      <span class="ui"><input id="m_${i}" type="text" inputmode="decimal" autocomplete="off" placeholder="${opt?.ph ?? (hand ? 'Sayıyı yaz' : 'Ekranda ne yazıyor?')}" value="${esc(saved['m_' + i] ?? '')}">${unitSel('mu_' + i, kind, saved['mu_' + i], opt?.du)}</span>`}
      <div class="fy-d" aria-live="polite"></div>
      <div class="btn-row"><button class="btn ghost" data-a="prev">${i ? 'Geri' : 'Hazırlık'}</button><button class="btn" data-a="next">${i < total - 1 ? 'Sonraki adım' : 'Sonucu gör'}</button></div>`;
    // Hesaplanan değer ancak ölçüm yazılınca görünür
    const diff = () => {
      const m = read(i, kind, opt), box = $('.fy-d', P('olc'));
      if (kind === 'K') {
        const c = saved['k_' + i] || '', left = formula.filter((_, k) => c[k] !== '1').length;
        box.innerHTML = left ? `<p class="small muted">${left} madde kaldı.</p>` : `<div class="diff ok">${u.draw ? 'Çizimin' : 'Bu adım'} tamam.</div>`;
        return;
      }
      if (kind === 'G') {
        $$('[data-g]', P('olc')).forEach((b) => { b.classList.toggle('ghost', +b.dataset.g !== m); b.setAttribute('aria-pressed', +b.dataset.g === m); });
        box.innerHTML = !(m > 0) ? '<p class="small muted">Birini seç.</p>' : m === calc ? '<div class="diff ok">Beklenen sonuç.</div>' : `<div class="diff far">${opt.bad}</div>`;
        return;
      }
      if (!(m > 0)) { box.innerHTML = '<p class="small muted">' + (opt?.free ? (hand ? 'Ölçtüğün değeri yaz.' : 'Aletin ekranındaki değeri yaz.') : 'Yazınca beklenen değerle karşılaştırılır.') + '</p>'; return; }
      if (opt?.free) { box.innerHTML = `<div class="diff ok">Yazıldı. ${hand ? 'Sonuç bölümünde' : 'Sonraki adımlarda'} kullanılacak.</div>`; return; }
      if (!opt?.range && !(calc > 0)) { box.innerHTML = '<p class="small muted">Karşılaştırmak için önceki ölçümleri de yaz.</p>'; return; }
      const j = judge(m, calc, opt);
      box.innerHTML = opt?.range ? `<p>Beklenen: <b>${span(opt, kind)}</b></p><div class="diff ${j.cls}">${j.msg}</div>` : `<p>${opt?.exp || 'Hesaplanan'}: <b>${val(calc, kind, opt)}</b> <small class="muted">${formula}</small></p><div class="diff ${j.cls}">Fark ${j.t} · ${j.msg}</div>`;
    };
    $$('.ui input, .ui select', P('olc')).forEach((x) => x.addEventListener('input', () => { set(x); diff(); }));
    $$('[data-g]', P('olc')).forEach((x) => x.addEventListener('click', () => { saved['m_' + i] = x.dataset.g; store.set(key, saved); diff(); }));
    $$('[data-c]', P('olc')).forEach((x) => {
      x.checked = (saved['k_' + i] || '')[x.dataset.c] === '1';
      x.addEventListener('change', () => {
        const c = $$('[data-c]', P('olc')).map((y) => (y.checked ? '1' : '0')).join('');
        saved['k_' + i] = c; saved['m_' + i] = c.includes('0') ? '' : '1'; store.set(key, saved); diff();
      });
    });
    $('[data-a=prev]', P('olc')).addEventListener('click', () => { if (step) { step--; drawStep(true); } else show('hazir', true); });
    $('[data-a=next]', P('olc')).addEventListener('click', () => { if (step < total - 1) { step++; drawStep(true); } else show('sonuc', true); });
    diff();
    if (focus) $('.q-meta', P('olc')).scrollIntoView({ block: 'center' });
  }

  function drawResult() {
    const rows = ready() ? rowsOf() : [], m = ready() ? measured() : [], cnt = m.filter((x) => x > 0).length;
    if (!cnt) { P('sonuc').innerHTML = '<div class="tip"><b>Henüz sonuç yok</b>Önceki bölümde adımları yapınca tablo burada oluşur.</div>'; return; }
    const ex = u.extra?.(m, vals());
    P('sonuc').innerHTML = `<p>${cnt === total ? 'Bütün adımlar tamam.' : `${total} adımdan <b>${cnt}</b> tanesi yapıldı.`}</p>
      <table class="tbl fy-t"><tr><th></th>${rows.every((r) => r[1] === 'K') ? '<th colspan="2">Liste</th><th></th>' : '<th>Beklenen</th><th>Sonuç</th><th>Fark</th>'}</tr>${rows.map(([, kind, calc, s, , , formula, opt], i) => {
        if (!(m[i] > 0)) return `<tr><td>${s}</td><td colspan="3"><button class="fy-go" data-i="${i}">${u.draw ? 'Çiz' : 'Yap'}</button></td></tr>`;
        if (kind === 'K') return `<tr><td>${s}</td><td colspan="2">${formula.length} madde</td><td class="diff ok">✓</td></tr>`;
        if (kind === 'G') return `<tr><td>${s}</td><td>${formula[calc - 1]}</td><td>${formula[m[i] - 1]}</td><td class="diff ${m[i] === calc ? 'ok' : 'far'}">${m[i] === calc ? '✓' : '✗'}</td></tr>`;
        if (opt?.free || (!opt?.range && !(calc > 0))) return `<tr><td>${s}</td><td>–</td><td>${val(m[i], kind, opt)}</td><td class="diff ${opt?.free ? 'ok' : ''}">${opt?.free ? '✓' : '–'}</td></tr>`;
        const j = judge(m[i], calc, opt);
        return `<tr><td>${s}</td><td>${opt?.range ? span(opt, kind) : val(calc, kind, opt)}</td><td>${val(m[i], kind, opt)}</td><td class="diff ${j.cls}">${j.t}</td></tr>`;
      }).join('')}</table>
      ${ex ? `<div class="${ex[0] === '!' ? 'warn' : 'note'} fy-ex">${ex.replace(/^!/, '')}</div>` : ''}
      ${u.why === '' ? '' : `<div class="tip fy-ex"><b>Fark neden olur?</b><span>${u.why || 'Direncin toleransından, kaynaktan ve multimetreden. %5’e kadar fark normaldir.'}</span></div>`}
      ${u.learn ? `<div class="note fy-ex"><b>Sonuç ne diyor?</b><span>${u.learn}</span></div>` : ''}
      ${u.after ? `<div class="tip fy-ex"><b>Bir de dene</b><span>${u.after}</span></div>` : ''}
      ${u.end ? `<div class="tip fy-ex"><b>İş bitince</b><span>${u.end}</span></div>` : ''}
      <div class="btn-row"><button class="btn ghost" data-a="reset">Hepsini sil</button><a class="btn" href="#/birim/${b.id}">Birime dön</a></div>`;
    $$('[data-i]', P('sonuc')).forEach((x) => x.addEventListener('click', () => { step = +x.dataset.i; show('olc', true); }));
    $('[data-a=reset]', P('sonuc')).addEventListener('click', () => {
      if (!confirm('Bu föyde yaptıkların silinsin mi?')) return;
      Object.keys(saved).forEach((k) => { if (/^[mk]/.test(k)) delete saved[k]; });
      store.set(key, saved); step = 0; show('hazir', true);
    });
  }

  function show(t, top) {
    $$('.bb-tabs [data-t]', el).forEach((x) => { x.classList.toggle('on', x.dataset.t === t); x.setAttribute('aria-selected', x.dataset.t === t); });
    $$('section[data-p]', el).forEach((p) => { p.hidden = p.dataset.p !== t; });
    if (t === 'olc') drawStep();
    if (t === 'sonuc') drawResult();
    if (top) window.scrollTo({ top: 0 });
  }
  $$('.bb-tabs [data-t]', el).forEach((x) => x.addEventListener('click', () => show(x.dataset.t)));
  $$('#uIn input, #uIn select', el).forEach((x) => x.addEventListener('input', () => { set(x); guc(); }));
  const guc = () => { if (u.guc) $('#uGuc', el).innerHTML = ready() ? gucNotu(u.guc(vals())) : ''; };
  guc();
  $('[data-a=start]', el).addEventListener('click', () => { step = ready() ? firstEmpty() : 0; show('olc', true); });
  step = ready() ? firstEmpty() : 0;
  show('hazir');
}
