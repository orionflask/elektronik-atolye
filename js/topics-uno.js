// 11. sınıf 2.1–2.2 Mikrodenetleyici ve Arduino Uno
import { $, $$, shuffle } from './util.js';
import { mountTabs, mountMcq } from './topics-b6.js';
import { rows } from './topics-diode.js';
import { pic, t, line, INK } from './topics-solder.js';
import { deckOf, tabs, choose, pick } from './topics-vam.js';
import { example } from './topics-guc.js';

const fig = (s) => `<div class="figure ld-fig">${s}</div>`;
const PCB = '#0b7f86', PCBD = '#075a60', HOT = '#d0473a', OR = '#e07b1f', GR = '#1f8a4c', BL = '#1f62a8', METAL = '#cfd6da', EDGE = '#59646b', BLK = '#23282b', PINK = '#d9b24a';
const txt = (x, y, s, z = 8, c = '#fff', a = 'middle') => `<text x="${x}" y="${y}" font-size="${z}" font-weight="700" fill="${c}" text-anchor="${a}">${s}</text>`;

/* ===================== Kart çizimi ===================== */
// Kart yüzeyi 26…306 × 12…230. Ölçüler gerçek karttan oranlandı.
const PIT = 9.2;
const head = (x, y, n) => `<rect x="${x}" y="${y}" width="${n * PIT + 2}" height="13" rx="1.5" fill="${BLK}"/>${Array.from({ length: n }, (_, i) => `<rect x="${x + 3 + i * PIT}" y="${y + 4}" width="5" height="5" fill="${PINK}"/>`).join('')}`;
const led = (x, y, c, on) => (on === 2 ? `${led(x, y, c, 0)}<g><animate attributeName="opacity" values="1;0" dur="2s" calcMode="discrete" repeatCount="indefinite"/>${led(x, y, c, 1)}</g>` : `${on ? `<circle cx="${x + 4}" cy="${y + 3}" r="11" fill="${c}" opacity=".5"/>` : ''}<rect x="${x}" y="${y}" width="8" height="6" rx="1" fill="${on ? c : '#e9ecdf'}" stroke="#555" stroke-width=".8"/>`);
// [ad, x, y, w, h, tablo, açıklama]
const PARTS = {
  usb: ['USB girişi', 2, 44, 68, 56, [['Görevi', 'Program yükleme'], ['Verdiği', '5 V']], 'Bilgisayardan program buradan yüklenir. Kart aynı kablodan <b>beslenir</b>.'],
  jak: ['Güç girişi', 10, 174, 70, 50, [['Gerilim', '7–12 V DC'], ['Orta uç', '+']], 'Bilgisayar yokken kart buradan <b>adaptörle</b> ya da pille beslenir.'],
  reg: ['Regülatör', 83, 178, 34, 31, [['Giriş', '7–12 V'], ['Çıkış', '5 V']], 'Güç girişinden gelen gerilimi <b>5 V</b>’a düşürür. Giriş gerilimi yükseldikçe daha çok ısınır.'],
  chip: ['ATmega328P', 150, 146, 148, 46, [['Türü', 'Mikrodenetleyici'], ['Çalışma', '5 V']], 'Kartın <b>beyni</b>. Yazdığın program bunun içine yüklenir.'],
  krs: ['Kristal', 78, 106, 42, 22, [['Frekans', '16 MHz']], 'Karta düzenli <b>saat vuruşu</b> verir. Saniyede 16 milyon vuruş yapar.'],
  rst: ['Reset butonu', 32, 13, 32, 30, [['Basınca', 'Program baştan başlar']], 'Programı <b>silmez</b>, yalnız baştan çalıştırır.'],
  led: ['LED’ler', 122, 33, 38, 52, [['L', '13 numaralı pinde'], ['TX, RX', 'Veri gidip gelirken yanar']], '<b>L</b> LED’i sayesinde devre kurmadan ilk programını deneyebilirsin. Sağdaki <b>ON</b> LED’i kart beslenince yanar.'],
  dig: ['Dijital pinler', 162, 13, 136, 19, [['Sayısı', '14 pin (0–13)'], ['Değeri', '0 V ya da 5 V']], 'LED, buton, röle modülü buraya bağlanır. Her pin <b>giriş</b> ya da <b>çıkış</b> olabilir.'],
  guc: ['Güç pinleri', 129, 207, 82, 19, [['Verdiği', '5 V ve 3,3 V'], ['Eksi uç', 'GND']], 'Devreni besler. <b>5 V</b> ile <b>GND</b> birbirine değerse kısa devre olur.'],
  ana: ['Analog pinler', 231, 207, 64, 19, [['Sayısı', '6 pin (A0–A5)'], ['Okuduğu', '0–5 V arası']], 'LDR, NTC, potansiyometre buraya bağlanır. Ara gerilimleri de <b>ölçer</b>.'],
  isp: ['ICSP', 278, 97, 26, 34, [['Pin sayısı', '6']], 'Çipe <b>programlayıcı cihazla</b> program yüklemek için kullanılır. Derste genelde boş kalır.'],
};
const board = (on = '', o = {}) => {
  const p = PARTS[on];
  const b = `<path d="M30 12H290L306 28V190L298 198V230H30Q26 230 26 226V16Q26 12 30 12Z" fill="${PCB}" stroke="${PCBD}" stroke-width="2"/>
  <circle cx="84" cy="24" r="5" fill="#f7f5ef" stroke="${PCBD}" stroke-width="2"/>
  <rect x="6" y="48" width="60" height="48" rx="2" fill="${METAL}" stroke="${EDGE}" stroke-width="2"/>${line('M14 60H44M14 84H44', EDGE, 2)}
  <path d="M14 178H76V220H14Z" fill="${BLK}" stroke="#000" stroke-width="1.5"/>${line('M28 178V220', '#555', 2)}
  <rect x="36" y="16" width="24" height="24" rx="2" fill="${METAL}" stroke="${EDGE}" stroke-width="1.5"/><circle cx="48" cy="28" r="7" fill="#c8402f" stroke="#7d2317" stroke-width="1.5"/>
  <rect x="82" y="110" width="34" height="14" rx="7" fill="${METAL}" stroke="${EDGE}" stroke-width="1.5"/>
  <rect x="86" y="56" width="22" height="22" fill="${BLK}"/>${[0, 1, 2, 3].map((i) => line(`M${89 + i * 5} 52V55M${89 + i * 5} 79V82`, METAL, 2)).join('')}
  <rect x="88" y="182" width="24" height="15" fill="${BLK}"/>${line('M93 198V204M100 198V204M107 198V204', METAL, 3)}
  ${[[92, 154], [122, 154]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="11" fill="${METAL}" stroke="${EDGE}" stroke-width="1.5"/><path d="M${x - 10} ${y - 4}A11 11 0 0 1 ${x + 10} ${y - 4}Z" fill="${BLK}"/>`).join('')}
  ${Array.from({ length: 14 }, (_, i) => line(`M${162 + i * 9.4} 150V155M${162 + i * 9.4} 183V188`, METAL, 3)).join('')}<rect x="155" y="155" width="136" height="28" rx="2" fill="${BLK}"/><circle cx="163" cy="169" r="3" fill="#555"/>${txt(226, 173, 'ATMEGA328P', 11, '#d5dadd')}
  ${head(126, 16, 10)}${head(221, 16, 8)}${head(132, 210, 8)}${head(235, 210, 6)}
  ${led(128, 38, '#ffb02e', o.blink ? 2 : 0)}${txt(148, 45, 'L', 8)}${led(128, 58, '#ffb02e', o.tx)}${txt(149, 65, 'TX', 8)}${led(128, 72, '#ffb02e', o.tx)}${txt(149, 79, 'RX', 8)}${led(284, 66, '#3ddc6e', o.pw !== 0)}${txt(278, 73, 'ON', 8, '#fff', 'end')}
  ${[0, 1, 2].map((i) => [0, 1].map((j) => `<circle cx="${286 + j * 10}" cy="${104 + i * 10}" r="3" fill="${PINK}"/>`).join('')).join('')}
  ${txt(212, 106, 'UNO', 30)}${txt(191, 42, '13 … 8', 9)}${txt(258, 42, '7 … 0', 9)}${txt(170, 203, 'POWER', 8)}${txt(263, 203, 'ANALOG IN', 8)}`;
  const ring = p ? `<path fill-rule="evenodd" d="M0 0H320V242H0ZM${p[1]} ${p[2]}h${p[3]}v${p[4]}h${-p[3]}Z" fill="#f7f5ef" opacity=".55"/><rect x="${p[1]}" y="${p[2]}" width="${p[3]}" height="${p[4]}" rx="5" stroke="${OR}" stroke-width="4"/>` : '';
  return pic(320, 242, b + ring + (o.x || ''), p && !o.gizli ? `Arduino Uno kartı, ${p[0]} işaretli` : 'Arduino Uno kartı');
};

/* ===================== Pin başlıkları (büyük çizim) ===================== */
const PWM = [3, 5, 6, 9, 10, 11];
const cell = (x, y, s, on, w = 40) => `<rect x="${x}" y="${y}" width="${w}" height="34" rx="6" fill="${on ? OR : BLK}" stroke="${on ? '#8a4f17' : '#000'}" stroke-width="2"/><text x="${x + w / 2}" y="${y + 23}" font-size="16" font-weight="800" fill="#fff" text-anchor="middle">${s}</text>`;
const pins = (on = [], name = 'Uno pinleri') => {
  const has = (p) => on.includes(String(p));
  return pic(320, 252, `${t(10, 20, 'Dijital', 'start', 15)}${Array.from({ length: 14 }, (_, i) => cell(9 + (i % 7) * 43.6, 28 + Math.floor(i / 7) * 40, (PWM.includes(13 - i) ? '~' : '') + (13 - i), has(13 - i))).join('')}
  ${t(10, 130, 'Analog giriş', 'start', 15)}${[0, 1, 2, 3, 4, 5].map((i) => cell(9 + i * 51, 138, 'A' + i, has('A' + i), 46)).join('')}
  ${t(10, 200, 'Güç', 'start', 15)}${['RES', '3,3V', '5V', 'GND', 'Vin'].map((s, i) => cell(9 + i * 61.2, 208, s, has(s), 56)).join('')}`, name);
};
const R = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => String(a + i));
const A5 = R(0, 5).map((x) => 'A' + x), P6 = PWM.map(String);
const GROUP = {
  dig: ['Dijital', R(0, 13), 'Yalnız iki değer vardır: <b>HIGH</b> (5 V) ve <b>LOW</b> (0 V).', [['Yazma', 'digitalWrite'], ['Okuma', 'digitalRead']]],
  pwm: ['PWM (~)', P6, '<b>~</b> işaretli pinler LED’in parlaklığını, motorun hızını ayarlar.', [['Komut', 'analogWrite'], ['Değer', '0–255']]],
  ana: ['Analog', A5, '0 ile 5 V arasındaki gerilimi ölçer. Gerekirse <b>dijital pin</b> gibi de kullanılır.', [['Komut', 'analogRead'], ['Değer', '0–1023']]],
  ser: ['Seri', ['0', '1'], '<b>0 (RX)</b> veri alır, <b>1 (TX)</b> veri gönderir. Program yüklenirken kullanılır, bu pinleri <b>boş bırak</b>.', [['Komut', 'Serial.begin']]],
  kes: ['Kesme', ['2', '3'], 'Bu pinlerde değişiklik olunca program <b>işini bırakıp</b> hemen ilgilenir.', [['Komut', 'attachInterrupt']]],
  guc: ['Güç', ['3,3V', '5V', 'GND', 'Vin'], '<b>5V</b> ve <b>3,3V</b> devreyi besler. <b>GND</b> eksi uçtur. <b>Vin</b>’e dışarıdan 7–12 V verilir.', [['5V ile GND', 'Birbirine değmesin', 1]]],
};
// Pin seçme örnekleri: [iş, uygun pinler, neden, yanlış pinler]
const USE = [
  ['Bir LED’i yalnız yakıp söndürmek', R(2, 13), '2 ile 13 arasındaki her pin olur. 0 ve 1 boş bırakılır.', ['1', 'GND', 'Vin', 'RES']],
  ['Bir LED’in parlaklığını ayarlamak', P6, 'Parlaklık için <b>~</b> işaretli bir PWM pini gerekir.', ['2', '4', '7', '8', '12', 'A0']],
  ['LDR ile ışık miktarını ölçmek', A5, 'Gerilim azar azar değişir. Bunu <b>analog</b> giriş ölçer.', ['2', '7', '8', '9', '13']],
  ['Butona basıldığını anlamak', R(2, 12), 'Buton ya basılıdır ya değildir. Dijital pin yeter. 13’te LED olduğu için onu seçme.', ['1', '5V', 'GND', 'Vin']],
  ['Potansiyometrenin konumunu okumak', A5, 'Orta uçtaki gerilim 0–5 V arasında değişir. <b>Analog</b> giriş gerekir.', ['3', '4', '8', '10', '12']],
  ['Motor sürücüsüyle hız ayarlamak', P6, 'Hız için <b>PWM</b> pini gerekir. Motor pine doğrudan bağlanmaz.', ['2', '4', '7', '8', '12', 'A1']],
  ['Butonla kesme çalıştırmak', ['2', '3'], 'Uno’da dış kesme için <b>2</b> ve <b>3</b> numaralı pinler kullanılır.', ['4', '7', '8', '12', '13']],
  ['Sensör modülünü 5 V ile beslemek', ['5V', 'GND'], 'Modülün VCC ucu <b>5V</b>’a, GND ucu <b>GND</b>’ye bağlanır.', ['13', 'A0', 'Vin', 'RES']],
];

/* ===================== Nedir ===================== */
const box = (x, y, w, h, c, s, z = 15, f = '#fff') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="8" fill="${c}" stroke="${INK}" stroke-width="2"/><text x="${x + w / 2}" y="${y + h / 2 + 5}" font-size="${z}" font-weight="800" fill="${f}" text-anchor="middle">${s}</text>`;
const WHAT = {
  uc: ['Mikrodenetleyici', () => pic(320, 190, `${[0, 1, 2, 3, 4, 5].map((i) => line(`M${62 + i * 39} 14V30M${62 + i * 39} 160V176`, EDGE, 8)).join('')}<rect x="30" y="28" width="260" height="134" rx="10" fill="${BLK}"/><circle cx="46" cy="95" r="6" fill="#555"/>${box(62, 44, 100, 46, BL, 'İşlemci')}${box(174, 44, 100, 46, GR, 'Bellek')}${box(62, 102, 212, 46, OR, 'Giriş / çıkış')}`, 'Mikrodenetleyicinin içi'), [['Yapısı', 'Hepsi tek çipte'], ['İşi', 'Tek iş, sürekli'], ['Nerede', 'Çamaşır makinesi, kumanda']], 'Küçük ve ucuzdur, az enerji harcar. Arduino Uno’daki <b>ATmega328P</b> bir mikrodenetleyicidir.'],
  up: ['Mikroişlemci', () => pic(320, 190, `${line('M160 92H60M160 92H260M160 92V150', EDGE, 6)}${box(110, 64, 100, 56, BL, 'İşlemci')}${box(10, 66, 78, 52, GR, 'Bellek')}${box(232, 66, 78, 52, '#7a5aa6', 'Disk')}${box(90, 140, 140, 40, OR, 'Giriş / çıkış')}${t(160, 34, 'Her biri ayrı parça', 'middle', 16)}`, 'Mikroişlemcili sistem'), [['Yapısı', 'Yanına başka çipler gerekir'], ['İşi', 'Aynı anda çok iş'], ['Nerede', 'Bilgisayar']], 'Çok hızlıdır. Daha pahalıdır, daha çok enerji ve yer ister.'],
};

