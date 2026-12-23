// 2.3 Mikrometre, 2.4 Lüksmetre
import { $, shuffle } from './util.js';
import { mountTabs, mountMcq } from './topics-b6.js';
import { rows } from './topics-diode.js';
import { pic, t, line, stepper, bindStep } from './topics-solder.js';
import { deckOf, tabs, choose, pick } from './topics-vam.js';
import { example } from './topics-guc.js';

const fig = (s) => `<div class="figure ld-fig">${s}</div>`;
const EDGE = '#59646b', DARK = '#2c3033', HOT = '#d0473a', GR = '#1f8a4c', BL = '#1f62a8', OR = '#e07b1f', YE = '#f2b632', STEEL = '#cfd6da', CU = '#d98a3a';
const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const steps = (box, L, draw) => { const go = (i, f) => { box.innerHTML = stepper(L, i, draw, 'Baştan izle'); bindStep(box, i, L.length, go); if (f) $(f, box).focus({ preventScroll: true }); }; go(0); };
const no = (x, y, r = 10) => line(`M${x - r} ${y - r}L${x + r} ${y + r}M${x + r} ${y - r}L${x - r} ${y + r}`, HOT, 6);
const plain = (s) => s.replace(/<[^>]+>/g, '');
const d2 = (x) => x.toFixed(2).replace('.', ',');

