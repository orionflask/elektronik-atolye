// Lehimleme: malzemeler, lehimleme adımları, lehim hataları, lehim sökme, alıştırma
import { $, $$, shuffle } from './util.js';
import { mountTabs, mountMcq } from './topics-b6.js';
import { chips, rows, nb } from './topics-diode.js';

/* ---------- Ortak çizim parçaları ---------- */
const INK = '#23282b', CU = '#d98a3a', TIN = '#c9d0d4', BG = '#f7f5ef';
const t = (x, y, s, a = 'middle', z = 14) => `<text x="${x}" y="${y}" font-size="${z}" font-weight="800" fill="${INK}" text-anchor="${a}">${s}</text>`;
const DEF = `<linearGradient id="ldT"><stop offset="0" stop-color="#9aa3a8"/><stop offset=".38" stop-color="#f6f9fa"/><stop offset="1" stop-color="#8b9499"/></linearGradient>
  <linearGradient id="ldM"><stop offset="0" stop-color="#7d8589"/><stop offset=".5" stop-color="#d7dcdf"/><stop offset="1" stop-color="#7d8589"/></linearGradient>`;
// Renk geçişi kimliği her çizimde ayrı olmalı: gizli bölümdeki çizime bağlanan dolgu görünmez
let uid = 0;
const pic = (w, h, body, name, x = 0, y = 0) => `<svg viewBox="${x} ${y} ${w} ${h}" fill="none" stroke-linecap="round" stroke-linejoin="round" role="img" aria-label="${name}"><defs>${DEF}</defs><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${BG}"/>${body}</svg>`.replace(/\bld([TM])\b/g, `ld$1${uid += 1}`);
const line = (d, c, w) => `<path d="${d}" stroke="${c}" stroke-width="${w}"/>`;

/* ---------- Plaketin kesiti ---------- */
// Bakır yüz üstte, eleman altta. Delik x'te, bacak x - 4 … x + 4
const TOP = 136;
const pads = (x, hot) => `<path d="M${x - 42} ${TOP - 7}H${x - 8}V${TOP}H${x - 42}ZM${x + 8} ${TOP - 7}H${x + 42}V${TOP}H${x + 8}Z" fill="${hot ? '#ef6a2a' : CU}" stroke="#8d5216" stroke-width="1"/>`;
const board = (xs, hot) => `<path d="M0 ${TOP}H320V${TOP + 30}H0Z" fill="#c8ac6a"/><path d="M0 ${TOP + 10}H320M0 ${TOP + 20}H320" stroke="#b09352" stroke-width="1.500"/>${xs.map((x) => `<path d="M${x - 8} ${TOP}h16v30h-16z" fill="#8f7740"/>`).join('')}${xs.map((x) => pads(x, hot)).join('')}`;
const leg = (x, y, hot) => `<path d="M${x - 4} 190V${y}h8V190Z" fill="url(#ldM)" stroke="#6d7579" stroke-width="1"/>${hot ? `<path d="M${x - 4} ${TOP + 4}V${y + 26}h8V${TOP + 4}Z" fill="#ef6a2a" fill-opacity=".55"/>` : ''}`;
const body = (x, w = 72) => `<rect x="${x - w / 2}" y="180" width="${w}" height="34" rx="7" fill="#3f6fa8" stroke="#274a74" stroke-width="1.500"/>`;
const S = (d, f = 'url(#ldT)') => `<path d="${d}" fill="${f}" stroke="#6d7579" stroke-width="1.500"/>`;
const CONE = (x) => `M${x - 40} ${TOP - 7}Q${x - 12} ${TOP - 14} ${x - 5} ${TOP - 58}H${x + 5}Q${x + 12} ${TOP - 14} ${x + 40} ${TOP - 7}Z`;
// Havya: ucu (x, y) noktasında, sap a açısında
const iron = (x, y, a) => `<g transform="translate(${x} ${y}) rotate(${a})"><path d="M0 -2.500L30 -8H44V8H30L0 2.500Z" fill="#b9853f" stroke="#6b4a1c" stroke-width="1.500"/><path d="M0 -2.500L14 -5V5L0 2.500Z" fill="#e6ebee"/><rect x="44" y="-10" width="70" height="20" rx="3" fill="url(#ldT)" stroke="#6d7579" stroke-width="1.500"/><rect x="112" y="-16" width="120" height="32" rx="10" fill="#2f5f8f" stroke="#1d3d5e" stroke-width="1.500"/></g>`;
const wire = (d) => `${line(d, '#6d7579', 8)}${line(d, '#dfe5e8', 5)}`;
const smoke = (x, y) => line(`M${x} ${y}q-8 -10 0 -20t0 -20M${x + 14} ${y - 4}q-8 -9 0 -18t0 -18`, '#a9b1b5', 2.5);
const tagTo = (x, y, s, x2, y2, a) => `${line(`M${x} ${y}L${x2} ${y2}`, INK, 1.6)}${t(x + (a === 'start' ? 4 : -4), y + 5, s, a)}`;

