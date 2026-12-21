// Devre çizimi: semboller, çizim kuralları, adım adım çizim, alıştırma
import { $, $$, shuffle } from './util.js';
import { RES_DEFS, RK_DEFS, RK_PIC, RK_SYM, svg, label, zigH, mountTabs, mountMcq } from './topics-b6.js';

const LG = '#8f979d';
const leg = (d) => `<path d="${d}" stroke="#5e666b" stroke-width="4" fill="none"/><path d="${d}" stroke="#c3cacf" stroke-width="2.200" fill="none"/>`;
const tx = (x, y, t, s = 11, f = '#fff', a = 'middle') => `<text x="${x}" y="${y}" font-size="${s}" font-weight="800" fill="${f}" text-anchor="${a}">${t}</text>`;

/* ---------- Gerçek görünüşler: 140 x 92, açık zemin ---------- */
// Eksi şeritli elektrolitik kondansatör; uzun bacak artıdır
const ECAP = `${leg('M60 62V90')}${leg('M80 62V80')}
  <path d="M46 12Q46 6 52 6H88Q94 6 94 12V58Q94 64 88 64H52Q46 64 46 58Z" fill="#23415f" stroke="#142738"/>
  <path d="M78 6H88Q94 6 94 12V58Q94 64 88 64H78Z" fill="#dfe6ea"/><path d="M83 20H89M83 34H89M83 48H89" stroke="#23415f" stroke-width="3"/>
  <path d="M46 14H94" stroke="#fff" stroke-opacity=".35"/><text transform="translate(58 35) rotate(-90)" font-size="10" font-weight="800" fill="#fff" text-anchor="middle">100 µF</text><text transform="translate(71 35) rotate(-90)" font-size="10" font-weight="800" fill="#fff" text-anchor="middle">25 V</text>`;