/* ===================== Mikrometre ===================== */
const MP = {
  ors: ['Örs', 'Sabit uç. Parça buna <b>dayanır</b>.'],
  mil: ['Mil', 'Hareketli uç. Tambur çevrildikçe parçaya <b>yaklaşır</b>.'],
  kov: ['Kovan', 'Tam ve <b>yarım milimetre</b> buradan okunur.'],
  tam: ['Tambur', 'Çevrilen kısım. Bir çizgisi <b>0,01 mm</b>, bir turu 0,5 mm’dir.'],
  cir: ['Cırcır', 'Parçayı hep <b>aynı güçle</b> sıkar. Ses gelince dur.'],
  kil: ['Kilit', 'Mili <b>sabitler</b>, ölçü kaymaz.'],
};
// g: uçlar arası açıklık; k: vurgulanan parça; job: araya konan tel
function micro(g, k, job) {
  const c = (p, d = STEEL) => (k === p ? OR : d), S = `stroke="${EDGE}" stroke-width="2"`, x0 = 52, tx = 196 + g * 0.6;
  return pic(320, 172, `<path d="M18 46H40V80Q42 130 84 130Q122 130 124 80V46H152V82Q148 162 84 162Q20 162 18 82Z" fill="#5f7f92" stroke="#3d5563" stroke-width="2"/>
    <rect x="38" y="54" width="${x0 - 38}" height="16" fill="${c('ors')}" ${S}/>${job ? `<circle cx="${x0 + g / 2}" cy="62" r="${g / 2}" fill="${CU}" stroke="#8a4f17" stroke-width="2"/>` : ''}<rect x="${x0 + g}" y="55" width="${126 - x0 - g}" height="14" fill="${c('mil')}" ${S}/>
    <rect x="132" y="34" width="12" height="14" rx="3" fill="${c('kil', '#8d979c')}" ${S}/><rect x="152" y="46" width="70" height="32" fill="${c('kov')}" ${S}/>${line('M154 62H220', DARK, 1.500)}${Array.from({ length: 9 }, (_, i) => `<path d="M${158 + i * 5} 62v${i % 2 ? 7 : -9}" stroke="${DARK}" stroke-width="1.300"/>`).join('')}
    <path d="M${tx} 46L${tx + 12} 38H${tx + 62}V86H${tx + 12}L${tx} 78Z" fill="${c('tam', '#b4bec4')}" ${S}/>${[46, 53, 62, 71, 78].map((y) => `<path d="M${tx + 2} ${y}h9" stroke="${DARK}" stroke-width="1.300"/>`).join('')}${[24, 31, 38, 45, 52].map((x) => `<path d="M${tx + x} 40V84" stroke="#7b868c" stroke-width="2"/>`).join('')}
    <rect x="${tx + 62}" y="49" width="20" height="26" rx="3" fill="${c('cir', '#8d979c')}" ${S}/>${[67, 72, 77].map((x) => `<path d="M${tx + x} 51V73" stroke="#5c666b" stroke-width="1.500"/>`).join('')}`, job ? 'Mikrometreyle tel ölçümü' : 'Mikrometrenin parçaları');
}
// Okuma: h = kovanda görünen yarım milimetre sayısı, k = tambur çizgisi
const mv = (r) => r.h / 2 + r.k / 100;
// s: 1 tam mm, 2 yarım, 4 tambur işaretli
function scaleM(r, s = 0) {
  const v = mv(r), X = (m) => 24 + m * 16, x = X(v), Y = 92, full = Math.floor(r.h / 2);
  let a = `<rect x="0" y="50" width="${x + 4}" height="84" fill="${STEEL}" stroke="${EDGE}" stroke-width="2"/>${line(`M6 ${Y}H${x}`, DARK, 2)}`;
  for (let i = 0; i / 2 <= v + 1e-9; i++) { const up = i % 2 === 0, m = i / 2; a += `<path d="M${X(m)} ${Y}v${up ? (m % 5 ? -15 : -22) : 14}" stroke="${DARK}" stroke-width="2"/>`; if (up && m % 5 === 0) a += X(m) + 5 > x ? t(x - 3, 65, m, 'end', 14) : t(X(m), 65, m, 'middle', 14); }
  if (s & 1) a += line(`M${X(full)} ${Y}V74`, HOT, 4.5);
  if ((s & 2) && r.h % 2) a += line(`M${X(full + 0.5)} ${Y}V108`, BL, 4.5);
  a += `<path d="M${x} 34L${x + 34} 14H330V170H${x + 34}L${x} 150Z" fill="#b9c3c9" stroke="${EDGE}" stroke-width="2"/>`;
  for (let i = -4; i <= 4; i++) { const n = (r.k + i + 50) % 50, y = Y - i * 13, big = n % 5 === 0, on = i === 0 && (s & 4); a += `<path d="M${x + 1} ${y}h${big ? 24 : 15}" stroke="${on ? GR : DARK}" stroke-width="${on ? 4.5 : 1.800}"/>`; if (big) a += t(x + 42, y + 5, n, 'middle', 15); }
  if (s & 4) a += t(x + 78, Y + 6, `${r.k}`, 'middle', 22).replace(/fill="[^"]*"/, `fill="${GR}"`);
  return pic(320, 184, a, 'Mikrometrenin kovan ve tambur ölçeği');
}
const M0 = { h: 11, k: 28 };
const mEx = () => ({ h: rnd(1, 19), k: rnd(4, 46) });
const mSay = (r) => { const f = Math.floor(r.h / 2), y = r.h % 2; return `<ol><li>Üstte görünen son çizgi: <b>${f} mm</b>.</li><li>Altta ondan sonra çizgi ${y ? 'var: <b>0,50 mm</b> ekle' : 'yok: ekleme'}.</li><li>Tambur <b>${r.k}.</b> çizgide: ${d2(r.k / 100)} mm.</li></ol>${rows([['Topla', `${f}${y ? ' + 0,50' : ''} + ${d2(r.k / 100)}`], ['Ölçü', `${d2(mv(r))} mm`, 1]])}`; };
const MREAD = [
  ['Sıfırı kontrol et', 'Uçları temizle, cırcırla kapat. Tambur <b>0</b> göstermeli.', 'Göstermiyorsa öğretmenine söyle, ayarlanması gerekir.'],
  ['Tam milimetre', 'Kovanın <b>üstünde</b> görünen son çizgi: 5 mm.', 'Tambur çizginin üstünü kapattıysa o çizgi sayılmaz.'],
  ['Yarım milimetre', 'Kovanın <b>altında</b>, 5’ten sonra bir çizgi daha görünüyor: 0,50 ekle.', 'En çok yapılan hata bunu unutmaktır. Ölçü yarım milimetre küçük çıkar.'],
  ['Tambur', 'Yatay çizginin karşısındaki tambur çizgisi: <b>28</b>. Yani 0,28 mm.', 'Tamburdaki her çizgi 0,01 mm’dir.'],
  ['Topla', '5 + 0,50 + 0,28 = <b>5,78 mm</b>', 'Kumpas bu kadar ince ölçemez.'],
];
const mreadFig = (i) => scaleM(i ? M0 : { h: 0, k: 0 }, [4, 1, 2, 4, 7][i]);
const MDO = [
  ['Uçları temizle', 'Uçları ve teli <b>temiz bezle</b> sil.', 'Küçük bir toz bile 0,01 mm’yi değiştirir.', () => micro(30)],
  ['Teli yerleştir', 'Teli uçların <b>ortasına, dik</b> koy.', 'Tel eğik durursa çap büyük çıkar.', () => micro(30, '', 0).replace('</svg>', `<circle cx="67" cy="62" r="8" fill="${CU}" stroke="#8a4f17" stroke-width="2"/></svg>`)],
  ['Yaklaştır', 'Tamburu çevir, mil tele <b>yaklaşsın</b>.', 'Değmeden önce dur, kalanı cırcırla yap.', () => micro(22, 'tam', 0).replace('</svg>', `<circle cx="61" cy="62" r="8" fill="${CU}" stroke="#8a4f17" stroke-width="2"/></svg>`)],
  ['Cırcırla sık', '<b>Cırcırı</b> çevir. Tık sesi gelince dur.', 'Tamburla sıkarsan tel ezilir, çap küçük çıkar.', () => micro(16, 'cir', 1)],
  ['Kilitle, oku', '<b>Kilidi</b> kapat, sonra ölçüyü oku.', 'Teli çıkarmadan önce kilidi ve tamburu gevşet.', () => micro(16, 'kil', 1)],
];
const wire = pic(320, 168, `<circle cx="92" cy="74" r="56" fill="#8c2f1d"/><circle cx="92" cy="74" r="44" fill="${CU}"/><circle cx="234" cy="74" r="44" fill="${CU}"/>${line('M36 138H148M36 132V144M148 132V144', DARK, 2)}${line('M190 138H278M190 132V144M278 132V144', DARK, 2)}${t(92, 80, 'Bakır', 'middle', 16)}${t(234, 80, 'Bakır', 'middle', 16)}${t(92, 162, 'Emayeli 0,56 mm', 'middle', 15)}${t(234, 162, 'Bakır 0,50 mm', 'middle', 15)}`, 'Emayeli ve emayesi kazınmış bobin teli');
const mQ = (half) => () => { let r; do r = mEx(); while (r.h < 2 || (half !== undefined && r.h % 2 !== half)); const v = mv(r); return ['Mikrometre kaç mm gösteriyor?', `${d2(v)} mm`, [half ? v - 0.5 : v + 0.5, v + 1, v + 0.1].map((x) => `${d2(x)} mm`), `${Math.floor(r.h / 2)}${r.h % 2 ? ' + 0,50' : ''} + ${d2(r.k / 100)} = ${d2(v)} mm.`, scaleM(r)]; };
const mNext = deckOf(() => [
  mQ(1), mQ(1), mQ(0), mQ(0), mQ(1),
  ...Object.keys(MP).map((k) => () => ['Turuncu parçanın adı nedir?', MP[k][0], shuffle(Object.keys(MP).filter((x) => x !== k)).slice(0, 3).map((x) => MP[x][0]), plain(MP[k][1]), micro(26, k)]),
  () => ['Tambur tam bir tur dönerse mil kaç mm ilerler?', '0,5 mm', ['0,01 mm', '1 mm', '50 mm'], '50 çizgi × 0,01 mm = 0,5 mm.'],
  () => ['Parça neden cırcırla sıkılır?', 'Hep aynı güçle sıkmak için', ['Daha hızlı olsun diye', 'Mili kilitlemek için', 'Sıfırlamak için'], 'Fazla sıkılırsa parça ezilir, ölçü küçük çıkar.'],
  () => ['Emayeli tel 0,56 mm, emayesi kazınınca 0,50 mm. Bakırın çapı kaçtır?', '0,50 mm', ['0,56 mm', '0,06 mm', '0,53 mm'], 'Emaye yalıtkandır, bakırın çapına katılmaz.', wire],
  () => ['Bobin telinin çapı neden mikrometreyle ölçülür?', 'Tel ince, 0,01 mm önemlidir', ['Tel çok uzundur', 'Tel sıcaktır', 'Kumpas tele sığmaz'], 'Mikrometre kumpastan daha ince ölçer.'],
]);
export const MICROMETER_TOPIC = {
  id: 'mikrometre', title: 'Mikrometre', short: 'Cırcır, kovan ve tambur okuma, bobin teli',
  html: tabs([['par', 'Parçalar'], ['olc', 'Ölç'], ['oku', 'Oku'], ['orn', 'Örnek'], ['soru', 'Alıştırma']], 'mi'),
  mount: (el) => {
    choose($('#mipar', el), [['k', Object.entries(MP).map(([k, v]) => [k, v[0]])]], ([k], c) => `${c(0)}${fig(micro(26, k))}<p>${MP[k][1]}</p>`);
    steps($('#miolc', el), MDO, (i) => MDO[i][3]());
    $('#miolc', el).insertAdjacentHTML('afterend', `<h3>Emayeli tel</h3>${fig(wire)}<p>Bobin telinin üzerinde ince bir yalıtkan vardır: <b>emaye</b>. Bakırın çapını bulmak için emayeyi zımparala, sonra ölç.</p>${rows([['Emayeli', '0,56 mm'], ['Kazınmış', '0,50 mm', 1]])}`);
    steps($('#mioku', el), MREAD, mreadFig);
    example($('#miorn', el), { h: 14, k: 36 }, mEx, (r, o) => `<p>Mikrometre kaç mm gösteriyor?</p>${fig(scaleM(r, o ? 7 : 0))}${o ? mSay(r) : ''}`);
    mountMcq($('#misoru', el), mNext); mountTabs(el);
  },
};