/* ---------- Tanı: araçlar ---------- */
const tool = (b, n) => pic(150, 92, b, n);
const TOOLS = [
  ['Havya', 'Birleşim yerini ısıtır. Kalem ve tabanca tipi vardır.', `<g transform="translate(14 46) scale(.72)">${iron(0, 0, 0).replace('translate(0 0) rotate(0)', 'translate(0 0)').replace('width="120"', 'width="72"')}</g>${line('M147 46q-10 0 -10 14t-18 14', INK, 4)}`],
  ['Havya standı', 'Sıcak havyayı güvenle tutar. Nemli süngeri ucu temizler.', `<rect x="12" y="68" width="126" height="14" rx="4" fill="#59646b" stroke="#2c3033" stroke-width="2"/><rect x="20" y="58" width="34" height="11" rx="2" fill="#e9c46a" stroke="#8a6a1c" stroke-width="1.500"/><path d="M84 68L74 50M84 68L96 52" stroke="#59646b" stroke-width="4"/><g transform="translate(64 56) scale(.55)">${iron(0, 0, -35)}</g><g transform="translate(64 56) rotate(-35)">${[22, 28, 34, 40, 46, 52, 58].map((x) => `<ellipse cx="${x}" cy="0" rx="3" ry="10" stroke="#8b9499" stroke-width="2.200"/>`).join('')}</g>`],
  ['Lehim teli', 'Eriyip parçaları birleştirir. Kalay ve kurşun karışımıdır. Kalınlığı 0,75 – 1,6 mm arasındadır.', `<rect x="36" y="14" width="10" height="64" rx="3" fill="#2f5f8f"/><rect x="96" y="14" width="10" height="64" rx="3" fill="#2f5f8f"/><rect x="46" y="22" width="50" height="48" fill="${TIN}"/>${[26, 33, 40, 47, 54, 61, 68].map((y) => line(`M47 ${y}L95 ${y - 3}`, '#8b9499', 2)).join('')}${wire('M95 64Q118 80 136 58')}`],
  ['Lehim pastası', 'Yüzeyi temizler, lehimin yayılmasını sağlar. Flux da denir.', `<path d="M42 40H108V72Q108 80 100 80H50Q42 80 42 72Z" fill="#e9c46a" stroke="#8a6a1c" stroke-width="2"/><rect x="38" y="26" width="74" height="16" rx="4" fill="#59646b" stroke="#2c3033" stroke-width="2"/>${t(75, 66, 'FLUX', 'middle', 15)}`],
  ['Lehim pompası', 'Erimiş lehimi vakumla çeker.', `<path d="M8 46L34 38V54Z" fill="#f4f6f7" stroke="#6d7579" stroke-width="2"/><rect x="34" y="34" width="74" height="24" rx="5" fill="#2f8f6a" stroke="#1b5a42" stroke-width="2"/><rect x="62" y="25" width="16" height="10" rx="3" fill="#c0392b"/><path d="M108 46H128" stroke="#8b9499" stroke-width="6"/><rect x="126" y="34" width="11" height="24" rx="3" fill="#2c3033"/>`],
  ['Emme fitili', 'Örgülü bakır teldir. Kalan lehimi emer.', `<circle cx="52" cy="46" r="31" fill="#f4f6f7" stroke="#6d7579" stroke-width="2"/><circle cx="52" cy="46" r="21" stroke="${CU}" stroke-width="10"/><circle cx="52" cy="46" r="7" fill="#59646b"/>${braid(78, 64, 62)}`],
  ['Temizleme teli', 'Havya ucunu temizler.', `<path d="M36 50H114L106 82H44Z" fill="#59646b" stroke="#2c3033" stroke-width="2"/>${line('M40 48q6 -22 18 -8t14 -14t14 12t20 -6t4 18M46 44q12 -26 24 -6t18 -10t18 18M44 50q14 -18 28 -4t34 2', '#c99a2e', 3.5)}`],
  ['Sıcak hava istasyonu', 'Sıcak hava üfler. SMD elemanları söker.', `<rect x="8" y="26" width="72" height="54" rx="6" fill="#59646b" stroke="#2c3033" stroke-width="2"/><rect x="16" y="33" width="56" height="20" rx="3" fill="#cfe8d6"/>${t(44, 48, '350', 'middle', 13)}<circle cx="30" cy="66" r="7" fill="#c0392b"/><circle cx="58" cy="66" r="7" fill="#e6ebee"/>${line('M80 70Q96 86 104 66', INK, 4)}<g transform="translate(-8 0)"><rect x="92" y="20" width="46" height="16" rx="6" fill="#2f5f8f" stroke="#1d3d5e" stroke-width="1.500"/><rect x="104" y="34" width="12" height="32" rx="4" fill="#2f5f8f" stroke="#1d3d5e" stroke-width="1.500"/><path d="M138 23h8v10h-8z" fill="#9aa3a8"/></g>${line('M140 22l6 -4M141 28h6M140 34l6 4', '#ef6a2a', 2)}`],
];
// Örgülü bakır şerit
function braid(x, y, w, tin = 0) {
  let z = '';
  for (let i = 4; i < w; i += 8) z += `M${x + i - 4} ${y}l8 10M${x + i + 4} ${y}l-8 10`;
  return `<rect x="${x}" y="${y}" width="${w}" height="10" rx="1.500" fill="${CU}" stroke="#8d5216" stroke-width="1"/>${tin ? `<rect x="${x}" y="${y}" width="${tin}" height="10" fill="${TIN}"/>` : ''}<path d="${z}" stroke="#8d5216" stroke-width="1.200"/>`;
}
const TANI = `<p><b>Lehimleme</b>, elemanları <b>lehim</b> denen iletken bir alaşımla elektriksel ve mekanik olarak birleştirmektir. Lehim, birleştirilen parçalardan daha düşük sıcaklıkta erir. Breadboarddan farklı olarak bağlantı <b>kalıcıdır</b>.</p>
  <h3>Araçlar</h3>
  <div class="bj-two ld-tools">${TOOLS.map(([n, d, b]) => `<figure>${tool(b, n)}<figcaption><b>${n}</b>${d}</figcaption></figure>`).join('')}</div>
  <div class="warn"><b>Önce güvenlik</b><ul class="ld-ul"><li>Havyanın metal kısmı yaklaşık <b>${nb('350 °C')}</b> olur. Yalnız sapından tut.</li><li>Havyayı elinden bırakınca hep <b>standına</b> koy. İş bitince <b>fişini çek</b>.</li><li>Dumanı soluma, pencereyi aç.</li><li>İş bitince ellerini yıka. Telde kurşun vardır.</li></ul></div>
  <details class="fold"><summary>Ek bilgi: lehim teli seçimi</summary><p>Atölyede en çok <b>%60 kalay, %40 kurşun</b> tel kullanılır. Yaklaşık ${nb('190 °C')}'de erir.</p><p><b>Kurşunsuz</b> tel daha yüksek sıcaklık ister: yaklaşık ${nb('220 °C')}'de erir.</p><p>Elektronikte ${nb('0,8 – 1 mm')} kalınlık uygundur.</p><p>En düşük sıcaklıkta eriyen karışım <b>%63 kalay, %37 kurşun</b>dur: ${nb('183 °C')}. Kalay bundan az ya da çok olursa erime sıcaklığı artar.</p><p>Çoğu lehim telinin <b>içinde pasta</b> vardır. Böyle bir telle temiz yüzeyde ayrıca pasta sürmen gerekmez.</p></details>`;

