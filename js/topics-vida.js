// 3.2 Vidalama, 3.3 Eğeleme
import { $, shuffle } from './util.js';
import { mountTabs, mountMcq } from './topics-b6.js';
import { rows } from './topics-diode.js';
import { pic, t, line, stepper, bindStep } from './topics-solder.js';
import { deckOf, tabs, choose, pick } from './topics-vam.js';
import { example } from './topics-guc.js';

const fig = (s) => `<div class="figure ld-fig">${s}</div>`;
const EDGE = '#59646b', DARK = '#2c3033', HOT = '#d0473a', GR = '#1f8a4c', OR = '#e07b1f', YE = '#f2b632', STEEL = '#cfd6da', WOOD = '#c99b5b', VISE = '#4f7f9c', VD = '#33566b';
const S2 = `stroke="${EDGE}" stroke-width="2"`;
const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const steps = (box, L, draw) => { const go = (i, f) => { box.innerHTML = stepper(L, i, draw, 'Baştan izle'); bindStep(box, i, L.length, go); if (f) $(f, box).focus({ preventScroll: true }); }; go(0); };
const no = (x, y, r = 10) => line(`M${x - r} ${y - r}L${x + r} ${y + r}M${x + r} ${y - r}L${x - r} ${y + r}`, HOT, 6);
const ok = (x, y) => line(`M${x - 11} ${y}L${x - 3} ${y + 9}L${x + 12} ${y - 10}`, GR, 6);
const plain = (s) => s.replace(/<[^>]+>/g, '');
const others = (o, k, f, n = 3) => shuffle(Object.keys(o).filter((x) => x !== k)).slice(0, n).map(f);

/* ===================== Vidalama ===================== */
// Yandan vida: baş solda. pitch: diş aralığı, tip: sivri uç
const shank = (x0, x1, h, pitch, tip) => `<path d="M${x0} ${70 - h}H${x1}${tip ? `L${x1 + tip} 70L${x1} ${70 + h}` : `V${70 + h}`}H${x0}Z" fill="#c3cbcf" ${S2}/>${Array.from({ length: Math.floor((x1 - x0) / pitch) }, (_, i) => `<path d="M${x0 + 5 + i * pitch} ${70 + h + 3}L${x0 + 5 + i * pitch + pitch * 0.5} ${70 - h - 3}" stroke="${EDGE}" stroke-width="3"/>`).join('')}`;
const SCREW = {
  sac: ['Sac vidası', 'Sac, pano içi', 'Dişi uca kadar gider, <b>sıktır</b>. İnce metale kendi dişini açar.', () => `<path d="M58 46Q36 48 36 70T58 94Z" fill="#8d979c" ${S2}/>${shank(58, 210, 12, 13, 26)}${line('M214 80L219 61M225 75L229 65', EDGE, 3)}`],
  aga: ['Ağaç vidası', 'Ahşap, sunta', 'Dişi <b>seyrek ve derindir</b>, ahşaba tutunur. Metale tutunmaz.', () => `<path d="M34 44V96L60 80V60Z" fill="#c9a94a" stroke="#8a6d1c" stroke-width="2"/>${shank(60, 226, 10, 22, 34)}`],
  civ: ['Cıvata, somun', 'İki metal parça', 'Ucu düzdür, parçanın <b>öbür yanından somunla</b> sıkılır. En sağlam bağlantıdır, sökülüp takılır.', () => `<rect x="34" y="40" width="26" height="60" rx="3" fill="#8d979c" ${S2}/>${line('M34 60H60M34 80H60', EDGE, 2)}${shank(60, 236, 13, 10, 0)}<rect x="178" y="36" width="10" height="68" fill="#e6ebee" ${S2}/><rect x="188" y="42" width="28" height="56" rx="3" fill="#8d979c" ${S2}/>${line('M188 60H216M188 80H216', EDGE, 2)}${t(183, 124, 'Pul', 'middle', 13)}${t(212, 34, 'Somun', 'middle', 13)}`],
};
const screwFig = (k) => pic(290, 136, SCREW[k][3](), SCREW[k][0], 10, 6);

