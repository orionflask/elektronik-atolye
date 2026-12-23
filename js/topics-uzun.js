// 2.1 Metre, 2.2 Kumpas
import { $, shuffle } from './util.js';
import { mountTabs, mountMcq } from './topics-b6.js';
import { rows } from './topics-diode.js';
import { pic, t, line, stepper, bindStep } from './topics-solder.js';
import { deckOf, tabs, choose, pick } from './topics-vam.js';
import { example } from './topics-guc.js';

const fig = (s) => `<div class="figure ld-fig">${s}</div>`;
const EDGE = '#59646b', DARK = '#2c3033', HOT = '#d0473a', GR = '#1f8a4c', BL = '#1f62a8', OR = '#e07b1f', YE = '#f2b632', STEEL = '#cfd6da', WOOD = '#c89a5b';
const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const steps = (box, L, draw) => { const go = (i, f) => { box.innerHTML = stepper(L, i, draw, 'Baştan izle'); bindStep(box, i, L.length, go); if (f) $(f, box).focus({ preventScroll: true }); }; go(0); };
const ok = (x, y) => line(`M${x} ${y}l7 8l14 -17`, GR, 6);
const no = (x, y, r = 10) => line(`M${x - r} ${y - r}L${x + r} ${y + r}M${x + r} ${y - r}L${x - r} ${y + r}`, HOT, 6);
const dash = (d, c, w = 3) => line(d, c, w).replace('/>', ' stroke-dasharray="7 6"/>');

