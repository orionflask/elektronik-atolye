// 3. öğrenme birimi föyleri (satır yapısı foy.js içinde anlatılıyor)
// İstenen ölçüler kitaptaki teknik resimden okunur, öğrenci Hazırlık bölümüne yazar
import { num } from './util.js';
import { pic, t, line } from './topics-solder.js';
import { markFig, cutFig, press } from './topics-kesme.js';
import { fileWork, drive } from './topics-vida.js';
import { bend, btFig, sandFig } from './topics-zimpara.js';

const EDGE = '#59646b', DARK = '#2c3033', HOT = '#d0473a', BL = '#1f62a8', OR = '#e07b1f', STEEL = '#cfd6da', WOOD = '#c99b5b';
const S2 = `stroke="${EDGE}" stroke-width="2"`;
const list = (n, s, how, fig, items) => [n, 'K', 1, s, how, fig, items];
const see = (n, s, how, fig, opts, bad, ok = 1) => [n, 'G', ok, s, how, fig, opts, { bad }];
const free = (n, kind, s, how, fig, o) => [n, kind, 0, s, how, fig, '', { free: 1, ...o }];
// a: istenen ölçü, d: izin verilen fark
const size = (n, kind, s, how, fig, a, d, far) => [n, kind, NaN, s, how, fig, '', a > 0 ? { range: [Math.max(a - d, 0), a + d], dig: 5, far } : {}];
const mm = (x) => `<b>${num(Math.round(x * 10) / 10, 4)} mm</b>`;