/* ---------- Lehimle: adımlar ---------- */
const C = 170;
const STEPS = [
  ['Hazırla', 'Havyayı yaklaşık <b>350 °C</b>\'ye ayarla. Isınınca ucunu temizleme teline sok, sonra ucuna <b>az lehim</b> sür.', 'Uç parlak olmalı. Siyah uç ısıyı iletmez.',
    () => `<path d="M60 130H210L196 196H74Z" fill="#59646b" stroke="#2c3033" stroke-width="2"/>${line('M66 128q12 -34 30 -12t24 -18t26 18t32 -10t26 24M76 122q18 -38 38 -8t30 -14t34 20t20 4M72 130q24 -24 50 -6t76 4', '#c99a2e', 5)}${iron(140, 112, -42)}`],
  ['Elemanı tak', 'Bacakları deliklerden geçir. Eleman <b>bakırsız yüzde</b> kalır. Bacağı hafif bük ki düşmesin.', 'Pasta süreceksen şimdi, çok az sür.',
    () => `${board([C])}${leg(C, 66)}${body(C)}${t(C, 202, 'eleman').replace(INK, '#fff')}${tagTo(96, 84, 'Bacak', C - 5, 84, 'end')}${tagTo(250, 104, 'Ped', C + 30, TOP - 5, 'start')}`],
  ['Isıt', 'Havyanın ucunu <b>pede ve bacağa birlikte</b> değdir. Yaklaşık <b>2 saniye</b> bekle.', 'Yalnız birini ısıtırsan lehim öbürüne yapışmaz.',
    () => `${board([C], 1)}${leg(C, 66, 1)}${body(C)}${iron(C - 6, TOP - 9, -145)}`],
  ['Lehimi ver', 'Lehim telini <b>ısınan birleşim yerine</b> değdir, havyanın ucuna değil. Lehim kendisi yayılır.', 'Ped kaplanınca teli çek. Fazlası zararlıdır.',
    () => `${board([C], 1)}${leg(C, 66, 1)}${S(`M${C - 34} ${TOP - 7}Q${C - 10} ${TOP - 12} ${C - 5} ${TOP - 34}H${C + 5}Q${C + 12} ${TOP - 12} ${C + 38} ${TOP - 7}Z`)}${body(C)}${iron(C - 6, TOP - 9, -145)}${wire(`M${C + 14} ${TOP - 16}L316 58`)}${smoke(C + 26, 72)}`],
  ['Çek', '<b>Önce teli, sonra havyayı</b> çek.', 'Bütün iş 3 – 4 saniye sürer. Uzun ısıtma pedi kaldırır, elemanı bozar.',
    () => `${board([C])}${leg(C, 66)}${S(CONE(C))}${body(C)}${iron(C - 54, TOP - 50, -145)}${wire('M256 74L316 40')}${t(252, 106, '1', 'middle', 22)}${t(76, 122, '2', 'middle', 22)}`],
  ['Bekle ve bak', 'Lehim donana kadar <b>kıpırdatma</b>. Parlak ve koni biçimindeyse olmuştur. Bacağın fazlasını kes.', 'Yandaki pedle <b>köprü</b> var mı bak. Gerekirse multimetreyle <b>süreklilik</b> ölç. Keserken gözlük tak.',
    () => `${board([C])}${leg(C, 76)}${S(CONE(C))}${body(C)}<circle cx="262" cy="56" r="19" fill="#12855a"/>${line('M253 56l7 7l13 -14', '#fff', 4)}`],
];
const stepPic = (i) => pic(320, 214, STEPS[i][3](), `${i + 1}. adım: ${STEPS[i][0]}`);
// Sök bölümü de aynı düzeni kullanır. L: [ad, ne yapılır, not, çizim]
const stepper = (L, i, draw, end) => `<div class="figure ld-fig">${draw(i)}</div>
  <div class="btn-row"><button class="btn ghost" data-prev ${i ? '' : 'disabled'}>Geri</button><button class="btn" data-next>${i < L.length - 1 ? 'Sonraki adım' : end}</button></div>
  <div class="q-meta"><span><b>${L[i][0]}</b></span><span>Adım ${i + 1} / ${L.length}</span></div><div class="progress"><i style="width:${((i + 1) / L.length) * 100}%"></i></div>
  <div class="ld-say" aria-live="polite"><p>${L[i][1]}</p><div class="tip"><span>${L[i][2]}</span></div></div>`;