const CDISC = `${leg('M60 50V88')}${leg('M80 50V88')}<circle cx="70" cy="34" r="25" fill="#d98a3a" stroke="#a5611d" stroke-width="1.500"/><path d="M54 24A20 20 0 0 1 72 15" stroke="#fff" stroke-opacity=".5" stroke-width="3" fill="none"/>${tx(70, 40, '104', 16, '#3a2108')}`;
const axial = (body, band, txt, tc = '#fff') => `${leg('M6 46H134')}<rect x="42" y="33" width="56" height="26" rx="4" fill="${body}" stroke="rgba(0,0,0,.45)"/><rect x="84" y="33" width="8" height="26" fill="${band}"/><path d="M45 37H82" stroke="#fff" stroke-opacity=".3" stroke-width="2.500"/>${tx(63, 51, txt, 9, tc)}`;
const TO92 = (t) => `${leg('M56 54V90')}${leg('M70 54V90')}${leg('M84 54V90')}<path d="M44 12Q70 2 96 12V56H44Z" fill="#2c3033" stroke="#121415"/><path d="M44 15H96" stroke="#5b6266"/>${tx(70, 38, t, 13)}`;
// Güç kaynağının çıkış ucu
const JACK = (c, t) => `<rect x="26" y="8" width="88" height="76" rx="8" fill="#e4e8ea" stroke="#a9b0b4" stroke-width="2"/><circle cx="62" cy="46" r="24" fill="${c}" stroke="rgba(0,0,0,.45)" stroke-width="1.500"/><circle cx="62" cy="46" r="9" fill="#c8a24a" stroke="#7d6220"/><circle cx="62" cy="46" r="4.500" fill="#1b1e20"/><path d="M46 34A20 20 0 0 1 60 26" stroke="#fff" stroke-opacity=".5" stroke-width="3"/>${tx(99, 53, t, 20, '#23282b')}`;
const PIC = {
  ...RK_PIC,
  pil: `<rect x="48" y="20" width="44" height="66" rx="4" fill="#23282b"/><rect x="48" y="20" width="44" height="24" rx="4" fill="#c8862c"/>${tx(70, 70, '9 V', 14)}
    <circle cx="59" cy="14" r="6" fill="#c3cacf" stroke="#5e666b" stroke-width="1.500"/><path d="M75 8H87L89 14L87 20H75L73 14Z" fill="#c3cacf" stroke="#5e666b" stroke-width="1.500"/>${tx(58, 37, '+', 15, '#23282b')}${tx(81, 37, '−', 15, '#23282b')}`,
  ac: `<rect x="32" y="8" width="76" height="76" rx="8" fill="#fff" stroke="#a9b0b4" stroke-width="2"/><circle cx="70" cy="46" r="27" fill="#eceff0" stroke="#a9b0b4" stroke-width="2"/><circle cx="58" cy="46" r="4.500" fill="#2c3033"/><circle cx="82" cy="46" r="4.500" fill="#2c3033"/><path d="M66 19H74V27H66ZM66 65H74V73H66Z" fill="${LG}"/>`,
  sigorta: `<rect x="20" y="34" width="100" height="24" rx="3" fill="#dcebf0" stroke="#8fa7b0"/><path d="M40 46Q70 38 100 46" stroke="#6d757a" stroke-width="1.800" fill="none"/><rect x="18" y="32" width="24" height="28" rx="3" fill="#b9c1c6" stroke="#5e666b"/><rect x="98" y="32" width="24" height="28" rx="3" fill="#b9c1c6" stroke="#5e666b"/><path d="M46 38H94" stroke="#fff" stroke-width="3"/>`,
  lamba: `<circle cx="70" cy="32" r="25" fill="#fff3b8" stroke="#c9b25b" stroke-width="1.500"/><path d="M62 54V36L66 28L70 36L74 28L78 36V54" stroke="#8a6a1c" stroke-width="2" fill="none"/><path d="M57 54H83V76Q83 82 70 84Q57 82 57 76Z" fill="#b9c1c6" stroke="#5e666b"/><path d="M57 61L83 64M57 68L83 71" stroke="#5e666b" stroke-width="2"/><rect x="65" y="82" width="10" height="6" rx="2" fill="#3a4145"/>`,
  anahtar: `${leg('M54 66V88')}${leg('M86 66V88')}<rect x="36" y="42" width="68" height="26" rx="3" fill="#2c3033"/><rect x="58" y="30" width="24" height="13" rx="2" fill="#b9c1c6" stroke="#5e666b"/><path d="M66 34L48 10L56 5L76 32Z" fill="#dfe3e6" stroke="#5e666b" stroke-width="1.500"/>`,
  buton: `${leg('M46 62V84')}${leg('M94 62V84')}<rect x="38" y="30" width="64" height="36" rx="4" fill="#3a4145"/><rect x="42" y="30" width="56" height="8" fill="#b9c1c6"/><rect x="56" y="12" width="28" height="20" rx="4" fill="#c0392b" stroke="#7a1f16"/><path d="M60 17H80" stroke="#fff" stroke-opacity=".45" stroke-width="3"/>`,
  role: `${[44, 57, 83, 96].map((x) => leg(`M${x} 66V86`)).join('')}<rect x="34" y="12" width="72" height="56" rx="4" fill="#2468b3" stroke="#153f70" stroke-width="1.500"/><path d="M38 17H102" stroke="#fff" stroke-opacity=".35" stroke-width="3"/>${tx(70, 36, '12 V DC', 11)}${tx(70, 53, '10 A 250 V', 9)}`,
  motor: `<rect x="30" y="20" width="66" height="52" rx="10" fill="#b9c1c6" stroke="#5e666b" stroke-width="1.500"/><path d="M36 28H90" stroke="#fff" stroke-width="4" stroke-opacity=".7"/><rect x="96" y="34" width="8" height="24" rx="2" fill="#8f979d"/><rect x="104" y="43" width="24" height="6" fill="#dfe3e6" stroke="#5e666b"/><path d="M30 36H18M30 56H18" stroke="#c8862c" stroke-width="5"/>${tx(63, 53, 'DC', 16, '#3a4145')}`,
  gnd: JACK('#23282b', '−'), vcc: JACK('#c0392b', '+'),
  seramik: CDISC,
  elko: ECAP,
  bobin: `${leg('M8 46H132')}<rect x="36" y="33" width="68" height="26" rx="5" fill="#4a5055" stroke="#2b3034"/><path d="${Array.from({ length: 9 }, (_, i) => `M${44 + i * 6.2} 61C${40 + i * 6.2} 51 ${48 + i * 6.2} 41 ${47 + i * 6.2} 31`).join('')}" stroke="#c9803c" stroke-width="4.400" fill="none" stroke-linecap="round"/>`,
  trafo: `<path d="M40 30H24M40 60H24" stroke="#c0392b" stroke-width="4"/><path d="M100 30H116M100 60H116" stroke="#2468b3" stroke-width="4"/><rect x="38" y="8" width="64" height="76" rx="2" fill="#6d757a" stroke="#3a4145"/>${[12, 16, 76, 80].map((y) => `<path d="M38 ${y}H102" stroke="#3a4145"/>`).join('')}<rect x="46" y="22" width="48" height="48" rx="3" fill="#e9c46a" stroke="#8a6a1c"/>${[30, 38, 46, 54, 62].map((y) => `<path d="M46 ${y}H94" stroke="#b98a22"/>`).join('')}`,
  diyot: axial('#23282b', '#dfe3e6', '1N4007').replace('font-size="9"', 'font-size="8"'),
  zener: axial('#d9713c', '#1b1b1b', '5V1', '#2a1206'),
  led: `${leg('M60 56V90')}${leg('M80 56V80')}<path d="M48 54V30A22 22 0 0 1 92 30V54Z" fill="#e23b2e" fill-opacity=".9" stroke="#8e1b12"/><rect x="44" y="52" width="52" height="8" rx="2" fill="#c92f23" stroke="#8e1b12"/><path d="M60 52V38H67V32M80 52V36H70V30" stroke="#ffd9d4" stroke-width="3" fill="none"/><path d="M55 30A15 15 0 0 1 66 16" stroke="#fff" stroke-opacity=".7" stroke-width="3" fill="none"/>`,
  npn: TO92('BC237'), pnp: TO92('BC557'),
  entegre: `${leg('M56 60V90')}${leg('M70 60V90')}${leg('M84 60V90')}<path d="M46 4H94V28H46Z" fill="#b9c1c6" stroke="#5e666b"/><circle cx="70" cy="15" r="6" fill="#f7f5ef" stroke="#5e666b"/><rect x="44" y="26" width="52" height="38" rx="2" fill="#2c3033"/>${tx(70, 50, '7805', 14)}`,
};