/* ---------- Şekiller ---------- */
// Yatay ve dikey ölçü çizgisi
const dimH = (a, b, y, c = HOT) => line(`M${a} ${y}H${b}M${a} ${y - 7}V${y + 7}M${b} ${y - 7}V${y + 7}`, c, 2.5);
const dimV = (a, b, x, c = HOT) => line(`M${x} ${a}V${b}M${x - 7} ${a}H${x + 7}M${x - 7} ${b}H${x + 7}`, c, 2.5);
const hole = (x, y, r = 8) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#f7f4ec" ${S2}/>`;
// k: 1 | 2, ölçülen delik
const stripFig = (k) => { const x = k === 1 ? 72 : 156; return pic(320, 128, `<rect x="30" y="20" width="260" height="46" rx="3" fill="${STEEL}" ${S2}/>${hole(72, 43)}${hole(156, 43)}${line(`M${x} 30V92M${x - 14} 43H${x + 14}`, HOT, 1.8)}${dimH(30, x, 90)}${t((30 + x) / 2, 116, `${k}. delik`, 'middle', 15)}`, `Kenardan ${k}. deliğin merkezine ölçü`); };
// Duvardaki askı. m: ölçülen yer
const hookFig = (m) => pic(320, 176, `<rect x="66" y="8" width="16" height="160" fill="#e2dccb" stroke="#a79f8a" stroke-width="2"/>${line('M88 20V136H172L180 96', EDGE, 14)}${line('M88 20V136H172L180 96', STEEL, 10)}${line('M72 38H98M72 84H98', DARK, 5)}${m ? '' : `<circle cx="112" cy="117" r="11" fill="${OR}" stroke="#8a4f17" stroke-width="2"/><circle cx="136" cy="117" r="11" fill="${BL}" stroke="#163f6b" stroke-width="2"/>`}${m === 'A' ? dimV(14, 143, 44) : ''}${m === 'B' ? dimH(82, 179, 160) : ''}${m === 'C' ? dimV(92, 143, 206) : ''}${t(108, 64, 'Sırt', 'start', 15)}${t(m === 'B' ? 188 : 100, 166, 'Taban', 'start', 15)}${t(m === 'C' ? 222 : 194, m === 'C' ? 122 : 104, 'Kanca', 'start', 15)}`, 'Duvara takılan kablo askısı');
// Üst (şapka) ve alt parça. o: { alt, kablo, civata, m }
const HAT = 'M60 92H126V52H194V92H260';
const clampFig = (o = {}) => pic(320, 160, `${o.alt ? `<rect x="54" y="100" width="212" height="11" fill="#aab4ba" ${S2}/>` : ''}${line(HAT, EDGE, 14)}${line(HAT, STEEL, 10)}${o.kablo ? `<circle cx="160" cy="78" r="19" fill="${BL}" stroke="#163f6b" stroke-width="2"/><circle cx="160" cy="78" r="8" fill="#d98a3a"/>` : ''}${o.civata ? [88, 232].map((x) => `<rect x="${x - 5}" y="78" width="10" height="54" fill="#c3cbcf" ${S2}/><rect x="${x - 14}" y="74" width="28" height="11" rx="3" fill="#8d979c" ${S2}/><rect x="${x - 13}" y="112" width="26" height="13" rx="2" fill="#8d979c" ${S2}/>`).join('') : ''}${o.m === 'K' ? dimH(119, 201, 26) + t(160, 150, 'Kanal genişliği', 'middle', 15) : ''}`, 'Kablo sıkıştırma aparatı yandan');
// İki parçanın delik arası. u: 1 üst, 2 alt
const gapFig = (u) => pic(320, 150, `<rect x="40" y="18" width="240" height="38" rx="3" fill="${u === 1 ? STEEL : '#eceff0'}" ${S2}/>${u === 1 ? `<rect x="126" y="18" width="68" height="38" fill="#aab4ba" ${S2}/>` : ''}${hole(82, 37)}${hole(238, 37)}${line('M90 37V92M246 37V92', HOT, 1.8)}${dimH(90, 246, 90)}${t(168, 120, 'Sağ kenardan sağ kenara', 'middle', 15)}${t(160, 142, u === 1 ? 'Üst parça' : 'Alt parça', 'middle', 14)}`, 'İki delik arasının ölçülmesi');
const cut2 = () => pic(320, 120, `<rect x="24" y="24" width="152" height="38" fill="${STEEL}" ${S2}/><rect x="182" y="24" width="114" height="38" fill="${STEEL}" ${S2}/><rect x="176" y="24" width="6" height="38" fill="${HOT}"/>${t(100, 49, 'Uzun', 'middle', 16)}${t(239, 49, 'Kısa', 'middle', 16)}${line('M179 68V84', HOT, 2.5)}${t(179, 104, 'Testere payı ≈ 1 mm', 'middle', 15)}`, 'Lamanın iki parçaya kesilmesi');
// Havya altlığı yandan. m: 'ayak' | 'aci'; hav: havya var mı
const standFig = (o = {}) => pic(320, 176, `<rect x="20" y="136" width="280" height="26" fill="${WOOD}" stroke="#7d5a2b" stroke-width="2"/><rect x="30" y="130" width="120" height="6" fill="#8d979c" ${S2}/>${line('M108 124H58L92 40', EDGE, 12)}${line('M108 124H58L92 40', STEEL, 8)}${o.hav ? `<g transform="rotate(25 92 36)"><path d="M54 33L64 29H150V41H64Z" fill="#c3cbcf" ${S2}/><rect x="150" y="22" width="138" height="26" rx="11" fill="${BL}" stroke="#163f6b" stroke-width="2"/></g>` : ''}${o.m === 'ayak' ? dimH(52, 112, 104) + t(120, 109, 'Ayak', 'start', 15) : ''}${o.m === 'aci' ? line('M98 122A40 40 0 0 0 74 86', HOT, 3) + t(104, 98, 'Açı', 'start', 16) : ''}${o.m === 'parca' ? t(228, 154, 'Ahşap taban', 'middle', 14) + t(160, 124, 'Sac', 'start', 14) + t(104, 64, 'Lama', 'start', 14) : ''}`, 'Havya altlığı yandan');
const plate = (w, h, a, b, c) => pic(320, 168, `<rect x="${(320 - w) / 2}" y="18" width="${w}" height="${h}" rx="4" fill="${c}" ${S2}/>${dimH((320 - w) / 2, (320 + w) / 2, h + 34)}${t(160, h + 56, a, 'middle', 15)}${b ? dimV(18, 18 + h, (320 - w) / 2 - 18) + t((320 - w) / 2 - 32, 22 + h / 2, b, 'end', 15) : ''}`, 'Parçanın ölçülmesi');