/* ===================== Lüksmetre ===================== */
const LP = {
  sen: ['Sensör', 'Beyaz yüzü <b>ışığı algılar</b>. Parmağınla kapatma, kirletme.'],
  ekr: ['Ekran', 'Aydınlık düzeyini <b>lüks</b> (lx) olarak yazar.'],
  car: ['Çarpan', '<b>x10</b> ya da <b>x100</b> yanıyorsa ekrandaki sayıyı bununla çarp.'],
  lux: ['LUX / FC', 'Birimi seçer. Biz <b>LUX</b> kullanırız.'],
  hol: ['HOLD', 'Değeri ekranda <b>tutar</b>. Yeni ölçümden önce bir daha bas.'],
};
// Cihaz: n = ekrandaki sayı, m = çarpan yazısı
const meter = (n, m, k) => { const c = (p, d) => (k === p ? OR : d); return `<rect x="176" y="10" width="112" height="166" rx="14" fill="${YE}" stroke="${DARK}" stroke-width="3"/><rect x="188" y="24" width="88" height="58" rx="4" fill="${c('ekr', '#dfe8d8')}" stroke="${DARK}" stroke-width="2"/>${t(230, 60, n, 'middle', 26)}${m ? `<rect x="191" y="65" width="34" height="15" rx="3" fill="${k === 'car' ? OR : 'none'}"/>${t(208, 77, m, 'middle', 13)}` : ''}${t(262, 77, 'lx', 'middle', 13)}
  ${[['ON', 206, 106], ['LUX', 256, 106], ['HOLD', 206, 144], ['MAX', 256, 144]].map(([s, x, y]) => `<rect x="${x - 21}" y="${y - 13}" width="42" height="26" rx="6" fill="${(s === 'LUX' && k === 'lux') || (s === 'HOLD' && k === 'hol') ? OR : '#fff'}" stroke="${DARK}" stroke-width="2"/>${t(x, y + 5, s, 'middle', 12)}`).join('')}`; };