const hex = (x, y, r, a = 0) => Array.from({ length: 6 }, (_, i) => `${i ? 'L' : 'M'}${(x + r * Math.cos((i * 60 + a) * Math.PI / 180)).toFixed(1)} ${(y + r * Math.sin((i * 60 + a) * Math.PI / 180)).toFixed(1)}`).join('') + 'Z';
const cross = (x, y, w, r) => `<path d="M${x - w} ${y - r}h${2 * w}v${r - w}h${r - w}v${2 * w}h${w - r}v${r - w}h${-2 * w}v${w - r}h${w - r}v${-2 * w}h${r - w}Z" fill="${DARK}"/>`;
const grip = `<rect x="218" y="56" width="88" height="36" rx="12" fill="${OR}" stroke="#8a4f17" stroke-width="2"/><rect x="172" y="69" width="46" height="10" fill="#b4bec4" ${S2}/>`;
// [ad, alet, açıklama, baş çizimi, alet çizimi]
const HEAD = {
  duz: ['Düz', 'Düz tornavida', 'Ağzı yarığı <b>tam doldurmalı</b>. Dar uç yarığı bozar.', () => `<path d="M34 69H126V79H34Z" fill="${DARK}"/>`, `${grip}<path d="M172 68L150 62V86L172 80Z" fill="#8d979c" ${S2}/>`],
  ph: ['PH', 'PH yıldız tornavida', 'En yaygın yıldız baştır. Yalnız <b>artı</b> işareti vardır.', () => cross(80, 74, 7, 30), `${grip}<path d="M172 67L154 71V77L172 81Z" fill="#8d979c" ${S2}/>`],
  pz: ['PZ', 'PZ yıldız tornavida', 'Artının arasında <b>ince çizgiler</b> vardır. Ucu daha iyi kavrar. PH ucu bunda boşluk yapar, başı sıyırır.', () => `${line('M58 52L102 96M102 52L58 96', '#59646b', 2.5)}${cross(80, 74, 7, 30)}`, `${grip}<path d="M172 67L158 69L152 72V76L158 79L172 81Z" fill="#8d979c" ${S2}/>${line('M160 70L168 78', EDGE, 1.5)}`],
  aly: ['Alyan', 'Alyan anahtarı', 'Başın içi <b>altıgen çukurdur</b>. L biçimli anahtar dibe kadar oturmalı.', () => `<path d="${hex(80, 74, 25)}" fill="${DARK}"/>`, `${line('M166 74H284Q294 74 294 84V124', '#59646b', 13)}${line('M166 74H284Q294 74 294 84V124', '#9aa5ab', 9)}`],
  alt: ['Altıgen', 'Açık ağız anahtar', 'Başı <b>dıştan</b> tutulur. Anahtar numarası başın genişliğidir.', () => '', `<rect x="200" y="64" width="104" height="20" rx="8" fill="#9aa5ab" ${S2}/><path d="M212 58Q200 44 180 46L166 52L188 64V84L166 96L180 102Q200 104 212 90Z" fill="#9aa5ab" ${S2}/>`],
};
const headFig = (k) => pic(320, 148, `${k === 'alt' ? `<path d="${hex(80, 74, 50)}" fill="#c3cbcf" stroke="${EDGE}" stroke-width="3"/><circle cx="80" cy="74" r="32" stroke="#9aa5ab" stroke-width="2"/>` : `<circle cx="80" cy="74" r="50" fill="#c3cbcf" stroke="${EDGE}" stroke-width="3"/>${HEAD[k][3]()}`}${HEAD[k][4]}`, `${HEAD[k][0]} vida başı ve aleti`);

