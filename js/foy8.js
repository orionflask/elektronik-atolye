// 8. öğrenme birimi uygulama föyleri. Satır biçimi foy.js'te açıklanır
import { si } from './util.js';
import { dot, RED } from './topics-measure.js';
import { pic, t, line, OUT, INK, CU } from './topics-solder.js';
import { BOARD } from './topics-pcb.js';
import { tray, arrows } from './topics-etch.js';
import { SCH } from './foy7.js';

/* ---------- Baskı devre kartları (320 × 200, üstten görünüş) ---------- */
// pads: ad → [x, y]. nets: [bağlantı adı, pedler, yollar]. parts: [tür, pedler]. names: [yazı, x, y, hiza]
// Yollar değişirse bağlantılar şemayla yeniden karşılaştırılmalı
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
    parts: [['term', 'jp', 'jn'], ['res', 'r2a', 'r2b'], ['ldr', 'l1', 'l2'], ['res', 'r3a', 'r3b'], ['led', 'a', 'k'], ['npn', 'b', 'e', -1]],
    names: [['R2', 128, 65, 'start'], ['LDR', 136, 141, 'start'], ['R3', 262, 65, 'end'], ['LED', 194, 66, 'end'], ['TR1', 252, 144, 'start']],
  },
};
// Kol: iki ped arasında, soldan sağa çizilen eleman
const stick = ([x1, y1], [x2, y2], f) => `<g transform="translate(${(x1 + x2) / 2} ${(y1 + y2) / 2}) rotate(${(Math.atan2(y2 - y1, x2 - x1) * 180) / Math.PI})">${f(Math.hypot(x2 - x1, y2 - y1) / 2)}</g>`;
const PART = {
  term: (a, b) => `<rect x="${a[0] - 16}" y="${a[1] - 18}" width="32" height="${b[1] - a[1] + 36}" rx="3" fill="#4f9a6a" fill-opacity=".35" stroke="#1b5a42" stroke-width="2"/>`,
  res: (a, b) => stick(a, b, (h) => `${line(`M${-h} 0H${h}`, '#7d8589', 3)}<rect x="${14 - h}" y="-9" width="${2 * h - 28}" height="18" rx="6" fill="#e2c48d" fill-opacity=".75" stroke="#7a5b24" stroke-width="1.800"/>`),
  ldr: (a, b) => stick(a, b, () => `<circle r="19" fill="#f0d9b5" fill-opacity=".8" stroke="#7a5b24" stroke-width="1.800"/>${line('M-9 -8H-2V8H5V-8H11', '#b0522a', 2.5)}`),
  // Düz kenar katot (ikinci ped) tarafında
  led: (a, b) => stick(a, b, () => '<path d="M22 -14A26 26 0 1 0 22 14Z" fill="#e0463a" fill-opacity=".3" stroke="#8e1f17" stroke-width="2"/>'),
  // s: yazılı yüzün yönü (-1 yukarı). Karşı kenardaki kalın çizgi metal sırttır
  npn: (a, b, s) => `<rect x="${a[0] - 14}" y="${a[1] - 11}" width="${b[0] - a[0] + 28}" height="22" rx="3" fill="#2c3033" fill-opacity=".35" stroke="#2c3033" stroke-width="2"/>${line(`M${a[0] - 12} ${a[1] - 10 * s}H${b[0] + 12}`, '#59646b', 5)}`,
};
// o: parts · pads · tracks · names · m ayna · ink boyalı bakır yüz · e eriyen oran · hole delikli bakır yüz · grid
export function brd(k, o = {}) {
  const B = BRD[k], X = (x) => (o.m ? 320 - x : x), col = o.ink ? INK : CU;
  let s = `<rect x="18" y="14" width="284" height="172" rx="6" fill="${o.ink ? CU : o.grid ? '#fff' : BOARD}" stroke="#8f7740" stroke-width="2"/>`;
  if (o.e) s += `<rect x="19" y="15" width="282" height="170" rx="5" fill="${BOARD}" fill-opacity="${o.e}"/>`;
  if (o.grid) { let g = ''; for (let x = 28; x < 300; x += 10) g += `M${x} 15V185`; for (let y = 24; y < 186; y += 10) g += `M19 ${y}H301`; s += line(g, '#e3b9a0', 0.8); }
  if (o.tracks) s += B.nets.map(([, , p]) => p.map((q) => line(`M${q.map(([x, y]) => `${X(x)} ${y}`).join('L')}`, col, 8)).join('')).join('');
  if (o.parts) s += B.parts.map(([f, a, b, z]) => PART[f](B.pads[a], B.pads[b], z)).join('');
  if (o.pads) s += Object.values(B.pads).map(([x, y]) => `<circle cx="${X(x)}" cy="${y}" r="9" fill="${col}"${o.ink ? '' : ' stroke="#8d5216" stroke-width="1.200"'}/>${o.ink ? '' : `<circle cx="${X(x)}" cy="${y}" r="3.500" fill="${o.hole ? '#2c3033' : '#fff'}"/>`}`).join('');
  if (o.names) s += B.names.map(([n, x, y, a]) => t(X(x), y, n, o.m ? { start: 'end', end: 'start' }[a] || a : a, 14)).join('') + t(X(28), B.pads.jp[1] - 22, '+', 'middle', 18) + t(X(28), B.pads.jn[1] + 34, '−', 'middle', 18);
  return s;
}
const card = (k, o, n) => () => pic(320, 200, brd(k, o), n);