const sensor = (x, y, k) => `<rect x="${x - 32}" y="${y - 8}" width="64" height="22" rx="6" fill="${DARK}"/><path d="M${x - 20} ${y - 8}Q${x} ${y - 30} ${x + 20} ${y - 8}Z" fill="${k === 'sen' ? OR : '#fff'}" stroke="${EDGE}" stroke-width="2"/>`;
const lamp = (x, y) => `<path d="M${x - 8} ${y - 20}h16v12h-16z" fill="#8d979c"/><circle cx="${x}" cy="${y + 4}" r="15" fill="#ffe27a" stroke="#c79a1a" stroke-width="2"/>${line(`M${x - 24} ${y + 18}l-9 8M${x} ${y + 26}v11M${x + 24} ${y + 18}l9 8`, '#e0ab1c', 3)}`;
const luxFig = (n, m, k, x = '') => pic(320, 186, `${line('M82 150Q120 182 150 160T178 130', DARK, 4)}${lamp(82, 28)}${sensor(82, 136, k)}${meter(n, m, k)}${x}`, 'Lüksmetre, sensörü lambanın altında');
const LDO = [
  ['Aç, LUX seç', '<b>ON</b> ile aç, birimi <b>LUX</b> yap.', 'FC başka bir birimdir. Seçili kalırsa sayı çok küçük çıkar.', () => luxFig('0', '', 'lux')],
  ['Sensörü koy', 'Sensörü <b>çalıştığın yüzeye</b> koy. Beyaz yüzü ışığa baksın.', 'Eğik duran sensör az ışık alır.', () => luxFig('---', '', 'sen')],
  ['Gölgeni çek', 'Üzerine <b>eğilme</b>. Gölgen sensöre düşmesin.', 'Gölge ölçüyü hemen düşürür.', () => luxFig('12', 'x10', '', `<path d="M22 62Q14 100 30 150H70L58 70Z" fill="#59646b" opacity=".55"/>${no(40, 106)}`)],
  ['Bekle, tut', 'Sayı durulunca <b>HOLD</b> tuşuna bas.', 'Lamba yeni yandıysa birkaç dakika bekle.', () => luxFig('48', 'x10', 'hol')],
  ['Çarpana bak', 'Ekranda 48 ve <b>x10</b> var: 48 × 10 = <b>480 lx</b>.', 'Çarpanı görmezsen on kat yanılırsın.', () => luxFig('48', 'x10', 'car')],
];
// Küçük lamba: 1 m’de 100 lx, uzaklığın karesiyle azalır
const DIST = { 1: ['1 m', 100, 1], 2: ['2 m', 25, 4], 3: ['3 m', 11, 9] };
const distFig = (k) => { const n = +k, x = 30 + n * 84, s = 20 * n, b = '#ffe9a0'; return pic(320, 172, `<path d="M30 80L${x} ${80 - s}V${80 + s}Z" fill="${b}"/><circle cx="26" cy="80" r="13" fill="#ffd84a" stroke="#c79a1a" stroke-width="2"/>${Array.from({ length: n }, (_, i) => `<rect x="${x}" y="${80 - s + i * 40}" width="12" height="40" fill="#fff" stroke="${EDGE}" stroke-width="2"/>`).join('')}${[1, 2, 3].map((i) => `<path d="M${30 + i * 84} 148v8" stroke="${DARK}" stroke-width="2"/>`).join('')}${line('M26 152H300', DARK, 2)}${[1, 2, 3].map((i) => t(30 + i * 84, 169, `${i} m`, 'middle', i === n ? 15 : 12)).join('')}`, `Lambadan ${n} metre uzakta aydınlık`); };
const bars = pic(320, 170, `${line('M44 12V140H306', DARK, 2.500)}${[[50, 400], [70, 204], [100, 100], [140, 51], [200, 25]].map(([d, e], i) => `<rect x="${58 + i * 50}" y="${140 - e * 0.28}" width="32" height="${e * 0.28}" fill="${YE}" stroke="#a88606" stroke-width="1.500"/>${t(74 + i * 50, 134 - e * 0.28, e, 'middle', 13)}${t(74 + i * 50, 157, d, 'middle', 13)}`).join('')}${t(306, 20, 'Yatay: cm · Dikey: lx', 'end', 13)}`, 'Uzaklık arttıkça aydınlık azalır');
const PLACE = [['Koridor', 100], ['Sınıf', 500], ['Yazı tahtası', 500], ['Uygulama atölyesi', 500], ['Elektronik kart ayarı', 1500]];
const lEx = () => { const p = pick(PLACE), m = p[1] >= 1000 ? 100 : 10, ok = Math.random() < 0.5, f = ok ? 1.05 + Math.random() * 0.5 : 0.4 + Math.random() * 0.45; return { p, m, n: Math.max(1, Math[ok ? 'ceil' : 'floor']((p[1] * f) / m)) }; };
const lx = (n) => `${n >= 10000 ? n.toLocaleString('tr') : n} lx`;
const lNext = deckOf(() => [
  ...[0, 1, 2].map(() => () => { const n = rnd(12, 89), m = pick([10, 100]); return ['Aydınlık düzeyi kaç lükstür?', lx(n * m), [lx(n), lx(n * (m === 10 ? 100 : 10)), lx(n + m)], `${n} × ${m} = ${n * m} lx.`, luxFig(n, `x${m}`)]; }),
  ...[0, 1].map(() => () => { const e = lEx(), v = e.n * e.m, y = v >= e.p[1]; return [`${e.p[0]} için en az ${e.p[1]} lx gerekir. Bu aydınlık yeterli mi?`, y ? 'Evet' : 'Hayır', [y ? 'Hayır' : 'Evet'], `${e.n} × ${e.m} = ${v} lx.`, luxFig(e.n, `x${e.m}`)]; }),
  ...Object.keys(LP).filter((k) => k !== 'ekr').map((k) => () => ['Turuncu kısım ne işe yarar?', { sen: 'Işığı algılar', car: 'Sayının kaçla çarpılacağını söyler', lux: 'Birimi seçer', hol: 'Değeri ekranda tutar' }[k], Object.entries({ sen: 'Işığı algılar', car: 'Sayının kaçla çarpılacağını söyler', lux: 'Birimi seçer', hol: 'Değeri ekranda tutar' }).filter(([x]) => x !== k).map(([, v]) => v), plain(LP[k][1]), luxFig('48', 'x10', k)]),
  () => { const e = pick([400, 200, 800, 120]); return [`Küçük bir lambadan 1 m uzakta ${e} lx ölçtün. 2 m’de yaklaşık kaç lx olur?`, `${e / 4} lx`, [`${e / 2} lx`, `${e} lx`, `${e * 2} lx`], 'Uzaklık iki katına çıkınca aydınlık dörtte bire iner.', distFig(2)]; },
  () => ['Lüksmetre neyi ölçer?', 'Yüzeye düşen ışığı', ['Lambanın gücünü', 'Lambanın sıcaklığını', 'Lambanın gerilimini'], 'Birimi lükstür (lx).'],
  () => ['Ölçerken sensöre gölgen düştü. Sonuç nasıl çıkar?', 'Olduğundan küçük', ['Olduğundan büyük', 'Değişmez'], 'Gölge, sensöre gelen ışığı azaltır.'],
  () => ['Okuduğun sayı beklenenin onda biri. Neyi unutmuş olabilirsin?', 'x10 çarpanını', ['Pili takmayı', 'Lambayı yakmayı', 'Sensörü açmayı'], 'Çarpan ekranın köşesinde yazar.'],
]);
export const LUX_TOPIC = {
  id: 'luksmetre', title: 'Lüksmetre', short: 'Aydınlık ölçme, çarpan, uzaklık, kaç lüks gerekir',
  html: tabs([['ale', 'Alet'], ['olc', 'Ölç'], ['uza', 'Uzaklık'], ['orn', 'Örnek'], ['soru', 'Alıştırma']], 'lu'),
  mount: (el) => {
    choose($('#luale', el), [['k', Object.entries(LP).map(([k, v]) => [k, v[0]])]], ([k], c) => `<p>Bir yüzeye <b>ne kadar ışık</b> düştüğünü ölçer.</p>${c(0)}${fig(luxFig('48', 'x10', k))}<p>${LP[k][1]}</p>`);
    steps($('#luolc', el), LDO, (i) => LDO[i][3]());
    choose($('#luuza', el), [['k', Object.entries(DIST).map(([k, v]) => [k, v[0]])]], ([k], c) => `<p>Aynı ışık, uzaklaştıkça <b>daha geniş</b> bir yere yayılır.</p>${c(0)}${fig(distFig(k))}${rows([['Yayıldığı alan', `${DIST[k][2]} kat`], ['Aydınlık', `${DIST[k][1]} lx`, 1]])}`);
    $('#luuza', el).insertAdjacentHTML('afterend', `<div class="note"><b>Kural</b>Uzaklık 2 katına çıkınca aydınlık <b class="in">dörtte bire</b> iner. Küçük lambalar için geçerlidir.</div><h3>Aynı lamba, farklı uzaklık</h3>${fig(bars)}`);
    example($('#luorn', el), { p: PLACE[1], m: 10, n: 42 }, lEx, (e, o) => { const v = e.n * e.m, y = v >= e.p[1]; return `<p><b>${e.p[0]}</b> için en az <b>${e.p[1]} lx</b> gerekir. Yeterli mi?</p>${fig(luxFig(e.n, `x${e.m}`, o ? 'car' : ''))}${o ? `${rows([['Ölçülen', `${e.n} × ${e.m}`], ['Sonuç', `${v} lx`, 1]])}<p>${y ? 'Yeterli.' : `<b>Yetersiz.</b> ${e.p[1] - v} lx eksik. Lambayı yaklaştır ya da bir lamba daha ekle.`}</p>` : ''}`; });
    $('#luorn', el).insertAdjacentHTML('afterend', `<h3>Nerede kaç lüks?</h3>${rows(PLACE.map(([a, b]) => [a, `${b} lx`]))}<p class="small muted">En az değerler. Sınıf: TS EN 12464-1 (2021). Öbürleri: aynı standardın 2013 sürümü.</p>`);
    mountMcq($('#lusoru', el), lNext); mountTabs(el);
  },
};

// Test soruları ve föyler de kullanır
export { micro, scaleM, wire, luxFig, distFig };