/* ===================== Metre ===================== */
// 0–5,5 cm cetvel, 1 mm = 5 px
const scaleCm = (x0, y, n = 56) => `<rect x="${x0 - 12}" y="${y}" width="${n * 5 + 18}" height="46" rx="2" fill="${STEEL}" stroke="${EDGE}" stroke-width="2"/>${Array.from({ length: n + 1 }, (_, m) => `<path d="M${x0 + m * 5} ${y}v${m % 10 ? (m % 5 ? 9 : 14) : 20}" stroke="${DARK}" stroke-width="${m % 10 ? 1.2 : 2}"/>`).join('')}${Array.from({ length: Math.floor(n / 10) + 1 }, (_, c) => t(x0 + c * 50, y + 38, c, 'middle', 16)).join('')}`;
// Parça: len mm, off: sıfırdan kaç mm kaymış
const ruler = (len, off = 0, mark) => pic(320, 138, `${scaleCm(20, 74)}<rect x="${20 + off * 5}" y="34" width="${len * 5}" height="38" rx="3" fill="${WOOD}" stroke="#7d5a2b" stroke-width="2"/>${t(20 + off * 5 + len * 2.5, 59, 'Parça', 'middle', 15)}${mark ? `${line(`M${20 + (off + len) * 5} 24V94`, HOT, 2.5)}${off ? line(`M${20 + off * 5} 24V94`, HOT, 2.5) : ''}` : ''}`, 'Cetvel üzerinde ölçülen parça');
const laser = (x, y, s) => `<rect x="${x}" y="${y}" width="76" height="40" rx="7" fill="${YE}" stroke="${DARK}" stroke-width="2.500"/><rect x="${x + 8}" y="${y + 7}" width="38" height="26" rx="3" fill="#dfe8d8" stroke="${DARK}" stroke-width="1.500"/>${t(x + 27, y + 25, s, 'middle', 13)}<circle cx="${x + 60}" cy="${y + 20}" r="8" fill="${HOT}"/>`;
const walls = `<rect x="0" width="16" height="170" fill="#b9b2a2"/><rect x="304" width="16" height="170" fill="#b9b2a2"/><rect y="146" width="320" height="24" fill="#cdbb95"/>`;
const TOOL = {
  cet: ['Çelik cetvel', [['Uzunluk', '30 cm'], ['En küçük çizgi', '1 mm'], ['Nerede', 'Pano içi, küçük parça']], 'Kenarı ezik ya da çizgisi silik cetvel <b>kullanılmaz</b>.'],
  ser: ['Şerit metre', [['Uzunluk', '3 m, 5 m'], ['En küçük çizgi', '1 mm'], ['Nerede', 'Kablo, kablo kanalı']], 'Ucundaki kanca <b>hafif oynar</b>, bozuk değildir. Kendi kalınlığı kadar kayar, böylece iterken de çekerken de doğru ölçer.'],
  laz: ['Lazer metre', [['Uzunluk', 'Onlarca metre'], ['Nasıl', 'Dokunmadan, ışıkla'], ['Nerede', 'Tavan, uzun hat']], 'Işın duvara çarpar, geri gelir. Cihaz bundan <b>uzaklığı hesaplar</b>.'],
  gon: ['Gönye', [['Görevi', '90° kontrolü'], ['Nerede', 'Dik çizgi, dik kesim']], 'Üzerinde cetvel olabilir ama asıl işi <b>diklik</b> göstermektir.'],
};
const toolFig = (k, s = '4,25') => pic(320, 160, {
  cet: () => scaleCm(20, 60),
  ser: () => `<rect x="26" y="34" width="98" height="92" rx="18" fill="${YE}" stroke="${DARK}" stroke-width="3"/><circle cx="75" cy="78" r="27" fill="${DARK}"/>${t(75, 84, '5 m', 'middle', 16).replace(/fill="[^"]*"/, 'fill="#fff"')}<rect x="124" y="104" width="164" height="20" fill="#f6e08a" stroke="${DARK}" stroke-width="2"/>${Array.from({ length: 31 }, (_, i) => `<path d="M${282 - i * 5} 104v${i % 10 ? 6 : 11}" stroke="${DARK}" stroke-width="1.300"/>`).join('')}${line('M288 102V136', EDGE, 6)}${t(286, 152, 'Kanca', 'middle', 14)}`,
  laz: () => `${walls}${laser(18, 60, s)}${dash('M96 80H302', HOT)}<circle cx="303" cy="80" r="5" fill="${HOT}"/>`,
  gon: () => `<path d="M90 24H118V116H236V140H90Z" fill="${STEEL}" stroke="${EDGE}" stroke-width="3"/>${line('M118 96H138V116', HOT, 3)}${t(158, 100, '90°', 'start', 18)}`,
}[k](), TOOL[k][0]);
const ERR = {
  sif: ['Sıfır', 'Parça <b>0</b> çizgisinden başlamıyor.', 'Cetvelde 47 mm okunur ama parça 37 mm’dir. Ucu tam sıfıra hizala.', () => ruler(37, 10, 1)],
  egi: ['Eğik', 'Metre <b>eğik</b> tutulmuş.', 'Eğik yol daha uzundur. Ölçü olduğundan <b>büyük</b> çıkar.', () => pic(320, 150, `${walls}${line('M18 112H302', GR, 5)}${line('M18 112L302 36', HOT, 5)}${ok(142, 130)}${no(150, 52, 8)}`, 'Düz ve eğik tutulan metre')],
  goz: ['Göz', 'Ölçüye <b>yandan</b> bakılıyor.', 'Çizgi kaymış görünür. Gözün okuduğun çizginin <b>tam karşısında</b> olsun.', () => pic(320, 170, `<g transform="translate(0 46)">${scaleCm(20, 74)}</g><rect x="20" y="86" width="150" height="34" rx="3" fill="${WOOD}" stroke="#7d5a2b" stroke-width="2"/>${[[170, GR], [262, HOT]].map(([x, c]) => `<path d="M${x - 17} 22Q${x} 6 ${x + 17} 22Q${x} 38 ${x - 17} 22Z" fill="#fff" stroke="${c}" stroke-width="3"/><circle cx="${x}" cy="22" r="6" fill="${DARK}"/>`).join('')}${dash('M170 38V124', GR)}${dash('M252 34L170 87L128 120', HOT)}${ok(122, 24)}${no(298, 22, 8)}`, 'Ölçüye karşıdan ve yandan bakan göz')],
  sar: ['Sarkma', 'Şerit metre <b>sarkmış</b>.', 'Sarkan şerit daha uzundur, ölçü büyük çıkar. Gergin tut. Uzun mesafede iki kişi ölçün.', () => pic(320, 150, `${walls}${line('M18 52H302', GR, 5)}${line('M18 52Q160 128 302 52', HOT, 5)}${ok(148, 34)}${no(160, 116, 8)}`, 'Gergin ve sarkmış şerit metre')],
};
const LAZ = [
  ['Aç, birimi seç', '<b>ON</b> tuşuyla aç. Birimi <b>m</b> yap.', 'Ekranda pil işareti boşsa ölçme.'],
  ['Referansı seç', 'Cihazın <b>arkasını</b> duvara daya, referansı arka seç.', 'Ön seçili kalırsa sonuca cihazın boyu eklenmez, ölçü <b>kısa</b> çıkar.'],
  ['Hedefle', '<b>DIST</b> tuşuna bas. Işını duvara <b>dik</b> tut.', 'Lazeri kimsenin <b>gözüne tutma</b>.'],
  ['Ölç', '<b>DIST</b> tuşuna bir daha bas, ekranı oku.', 'Cam ve ayna ışını saptırır. Oraya mat bir kâğıt koy.'],
  ['Alan', '<b>Alan</b> modunu seç. Önce boyu, sonra eni ölç.', 'Cihaz ikisini çarpar: 8,40 × 6,50 = 54,6 m².'],
];
const lazFig = (i) => pic(320, 170, [
  () => `<g transform="translate(28 24) scale(3)"><rect width="76" height="40" rx="7" fill="${YE}" stroke="${DARK}" stroke-width="1.500"/><rect x="8" y="7" width="38" height="26" rx="3" fill="#dfe8d8" stroke="${DARK}"/><circle cx="60" cy="13" r="6" fill="${GR}"/><circle cx="60" cy="29" r="6" fill="${HOT}"/></g>${t(109, 94, '0,00 m', 'middle', 24)}${t(208, 69, 'ON', 'middle', 13)}${t(208, 117, 'DIST', 'middle', 12)}`,
  () => `${walls}${laser(16, 60, 'arka')}${line('M16 44V116', GR, 5)}${line('M92 44V116', EDGE, 2)}${t(20, 36, 'Arka: buradan', 'start', 14)}${dash('M96 80H302', HOT)}`,
  () => `${walls}${laser(16, 60, '- -')}${dash('M96 80H302', HOT)}<circle cx="303" cy="80" r="7" fill="${HOT}"/>${line('M290 66V80', EDGE, 2)}${t(250, 60, 'Dik', 'middle', 15)}`,
  () => `${walls}${laser(16, 60, '8,40')}${dash('M96 80H302', HOT)}<circle cx="303" cy="80" r="7" fill="${HOT}"/>${t(160, 134, '8,40 m', 'middle', 20)}`,
  () => `<rect x="70" y="26" width="180" height="104" fill="#fff" stroke="${EDGE}" stroke-width="4"/>${line('M74 144H246M82 136L74 144L82 152M238 136L246 144L238 152', BL, 3)}${t(160, 165, 'Boy 8,40 m', 'middle', 15)}${line('M54 30V126M46 38L54 30L62 38M46 118L54 126L62 118', BL, 3)}${t(44, 74, 'En', 'end', 15)}${t(44, 94, '6,50', 'end', 15)}${t(160, 84, '54,6 m²', 'middle', 22)}`,
][i](), `${LAZ[i][0]}: lazer metre, ${i + 1}. adım`);
const lenEx = () => { let n; do n = rnd(12, 54); while (n % 10 === 0); return n; };
const lenSay = (n) => `<p>Son büyük çizgi <b>${Math.floor(n / 10)}</b>: ${Math.floor(n / 10) * 10} mm.</p><p>Ondan sonra <b>${n % 10}</b> küçük çizgi: ${n % 10} mm.</p>${rows([['Parça', `${n} mm`, 1]])}`;
const plain = (s) => s.replace(/<[^>]+>/g, '');
const lenQ = () => { const n = lenEx(); return ['Parçanın boyu kaç mm’dir?', `${n} mm`, [...new Set([n + 1, n + 10, n - 2, n - 10])].filter((x) => x > 0).slice(0, 3).map((x) => `${x} mm`), `${Math.floor(n / 10) * 10} + ${n % 10} = ${n} mm.`, ruler(n)]; };
const mNext = deckOf(() => [
  lenQ, lenQ, lenQ, lenQ,
  () => { const n = rnd(15, 38); return ['Parça 10 mm’den başlıyor. Gerçek boyu kaç mm’dir?', `${n} mm`, [`${n + 10} mm`, `${n + 20} mm`, `${n - 5} mm`], `Okunan ${n + 10} mm. Baştaki 10 mm çıkarılır.`, ruler(n, 10)]; },
  ...Object.keys(ERR).slice(1).map((k) => () => ['Buradaki ölçme hatası nedir?', { egi: 'Metre eğik tutulmuş', goz: 'Yandan bakılıyor', sar: 'Şerit sarkmış' }[k], Object.entries({ egi: 'Metre eğik tutulmuş', goz: 'Yandan bakılıyor', sar: 'Şerit sarkmış', sif: 'Sıfırdan başlanmamış' }).filter(([x]) => x !== k).map(([, v]) => v), plain(ERR[k][2]), ERR[k][3]()]),
  () => ['Şerit metrenin kancası neden hafif oynar?', 'Kendi kalınlığını düzeltmek için', ['Eskidiği için', 'Vidası gevşediği için', 'Şeridi germek için'], 'İterken içeri, çekerken dışarı kayar.'],
  () => ['Yüksek bir tavana giden hattı hangisiyle ölçmek kolaydır?', 'Lazer metre', ['Çelik cetvel', 'Gönye', 'Kumpas'], 'Dokunmadan ölçer, merdivene çıkmak gerekmez.'],
  () => ['Gönye asıl ne için kullanılır?', '90° kontrolü için', ['Uzun mesafe için', 'Çap ölçmek için', 'Derinlik için'], 'Üzerinde cetvel olsa da asıl işi dikliktir.'],
  () => { const a = rnd(4, 9), b = a + rnd(2, 4); return [`Atölyenin eni ${a} m, boyu ${b} m. Alanı kaç m²’dir?`, `${a * b} m²`, [`${a + b} m²`, `${2 * (a + b)} m²`, `${a * b + 10} m²`], `${a} × ${b} = ${a * b} m².`]; },
  () => ['Lazer metrede arka dayalı, ama referans ön seçili. Sonuç nasıl çıkar?', 'Cihazın boyu kadar kısa', ['Cihazın boyu kadar uzun', 'Doğru', 'İki katı'], 'Ölçü cihazın önünden başlar, cihazın boyu sayılmaz.'],
]);
export const RULER_TOPIC = {
  id: 'metre', title: 'Metre ile Ölçme', short: 'Cetvel, şerit metre, lazer metre; ölçme hataları',
  html: tabs([['ale', 'Aletler'], ['oku', 'Oku'], ['hat', 'Hata'], ['laz', 'Lazer'], ['soru', 'Alıştırma']], 'me'),
  mount: (el) => {
    choose($('#meale', el), [['k', Object.entries(TOOL).map(([k, v]) => [k, v[0]])]], ([k], c) => `${c(0)}${fig(toolFig(k))}${rows(TOOL[k][1])}<p>${TOOL[k][2]}</p>`);
    example($('#meoku', el), 37, lenEx, (n, o) => `<p>Yazılı sayılar <b>cm</b>, aradaki her küçük çizgi <b>1 mm</b>. Parça kaç mm?</p>${fig(ruler(n, 0, o))}${o ? lenSay(n) : ''}`);
    choose($('#mehat', el), [['k', Object.entries(ERR).map(([k, v]) => [k, v[0]])]], ([k], c) => `${c(0)}${fig(ERR[k][3]())}<p>${ERR[k][1]}</p><div class="note"><b>Ne olur?</b><span>${ERR[k][2]}</span></div>`);
    steps($('#melaz', el), LAZ, lazFig);
    mountMcq($('#mesoru', el), mNext); mountTabs(el);
  },
};

