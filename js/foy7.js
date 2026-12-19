// 7. öğrenme birimi uygulama föyleri. Satır biçimi foy.js'te açıklanır
import { si } from './util.js';
import { svg, label } from './topics-b6.js';
import { dmm, lead, dot, RED } from './topics-measure.js';
import { figLamp, D, BAT, Rs } from './topics-diode.js';
import { Q, part } from './topics-bjt.js';
import { figDrive } from './topics-relay.js';
import { coil, trafo } from './topics-rect.js';

const BLK = 'currentColor';
const nd = (x, y) => `<circle cx="${x}" cy="${y}" r="3.500" fill="currentColor" stroke="none"/>`;
const L = (x, y, t, a = 'start', s = 13) => label(x, y, t, s, a);

/* ---------- U1: çizilecek şemalar ---------- */
const resV = (x, y) => `<path d="M${x} ${y}l6 3.500l-12 7l12 7l-12 7l12 7l-12 7l6 3.500"/>`;
const ledV = (x, y, s = 1) => `<path d="M${x - 10} ${y - 8}H${x + 10}L${x} ${y + 8}Z" fill="var(--card-2)"/><path d="M${x - 11} ${y + 9}H${x + 11}" stroke-width="3"/><path d="M${x + 14 * s} ${y - 3}l${9 * s} -7m0 0h${-6 * s}m${6 * s} 0v6M${x + 16 * s} ${y + 7}l${9 * s} -7m0 0h${-6 * s}m${6 * s} 0v6" stroke-width="1.700"/>`;
const cpH = (x, y, s) => `<path d="M${x - 5 * s} ${y - 12}v24" stroke-width="3.500"/><path d="M${x + 9 * s} ${y - 12}q${-8 * s} 12 0 24" stroke-width="3.500"/>${L(x - 14 * s, y - 6, '+', 'middle', 15)}`;
const cpV = (x, y, pol) => `<path d="M${x - 12} ${y - 5}h24" stroke-width="3.500"/><path d="${pol ? `M${x - 12} ${y + 9}q12 -8 24 0` : `M${x - 12} ${y + 5}h24`}" stroke-width="3.500"/>${pol ? L(x - 16, y - 10, '+', 'middle', 15) : ''}`;
const SCH = {
  ldr: () => svg('0 0 320 236', `<path d="M36 110V30H214V36M36 126V216H214V190M20 110H52"/><path d="M28 126H44" stroke-width="4.500"/>${L(14, 104, '+', 'middle', 16)}${L(52, 132, '9 V')}
    <path d="M112 30V66M112 108V158M112 200V216M112 150H160M214 78V84M214 101V110"/>${resV(112, 66)}${resV(112, 158)}<circle cx="112" cy="179" r="25"/><path d="M70 152l15 11m0 0l-2 -8m2 8l-8 0M64 166l15 11m0 0l-2 -8m2 8l-8 0" stroke-width="1.700"/>
    ${resV(214, 36)}${ledV(214, 92)}${Q(200, 150, false, false)}${[[112, 30], [112, 150], [112, 216]].map((p) => nd(...p)).join('')}
    ${L(126, 84, 'R1')}${L(126, 100, '10 kΩ')}${L(144, 198, 'LDR')}${L(228, 54, 'R2')}${L(228, 70, '470 Ω')}${L(246, 98, 'D1')}${L(234, 155, 'T1 BC237')}`, ' role="img" aria-label="LDR ve transistörle karanlıkta yanan LED devresi"'),
  flip: () => svg('0 0 340 250', `<path d="M20 26H280V32M20 234H280V226M60 26V32M60 234V226"/><circle cx="16" cy="26" r="4"/><circle cx="16" cy="234" r="4"/>${L(6, 16, '+9 V')}${L(6, 222, '0 V')}
    <path d="M60 74V82M60 99V146M280 74V82M280 99V146M125 26V36M125 78V186H114M215 26V36M215 78V186H226M60 130H87M101 130H215M280 112H253M239 112H125"/>
    ${resV(60, 32)}${resV(280, 32)}${resV(125, 36)}${resV(215, 36)}${ledV(60, 90, -1)}${ledV(280, 90)}${cpH(92, 130, 1)}${cpH(248, 112, -1)}
    <g transform="translate(148 0) scale(-1 1)">${Q(74, 186, false, false)}</g>${Q(266, 186, false, false)}
    ${[[60, 26], [125, 26], [215, 26], [60, 130], [215, 130], [280, 112], [125, 112], [60, 234]].map((p) => nd(...p)).join('')}
    ${L(70, 50, 'R1')}${L(70, 65, '470 Ω')}${L(135, 50, 'R2')}${L(135, 65, '47 kΩ')}${L(225, 50, 'R3')}${L(225, 65, '47 kΩ')}${L(292, 50, 'R4')}${L(292, 65, '470 Ω')}${L(76, 96, 'D1')}${L(264, 84, 'D2', 'end')}${L(92, 156, 'C1 10 µF', 'middle', 12)}${L(246, 140, 'C2 10 µF', 'middle', 12)}${L(28, 190, 'T1')}${L(300, 190, 'T2')}`, ' role="img" aria-label="İki transistörlü flip flop devresi, iki LED sırayla yanar"'),
  guc: () => svg('0 0 340 226', `${trafo(50, 176)}${coil(60, 50, 176, 0)}<path d="M60 50H117V78M60 176H117V148M144 98H160V50H215M144 128H160V192H326M275 50H326M245 70V192M190 50V112M190 126V192M300 50V112M300 122V192"/>
    <rect x="90" y="78" width="54" height="70" rx="3" fill="var(--card-2)"/><path d="M105 103L125 113L105 123Z"/><path d="M126 102V124" stroke-width="3.500"/>${L(117, 94, '~', 'middle', 14)}${L(117, 144, '~', 'middle', 14)}${L(136, 102, '+', 'middle', 14)}${L(136, 136, '−', 'middle', 14)}${L(88, 70, 'BR1', 'middle')}
    <rect x="215" y="32" width="60" height="38" rx="3" fill="var(--card-2)"/>${L(245, 56, '7805', 'middle', 15)}${cpV(190, 117, true)}${cpV(300, 117)}${L(205, 110, 'C1')}${L(190, 212, '1000 µF', 'middle')}${L(316, 110, 'C2')}${L(300, 212, '100 nF', 'middle')}${L(245, 24, 'U1', 'middle')}${L(40, 34, 'TR1', 'middle')}
    ${[[190, 50], [300, 50], [190, 192], [245, 192], [300, 192]].map((p) => nd(...p)).join('')}<circle cx="330" cy="50" r="4"/><circle cx="330" cy="192" r="4"/>${L(336, 34, '+5 V', 'end')}`, ' role="img" aria-label="Trafo, köprü diyot, filtre kondansatörü ve 7805 ile 5 voltluk güç kaynağı"'),
};
const RULE = ['Hatlar yatay ve dikey, köşeler 90°', 'Bağlı birleşmelere nokta koydum', 'Her elemanın adı ve değeri yazılı', 'Aynı tür semboller aynı boyda'];