/* ===================== Bellek ===================== */
const MEM = {
  fla: ['Flash', '32 kB', 'Yüklediğin program', 1, 'Program burada durur. Kartın fişini çeksen de <b>silinmez</b>.'],
  ram: ['SRAM', '2 kB', 'Değişkenler', 0, 'Program çalışırken sayılar burada tutulur. Enerji kesilince <b>silinir</b>.'],
  eep: ['EEPROM', '1 kB', 'Saklamak istediklerin', 1, 'Şifre, ayar gibi bilgileri buraya programınla yazarsın. Enerji kesilse de <b>kalır</b>.'],
};
const memFig = (k, off) => pic(320, 128, Object.entries(MEM).map(([id, m], i) => {
  const on = !off || m[3], x = 8 + i * 104, f = on ? '#fff' : INK, w = (y, s, z, c = f) => `<text x="${x + 48}" y="${y}" font-size="${z}" font-weight="800" fill="${c}" text-anchor="middle">${s}</text>`;
  return `<rect x="${x}" y="12" width="96" height="104" rx="10" fill="${on ? (id === k ? OR : BL) : '#e4e2da'}" stroke="${INK}" stroke-width="${id === k ? 4 : 2}"/>${w(42, m[0], 18)}${w(70, m[1], 17)}${w(99, on ? 'Dolu' : 'Silindi', 16, on ? '#fff' : HOT)}`;
}).join(''), off ? 'Enerji kesildi, SRAM silindi' : 'Uno’nun üç belleği');