const bindStep = (P, i, n, go) => {
  $('[data-prev]', P).addEventListener('click', () => go(i - 1, i > 1 ? '[data-prev]' : '[data-next]'));
  $('[data-next]', P).addEventListener('click', () => go((i + 1) % n, '[data-next]'));
};
function mountDo(P) {
  const go = (i, f) => { P.innerHTML = stepper(STEPS, i, stepPic, 'Baştan izle'); bindStep(P, i, STEPS.length, go); if (f) $(f, P).focus({ preventScroll: true }); };
  go(0);
}

/* ---------- Hatalar ---------- */
const one = (s, y = 66, after = '') => `${board([C])}${leg(C, y)}${s}${body(C)}${after}`;
const blob = (x, w, h) => `M${x - w} ${TOP - 7}C${x - w - 12} ${TOP - h} ${x - w * 0.5} ${TOP - h - 14} ${x} ${TOP - h - 14}C${x + w * 0.5} ${TOP - h - 14} ${x + w + 12} ${TOP - h} ${x + w} ${TOP - 7}Z`;
const BAD = {
  iyi: { n: 'İyi lehim', look: 'Parlak, koni biçiminde', why: 'Ped ve bacak birlikte ısındı', res: 'Sağlam temas', fix: 'Gerek yok', ok: true, d: () => one(S(CONE(C))) },
  soguk: { n: 'Soğuk lehim', look: 'Mat ve pütürlü', why: 'Isı az geldi', res: 'Temas bir var bir yok', fix: 'Yeniden ısıt, az lehim ver',
    d: () => one(`${S(`M${C - 30} ${TOP - 7}Q${C - 40} ${TOP - 20} ${C - 27} ${TOP - 26}Q${C - 28} ${TOP - 40} ${C - 13} ${TOP - 38}Q${C - 4} ${TOP - 50} ${C + 8} ${TOP - 40}Q${C + 24} ${TOP - 42} ${C + 24} ${TOP - 28}Q${C + 40} ${TOP - 22} ${C + 31} ${TOP - 7}Z`, '#8e9396')}<g fill="#6b7073">${[[-20, 14], [-10, 24], [2, 17], [12, 29], [21, 16], [-2, 33], [-24, 22], [10, 12]].map(([a, b]) => `<circle cx="${C + a}" cy="${TOP - b}" r="2.600"/>`).join('')}</g><g fill="#aeb4b7">${[[-15, 19], [6, 24], [17, 22], [-5, 13]].map(([a, b]) => `<circle cx="${C + a}" cy="${TOP - b}" r="2"/>`).join('')}</g>`) },
  az: { n: 'Yetersiz lehim', look: 'Pedin çoğu açıkta', why: 'Lehim teli erken çekildi', res: 'Titreşimde kopar', fix: 'Isıt, biraz lehim ekle', d: () => one(S(`M${C - 16} ${TOP - 7}Q${C - 7} ${TOP - 9} ${C - 5} ${TOP - 20}H${C + 5}Q${C + 7} ${TOP - 9} ${C + 16} ${TOP - 7}Z`)) },
  cok: { n: 'Aşırı lehim', look: 'Top gibi, bacak görünmez', why: 'Lehim teli geç çekildi', res: 'Yandaki pede taşabilir', fix: 'Fazlasını pompayla al', d: () => one(S(blob(C, 46, 62)), 92) },
  kopru: { n: 'Lehim köprüsü', look: 'İki ped birleşmiş', why: 'Fazla lehim taştı', res: 'Kısa devre', fix: 'Aradaki lehimi pompayla ya da fitille al',
    d: () => `${board([112, 208])}${leg(112, 72)}${leg(208, 72)}${S(`M72 ${TOP - 7}Q100 ${TOP - 14} 107 ${TOP - 52}H117Q124 ${TOP - 28} 160 ${TOP - 26}Q196 ${TOP - 28} 203 ${TOP - 52}H213Q220 ${TOP - 14} 248 ${TOP - 7}Z`)}${body(160, 150)}` },
  catlak: { n: 'Çatlamış lehim', look: 'Bacağın çevresinde halka çatlak', why: 'Donarken kıpırdadı', res: 'Zamanla kopar', fix: 'Yeniden ısıt, kıpırdatma', d: () => one(`${S(CONE(C))}${line(`M${C - 22} ${TOP - 18}l7 -6l4 5l6 -7l5 6l6 -5l5 6l5 -5l6 7`, '#1b1f21', 4)}`) },
  sivri: { n: 'Sivri uçlu lehim', look: 'Yana uzayan sivri uç', why: 'Isı az ya da havya yavaş çekildi', res: 'Yandaki yola değebilir', fix: 'Uca az pasta sür, yeniden ısıt', d: () => one(S(`M${C - 38} ${TOP - 7}Q${C - 10} ${TOP - 14} ${C - 5} ${TOP - 44}H${C + 5}Q${C + 12} ${TOP - 40} ${C + 62} ${TOP - 74}Q${C + 26} ${TOP - 32} ${C + 38} ${TOP - 7}Z`)) },
};
const joint = (k, hide) => pic(232, 152, BAD[k].d(), hide ? 'Sorulan lehim noktası' : BAD[k].n, k === 'kopru' ? 44 : 54, 50);
function mountBad(P) {
  const K = Object.keys(BAD);
  const draw = (k, f) => {
    const b = BAD[k];
    P.innerHTML = `<p>Bir lehim seç. Çizim, plaketin <b>yandan kesitidir</b>.</p>${chips('k', K.map((x) => [x, BAD[x].n]), k)}
      <div class="figure ld-fig">${joint(k)}</div>${rows([['Görünüş', b.look], ['Neden', b.why], ['Sonuç', b.res], [b.ok ? 'Yapılacak' : 'Düzelt', b.fix, 1]])}`;
    $$('[data-k]', P).forEach((x) => x.addEventListener('click', () => draw(x.dataset.k, 1)));
    if (f) $(`[data-k=${k}]`, P).focus({ preventScroll: true });
  };
  draw('iyi');
}