/* ---------- Semboller: 100 x 60 ---------- */
const ring = '<circle cx="50" cy="32" r="18"/>';
const tri = (bar) => `<path d="M6 32H38M62 32H94"/><path d="M38 18L62 32L38 46Z"/>${bar}`;
const bjt = (arrow) => `<circle cx="54" cy="30" r="23"/><path d="M8 30H44M62 2V14L44 24M62 58V46L44 36"/><path d="M44 17V43" stroke-width="4"/><path d="${arrow}" fill="currentColor"/>`;
const coilV = (x, s) => `<path d="M${x} 6V10${Array(4).fill(`a5 5 0 0 ${s} 0 10`).join('')}V54"/>`;
const SYM = {
  gnd: '<path d="M50 4V30M28 30H72M36 39H64M44 48H56"/>',
  vcc: `<path d="M50 56V22M42 30L50 20L58 30"/>${label(50, 13, '+V', 15)}`,
  direk: '<path d="M6 32H26M74 32H94"/><rect x="26" y="22" width="48" height="20" rx="1"/>',
  ...RK_SYM,
  pil: `<path d="M6 32H44M56 32H94"/><path d="M44 14V50"/><path d="M56 23V41" stroke-width="4.500"/>${label(34, 18, '+', 16)}${label(67, 18, '−', 16)}`,
  ac: `<path d="M6 32H32M68 32H94"/>${ring}<path d="M39 32q5.500 -11 11 0t11 0"/>`,
  sigorta: '<path d="M6 32H94"/><rect x="28" y="23" width="44" height="18" rx="1"/>',
  lamba: `<path d="M6 32H32M68 32H94"/>${ring}<path d="M37.300 19.300L62.700 44.700M62.700 19.300L37.300 44.700"/>`,
  anahtar: '<path d="M6 40H32M68 40H94M34 38L66 20"/><circle cx="34" cy="40" r="2.500" fill="currentColor"/><circle cx="68" cy="40" r="2.500" fill="currentColor"/>',
  buton: '<path d="M6 42H30M70 42H94M28 28H72M50 28V12M42 12H58"/><circle cx="32" cy="42" r="2.500" fill="currentColor"/><circle cx="68" cy="42" r="2.500" fill="currentColor"/>',
  role: '<rect x="10" y="20" width="26" height="20"/><path d="M23 4V20M23 40V56M74 56V44L64 20M62 4V18M86 4V18"/><path d="M36 30H68" stroke-dasharray="4 5"/>',
  motor: `<path d="M6 32H32M68 32H94"/>${ring}${label(50, 39, 'M', 19)}`,
  kon: '<path d="M6 32H43M57 32H94"/><path d="M43 14V50M57 14V50" stroke-width="3.200"/>',
  elko: `<path d="M6 32H43M55 32H94"/><path d="M43 14V50" stroke-width="3.200"/><path d="M62 14Q48 32 62 50" stroke-width="3.200"/>${label(31, 20, '+', 16)}`,
  ayar: '<path d="M6 32H43M57 32H94"/><path d="M43 14V50M57 14V50" stroke-width="3.200"/><path d="M30 54L68 12M68 12L58 15M68 12L66 22"/>',
  bobin: '<path d="M6 36H18a8 8 0 0 1 16 0a8 8 0 0 1 16 0a8 8 0 0 1 16 0a8 8 0 0 1 16 0H94"/>',
  lferrit: '<path d="M6 40H18a8 8 0 0 1 16 0a8 8 0 0 1 16 0a8 8 0 0 1 16 0a8 8 0 0 1 16 0H94"/><path d="M18 24H82M18 16H82" stroke-dasharray="8 6"/>',
  ldemir: '<path d="M6 40H18a8 8 0 0 1 16 0a8 8 0 0 1 16 0a8 8 0 0 1 16 0a8 8 0 0 1 16 0H94"/><path d="M18 24H82M18 16H82"/>',
  trafo: `<path d="M8 6H34M8 54H34M66 6H92M66 54H92"/>${coilV(34, 1)}${coilV(66, 0)}<path d="M46 8V52M54 8V52"/>`,
  diyot: tri('<path d="M62 17V47" stroke-width="3.200"/>'),
  zener: tri('<path d="M54 12L62 17V47L70 52" stroke-width="3"/>'),
  led: tri('<path d="M62 17V47" stroke-width="3.200"/><path d="M56 13L66 3M66 3H59M66 3V10M68 19L78 9M78 9H71M78 9V16" stroke-width="1.800"/>'),
  npn: bjt('M62 46L52 45L56.500 38Z'), pnp: bjt('M46 37L55 38L51 45Z'),
  entegre: `<rect x="26" y="12" width="48" height="30"/><path d="M6 27H26M74 27H94M50 42V58"/>${label(50, 32, '7805', 13)}`,
};
const pic = (k, n) => `<svg viewBox="0 0 140 92" fill="none" role="img" aria-label="${n}">${PIC[k]}</svg>`;
const sym = (k, n) => svg('0 -2 100 64', SYM[k], ` role="img" aria-label="${n}"`);

