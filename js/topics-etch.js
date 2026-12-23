// Plaket çıkarma: plaketin yapısı, patern aktarma yöntemleri, eritme adımları
import { $, $$, shuffle } from './util.js';
import { mountTabs, mountMcq } from './topics-b6.js';
import { chips, rows } from './topics-diode.js';
import { pic, t, line, stepper, bindStep, INK, CU } from './topics-solder.js';
import { CARD, BOARD, at } from './topics-pcb.js';

// Adım adım ilerleyen bölüm. L: [ad, ne yapılır, not, çizim]
export function mountSteps(P, L) {
  const fig = (i) => pic(320, 214, L[i][3](), `${i + 1}. adım: ${L[i][0]}`);
  const go = (i, f) => { P.innerHTML = stepper(L, i, fig, 'Baştan izle'); bindStep(P, i, L.length, go); if (f) $(f, P).focus({ preventScroll: true }); };
  go(0);
}
export const white = (s) => s.replace(INK, '#fff');

/* ---------- Kartın bakır yüzü (320 × 200, 8.2'deki R1 + LED kartının aynası) ---------- */
// Pedler: [x, y, bağlantı no]
export const PADS = [[56, 64, 0], [104, 64, 0], [184, 64, 1], [244, 80, 1], [244, 120, 2], [56, 136, 2]].map(([x, y, n]) => [320 - x, y, n]);
// o: draw yol sayısı (3) · ink boyalı · e eriyen oran 0-1 · hole delikli · tin lehimli · cut CNC izi · dull mat bakır
export function face(o = {}) {
  const T = CARD.seri.T.slice(0, o.draw ?? 3), c = o.ink ? INK : CU;
  const path = (w, col) => T.map((n) => n.map((p) => line(`M${p.map(([x, y]) => `${320 - x} ${y}`).join('L')}`, col, w)).join('')).join('');
  const P = PADS.filter((p) => p[2] < (o.draw ?? 3));
  const dots = (r, col) => P.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${col}"/>`).join('');
  let s = `<rect x="18" y="14" width="284" height="172" rx="6" fill="${o.dull ? '#b98a5c' : CU}" stroke="#8f7740" stroke-width="2"/>`;
  if (o.e) s += `<rect x="19" y="15" width="282" height="170" rx="5" fill="${BOARD}" fill-opacity="${o.e}"/>`;
  if (o.cut) s += path(17, BOARD) + dots(15, BOARD);
  s += path(9, c) + dots(11, c);
  if (o.e === 1 || o.cut) s += dots(11, c);
  if (o.hole) s += dots(4, '#2c3033');
  if (o.tin) s += P.filter((p, i) => i !== o.miss).map(([x, y]) => `<circle cx="${x}" cy="${y}" r="10" fill="#b9c1c5" stroke="#6d7579" stroke-width="1.500"/><circle cx="${x - 3}" cy="${y - 3}" r="3" fill="#fff"/>`).join('');
  if (o.gap) s += `<path d="M160 128l7 5l-5 5l8 7h14l-5 -6l6 -6l-7 -5Z" fill="${BOARD}"/>`;
  return s;
}
const faceAt = (o, x = 0, y = 7, s = 1) => at(x, y, s, face(o));

const pen = (x, y) => `<g transform="translate(${x} ${y}) rotate(-52)"><path d="M0 0L12 -5V5Z" fill="${INK}"/><rect x="12" y="-8" width="20" height="16" fill="#59646b"/><rect x="32" y="-11" width="112" height="22" rx="5" fill="#2c3033"/><rect x="46" y="-11" width="54" height="22" fill="#e9c46a"/>${t(73, 5, 'PCB', 'middle', 14)}</g>`;