/* ===================== Kumpas ===================== */
const PART = {
  dis: ['Dış çeneler', 'Kablo, cıvata gibi parçanın <b>dış çapını</b> ölçer.'],
  ic: ['İç çeneler', 'Deliğin <b>iç çapını</b> ölçer.'],
  kil: ['Kılıç', 'Deliğin <b>derinliğini</b> ölçer. Kumpas açıldıkça arkadan çıkar.'],
  ana: ['Ana cetvel', '<b>Tam milimetre</b> buradan okunur.'],
  ver: ['Verniyer', 'Çeneyle birlikte kayar. Milimetrenin <b>küsuratı</b> buradan okunur.'],
  vid: ['Sabitleme vidası', 'Ölçü <b>kaymasın</b> diye sıkılır.'],
};
// g: açıklık (px); k: vurgulanan parça; job: ölçülen parça
function caliper(g, k, job) {
  const c = (p) => (k === p ? OR : STEEL), xs = 66 + g, S = `stroke="${EDGE}" stroke-width="2"`;
  const work = { dis: `<circle cx="${66 + g / 2}" cy="148" r="${g / 2}" fill="#d98a3a" stroke="#8a4f17" stroke-width="2"/>`, ic: `<path d="M34 18H66V52H34ZM${xs} 18H${xs + 32}V52H${xs}Z" fill="${WOOD}" stroke="#7d5a2b" stroke-width="2"/>${t(66 + g / 2, 16, 'Delik', 'middle', 13)}`, der: `<path d="M240 52H318V118H240V90H${240 + g}V78H240Z" fill="${WOOD}" stroke="#7d5a2b" stroke-width="2"/>` }[job] || '';
  return pic(320, 188, `${work}<rect x="230" y="80" width="${10 + g}" height="8" fill="${k === 'kil' ? OR : '#aab4ba'}" ${S}/>
    <path d="M66 70V30L71 42L82 70Z" fill="${c('ic')}" ${S}/><path d="M40 70H66V172H59L40 124Z" fill="${c('dis')}" ${S}/><rect x="40" y="68" width="200" height="32" fill="${c('ana')}" ${S}/>${Array.from({ length: 33 }, (_, i) => `<path d="M${70 + i * 5} 100v${i % 10 ? (i % 5 ? -7 : -10) : -14}" stroke="${DARK}" stroke-width="1.200"/>`).join('')}
    <path d="M${xs} 62V30L${xs - 5} 42L${xs - 15} 62Z" fill="${c('ic')}" ${S}/><path d="M${xs} 100V172H${xs + 7}L${xs + 26} 124V100Z" fill="${c('dis')}" ${S}/><path d="M${xs} 62H${xs + 104}V112H${xs}V100H${xs + 98}V74H${xs}Z" fill="#b4bec4" ${S}/><rect x="${xs + 4}" y="100" width="94" height="18" fill="${c('ver')}" ${S}/>${Array.from({ length: 19 }, (_, i) => `<path d="M${xs + 9 + i * 4.7} 101v${i % 5 ? 6 : 10}" stroke="${DARK}" stroke-width="1.200"/>`).join('')}
    <rect x="${xs + 58}" y="52" width="10" height="11" fill="#8d979c"/><rect x="${xs + 52}" y="40" width="22" height="13" rx="3" fill="${k === 'vid' ? OR : '#8d979c'}" ${S}/>`, job ? 'Kumpasla ölçüm' : 'Kumpasın parçaları');
}
const JOBS = {
  dis: ['Dış çap', 'Kabloyu <b>dış çenelerin</b> arasına al. Çeneyi nazikçe kapat, kabloyu ezme.', 'Kumpas kabloya <b>dik</b> dursun. Eğik durursa ölçü büyük çıkar.'],
  ic: ['İç çap', '<b>İç çeneleri</b> deliğe sok, kenarlara değene kadar aç.', 'Deliğin tam ortasından ölç. Kenardan ölçersen çap <b>küçük</b> çıkar.'],
  der: ['Derinlik', 'Gövdenin ucunu yüzeye daya, <b>kılıcı</b> dibe değene kadar uzat.', 'Gövde yüzeye <b>tam otursun</b>, kılıç dik insin.'],
};
// Okuma: a = tam mm, k = çakışan çizgi, p = hassasiyet
const PREC = { 0.05: { n: 20, px: 12, z: 56, w: 5, lab: 2 }, 0.02: { n: 50, px: 5.4, z: 118, w: 3, lab: 5 } };
const val = (r) => (r.a + r.k * r.p).toFixed(2).replace('.', ',');
const d2 = (x) => x.toFixed(2).replace('.', ',');
// s: 0 soru, 1 tam mm işaretli, 2 çakışan işaretli, 3 ikisi
function vernier(r, s = 0) {
  const { n, px, z, w, lab } = PREC[r.p], len = n === 20 ? 19 : 49, div = len / n, v = r.a + r.k * r.p;
  const m0 = r.a - 5, X = (mm) => 12 + (mm - m0) * px, m1 = Math.floor(m0 + 300 / px);
  let a = `<rect x="0" y="10" width="320" height="50" fill="${STEEL}"/><rect x="${X(v) - 8}" y="60" width="${len * px + 18}" height="68" rx="2" fill="#eef1f2" stroke="${EDGE}" stroke-width="1.500"/><path d="M0 60H320" stroke="${EDGE}" stroke-width="1"/>`;
  for (let m = Math.max(0, m0); m <= m1; m++) { a += `<path d="M${X(m)} 60v${m % 10 ? (m % 5 ? -12 : -18) : -24}" stroke="${DARK}" stroke-width="1.300"/>`; if (X(m) < 308 && (m % 10 === 0 || (m % 5 === 0 && m < 100))) a += t(X(m), 30, m, 'middle', m % 10 ? 11 : 15); }
  for (let i = 0; i <= n; i++) { a += `<path d="M${X(v + i * div)} 60v${i % lab ? 10 : 17}" stroke="${DARK}" stroke-width="1.200"/>`; if (i % lab === 0) a += t(X(v + i * div), 93, i / lab, 'middle', 14); }
  a += t(X(v) + len * px / 2, 119, `Hassasiyet: ${d2(r.p)}\u00a0mm`, 'middle', 15);
  if (s & 1) a += line(`M${X(r.a)} 60V35`, HOT, 4) + `<circle cx="${X(v)}" cy="66" r="7" stroke="${BL}" stroke-width="2.500"/>`;
  if (s & 2) a += line(`M${X(v + r.k * div)} 44V80`, GR, 3);
  // Büyüteç: çakışan çizgi her zaman ortada değil
  const i0 = Math.min(Math.max(r.k - (r.o ?? Math.floor(w / 2)), 0), n - w + 1), cx = v + (i0 + (w - 1) / 2) * div, Z = (mm) => 160 + (mm - cx) * z;
  a += `<g transform="translate(0 22)"><rect x="6" y="122" width="308" height="104" rx="12" fill="#fff" stroke="${EDGE}" stroke-width="3"/><rect x="8" y="128" width="304" height="44" fill="${STEEL}"/><path d="M8 172H312" stroke="${EDGE}" stroke-width="1"/>`;
  for (let m = Math.ceil(cx - 148 / z); m <= cx + 148 / z; m++) a += `<path d="M${Z(m)} 172V140" stroke="${DARK}" stroke-width="2"/>`;
  for (let i = i0; i < i0 + w; i++) { const on = (s & 2) && i === r.k; a += `<path d="M${Z(v + i * div)} 172V196" stroke="${on ? GR : DARK}" stroke-width="${on ? 4 : 2}"/>${t(Z(v + i * div), 216, `${i}.`, 'middle', on ? 18 : 15)}`; }
  if (s & 2) a += line(`M${Z(v + r.k * div)} 172V138`, GR, 4);
  return pic(320, 254, `${a}</g>`, 'Kumpas ölçeği ve çakışan çizginin büyütülmüş hâli');
}
const vEx = (p) => { const P = p || pick([0.05, 0.05, 0.02]), { n, w } = PREC[P]; return { p: P, a: rnd(3, 68), k: rnd(1, n - 1), o: rnd(0, w - 1) }; };
const vSay = (r) => `<ol><li>Verniyerin sıfırı <b>${r.a}</b> ile ${r.a + 1} arasında: ${r.a} mm.</li><li>Çakışan çizgi <b>${r.k}.</b> çizgi: ${r.k} × ${d2(r.p)} = ${d2(r.k * r.p)} mm.</li><li>Topla: ${r.a} + ${d2(r.k * r.p)}</li></ol>${rows([['Ölçü', `${val(r)} mm`, 1]])}`;
const R0 = { p: 0.05, a: 12, k: 7 };
const READ = [
  ['Sıfırı kontrol et', 'Çeneleri kapat. İki ölçeğin <b>sıfırları çakışmalı</b>.', 'Çakışmıyorsa öğretmenine söyle. Bu kumpas hep yanlış ölçer.'],
  ['Tam milimetreyi oku', 'Verniyerin sıfırının (mavi) <b>solundaki</b> çizgi: 12 mm.', 'Yakın olana değil, hep <b>solda kalana</b> bak. Sıfır bir çizgiyle tam çakışıyorsa o çizgi okunur, küsurat 0’dır.'],
  ['Çakışan çizgiyi bul', 'Verniyerde hangi çizgi üsttekiyle <b>tek çizgi</b> gibi duruyor? 7. çizgi.', 'Yanındaki çizgilere bak: biri sağa, öbürü sola kaymıştır.'],
  ['Çarp', 'Bu kumpas 0,05 mm’lik: 7 × 0,05 = <b>0,35 mm</b>.', 'Hassasiyet kumpasın üzerinde yazar: 0,05 ya da 0,02.'],
  ['Topla', '12 + 0,35 = <b>12,35 mm</b>', 'Verniyerdeki 3 ile 4’ün arası da aynı şeyi söyler: 0,35.'],
];
const readFig = (i) => (i ? vernier(R0, [0, 1, 2, 2, 3][i]) : vernier({ p: 0.05, a: 0, k: 0 }, 2));
const vQ = (p) => () => { const r = vEx(p), v = r.a + r.k * r.p, w = [...new Set([v + 1, r.a + r.k / 100 === v ? v + 2 : r.a + r.k / 100, v + r.p * 2, v - 1].map(d2))].filter((x) => x !== d2(v)).slice(0, 3); return [`Kumpas ${d2(r.p)} mm hassasiyetli. Ölçü kaç mm’dir?`, `${d2(v)} mm`, w.map((x) => `${x} mm`), `${r.a} + ${r.k} × ${d2(r.p)} = ${d2(v)} mm.`, vernier(r)]; };
const kNext = deckOf(() => [
  vQ(0.05), vQ(0.05), vQ(0.05), vQ(0.02), vQ(0.02),
  ...Object.keys(PART).map((k) => () => ['Turuncu parçanın adı nedir?', PART[k][0], shuffle(Object.keys(PART).filter((x) => x !== k)).slice(0, 3).map((x) => PART[x][0]), plain(PART[k][1]), caliper(44, k)]),
  ...Object.keys(JOBS).map((k) => () => ['Burada ne ölçülüyor?', JOBS[k][0], [...Object.keys(JOBS).filter((x) => x !== k).map((x) => JOBS[x][0]), 'Açı'], plain(JOBS[k][1]), caliper(44, '', k)]),
  () => ['Verniyerin 4. çizgisi çakışıyor. Kumpas 0,05 mm’lik. Küsurat kaçtır?', '0,20 mm', ['0,04 mm', '0,40 mm', '0,08 mm'], '4 × 0,05 = 0,20 mm.'],
  () => ['Ölçmeden önce kumpasta ne kontrol edilir?', 'Çene kapalıyken sıfırların çakıştığı', ['Vidanın sıkı olduğu', 'Kılıcın dışarıda olduğu', 'Çenenin yağlı olduğu'], 'Sıfır kaymışsa her ölçü aynı miktarda yanlış çıkar.'],
  () => ['Yumuşak kabloyu ölçerken çene neden çok sıkılmaz?', 'Kablo ezilir, çap küçük çıkar', ['Kumpas kilitlenir', 'Çap büyük çıkar', 'Verniyer silinir'], 'Çene parçaya değince durulur.'],
]);
export const CALIPER_TOPIC = {
  id: 'kumpas', title: 'Kumpas', short: 'Parçaları, ölçme, verniyeri okuma',
  html: tabs([['par', 'Parçalar'], ['olc', 'Ölç'], ['oku', 'Oku'], ['orn', 'Örnek'], ['soru', 'Alıştırma']], 'ku'),
  mount: (el) => {
    choose($('#kupar', el), [['k', Object.entries(PART).map(([k, v]) => [k, v[0]])]], ([k], c) => `${c(0)}${fig(caliper(44, k))}<p>${PART[k][1]}</p>`);
    $('#kupar', el).insertAdjacentHTML('afterend', '<div class="note"><b>Dijital kumpas</b>Ölçüyü ekranda yazar. Çene kapalıyken <b class="in">ZERO</b> tuşuyla sıfırlanır.</div>');
    choose($('#kuolc', el), [['k', Object.entries(JOBS).map(([k, v]) => [k, v[0]])]], ([k], c) => `${c(0)}${fig(caliper(44, '', k))}<p>${JOBS[k][1]}</p><div class="tip"><b>Dikkat</b><span>${JOBS[k][2]}</span></div>`);
    steps($('#kuoku', el), READ, readFig);
    example($('#kuorn', el), { p: 0.02, a: 24, k: 18, o: 0 }, () => vEx(), (r, o) => `<p>Bu kumpas <b>${d2(r.p)} mm</b> hassasiyetli. Ölçü kaç mm?</p>${fig(vernier(r, o ? 3 : 0))}${o ? vSay(r) : ''}`);
    mountMcq($('#kusoru', el), kNext); mountTabs(el);
  },
};

// Test soruları ve föyler de kullanır
export { ruler, caliper, vernier, toolFig, ERR };