/* ---------- Semboller sekmesi ---------- */
const G = {
  kumanda: ['Kaynak, kumanda', [['pil', 'Pil', 'BT'], ['ac', 'AC kaynak', 'AC'], ['anahtar', 'Anahtar', 'S'], ['buton', 'Buton', 'S'], ['sigorta', 'Sigorta', 'F'], ['role', 'Röle', 'RL'], ['lamba', 'Lamba', 'H'], ['motor', 'Motor', 'M'], ['vcc', 'Besleme', '+V'], ['gnd', 'Şase', 'GND']]],
  direnc: ['Direnç', [['karbon', 'Direnç', 'R', 'sabit'], ['pot', 'Potansiyometre', 'P'], ['ldr', 'LDR', 'LDR'], ['ntc', 'NTC', 'NTC']]],
  kon: ['Kondansatör, bobin', [['seramik', 'Kondansatör', 'C', 'kon'], ['elko', 'Elektrolitik', 'C'], ['bobin', 'Bobin', 'L'], ['trafo', 'Trafo', 'TR']]],
  yari: ['Yarı iletken', [['diyot', 'Diyot', 'D'], ['zener', 'Zener diyot', 'D'], ['led', 'LED', 'D'], ['entegre', 'Entegre', 'U'], ['npn', 'NPN transistör', 'T'], ['pnp', 'PNP transistör', 'T']]],
};
const ALL = Object.values(G).flatMap(([, l]) => l).map(([k, n, h, s]) => ({ k, n, h, s: s || k }));
const tile = (e) => `<li><span class="rk-pic">${pic(e.k, e.n)}</span>${sym(e.s, `${e.n} sembolü`)}<b>${e.n}</b><i>${e.h}</i></li>`;
const NOTE = {
  kumanda: '<div class="tip"><span>Pilde <b>uzun</b> çizgi artı, <b>kısa</b> çizgi eksi uçtur. <b>Şase</b>, devrenin ortak eksi hattıdır: aynı GND işareti olan yerler birbirine bağlıdır.</span></div>',
  direnc: `<div class="sy-2"><figure>${sym('sabit', 'ANSI direnç sembolü')}<figcaption><b>ANSI</b> Amerika</figcaption></figure><figure>${sym('direk', 'IEC direnç sembolü')}<figcaption><b>IEC</b> uluslararası</figcaption></figure></div><div class="tip"><span>İkisi de <b>dirençtir</b>. Bir şemada yalnız birini kullan.</span></div>`,
  kon: '<div class="tip"><span>Elektrolitikte <b>+</b> işareti kutbu gösterir. Düz levha artı uçtur.</span></div>',
  yari: '<div class="tip"><span>Ok akımın yönünü gösterir. NPN’de ok <b>dışarı</b>, PNP’de <b>içeri</b> bakar.</span></div>',
};
function mountSyms(P) {
  const draw = (g) => {
    P.innerHTML = `<p>Elemanın kendisi, sembolü ve şemadaki <b>kısa adı</b>.</p>
      <div class="chips">${Object.entries(G).map(([k, [t]]) => `<button class="chip ${k === g ? 'on' : ''}" data-g="${k}">${t}</button>`).join('')}</div>
      <ul class="sy-list">${G[g][1].map(([k]) => tile(ALL.find((e) => e.k === k))).join('')}</ul>${NOTE[g]}`;
    $$('[data-g]', P).forEach((b) => b.addEventListener('click', () => draw(b.dataset.g)));
  };
  draw('kumanda');
}

