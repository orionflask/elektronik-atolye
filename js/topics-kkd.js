// 1.2 Kişisel koruyucu donanımlar
import { $, shuffle } from './util.js';
import { mountTabs, mountMcq } from './topics-b6.js';
import { rows } from './topics-diode.js';
import { pic, t, line } from './topics-solder.js';
import { deckOf, tabs, choose, pick } from './topics-vam.js';
import { example } from './topics-guc.js';

const fig = (s) => `<div class="figure ld-fig">${s}</div>`;
const EDGE = '#59646b', DARK = '#2c3033', HOT = '#d0473a', GR = '#1f8a4c', YE = '#f5c518', OR = '#e07b1f', SKIN = '#d9b797', BODY = '#b9c4ca';

/* ---------- Donanımlı insan ---------- */
const WEAR = {
  ayak: `<path d="M134 204H155V222H120Q120 210 134 208ZM186 204H165V222H200Q200 210 186 208Z" fill="${DARK}"/><path d="M120 222Q120 212 130 209V222ZM200 222Q200 212 190 209V222Z" fill="#9aa5ab"/>`,
  onluk: `<path d="M132 92Q160 84 188 92L192 176H128Z" fill="#4b7fb3" stroke="#2f5a85" stroke-width="2"/><path d="M134 96L106 136L120 146L142 118M186 96L214 136L200 146L178 118" fill="#4b7fb3" stroke="#2f5a85" stroke-width="2"/><path d="M160 92V176" stroke="#2f5a85" stroke-width="2"/>${[106, 124, 142, 160].map((y) => `<circle cx="166" cy="${y}" r="2.500" fill="#fff"/>`).join('')}`,
  yelek: `<path d="M136 90L150 88L160 112L170 88L184 90L188 152H132Z" fill="${OR}" stroke="#a6560f" stroke-width="2"/><path d="M133 122H187M132 138H188" stroke="#f1f4d0" stroke-width="7"/>`,
  eld: `<g fill="${OR}" stroke="#a6560f" stroke-width="2"><path d="M94 136L108 130L122 146L112 162Q98 170 92 156Z"/><path d="M226 136L212 130L198 146L208 162Q222 170 228 156Z"/></g>`,
  maske: '<path d="M144 60Q160 52 176 60Q178 78 160 82Q142 78 144 60Z" fill="#fff" stroke="#59646b" stroke-width="2"/><path d="M144 62L134 56M176 62L186 56M149 68H171" stroke="#59646b" stroke-width="2"/>',
  goz: '<path d="M140 44H158V50Q156 57 148 57Q140 56 140 44ZM162 44H180Q180 56 172 57Q164 57 162 50Z" fill="#bfe0f2" stroke="#2c3033" stroke-width="3"/><path d="M158 47H162M140 47L133 45M180 47L187 45" stroke="#2c3033" stroke-width="3"/>',
  kulak: `<path d="M134 48Q132 14 160 14Q188 14 186 48" stroke="${DARK}" stroke-width="5"/><rect x="126" y="40" width="13" height="23" rx="6" fill="${HOT}"/><rect x="181" y="40" width="13" height="23" rx="6" fill="${HOT}"/>`,
  baret: `<path d="M132 36Q134 10 160 10Q186 10 188 36Z" fill="${YE}" stroke="#a88606" stroke-width="2"/><path d="M126 36H194" stroke="#a88606" stroke-width="5"/><path d="M160 11V33" stroke="#a88606" stroke-width="3"/>`,
};
// Asit işi: lastik eldiven ve iki süzgeçli gaz maskesi
WEAR.las = WEAR.eld.replace(OR, '#3f8fc0').replace('#a6560f', '#28658c');
WEAR.gaz = '<path d="M146 60L133 53M174 60L187 53" stroke="#2c3033" stroke-width="3"/><path d="M146 60Q160 50 174 60Q176 78 160 83Q144 78 146 60Z" fill="#59646b" stroke="#2c3033" stroke-width="2"/><circle cx="145" cy="73" r="8" fill="#f2b632" stroke="#2c3033" stroke-width="2"/><circle cx="175" cy="73" r="8" fill="#f2b632" stroke="#2c3033" stroke-width="2"/><circle cx="160" cy="70" r="4" fill="#2c3033"/>';
const ORDER = Object.keys(WEAR);
const person = (l) => `${line('M142 100L106 148M178 100L214 148', BODY, 17)}<circle cx="104" cy="151" r="9" fill="${SKIN}"/><circle cx="216" cy="151" r="9" fill="${SKIN}"/>${line('M146 160V210M174 160V210', '#8996a0', 19)}<rect x="134" y="88" width="52" height="80" rx="12" fill="${BODY}"/><rect x="152" y="72" width="16" height="22" fill="${SKIN}"/><circle cx="160" cy="50" r="27" fill="${SKIN}"/><path d="M134 44Q134 22 160 22Q186 22 186 44Q174 34 160 34Q146 34 134 44Z" fill="#5a4636"/><circle cx="150" cy="50" r="2.500" fill="${DARK}"/><circle cx="170" cy="50" r="2.500" fill="${DARK}"/>${line('M153 64Q160 69 167 64', DARK, 2)}${ORDER.filter((k) => l.includes(k)).map((k) => WEAR[k]).join('')}`;
// zoom: baştaki donanımlar büyük görünür
const who = (l, lab = 'Koruyucu donanım takan çalışan', zoom) => pic(320, zoom ? 190 : 232, zoom ? `<g transform="translate(-192 -2) scale(2.200)">${person(l)}</g>` : `${line('M60 224H260', '#b9a678', 4)}${person(l)}`, lab);
const HEAD = ['goz', 'maske', 'kulak', 'baret'];