/* ---------- Tanı ---------- */
// Kesit: k bakırın durumu (tam / yol), ink boya var mı
const cut = (k, ink) => pic(150, 92, `<rect x="12" y="46" width="126" height="28" fill="${BOARD}" stroke="#8f7740" stroke-width="1.500"/>${k === 'tam' ? `<rect x="12" y="36" width="126" height="10" fill="${CU}" stroke="#8d5216" stroke-width="1"/>` : [30, 92].map((x) => `<rect x="${x}" y="36" width="28" height="10" fill="${CU}" stroke="#8d5216" stroke-width="1"/>`).join('')}${ink ? [30, 92].map((x) => `<rect x="${x}" y="27" width="28" height="9" rx="3" fill="${INK}"/>`).join('') : ''}`, 'Plaketin kesiti');
const STAGE = [['1. Boş plaket', 'Bakır her yeri kaplar.', cut('tam')], ['2. Boyalı', 'Yalnız yolların üstü boyanır.', cut('tam', 1)], ['3. Eritilmiş', 'Açık kalan bakır erir.', cut('yol', 1)], ['4. Bitmiş', 'Boya silinir, yollar kalır.', cut('yol')]];
const LAYER = pic(320, 130, `<path d="M40 60L110 24H290L220 60Z" fill="${CU}" stroke="#8d5216" stroke-width="1.500"/><path d="M40 60H220V67H40Z" fill="#b8702a"/><path d="M220 60L290 24V31L220 67Z" fill="#9c5c1e"/><path d="M40 67H220V88H40Z" fill="${BOARD}" stroke="#8f7740" stroke-width="1.500"/><path d="M220 67L290 31V52L220 88Z" fill="#b89f62" stroke="#8f7740" stroke-width="1.500"/>${white(t(165, 47, 'Bakır', 'middle', 16))}${t(130, 83, 'Yalıtkan levha', 'middle', 15)}${t(130, 116, 'Bakır bir saç telinden ince', 'middle', 14)}`, 'Plaketin katmanları');
const TANI = `<p><b>Plaket</b>, üstü ince bakırla kaplı yalıtkan levhadır. Fazla bakırı kaldırınca geriye <b>yollar</b> kalır.</p>
  <div class="figure ld-fig">${LAYER}</div>
  <h3>Nasıl olur?</h3>
  <div class="bj-two ld-tools">${STAGE.map(([n, d, b]) => `<figure>${b}<figcaption><b>${n}</b>${d}</figcaption></figure>`).join('')}</div>
  <div class="tip"><span>Kural kısa: <b class="in">boyalı yer korunur, açık yer erir.</b></span></div>`;