/* ---------- Kurallar ---------- */
const R = (x, y, rot = 0, k = 1) => `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${k})"><path d="${zigH(-30, 0)}" vector-effect="non-scaling-stroke"/></g>`;
const dot = (x, y) => `<circle cx="${x}" cy="${y}" r="4" fill="currentColor" stroke="none"/>`;
const NOCROSS = '<path d="M8 48H122M65 8V88"/>';
const NO = '✗ Yanlış', YES = '✓ Doğru';
const pair = (a, b, x) => `<path d="M4 28H8M4 72H8"/>${R(38, 28)}${R(38, 72)}${label(74, x ? 25 : 33, a, 15, 'start')}${label(74, x ? 69 : 77, b, 15, 'start')}${x ? label(74, 42, '1 kΩ', 14, 'start') + label(74, 86, '10 kΩ', 14, 'start') : ''}`;
// [başlık, açıklama, [çizim, doğru mu, yazı] x 2]
const RULES = [
  ['Hatları yatay ve dikey çiz', 'Köşeler 90° olur, eğik hat çizilmez.',
    [`<path d="M8 20L36 46M96 46L122 78"/>${R(66, 46)}`, 0, NO], [`<path d="M8 20V46H36M96 46H122V78"/>${R(66, 46)}`, 1, YES]],
  ['Bağlı hatlara nokta koy', 'Noktasız kesişen hatlar birbirine değmez, üst üste geçer. Elinden geldikçe hatları hiç kesiştirme.',
    [NOCROSS + dot(65, 48), 1, 'Bağlı'], [NOCROSS, 1, 'Bağlı değil']],
  ['Her elemanın adını ve değerini yaz', 'Aynı ad iki kez kullanılmaz. Elemanlar sırayla numaralanır: R1, R2, R3.',
    [pair('R1', 'R1'), 0, NO], [pair('R1', 'R2', 1), 1, YES]],
  ['Aynı boyda ve hizalı çiz', 'Aynı tür elemanların sembolü eşit boyda olur.',
    [`<path d="M4 30H8M68 30H88M106 52H122M88 30V52"/>${R(38, 30, 0, 1)}${R(97, 52, 0, 0.3)}`, 0, NO], [`<path d="M2 46H8M56 46H74M122 46H128"/>${R(32, 46, 0, 0.8)}${R(98, 46, 0, 0.8)}`, 1, YES]],
];
const RULES_HTML = `<p>Şemanı herkes aynı şekilde okuyabilsin diye uyulan kurallar:</p>
  ${RULES.map(([t, d, ...f], i) => `<div class="ru"><h3>${i + 1}. ${t}</h3><div class="ru-2">${f.map(([b, ok, c]) => `<figure class="${ok ? 'ok' : 'no'}">${svg('0 0 130 96', b, ` role="img" aria-label="${t}: ${c}"`)}<figcaption>${c}</figcaption></figure>`).join('')}</div><p>${d}</p></div>`).join('')}`;

