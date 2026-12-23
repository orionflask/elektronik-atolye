// 1.1 Atölye kuralları ve elektrik çarpması
import { $, shuffle } from './util.js';
import { mountTabs, mountMcq } from './topics-b6.js';
import { rows } from './topics-diode.js';
import { pic, t, line, INK } from './topics-solder.js';
import { deckOf, tabs, choose } from './topics-vam.js';
import { example } from './topics-guc.js';

const fig = (s) => `<div class="figure ld-fig">${s}</div>`;
const EDGE = '#59646b', DARK = '#2c3033', HOT = '#d0473a', BL = '#1f62a8', GR = '#1f8a4c', RD = '#c62f2f', YE = '#f5c518', CU = '#d98a3a';
const rc = (x, y, w, h, f, r = 0, s = EDGE, k = 2) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}" stroke="${s}" stroke-width="${k}"/>`;

/* ===================== Levhalar ===================== */
const bolt = (x, y, k, c) => `<path transform="translate(${x} ${y}) scale(${k})" d="M3 -14L-8 3H-1L-4 15L8 -3H1L6 -14Z" fill="${c}"/>`;
const man = (x, y, c) => `<circle cx="${x}" cy="${y - 20}" r="6" fill="${c}"/><path d="M${x} ${y - 9}V${y + 6}M${x - 11} ${y + 2}L${x - 8} ${y - 8}H${x + 8}L${x + 11} ${y + 2}M${x - 4} ${y + 22}L${x - 3} ${y + 6}H${x + 3}L${x + 4} ${y + 22}" stroke="${c}" stroke-width="6"/>`;
const tube = (x, y, c, k = 1) => `<g transform="translate(${x} ${y}) scale(${k})"><rect x="-9" y="-10" width="18" height="36" rx="6" fill="${c}"/><path d="M0 -10V-17M-8 -18H8M8 -18L13 -23M-4 -17Q-18 -14 -16 6" stroke="${c}" stroke-width="4"/></g>`;
// [tür, ad, piktogram]
const SIGN = {
  elk: ['uyari', 'Elektrik tehlikesi', bolt(60, 62, 1.5, INK)],
  yan: ['uyari', 'Parlayıcı madde', `<path d="M60 36Q76 52 70 64Q78 62 76 54Q86 70 74 80H46Q34 68 48 54Q50 62 54 60Q50 48 60 36Z" fill="${INK}"/>`],
  gir: ['yasak', 'Yetkisiz kimse giremez', man(60, 60, INK)],
  sig: ['yasak', 'Sigara içilmez', `<rect x="34" y="60" width="40" height="8" fill="${INK}"/><rect x="77" y="60" width="8" height="8" fill="${INK}"/><path d="M82 54Q88 46 80 40" stroke="${INK}" stroke-width="3.500"/>`],
  goz: ['emir', 'Gözlük kullan', '<path d="M34 56H54Q58 56 58 60Q58 72 46 72Q34 72 34 56ZM86 56H66Q62 56 62 60Q62 72 74 72Q86 72 86 56Z" fill="#fff"/><path d="M28 50L34 56H86L92 50" stroke="#fff" stroke-width="4"/>'],
  eld: ['emir', 'Eldiven giy', `<path d="M46 86V64L38 54Q35 48 41 48L48 55V38Q48 34 51.500 34Q55 34 55 38V33Q55 29 58.500 29Q62 29 62 33V34Q62 30 65.500 30Q69 30 69 34V40Q69 36 72.500 36Q76 36 76 40V66L72 74V86Z" fill="#fff"/><path d="M55 38V54M62 34V54M69 40V54M46 78H72" stroke="${BL}" stroke-width="2"/>`],
  cik: ['acil', 'Acil çıkış', '<rect x="74" y="30" width="26" height="60" fill="#fff"/><circle cx="54" cy="36" r="6.500" fill="#fff"/><path d="M53 48L48 64L58 72L54 88M48 64L38 78H26M54 50L66 58M54 50L40 52L34 62" stroke="#fff" stroke-width="6"/>'],
  ilk: ['acil', 'İlk yardım', '<path d="M50 32H70V50H88V70H70V88H50V70H32V50H50Z" fill="#fff"/>'],
  tup: ['yangin', 'Yangın söndürme cihazı', tube(62, 58, '#fff', 1.35)],
  hor: ['yangin', 'Yangın hortumu', '<circle cx="56" cy="56" r="22" stroke="#fff" stroke-width="5"/><circle cx="56" cy="56" r="11" stroke="#fff" stroke-width="5"/><path d="M78 56V84H94" stroke="#fff" stroke-width="5"/>'],
};
const KIND = {
  uyari: ['Uyarı', 'Sarı üçgen', 'Burada tehlike var', 'elk', 'yan'],
  yasak: ['Yasak', 'Kırmızı çizgili daire', 'Bunu yapma', 'gir', 'sig'],
  emir: ['Emir', 'Mavi daire', 'Bunu yapmak zorundasın', 'goz', 'eld'],
  acil: ['Acil', 'Yeşil dikdörtgen', 'Çıkış ya da ilk yardım burada', 'cik', 'ilk'],
  yangin: ['Yangın', 'Kırmızı dikdörtgen', 'Yangın söndürme aracı burada', 'tup', 'hor'],
};
function sign(k) {
  const [y, , p] = SIGN[k];
  const b = { uyari: `<path d="M60 14L110 100H10Z" fill="${YE}" stroke="${INK}" stroke-width="7"/><g transform="translate(0 8)">${p}</g>`, yasak: `<circle cx="60" cy="60" r="46" fill="#fff" stroke="${RD}" stroke-width="10"/>${p}<path d="M28 28L92 92" stroke="${RD}" stroke-width="9"/>`, emir: `<circle cx="60" cy="60" r="50" fill="${BL}"/>${p}`, acil: `<rect x="10" y="12" width="100" height="96" rx="4" fill="${GR}"/>${p}`, yangin: `<rect x="10" y="12" width="100" height="96" rx="4" fill="${RD}"/>${p}` }[y];
  return pic(120, 118, b, 'Güvenlik levhası');
}

