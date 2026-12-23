// 2. öğrenme birimi föyleri (satır yapısı foy.js içinde anlatılıyor)
import { num } from './util.js';
import { pic, t, line } from './topics-solder.js';
import { caliper, vernier, toolFig } from './topics-uzun.js';
import { micro, scaleM, wire } from './topics-mikro.js';
import { tacho, sound, therm } from './topics-cihaz.js';

const EDGE = '#59646b', DARK = '#2c3033', HOT = '#d0473a', BL = '#1f62a8', YE = '#f2b632';
const list = (n, s, how, fig, items) => [n, 'K', 1, s, how, fig, items];
const see = (n, s, how, fig, opts, bad, ok = 1) => [n, 'G', ok, s, how, fig, opts, { bad }];
const free = (n, kind, s, how, fig, o) => [n, kind, 0, s, how, fig, '', { free: 1, ...o }];
const r2 = (x) => Math.round(x * 100) / 100;
// Önceki ölçüye göre aralık; önceki ölçü yoksa karşılaştırma yapılmaz
const near = (n, kind, s, how, fig, a, lo, hi, far) => [n, kind, NaN, s, how, fig, '', a > 0 ? { range: [r2(a + lo), r2(a + hi)], dig: 5, far } : {}];

/* ---------- Şekiller ---------- */
const add = (svg, x) => svg.replace('</svg>', `${x}</svg>`);
const screw = () => add(caliper(60, ''), `<rect x="66" y="136" width="12" height="28" rx="3" fill="#8d979c" stroke="${EDGE}" stroke-width="2"/><rect x="78" y="143" width="48" height="14" fill="#c3cbcf" stroke="${EDGE}" stroke-width="2"/>${[84, 92, 100, 108, 116].map((x) => `<path d="M${x} 157l5 -14" stroke="${EDGE}" stroke-width="1.500"/>`).join('')}`);
const area = () => pic(320, 168, `<rect x="62" y="18" width="200" height="108" fill="#e9e2d0" stroke="${DARK}" stroke-width="4"/>${line('M62 144H262M62 137V151M262 137V151', HOT, 2.5)}${line('M42 18V126M35 18H49M35 126H49', BL, 2.5)}${t(162, 162, 'Boy', 'middle', 15)}${t(24, 77, 'En', 'middle', 15)}${t(162, 78, 'Alan = en × boy', 'middle', 16)}`, 'Atölyenin eni, boyu ve alanı');
// Lamba solda, sensör d santimetre uzakta
const luxAt = (d) => { const x = 54 + d * 4.3, h = 8 + d * 0.9; return pic(320, 150, `<path d="M44 62L${x} ${62 - h}V${62 + h}Z" fill="#ffe9a0"/><path d="M10 54h18v16H10z" fill="#8d979c"/><circle cx="40" cy="62" r="15" fill="#ffd84a" stroke="#c79a1a" stroke-width="2"/><rect x="${x + 8}" y="38" width="16" height="48" rx="5" fill="${DARK}"/><path d="M${x + 8} 46Q${x - 8} 62 ${x + 8} 78Z" fill="#fff" stroke="${EDGE}" stroke-width="2"/>${line(`M44 112H${x}M44 105V119M${x} 105V119`, HOT, 2.5)}${t((44 + x) / 2, 140, `${d} cm`, 'middle', 17)}`, `Sensör lambadan ${d} santimetre uzakta`); };
const D = [10, 20, 30, 40, 50];
// p: [uzaklık, lüks]
const graph = (p) => {
  const top = Math.max(...p.map((x) => x[1])), X = (d) => 44 + d * 5, Y = (e) => 150 - (e / top) * 114;
  return pic(320, 190, `${[0.5, 1].map((k) => `<path d="M44 ${150 - k * 114}H306" stroke="#d5cfbf" stroke-width="1.500"/>`).join('')}${line('M44 16V150H308', DARK, 2.5)}${line(`M${p.map(([d, e]) => `${X(d)} ${Y(e)}`).join('L')}`, BL, 3)}${p.map(([d, e]) => `<circle cx="${X(d)}" cy="${Y(e)}" r="5.500" fill="${YE}" stroke="${DARK}" stroke-width="2"/>${t(X(d) + 8, Y(e) - 8, Math.round(e), d > 40 ? 'middle' : 'start', 13)}`).join('')}${D.map((d) => t(X(d), 168, d, 'middle', 13)).join('')}${t(38, 20, 'lx', 'end', 13)}${t(306, 186, 'Uzaklık (cm)', 'end', 13)}`, 'Uzaklığa göre aydınlık grafiği');
};