/* ---------- U2, U3: LCR metre ---------- */
const lcrBox = (x, y) => dmm(x, y, '').replace('Multimetre', 'LCR metre');
const el2 = (k, x, y, n) => (k === 'C' ? `<path d="M${x - 24} ${y}H${x - 6}M${x + 6} ${y}H${x + 24}"/><path d="M${x - 6} ${y - 15}v30M${x + 6} ${y - 15}v30" stroke-width="3.500"/>` : `<path d="M${x - 24} ${y}${'a6 6 0 0 1 12 0'.repeat(4)}"/>`) + label(x, y - 20, n, 15);
function figLcr(k, how, n = `${k}1`) {
  const bag = { tek: 'tek başına', seri: 'iki tane seri', par: 'iki tane paralel' }[how], t = ` role="img" aria-label="${k === 'C' ? 'Kondansatör' : 'Bobin'}, ${bag}; uçlarına LCR metre bağlı"`;
  const par = how === 'par', y = 46, b = par ? 110 : y, c = b + 72;
  const w = how === 'seri' ? `<path d="M50 ${y}H86M134 ${y}H186M234 ${y}H270"/>${el2(k, 110, y, `${k}1`)}${el2(k, 210, y, `${k}2`)}`
    : par ? `<path d="M50 ${y}H136M184 ${y}H270M80 ${y}V110H136M184 110H240V${y}"/>${el2(k, 160, y, `${k}1`)}${el2(k, 160, 110, `${k}2`)}${nd(80, y)}${nd(240, y)}`
      : `<path d="M50 ${y}H136M184 ${y}H270"/>${el2(k, 160, y, n)}`;
  return svg(`14 4 292 ${c + 34}`, `${w}${lead(`M50 ${y}V${c}H117`, RED)}${lead(`M270 ${y}V${c}H203`, BLK)}${dot(50, y, RED)}${dot(270, y)}${label(34, y + 5, 'A', 15)}${label(286, y + 5, 'B', 15)}${lcrBox(160, c)}`, t);
}
// Seri ve paralel sonuç, ölçülen tek değerlerden yeniden hesaplanır
const same = (u, sum, inv) => (m) => {
  if (!(m[0] > 0 && m[1] > 0 && (m[2] > 0 || m[3] > 0))) return '';
  const s = m[0] + m[1], p = (m[0] * m[1]) / s, line = (n, e, o) => (o > 0 ? `<span class="fy-s">${n}: <b>${si(e, u)}</b> olmalı, ölçtüğün ${si(o, u)}</span>` : '');
  return `<b>Kendi ölçtüğün değerlerle</b>${line('Seri', sum ? s : p, m[2])}${line('Paralel', sum ? p : s, m[3])}`;
};