/* ---------- Aktar: yöntemler ---------- */
const WAY = {
  kalem: { n: 'Kalem', how: 'Asit geçirmeyen kalemle yollar elle çizilir', good: 'Ucuz ve hızlı', bad: 'İnce yol çizmek zor', use: 'Okulda, basit devrede', ol: ['Plaketi zımparala.', 'Çizimin <b>aynasını</b> karbon kâğıdıyla bakıra geçir.', 'Yolları kalemle doldur.'], d: () => `${faceAt({ ink: 1, draw: 2 })}<circle cx="264" cy="143" r="11" fill="${INK}"/>${line('M264 143H156', INK, 9)}${pen(150, 145)}` },
  utu: { n: 'Ütüleme', how: 'Lazer yazıcı çıktısı ütüyle bakıra yapıştırılır', good: 'Elle çizimden daha düzgün', bad: 'Isı az gelirse yollar kopuk çıkar', use: 'Hobide ve okulda', ol: ['Plaketi zımparala.', 'Çizimi <b>lazer yazıcıyla</b> kuşe kâğıda bas.', 'Kâğıdı bakırın üstüne kapat, ütüle.', 'Plaketi soğut.', '<b>Suda beklet</b>, kâğıdı yavaşça soy.'], d: () => `${faceAt({ draw: 0 })}<rect x="34" y="34" width="226" height="148" fill="#fff" stroke="#b8c2c7" stroke-width="1.500"/><g opacity=".3">${CARD.seri.T.map((n) => n.map((p) => line(`M${p.map(([x, y]) => `${300 - x} ${y + 12}`).join('L')}`, INK, 7)).join('')).join('')}</g><path d="M112 108Q140 62 214 58Q250 58 250 108Q250 158 214 158Q140 154 112 108Z" fill="#cfd6da" stroke="#59646b" stroke-width="2"/><path d="M136 108Q158 78 212 76Q232 78 232 108Q232 138 212 140Q158 138 136 108Z" fill="#2f5f8f" stroke="#1d3d5e" stroke-width="2"/><rect x="164" y="98" width="62" height="20" rx="10" fill="#1d3d5e"/>` },
  foto: { n: 'Fotografik', how: 'Işığa duyarlı plakete, çizim üstünden UV ışık verilir', good: 'Çok ince yollar çıkar', bad: 'Özel plaket ve UV lamba ister', use: 'Hassas kartlarda', ol: ['Çizimi <b>asetata</b> (saydam yaprak) bas.', 'Asetatı ışığa duyarlı plaketin üstüne koy.', '<b>UV ışık</b> ver.', '<b>Geliştirici</b> banyosunda yıka, yollar ortaya çıkar.'], d: () => `<rect x="60" y="16" width="200" height="28" rx="6" fill="#59646b"/>${white(t(160, 36, 'UV ışık', 'middle', 15))}${[84, 122, 160, 198, 236].map((x) => line(`M${x} 52V92m-6 -8l6 8l6 -8`, '#8e5fc7', 3.5)).join('')}<rect x="50" y="104" width="220" height="8" fill="#e8f0f6" stroke="#8b9499" stroke-width="1.200"/>${[[70, 40], [140, 26], [196, 50]].map(([x, w]) => `<rect x="${x}" y="104" width="${w}" height="8" fill="${INK}"/>`).join('')}${t(160, 134, 'Asetatta çizim', 'middle', 14)}<rect x="50" y="146" width="220" height="5" fill="#7fae5a"/><rect x="50" y="151" width="220" height="8" fill="${CU}"/><rect x="50" y="159" width="220" height="22" fill="${BOARD}" stroke="#8f7740" stroke-width="1"/>${t(160, 203, 'Işığa duyarlı plaket', 'middle', 14)}` },
  cnc: { n: 'CNC kazıma', how: 'Makine, yolların çevresindeki bakırı kazır', good: 'Asit yok. Delikleri de açar', bad: 'Makine pahalı', use: 'Deneme kartlarında', ol: ['Çizimi bilgisayarda hazırla.', 'Plaketi makineye bağla.', 'Makine bakırı kazır, delikleri açar.'], d: () => `${faceAt({ cut: 1 })}<path d="M246 143l-5 -22h10Z" fill="#59646b"/><rect x="238" y="78" width="16" height="44" fill="#b9c1c5" stroke="#59646b" stroke-width="1.500"/><rect x="222" y="6" width="48" height="74" rx="6" fill="#2f5f8f" stroke="#1d3d5e" stroke-width="2"/>` },
};
const wayPic = (k, hide) => pic(320, 214, WAY[k].d(), hide ? 'Sorulan yöntem' : WAY[k].n);
function mountWay(P) {
  const draw = (k, f) => {
    const w = WAY[k];
    P.innerHTML = `<p>Patern, bakıra dört yolla aktarılır.</p>${chips('k', Object.entries(WAY).map(([a, x]) => [a, x.n]), k)}<div class="figure ld-fig">${wayPic(k)}</div>${rows([['Yöntem', w.how], ['İyi yanı', w.good], ['Zayıf yanı', w.bad], ['Nerede', w.use, 1]])}<h3>Nasıl yapılır?</h3><ol class="tr-ol">${w.ol.map((x) => `<li>${x}</li>`).join('')}</ol><div class="tip"><span>${k === 'cnc' ? 'Asit banyosu <b class="in">gerekmez</b>.' : 'Bundan sonra <b class="in">asit banyosu</b> gerekir.'}</span></div>`;
    $$('[data-k]', P).forEach((b) => b.addEventListener('click', () => draw(b.dataset.k, 1)));
    if (f) $(`[data-k=${k}]`, P).focus({ preventScroll: true });
  };
  draw('kalem');
}