/* ---------- Çiz: aynı devre beş adımda ---------- */
const DRAW = [
  ['Kaynak', 'Kaynağı <b>sola</b> koy', 'Şema soldan sağa okunur. Artı ucu yukarı gelsin.',
    `<path d="M22 84H50M36 84V72M36 98V110"/><path d="M29 98H43" stroke-width="4.500"/>${label(18, 78, '+', 15)}`],
  ['Elemanlar', '<b>Hizalı</b> yerleştir', 'Aralarında boşluk bırak. Yazılar da sığacak.',
    `${R(114, 34)}${R(180, 97, 90)}<path d="M244 96H276M244 110H276" stroke-width="3.200"/>`],
  ['Hatlar', '<b>Yatay</b> ve <b>dikey</b> bağla', 'Cetvel kullan. Köşeler 90° olur.',
    '<path d="M36 72V34H84M144 34H260V96M180 34V67M180 127V160M36 110V160H260V110"/>'],
  ['Noktalar', 'Birleşime <b>nokta</b> koy', 'Bu devrede hatların birleştiği iki yer var.', dot(180, 34) + dot(180, 160)],
  ['Yazılar', '<b>Ad</b> ve <b>değer</b> yaz', 'Şema bitti. Kuralları tek tek kontrol et.',
    `${label(58, 96, '9 V', 14, 'start')}${label(114, 18, 'R1', 14)}${label(114, 60, '1 kΩ', 14)}${label(196, 94, 'R2', 14, 'start')}${label(196, 111, '10 kΩ', 14, 'start')}${label(282, 100, 'C1', 14, 'start')}${label(282, 117, '1 µF', 13, 'start')}`],
];
function mountDraw(P) {
  let k = 1;
  const draw = (focus) => {
    const end = k === DRAW.length;
    P.innerHTML = `<p>Bir şema beş adımda çizilir. Yeni çizilen kısım <b>yeşildir</b>.</p>
      <div class="figure mt-fig">${svg('0 0 320 176', DRAW.slice(0, k).map((d, i) => (i === k - 1 ? `<g color="var(--accent)" stroke="var(--accent)">${d[3]}</g>` : d[3])).join(''), ` role="img" aria-label="Devre şeması, ${k}. adım: ${DRAW[k - 1][0]}"`)}</div>
      <ol class="kr-rows mt-rows lc-rows" aria-live="polite">${DRAW.map(([t, r], i) => `<li class="${i < k ? (i === k - 1 ? 'now' : 'ok') : ''}"><span>${t}</span><span>${i < k ? r : ''}</span></li>`).join('')}</ol>
      <div class="tip mt-tip">${DRAW[k - 1][2]}</div>
      <button class="btn block" data-a="go">${end ? 'Baştan çiz' : 'Sonraki adım'}</button>`;
    const go = $('[data-a=go]', P);
    go.addEventListener('click', () => { k = end ? 1 : k + 1; draw(true); });
    if (focus) go.focus({ preventScroll: true });
  };
  draw();
}