// Ahşap tabana vida. a: eğim, d: girme, m: alet
const boards = '<rect x="30" y="92" width="260" height="20" fill="#dfe4e7" stroke="#59646b" stroke-width="2"/><rect x="30" y="112" width="260" height="56" fill="#c99b5b" stroke="#7d5a2b" stroke-width="2"/>';
// Kılavuz delik: üstteki sacda geniş, ahşapta dar
const hol = (x, h) => `<rect x="${x - 9}" y="92" width="18" height="20" fill="#f3efe4" ${S2}/><rect x="${x - 5}" y="112" width="10" height="${h - 20}" fill="#f3efe4" ${S2}/>`;
const vis = (x, a) => `<g transform="rotate(${a} ${x} 92) translate(${x - 160} 4)"><path d="M148 36H172L165 46H155Z" fill="#c9a94a" stroke="#8a6d1c" stroke-width="2"/><path d="M155 46H165V80L160 92L155 80Z" fill="#c3cbcf" ${S2}/>${line('M153 54l14 -5M153 64l14 -5M153 74l14 -5', EDGE, 2.5)}</g>`;
const drive = (a, d, o = {}) => pic(320, 180, `${boards}${o.hole ? hol(160, o.hole) : ''}${o.only ? '' : `<g transform="rotate(${a} 160 92) translate(0 ${d})"><path d="M148 36H172L165 46H155Z" fill="#c9a94a" stroke="#8a6d1c" stroke-width="2"/><path d="M155 46H165V80L160 92L155 80Z" fill="#c3cbcf" ${S2}/>${line('M153 54l14 -5M153 64l14 -5M153 74l14 -5', EDGE, 2.5)}${o.tool === 0 ? '' : `<rect x="156" y="10" width="8" height="28" fill="#8d979c" ${S2}/><rect x="148" y="${-40}" width="24" height="52" rx="8" fill="${OR}" stroke="#8a4f17" stroke-width="2"/>`}</g>`}${o.x || ''}`, 'Vidanın ahşap tabana takılması');
const DRIVE = [
  ['Yeri işaretle', 'Deliğin merkezini işaretle, <b>nokta</b> vur.', 'İki parçanın delikleri üst üste gelmeli.', () => drive(0, 0, { only: 1, x: `${line('M160 64V90M152 80L160 91L168 80', HOT, 4)}${t(160, 54, 'Nokta', 'middle', 15)}` })],
  ['Kılavuz delik aç', 'Ahşapta vidadan <b>ince</b> bir delik del. Üstteki sacın deliği vidadan biraz <b>geniş</b> olur.', 'Kılavuz delik açılmazsa ahşap çatlayabilir. Çok geniş açılırsa vida tutmaz.', () => drive(0, 0, { only: 1, hole: 56 })],
  ['Başa uygun alet seç', 'Alet vidanın başına <b>boşluksuz</b> otursun.', 'Boşluk varsa baş sıyrılır, vida zor sökülür.', () => headFig('ph')],
  ['Dik başlat', 'Vidayı <b>dik</b> tut, ilk turları elinle ver.', 'Eğik giren vida dişi bozar, parçalar arasında boşluk bırakır.', () => drive(0, 0, { only: 1, x: `${hol(90, 56)}${vis(90, 0)}${ok(128, 58)}${t(90, 24, 'Dik', 'middle', 15)}${hol(214, 56)}${vis(214, 14)}${no(270, 58)}${t(226, 24, 'Eğik', 'middle', 15)}` })],
  ['Sık', 'Alete bastırarak çevir. Parçalar kapanınca <b>dur</b>.', 'Fazla sıkarsan diş sıyrılır ya da baş kopar. Saat yönü sıkar, tersi söker.', () => drive(0, 56, { x: `${line('M196 52A38 16 0 1 1 124 52M118 42L124 54L136 48', GR, 4)}${ok(252, 60)}` })],
];
const KEY = { 3: '5,5', 4: '7', 5: '8', 6: '10' };
const WORK = [
  () => { const m = rnd(3, 6); return [`İki metal parça <b>M${m}</b> altıgen başlı cıvatayla birleşecek.`, 'civ', 'alt', `${KEY[m]} mm açık ağız anahtar. Başı bir anahtarla tut, somunu öbürüyle çevir.`]; },
  () => ['Ahşap tabana ince bir sac tutturulacak. Vida başı <b>PZ</b>.', 'aga', 'pz', 'Sacda vidanın geçeceği delik, ahşapta kılavuz delik açılır.'],
  () => ['Pano sacına kablo kanalı tutturulacak. Vida başı <b>PH</b>.', 'sac', 'ph', 'Sac incedir, vida kendi dişini açar.'],
  () => ['Motor, metal ayağına <b>alyan</b> başlı vidayla bağlanacak.', 'civ', 'aly', 'Titreşimde gevşemesin diye yaylı pul konur.'],
  () => ['Eski bir ahşap kutunun <b>düz</b> yarıklı vidası değişecek.', 'aga', 'duz', 'Ağzı yarığa tam oturan tornavidayı seç.'],
];
const wEx = () => { const [w, s, h, e] = pick(WORK)(); return { w, s, h, e }; };
const vNext = deckOf(() => [
  ...['duz', 'ph', 'pz', 'aly', 'alt'].map((k) => () => ['Bu vida hangi aletle sıkılır?', HEAD[k][1], others(HEAD, k, (x) => HEAD[x][1]), plain(HEAD[k][2]), headFig(k)]),
  ...Object.keys(SCREW).map((k) => () => ['Bu hangi vidadır?', SCREW[k][0], others(SCREW, k, (x) => SCREW[x][0]), plain(SCREW[k][2]), screwFig(k)]),
  () => { const m = rnd(3, 6); return [`M${m} somun kaç numara anahtarla sıkılır?`, `${KEY[m]} mm`, Object.values(KEY).filter((x) => x !== KEY[m]).map((x) => `${x} mm`), 'Anahtar numarası somunun genişliğidir, cıvatanın çapı değildir.']; },
  () => ['İki metal lama ağaç vidasıyla birleşir mi?', 'Hayır, dişi metale tutunmaz', ['Evet, en sağlamı odur', 'Evet, uzun olursa'], 'Cıvata ve somun kullanılır.'],
  () => ['Ahşapta kılavuz delik neden açılır?', 'Ahşap çatlamasın diye', ['Vida gevşek dursun diye', 'Vida görünmesin diye'], 'Delik vidadan ince olur.', drive(0, 0, { only: 1, hole: 56 })],
  () => ['Bu vidalamada yanlış olan nedir?', 'Vida eğik duruyor', ['Vida çok kısa', 'Ahşap kalın'], 'Vida yüzeye dik başlatılır.', drive(14, 4, { hole: 56, tool: 0 })],
  () => ['Vida hangi yönde sıkılır?', 'Saat yönünde', ['Saat yönünün tersine', 'İki yönde de'], 'Ters yönde sökülür.'],
  () => ['Tornavida ucu vida başında oynuyor. Ne yaparsın?', 'Uygun ucu takarım', ['Daha çok bastırırım', 'Pense kullanırım', 'Çekiçle vururum'], 'Oynayan uç vidanın başını sıyırır.'],
]);
export const SCREW_TOPIC = {
  id: 'vidalama', title: 'Vidalama', short: 'Vida çeşitleri, vida başları, doğru alet',
  html: tabs([['vid', 'Vida'], ['bas', 'Baş'], ['sik', 'Sık'], ['orn', 'Örnek'], ['soru', 'Alıştırma']], 'vd'),
  mount: (el) => {
    choose($('#vdvid', el), [['k', Object.entries(SCREW).map(([k, v]) => [k, v[0]])]], ([k], c) => `${c(0)}${fig(screwFig(k))}${rows([['Nerede', SCREW[k][1]]])}<p>${SCREW[k][2]}</p>`);
    choose($('#vdbas', el), [['k', Object.entries(HEAD).map(([k, v]) => [k, v[0]])]], ([k], c) => `${c(0)}${fig(headFig(k))}${rows([['Alet', HEAD[k][1]]])}<p>${HEAD[k][2]}</p>`);
    $('#vdbas', el).insertAdjacentHTML('afterend', `<h3>Hangi anahtar?</h3>${rows(Object.entries(KEY).map(([m, a]) => [`M${m} somun`, `${a} mm`]))}`);
    steps($('#vdsik', el), DRIVE, (i) => DRIVE[i][3]());
    $('#vdsik', el).insertAdjacentHTML('afterend', '<div class="warn"><b>Güvenlik</b>Pano ve klemens vidasına dokunmadan önce <b class="in">enerjiyi kes</b>. Parçayı avucunda tutup vidalama, tornavida kayar.</div>');
    example($('#vdorn', el), { w: 'İki metal parça <b>M4</b> altıgen başlı cıvatayla birleşecek.', s: 'civ', h: 'alt', e: '7 mm açık ağız anahtar. Başı bir anahtarla tut, somunu öbürüyle çevir.' }, wEx, (r, o) => `<p>${r.w}</p><p>Hangi vida, hangi alet?</p>${o ? `${fig(screwFig(r.s))}${rows([['Vida', SCREW[r.s][0]], ['Alet', HEAD[r.h][1]]])}<p>${r.e}</p>` : ''}`);
    mountMcq($('#vdsoru', el), vNext); mountTabs(el);
  },
};