/* ---------- Sök ---------- */
const pump = (x, y, a, set) => `<g transform="translate(${x} ${y}) rotate(${a})"><path d="M0 -4L34 -12V12L0 4Z" fill="#f4f6f7" stroke="#6d7579" stroke-width="2"/><rect x="34" y="-17" width="104" height="34" rx="6" fill="#2f8f6a" stroke="#1b5a42" stroke-width="2"/><rect x="66" y="-27" width="20" height="11" rx="3" fill="#c0392b"/><path d="M138 0H${set ? 150 : 178}" stroke="#8b9499" stroke-width="8"/><rect x="${set ? 148 : 176}" y="-16" width="14" height="32" rx="4" fill="#2c3033"/></g>`;
const MELT = (x) => S(`M${x - 38} ${TOP - 7}Q${x - 26} ${TOP - 34} ${x - 5} ${TOP - 38}H${x + 5}Q${x + 26} ${TOP - 34} ${x + 38} ${TOP - 7}Z`, '#e9eef0');
const OUT = {
  pompa: { n: 'Pompa', L: [
    ['Kur', 'Pompanın arkasını <b>tık sesi gelene kadar</b> it.', 'Önce cihazın enerjisini kes.', () => `${pump(92, 106, 0, true)}<path d="M302 106H270M280 96L270 106L280 116" stroke="#c0392b" stroke-width="5"/>${t(160, 178, 'İt ve kur')}`],
    ['Erit', 'Havyayı lehime değdir. Lehim <b>parlak ve sıvı</b> olana kadar bekle.', 'Lehim eski ise üstüne biraz yeni lehim ver, daha kolay erir.', () => `${board([C], 1)}${leg(C, 72, 1)}${MELT(C)}${body(C)}${iron(C - 14, TOP - 24, -145)}`],
    ['Çek', 'Havya yerindeyken pompanın ucunu sıvı lehime yaklaştır, <b>düğmeye bas</b>.', 'Lehim kaldıysa yeniden kur ve tekrarla.', () => `${board([C], 1)}${leg(C, 72, 1)}${MELT(C)}${body(C)}${iron(C - 16, TOP - 20, -150)}${pump(C + 18, TOP - 32, -42, true)}`],
    ['Elemanı al', 'Bacak delikte serbestse elemanı <b>cımbız ya da kargaburnuyla</b> yavaşça çek.', 'Çıkmıyorsa zorlama, ped kopar. Kalan lehimi temizle.', () => `${board([C])}<g transform="translate(0 22)">${leg(C, 136)}${body(C)}</g>${line(`M${C + 62} 178V206M${C + 54} 197L${C + 62} 206L${C + 70} 197`, '#12855a', 5)}${t(C, 92, 'Delik ve ped temiz')}`],
  ] },
  fitil: { n: 'Fitil', L: [
    ['Koy', 'Fitili sökülecek <b>lehimin üstüne</b> koy.', 'Kuru fitile az pasta sürersen daha iyi emer.', () => `${board([C])}${leg(C, 108)}${S(`M${C - 38} ${TOP - 7}Q${C - 20} ${TOP - 20} ${C - 5} ${TOP - 22}H${C + 5}Q${C + 20} ${TOP - 20} ${C + 38} ${TOP - 7}Z`)}${body(C)}${braid(C - 34, TOP - 38, 190)}`],
    ['Bastır', 'Havyayı <b>fitilin üstüne</b> bastır. Isı alttaki lehimi eritir, fitil emer.', 'Fitil gümüş rengine döner. <b>Fitil de ısınır</b>, ucundan değil makarasından tut.', () => `${board([C], 1)}${leg(C, 114, 1)}${body(C)}${S(`M${C - 34} ${TOP - 7}Q${C} ${TOP - 18} ${C + 34} ${TOP - 7}Z`, '#e9eef0')}${braid(C - 34, TOP - 26, 190, 46)}${iron(C - 12, TOP - 28, -140)}`],
    ['Kaldır', 'Havyayı ve fitili <b>birlikte</b> kaldır.', 'Havyayı önce çekersen fitil pede yapışır.', () => `${board([C])}${leg(C, 114)}${body(C)}${braid(C - 34, TOP - 84, 190, 58)}${iron(C - 12, TOP - 86, -140)}${line(`M${C + 100} 118V78M${C + 92} 87L${C + 100} 78L${C + 108} 87`, '#12855a', 5)}`],
    ['Kes', 'Fitilin lehim dolan ucunu <b>kes at</b>.', 'Ped temizse elemanı yavaşça çek.', () => `${braid(40, 100, 62, 62)}${braid(128, 100, 170)}${line('M115 74V138', '#c0392b', 3).replace('/>', ' stroke-dasharray="7 7"/>')}${t(71, 134, 'Dolu uç')}${t(213, 134, 'Temiz fitil')}`],
  ] },
};
function mountOut(P) {
  let k = 'pompa';
  const go = (i, f) => {
    const { L } = OUT[k];
    P.innerHTML = `<p>Bacaklı bir elemanı sökmenin iki yaygın yolu vardır.</p>${chips('k', Object.entries(OUT).map(([a, x]) => [a, x.n]), k)}
      ${stepper(L, i, (j) => pic(320, 214, L[j][3](), `${OUT[k].n}, ${j + 1}. adım: ${L[j][0]}`), 'Baştan izle')}`;
    bindStep(P, i, L.length, go);
    $$('[data-k]', P).forEach((x) => x.addEventListener('click', () => { k = x.dataset.k; go(0, `[data-k=${k}]`); }));
    if (f) $(f, P).focus({ preventScroll: true });
  };
  go(0);
}