// [ad, kısa ad, satırlar, not]
const KKD = {
  goz: ['İş gözlüğü', 'Gözlük', [['Neyi Korur', 'Göz'], ['Neye karşı', 'Fırlayan tel, çapak, lehim']], 'Kesilen bacak <b>hızla fırlar</b>. Numaralı gözlük iş gözlüğü yerine geçmez.'],
  maske: ['Maske', 'Maske', [['Neyi Korur', 'Akciğer'], ['Neye karşı', 'Toz, duman, buhar']], '<b>Toz maskesi</b> tozu tutar ama gazı ve asit buharını tutmaz. Onun için gaz maskesi gerekir.'],
  eld: ['Eldiven', 'Eldiven', [['Neyi Korur', 'El'], ['Neye karşı', 'Kesik, akım, asit']], 'Her işin <b>eldiveni ayrıdır</b>. Bazı işlerde hiç takılmaz.'],
  onluk: ['İş önlüğü', 'Önlük', [['Neyi Korur', 'Gövde ve kol'], ['Neye karşı', 'Sıcak damla, kir']], '<b>İlikli</b> olmalı. Açık önlük ve bol kol makineye dolanır.'],
  ayak: ['İş ayakkabısı', 'Ayakkabı', [['Neyi Korur', 'Ayak'], ['Neye karşı', 'Düşen parça, akım']], 'Çelik burun parçadan korur. <b>Yalıtkan taban</b> akımın yere geçmesini zorlaştırır.'],
  kulak: ['Kulaklık', 'Kulaklık', [['Neyi Korur', 'Kulak'], ['Ne zaman', '85 dB(A) ve üstünde']], '80 dB(A) ve üstünde hazır bulundurulur. İşitme kaybı yavaş gelir ve <b>geri dönmez</b>. Bu kulaklık müzik için değildir.'],
  baret: ['Baret', 'Baret', [['Neyi Korur', 'Baş'], ['Neye karşı', 'Düşen cisim, çarpma']], 'Şantiyede ve üstünde çalışma olan yerde takılır. <b>Çatlak baret</b> kullanılmaz.'],
  yelek: ['Parlak yelek', 'Yelek', [['Neyi Sağlar', 'Görünür olmanı'], ['Nerede', 'Araç geçen yer, şantiye']], 'Şeritleri <b>ışığı yansıtır</b>. Sürücü seni uzaktan görür.'],
};
// [iş, takılacaklar, takılmayacak, neden]
const JOB = {
  leh: ['Lehimleme', ['goz', 'maske', 'onluk'], 'Eldiven', 'Asıl önlem <b>duman emici ya da havalandırmadır</b>. Önce onu aç, sonra maskeni tak. Eldiven sıcakta <b>erir, eline yapışır</b>.'],
  del: ['Matkapla delme', ['goz', 'kulak', 'onluk'], 'Eldiven, kolye', 'Matkap ucu eldiveni <b>kapar, elini de çeker</b>. Duvar deliyorsan toz maskesi de tak.'],
  kab: ['Kablo çekme', ['goz', 'eld', 'onluk', 'ayak'], 'Yüzük, saat', 'Kablo ve tel uçları eli keser. <b>İş eldiveni</b> yeter. Çalışırken enerji kapalıdır.'],
  asi: ['Baskı devre asidi', ['goz', 'gaz', 'las', 'onluk'], 'Bez eldiven, toz maskesi', 'Bez eldiven asidi <b>emer</b>. Toz maskesi buharı <b>tutmaz</b>. Asidi öğretmen hazırlar.'],
};
const ASIT = { gaz: 'Gaz maskesi', las: 'Lastik eldiven' };
const join = (l) => l.map((k) => ASIT[k] || KKD[k][1]).join(', ').toLocaleLowerCase('tr').replace(/^./, (c) => c.toLocaleUpperCase('tr'));
const GLOVE = {
  is: ['İş eldiveni', [['Nerede takılır', 'Kablo çekme ve taşıma işlerinde'], ['Neyden korur', 'Kesik, çizik'], ['Akımdan korur mu?', 'Hayır', 1]], 'Bez ya da deri eldivenle <b>gerilimli tele dokunulmaz</b>.', '#c79a5b'],
  yal: ['Yalıtkan', [['Nerede takılır', 'Elektrik panosunda, yalnız yetkili kişi'], ['Neyden korur', 'Elektrik çarpması'], ['Akımdan korur mu?', 'Evet, sınıfına uygun gerilimde', 1]], 'Üzerinde <b>çift üçgen</b> işareti ve sınıfı yazar. Takmadan önce şişirilir: hava kaçırıyorsa deliktir, kullanılmaz.', OR],
  kim: ['Lastik', [['Nerede takılır', 'Asit ve temizlik sıvısı işlerinde'], ['Neyden korur', 'Kimyasal yanık'], ['Akımdan korur mu?', 'Hayır', 1]], 'Mutfak eldiveni de <b>yalıtkan eldiven değildir</b>. Sınıfı yazmıyorsa akıma güvenme.', '#3f8fc0'],
  yok: ['Takılmaz', [['Matkap, taşlama', 'Takılmaz'], ['Lehimleme', 'Takılmaz'], ['Neden?', 'Dolanır ya da erir', 1]], 'Dönen makinede eldiven <b>elini de içeri çeker</b>.', '#c79a5b'],
};
const SINIF = '<div class="note"><b>Sınıf ne demek?</b><span>Eldivenin en çok kaç voltta kullanılabileceğini gösterir. Eldivenin üzerinde yazar.</span><ul style="margin:8px 0;padding-left:20px"><li><strong>Sınıf 00:</strong> 500 V’a kadar</li><li><strong>Sınıf 0:</strong> 1000 V’a kadar</li></ul><span>Evdeki ve atölyedeki gerilim 230 V ya da 400 V’tur. İkisi için de Sınıf 00 yeterlidir.</span></div>';
const FFP = '<div class="note"><b>FFP ne demek?</b><span>Toz maskesinin sınıfıdır, üzerinde yazar. Sayı büyüdükçe daha çok toz tutar.</span><ul style="margin:8px 0;padding-left:20px"><li><strong>FFP1:</strong> tozun en az %80’i</li><li><strong>FFP2:</strong> tozun en az %94’ü</li><li><strong>FFP3:</strong> tozun en az %99’u</li></ul><span>Maske yüzüne tam oturmazsa toz kenardan girer.</span></div>';
const gloveFig = (k) => pic(320, 180, `<g transform="translate(${k === 'yok' ? 46 : 92} 4) scale(1.200)"><path d="M34 140V84L14 62Q8 50 20 50L36 66V22Q36 14 43 14Q50 14 50 22V12Q50 4 57 4Q64 4 64 12V18Q64 10 71 10Q78 10 78 18V30Q78 23 85 23Q92 23 92 31V88L84 108V140Z" fill="${GLOVE[k][3]}" stroke="${EDGE}" stroke-width="2.500"/><path d="M50 22V56M64 18V56M78 30V58M34 118H84" stroke="${EDGE}" stroke-width="2"/>${k === 'yal' ? '<path d="M51 84L60 68L69 84ZM51 98L60 82L69 98Z" stroke="#fff" stroke-width="2.500"/>' : ''}</g>${k === 'yal' ? t(228, 108, 'Çift üçgen', 'start', 15) + line('M222 103H182', EDGE, 2) + t(228, 152, 'Sınıf 0', 'start', 15) : ''}${k === 'yok' ? `<path d="M214 20H282V74H214Z" fill="#4c5a61"/><rect x="234" y="74" width="28" height="18" fill="#8d979c"/>${line('M248 92V150M242 100L254 108M242 114L254 122M242 128L254 136', '#59646b', 5)}${line('M224 112Q248 126 272 112M264 106L273 111L267 120', HOT, 4)}${line('M60 30L170 150M170 30L60 150', HOT, 9)}` : ''}`, k === 'yok' ? 'Dönen matkapta eldiven takılmaz' : 'Koruyucu eldiven');

