// 3. öğrenme birimi föyleri (satır yapısı foy.js içinde anlatılıyor)
// İstenen ölçüler olcu-resim.js içindedir, ölçülü resimler Hazırlık bölümünde ve adımlarda görünür
import { num } from './util.js';
import { pic, t, line } from './topics-solder.js';
import { fileWork } from './topics-vida.js';
import { sandFig } from './topics-zimpara.js';
import { ASKI, askiAcik, askiBitmis, APARAT, ustAcik, altParca, aparatKes, aparatBitmis, ALTLIK, tabanFig, sacFig, lamaAcik, altlikBitmis } from './olcu-resim.js';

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
const hookFig = (m) => pic(320, 176, `<rect x="66" y="8" width="16" height="160" fill="#e2dccb" stroke="#a79f8a" stroke-width="2"/>${line('M88 20V136H174V96', EDGE, 14)}${line('M88 20V136H174V96', STEEL, 10)}${line('M72 38H98M72 84H98', DARK, 5)}${m ? '' : `<circle cx="112" cy="117" r="11" fill="${OR}" stroke="#8a4f17" stroke-width="2"/><circle cx="136" cy="117" r="11" fill="${BL}" stroke="#163f6b" stroke-width="2"/>`}${m === 'A' ? dimV(14, 143, 44) : ''}${m === 'B' ? dimH(82, 181, 160) : ''}${m === 'C' ? dimV(90, 143, 206) : ''}${t(108, 64, 'Sırt', 'start', 15)}${t(m === 'B' ? 188 : 100, 166, 'Taban', 'start', 15)}${t(m === 'C' ? 222 : 194, m === 'C' ? 122 : 104, 'Kanca', 'start', 15)}`, 'Duvara takılan kablo askısı');
// Üst (şapka) ve alt parça. o: { alt, kablo, civata, m }
const HAT = 'M60 92H126V52H194V92H260';
const clampFig = (o = {}) => pic(320, 160, `${o.alt ? `<rect x="54" y="100" width="212" height="11" fill="#aab4ba" ${S2}/>` : ''}${line(HAT, EDGE, 14)}${line(HAT, STEEL, 10)}${o.kablo ? `<circle cx="160" cy="78" r="19" fill="${BL}" stroke="#163f6b" stroke-width="2"/><circle cx="160" cy="78" r="8" fill="#d98a3a"/>` : ''}${o.civata ? [88, 232].map((x) => `<rect x="${x - 5}" y="78" width="10" height="54" fill="#c3cbcf" ${S2}/><rect x="${x - 14}" y="74" width="28" height="11" rx="3" fill="#8d979c" ${S2}/><rect x="${x - 13}" y="112" width="26" height="13" rx="2" fill="#8d979c" ${S2}/>`).join('') : ''}${o.m === 'K' ? dimH(119, 201, 26) + t(160, 150, 'Kanal genişliği', 'middle', 15) : ''}`, 'Kablo sıkıştırma aparatı yandan');
// İki parçanın delik arası. u: 1 üst, 2 alt
const gapFig = (u) => pic(320, 150, `<rect x="40" y="18" width="240" height="38" rx="3" fill="${u === 1 ? STEEL : '#eceff0'}" ${S2}/>${u === 1 ? `<rect x="126" y="18" width="68" height="38" fill="#aab4ba" ${S2}/>` : ''}${hole(82, 37)}${hole(238, 37)}${line('M90 37V92M246 37V92', HOT, 1.8)}${dimH(90, 246, 90)}${t(168, 120, 'Sağ kenardan sağ kenara', 'middle', 15)}${t(160, 142, u === 1 ? 'Üst parça' : 'Alt parça', 'middle', 14)}`, 'İki delik arasının ölçülmesi');
// Havya altlığı yandan. m: 'ayak' | 'aci'; hav: havya var mı
const standFig = (o = {}) => pic(320, 176, `<rect x="20" y="136" width="280" height="26" fill="${WOOD}" stroke="#7d5a2b" stroke-width="2"/><rect x="30" y="130" width="120" height="6" fill="#8d979c" ${S2}/>${line('M42 124H92L140 41', EDGE, 12)}${line('M42 124H92L140 41', STEEL, 8)}${o.hav ? `<g transform="rotate(30 140 37)"><path d="M102 33L112 29H190V41H112Z" fill="#c3cbcf" ${S2}/><rect x="190" y="22" width="120" height="26" rx="11" fill="${BL}" stroke="#163f6b" stroke-width="2"/></g>` : ''}${o.m === 'ayak' ? dimH(36, 97, 104) + t(120, 109, 'Ayak', 'start', 15) : ''}${o.m === 'aci' ? line('M136 124A44 44 0 0 0 114 86', HOT, 3) + t(138, 98, 'Açı', 'start', 16) : ''}${o.m === 'parca' ? t(228, 154, 'Ahşap taban', 'middle', 14) + t(160, 124, 'Sac', 'start', 14) + t(146, 64, 'Lama', 'start', 14) : ''}`, 'Havya altlığı yandan');
const plate = (w, h, a, b, c) => { const x = (320 - w) / 2 + (b ? 28 : 0); return pic(320, 168, `<rect x="${x}" y="18" width="${w}" height="${h}" rx="4" fill="${c}" ${S2}/>${dimH(x, x + w, h + 34)}${t(x + w / 2, h + 56, a, 'middle', 15)}${b ? dimV(18, 18 + h, x - 18) + t(x - 32, 22 + h / 2, b, 'end', 15) : ''}`, 'Parçanın ölçülmesi'); };