/* ---------- U4: diyotlar ---------- */
const figD = (kind, t, fill) => svg('0 0 320 196', `${BAT}<path d="M36 60H95M155 60H180V97M180 123V160H36M180 60H262V79M262 141V160H180"/>${Rs}${D(180, 110, kind === 'z' ? -90 : 90, kind, '')}${fill ? `<circle cx="180" cy="109" r="5" fill="${fill}" stroke="none"/>` : ''}${label(156, 116, t, 14, 'end')}${nd(180, 60)}${nd(180, 160)}${lead('M262 60V79', RED)}${lead('M262 160V141', BLK)}${dmm(262, 110, '')}`, ` role="img" aria-label="12 volt, 1 kilohm direnç ve ${kind === 'z' ? `ters bağlı ${t} zener` : `${t} LED`}; multimetre uçlarında"`);
const ZEN = [['3V3', '3,3 V', [3.0, 3.6]], ['5V1', '5,1 V', [4.8, 5.4]], ['9V1', '9,1 V', [8.6, 9.6]]];
const LEDS = [['Kırmızı', '#ff4436', [1.6, 2.2]], ['Sarı', '#ffc928', [1.8, 2.4]], ['Mavi', '#3d8bff', [2.7, 3.5]]];

/* ---------- U5: transistör ve röle ---------- */
// r kırmızı, s siyah probun değdiği bacak (1-3)
function figT(r, s) {
  const X = [126, 160, 194], l = Math.min(r, s), c = (k) => (k === r ? RED : BLK), a = X[l - 1], b = X[Math.max(r, s) - 1];
  return svg('40 0 240 226', `${part(160, 34, 'BC237', ['1', '2', '3'])}${lead(`M${a} 118V134H92V184H117`, c(l))}${lead(`M${b} 118V134H228V184H203`, c(Math.max(r, s)))}${dot(a, 118, c(l))}${dot(b, 118, c(Math.max(r, s)))}${dmm(160, 184, '')}`, ` role="img" aria-label="BC237 yazılı yüzü öne; kırmızı prob ${r}, siyah prob ${s} numaralı bacakta"`);
}
const bare = () => svg('40 0 240 128', part(160, 34, 'BC237', ['1', '2', '3']), ' role="img" aria-label="BC237 transistör, yazılı yüzü öne"');
const JUN = { range: [0.5, 0.8], far: 'Probların yerini ve diyot kademesini kontrol et. Değer yoksa transistör bozuk olabilir.' };