// Örnek: [iş, anahtar]
const EX = [['Kartın üzerindeki direnci lehimleyeceksin.', 'leh'], ['Güç kaynağının kutusuna vida deliği açacaksın.', 'del'], ['Boruya üç metre kablo çekeceksin.', 'kab'], ['Baskı devre plaketini asit banyosuna koyacaksın.', 'asi'], ['Breadboarda 9 V pille LED devresi kuracaksın.', 'bb']];
const BB = ['onluk'];
const exOf = (k) => (k === 'bb' ? [BB, 'Yüzük, bileklik', 'Gerilim düşük, tehlike az. Bacak keseceksen <b>gözlük de tak</b>.'] : JOB[k].slice(1));
const plain = (s) => s.replace(/<[^>]+>/g, '');
const jobQ = (k) => () => [`${JOB[k][0]} için hangi donanım uygundur?`, join(JOB[k][1]), shuffle([...Object.keys(JOB).filter((x) => x !== k).map((x) => join(JOB[x][1])), 'Baret, yelek']).slice(0, 3), plain(JOB[k][3])];
const kNext = deckOf(() => [
  ...['goz', 'maske', 'kulak', 'baret', 'ayak', 'yelek'].map((k) => () => ['Bu çalışan hangi donanımı takmış?', KKD[k][0], shuffle(Object.keys(KKD).filter((x) => x !== k)).slice(0, 3).map((x) => KKD[x][0]), plain(KKD[k][3]), who([k], 'Bir donanım takmış çalışan', HEAD.includes(k))]),
  ...Object.keys(JOB).map(jobQ),
  () => ['Matkapla delerken neden eldiven takılmaz?', 'Dönen uç eldiveni kapar, eli çeker', ['Eldiven matkabı ısıtır', 'Eldiven gürültü yapar', 'Eldiven akımı iletir'], 'Kolye ve bol kol da aynı nedenle tehlikelidir.'],
  () => ['Lehim yaparken neden eldiven takılmaz?', 'Sıcakta erir, ele yapışır', ['Lehimi kirletir', 'Havyayı soğutur'], 'Havya sapından tutulur, ucuna dokunulmaz.'],
  () => ['Yalıtkan eldiven takmadan önce nasıl denenir?', 'Şişirilir, hava kaçırıyor mu bakılır', ['Suya sokulur', 'Prize değdirilir', 'Çekip uzatılır'], 'Görünmeyen küçük bir delik bile akımı geçirir.'],
  () => ['Sınıf 0 yalıtkan eldiven kaç volta kadar kullanılır?', '1000 V', ['50 V', '230 V', '10 000 V'], 'Sınıf 00 ise 500 V içindir.'],
  () => ['Toz maskesi hangisini tutmaz?', 'Asit buharını', ['Duvar tozunu', 'Zımpara tozunu'], 'Buhar ve gaz için gaz maskesi gerekir.'],
  () => ['Hangi toz maskesi tozu en çok tutar?', 'FFP3', ['FFP1', 'FFP2'], 'Sayı büyüdükçe maske daha çok toz tutar.'],
  () => ['Donanımından biri kırık. Ne yaparsın?', 'Kullanmam, öğretmenimden yenisini isterim', ['Bantlarım', 'Dikkatli kullanırım', 'Onsuz çalışırım'], 'Hasarlı donanım korumaz.'],
  () => ['Koruyucu donanım taktın. Enerjiyi kesmesen olur mu?', 'Hayır, önce tehlike kaldırılır', ['Evet, donanım yeter', 'Evet, iş kısaysa'], 'Donanım son önlemdir.'],
]);