/* ---------- Föyler ---------- */
const KKD = 'Keserken ve sac tutarken <b class="in">eldiven tak</b>, matkapta <b class="in">eldiveni çıkar</b>. Gözlük hep takılı kalsın. Matkabı öğretmeninin izniyle çalıştır.';
const DRILL = ['Merkezleri işaretledim, nokta vurdum', 'Eldivenimi çıkardım, gözlüğüm takılı', 'Parça mengenede, elimle tutmuyorum', 'Mandren anahtarını çıkardım', 'Delikleri açtım, iki yüzün çapağını aldım'];
const END = () => list('İşi bitir', 'Bitiş', 'Tezgâhı bulduğun gibi bırak.', () => sandFig('', 0), ['Keskin kenar kalmadı', 'Talaşı fırçayla topladım', 'Aletleri yerine koydum']);
const HOLE = 'Merkez ölçülemez. Kenardan deliğin <b>yakın kıyısına</b> kadar ölç, deliğin <b>yarıçapını</b> ekle (4 mm delikte 2 mm).';
export const UYG3 = {
  1: {
    title: 'Metal Kablo Askısı', short: 'İşaretle, del, kes, eğele, bük',
    amac: 'Metal lamadan duvara takılan bir kablo askısı yapmak, ölçülerini kontrol etmek.',
    malzeme: ['Lama 120 × 20 × 3 mm', 'Matkap, 4 mm metal ucu', 'Mengene', 'El testeresi', 'Düz ve yuvarlak eğe', 'Çekiç', 'Çizecek, nokta', 'Gönye, cetvel', 'Kumpas', '28 mm takoz'],
    warn: KKD, tab: 'Yap', start: 'Yapmaya başla', ver: 2, inputs: [],
    resim: [['Açık hâli', () => askiAcik(), 'Lama 3 mm kalınlığındadır. Bütün ölçüler <b>üst uçtan</b> başlar. Köşeleri 5 mm yarıçapla yuvarlat.'], ['Bitmiş hâli', askiBitmis, 'Yandan görünüş. İki büküm de <b>90°</b>’dir.']],
    rows: (_, g, v = ASKI) => [
      list('Hazırlan', 'Hazırlık', 'Yapacağın askı bu. Önce parçana ve aletlerine bak.', () => hookFig(), ['Gözlüğüm ve önlüğüm takılı', 'Lamanın boyunu ölçtüm', 'Eğenin sapı sağlam', 'Ölçülü resmi inceledim']),
      list('İşaretle', 'İşaret', 'Bütün çizgileri <b>üst uçtan</b> ölçerek çiz.', () => askiAcik(), ['Ortadan boydan boya çizgi çizdim', 'Delik yerlerini 15 ve 45 mm’ye çizdim', 'Büküm çizgilerini 68 ve 98 mm’ye çizdim', 'Çizgileri bir daha ölçtüm']),
      list('Del', 'Delme', 'İki deliği <b>4 mm</b> uçla aç.', () => askiAcik({ d: 1 }), DRILL),
      size('1. deliğin yeri', 'Z', '1. delik', HOLE, () => stripFig(1), v.d1, 1, 'Delik kaymış. Nokta tam merkeze mi vuruldu?'),
      size('2. deliğin yeri', 'Z', '2. delik', 'Aynısını ikinci delik için yap.', () => stripFig(2), v.d2, 1, 'Delik kaymış. İki deliği de aynı kenardan mı ölçtün?'),
      list('Uçları yuvarlat', 'Köşeler', 'Dört köşeyi de <b>5 mm</b> yarıçapla yuvarlat. Önce köşeleri kes, kalanını eğeyle al.', () => fileWork({ x: 14 }), ['Köşeleri çizdim', 'Parçayı mengeneye sıkıca bağladım', 'Köşeleri testereyle kestim', 'Eğeyle yuvarlattım']),
      list('Bük', 'Bükme', 'Önce 68’i, sonra 98’i bük. Çekici <b>çeneye yakın</b> yerden, küçük küçük vur.', () => askiAcik({ b: 1 }), ['Çizgi çenenin üst kenarında', '68 mm’deki çizgiden büktüm', 'Sırtla kanca arasına 28 mm takoz koydum', 'Kancayı takozun üstünden büktüm', 'İki bükümü de gönyeyle ölçtüm: 90°']),
      size('Sırtın yüksekliği', 'Z', 'Sırt', 'Üst uçtan tabanın <b>altına</b> kadar ölç.', () => hookFig('A'), v.A, 2, 'Büküm çizgisi çenenin kenarında mıydı?'),
      size('Tabanın genişliği', 'Z', 'Taban', 'Sırtın arkasından öbür büküme kadar <b>dıştan</b> ölç.', () => hookFig('B'), v.B, 2, 'İkinci büküm çizgisinin yerine bak.'),
      size('Kancanın yüksekliği', 'Z', 'Kanca', 'Tabanın altından kancanın ucuna kadar <b>dik</b> ölç.', () => hookFig('C'), v.C, 3, 'Sırt ya da taban uzun kaldıysa kanca kısalır. Büküm çizgilerine bak.'),
      see('Delik kaysaydı', 'Yorum', 'İkinci delik 1 cm yanlış yere açılsaydı ne olurdu?', () => stripFig(2), ['Duvardaki deliklere uymazdı', 'Askı daha sağlam olurdu', 'Hiçbir şey değişmezdi'], 'Delik araları değişir. Hazır deliklere uymaz, büküme yaklaşan delik de parçayı zayıflatır.'),
      END(),
    ],
    extra: (m) => {
      const o = [], d = m[9] - ASKI.C;
      if (m[3] > 0 && m[4] > m[3]) o.push(`İki deliğin arası ${mm(m[4] - m[3])}. Duvardaki dübelleri bu ölçüye göre del.`);
      if (d > 1.5) o.push(`Kanca resimdekinden ${mm(d)} uzun. Köşelerde metal uzadığı için artan boy <b>kancada</b> kalır. İstersen kesip eğele.`);
      else if (d < -1.5) o.push(`Kanca resimdekinden ${mm(-d)} kısa. Sırt ya da taban uzun kalmış olabilir.`);
      return o.map((x) => `<span class="fy-s">${x}</span>`).join('');
    },
    why: 'Noktanın kaymasından, çizginin çeneden yukarıda kalmasından ve bükülürken metalin uzamasından. 1–2 mm normaldir.',
    learn: 'Önce delinir, sonra bükülür. Bükülmüş parça mengeneye düz bağlanmaz, delik eğri açılır.',
    after: 'Askıya bir kablo demeti as. Kablo keskin kenara değiyor mu?',
  },
  2: {
    title: 'Kablo Sıkıştırma Aparatı', short: 'İki parça, dört büküm, M4 cıvata',
    amac: 'Kabloyu iki metal parça arasında tutan aparatı yapıp cıvatayla birleştirmek.',
    malzeme: ['Lama 140 × 20 × 2 mm', 'Matkap, 4,5 mm metal ucu', 'Mengene', 'El testeresi', 'Düz ve yuvarlak eğe, 120 zımpara', 'Çizecek, nokta, çekiç', 'Plastik tokmak', '2 M4 cıvata, somun', '7 mm anahtar', 'Kumpas, gönye', '16 mm takoz', '11–12 mm çapında kablo'],
    warn: KKD, tab: 'Yap', start: 'Yapmaya başla', ver: 2, inputs: [],
    resim: [['Üst parça, açık hâli', () => ustAcik(), 'Lama 2 mm kalınlığındadır. Büküm çizgileri <b>sol uçtan</b> ölçülür.'], ['Alt parça', altParca, 'Bükülmez, düz kalır.'], ['Bitmiş hâli', aparatBitmis, 'Yandan görünüş. Kanal kablonun çapından biraz alçaktır, cıvata sıkılınca kablo <b>kaymaz</b>.']],
    rows: (_, g, v = APARAT) => [
      list('Hazırlan', 'Hazırlık', 'Üst parça kabloyu sarar, alt parça kapatır.', () => clampFig({ alt: 1, kablo: 1, civata: 1 }), ['Gözlüğüm ve önlüğüm takılı', 'Lamanın boyunu ölçtüm', 'Cıvatalar somunlara uyuyor', 'Ölçülü resmi inceledim']),
      list('İkiye kes', 'Kesme', 'Testere yaklaşık <b>1 mm</b> yer. Önce 77 mm’lik parçayı kes, 60 mm’yi <b>kesilen uçtan</b> yeniden ölç.', aparatKes, ['Kesim çizgilerini gönyeyle çizdim', 'Çizgi mengene çenesine yakın', 'Eldivenim takılı, yavaş kestim', 'Kesilen uçları eğeledim']),
      size('Uzun parça', 'Z', 'Uzun', 'Eğelenmiş parçayı uçtan uca ölç.', () => plate(230, 44, 'Uzun parça', '', STEEL), v.L1, 1.5, 'Testere payı ya da fazla eğeleme olabilir.'),
      size('Kısa parça', 'Z', 'Kısa', 'Öbür parçayı da ölç.', () => plate(172, 44, 'Kısa parça', '', STEEL), v.L2, 1.5, 'Testere payı ya da fazla eğeleme olabilir.'),
      list('Üst parçayı del', 'Üst delik', 'Bükmeden önce <b>yalnız uzun parçayı</b> 4,5 mm uçla del. M4 cıvata bu delikten rahat geçer.', () => ustAcik({ d: 1 }), DRILL),
      list('Üst parçayı bük', 'Bükme', 'Önce ortadaki iki çizgiyi (30 ve 47) <b>16 mm takozun</b> üstünde bük. Takoz içindeyken mengeneye bağla, 21 ve 56’dan dışa doğru bük. Plastik <b>tokmak</b> kullan.', () => ustAcik({ b: 1 }), ['Dört büküm çizgisini de çizdim', '30 ve 47’yi takozun üstünde büktüm', '21 ve 56’yı dışa doğru büktüm', 'Kanalın yüksekliği yaklaşık 12 mm', 'İki kenar aynı hizada, düz duruyor']),
      size('Kanalın genişliği', 'Z', 'Kanal', 'Kanalı <b>dıştan dışa</b> ölç.', () => clampFig({ m: 'K' }), v.K, 2, 'Orta büküm çizgilerinin arasını kontrol et.'),
      list('Alt parçayı del', 'Alt delik', 'Ölçerek değil, <b>üst parçayı şablon</b> yaparak işaretle.', () => clampFig({ alt: 1 }), ['Üst parçayı alttakinin üstüne koydum', 'Delik yerlerini içinden çizdim', 'Nokta vurdum', 'Eldivensiz, mengenede deldim', 'Çapakları aldım']),
      size('Üst parçada iki delik arası', 'Z', 'Üst ara', 'İki deliğin <b>aynı yandaki kıyıları</b> arasını ölç. Merkezden merkeze ölçüyle aynıdır.', () => gapFig(1), v.D, 2, 'Büküm çizgileri kaymış olabilir. Alt parçayı üsttekinden işaretlersen yine birleşirler.'),
      size('Alt parçada iki delik arası', 'Z', 'Alt ara', 'Aynı yerlerden ölç. Üst parçayla <b>aynı</b> çıkmalı.', () => gapFig(2), g(8, 'Z'), 0.5, 'İki cıvata birden geçmez. Deliği yuvarlak eğeyle biraz genişlet.'),
      list('Birleştir', 'Montaj', 'Kabloyu kanala koy, cıvataları tak.', () => clampFig({ alt: 1, kablo: 1, civata: 1 }), ['M4 cıvata deliklerden geçti', 'Somunları 7 mm anahtarla sıktım', 'Kablo kaymıyor, yalıtkanı ezilmiyor', 'Keskin kenar kabloya değmiyor']),
      see('Ağaç vidası olur mu?', 'Yorum', 'Bu iki parça ağaç vidasıyla birleşir mi?', () => clampFig({ alt: 1, civata: 1 }), ['Hayır, metale tutunmaz', 'Evet, daha sağlam olur', 'Evet, uzun olursa'], 'Ağaç vidası ahşaba tutunur. İnce metalde tutunacak yer bulamaz, somunla da sıkılmaz.'),
      END(),
    ],
    extra: (m) => {
      const o = [], v = APARAT, a = m[2] + m[3];
      if (a > 0) o.push(`İki parçanın toplamı ${mm(a)}.${a < v.L1 + v.L2 ? ` İstenenden ${mm(v.L1 + v.L2 - a)} az: testere ve eğe bu kadarını aldı.` : ''}`);
      if (m[8] > 0 && Math.abs(m[8] - v.D) > 1) o.push(`Resimde delik arası ${mm(v.D)}, sende ${mm(m[8])}. Köşelerde metal uzadığı için delikler biraz kayar. Önemli olan <b>iki parçanın aynı</b> olması.`);
      return o.map((x) => `<span class="fy-s">${x}</span>`).join('');
    },
    why: 'Testerenin yediği paydan, büküm çizgisinin kaymasından ve köşelerde metalin uzamasından.',
    learn: 'Üst üste gelecek delikler ayrı ayrı ölçülmez. Biri delinir, öbürü ondan işaretlenir.',
    after: 'Kabloyu hafifçe çek. Kayıyorsa cıvataları biraz daha sık, yalıtkanı ezme.',
  },
  3: {
    title: 'Havya Altlığı', short: 'Ahşap taban, sac altlık, lama tutucu',
    amac: 'Ahşap, sac ve lamayı birleştirip sıcak havyanın güvenle duracağı bir altlık yapmak.',
    malzeme: ['Ahşap 200 × 100 × 20 mm', 'Sac 80 × 80 × 1 mm', 'Lama 120 × 20 × 3 mm', 'Matkap, 4 mm metal ucu', '2,5 mm kılavuz uç', 'Mengene', 'El testeresi, ahşap testeresi', 'Teneke makası', 'Düz, yuvarlak ve üçgen eğe, 120 zımpara', 'Çizecek, nokta, çekiç', '6 sunta vidası, 3,5 × 16', 'Vidaya uygun tornavida', 'Gönye, açıölçer', 'Maske'],
    warn: `${KKD} Ahşap zımparalarken <b class="in">maske tak</b>.`, tab: 'Yap', start: 'Yapmaya başla', ver: 2, inputs: [],
    resim: [['Ahşap taban', () => tabanFig(), 'Kalınlığı 20 mm.'], ['Sac', sacFig, 'Kalınlığı 1 mm. Dört köşe deliği de kenarlardan <b>8 mm</b> içeridedir.'], ['Lama, açık hâli', () => lamaAcik(), 'Kalınlığı 3 mm. Ölçüler <b>delikli uçtan</b> başlar. V yuva 12 mm derindir, ağzı 16 mm’dir.'], ['Yerleşim, üstten', () => tabanFig({ s: 1, l: 1 }), 'Sac, tabanın sol kenarından, üstten ve alttan <b>10 mm</b> içeridedir. Lamanın ayağı sol kenardan <b>15 mm</b> içeridedir. Delikli ucu sola bakar, lama <b>sağa</b> doğru yatar.'], ['Bitmiş hâli', altlikBitmis, 'Yandan görünüş. Havya V yuvaya oturur, sapı tabana yaslanır. Ölçüler 30–40 W kalem havya içindir.']],
    rows: (_, g, v = ALTLIK) => [
      list('Hazırlan', 'Hazırlık', 'Üç parça yapıp birleştireceksin.', () => standFig({ m: 'parca' }), ['Gözlüğüm ve önlüğüm takılı', 'Üç malzemeyi de ölçtüm', 'Vidalar tabanı delip geçmeyecek boyda', 'Ölçülü resmi inceledim']),
      list('Tabanı kes', 'Taban', 'Ahşap için <b>iri dişli</b> ahşap testeresi kullan.', () => tabanFig(), ['Kesim çizgisini gönyeyle çizdim', 'Parçayı sıkıca bağladım', 'Kestim, köşeleri yuvarlattım', 'Damar yönünde zımparaladım']),
      size('Tabanın boyu', 'Z', 'Boy', 'Uzun kenarı ölç.', () => plate(210, 86, 'Boy', 'En', WOOD), v.H, 2, 'Yeniden ölç. Kısa kaldıysa altlık yine kullanılır, farkı not et.'),
      size('Tabanın eni', 'Z', 'En', 'Kısa kenarı ölç.', () => plate(210, 86, 'Boy', 'En', WOOD), v.W, 2, 'Yeniden ölç. Sac bu ene sığıyor mu?'),
      list('Sacı kes', 'Kesme', 'Sacı teneke makasıyla kes. Kenarı <b>bıçak gibi</b> keskindir.', sacFig, ['Eldivenim takılı', 'Çizginin dışından kestim', 'Köşeleri eğeyle yuvarlattım', 'Kenarların çapağını aldım']),
      size('Sacın kenarı', 'Z', 'Sac', 'Bir kenarını ölç.', () => plate(104, 92, 'Kenar', '', STEEL), v.S, 1.5, 'Öbür kenarı da ölç, sac kare mi?'),
      list('Sacı ve lamayı del', 'Delme', 'Önce lamayı del. Lamanın delikli ucunu sacın sol kenarından <b>5 mm</b> içeriye, üst ve alt kenarın tam ortasına koy. İki deliği de saca çiz, sonra sacı del. Sacı alttan <b>tahtayla destekle</b>, ince sac uca takılıp döner.', () => lamaAcik({ d: 1 }), ['Lamada 10 ve 28 mm’ye nokta vurdum', 'Sacın köşelerinde 8 mm içeriye nokta vurdum', 'Lamanın deliklerini saca çizdim', ...DRILL.slice(1)]),
      list('Havya yuvasını aç', 'Yuva', 'Lamanın ucuna <b>V</b> biçiminde yuva kes. Havya buraya oturacak.', () => lamaAcik({ v: 1 }), ['V’yi çizdim: ağzı 16, derinliği 12 mm', 'Testereyle iki yandan kestim', 'Dibini üçgen eğeyle düzelttim']),
      list('Lamayı bük', 'Bükme', 'Delikli ucu ayak olacak, onu mengeneye bağla. Dik duran ucu <b>60°</b> yatana kadar küçük küçük vur. 90°’ye kadar bükme: lama ayağın <b>dışına</b> doğru yatmalı, vidaların üstü açık kalmalı.', () => lamaAcik({ b: 1 }), ['Büküm çizgisini 40 mm’ye çizdim', 'Çizgi çenenin üst kenarında', 'Çeneye yakın yerden vurdum, 60° yatırdım', 'Vida deliklerinin üstü açık']),
      size('Ayağın boyu', 'Z', 'Ayak', 'Delikli ucu <b>dıştan</b> ölç.', () => standFig({ m: 'ayak' }), v.F, 2, 'Büküm çizgisi çenenin kenarında mıydı?'),
      size('Lamanın açısı', 'Q', 'Açı', 'Ayağı masaya düz koy. Açıölçerle <b>masa ile lama</b> arasını ölç.', () => standFig({ m: 'aci' }), v.q, 5, 'Mengenede küçük vuruşlarla düzelt. Açıp yeniden bükme.'),
      list('Birleştir', 'Montaj', 'Önce sacı köşelerinden, sonra tutucuyu ayağından vidala.', () => tabanFig({ s: 1, l: 1 }), ['Sacı kenarlardan 10 mm içeri koydum', 'Vida yerlerini sacın deliklerinden çizdim', 'Vidadan ince kılavuz delik açtım', 'Vidaları dik sıktım', 'Vida ucu tabanın altından çıkmadı']),
      list('Soğuk havyayla dene', 'Deneme', 'Havyanın fişi <b>takılı değilken</b> yerine koy.', () => standFig({ hav: 1 }), ['Havya V yuvada duruyor, kaymıyor', 'Ucu ahşaba değmiyor', 'Altlık devrilmiyor', 'Kablosu sıcak uca değmiyor']),
      see('Açı küçük olsaydı', 'Yorum', 'Lama daha yatık bükülseydi ne olurdu?', () => standFig({ hav: 1 }), ['Altlık hafiflerdi', 'Sıcak uç tabana yaklaşırdı', 'Hiçbir şey değişmezdi'], 'Lama yattıkça V yuva alçalır. Sıcak uç ahşaba yaklaşır, yanık tehlikesi artar.', 2),
      END(),
    ],
    extra: (m) => {
      const o = [];
      if (m[3] > 0 && m[5] > 0) o.push(m[3] > m[5] ? `Sacın üstünde ve altında toplam ${mm(m[3] - m[5])} ahşap kalıyor. İki yana <b>eşit</b> paylaştır.` : 'Sac tabandan geniş. <b>Keskin kenar dışarı taşmasın.</b>');
      if (m[10] > 0 && m[9] > 0 && m[9] < ALTLIK.L) o.push(`Tutucunun ucu sacdan yaklaşık ${mm(Math.round((ALTLIK.L - m[9]) * Math.sin(m[10] * Math.PI / 180)))} yukarıda.`);
      return o.map((x) => `<span class="fy-s">${x}</span>`).join('');
    },
    why: 'Testerenin ve eğenin aldığı paydan, bükülürken metalin uzamasından ve açının geri yaylanmasından.',
    learn: 'Sac ısıyı ahşaptan uzak tutar, lama sıcak ucu yukarıda taşır. İkisi birlikte yanığı ve yangını önler.',
    after: 'Öğretmeninle birlikte havyayı ısıt, altlıkta 5 dakika beklet. Ahşap ısınıyor mu?',
  },
};