/* ---------- Föyler ---------- */
const mate = (n, s, fig, a, i) => near(n, 'Z', s, `Aynı yeri şimdi <b>arkadaşın</b> ölçsün. Senin ölçtüğünü${i ? '' : ' ona'} söyleme.`, fig, a, -0.1, 0.1, 'İkiniz de yeniden ölçün. Çeneler dik mi, verniyer doğru okundu mu?');
export const UYG2 = {
  1: {
    title: 'Uzunluk Ölçümü', short: 'Atölyenin eni, boyu ve alanı; şerit ve lazer metre',
    amac: 'Atölyenin enini ve boyunu iki ayrı metreyle ölçüp sonuçları karşılaştırmak, alanı bulmak.',
    malzeme: ['Şerit metre', 'Lazer metre', 'Kâğıt, kalem'],
    warn: 'Lazeri <b class="in">göze tutma</b>. Ölçtüğün yolda çanta ve kablo bırakma, takılırsın.',
    inputs: [], rows: (v, g) => [
      list('Metreni kontrol et', 'Kontrol', 'Ölçmeden önce şerit metreye bak.', () => toolFig('ser'), ['Kancası yerinde', 'Şeridi bükülmemiş', 'Kilidi tutuyor', 'Ölçeceğim yol boş']),
      free('Şeritle en', 'U', 'En, şerit', 'Arkadaşın ucu duvara dayasın. Şeridi <b>gergin ve düz</b> tut. Metre olarak yaz: 6,25 gibi.', () => toolFig('ser')),
      free('Şeritle boy', 'U', 'Boy, şerit', 'Şerit yetmezse yere <b>işaret koy</b>, kaldığın yerden sürdür. Parçaları topla.', () => toolFig('ser')),
      ['Lazerle en', 'U', g(1, 'U'), 'En, lazer', 'Cihazın <b>arkasını</b> duvara daya, ışığı karşı duvara dik tut.', () => toolFig('laz', '- -'), '', { tol: [1, 3], exp: 'Şerit metre', bad: 'Fark büyük. Cihazın arkası duvarda mı, şerit düz müydü?' }],
      ['Lazerle boy', 'U', g(2, 'U'), 'Boy, lazer', 'Aynısını boy için yap.', () => toolFig('laz', '- -'), '', { tol: [1, 3], exp: 'Şerit metre', bad: 'Fark büyük. İşaret koyduğun yeri ve toplamayı kontrol et.' }],
      ['Alan', 'S', g(3, 'U') * g(4, 'U'), 'Alan', 'Lazerle bulduğun eni ve boyu <b>çarp</b>.', area, 'En × boy', { tol: [1, 3], lbl: 'Bulduğun alan', ph: 'Çarpımın sonucu', bad: 'Çarpmayı yeniden yap. Virgülün yerine bak.' }],
      see('Hangisi büyük çıkar?', 'Sarkma', 'Şerit metre ortadan sarkarsa ölçü nasıl çıkar?', () => toolFig('ser'), ['Büyük', 'Küçük', 'Aynı'], 'Sarkan şerit daha uzun bir yol izler. Ölçü büyük çıkar.'),
    ],
    extra: (m) => (m[1] > 0 && m[3] > 0 ? `<span>En için iki ölçü arasında <b>${num(Math.abs(m[1] - m[3]) * 100, 3)} cm</b> fark var.</span>${m[2] > 0 && m[4] > 0 ? `<span class="fy-s">Boy için fark <b>${num(Math.abs(m[2] - m[4]) * 100, 3)} cm</b>.</span>` : ''}` : ''),
    why: 'Şeridin sarkmasından, eğik tutulmasından ve işaret koyarken kaymasından.',
    learn: 'Uzun mesafede lazer metre hem hızlıdır hem de sarkma hatası yapmaz. Kısa parçada şerit metre yeter.',
    after: 'Tavan yüksekliğini lazerle ölç. Cihazı yere koyup ışığı yukarı tut.',
  },
  2: {
    title: 'Kumpasla Ölçme', short: 'Uzunluk, dış çap, delik çapı ve derinlik',
    amac: 'Bir vidanın ve bir deliğin ölçülerini kumpasla almak, arkadaşının ölçümüyle karşılaştırmak.',
    malzeme: ['Kumpas', 'Vida', 'Delikli parça', 'Temiz bez'],
    warn: 'Kumpasın uçları <b class="in">sivridir</b>, cebine koyma. Dönen parça ölçülmez.',
    inputs: [], rows: (v, g) => [
      list('Kumpası hazırla', 'Kontrol', 'Çeneleri sil, kapat ve ışığa tut.', () => caliper(0, ''), ['Hassasiyetine baktım: 0,05 ya da 0,02 mm', 'Çeneler temiz', 'Kapalıyken ışık sızmıyor', 'Kapalıyken 0 gösteriyor', 'Vidası gevşek, rahat kayıyor']),
      see('Okumayı hatırla', 'Okuma', 'Bu kumpas kaç mm gösteriyor?', () => vernier({ p: 0.05, a: 12, k: 7 }), ['12,07 mm', '12,35 mm', '13,35 mm'], 'Önce verniyerin 0’ının solundaki tam mm: 12. Sonra tam çakışan çizgi: 0,35.', 2),
      free('Vidanın boyu', 'Z', 'Vida boyu', 'Vidayı <b>dış çenelerin</b> arasına uzunlamasına al.', screw),
      free('Vidanın çapı', 'Z', 'Vida çapı', 'Dişli kısmı çenelerin arasına <b>dik</b> al, hafifçe sık.', () => caliper(26, '', 'dis')),
      free('Deliğin çapı', 'Z', 'Delik çapı', '<b>İç çeneleri</b> deliğe sok, açabildiğin kadar aç. En büyük değeri yaz.', () => caliper(44, '', 'ic')),
      free('Deliğin derinliği', 'Z', 'Derinlik', 'Gövdenin ucunu yüzeye daya, <b>kılıcı</b> dibe değene kadar uzat.', () => caliper(44, '', 'der')),
      mate('Arkadaşın: vida boyu', 'Boy, 2.', screw, g(2, 'Z'), 0),
      mate('Arkadaşın: vida çapı', 'Vida, 2.', () => caliper(26, '', 'dis'), g(3, 'Z'), 1),
      mate('Arkadaşın: delik çapı', 'Delik, 2.', () => caliper(44, '', 'ic'), g(4, 'Z'), 1),
      mate('Arkadaşın: derinlik', 'Derin, 2.', () => caliper(44, '', 'der'), g(5, 'Z'), 1),
    ],
    extra: (m) => { if (!(m[3] > 0 && m[4] > 0)) return ''; const d = m[4] - m[3]; return d > 0 ? `<span>Delik vidadan <b>${num(d, 3)} mm</b> geniş. Vida bu delikten <b>geçer</b>.</span>` : '<span>Delik vidadan geniş değil. Vida bu delikten <b>geçmez</b>.</span>'; },
    why: 'Çenelerin eğik durmasından, farklı güçte sıkmaktan ve verniyerde yan çizgiyi okumaktan.',
    learn: 'İki kişi aynı yeri ölçüp 0,1 mm içinde kalıyorsa ölçü güvenilirdir.',
    after: 'Bir direncin ya da kondansatörün bacak çapını ölç.',
  },
  3: {
    title: 'Mikrometreyle Tel Çapı Ölçme', short: 'Bobin telini emayeli ve emayesiz ölçme',
    amac: 'İki bobin telinin çapını emayeli ve emayesi kazınmış ölçüp emayenin kalınlığını bulmak.',
    malzeme: ['Mikrometre', 'İki farklı bobin teli', 'İnce zımpara', 'Temiz bez'],
    warn: 'Tel parçaları <b class="in">batar</b>, gözüne sıçrayabilir. Gözlüğünü tak, uçları yere atma. Zımpara tozunu üfleme, bezle sil.',
    inputs: [], rows: (v, g) => {
      const bare = (n, s, a) => near(n, 'Z', s, 'Bakırın göründüğü yeri ölç. Yine <b>cırcırla</b> sık.', () => micro(14, 'cir', 1), a, -Math.min(0.12, a * 0.4), -0.01, 'Emaye kazınınca çap biraz küçülmeli. Emaye tam çıktı mı, bakır fazla mı gitti? Yeniden ölç.');
      return [
        list('Mikrometreyi hazırla', 'Kontrol', 'Uçları sil, cırcırla kapat.', () => scaleM({ h: 0, k: 0 }, 4), ['Uçlar temiz', 'Cırcır sesi geldi', 'Kapalıyken 0 gösteriyor', 'Kilit açık']),
        see('Okumayı hatırla', 'Okuma', 'Bu mikrometre kaç mm gösteriyor?', () => scaleM({ h: 5, k: 24 }), ['2,24 mm', '2,74 mm', '3,24 mm'], 'Altta 2’den sonra bir çizgi daha görünüyor: 0,50 ekle. 2 + 0,50 + 0,24.', 2),
        free('1. tel, emayeli', 'Z', 'Tel 1, emayeli', 'Düz bir yerini uçların arasına koy, <b>cırcırla</b> sık.', () => micro(16, 'cir', 1)),
        free('2. tel, emayeli', 'Z', 'Tel 2, emayeli', 'Öbür teli aynı şekilde ölç.', () => micro(22, 'cir', 1)),
        list('Emayeyi kazı', 'Kazıma', 'İki telin de ucunda 2 cm’lik yeri zımparala.', () => wire, ['Zımparayı hafif sürdüm', 'Teli çevirerek kazıdım', 'Her yanı bakır renginde', 'Tozu bezle sildim']),
        bare('1. tel, kazınmış', 'Tel 1, bakır', g(2, 'Z')),
        bare('2. tel, kazınmış', 'Tel 2, bakır', g(3, 'Z')),
      ];
    },
    extra: (m) => [[1, 2, 5], [2, 3, 6]].filter(([, a, b]) => m[a] > m[b] && m[b] > 0).map(([n, a, b]) => `<span class="fy-s">${n}. telde emaye kalınlığı: (${num(m[a], 4)} − ${num(m[b], 4)}) / 2 = <b>${num((m[a] - m[b]) / 2, 2)} mm</b></span>`).join(''),
    why: 'Uçta kalan tozdan, teli eğik koymaktan ve cırcır yerine tamburla sıkmaktan.',
    learn: 'Emaye çok incedir ama sarımların birbirine değmesini önler. Bobin sararken lehimlenecek uçlar dışında kazınmış yer bırakılmaz.',
    after: 'Aynı teli üç ayrı yerinden ölç. Çap her yerde aynı mı?',
  },
  4: {
    title: 'Lüksmetreyle Aydınlık Ölçme', short: '10–50 cm arası beş ölçüm, kendi grafiğin',
    amac: 'Lambadan uzaklaştıkça aydınlığın nasıl azaldığını ölçüp grafiğini görmek.',
    malzeme: ['Lüksmetre', 'LED lamba', 'Lambayı sabitlemek için ayak ya da mengene', 'Cetvel ya da şerit metre'],
    warn: 'Lambaya <b class="in">yakından bakma</b>. Duya dokunma, lambayı enerjisi kesikken tak.',
    inputs: [], rows: () => [
      list('Düzeni kur', 'Hazırlık', 'Lambayı sabitle. Sensör hep lambanın <b>tam karşısında</b> olacak.', () => luxAt(30), ['Birim LUX seçili', 'Oda karartıldı', 'Lamba birkaç dakikadır yanıyor', 'Gölgem sensöre düşmüyor']),
      ...D.map((d, i) => free(`${d} cm uzakta`, 'Y', `${d} cm`, i ? `Sensörü <b>${d} cm</b>’ye çek. Işığa dik tut.` : 'Sensörü lambadan <b>10 cm</b> uzağa koy. Ekranda x10 ya da x100 varsa <b>çarpıp</b> yaz.', () => luxAt(d))),
      see('Sonuç ne diyor?', 'Yorum', 'Uzaklaştıkça aydınlık nasıl değişti?', () => luxAt(50), ['Arttı', 'Önce hızlı azaldı', 'Hep eşit azaldı'], 'Sayılarına yeniden bak: ilk 10 cm’deki düşüş, son 10 cm’dekinden çok daha büyük olmalı.', 2),
    ],
    extra: (m) => {
      const p = D.map((d, i) => [d, m[i + 1]]).filter((x) => x[1] > 0), up = p.find((x, i) => i && x[1] >= p[i - 1][1]);
      if (p.length < 2) return '';
      return `<b>Senin grafiğin</b><div class="figure ld-fig">${graph(p)}</div>${up ? `<span><b>${up[0]} cm</b> ölçümü öncekinden küçük çıkmalıydı. Çarpanı ve gölgeni kontrol et.</span>` : m[2] > 0 && m[4] > 0 ? `<span>Uzaklık 20 cm’den 40 cm’ye çıkınca aydınlık <b>${num(m[2] / m[4], 2)} kat</b> azaldı. Küçük lambada 4 kata yakın olur.</span>` : ''}`;
    },
    why: 'Odadaki öbür ışıklardan, duvardan yansımadan ve sensörün eğik durmasından. Lamba küçük bir nokta olmadığı için çok yakında kural tam tutmaz.',
    learn: 'Masan karanlıksa lambayı biraz yaklaştırmak, daha güçlü lamba almaktan çok işe yarayabilir.',
    after: 'Lambayı kapat, odanın ışığını aç, kendi masanı ölç. Uygulama atölyesi için en az 500 lx gerekir.',
  },
  5: {
    title: 'Motorda Devir, Ses ve Sıcaklık', short: 'Takometre, desibelmetre ve termometreyle',
    amac: 'Çalışan bir asenkron motorun devrini, sesini ve sıcaklığını ölçmek.',
    malzeme: ['Asenkron motor', 'Takometre', 'Yansıtıcı bant', 'Desibelmetre', 'Kızılötesi termometre', 'İş gözlüğü', 'Kulaklık', 'İşaretleme kalemi'],
    warn: 'Motoru <b class="in">yalnız öğretmenin</b> bağlar ve çalıştırır. Dönen mile yaklaşma. Saçını topla, kolunu ilikle, eldiven takma.',
    hv: 'Motor şebekeye bağlı. <b>Mile ve klemense dokunma.</b>',
    inputs: [['n', 'P', 'd/dk', '1420', 'Motorun etiketindeki devir']],
    rows: (v) => [
      list('Motor dururken', 'Hazırlık', 'Enerji kesikken bandı yapıştır. Gövdede <b>boyalı, mat</b> bir noktayı kalemle işaretle.', () => tacho('0', 1, { beam: 0 }), ['Enerji kesik, mil duruyor', 'Öğretmenim topraklamayı ve klemens kapağını kontrol etti', 'Tek bant yapıştırdım', 'Sıcaklık noktasını işaretledim', 'Motor yere sabit', 'Saçım toplu, kolum ilikli', 'Gözlüğüm takılı']),
      free('Sıcaklık, başta', 'O', 'Başta', 'Motor çalışmadan <b>işaretlediğin noktayı</b> ölç.', () => therm('--')),
      ['Devir', 'P', v.n, 'Devir', 'Öğretmenin motoru çalıştırsın. Devir sabitlenince ışığı banda <b>dik</b> tut.', () => tacho('---', 1, { spin: 1 }), '', { tol: [5, 10], exp: 'Etiket', bad: 'Fark büyük. Tek bant mı var, ışık dik mi? Öyleyse motoru durdurt.' }],
      free('Ses', 'B', 'Ses', 'Motordan <b>1 metre</b> uzakta ölç. Öbür makineler kapalı olsun, kimse konuşmasın.', () => sound('---')),
      free('Sıcaklık, 10 dakika sonra', 'O', '10 dk sonra', '<b>İşaretlediğin noktayı</b> yeniden ölç.', () => therm('--')),
      list('İşi bitir', 'Bitiş', 'Öğretmenin enerjiyi kessin.', () => tacho('0', 1, { beam: 0 }), ['Enerji kesildi', 'Mil tamamen durdu', 'Bandı çıkardım', 'Aletleri kapatıp yerine koydum']),
    ],
    extra: (m) => {
      const o = [];
      if (m[1] > 0 && m[4] > 0) o.push(m[4] > m[1] ? `Motor 10 dakikada <b>${num(m[4] - m[1], 3)} °C</b> ısındı.` : 'Motor ısınmamış görünüyor. <b>Aynı noktayı</b> ölçtün mü?');
      if (m[3] > 0) o.push(m[3] >= 85 ? 'Ses <b>85 dB(A) ya da üstünde</b>: yanında kulaklık takılır.' : m[3] >= 80 ? 'Ses 80 dB(A) ile 85 dB(A) arasında: uzun çalışmada <b>kulaklık hazır</b> bulunmalı.' : 'Ses 80 dB(A) altında: kulaklık <b>zorunlu değil</b>.');
      return o.map((x) => `<span class="fy-s">${x}</span>`).join('');
    },
    why: 'Devir, motorun yüküne ve şebeke gerilimine göre biraz değişir. Birkaç yüzde fark normaldir.',
    learn: 'Devri düşen, sesi artan ya da çok ısınan motor arızanın habercisidir. Bakımda bu üç değer yazılıp öncekiyle karşılaştırılır.',
    after: 'Sesi 2 metreden de ölç. Ne kadar azaldı? Açık alanda yaklaşık 6 dB azalır, kapalı atölyede daha az.',
  },
};