/* ===================== Eğeleme ===================== */
const hatch = (x0, x1, y0, y1, w) => `<path d="${Array.from({ length: Math.floor((x1 - x0 - 10) / w) }, (_, i) => `M${x0 + 4 + i * w} ${y1 - 3}L${x0 + 4 + i * w + 8} ${y0 + 3}`).join('')}" stroke="#59646b" stroke-width="1.500"/>`;
const FILE = {
  duz: ['Düz', 'Düz kenar, lama ucu', 'En çok kullanılan eğedir. Kesilen kenarı düzeltir.', `<rect x="250" y="62" width="50" height="14" fill="${OR}" ${S2}/>`],
  yuv: ['Yuvarlak', 'Delik içi', 'Deliğin çapağını alır, deliği biraz büyütür. Delikten <b>ince</b> olmalı.', `<circle cx="275" cy="69" r="20" fill="${OR}" ${S2}/>`],
  yar: ['Yarım yuvarlak', 'Geniş kavis', 'Bir yüzü düz, bir yüzü kavislidir. Panoda açılan <b>geniş deliğin</b> içinde kullanılır.', `<path d="M248 78A27 27 0 0 1 302 78Z" fill="${OR}" ${S2}/>`],
  ucg: ['Üçgen', 'Dar köşe', 'Köşesi <b>60°</b>’dir, dar <b>iç köşelere</b> girer. 60°’den dar yere sığmaz.', `<path d="M275 46L300 88H250Z" fill="${OR}" ${S2}/>`],
};
const fileFig = (k) => pic(320, 120, `<rect x="14" y="52" width="66" height="32" rx="12" fill="${WOOD}" stroke="#7d5a2b" stroke-width="2"/><rect x="80" y="64" width="12" height="8" fill="#8d979c" ${S2}/><path d="M92 54H218L228 58V78L218 82H92Z" fill="#b4bec4" ${S2}/>${hatch(92, 222, 54, 82, 7)}${FILE[k][3]}${t(160, 108, 'Gövde', 'middle', 13)}${t(46, 108, 'Sap', 'middle', 13)}${t(275, 112, 'Kesiti', 'middle', 13)}`, `${FILE[k][0]} eğe ve kesiti`);
const teeth = pic(320, 92, `<rect x="18" y="32" width="130" height="34" fill="#b4bec4" ${S2}/>${hatch(18, 146, 32, 66, 12)}<rect x="172" y="32" width="130" height="34" fill="#b4bec4" ${S2}/>${hatch(172, 300, 32, 66, 4.5)}${t(83, 22, 'İri diş', 'middle', 15)}${t(237, 22, 'İnce diş', 'middle', 15)}${t(83, 85, 'Çok talaş', 'middle', 13)}${t(237, 85, 'Düzgün yüzey', 'middle', 13)}`, 'İri dişli ve ince dişli eğe');
// Mengenedeki parça ve eğe. y: eğenin yüksekliği
const fileWork = (o = {}) => { const y = o.y ?? 46; return pic(320, 176, `<rect x="130" y="62" width="66" height="60" fill="#c3cbcf" ${S2}/><path d="M76 96H130V176H76ZM196 96H250V176H196Z" fill="${VISE}" stroke="${VD}" stroke-width="2"/>${o.off ? '' : `<g transform="translate(${o.x || 0} 0) rotate(${o.a || 0} 163 ${y})"><rect x="22" y="${y - 6}" width="56" height="26" rx="10" fill="${WOOD}" stroke="#7d5a2b" stroke-width="2"/><rect x="78" y="${y + 4}" width="10" height="7" fill="#8d979c" ${S2}/><rect x="88" y="${y}" width="180" height="15" fill="#b4bec4" ${S2}/>${hatch(88, 268, y, y + 15, 7)}</g>`}${o.ar || ''}`, 'Mengenedeki parçanın eğelenmesi'); };
const arR = (y) => line(`M206 ${y}H288M276 ${y - 9}L289 ${y}L276 ${y + 9}`, GR, 5), arL = (y) => line(`M114 ${y}H42M52 ${y - 8}L41 ${y}L52 ${y + 8}`, '#7b868c', 4);
const FILING = [
  ['Eğeyi kontrol et', 'Sapı <b>sağlam ve takılı</b> olsun.', 'Sapsız eğenin sivri kuyruğu avuca batar.', () => fileFig('duz')],
  ['Parçayı bağla', 'Eğelenecek kenar çeneden <b>az</b> çıksın.', 'Çok çıkan parça titrer, ses çıkarır.', () => fileWork({ off: 1 })],
  ['İleri it', 'Eğeyi <b>düz</b> tut, iki elinle ileri iterken bastır.', 'Bir elin sapta, öbürü uçta olsun. Eğeyi sallarsan kenar yuvarlanır.', () => fileWork({ x: 14, ar: arR(22) })],
  ['Geri çekerken kaldır', 'Geri dönerken <b>bastırma</b>.', 'Dişler yalnız ileri giderken keser. Geri bastırmak dişleri köreltir.', () => fileWork({ y: 36, x: -14, ar: arL(18) })],
  ['Kontrol et', '<b>Gönye</b> koy, ışığa tut. Işık sızmıyorsa kenar düzdür.', 'Işık sızan yerde çukur var. Yüksek kalan yeri eğele.', () => pic(320, 160, `<rect x="110" y="70" width="150" height="64" fill="#c3cbcf" ${S2}/><path d="M78 40H272V70H110V146H78Z" fill="#aab4ba" ${S2}/>${t(190, 61, 'Gönye', 'middle', 15)}${ok(286, 106)}`, 'Kenarın gönyeyle kontrolü')],
  ['Eğeyi fırçala', 'Dişlerin arasındaki talaşı <b>tel fırçayla</b> temizle.', 'Dolmuş eğe kesmez, yüzeyi çizer. Talaşı üfleme, göze kaçar.', () => pic(320, 130, `<path d="M40 70H230V92H40Z" fill="#b4bec4" ${S2}/>${hatch(40, 230, 70, 92, 7)}<g transform="rotate(-14 190 46)"><rect x="140" y="24" width="140" height="16" rx="7" fill="${WOOD}" stroke="#7d5a2b" stroke-width="2"/><path d="${Array.from({ length: 9 }, (_, i) => `M${148 + i * 7} 41V62`).join('')}" stroke="${DARK}" stroke-width="2.500"/></g>`, 'Eğenin tel fırçayla temizlenmesi')],
];
// Sacdaki delikten geçen kablo
const burr = (k) => pic(320, 170, `<path d="M146 10H162V${k ? '60H146' : '56L170 62L158 62H146'}Z" fill="#b4bec4" ${S2}/><path d="M146 160H162V114L${k ? '162 110H146' : '171 107L158 108H146'}Z" fill="#b4bec4" ${S2}/><rect x="14" y="66" width="292" height="38" fill="#80502d" stroke="#4f3019" stroke-width="2"/>${k === 0 ? `<path d="M164 66H214L204 78H176Z" fill="#d98a3a" stroke="#8a4f17" stroke-width="2"/>${line('M188 60L182 44L194 46L188 28', HOT, 4)}` : ''}${k === 2 ? `<path d="M138 54H170V66H138ZM138 104H170V116H138Z" fill="${DARK}"/>` : ''}${t(46, 90, 'Kablo', 'middle', 14).replace(/fill="[^"]*"/, 'fill="#fff"')}${t(112, 28, 'Sac', 'middle', 15)}`, 'Sac deliğinden geçen kablo');
const BURR = [
  ['Çapaklı', 'Delik kenarındaki çapak <b>bıçak gibidir</b>. Kabloyu çekerken yalıtkanı soyar. Bakır saca değer: kısa devre ya da <b>elektrik çarpması</b>.'],
  ['Eğeli', 'Kenar düzgün, kablo rahat geçer. Deliğin <b>iki yüzünü</b> de eğele: çapak çoğu zaman arkada kalır.'],
  ['Lastik geçitli', 'Eğelenen deliğe <b>lastik geçit</b> takılırsa kablo saca hiç değmez. Titreşen yerde bile korunur.'],
];
const FW = [
  ['Lamanın kesilen ucunda iri çıkıntılar var.', 'duz', 'İri, sonra ince', 'Önce çıkıntıyı al, sonra yüzeyi düzelt.'],
  ['8 mm’lik deliğin içinde çapak kalmış.', 'yuv', 'İnce', '8 mm’den ince bir eğe seç, döndürerek sür.'],
  ['Pano kapağında pançla açılan 68 mm’lik deliğin kenarı pürüzlü.', 'yar', 'İnce', 'Kavisli yüzünü deliğin içine ver.'],
  ['Sacda kesilen V biçimli yuvanın dibi düzelecek.', 'ucg', 'İnce', 'Eğenin köşesi yuvanın dibine girer.'],
  ['W-otomat rayı testereyle kesildi, ucu keskin.', 'duz', 'İnce', 'Çapak alınmazsa sigorta raya oturmaz, kablo çizilir.'],
];
const fNext = deckOf(() => [
  ...FW.map(([w, k, , e]) => () => [`${w} Hangi eğe?`, FILE[k][0], others(FILE, k, (x) => FILE[x][0]), e]),
  ...['yuv', 'yar', 'ucg'].map((k) => () => ['Kesiti görünen eğe nerede kullanılır?', FILE[k][1], others(FILE, k, (x) => FILE[x][1]), plain(FILE[k][2]), fileFig(k)]),
  () => ['Eğe hangi yönde bastırılır?', 'İleri iterken', ['Geri çekerken', 'İki yönde de'], 'Dişler ileri giderken keser.', fileWork({ x: 14 })],
  () => ['Çapaklı delikten kablo geçerse ne olur?', 'Yalıtkanı soyulur', ['Kablo soğur', 'Akım azalır', 'Delik büyür'], 'Bakır saca değer, kısa devre ya da çarpılma olur.', burr(0)],
  () => ['Sapı çatlak eğe kullanılır mı?', 'Hayır', ['Evet, dikkatli olunursa', 'Evet, kısa işlerde'], 'Sap çıkarsa sivri kuyruk avuca batar.'],
  () => ['Son düzeltmede hangi diş seçilir?', 'İnce diş', ['İri diş', 'Fark etmez'], 'İri diş çok talaş alır, yüzeyi pürüzlü bırakır.', teeth],
  () => ['Kenarın düz olduğu nasıl anlaşılır?', 'Gönye konur, ışığa tutulur', ['Elle bakılır', 'Eğenin sesinden', 'Parça tartılır'], 'Işık sızan yer çukurdur.'],
  () => ['Eğe levye gibi kullanılırsa ne olur?', 'Kırılır', ['Bilenir', 'Eğilir, düzelir'], 'Eğe serttir ama kırılgandır.'],
]);
export const FILE_TOPIC = {
  id: 'egeleme', title: 'Eğeleme', short: 'Eğe çeşitleri, doğru hareket, çapak alma',
  html: tabs([['ege', 'Eğeler'], ['yap', 'Eğele'], ['cap', 'Çapak'], ['orn', 'Örnek'], ['soru', 'Alıştırma']], 'eg'),
  mount: (el) => {
    choose($('#egege', el), [['k', Object.entries(FILE).map(([k, v]) => [k, v[0]])]], ([k], c) => `${c(0)}${fig(fileFig(k))}${rows([['Nerede', FILE[k][1]]])}<p>${FILE[k][2]}</p>`);
    $('#egege', el).insertAdjacentHTML('afterend', `<h3>İri mi, ince mi?</h3>${fig(teeth)}<p>İşe <b>iri</b> dişle başla, <b>ince</b> dişle bitir.</p>`);
    steps($('#egyap', el), FILING, (i) => FILING[i][3]());
    choose($('#egcap', el), [['k', BURR.map((v, i) => [String(i), v[0]])]], ([k], c) => `<p>Pano sacındaki delikten kablo geçiyor.</p>${c(0)}${fig(burr(+k))}<p>${BURR[k][1]}</p>`);
    example($('#egorn', el), { f: FW[0] }, () => ({ f: pick(FW) }), (r, o) => `<p>${r.f[0]}</p><p>Hangi eğe?</p>${o ? `${fig(fileFig(r.f[1]))}${rows([['Eğe', FILE[r.f[1]][0]], ['Diş', r.f[2]]])}<p>${r.f[3]}</p>` : ''}`);
    mountMcq($('#egsoru', el), fNext); mountTabs(el);
  },
};

// Test soruları ve föyler de kullanır
export { screwFig, headFig, drive, fileFig, fileWork, burr, boards };
