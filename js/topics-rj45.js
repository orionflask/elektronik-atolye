// 5.1 RJ45 ve ağ kablosu: renk sırası, fiş sıkma, jack bağlama, kablo testi
import { $, shuffle } from './util.js';
import { mountTabs, mountMcq } from './topics-b6.js';
import { rows } from './topics-diode.js';
import { pic, t, line, stepper, bindStep, INK } from './topics-solder.js';
import { deckOf, tabs, choose, pick } from './topics-vam.js';

const EDGE = '#59646b', DARK = '#2c3033', GOLD = '#d9b24c', BAD = '#c0392b', OK = '#12855a', KIL = '#aeb7bb';
const C = { t: '#e8801f', y: '#2f9a4b', m: '#2f6fc0', k: '#8a5a3a' };
const AD = { t: 'Turuncu', y: 'Yeşil', m: 'Mavi', k: 'Kahverengi' };
const ad = (k) => (k[1] ? `${AD[k[0]]}-beyaz` : AD[k]);
const SIRA = { B: ['tb', 't', 'yb', 'm', 'mb', 'y', 'kb', 'k'], A: ['yb', 'y', 'tb', 'm', 'mb', 't', 'kb', 'k'] };
const fig = (s) => `<div class="figure ld-fig">${s}</div>`;
// Damar: tek renk ya da beyaz üstüne renkli çizgi. q: rengi gizli
const damar = (d, k, w = 9, q) => line(d, DARK, w + 2.5) + (q ? line(d, '#c9d0d4', w) : k[1] ? line(d, '#fff', w) + `<path d="${d}" stroke="${C[k[0]]}" stroke-width="${w * 0.62}" stroke-dasharray="9 7" stroke-linecap="butt" fill="none"/>` : line(d, C[k], w));
const kilif = (x, y, w, h) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="7" fill="${KIL}" stroke="${EDGE}" stroke-width="2.500"/>`;
const X8 = (i) => 103 + i * 16.3;

/* ---------- Çizimler ---------- */
// RJ45 fiş: altın uçlar yukarıda ve sana dönük, mandal arkada. g: sorulan uç, q: renkler gizli
function fisG(L, g = -1, q) {
  return `<rect x="88" y="28" width="144" height="136" rx="6" fill="#eaf2f5" stroke="${EDGE}" stroke-width="2.500"/>${kilif(116, 140, 88, 90)}
    ${L.map((k, i) => damar(`M${X8(i)} 46V104L${128 + i * 9.2} 142`, k, 8, q || i === g)).join('')}
    ${L.map((_, i) => `<rect x="${X8(i) - 4.5}" y="30" width="9" height="28" rx="1.500" fill="${GOLD}" stroke="#8a6a1c" stroke-width="1.500"/>${t(X8(i), 20, `${i + 1}`, 'middle', i === g ? 19 : 15)}`).join('')}${line('M88 128H232', EDGE, 1.5)}`;
}
const fisFig = (k = 'B', g, q) => pic(320, 216, fisG(SIRA[k], g, q), g >= 0 || q ? 'RJ45 fiş, renkleri gizli' : `T568${k} sırasıyla bağlanmış RJ45 fiş`);
// Renk sırası listesi
const siraFig = (k) => pic(320, 222, SIRA[k].map((c, i) => `${t(28, 26 + i * 26, `${i + 1}`, 'middle', 17)}${damar(`M52 ${20 + i * 26}H158`, c, 13)}${t(178, 26 + i * 26, ad(c), 'start', 16)}`).join(''), `T568${k} renk sırası: ${SIRA[k].map(ad).join(', ')}`);
// Bükümlü çift: x0’dan x1’e
const bukum = (x0, x1, y, k) => { const s = (f) => Array.from({ length: Math.round((x1 - x0) / 3) + 1 }, (_, i) => `${i ? 'L' : 'M'}${x0 + i * 3} ${(y + 8 * Math.sin((i * 3) / 11 + f)).toFixed(1)}`).join(''); return damar(s(0), k, 7) + damar(s(Math.PI), `${k}b`, 7); };
const utp = () => pic(320, 180, `${['t', 'y', 'm', 'k'].map((k, i) => `${damar(`M96 ${74 + i * 11}Q124 ${74 + i * 11} 146 ${30 + i * 40}`, k, 7)}${bukum(146, 304, 30 + i * 40, k)}`).join('')}<rect x="-6" y="62" width="112" height="56" rx="8" fill="${KIL}" stroke="${EDGE}" stroke-width="2.500"/>${t(50, 95, 'Kılıf', 'middle', 16)}`, 'UTP kablo: kılıfın içinde turuncu, yeşil, mavi ve kahverengi dört bükümlü çift');
const kucuk = (s, n) => pic(150, 120, s, n);
const fisK = () => kucuk(`<rect x="40" y="16" width="70" height="68" rx="4" fill="#eaf2f5" stroke="${EDGE}" stroke-width="2.500"/>${kilif(54, 70, 42, 60)}${SIRA.B.map((k, i) => damar(`M${47 + i * 8} 30V70`, k, 3.5) + `<rect x="${44.5 + i * 8}" y="17" width="5" height="16" fill="${GOLD}" stroke="#8a6a1c"/>`).join('')}`, 'RJ45 fiş');
const jackK = () => kucuk(`<rect x="27" y="10" width="96" height="100" rx="10" fill="#fff" stroke="${EDGE}" stroke-width="2.500"/><path d="M47 38H103V82H89V92H61V82H47Z" fill="${DARK}"/>${SIRA.B.map((_, i) => `<rect x="${51 + i * 6.2}" y="40" width="3.500" height="16" fill="${GOLD}"/>`).join('')}`, 'Duvardaki RJ45 jack');
const olcu = (y0, y1, s) => `${line(`M222 ${y0}H244M222 ${y1}H244M233 ${y0}V${y1}`, INK, 2)}${t(250, (y0 + y1) / 2 + 6, s, 'start', 16)}`;
const dik = (y, h = 230) => kilif(116, y, 88, h - y);
// Fişin yandan görünüşü: bıçak telin yalıtkanını deler. s: sıkıldı mı
const yan = (y, s) => `<rect x="86" y="${y}" width="168" height="62" rx="5" fill="#eaf2f5" stroke="${EDGE}" stroke-width="2.500"/>${kilif(-8, y + 14, 146, 36)}${line(`M136 ${y + 34}H236`, DARK, 17)}${line(`M136 ${y + 34}H236`, C.t, 14)}${line(`M136 ${y + 34}H236`, '#c98b2e', 5)}<path d="M206 ${y + (s ? 8 : -8)}H230V${y + (s ? 24 : 8)}L224 ${y + (s ? 36 : 20)}L218 ${y + (s ? 26 : 10)}L212 ${y + (s ? 36 : 20)}L206 ${y + (s ? 24 : 8)}Z" fill="${GOLD}" stroke="#8a6a1c" stroke-width="1.500"/><path d="M104 ${y}H128L${s ? `124 ${y + 22}H108` : `128 ${y + 6}H104`}Z" fill="#b9cdd6" stroke="${EDGE}" stroke-width="1.500"/>`;
// Kablo testi: soldaki uç sağda hangi uca çıkıyor (0: kopuk)
const TAM = [1, 2, 3, 4, 5, 6, 7, 8];
const testFig = (m = TAM, n = 'Fiş ve jack arasında sekiz telin gidişi') => { const y = (i) => 38 + (i - 1) * 24; return pic(320, 226, `${[[20, 'Fiş'], [252, 'Jack']].map(([x, s]) => `<rect x="${x}" y="22" width="48" height="200" rx="6" fill="#f2b632" stroke="${DARK}" stroke-width="2.500"/>${t(x + 24, 15, s, 'middle', 15)}${TAM.map((i) => t(x + 24, y(i) + 6, `${i}`, 'middle', 16)).join('')}`).join('')}
  ${m.map((b, i) => (b ? damar(`M72 ${y(i + 1)}C140 ${y(i + 1)} 180 ${y(b)} 248 ${y(b)}`, SIRA.B[i], 6) : damar(`M72 ${y(i + 1)}H132`, SIRA.B[i], 6) + damar(`M190 ${y(i + 1)}H248`, SIRA.B[i], 6))).join('')}`, n); };
// Jackın arkası. Aynı çiftin iki teli hep yan yanadır
const YUVA = [['mb', 5, 0, 0], ['m', 4, 0, 1], ['tb', 1, 0, 2], ['t', 2, 0, 3], ['yb', 3, 1, 0], ['y', 6, 1, 1], ['kb', 7, 1, 2], ['k', 8, 1, 3]];
// a: 0 boş, 1 teller yuvada ve uçları uzun, 2 bastırılmış ve kesilmiş
function jackG(a) {
  const y = (r) => 46 + r * 30, tel = ([k, , s, r]) => { const o = a === 2 ? 0 : 26; return damar(`M${152 + (s ? 10 : -10)} 172Q${s ? 172 : 148} ${y(r) + 22} ${s ? 196 : 124} ${y(r)}H${s ? 236 + o : 84 - o}`, k, 6); };
  return `<rect x="88" y="22" width="144" height="140" rx="6" fill="#f4f6f7" stroke="${EDGE}" stroke-width="2.500"/>${a ? kilif(136, 158, 48, 60) : ''}${YUVA.map(([k, n, s, r]) => `<rect x="${s ? 194 : 92}" y="${y(r) - 11}" width="34" height="22" rx="3" fill="#dfe6e9" stroke="${EDGE}" stroke-width="1.500"/>`).join('')}${a ? YUVA.map(tel).join('') : ''}
    ${YUVA.map(([k, n, s, r]) => `${a ? line(`M${s ? 204 : 116} ${y(r) - 10}V${y(r) + 10}`, GOLD, 4) : damar(`M${s ? 200 : 98} ${y(r)}H${s ? 222 : 120}`, k, 10)}${a ? '' : t(s ? 242 : 78, y(r) + 6, `${n}`, s ? 'start' : 'end', 16)}`).join('')}${a ? '' : t(160, 98, 'B', 'middle', 26)}`;
}
const cakma = () => `${line('M276 46H242', DARK, 9)}<rect x="270" y="32" width="60" height="28" rx="6" fill="#d0473a" stroke="${DARK}" stroke-width="2"/>`;

const FIS = [
  ['Kılıfı soy', 'Dış kılıfı uçtan <b>3 cm</b> kadar soy.', 'Yalnız kılıfı kes. Damarlar çizilirse ucu kesip yeniden başla.', () => `<g transform="rotate(-90 160 110)">${['t', 'y', 'm', 'k'].map((k, i) => bukum(178, 256, 77 + i * 22, k)).join('')}</g>${dik(94)}${line('M108 94H212', BAD, 4)}${olcu(16, 94, '3 cm')}`],
  ['Çiftleri aç', 'Dört çiftin bükümünü aç, telleri parmağınla <b>düzelt</b>.', 'Bükümü kılıfa kadar açman yeterli. Kılıfın içini açma.', () => `${['tb', 't', 'yb', 'y', 'mb', 'm', 'kb', 'k'].map((k, i) => damar(`M${127 + i * 9.4} 124Q${127 + i * 9.4} 84 ${62 + i * 28 + (i % 2 ? -5 : 5)} 26`, k, 8)).join('')}${dik(118)}`],
  ['Sırala', 'Telleri soldan sağa <b>T568B</b> sırasına diz, yan yana sıkıştır.', 'En çok karışan yer: 3 yeşil-beyaz, <b>4 mavi</b>, 5 mavi-beyaz, 6 yeşil.', () => `${SIRA.B.map((k, i) => damar(`M${X8(i)} 32V96L${128 + i * 9.2} 136`, k, 11) + t(X8(i), 20, `${i + 1}`, 'middle', 16)).join('')}${dik(130)}`],
  ['Düz kes', 'Tellerin ucunu tek seferde, <b>dümdüz</b> kes. Kılıftan yaklaşık 1,3 cm kalsın.', 'Uçları soyma. Fişin bıçakları yalıtkanı kendisi deler.', () => `${SIRA.B.map((k, i) => damar(`M${X8(i)} 66V100L${128 + i * 9.2} 136`, k, 11)).join('')}${dik(130)}<path d="M84 60H236" stroke="${BAD}" stroke-width="4" stroke-dasharray="10 6"/>${t(76, 66, 'Kes', 'end', 16)}${olcu(62, 130, '1,3 cm')}`],
  ['Fişe sok', 'Fişi <b>altın uçları sana dönük</b>, mandalı arkada tut. Telleri sonuna kadar it.', 'Sekiz telin ucu da fişin önünden görünmeli. Kılıf da fişin içine girmeli.', () => fisG(SIRA.B)],
  ['Pense ile sık', 'Fişi <b>RJ45 pensesine</b> yerleştir, sonuna kadar sık.', 'Bıçaklar tele değer, arkadaki parça da kılıfı tutar.', () => `${t(160, 14, 'Sıkmadan önce', 'middle', 15)}${yan(34, 0)}${t(160, 128, 'Sıktıktan sonra', 'middle', 15)}${yan(140, 1)}`],
];
const JACK = [
  ['Kılıfı soy', 'Dış kılıfı uçtan <b>3 cm</b> kadar soy.', 'Çiftlerin bükümünü şimdilik açma.', FIS[0][3]],
  ['Etiketi oku', 'Jackın üzerinde iki renk sırası vardır: A ve B. <b>B sırasını</b> kullan.', 'Yuvaların yeri modele göre değişir. Buradaki dizilişe değil, <b>elindeki jackın etiketine</b> bak.', () => jackG(0)],
  ['Telleri yerleştir', 'Her teli kendi renginin <b>yuvasına</b> koy. Aynı çiftin telleri yan yana gelir.', 'Yuvaya gelene kadar bükümü koru. Açık kısım en çok 1,3 cm olsun. Uçları soyma.', () => jackG(1)],
  ['Bastır', '<b>Çakma aletiyle</b> her teli yuvaya bastır. Alet “tık” sesi çıkarır.', 'Aletin kesen ağzı <b>dışa</b> baksın. Fazla ucu keser, içteki teli kesmez.', () => jackG(2) + cakma()],
  ['Yerine tak', 'Jackın kapağını kapat, <b>duvar prizinin</b> çerçevesine oturt.', 'Kabloyu keskin bükme, kasanın içinde geniş bir halka yap.', () => `<rect x="70" y="16" width="180" height="186" rx="16" fill="#fff" stroke="${EDGE}" stroke-width="3"/><rect x="96" y="42" width="128" height="134" rx="8" fill="#f4f6f7" stroke="${EDGE}" stroke-width="1.500"/><path d="M120 74H200V134H180V150H140V134H120Z" fill="${DARK}"/>${TAM.map((_, i) => `<rect x="${126 + i * 9}" y="77" width="5" height="24" fill="${GOLD}"/>`).join('')}`],
];
const cizF = (L, n) => (i) => pic(320, 226, L[i][3](), `${n}, ${i + 1}. adım: ${L[i][0]}`);
const fisAdim = cizF(FIS, 'RJ45 fiş'), jackAdim = cizF(JACK, 'RJ45 jack');
// [test sonucu, arıza, çözüm, tellerin gidişi]
const ARZ = [
  ['Hepsi sırayla 1’den 8’e yanıyor', 'Kablo sağlam', 'Sekiz tel de doğru uca gidiyor.', TAM],
  ['5 numara yanmıyor', '5. tel kopuk ya da tam sıkılmamış', 'Tel fişin sonuna kadar girmemiş olabilir. Fişi kes, yenisini tak. Jackta teli yeniden bastır.', [1, 2, 3, 4, 0, 6, 7, 8]],
  ['1 yanınca 2, 2 yanınca 1 yanıyor', 'Turuncu ile turuncu-beyaz yer değiştirmiş', 'Bir uçta iki tel ters dizilmiş. O ucu yeniden yap.', [2, 1, 3, 4, 5, 6, 7, 8]],
  ['1 ile 3, 2 ile 6 yer değiştirmiş', 'Bir uç A, öbür uç B yapılmış', 'Bu bir çapraz kablodur. Düz kablo için iki ucu da B yap.', [3, 6, 1, 4, 5, 2, 7, 8]],
];

/* ---------- Metinler ---------- */
const TANI = `<p><b>RJ45</b>, ağ (internet) kablosunun ucundaki <b>8 uçlu</b> bağlantı elemanıdır. Bilgisayarı, modemi, yazıcıyı ve kamerayı ağa bağlar.</p>
  <div class="bj-two ld-tools"><figure>${fisK()}<figcaption><b>Fiş</b>Kablonun ucundadır</figcaption></figure><figure>${jackK()}<figcaption><b>Jack</b>Duvardaki yuvadır. Data prizi de denir</figcaption></figure></div>
  <h3>Kablonun içi</h3><p>Ağ kablosunda <b>8 tel, 4 çift</b> vardır. Her çiftte bir düz renk, bir de aynı rengin beyazlısı bulunur.</p>${fig(utp())}
  <p>Çiftler <b>bükümlüdür</b>. Büküm, dışarıdan gelen parazitin etkisini azaltır. Ekransız olanına <b>UTP</b> kablo denir.</p>
  <h3>CAT5e ve CAT6</h3>${rows([['CAT5e', '1 Gbit/s hıza kadar'], ['CAT6', 'Kısa mesafede 10 Gbit/s hıza kadar'], ['En uzun hat', '100 m']])}
  <div class="warn"><b>230 V kablosundan ayrı çek</b>Ağ kablosu, elektrik kablosuyla aynı borudan geçirilmez. Hem tehlikelidir hem de parazit yapar.</div>`;
const RENK = `<h3>Düz ve çapraz kablo</h3>${rows([['Düz kablo', 'İki uç da aynı sırada: B – B'], ['Çapraz kablo', 'Uçlar farklı sırada: A – B']])}<p>Günlük işlerde <b>düz kablo</b> kullanılır. Çapraz kablo eskiden iki bilgisayarı doğrudan bağlamak için kullanılırdı. Yeni cihazlar bunu kendisi ayarlar.</p><div class="note"><b>Önemli olan iki ucun aynı olması</b>A ile B arasında hız farkı yoktur. Binada hangisi kullanıldıysa onu sürdür. Bu sayfada T568B kullanılıyor.</div>`;

const sec = (d, L, n = 3) => shuffle(L.filter((x) => x !== d)).slice(0, n);
const telQ = () => { const i = pick([0, 1, 2, 3, 4, 5, 6, 7]), d = ad(SIRA.B[i]); return [`T568B sırasında ${i + 1} numaralı tel hangi renktir?`, d, sec(d, SIRA.B.map(ad)), `Sıra: ${SIRA.B.map(ad).join(', ')}.`, fisFig('B', i)]; };
const uygunQ = () => { const k = pick(['A', 'B']); return ['Bu fiş hangi sıraya göre yapılmış?', `T568${k}`, [`T568${k === 'A' ? 'B' : 'A'}`], k === 'A' ? 'İlk iki tel yeşil: T568A.' : 'İlk iki tel turuncu: T568B.', fisFig(k).replace(/T568[AB] sırasıyla bağlanmış /, '')]; };
const arzQ = (i) => () => ['Şekilde fişten jacka giden teller var. Durum nedir?', ARZ[i][1], ARZ.filter((_, k) => k !== i).map((x) => x[1]), ARZ[i][2], testFig(ARZ[i][3])];
const next = deckOf(() => [
  telQ, telQ, telQ, uygunQ, uygunQ, ...ARZ.map((_, i) => arzQ(i)),
  () => ['Ağ kablosunda kaç tel vardır?', '8', ['2', '4', '6'], 'Dört çift, sekiz tel vardır.'],
  () => ['Teller neden çift çift bükülür?', 'Parazitin etkisini azaltmak için', ['Kabloyu kısaltmak için', 'Akımı artırmak için', 'Renkler karışmasın diye'], 'Büküm, dışarıdan gelen parazitin iki tele de aynı etkiyi yapmasını sağlar.'],
  () => ['Fişe takılacak tellerin ucu soyulur mu?', 'Hayır, bıçaklar yalıtkanı deler', ['Evet, 1 cm soyulur', 'Yalnız beyazlılar soyulur'], 'Pense sıkınca altın uçlar yalıtkanı delip iletkene değer.', fisAdim(5)],
  () => ['Fiş sıkılırken kılıf nerede olmalıdır?', 'Bir kısmı fişin içinde', ['Fişten 3 cm geride', 'Tamamen soyulmuş'], 'Fişin arkasındaki parça kılıfı tutar. Kablo çekilince teller çıkmaz.'],
  () => ['Jacka teller hangi aletle bastırılır?', 'Çakma aletiyle', ['Tornavidayla', 'Havyayla', 'Yüksük pensesiyle'], 'Çakma aleti teli yuvaya oturtur, fazla ucu keser.', jackAdim(2)],
  () => ['Jacktaki yuvaların yeri nereden öğrenilir?', 'Jackın üzerindeki renk etiketinden', ['Her jackta aynıdır, ezberlenir', 'Kablonun kılıfından'], 'Yuvaların dizilişi modele göre değişir.', jackAdim(1)],
  () => ['Düz kabloda iki uç nasıl yapılır?', 'İkisi de aynı sırada', ['Biri A, öbürü B', 'Biri 1’den, öbürü 8’den başlar'], 'İki uç da B ise kablo düzdür.'],
]);
const adimlar = (P, L, d) => { const go = (i, f) => { P.innerHTML = stepper(L, i, d, 'Baştan izle'); bindStep(P, i, L.length, go); if (f) $(f, P).focus({ preventScroll: true }); }; go(0); };

export const RJ45_TOPIC = {
  id: 'rj45', title: 'RJ45 ve Ağ Kablosu', short: 'Renk sırası, fiş sıkma, jack bağlama, test',
  html: tabs([['tani', 'Tanı', TANI], ['renk', 'Renkler'], ['fis', 'Fiş'], ['jack', 'Jack'], ['test', 'Test'], ['soru', 'Soru']], 'rj'),
  mount: (el) => {
    choose($('#rjrenk', el), [['k', [['B', 'T568B'], ['A', 'T568A']]]], ([k], c) => `${c(0)}${fig(fisFig(k))}<p class="small muted">Altın uçlar sana dönük, mandal arkada. 1 numara <b>soldadır</b>.</p>${fig(siraFig(k))}<p>${k === 'B' ? 'En çok kullanılan sıradır. <b>Turuncu</b> çiftle başlar.' : 'B’den tek farkı, <b>yeşil ile turuncu</b> çiftin yer değiştirmesidir.'}</p>${RENK}`);
    adimlar($('#rjfis', el), FIS, fisAdim); adimlar($('#rjjack', el), JACK, jackAdim);
    choose($('#rjtest', el), [['k', [['0', 'Sağlam'], ['1', 'Kopuk tel'], ['2', 'Ters iki tel'], ['3', 'A – B']]]], ([k], c) => { const a = ARZ[k]; return `<p><b>Kablo test cihazı</b> iki parçadır. Telleri 1’den 8’e sırayla dener, her iki parçada da aynı numaranın ışığı yanmalıdır.</p>${c(0)}${fig(testFig(a[3]))}${rows([['Test', a[0]], ['Durum', a[1], 1]])}<p>${a[2]}</p><div class="note"><b>Test cihazı yoksa</b>Multimetreyi sürekliliğe al. Fişin 1. ucu ile jackın 1. yuvası arasında ses gelmeli. Sekiz teli de böyle dene.</div><div class="warn"><b>Önce kabloyu cihazdan çıkar</b>Test sırasında kablo modeme ya da bilgisayara takılı olmamalı.</div>`; });
    mountMcq($('#rjsoru', el), next); mountTabs(el);
  },
};

// Föy ve test soruları da kullanır
export { fisFig, siraFig, testFig, fisAdim, jackAdim, utp };