/* ---------- Erit ---------- */
// o: kartın durumu (face) ya da hazır çizim
const tray = (o, extra = '') => `<rect x="14" y="20" width="292" height="178" rx="20" fill="#eef2f4" stroke="#8b9499" stroke-width="3"/><rect x="28" y="34" width="264" height="150" rx="12" fill="#a9d3c0"/>${typeof o === 'string' ? at(54, 41, 0.66, o) : faceAt(o, 54, 41, 0.66)}<rect x="28" y="34" width="264" height="150" rx="12" fill="#7fc0a4" fill-opacity=".22"/>${extra}`;
const arrows = line('M122 14H62m12 -8l-12 8l12 8M198 14H258m-12 -8l12 8l-12 8', '#c0392b', 4);
const drop = (x, y) => `<path d="M${x} ${y}q-9 13 0 18q9 -5 0 -18Z" fill="#4f9fd6" stroke="#2f6f9f" stroke-width="1.200"/>`;
const STEPS = [
  ['Temizle', 'Bakır yüzü <b>ince zımparayla</b> parlat, sonra sil.', 'Temizledikten sonra bakıra parmağınla dokunma. Yağ, boyayı tutturmaz.', () => `${faceAt({ draw: 0, dull: 1 })}<path d="M20 22H172L120 192H20Z" fill="${CU}"/>${line('M44 60l40 -22M50 104l66 -36M44 152l70 -40', '#f2c08d', 4)}<g transform="rotate(-17 160 110)"><rect x="126" y="66" width="74" height="92" rx="5" fill="#8a5a3a" stroke="#5c3a22" stroke-width="2"/><rect x="134" y="66" width="66" height="92" rx="5" fill="#c9a27c" stroke="#5c3a22" stroke-width="2"/></g>`],
  ['Yolları çiz', 'Paternin <b>aynasını</b> bakıra aktar. Yolların ve pedlerin üstünden kalemle iyice geç.', 'Boyada boşluk kalırsa o yer erir, yol kopar.', () => `${faceAt({ ink: 1 })}${pen(98, 143)}`],
  ['Banyoya koy', 'Plaketi plastik maşayla, <b>bakır yüzü üstte</b> olacak şekilde banyoya yatır.', 'Karışımı öğretmen hazırlar. Elini sokma, metal maşa kullanma.', () => tray({ ink: 1 }, `${line('M262 106L306 66M262 106L312 92', '#2f5f8f', 8)}`)],
  ['Kabı salla', 'Kabı <b>hafifçe</b> sağa sola oynat. Sallamak <b>hava kabarcıklarını</b> giderir, erimeyi hızlandırır.', 'Başından ayrılma. Bakır bitince hemen çıkar, uzun kalırsa yollar da incelir.', () => `${tray({ ink: 1, e: 0.65 })}${arrows}`],
  ['Yıka', 'Maşayla çıkar, <b>bol suyla yıka</b> ve kurut.', 'Eldivenini çıkarma. Artık kimyasalı öğretmen toplar.', () => `${faceAt({ ink: 1, e: 1 })}${[[70, 40], [112, 96], [164, 34], [206, 108], [150, 166], [270, 106], [46, 160], [230, 24]].map(([x, y]) => drop(x, y)).join('')}`],
  ['Boyayı sil', 'Boyayı ispirtoyla ya da ince zımparayla sil. <b>Bakır yollar</b> ortaya çıkar.', '<b>İspirto yanıcıdır</b>, sıcak havyadan uzak tut. Kart artık delinmeye hazır.', () => `${faceAt({ e: 1 })}<path d="M176 92q22 -20 46 -8t48 4q10 26 -4 48t-50 10q-30 6 -42 -14t2 -40Z" fill="#f4f6f7" stroke="#8b9499" stroke-width="2"/>${line('M192 104q18 10 34 -4M198 126q22 8 44 -6', '#b8c2c7', 2.5)}`],
];
const WARN = `<div class="warn"><b>Asit tehlikelidir</b>Karışımı yalnız öğretmen hazırlar. Gözlük ve eldiven tak, önlük giy.</div>`;
const SAFE = `<div class="warn"><b>Güvenlik kuralları</b><ul class="ld-ul"><li>Karışımı <b>yalnız öğretmen</b> hazırlar. Evde deneme.</li><li>Gözlük ve eldiven tak, önlük giy.</li><li>Pencereyi aç, çıkan gazı soluma.</li><li>Cildine değerse hemen bol suyla yıka, öğretmenine söyle.</li><li>Gözüne sıçrarsa hemen haber ver, en az <b>15 dakika</b> suyla yıka. Ardından sağlık yardımı al.</li><li>Artık kimyasalı lavaboya dökme.</li></ul></div>`;