/* ---------- U1 çizimleri ---------- */
const tin = (d, w) => line(d, '#6d7579', w + 2) + line(d, '#dfe5e8', w);
const blob = (x, y, r = 6) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#dfe5e8" stroke="#6d7579" stroke-width="1.500"/>`;
const cable = (x1, x2, y, c = '#c0392b') => line(`M${x1} ${y}H${x2}`, '#7e2118', 24).replace('stroke-linecap', 'data-x') + line(`M${x1} ${y}H${x2}`, c, 20);
const strands = (x1, x2, y) => [-6, -2, 2, 6].map((d) => line(`M${x1} ${y + d}Q${(x1 + x2) / 2} ${y - d} ${x2} ${y + d / 2}`, CU, 3)).join('');
const UCU = `${cable(0, 110, 48)}${strands(122, 196, 48)}${t(214, 53, 'Önce: teller bükülü', 'start', 13)}${cable(0, 110, 118)}${tin('M126 118H192', 11)}${line('M134 115H184', '#fff', 2.5)}${t(214, 123, 'Sonra: lehimli', 'start', 13)}`;
const EK = `${cable(0, 78, 48)}${cable(242, 320, 48, '#2f5f8f')}${strands(90, 190, 46)}${strands(130, 230, 50)}${t(160, 84, 'Uçları sar', 'middle', 13)}${cable(0, 78, 122)}${cable(242, 320, 122, '#2f5f8f')}${tin('M98 122Q130 112 160 122T222 122', 15)}${line('M112 117Q140 111 160 118', '#fff', 2.5)}${t(160, 156, 'Lehimle', 'middle', 13)}`;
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