/* ===================== Alıştırma ===================== */
const nmP = (x) => (PWM.includes(+x) ? `~${x}` : x);
const ASKP = ['usb', 'jak', 'chip', 'dig', 'ana', 'rst', 'reg', 'krs', 'guc'];
const uNext = deckOf(() => [
  ...shuffle(ASKP).slice(0, 4).map((k) => () => ['İşaretli parça nedir?', PARTS[k][0], shuffle(ASKP.filter((x) => x !== k)).slice(0, 3).map((x) => PARTS[x][0]), PARTS[k][6], board(k, { gizli: 1 })]),
  ...shuffle(USE).slice(0, 4).map((u) => () => [`<b>${u[0]}</b> için hangi pin uygundur?`, nmP(pick(u[1].filter((x) => x !== 'GND'))), shuffle(u[3]).slice(0, 3).map(nmP), u[2]]),
  () => ['Enerji kesilince hangi bellek silinir?', 'SRAM', ['Flash', 'EEPROM', 'Hiçbiri'], 'Değişkenler SRAM’dedir. Program Flash’ta kalır.'],
  () => ['Yüklediğin program nerede saklanır?', 'Flash bellekte', ['SRAM’de', 'EEPROM’da', 'USB kablosunda'], 'Flash kalıcıdır, enerji kesilince silinmez.'],
  () => ['Bir pinden en çok kaç mA çekmek uygundur?', '20 mA', ['200 mA', '1 A', '5 A'], 'LED için yeter. Motor ve röle için sürücü gerekir.'],
  () => ['Reset butonuna basınca ne olur?', 'Program baştan başlar', ['Program silinir', 'Kart kapanır', 'EEPROM silinir'], 'Program Flash’ta kalır, yalnız baştan çalışır.', board('rst', { gizli: 1 })],
  () => ['Hangisinde mikrodenetleyici yeterlidir?', 'Çamaşır makinesi', ['Oyun bilgisayarı', 'Sunucu bilgisayar', 'Video kurgu bilgisayarı'], 'Tek işi sürekli yapan cihazlarda mikrodenetleyici kullanılır.'],
]);