/* ---------- Alıştırma ---------- */
const FIX = [
  ['Lehim teli nereye değdirilir?', 'Isınan birleşim yerine', ['Havyanın ucuna', 'Elemanın gövdesine', 'Plaketin kenarına'], 'Lehim, sıcak pede ve bacağa yayılır.'],
  ['Havyanın ucu neye değmelidir?', 'Pede ve bacağa birlikte', ['Yalnız pede', 'Yalnız bacağa', 'Yalnız lehim teline'], 'İkisi de ısınmazsa lehim yapışmaz.'],
  ['Lehimden sonra önce ne çekilir?', 'Lehim teli', ['Havya', 'İkisi aynı anda'], 'Önce tel, sonra havya çekilir.'],
  ['Lehim pastası ne işe yarar?', 'Yüzeyi temizler', ['Lehimi soğutur', 'Havyayı soğutur', 'Plaketi deler'], 'Temiz yüzeyde lehim daha iyi yayılır.'],
  ['Erimiş lehimi vakumla çeken araç hangisi?', 'Lehim pompası', ['Emme fitili', 'Havya', 'Temizleme teli'], 'Fitil vakumla değil, emerek temizler.'],
  ['Fitille sökerken havya ve fitil nasıl kaldırılır?', 'Birlikte', ['Önce havya', 'Önce fitil'], 'Havya önce çekilirse fitil pede yapışır.'],
  ['Eleman delikten çıkmıyor. Ne yaparsın?', 'Kalan lehimi temizlerim', ['Kuvvetle çekerim', 'Plaketi bükerim'], 'Zorlarsan ped kopar.'],
  ['Lehim donarken eleman kıpırdarsa ne olur?', 'Lehim çatlar', ['Lehim daha parlak olur', 'Ped genişler'], 'Donana kadar kıpırdatma.'],
  ['Sökülecek lehim pompaya ne zaman hazırdır?', 'Parlak ve akışkan olunca', ['Mat ve katı iken', 'Havya değer değmez', 'Soğuyunca'], 'Lehim tamamen erimeden çekilemez.'],
  ['Sıcak hava istasyonu en çok ne için kullanılır?', 'SMD eleman sökmek', ['Kablo soymak', 'Plaket delmek', 'Lehimi soğutmak'], 'Sıcak hava küçük bacakların hepsini birlikte ısıtır.'],
  ['Hangi lehim en düşük sıcaklıkta erir?', '%63 kalay, %37 kurşun', ['%40 kalay, %60 kurşun', 'Kurşunsuz lehim'], 'Bu karışım 183 °C’de erir. Kurşunsuz lehim yaklaşık 220 °C ister.'],
  ['Lehim bitince bağlantı hangi ölçümle denetlenir?', 'Süreklilik testi', ['Frekans ölçümü', 'Sıcaklık ölçümü', 'Kapasite ölçümü'], 'Bağlantı sağlamsa multimetre öter.'],
  ['Havyayla çok uzun ısıtırsan ne olur?', 'Ped kalkar, eleman bozulur', ['Lehim daha sağlam olur', 'Hiçbir şey olmaz'], 'Bir nokta için 3 – 4 saniye yeter.'],
];
let deck = [];
function nextQ() {
  if (!deck.length) {
    const K = Object.keys(BAD), B = K.filter((k) => k !== 'iyi');
    deck = shuffle([...FIX.map((x) => () => x),
      ...K.map((k) => () => ['Bu lehimin durumu ne?', BAD[k].n, shuffle(K.filter((x) => x !== k && !(k === 'cok' && x === 'kopru'))).slice(0, 3).map((x) => BAD[x].n), `${BAD[k].look}.`, joint(k, 1)]),
      ...shuffle(B).slice(0, 3).map((k) => () => ['Bu hata nasıl düzeltilir?', BAD[k].fix, shuffle(['Gerek yok', k === 'sivri' || k === 'soguk' || k === 'catlak' ? 'Bacağı kes' : 'Plaketi yıka', 'Havyayı soğut'].slice(0, 3)), `${BAD[k].n}: ${BAD[k].look.toLocaleLowerCase('tr')}.`, joint(k, 1)])]);
  }
  const [q, right, wrong, exp, f] = deck.pop()();
  return { html: `<p class="q-text">${q}</p>${f ? `<div class="figure ld-fig">${f}</div>` : ''}`, opts: shuffle([right, ...wrong]), right, exp };
}