/* ---------- Alıştırma ---------- */
const FIX = [
  ['Banyoda hangi bakır erir?', 'Boyasız kalan', ['Boyalı olan', 'Hepsi'], 'Boya, altındaki bakırı korur.'],
  ['Asit karışımını kim hazırlar?', 'Öğretmen', ['İlk bitiren öğrenci', 'Herkes kendi hazırlar'], 'Karışım yakıcıdır ve zehirli gaz çıkarır.'],
  ['Plaket banyoda çok uzun kalırsa ne olur?', 'Yollar incelir, kopabilir', ['Bakır kalınlaşır', 'Hiçbir şey olmaz'], 'Asit zamanla boyanın kenarından da girer.'],
  ['Plaket neden önce zımparalanır?', 'Boya iyi tutunsun diye', ['Plaket incelsin diye', 'Delikler açılsın diye'], 'Kirli ve yağlı bakıra boya yapışmaz.'],
  ['Asit banyosunda kap neden hafifçe sallanır?', 'Hava kabarcıkları gitsin, erime hızlansın diye', ['Boya silinsin diye', 'Asit soğusun diye', 'Bakır kalınlaşsın diye'], 'Kabarcığın kapattığı yere asit ulaşamaz.'],
  ['Ütülemeden sonra kâğıt nasıl çıkarılır?', 'Suda bekletip soyarak', ['Sıcakken çekerek', 'Zımparalayarak', 'Bıçakla kazıyarak'], 'Kâğıt suda yumuşar, toner bakırda kalır.'],
  ['Ütüleme yöntemi için hangi yazıcı gerekir?', 'Lazer yazıcı', ['Mürekkep püskürtmeli yazıcı', 'Nokta vuruşlu yazıcı'], 'Lazer yazıcının toneri ısıyla eriyip bakıra yapışır.'],
  ['Fotografik yöntemde plakete hangi ışık verilir?', 'UV ışık', ['Kırmızı ışık', 'Lazer ışığı', 'Kızılötesi ışık'], 'Plaketin kaplaması UV ışığa duyarlıdır.'],
  ['Hangi yöntemde asit gerekmez?', 'CNC kazıma', ['Kalem', 'Ütüleme', 'Fotografik'], 'Makine bakırı kazıyarak kaldırır.'],
  ['Çok ince yollar için hangisi uygundur?', 'Fotografik', ['Kalem', 'Ütüleme'], 'Işıkla aktarma, elle çizimden çok daha hassastır.'],
  ['Plaket banyodan neyle çıkarılır?', 'Plastik maşayla', ['Elle', 'Metal maşayla'], 'Asit metali eritir, eli yakar.'],
  ['Artık kimyasal ne yapılır?', 'Öğretmen toplar', ['Lavaboya dökülür', 'Çöpe atılır'], 'Asit boruya ve çevreye zarar verir.'],
  ['Banyodan sonra ilk iş nedir?', 'Bol suyla yıkamak', ['Delmek', 'Lehimlemek', 'Boyayı silmek'], 'Üstünde asit kalan plakete dokunulmaz.'],
];
const PHASE = [['Yollar çizilmiş, banyoya girmemiş', { ink: 1 }], ['Eritilmiş, boya silinmemiş', { ink: 1, e: 1 }], ['Bitmiş, boya silinmiş', { e: 1 }], ['Henüz çizilmemiş', { draw: 0 }]];
const phasePic = (i) => pic(320, 200, face(PHASE[i][1]), 'Sorulan plaket');
let deck = [];
function nextQ() {
  if (!deck.length) deck = shuffle([...FIX.map((x) => () => x),
    ...PHASE.map((p, i) => () => ['Bu plaket hangi aşamada?', p[0], PHASE.filter((x) => x !== p).map((x) => x[0]), 'Siyah yer boya, turuncu yer bakır, açık sarı yer levhadır.', phasePic(i)]),
    ...Object.keys(WAY).map((k) => () => ['Bu hangi aktarma yöntemi?', WAY[k].n, Object.keys(WAY).filter((x) => x !== k).map((x) => WAY[x].n), `${WAY[k].how}.`, wayPic(k, 1)])]);
  const [q, right, wrong, exp, f] = deck.pop()();
  return { html: `<p class="q-text">${q}</p>${f ? `<div class="figure ld-fig">${f}</div>` : ''}`, opts: shuffle([right, ...wrong]), right, exp };
}

export const ETCH_TOPIC = {
  id: 'plaket', title: 'Plaket Çıkarma', short: 'Paterni bakıra aktarma, eritme, güvenlik',
  html: `
    <div class="seg bb-tabs dy-tabs" role="tablist" aria-label="Sayfa bölümleri">
      <button role="tab" data-t="tani">Tanı</button><button role="tab" data-t="aktar">Aktar</button><button role="tab" data-t="erit">Erit</button><button role="tab" data-t="soru">Alıştırma</button>
    </div>
    <section data-p="tani">${TANI}</section>
    <section data-p="aktar"><div id="etA"></div></section>
    <section data-p="erit">${WARN}<div id="etB"></div>${SAFE}
      <details class="fold"><summary>Ek bilgi: asit banyosunda ne var?</summary><p><b>Tuz ruhu</b> ve <b>perhidrol</b> karışımıdır. Açıkta kalan bakırı çözer.</p><p>Karışımı öğretmen hazırlar. İki madde de yakıcıdır.</p></details></section>
    <section data-p="soru"><div id="etQ"></div></section>`,
  mount: (el) => { mountWay($('#etA', el)); mountSteps($('#etB', el), STEPS); mountMcq($('#etQ', el), nextQ); mountTabs(el); },
};

// Test soruları ve föyler de kullanır
export { phasePic, wayPic, tray, arrows };