/* ===================== Tehlikeyi bul ===================== */
// [hata, çözüm, işaret x, y]
const HAZ = {
  pano: ['Elektrik panosunun kapağı açık', 'Kapak kilitli durur, yalnız yetkili açar.', 42, 26],
  tup: ['Yangın tüpü yerinde yok', 'Tüp, levhasının altında durur.', 218, 112],
  cikis: ['Acil çıkışın önü kapalı', 'Çıkışın önüne hiçbir şey konmaz.', 246, 154],
  havya: ['Sıcak havya masada', 'Havya standına konur.', 92, 98],
  su: ['Masada su var', 'Dökülürse kısa devre yapar. Su masadan kaldırılır.', 168, 94],
  kablo: ['Kablonun yalıtkanı soyulmuş', 'Hasarlı kablo kullanılmaz, öğretmene verilir.', 149, 170],
  islak: ['Yer ıslak', 'Kaydırır, çarpılmayı da kolaylaştırır. Hemen kurulanır.', 62, 222],
  yer: ['Kablo geçiş yolunda', 'Takılıp düşülür. Kablo kenardan geçirilir.', 226, 214],
};
function room(on, mark) {
  const h = (k) => on.includes(k);
  const hav = h('havya') ? `<path d="M72 119H94" stroke="${HOT}" stroke-width="9"/><path d="M96 119H114" stroke="#8d979c" stroke-width="5"/><path d="M114 119L122 121" stroke="${CU}" stroke-width="4"/><path d="M122 112q-5 -6 0 -11t0 -11" stroke="#8b9499" stroke-width="2.500"/>`
    : `<path d="M84 122q0 -18 14 -18t14 18M82 123H114" stroke="${EDGE}" stroke-width="3"/><path d="M100 112L92 118" stroke="${CU}" stroke-width="4"/><path d="M104 108L116 90" stroke="${HOT}" stroke-width="8"/>`;
  return pic(320, 240, `<rect width="320" height="184" fill="#e8eef0"/><rect y="184" width="320" height="56" fill="#cdbb95"/>${line('M0 184H320', '#9a8861', 3)}
    ${rc(18, 18, 48, 62, '#c3cbd0', 3)}${h('pano') ? `<rect x="23" y="23" width="38" height="52" fill="#3b4347"/>${[30, 42, 54].map((x, i) => line(`M${x} 26V72`, [HOT, YE, '#5aa0de'][i], 3.5)).join('')}${rc(26, 40, 32, 14, '#e9edef', 2)}<path d="M66 18L86 28V90L66 80Z" fill="#aeb8be" stroke="${EDGE}" stroke-width="2"/>` : `<path d="M42 30L58 58H26Z" fill="${YE}" stroke="${INK}" stroke-width="2.500"/>${bolt(42, 49, 0.5, INK)}<circle cx="60" cy="68" r="2.500" fill="${DARK}"/>`}
    ${rc(106, 22, 80, 46, '#fff', 3)}<path d="M116 34H176M116 45H168M116 56H152" stroke="#9fb0b8" stroke-width="4"/>
    ${rc(204, 40, 28, 28, RD, 2, RD)}${tube(219, 53, '#fff', 0.45)}${h('tup') ? line('M210 92H226M218 92V100', EDGE, 4) : tube(218, 108, RD)}
    ${rc(250, 46, 56, 138, '#7fa08d', 2)}<circle cx="296" cy="118" r="4" fill="#e9edef"/><rect x="256" y="18" width="44" height="22" rx="2" fill="${GR}"/><path d="M264 29H286M280 23L287 29L280 35" stroke="#fff" stroke-width="4"/>
    ${h('cikis') ? `${rc(250, 146, 46, 46, '#c89a5b', 2, '#7d5a2b')}${line('M250 160H296M273 146V160', '#7d5a2b', 2)}${rc(258, 112, 34, 34, '#d7ad70', 2, '#7d5a2b')}` : ''}
    <path d="M20 124H182V134H20Z" fill="#b98a52" stroke="#7d5a2b" stroke-width="2"/><path d="M32 138V206M170 138V206" stroke="#7d5a2b" stroke-width="8"/>
    ${rc(26, 100, 40, 24, '#4c5a61', 3)}<rect x="31" y="105" width="20" height="10" rx="1" fill="#cfe6c8"/><circle cx="58" cy="110" r="3" fill="${HOT}"/>${hav}
    ${h('su') ? `<path d="M144 100H166L162 124H148Z" fill="#fff" stroke="${EDGE}" stroke-width="2"/><path d="M146 108H164L161 123H149Z" fill="#6db3e0"/>` : ''}
    ${rc(206, 140, 22, 22, '#fff', 3)}<circle cx="213" cy="151" r="2" fill="${DARK}"/><circle cx="221" cy="151" r="2" fill="${DARK}"/>
    ${line('M46 136V150H208', DARK, 5)}${h('kablo') ? line('M138 150H160', '#e8eef0', 9) + line('M137 148L161 151M138 152L160 148', CU, 3) : ''}
    ${h('islak') ? '<path d="M50 212Q44 202 66 202T104 204Q134 202 132 214Q130 226 104 222T66 226Q46 226 50 212Z" fill="#7dbbe0" stroke="#4d93c0" stroke-width="2"/><path d="M76 212H94M104 216H114" stroke="#fff" stroke-width="3"/>' : ''}
    ${h('yer') ? line('M217 164V188Q186 192 190 206T226 214T262 206T292 222T324 218', '#e07b1f', 5) : ''}
    ${mark ? on.map((k, i) => `<circle cx="${HAZ[k][2]}" cy="${HAZ[k][3]}" r="12" fill="${HOT}" stroke="#fff" stroke-width="2.500"/>${t(HAZ[k][2], HAZ[k][3] + 5, i + 1, 'middle', 15).replace(INK, '#fff')}`).join('') : ''}`, 'Atölye: pano, çalışma masası, yangın tüpü ve acil çıkış');
}
const HK = Object.keys(HAZ);
const sorted = (l) => l.sort((a, b) => HK.indexOf(a) - HK.indexOf(b));
const three = () => sorted(shuffle(HK).slice(0, 3));
const hazQ = (k) => () => ['Bu atölyede hata nedir?', HAZ[k][0], shuffle(HK.filter((x) => x !== k)).slice(0, 3).map((x) => HAZ[x][0]), HAZ[k][1], room([k])];
const signQ = (k) => () => ['Bu levha ne diyor?', SIGN[k][1], shuffle(Object.keys(SIGN).filter((x) => x !== k)).slice(0, 3).map((x) => SIGN[x][1]), `${KIND[SIGN[k][0]][1]}: ${KIND[SIGN[k][0]][2].toLocaleLowerCase('tr')}.`, sign(k)];
const KURAL = {
  once: ['Başlarken', ['Atölyeye öğretmeninle gir.', 'Önlüğünü ilikle, <b>uzun saçını topla</b>.', 'Yüzük, kolye ve bilekliği çıkar.', 'Kabloya ve alete bak. Hasarlıysa kullanma.', 'Yangın tüpünün, çıkışın ve ana şalterin yerini öğren.'], 'Metal takı akımı iletir. Dönen makineye de takılır.'],
  ara: ['Çalışırken', ['Devreyi <b>enerji yokken</b> kur ve değiştir.', 'Enerjiden önce öğretmenine göster.', 'Islak elle dokunma.', 'Aleti yalnız kendi işinde kullan.', 'Koşma, şakalaşma, masada yiyip içme.'], 'Kazaların çoğu acele ve dalgınlıktan olur.'],
  son: ['Bitince', ['Önce <b>enerjiyi kes</b>.', 'Havyayı ve cihazları kapat.', 'Aletleri yerine koy, eksik var mı bak.', 'Masanı ve yeri temizle.', 'Bozulan aleti öğretmenine söyle.'], 'Bozuk aleti saklarsan bir sonraki öğrenci zarar görür.'],
};
const aNext = deckOf(() => [
  ...HK.map(hazQ), ...Object.keys(SIGN).map(signQ),
  () => ['Devreye bir direnç daha ekleyeceksin. Önce ne yaparsın?', 'Enerjiyi keserim', ['Direnci hızlıca takarım', 'Eldiven takıp devam ederim', 'Multimetreyi bağlarım'], 'Devre enerji yokken değiştirilir.'],
  () => ['Aletin kablosu ezilmiş. Ne yaparsın?', 'Kullanmam, öğretmenime veririm', ['Dikkatli kullanırım', 'Yerine geri koyarım', 'Kabloyu ters çeviririm'], 'Yerine koyarsan başkası kullanır.'],
  () => ['Atölyede neden yüzük takılmaz?', 'Metaldir, akımı iletir', ['Aleti çizer', 'Ölçümü yavaşlatır'], 'Dönen makineye de takılabilir.'],
  () => ['Mavi daire levha ne demektir?', 'Bunu yapmak zorundasın', ['Bunu yapma', 'Burada tehlike var', 'Çıkış burada'], 'Gözlük kullan, eldiven giy gibi.'],
  () => ['Sarı üçgen levha ne demektir?', 'Burada tehlike var', ['Bunu yapmak zorundasın', 'Bunu yapma', 'İlk yardım burada'], 'Elektrik tehlikesi levhası böyledir.'],
]);
export const RULES_TOPIC = {
  id: 'atolye-kurallari', title: 'Atölye Kuralları', short: 'Kurallar, tehlikeyi bulma, levhalar',
  html: tabs([['kur', 'Kurallar'], ['teh', 'Tehlike'], ['lev', 'Levha'], ['soru', 'Alıştırma']], 'ak'),
  mount: (el) => {
    choose($('#akkur', el), [['k', Object.entries(KURAL).map(([k, v]) => [k, v[0]])]], ([k], c) => `${c(0)}<ul>${KURAL[k][1].map((x) => `<li>${x}</li>`).join('')}</ul><div class="note"><b>Neden?</b>${KURAL[k][2]}</div>`);
    $('#akkur', el).insertAdjacentHTML('afterend', '<div class="warn"><b>Kaza olursa</b>Küçük de olsa öğretmenine <b class="in">hemen</b> haber ver.</div>');
    example($('#akteh', el), sorted(['havya', 'kablo', 'cikis']), three, (l, o) => `<p>Bu atölyede <b>üç hata</b> var. Bul.</p>${fig(room(l, o))}${o ? `<ol>${l.map((k) => `<li><b>${HAZ[k][0]}.</b> ${HAZ[k][1]}</li>`).join('')}</ol>` : ''}`);
    choose($('#aklev', el), [['k', Object.entries(KIND).map(([k, v]) => [k, v[0]])]], ([k], c) => `<p>Levhanın <b>rengi ve şekli</b>, türünü söyler.</p>${c(0)}<div class="bj-two">${[3, 4].map((i) => `<figure>${sign(KIND[k][i])}<figcaption>${SIGN[KIND[k][i]][1]}</figcaption></figure>`).join('')}</div><p><b>${KIND[k][1]}:</b> ${KIND[k][2]}.</p>`);
    mountMcq($('#aksoru', el), aNext); mountTabs(el);
  },
};