export const UNO_TOPIC = {
  id: 'arduino-uno', title: 'Arduino Uno’yu Tanı', short: 'Mikrodenetleyici, kartın parçaları, pinler, bellek',
  html: tabs([['ned', 'Nedir'], ['krt', 'Kart'], ['pin', 'Pinler'], ['bel', 'Bellek'], ['soru', 'Alıştırma']], 'un'),
  mount: (el) => {
    choose($('#unned', el), [['k', Object.entries(WHAT).map(([k, v]) => [k, v[0]])]], ([k], c) => `${c(0)}${fig(WHAT[k][1]())}${rows(WHAT[k][2])}<p>${WHAT[k][3]}</p>`);
    $('#unned', el).insertAdjacentHTML('afterend', '<div class="note"><b>Arduino Uno</b>Üzerinde mikrodenetleyici, USB girişi ve pinler bulunan <b class="in">hazır bir karttır</b>.</div>');
    choose($('#unkrt', el), [['k', Object.entries(PARTS).map(([k, v]) => [k, v[0]])]], ([k], c) => `${fig(board(k))}${c(0)}${rows(PARTS[k][5])}<p>${PARTS[k][6]}</p>`);
    choose($('#unpin', el), [['k', Object.entries(GROUP).map(([k, v]) => [k, v[0]])]], ([k], c) => `${c(0)}${fig(pins(GROUP[k][1], `${GROUP[k][0]} pinleri`))}<p>${GROUP[k][2]}</p>${rows(GROUP[k][3])}`);
    $('#unpin', el).insertAdjacentHTML('afterend', '<div class="warn"><b>Pin zayıftır</b>Bir pinden en çok <b class="in">20 mA</b> çek. LED’e seri direnç tak. Motoru ve röleyi pine doğrudan bağlama.</div><h3>Hangi pine bağlarım?</h3><div id="unorn"></div>');
    example($('#unorn', el), { j: USE[1] }, () => ({ j: pick(USE) }), (r, o) => `<p>İstenen iş: <b>${r.j[0]}</b>. Hangi pinler uygun?</p>${o ? `${fig(pins(r.j[1], 'Uygun pinler'))}<p>${r.j[2]}</p>` : ''}`);
    const mem = (k, off, f) => {
      const b = $('#unbel', el);
      b.innerHTML = `${fig(memFig(k, off))}<div class="chips">${Object.entries(MEM).map(([id, m]) => `<button class="chip ${id === k ? 'on' : ''}" aria-pressed="${id === k}" data-k="${id}">${m[0]}</button>`).join('')}</div>${rows([['Uno’da', MEM[k][1]], ['Ne durur', MEM[k][2]], ['Enerji gidince', MEM[k][3] ? 'Kalır' : 'Silinir', !MEM[k][3]]])}<p>${MEM[k][4]}</p><button class="btn block" data-off>${off ? 'Enerjiyi ver' : 'Enerjiyi kes'}</button>`;
      $$('[data-k]', b).forEach((x) => x.addEventListener('click', () => mem(x.dataset.k, off, `[data-k=${x.dataset.k}]`)));
      $('[data-off]', b).addEventListener('click', () => mem(k, !off, '[data-off]'));
      if (f) $(f, b).focus({ preventScroll: true });
    };
    mem('fla', false);
    $('#unbel', el).insertAdjacentHTML('afterend', '<details class="st"><summary><span style="flex:1">Ek bilgi: Arduino Mega</span><span class="chev">›</span></summary><p>Büyük projelerde <b>Mega</b> kullanılır. 54 dijital, 16 analog pini vardır. Flash 256 kB, SRAM 8 kB, EEPROM 4 kB’tır.</p></details>');
    mountMcq($('#unsoru', el), uNext); mountTabs(el);
  },
};
export { board, pins, memFig, fig, WHAT };