/* ---------- Föyler ---------- */
const KKD = 'Keserken ve sac tutarken <b class="in">eldiven tak</b>, matkapta <b class="in">eldiveni çıkar</b>. Gözlük hep takılı kalsın. Matkabı öğretmeninin izniyle çalıştır.';
const READ = 'Ölçüleri kitaptaki teknik resimden oku.';
const DRILL = ['Merkezleri işaretledim, nokta vurdum', 'Eldivenimi çıkardım, gözlüğüm takılı', 'Parça mengenede, elimle tutmuyorum', 'Mandren anahtarını çıkardım', 'Delikleri açtım, iki yüzün çapağını aldım'];
const END = () => list('İşi bitir', 'Bitiş', 'Tezgâhı bulduğun gibi bırak.', () => sandFig('', 0), ['Keskin kenar kalmadı', 'Talaşı fırçayla topladım', 'Aletleri yerine koydum']);
const HOLE = 'Merkez ölçülemez. Kenardan deliğin <b>yakın kıyısına</b> kadar ölç, deliğin <b>yarıçapını</b> ekle (4 mm delikte 2 mm).';
export const UYG3 = {
  1: {
    title: 'Metal Kablo Askısı', short: 'İşaretle, del, kes, eğele, bük',
    amac: 'Metal lamadan duvara takılan bir kablo askısı yapmak, ölçülerini kontrol etmek.',
    malzeme: ['Lama 120 × 20 × 3 mm', '4 mm metal matkap ucu', 'El testeresi', 'Düz eğe', 'Çekiç', 'Çizecek, nokta', 'Gönye, cetvel', 'Kumpas'],
    warn: KKD, tab: 'Yap', start: 'Yapmaya başla', inH: 'Kitaptaki ölçüler', inP: READ,
    inputs: [['d1', 'Z', 'mm', '', 'Kenardan 1. deliğe'], ['d2', 'Z', 'mm', '', 'Kenardan 2. deliğe'], ['A', 'Z', 'mm', '', 'Sırtın yüksekliği'], ['B', 'Z', 'mm', '', 'Tabanın genişliği'], ['C', 'Z', 'mm', '', 'Kancanın yüksekliği']],
    rows: (v) => [
      list('Hazırlan', 'Hazırlık', 'Yapacağın askı bu. Önce parçana ve aletlerine bak.', () => hookFig(), ['Gözlüğüm ve önlüğüm takılı', 'Lamanın boyunu ölçtüm', 'Eğenin sapı sağlam', 'Teknik resmi inceledim']),
      list('İşaretle', 'İşaret', 'Delik yerlerini <b>hep aynı kenardan</b> ölçerek çiz.', () => markFig('met'), ['Ortadan boydan boya çizgi çizdim', 'İki delik yerini aynı kenardan ölçtüm', 'Çizgileri bir daha ölçtüm']),
      list('Del', 'Delme', 'İki deliği aç.', () => press({ d: 14 }), DRILL),
      size('1. deliğin yeri', 'Z', '1. delik', HOLE, () => stripFig(1), v.d1, 1, 'Delik kaymış. Nokta tam merkeze mi vuruldu?'),
      size('2. deliğin yeri', 'Z', '2. delik', 'Aynısını ikinci delik için yap.', () => stripFig(2), v.d2, 1, 'Delik kaymış. İki deliği de aynı kenardan mı ölçtün?'),
      list('Uçları yuvarlat', 'Köşeler', 'Önce köşeleri kes, kalanını eğeyle al.', () => fileWork({ x: 14 }), ['Köşeleri çizdim', 'Parçayı mengeneye sıkıca bağladım', 'Köşeleri testereyle kestim', 'Eğeyle yuvarlattım']),
      list('Bük', 'Bükme', 'Çekici <b>çeneye yakın</b> yerden, küçük küçük vur.', () => bend(34, {}), ['İki büküm çizgisini de çizdim', 'Çizgi çenenin üst kenarında', 'Gönyeyle 90°’yi kontrol ettim', 'Kancayı resimdeki açıya getirdim']),
      size('Sırtın yüksekliği', 'Z', 'Sırt', 'Üst uçtan tabanın <b>altına</b> kadar ölç.', () => hookFig('A'), v.A, 2, 'Büküm çizgisi çenenin kenarında mıydı?'),
      size('Tabanın genişliği', 'Z', 'Taban', 'Sırtın arkasından öbür büküme kadar <b>dıştan</b> ölç.', () => hookFig('B'), v.B, 2, 'İkinci büküm çizgisinin yerine bak.'),
      free('Kancanın yüksekliği', 'Z', 'Kanca', 'Tabanın altından kancanın ucuna kadar <b>dik</b> ölç.', () => hookFig('C')),
      see('Delik kaysaydı', 'Yorum', 'İkinci delik 1 cm yanlış yere açılsaydı ne olurdu?', () => stripFig(2), ['Duvardaki deliklere uymazdı', 'Askı daha sağlam olurdu', 'Hiçbir şey değişmezdi'], 'Delik araları değişir. Hazır deliklere uymaz, büküme yaklaşan delik de parçayı zayıflatır.'),
      END(),
    ],
    extra: (m, v) => {
      const o = [], d = m[9] - v.C;
      if (m[3] > 0 && m[4] > m[3]) o.push(`İki deliğin arası ${mm(m[4] - m[3])}. Duvardaki dübelleri bu ölçüye göre del.`);
      if (d > 1.5) o.push(`Kanca kitaptakinden ${mm(d)} uzun. Kitapta lama boyu dış ölçülerin toplamı. Köşelerde metal uzadığı için artan boy <b>kancada</b> kalır. İstersen kesip eğele.`);
      else if (d < -1.5) o.push(`Kanca kitaptakinden ${mm(-d)} kısa. Sırt ya da taban uzun kalmış olabilir.`);
      return o.map((x) => `<span class="fy-s">${x}</span>`).join('');
    },
    why: 'Noktanın kaymasından, çizginin çeneden yukarıda kalmasından ve bükülürken metalin uzamasından. 1–2 mm normaldir.',
    learn: 'Önce delinir, sonra bükülür. Bükülmüş parça mengeneye düz bağlanmaz, delik eğri açılır.',
    after: 'Askıya bir kablo demeti as. Kablo keskin kenara değiyor mu?',
  },
  2: {
    title: 'Kablo Sıkıştırma Aparatı', short: 'İki parça, dört büküm, M4 cıvata',
    amac: 'Kabloyu iki metal parça arasında tutan aparatı yapıp cıvatayla birleştirmek.',
    malzeme: ['Lama 140 × 20 × 2 mm', '4 mm metal matkap ucu', 'El testeresi', 'Düz eğe, 120 zımpara', 'Plastik tokmak', '2 M4 cıvata, somun', '7 mm anahtar', 'Kumpas, gönye'],
    warn: KKD, tab: 'Yap', start: 'Yapmaya başla', inH: 'Kitaptaki ölçüler', inP: READ,
    inputs: [['L1', 'Z', 'mm', '', 'Uzun (üst) parçanın boyu'], ['L2', 'Z', 'mm', '', 'Kısa (alt) parçanın boyu'], ['K', 'Z', 'mm', '', 'Kanalın dış genişliği'], ['D', 'Z', 'mm', '', 'Alt parçada iki delik arası']],
    rows: (v, g) => [
      list('Hazırlan', 'Hazırlık', 'Üst parça kabloyu sarar, alt parça kapatır.', () => clampFig({ alt: 1, kablo: 1, civata: 1 }), ['Gözlüğüm ve önlüğüm takılı', 'Lamanın boyunu ölçtüm', 'Cıvatalar somunlara uyuyor', 'Teknik resmi inceledim']),
      list('İkiye kes', 'Kesme', 'Testere yaklaşık <b>1 mm</b> yer. Çizgiyi çizerken bunu hesaba kat.', cut2, ['Kesim çizgisini gönyeyle çizdim', 'Çizgi mengene çenesine yakın', 'Eldivenim takılı, yavaş kestim', 'Kesilen uçları eğeledim']),
      size('Uzun parça', 'Z', 'Uzun', 'Eğelenmiş parçayı uçtan uca ölç.', () => plate(230, 44, 'Uzun parça', '', STEEL), v.L1, 1.5, 'Testere payı ya da fazla eğeleme olabilir.'),
      size('Kısa parça', 'Z', 'Kısa', 'Öbür parçayı da ölç.', () => plate(172, 44, 'Kısa parça', '', STEEL), v.L2, 1.5, 'Testere payı ya da fazla eğeleme olabilir.'),
      list('Üst parçayı del', 'Üst delik', 'Bükmeden önce <b>yalnız uzun parçayı</b> del.', () => press({ d: 14 }), DRILL),
      list('Üst parçayı bük', 'Bükme', 'Dört büküm var. Plastik <b>tokmak</b> kullan, iz kalmasın.', () => btFig('tok'), ['Dört büküm çizgisini de çizdim', 'Her bükümde çizgi çene kenarında', 'Kanal kablonun geçeceği kadar derin', 'İki kenar aynı hizada, düz duruyor']),
      size('Kanalın genişliği', 'Z', 'Kanal', 'Kanalı <b>dıştan dışa</b> ölç.', () => clampFig({ m: 'K' }), v.K, 2, 'Orta büküm çizgilerinin arasını kontrol et.'),
      list('Alt parçayı del', 'Alt delik', 'Ölçerek değil, <b>üst parçayı şablon</b> yaparak işaretle.', () => clampFig({ alt: 1 }), ['Üst parçayı alttakinin üstüne koydum', 'Delik yerlerini içinden çizdim', 'Nokta vurdum', 'Eldivensiz, mengenede deldim', 'Çapakları aldım']),
      free('Üst parçada iki delik arası', 'Z', 'Üst ara', 'İki deliğin <b>aynı yandaki kıyıları</b> arasını ölç. Merkezden merkeze ölçüyle aynıdır.', () => gapFig(1)),
      size('Alt parçada iki delik arası', 'Z', 'Alt ara', 'Aynı yerlerden ölç. Üst parçayla <b>aynı</b> çıkmalı.', () => gapFig(2), g(8, 'Z'), 0.5, 'İki cıvata birden geçmez. Deliği yuvarlak eğeyle biraz genişlet.'),
      list('Birleştir', 'Montaj', 'Kabloyu kanala koy, cıvataları tak.', () => clampFig({ alt: 1, kablo: 1, civata: 1 }), ['M4 cıvata deliklerden geçti', 'Somunları 7 mm anahtarla sıktım', 'Kablo kaymıyor, yalıtkanı ezilmiyor', 'Keskin kenar kabloya değmiyor']),
      see('Ağaç vidası olur mu?', 'Yorum', 'Bu iki parça ağaç vidasıyla birleşir mi?', () => clampFig({ alt: 1, civata: 1 }), ['Hayır, metale tutunmaz', 'Evet, daha sağlam olur', 'Evet, uzun olursa'], 'Ağaç vidası ahşaba tutunur. İnce metalde tutunacak yer bulamaz, somunla da sıkılmaz.'),
      END(),
    ],
    extra: (m, v) => {
      const o = [], a = m[2] + m[3];
      if (a > 0) o.push(`İki parçanın toplamı ${mm(a)}.${a < v.L1 + v.L2 ? ` İstenenden ${mm(v.L1 + v.L2 - a)} az: testere ve eğe bu kadarını aldı.` : ''}`);
      if (m[8] > 0 && Math.abs(m[8] - v.D) > 1) o.push(`Kitapta delik arası ${mm(v.D)}, sende ${mm(m[8])}. Köşelerde metal uzadığı için delikler biraz kayar. Önemli olan <b>iki parçanın aynı</b> olması.`);
      return o.map((x) => `<span class="fy-s">${x}</span>`).join('');
    },
    why: 'Testerenin yediği paydan, büküm çizgisinin kaymasından ve köşelerde metalin uzamasından.',
    learn: 'Üst üste gelecek delikler ayrı ayrı ölçülmez. Biri delinir, öbürü ondan işaretlenir.',
    after: 'Cıvata 4 mm’lik delikten zor geçiyorsa deliği 4,5 mm uçla genişlet.',
  },
  3: {
    title: 'Havya Altlığı', short: 'Ahşap taban, sac altlık, lama tutucu',
    amac: 'Ahşap, sac ve lamayı birleştirip sıcak havyanın güvenle duracağı bir altlık yapmak.',
    malzeme: ['Ahşap 20 mm kalın', 'Sac 1 mm kalın', 'Lama 180 × 20 × 3 mm', '4 mm metal matkap ucu', 'El testeresi', 'Teneke makası', 'Eğe, 120 zımpara', '3,5 × 20 sunta vidası', 'Gönye, açıölçer'],
    warn: `${KKD} Ahşap zımparalarken <b class="in">maske tak</b>.`, tab: 'Yap', start: 'Yapmaya başla', inH: 'Kitaptaki ölçüler', inP: READ,
    inputs: [['H', 'Z', 'mm', '', 'Ahşap tabanın boyu'], ['W', 'Z', 'mm', '', 'Ahşap tabanın eni'], ['S', 'Z', 'mm', '', 'Sacın bir kenarı'], ['F', 'Z', 'mm', '', 'Lamanın bükülen ayağı'], ['q', 'Q', '°', '', 'Lamanın açısı']],
    rows: (v) => [
      list('Hazırlan', 'Hazırlık', 'Üç parça yapıp birleştireceksin.', () => standFig({ m: 'parca' }), ['Gözlüğüm ve önlüğüm takılı', 'Üç malzemeyi de ölçtüm', 'Vidalar tabanı delip geçmeyecek boyda', 'Teknik resmi inceledim']),
      list('Tabanı kes', 'Taban', 'Ahşap için <b>iri dişli</b> lama kullan.', () => cutFig(22), ['Kesim çizgisini gönyeyle çizdim', 'Parçayı sıkıca bağladım', 'Kestim, köşeleri yuvarlattım', 'Damar yönünde zımparaladım']),
      size('Tabanın boyu', 'Z', 'Boy', 'Uzun kenarı ölç.', () => plate(210, 86, 'Boy', 'En', WOOD), v.H, 2, 'Yeniden ölç. Kısa kaldıysa altlık yine kullanılır, farkı not et.'),
      size('Tabanın eni', 'Z', 'En', 'Kısa kenarı ölç.', () => plate(210, 86, 'Boy', 'En', WOOD), v.W, 2, 'Yeniden ölç. Sac bu ene sığıyor mu?'),
      list('Sacı kes', 'Kesme', 'Sacı teneke makasıyla kes. Kenarı <b>bıçak gibi</b> keskindir.', () => plate(104, 92, 'Sac', '', STEEL), ['Eldivenim takılı', 'Çizginin dışından kestim', 'Köşeleri eğeyle yuvarlattım', 'Kenarların çapağını aldım']),
      size('Sacın kenarı', 'Z', 'Sac', 'Bir kenarını ölç.', () => plate(104, 92, 'Kenar', '', STEEL), v.S, 1.5, 'Öbür kenarı da ölç, sac kare mi?'),
      list('Sacı ve lamayı del', 'Delme', 'Sacı alttan <b>tahtayla destekle</b>, ince sac uca takılıp döner.', () => press({ d: 14 }), DRILL),
      list('Havya yuvasını aç', 'Yuva', 'Lamanın ucuna <b>V</b> biçiminde yuva kes. Havya buraya oturacak.', () => pic(320, 120, `<path d="M40 36H270L236 60L270 84H40Z" fill="${STEEL}" ${S2}/>${hole(66, 60)}${hole(100, 60)}${line('M276 36L242 60L276 84', HOT, 3)}${t(236, 110, 'V yuva', 'middle', 15)}`, 'Lamanın ucundaki V yuva'), ['V’yi uçtan ortaya doğru çizdim', 'Testereyle iki yandan kestim', 'Dibini üçgen eğeyle düzelttim']),
      list('Lamayı bük', 'Bükme', 'Delikli ucu ayak olacak. Çizgiyi çenenin kenarına getir.', () => bend(34, {}), ['Büküm çizgisini çizdim', 'Çeneye yakın yerden vurdum', 'Açıyı resimle karşılaştırdım']),
      size('Ayağın boyu', 'Z', 'Ayak', 'Delikli ucu <b>dıştan</b> ölç.', () => standFig({ m: 'ayak' }), v.F, 2, 'Büküm çizgisi çenenin kenarında mıydı?'),
      size('Lamanın açısı', 'Q', 'Açı', 'Açıölçeri ayakla lamanın <b>arasına</b> koy.', () => standFig({ m: 'aci' }), v.q, 5, 'Mengenede küçük vuruşlarla düzelt. Açıp yeniden bükme.'),
      list('Birleştir', 'Montaj', 'Önce sacı, sonra tutucuyu vidala.', () => drive(0, 56), ['Vida yerlerini sacın deliklerinden çizdim', 'Vidadan ince kılavuz delik açtım', 'Vidaları dik sıktım', 'Vida ucu tabanın altından çıkmadı']),
      list('Soğuk havyayla dene', 'Deneme', 'Havyanın fişi <b>takılı değilken</b> yerine koy.', () => standFig({ hav: 1 }), ['Havya V yuvada duruyor, kaymıyor', 'Ucu ahşaba değmiyor', 'Altlık devrilmiyor', 'Kablosu sıcak uca değmiyor']),
      see('Açı küçük olsaydı', 'Yorum', 'Lama daha yatık bükülseydi ne olurdu?', () => standFig({ hav: 1 }), ['Altlık hafiflerdi', 'Sıcak uç tabana yaklaşırdı', 'Hiçbir şey değişmezdi'], 'Lama yattıkça V yuva alçalır. Sıcak uç ahşaba yaklaşır, yanık tehlikesi artar.', 2),
      END(),
    ],
    extra: (m, v) => {
      const o = [];
      if (m[3] > 0 && m[5] > 0) o.push(m[3] > m[5] ? `Sacın iki yanında toplam ${mm(m[3] - m[5])} ahşap kalıyor. Sacı ortala.` : 'Sac tabandan geniş. <b>Keskin kenar dışarı taşmasın.</b>');
      if (m[10] > 0 && m[9] > 0 && m[9] < 180) o.push(`Tutucunun ucu sacdan yaklaşık ${mm(Math.round((180 - m[9]) * Math.sin(m[10] * Math.PI / 180)))} yukarıda.`);
      return o.map((x) => `<span class="fy-s">${x}</span>`).join('');
    },
    why: 'Testerenin ve eğenin aldığı paydan, bükülürken metalin uzamasından ve açının geri yaylanmasından.',
    learn: 'Sac ısıyı ahşaptan uzak tutar, lama sıcak ucu yukarıda taşır. İkisi birlikte yanığı ve yangını önler.',
    after: 'Öğretmeninle birlikte havyayı ısıt, altlıkta 5 dakika beklet. Ahşap ısınıyor mu?',
  },
};