/* ===================== Elektrik çarpması ===================== */
const BR = '#8a5a3a', NB = '#3a7fc4';
// m: ayak | el | mat ; q: akımın yolu gizli
function body(m, q) {
  const two = m === 'el', skin = '#b9c4ca', foot = m === 'mat' ? 190 : 198;
  const path = { ayak: 'M66 92L112 104L146 98L154 140V202', el: 'M66 92L112 104L146 97H174L208 104L254 92' }[m];
  return pic(320, 232, `<rect y="206" width="320" height="26" fill="#c8ac6a"/>${line('M0 206H320', '#8a744a', 3)}
    ${m === 'mat' ? `<rect x="112" y="198" width="96" height="9" rx="3" fill="${DARK}"/>${t(160, 225, 'Yalıtkan paspas')}` : ''}
    ${line('M58 -6V150', BR, 9)}${line('M58 84V100', CU, 7)}${t(46, 30, 'Faz', 'end')}${two ? `${line('M262 -6V150', NB, 9)}${line('M262 84V100', CU, 7)}${t(274, 30, 'Nötr', 'start')}` : ''}
    <circle cx="160" cy="48" r="20" fill="${skin}"/><rect x="138" y="74" width="44" height="66" rx="13" fill="${skin}"/>
    <path d="M146 84L112 104L66 92M${two ? '174 84L208 104L254 92' : '174 84L200 108L198 138'}" stroke="${skin}" stroke-width="15"/><path d="M151 136V${foot}M169 136V${foot}" stroke="${skin}" stroke-width="15"/>
    <path d="M165 114q-11 -8 -11 -14q0 -6 6 -6q4 0 5 4q1 -4 5 -4q6 0 6 6q0 6 -11 14z" fill="${HOT}" stroke="#fff" stroke-width="1.500"/>
    ${path && !q ? `<path d="${path}" stroke="${HOT}" stroke-width="5" stroke-dasharray="9 8"/><path d="${two ? 'M241 87L255 92L245 103' : 'M146 192L154 204L162 192'}" stroke="${HOT}" stroke-width="5"/>${bolt(78, 66, 1, HOT)}` : ''}`, { ayak: 'Bir eli faza değen, ayağı yerde olan insan', el: 'Bir eli faza, öbür eli nötre değen insan', mat: 'Yalıtkan paspasta duran insan faza dokunuyor' }[m]);
}
const YOL = {
  ayak: ['El – ayak', [['Temas', 'Yalnız faz'], ['Akımın yolu', 'El, gövde, ayak, yer'], ['Kaçak akım rölesi', 'Keser', 1]], 'Çarpılmak için <b>iki tele değmek gerekmez</b>. Yere basıyorsan akım senden yere geçer. Röle devreyi keser ama o ana kadar <b>yine çarpılırsın</b>.'],
  el: ['El – el', [['Temas', 'Faz ve nötr'], ['Akımın yolu', 'El, <b>göğüs</b>, öbür el'], ['Kaçak akım rölesi', 'Kesmez', 1]], 'Akım kalbin yanından geçer. Röle seni <b>lamba gibi</b> görür: giden ve dönen akım eşittir.'],
  mat: ['Yalıtkan zemin', [['Temas', 'Yalnız faz'], ['Akımın yolu', 'Ayaktan geçemez'], ['Güvenilir mi?', 'Hayır', 1]], 'Paspas yolu keser ama yalnız ona güvenme. Öbür elin duvara ya da metale değerse <b>yine çarpılırsın</b>.'],
};
// [yazı, etki, açıklama]
const MA = {
  1: ['1 mA', 'Hafif karıncalanma', 'Akımı ancak <b>hissedersin</b>.'],
  10: ['10 mA', 'Kaslar kilitlenir', 'Elin teli <b>bırakamayabilir</b>. Temas uzadıkça tehlike büyür.'],
  30: ['30 mA', 'Nefes almak zorlaşır', 'İnsanı koruyan röle <b>en geç burada</b> keser.'],
  100: ['100 mA', 'Kalbin ritmi bozulur', 'Kalp kan pompalayamaz. <b>Ölüm</b> tehlikesi vardır.'],
};
const MCOL = { 1: '#7cb668', 10: '#e8b93a', 30: '#e58a2e', 100: HOT };
const scale = (k) => pic(320, 124, `${Object.keys(MA).map((m, i) => { const x = 14 + i * 74, hh = 20 + i * 20, on = m === `${k}`; return `<rect x="${x}" y="${96 - hh}" width="70" height="${hh}" rx="4" fill="${MCOL[m]}" opacity="${on ? 1 : 0.35}"${on ? ` stroke="${INK}" stroke-width="3"` : ''}/>${t(x + 35, 116, `${m} mA`, 'middle', on ? 17 : 14)}`; }).join('')}`, `Akım basamakları, seçili ${k} miliamper`);
const wave = (ac) => pic(150, 96, `${line('M14 8V88M14 48H142', INK, 2.5)}${line(ac ? 'M14 48Q30 -10 46 48T78 48T110 48T142 48' : 'M14 24H142', ac ? HOT : BL, 4)}`, ac ? 'Alternatif akım dalgası' : 'Doğru akım çizgisi');
const ELR = { kuru: ['Kuru', '2000', '0,115 A = 115 mA', 'Kuru el <b>korumaz</b>. Akım yine 100 mA’i geçti.'], islak: ['Islak', '1000', '0,23 A = 230 mA', 'Su derinin direncini düşürür. Akım <b>iki katına</b> çıktı.'] };
const plain = (s) => s.replace(/<[^>]+>/g, '');
const eNext = deckOf(() => [
  () => ['Bu durumda kaçak akım rölesi ne yapar?', 'Keser', ['Kesmez'], 'Akım toprağa kaçıyor, dönen akım azalır.', body('ayak')],
  () => ['Bu durumda kaçak akım rölesi ne yapar?', 'Kesmez', ['Keser'], 'Giden ve dönen akım eşit, röle fark göremez.', body('el')],
  () => ['Akım vücutta hangi yoldan geçer?', 'Elden göğse, oradan öbür ele', ['Elden ayağa', 'Hiç geçmez', 'Yalnız parmaktan'], 'Bir elde faz, öbür elde nötr var. Akım kalbin yanından geçer.', body('el', 1)],
  () => ['Akım vücutta hangi yoldan geçer?', 'Elden ayağa, oradan yere', ['Elden öbür ele', 'Hiç geçmez', 'Yalnız koldan'], 'Yere basan insandan akım yere geçer.', body('ayak', 1)],
  () => ['Yalnız fazı tutan insan çarpılır mı?', 'Evet, yere basıyorsa', ['Hayır, iki tel gerekir', 'Hayır, eli kuruysa'], 'Akım vücuttan yere geçer.'],
  ...Object.keys(MA).map((k) => () => [`Yaklaşık ${k} mA insanda ne yapar?`, MA[k][1], Object.keys(MA).filter((x) => x !== k).map((x) => MA[x][1]), plain(MA[k][2]), scale(k)]),
  () => ['10 mA neden tehlikelidir?', 'Kaslar kilitlenir, el teli bırakamayabilir', ['Deriyi hemen yakar', 'Sigortayı attırır', 'Gözü kamaştırır'], 'Temas uzadıkça zarar büyür.'],
  () => ['16 A’lik sigorta insanı çarpılmaktan korur mu?', 'Hayır, 0,1 A bile öldürebilir', ['Evet, hemen atar', 'Evet, el kuruysa'], 'Sigorta kabloyu korur. 16 A, 100 mA’in 160 katıdır.'],
  () => ['Aynı akımda hangisi daha tehlikelidir?', '50 Hz AC', ['DC', 'İkisi de zararsız'], 'AC kasları kilitler, kalbin ritmini daha kolay bozar.'],
  () => ['Islak el neden daha tehlikelidir?', 'Derinin direnci düşer, akım artar', ['Gerilim artar', 'Akım yön değiştirir', 'Sigorta geç atar'], 'Gerilim aynı. Direnç küçülünce akım büyür.'],
  () => ['230 V’a kuru elle dokunmak güvenli midir?', 'Hayır, akım yine 100 mA’i geçebilir', ['Evet, kuru el yalıtkandır', 'Evet, kısa sürerse'], '230 / 2000 = 0,115 A = 115 mA.'],
  () => ['Çarpılmanın zararını hangisi değiştirmez?', 'Kablonun rengi', ['Temas süresi', 'Akımın büyüklüğü', 'Akımın vücuttaki yolu'], 'Akım, süre ve yol zararı belirler.'],
  () => ['Paspasın üzerinde fazı tutmak güvenli midir?', 'Hayır, öbür el metale değebilir', ['Evet, her zaman', 'Evet, röle de keser'], 'Önce enerjiyi kes, sonra gerilim olmadığını ölç.', body('mat')],
  () => ['Fişi çekilmiş cihaz neden yine çarpabilir?', 'Kondansatörü dolu kalmış olabilir', ['Kablosu uzundur', 'Prizde nötr vardır', 'Gövdesi metaldir'], 'Büyük kondansatör gerilimi bir süre saklar.'],
]);
export const SHOCK_TOPIC = {
  id: 'elektrik-carpmasi', title: 'Elektrik Çarpması', short: 'Akımın yolu, kaç mA tehlikeli, ıslak el',
  html: tabs([['yol', 'Yol'], ['akim', 'Akım'], ['el', 'Islak el'], ['tur', 'AC–DC'], ['soru', 'Alıştırma']], 'ec'),
  mount: (el) => {
    choose($('#ecyol', el), [['k', Object.entries(YOL).map(([k, v]) => [k, v[0]])]], ([k], c) => `<p>Akım vücudundan geçerse <b>çarpılırsın</b>. Geçecek bir yol bulması yeter.</p>${c(0)}${fig(body(k))}${rows(YOL[k][1])}<p>${YOL[k][2]}</p>`);
    $('#ecyol', el).insertAdjacentHTML('afterend', '<div class="warn"><b>Önce kes, sonra ölç</b>Enerjiyi kes, gerilim olmadığını <b class="in">ölç</b>, ondan sonra dokun.</div><p class="small"><a href="#/konu/koruma?birim=tee9-5">Kaçak akım rölesi nasıl çalışır?</a></p>');
    choose($('#ecakim', el), [['k', Object.entries(MA).map(([k, v]) => [k, v[0]])]], ([k], c) => `<p>Zararı <b>akım</b> verir. Akım büyüdükçe etkisi değişir:</p>${c(0)}${fig(scale(k))}${rows([['Etkisi', MA[k][1], 1]])}<p>${MA[k][2]}</p>`);
    $('#ecakim', el).insertAdjacentHTML('afterend', `<p class="small muted">Değerler yaklaşıktır. Kişiye ve temas süresine göre değişir.</p><h3>Karşılaştır</h3>${rows([['Küçük bir LED', '20 mA'], ['Kalbi bozabilen akım', '100 mA'], ['Priz sigortası', '16\u00a0000 mA']])}<p>Sigorta seni korumaz. O, <b>kabloyu</b> korur.</p>`);
    choose($('#ecel', el), [['k', Object.entries(ELR).map(([k, v]) => [k, `${v[0]} el`])]], ([k], c) => `<p>Vücut da bir dirençtir. 230 V’a dokunulursa kaç amper geçer?</p>${c(0)}${rows([['Gerilim', '230 V'], ['Vücut direnci', `≈ ${ELR[k][1]} Ω`], ['Akım', `230 / ${ELR[k][1]}`], ['Sonuç', ELR[k][2], 1]])}<p>${ELR[k][3]}</p>`);
    $('#ecel', el).insertAdjacentHTML('afterend', `<h3>Hangi gerilim tehlikeli?</h3>${rows([['24 V ve altı', 'Genellikle güvenli'], ['AC, 50 V üstü', 'Tehlikeli'], ['DC, 120 V üstü', 'Tehlikeli'], ['230 V AC', 'Öldürebilir']])}<p>50 V ve 120 V sınırları <b>kuru yer</b> içindir. Nemli yerde daha düşük gerilim de tehlikelidir. Sınırın altında da çıplak iletkene dokunma.</p>`);
    $('#ectur', el).innerHTML = `<div class="bj-two"><figure>${wave(1)}<figcaption><b>AC</b>Priz, şebeke</figcaption></figure><figure>${wave(0)}<figcaption><b>DC</b>Pil, akü</figcaption></figure></div>${rows([['AC', 'Kasları kilitler, tel bırakılamaz'], ['DC', 'Genellikle tek, güçlü bir sarsıntı'], ['Aynı akımda', 'AC daha tehlikeli', 1]])}<p>DC de zararsız değildir. Yüksek gerilimde <b>ağır yanık</b> yapar, kalbi durdurabilir.</p><div class="warn"><b>Fişi çekmek yetmez</b>Güç kaynağındaki büyük kondansatör dolu kalabilir. Dokunmadan önce gerilimini ölç.</div>`;
    mountMcq($('#ecsoru', el), eNext); mountTabs(el);
  },
};

// Test soruları ve föy de kullanır
export { room, sign, body, scale, SIGN, KIND, HAZ };