export const UYG8 = {
  1: {
    title: 'Lehimleme ve Lehim Sökme', short: 'Kablo, tel küp, delikli plaket, pompa ve fitil',
    amac: 'Altı küçük işle lehimlemeyi ve lehim sökmeyi öğrenmek.',
    malzeme: ['Havya ve standı', 'Lehim teli 0,8 – 1 mm', 'Lehim pastası', 'Lehim pompası', 'Emme fitili', 'Delikli plaket', 'Birkaç direnç', 'Çok telli kablo', 'Tek telli kablo (1 m)', 'Yan keski ve kargaburnu'],
    warn: 'Havyayı yalnız sapından tut, işin bitince <b class="in">standına</b> koy. Pencereyi aç, gözlük tak. İş bitince ellerini yıka.',
    start: 'İşe başla', tab: 'Yap', inputs: [], why: '',
    rows: () => [
      ['Kablo ucu', 'K', 1, 'Kablo ucu', 'Çok telli kablodan <b>10 cm</b> kes. Ucunu soy, telleri bük, lehimle.', fig(350, 152, UCU, 'Lehimden önce ve sonra kablo ucu'), ['Ucu 5 – 7 mm soydum', 'Telleri büküp az pasta sürdüm', 'Lehim bütün tellere yayıldı', ...SHINY]],
      ['Kablo eki', 'K', 1, 'Kablo eki', 'İki kablonun uçlarını soy, <b>birbirine sar</b>, ek yerini lehimle.', fig(320, 168, EK, 'İki kablonun sarılıp lehimlenmesi'), ['Uçları sıkıca sardım', 'Lehimi havyaya değil, ek yerine verdim', 'Hafifçe çekince ayrılmıyor', 'Ek yerini makaronla kapattım', ...SHINY]],
      ['Tel küp', 'K', 1, 'Tel küp', 'Tek telli kablodan <b>8 cm’lik 12 tel</b> kes. Önce iki kare yap, sonra dik tellerle birleştir.', fig(320, 194, KUP, 'Telden yapılmış küp'), ['Uçları açıp zımparaladım', 'İki kareyi lehimledim', 'Dik telleri lehimledim', 'Sekiz köşe de sağlam', 'Küp düzgün duruyor']],
      ['Delikli plaket', 'K', 1, 'Delikli plaket', 'Direnci deliklere tak, kartı çevir, iki bacağını lehimle.', fig(320, 190, DELIKLI, 'Delikli plaketin alt yüzü'), ['Havyayı ped ve bacağa birlikte değdirdim', 'Lehim pedi kapladı, yandaki pede taşmadı', 'Fazla bacağı kestim', ...SHINY]],
      ['Pompayla sökme', 'K', 1, 'Pompa', 'Lehimlediğin direncin <b>bir bacağını</b> pompayla sök.', fig(320, 214, OUT.pompa.L[2][3](), 'Havya ve pompayla sökme'), ['Pompayı önceden kurdum', 'Lehim tam eriyince düğmeye bastım', 'Delik temizlendi', 'Ped yerinde, kalkmadı']],
      ['Fitille sökme', 'K', 1, 'Fitil', '<b>Öbür bacağı</b> fitille sök, direnci çıkar.', fig(320, 214, OUT.fitil.L[1][3](), 'Havya ve fitille sökme'), ['Havyayı fitilin üstüne bastırdım', 'Havyayı ve fitili birlikte kaldırdım', 'Direnç zorlamadan çıktı', 'Ped yerinde, kalkmadı', 'Havyayı fişten çektim']],
    ],
    extra: () => '',
    learn: 'Lehimlerin mat, pütürlü ya da top gibi çıktıysa <a href="#/konu/lehimleme?birim=tee9-8">Lehimleme</a> konusunda Hatalar bölümüne bak.',
  },
  2: {
    title: 'LDR\'li Devre Kartı', short: 'Karanlıkta LED yakan devrenin baskı devresi',
    amac: 'LDR\'li devrenin baskı devresini yapmak, kartı çalıştırmak ve ölçmek.',
    malzeme: ['Bakırlı plaket', 'BD139 (TR1)', 'LDR', '68 kΩ direnç (R2)', '1 kΩ direnç (R3)', 'Kırmızı LED', '2\'li klemens', '12 V DC güç kaynağı', 'Baskı devre kalemi', 'Milimetrik ve karbon kâğıdı', 'Matkap, 0,8 – 1 mm uç', 'Havya ve lehim', 'Multimetre', 'Gözlük, eldiven, önlük'],
    warn: 'Asit karışımını <b class="in">yalnız öğretmen</b> hazırlar. Delerken, eritirken ve bacak keserken gözlük tak. Enerjiyi öğretmenin kontrol ettikten sonra ver.',
    start: 'Karta başla', tab: 'Yap', inputs: [],
    rows: () => [
      ['Şema ve elemanlar', 'K', 1, 'Elemanlar', 'Şemayı kâğıda çiz, elemanları topla ve ölç.', ldrSch(), ['R2 = 68 kΩ, R3 = 1 kΩ ölçtüm', 'LDR\'yi kapatınca direnci arttı', 'LED\'i ve transistörü diyot kademesinde denedim', 'BD139\'un bacaklarını kataloğundan buldum']],
      ['Yerleşim', 'K', 1, 'Yerleşim', 'Elemanları milimetrik kâğıda <b>üstten bakar gibi</b> diz, bacakların yerini işaretle.', card('ldr', { pads: 1, parts: 1, names: 1, grid: 1 }, 'Elemanların yerleşimi, üstten'), ['Ped aralıklarını elemandan ölçtüm', 'LED\'in düz kenarı transistörün orta bacağına yakın', 'TR1\'in yazılı yüzü LED\'e bakıyor', 'Klemens kartın kenarında']],
      ['Patern', 'K', 1, 'Patern', 'Pedleri yollarla birleştir. Şemadaki <b>5 bağlantıyı</b> tek tek işaretle.', card('ldr', { pads: 1, tracks: 1, names: 1, grid: 1 }, 'LDR’li devrenin paterni, üstten'), ['5 bağlantının hepsi var', 'Yollar kesişmiyor', 'Köşeler eğik', 'Yollar arası en az 1 mm']],
      ['Aktarma', 'K', 1, 'Aktarma', 'Bakırı zımparala. Çizimin <b>aynasını</b> karbon kâğıdıyla bakıra geçir, kalemle doldur.', card('ldr', { pads: 1, tracks: 1, ink: 1, m: 1 }, 'Bakır yüze çizilen ayna görüntüsü'), ['Bakır temiz ve parlak', 'Klemens tarafı bakır yüzde sağda', 'Boyada boşluk yok', 'Yollar birbirine değmiyor']],
      ['Eritme', 'K', 1, 'Eritme', 'Plaketi plastik maşayla banyoya koy. Açık bakır bitince çıkar, yıka, boyayı sil.', fig(320, 214, tray(brd('ldr', { pads: 1, tracks: 1, ink: 1, m: 1, e: 0.65 })) + arrows, 'Plaket banyoda, kap hafifçe sallanır'), [ACID, 'Karışımı öğretmen hazırladı', 'Açık yerlerde bakır kalmadı', 'Bol suyla yıkayıp kuruttum', 'Boyayı sildim']],
      ['Delme ve yol ölçme', 'K', 1, 'Delme', 'Pedleri del. Boş kartta yolları buzzerla ölç.', card('ldr', { pads: 1, tracks: 1, hole: 1, m: 1 }, 'Delinmiş kart, bakır yüz'), ['Delikler pedlerin ortasında', '5 bağlantının hepsi ötüyor', 'Yan yana yollar ötmüyor']],
      ['Montaj', 'K', 1, 'Montaj', 'Önce dirençleri, sonra LDR, LED, transistör ve klemensi tak. Bakır yüzden lehimle.', card('ldr', { parts: 1, pads: 1, names: 1 }, 'Elemanlar takılı kart, üstten'), ['LED doğru yönde', 'TR1 doğru yönde', 'Lehimler parlak, köprü yok', 'Fazla bacakları kestim']],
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
  },
};