export const PPE_TOPIC = {
  id: 'koruyucu-donanim', title: 'Koruyucu Donanımlar', short: 'Gözlük, maske, eldiven; hangi işte hangisi',
  html: tabs([['don', 'Donanım'], ['is', 'İş'], ['eld', 'Eldiven'], ['orn', 'Örnek'], ['soru', 'Alıştırma']], 'kd'),
  mount: (el) => {
    choose($('#kddon', el), [['k', Object.entries(KKD).map(([k, v]) => [k, v[1]])]], ([k], c) => `${c(0)}${fig(who([k], `${KKD[k][0]} takan çalışan`, HEAD.includes(k)))}${rows(KKD[k][2])}<p>${KKD[k][3]}</p>${k === 'maske' ? FFP : ''}`);
    $('#kddon', el).insertAdjacentHTML('afterend', '<div class="warn"><b>Donanım son önlemdir</b>Önce tehlikeyi kaldır: <b class="in">enerjiyi kes</b>, havalandırmayı aç. Sonra donanımını tak.</div>');
    choose($('#kdis', el), [['k', Object.entries(JOB).map(([k, v]) => [k, v[0]])]], ([k], c) => `<p>Ne iş yapacaksın?</p>${c(0)}${fig(who(JOB[k][1], `${JOB[k][0]} için donanım takmış çalışan`))}${rows([['Tak', join(JOB[k][1])], ['Takma', JOB[k][2]]])}<p>${JOB[k][3]}</p>`);
    choose($('#kdeld', el), [['k', Object.entries(GLOVE).map(([k, v]) => [k, v[0]])]], ([k], c) => `${c(0)}${fig(gloveFig(k))}${rows(GLOVE[k][1])}${k === 'yal' ? SINIF : ''}<p>${GLOVE[k][2]}</p>`);
    example($('#kdorn', el), EX[0], () => pick(EX), ([o, k], s) => { const [l, no, why] = exOf(k); return `<p class="q-text">${o}</p><p>Ne takarsın, ne takmazsın?</p>${s ? `${fig(who(l))}${rows([['Tak', join(l)], ['Takma', no]])}<p>${why}</p>` : ''}`; });
    mountMcq($('#kdsoru', el), kNext); mountTabs(el);
  },
};

// Test soruları ve föy de kullanır
export { who };