/* ---------- Alıştırma: içinde tek hata olan şema ---------- */
const BAD = {
  egik: ['Eğik hat çizilmiş', 'Hatlar yatay ve dikey çizilir, köşeler 90° olur.'],
  nokta: ['Birleşim noktaları eksik', 'Hatların birleştiği iki yere nokta konur.'],
  ad: ['İki elemana aynı ad verilmiş', 'İki direnç de R1 olmuş. Biri R2 olmalı.'],
  deger: ['Değerler yazılmamış', 'Her elemanın değeri yanına yazılır: 10 kΩ, 100 µF gibi.'],
  boy: ['Dirençler farklı boyda', 'Aynı tür elemanlar eşit boyda çizilir.'],
  yok: ['Hata yok', 'Hatlar düz, noktalar yerinde, adlar ve değerler tam.'],
};
function schem(bad = 'yok') {
  const v = bad !== 'deger', small = bad === 'boy';
  return svg('0 0 320 190', `
    <path d="M36 84V34H84M144 34H180M36 98V160H260V110"/><path d="${bad === 'egik' ? 'M180 34L260 72V96' : 'M180 34H260V96'}"/>
    <path d="M22 84H50"/><path d="M29 98H43" stroke-width="4.500"/>${label(18, 78, '+', 15)}
    ${R(114, 34)}<path d="M180 34V${small ? 85 : 67}M180 ${small ? 109 : 127}V160"/>${R(180, 97, 90, small ? 0.4 : 1)}
    <path d="M244 96H276M244 110H276" stroke-width="3.200"/>
    ${bad === 'nokta' ? '' : dot(180, 34) + dot(180, 160)}
    ${v ? label(58, 96, '9 V', 14, 'start') : label(58, 96, 'BT1', 14, 'start')}${label(114, 18, 'R1', 14)}${v ? label(114, 60, '1 kΩ', 14) : ''}
    ${label(196, 94, bad === 'ad' ? 'R1' : 'R2', 14, 'start')}${v ? label(196, 111, '10 kΩ', 14, 'start') : ''}
    ${label(282, 100, 'C1', 14, 'start')}${v ? label(282, 117, '1 µF', 13, 'start') : ''}`, ' role="img" aria-label="Pil, iki direnç ve bir kondansatörlü devre şeması"');
}
let deck = [];
// Karıştırılan semboller önce şıklara girer
const NEAR = {
  npn: ['pnp', 'diyot'], pnp: ['npn', 'diyot'], diyot: ['zener', 'led'], zener: ['diyot', 'led'], led: ['diyot', 'zener'],
  seramik: ['elko', 'pil'], elko: ['seramik', 'pil'], pil: ['seramik', 'elko'], anahtar: ['buton', 'role'], buton: ['anahtar', 'role'], role: ['anahtar', 'buton'],
  lamba: ['motor', 'ac'], motor: ['lamba', 'ac'], ac: ['lamba', 'motor'], karbon: ['pot', 'ldr'], pot: ['karbon', 'ntc'], ldr: ['ntc', 'pot'], ntc: ['ldr', 'pot'],
  bobin: ['trafo', 'karbon'], trafo: ['bobin', 'role'], gnd: ['vcc', 'pil'], vcc: ['gnd', 'pil'], direk: ['bobin', 'pot'],
};
const IEC = { k: 'direk', n: 'Direnç', h: 'R', s: 'direk' };
const pickNames = (e) => {
  const near = (NEAR[e.k] || []).map((k) => ALL.find((x) => x.k === k));
  // Dikdörtgen direnç ile sigorta aynı soruda çıkmaz
  const rest = shuffle(ALL.filter((x) => x !== e && x.n !== e.n && !near.includes(x) && !(e.k === 'direk' && x.k === 'sigorta') && !(e.k === 'sigorta' && x.k === 'karbon')));
  return [...near, ...rest].slice(0, 3).map((x) => x.n);
};
function nextQ() {
  if (!deck.length) {
    const errs = shuffle(Object.keys(BAD)).map((k) => ['err', k]), syms = shuffle([...ALL, IEC]).map((e) => ['sym', e]);
    const harf = shuffle(['R', 'C', 'L', 'D', 'T', 'F', 'TR', 'U', 'RL', 'S', 'BT', 'M']).map((h) => ['harf', h]);
    // Sırayla: iki sembol, bir hatalı şema, bir harf
    while (syms.length) { deck.push(...syms.splice(0, 2)); if (errs.length) deck.push(errs.pop()); if (harf.length) deck.push(harf.pop()); }
  }
  const [t, x] = deck.shift();
  if (t === 'err') {
    const opts = shuffle([x, ...shuffle(Object.keys(BAD).filter((k) => k !== x && k !== 'yok')).slice(0, x === 'yok' ? 3 : 2), ...(x === 'yok' ? [] : ['yok'])]);
    return { html: `<p class="q-text">Bu şemadaki çizim hatası ne?</p><div class="figure">${schem(x)}</div>`, opts: opts.map((k) => BAD[k][0]), right: BAD[x][0], exp: BAD[x][1] };
  }
  if (t === 'harf') {
    const NM = { D: 'Diyot', S: 'Anahtar', T: 'Transistör', C: 'Kondansatör' };
    const nm = (h) => NM[h] || ALL.find((e) => e.h === h).n;
    const others = shuffle(['R', 'C', 'L', 'D', 'T', 'F', 'TR', 'U', 'RL', 'S', 'BT', 'M'].filter((h) => h !== x)).slice(0, 3).map(nm);
    return { html: `<p class="q-text">Şemada <b class="hs-ad">${x}1</b> yazıyor. Bu hangi eleman?</p>`, opts: shuffle([nm(x), ...others]), right: nm(x), exp: `${nm(x)} şemada <b>${x}</b> harfiyle gösterilir. 1, sıra numarasıdır.` };
  }
  return { html: `<p class="q-text">Bu sembol hangi elemanın?</p><div class="hs-q hs-sym">${sym(x.s, 'Sorulan sembol')}</div>`, opts: shuffle([x.n, ...pickNames(x)]), right: x.n, exp: x === IEC ? 'Dikdörtgen, direncin <b>IEC</b> sembolüdür. Zikzakla aynı anlama gelir.' : `${x.n}. Şemadaki kısa adı <b>${x.h}</b>.` };
}

export const DRAW_TOPIC = {
  id: 'devre-cizimi', title: 'Devre Çizimi ve Semboller', short: 'Elemanların sembolleri ve şema çizme kuralları',
  html: `
    <div class="seg bb-tabs" role="tablist" aria-label="Sayfa bölümleri">
      <button role="tab" data-t="sem">Semboller</button><button role="tab" data-t="kural">Kurallar</button><button role="tab" data-t="ciz">Çiz</button><button role="tab" data-t="soru">Alıştırma</button>
    </div>
    <svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>${RES_DEFS}${RK_DEFS}</defs></svg>
    <section data-p="sem"><div id="syA"></div></section>
    <section data-p="kural">${RULES_HTML}</section>
    <section data-p="ciz"><div id="syD"></div></section>
    <section data-p="soru"><div id="syQ"></div></section>`,
  mount: (el) => { mountSyms($('#syA', el)); mountDraw($('#syD', el)); mountMcq($('#syQ', el), nextQ); mountTabs(el); },
};

// Kondansatör sayfası ve test soruları da kullanır
export { SYM, sym, pic as symPic, schem, leg, tx, dot, ECAP, CDISC, NOCROSS };