export const UYG7 = {
  1: {
    title: 'Elektronik Devre Şeması Çizimi', short: 'Üç şemayı kâğıda kurallarına uygun çizme',
    amac: 'Üç devrenin şemasını A4 kâğıdına, kurallarına uygun çizmek.',
    malzeme: ['A4 kâğıdı', 'Kurşun kalem', 'Silgi', 'Cetvel ya da sembol şablonu'],
    note: '<b>Nasıl yapılır?</b>Şemayı cetvelle kâğıda çiz. Sonra listedeki maddeleri tek tek kontrol edip işaretle.',
    start: 'Çizmeye başla', tab: 'Çiz', inputs: [], why: '',
    rows: () => [
      ['LDR\'li devre', 'K', 1, 'LDR\'li devre', 'Karanlıkta LED\'i yakan devre. Kâğıdına çiz, sonra kontrol et.', SCH.ldr, [...RULE, 'Transistörün oku dışarı bakıyor']],
      ['Flip flop', 'K', 1, 'Flip flop', 'İki LED\'i sırayla yakan devre. Önce iki transistörü, sonra öbür elemanları yerleştir.', SCH.flip, [...RULE, 'Bağlı olmayan kesişmelerde nokta yok', 'Kondansatörlerin + ucu doğru tarafta']],
      ['Güç kaynağı', 'K', 1, 'Güç kaynağı', '230 V\'tan 5 V elde eden devre. Soldan sağa çiz: trafo, köprü, filtre, regülatör.', SCH.guc, [...RULE, 'C1\'in + ucu üst hatta', '7805\'in orta bacağı alt hatta']],
    ],
    extra: () => '',
  },
  2: {
    title: 'Kondansatörlerde Eşdeğer Kapasite Ölçümü', short: 'Seri ve paralel bağlamayı LCR metreyle ölçme',
    amac: 'İki kondansatörü seri ve paralel bağlayıp eşdeğer kapasiteyi ölçmek.',
    malzeme: ['Breadboard', '2 kondansatör (100 nF)', 'LCR metre', 'Bağlantı kabloları'],
    warn: 'Bu uygulamada <b class="in">kaynak bağlanmaz</b>. Daha önce kullanılmış kondansatörü ölçmeden boşalt.',
    inputs: [['C1', 'C', 'nF', '100', 'C1 (üstünde yazan)'], ['C2', 'C', 'nF', '100', 'C2 (üstünde yazan)']],
    rows: (v) => [
      ['C1 tek başına', 'C', v.C1, 'C1', 'LCR metreyi <b>C</b> (kapasite) ölçümüne al. C1\'in iki ucuna bağla.', () => figLcr('C', 'tek', 'C1'), 'Üstünde yazan', { tol: [20, 30] }],
      ['C2 tek başına', 'C', v.C2, 'C2', 'Aynı ayarla C2\'yi ölç.', () => figLcr('C', 'tek', 'C2'), 'Üstünde yazan', { tol: [20, 30] }],
      ['Seri bağlantı', 'C', (v.C1 * v.C2) / (v.C1 + v.C2), 'Seri', 'İkisini <b>uç uca</b> bağla. A ile B arasını ölç.', () => figLcr('C', 'seri'), '(C1 × C2) / (C1 + C2)', { tol: [20, 30] }],
      ['Paralel bağlantı', 'C', v.C1 + v.C2, 'Paralel', 'İkisini <b>aynı iki noktaya</b> bağla. A ile B arasını ölç.', () => figLcr('C', 'par'), 'C1 + C2', { tol: [20, 30] }],
    ],
    extra: same('F', false),
    why: 'Kondansatörün üstünde yazan değer kesin değildir. <b>%20\'ye kadar</b> fark normaldir.',
    learn: 'Sonuçlara bak: seride kapasite <b>azalır</b>, paralelde <b>artar</b>. Dirençlerin tersidir.',
  },
  3: {
    title: 'Bobinlerde Eşdeğer Endüktans Ölçümü', short: 'Seri ve paralel bağlamayı LCR metreyle ölçme',
    amac: 'İki bobini seri ve paralel bağlayıp eşdeğer endüktansı ölçmek.',
    malzeme: ['Breadboard', '2 bobin (10 mH)', 'LCR metre', 'Bağlantı kabloları'],
    warn: 'Bu uygulamada <b class="in">kaynak bağlanmaz</b>. Bobinler enerjisiz ölçülür.',
    inputs: [['L1', 'L', 'mH', '10', 'L1 (üstünde yazan)'], ['L2', 'L', 'mH', '10', 'L2 (üstünde yazan)']],
    rows: (v) => [
      ['L1 tek başına', 'L', v.L1, 'L1', 'LCR metreyi <b>L</b> (endüktans) ölçümüne al. L1\'in iki ucuna bağla.', () => figLcr('L', 'tek', 'L1'), 'Üstünde yazan', { tol: [10, 20] }],
      ['L2 tek başına', 'L', v.L2, 'L2', 'Aynı ayarla L2\'yi ölç.', () => figLcr('L', 'tek', 'L2'), 'Üstünde yazan', { tol: [10, 20] }],
      ['Seri bağlantı', 'L', v.L1 + v.L2, 'Seri', 'İkisini <b>uç uca</b> bağla. Bobinleri birbirinden uzak tut. A ile B arasını ölç.', () => figLcr('L', 'seri'), 'L1 + L2', { tol: [10, 20] }],
      ['Paralel bağlantı', 'L', (v.L1 * v.L2) / (v.L1 + v.L2), 'Paralel', 'İkisini <b>aynı iki noktaya</b> bağla. A ile B arasını ölç.', () => figLcr('L', 'par'), '(L1 × L2) / (L1 + L2)', { tol: [10, 20] }],
    ],
    extra: same('H', true),
    why: 'Bobinin toleransından ve ölçü aletinin test frekansından. <b>%10\'a kadar</b> fark normaldir. Birbirine yakın bobinler de sonucu değiştirir.',
    learn: 'Sonuçlara bak: seride endüktans <b>artar</b>, paralelde <b>azalır</b>. Dirençler gibidir.',
  },
  4: {
    title: 'Diyotlu Devreler', short: 'Kristal diyot, zener ve LED\'in devrede denenmesi',
    amac: 'Diyodun akımı tek yönde geçirdiğini görmek, zener ve LED gerilimlerini ölçmek.',
    malzeme: ['Breadboard', '12 V DC güç kaynağı', '1N4001', '12 V lamba', '1 kΩ direnç', 'Zener: 3,3 V, 5,1 V, 9,1 V', 'LED: kırmızı, sarı, mavi', 'Multimetre'],
    inputs: [],
    rows: () => [
      ['Doğru polarma', 'G', 1, 'Doğru polarma', 'Diyodun anodunu artı tarafa bağla, enerjiyi ver. Lambaya ne oldu?', () => figLamp(true, true), ['Yandı', 'Yanmadı'], { bad: 'Yanması gerekirdi. Diyodun yönünü, lambayı ve kaynağı kontrol et.' }],
      ['Ters polarma', 'G', 2, 'Ters polarma', 'Enerjiyi kes, diyodu <b>ters çevir</b>, enerjiyi ver. Lambaya ne oldu?', () => figLamp(false, true), ['Yandı', 'Yanmadı'], { bad: 'Yanmaması gerekirdi. Diyot ters değil ya da kısa devre.' }],
      ...ZEN.map(([t, n, range], i) => [`Zener ${n}`, 'V', range[0], t, `Enerjiyi kes, ${i ? `${n} zeneri tak` : `devreyi ${n} zenerle kur`}. Zener <b>ters</b> bağlanır. Uçlarını ölç. Kademe: <b>DCV</b>.`, () => figD('z', t), '', { range, far: 'Zenerin yönünü ve modelini kontrol et. 0,7 V okuyorsan zener düz bağlanmıştır.' }]),
      ...LEDS.map(([n, c, range], i) => [`${n} LED`, 'V', range[0], `${n} LED`, `Enerjiyi kes, ${i ? `yerine ${n.toLocaleLowerCase('tr')} LED tak` : 'zeneri çıkar, kırmızı LED tak'}. Uzun bacak artı tarafa gelir. LED yanarken uçlarını ölç.`, () => figD('d', n, c), '', { range, far: 'LED yanıyor mu? Yanmıyorsa ters bağlıdır.' }]),
    ],
    extra: (m) => (m[5] > 0 && m[7] > 0 ? `<span>Kırmızı LED <b>${si(m[5], 'V')}</b>, mavi LED <b>${si(m[7], 'V')}</b>. ${m[7] > m[5] ? 'Renge göre LED\'in gerilimi değişir.' : 'Mavi daha yüksek çıkmalıydı. Yeniden ölç.'}</span>` : ''),
    why: 'Zener ve LED\'in gerilimi modele ve akıma göre biraz değişir. Bu yüzden tek değer değil, <b>aralık</b> verilir.',
  },
  5: {
    title: 'Transistörle Röle Kontrolü', short: 'Uçları bulma, sağlamlık ve röleyi çektirme',
    amac: 'Transistörün uçlarını ve tipini bulmak, röleyi potansiyometreyle çalıştırmak.',
    malzeme: ['Breadboard', '12 V DC güç kaynağı', 'BC237', '12 V röle', '1N4001', 'Potansiyometre 10 kΩ (P1)', '10 kΩ direnç (R1)', '1 kΩ direnç (R2)', 'LED', 'Multimetre'],
    inputs: [],
    rows: () => [
      ['2 kırmızı, 1 siyah', 'V', 0.5, '2–1 arası', 'Multimetreyi <b>diyot</b> kademesine al. Yazılı yüz sana baksın. Kırmızıyı 2\'ye, siyahı 1\'e değdir.', () => figT(2, 1), '', JUN],
      ['2 kırmızı, 3 siyah', 'V', 0.5, '2–3 arası', 'Kırmızı 2\'de kalsın. Siyahı 3\'e değdir.', () => figT(2, 3), '', JUN],
      ['1 kırmızı, 3 siyah', 'G', 2, '1–3 arası', 'Kırmızıyı 1\'e, siyahı 3\'e değdir. Ekranda ne var?', () => figT(1, 3), ['Küçük bir değer', 'OL (değer yok)'], { bad: 'Değer çıkmaması gerekirdi. Transistör kısa devre olabilir, değiştir.' }],
      ['Beyz hangisi?', 'G', 2, 'Beyz', 'İki ölçümde de aynı kalan bacak beyzdir.', bare, ['1', '2', '3'], { bad: 'İki değeri de okurken kırmızı prob hangi bacaktaydı? O bacak beyzdir.' }],
      ['Tipi ne?', 'G', 1, 'Tipi', 'Beyzde <b>kırmızı</b> prob varken değer okundu.', bare, ['NPN', 'PNP'], { bad: 'Beyzde kırmızı prob varken değer okunuyorsa NPN\'dir.' }],
      ['Potansiyometre en düşükte', 'G', 2, 'P1 en düşük', 'Devreyi kur. P1\'i <b>en düşüğe</b> getir, enerjiyi ver. LED ne durumda?', () => figDrive(0, false), ['Yanıyor', 'Yanmıyor'], { bad: 'Yanmaması gerekirdi. P1\'in yönünü ve rölenin NO ucunu kontrol et.' }],
      ['Potansiyometre artarken', 'G', 1, 'P1 artarken', 'P1\'i <b>yavaşça artır</b>. Ne oldu?', () => figDrive(50, false), ['Röle çekti, LED yandı', 'Değişmedi'], { bad: 'Rölenin çekmesi gerekirdi. Transistörün bacaklarını, R1\'i ve diyodun yönünü kontrol et.' }],
      ['Potansiyometre geri dönerken', 'G', 1, 'P1 azalırken', 'P1\'i yavaşça <b>geri çevir</b>. Ne oldu?', () => figDrive(50, false), ['Röle bıraktı, LED söndü', 'Değişmedi'], { bad: 'Rölenin bırakması gerekirdi. P1\'in orta ucunun bağlantısını kontrol et.' }],
    ],
    extra: (m) => (m[0] > 0 && m[1] > 0 ? `<span>${m[0] === m[1] ? 'İki değer aynı çıktı. Ekran iki uç arasındaki küçük farkı göstermeyebilir.' : `Büyük değer <b>${m[0] > m[1] ? '1' : '3'}</b> numarada çıktı: <b>emiter</b> o bacaktır.${m[0] > m[1] ? ' BC237\'de 3 olmalıydı. Yeniden ölç.' : ''}`}</span>` : ''),
    why: 'Transistörün uçları arasında <b>0,5 – 0,8 V</b> görmek normaldir.',
    learn: 'Rölenin çektiği ve bıraktığı noktalar aynı değildir. Röle, çektiğinden daha <b>düşük</b> gerilimde bırakır.',
  },
};