export const SOLDER_TOPIC = {
  id: 'lehimleme', title: 'Lehimleme', short: 'Araçlar, adımlar, lehim hataları, sökme',
  html: `
    <div class="seg bb-tabs dy-tabs rc-tabs" role="tablist" aria-label="Sayfa bölümleri">
      <button role="tab" data-t="tani">Tanı</button><button role="tab" data-t="yap">Lehimle</button><button role="tab" data-t="hata">Hatalar</button><button role="tab" data-t="sok">Sök</button><button role="tab" data-t="soru">Alıştırma</button>
    </div>
    <section data-p="tani">${TANI}</section>
    <section data-p="yap"><div id="ldA"></div>
      <details class="fold"><summary>Ek bilgi: kablo lehimleme</summary><ol><li>Ucunu ${nb('5 – 7 mm')} soy, telleri bük.</li><li>Az pasta sür.</li><li>Teli alttan havyayla ısıt, lehimi üstten ver.</li><li>Soğuyana kadar kıpırdatma.</li></ol><p><b>İki kabloyu eklerken:</b></p><ol><li>Makaronu <b>lehimden önce</b> kablolardan birine geçir, ek yerinden uzağa kaydır.</li><li>Uçları birbirine sar, lehimle.</li><li>Ek yeri soğuyunca makaronu üstüne kaydır, ısıtıp daralt.</li></ol></details></section>
    <section data-p="hata"><div id="ldB"></div></section>
    <section data-p="sok"><div id="ldC"></div></section>
    <section data-p="soru"><div id="ldQ"></div></section>`,
  mount: (el) => { mountDo($('#ldA', el)); mountBad($('#ldB', el)); mountOut($('#ldC', el)); mountMcq($('#ldQ', el), nextQ); mountTabs(el); },
};

// Test soruları ve patern sayfası da kullanır
export { joint, OUT, pic, t, line, stepper, bindStep, INK, CU };
