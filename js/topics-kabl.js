// 11. sınıf 3.6 Haberleşme: kablosuz modül (nRF24), ivme sensörü (MPU6050), çizgi izleyen robot
import { $, num } from './util.js';
import { mountTabs, mountMcq } from './topics-b6.js';
import { rows } from './topics-diode.js';
import { pic, t, line, INK } from './topics-solder.js';
import { deckOf, tabs, choose, pick } from './topics-vam.js';
import { example } from './topics-guc.js';
import { codeN } from './topics-yukle.js';
import { mountRun, fig, BLK, tw, codeBox } from './topics-sim.js';
import { conn } from './topics-algi.js';
import { bot, git, guc, har, robFig, harFig, drvFig, PIN, SUR, MOD } from './topics-wifi.js';

const OR = '#e07b1f', BL = '#1f62a8', RED = '#c0392b', GR = '#1c8a4c', GY = '#8b949a';
const wr = (c, a) => [...new Set(a.map(String))].filter((x) => x !== String(c)).slice(0, 3);
const more = (b, h) => `<details class="st"><summary><span style="flex:1">Ek bilgi: ${b}</span><span class="chev">›</span></summary>${h}</details>`;
const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const r1 = (x) => Math.round(x * 10) / 10, eks = (v) => (v < 0 ? `−${-v}` : `${v}`), bas = (s) => s[0].toUpperCase() + s.slice(1);
const kis = (v) => Math.min(Math.max(v, -255), 255);
const pin = (xs) => xs.map((x) => `<rect x="${x - 4}" y="90" width="8" height="20" fill="#c9ced1" stroke="${INK}" stroke-width="1.5"/>`).join('');

/* ===================== Kablosuz modül: çizimler ===================== */
const NR = {
  bes: ['Besleme', [['GND', 'GND', BLK], ['VCC', '3.3V', RED]], 'Modül <b>3,3 V</b> ile çalışır. 5 V verilirse <b class="in">bozulur</b>.'],
  kon: ['Kontrol', [['CE', 'Pin 6', GR], ['CSN', 'Pin 10', OR]], 'CE gönderme ve dinlemeyi, CSN modülün seçilmesini yönetir. <b>IRQ</b> ucu boş kalır.'],
  spi: ['SPI', [['SCK', 'Pin 13', BL], ['MOSI', 'Pin 11', OR], ['MISO', 'Pin 12', GR]], 'Bu üç uç Uno’da da Nano’da da aynıdır, <b>değiştirilemez</b>.'],
  ada: ['Adaptörle', [['VCC', '5 V', RED], ['GND', 'GND', BLK]], 'Adaptör kartı 5 V’u <b>3,3 V’a düşürür</b>. Uçların adları kartın üstünde yazar. Öbür uçlar aynı pinlere gider.'],
};
const NX = { 1: [160], 2: [136, 184], 3: [112, 160, 208], 4: [100, 140, 180, 220] };
export const nrfPin = (k) => { const L = NR[k][1], X = NX[L.length]; return conn(`${pin(X)}<rect x="66" y="4" width="188" height="90" rx="6" fill="${k === 'ada' ? '#1c6b45' : '#23282b'}" stroke="#000" stroke-width="2"/>${line('M206 18H242V28H212V38H242V48H212V58H242V68H224', '#d9b24a', 4)}<rect x="84" y="20" width="34" height="34" rx="3" fill="#0d1012" stroke="#5d666b"/><rect x="128" y="24" width="38" height="16" rx="8" fill="#c9ced1" stroke="${INK}"/>${tw(140, 78, k === 'ada' ? 'Adaptör' : 'nRF24L01', 16, '#fff')}`, L.map(([a, b, c], i) => [X[i], a, b, c]), `nRF24L01 ${NR[k][0]}: ${L.map(([a, b]) => `${a} ${b}`).join(', ')}`); };
// y yukarı artı, x sağa artı (−1 ile 1)
const kol = (cx, cy, x, y, r = 46) => `<rect x="${cx - r - 8}" y="${cy - r - 8}" width="${2 * r + 16}" height="${2 * r + 16}" rx="10" fill="#1d5fa8" stroke="#0f3560" stroke-width="2"/><circle cx="${cx}" cy="${cy}" r="${r}" fill="#23282b"/>${line(`M${cx} ${cy}L${r1(cx + x * r * 0.55)} ${r1(cy - y * r * 0.55)}`, '#5d666b', 10)}<circle cx="${r1(cx + x * r * 0.55)}" cy="${r1(cy - y * r * 0.55)}" r="${r1(r * 0.46)}" fill="#3b444a" stroke="#8b949a" stroke-width="3"/>`;
export const joyPin = () => { const X = NX[4]; return conn(`${pin(X)}<rect x="76" y="2" width="168" height="92" rx="6" fill="#1d5fa8" stroke="#0f3560" stroke-width="2"/><circle cx="160" cy="42" r="36" fill="#23282b"/><circle cx="160" cy="42" r="21" fill="#3b444a" stroke="#8b949a" stroke-width="3"/>`, [[X[0], 'GND', 'GND', BLK], [X[1], '+5V', '5 V', RED], [X[2], 'VRy', 'A0', OR], [X[3], 'VRx', 'A1', BL]], 'Joystick: GND GND, artı 5 V, VRy A0, VRx A1. SW boş'); };
const dal = (x, y, c = BL) => [0, 1, 2].map((i) => line(`M${x + i * 9} ${y - 9 - i * 6}Q${x + 7 + i * 11} ${y} ${x + i * 9} ${y + 9 + i * 6}`, c, 3.5)).join('');
const kutu = (x, y, w, h, s, c, z = 16) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="8" fill="${c}" stroke="${INK}" stroke-width="2"/>${tw(x + w / 2, y + h / 2 + 6, s, z, '#fff')}`;
const TUR = {
  nrf: ['nRF24', 'İki <b>Arduino</b> birbiriyle konuşur. Telefon gerekmez. İki tarafa da birer modül takılır.'],
  bt: ['Bluetooth', '<b>Telefon</b> ile Arduino konuşur. Bağlanmak için eşleştirme gerekir. Yakında çalışır.'],
  wf: ['Wi-Fi', '<b>Telefon</b> ya da bilgisayar karta tarayıcıdan ulaşır. İnternete de çıkabilir.'],
};
export const turFig = (k) => { const [a, b, c] = { nrf: ['Verici', 'nRF24', 'Alıcı'], bt: ['Telefon', 'HC-05', 'Arduino'], wf: ['Telefon', 'Wi-Fi', 'NodeMCU'] }[k]; return pic(320, 124, `${kutu(6, 30, 98, 56, a, k === 'nrf' ? '#0b7f86' : BLK)}${dal(122, 58)}${dal(166, 58)}${kutu(216, 30, 98, 56, c, '#0b7f86')}${t(160, 112, b, 'middle', 17)}`, `${a} ile ${c} arasında ${b} bağlantısı`); };
// Verici: joystick (y, x: −1…1), v: gönderilen iki sayı, ok: alıcı aldı mı
export const verFig = (y, x, v, ok) => pic(320, 176, `${kol(70, 72, x, y)}${dal(146, 72, ok === 0 ? GY : BL)}${ok === 0 ? line('M146 50L176 94M176 50L146 94', RED, 5) : ''}${[['veri[0]', v?.[0]], ['veri[1]', v?.[1]]].map(([s, q], i) => `<rect x="196" y="${14 + i * 62}" width="116" height="54" rx="8" fill="#fff" stroke="${INK}" stroke-width="2"/>${t(254, 33 + i * 62, s, 'middle', 14)}${t(254, 59 + i * 62, q == null ? '–' : eks(q), 'middle', 22)}`).join('')}${t(70, 156, 'Joystick', 'middle', 15)}${t(254, 156, ok == null ? 'Giden veri' : ok ? 'Alıcı aldı' : 'Alan yok', 'middle', 16)}`, `Joystick ${Math.round(y * 100)}, ${Math.round(x * 100)}. Gönderilen: ${v ? v.map(eks).join(', ') : 'yok'}${ok === 0 ? '. Alıcı almadı' : ''}`);

/* ===================== Programlar ===================== */
const RF = '#include <SPI.h>\n#include <RF24.h>\n', RN = 'RF24 radio(6, 10);\n', VSET = `  radio.begin();
  radio.openWritingPipe(1234);
  radio.stopListening();
  Serial.begin(9600);
`, VGIT = `  bool gitti = radio.write(veri, sizeof(veri));
  Serial.println(gitti);
  delay(50);
`;
export const S_VER = `${RF}
${RN}int veri[2];

void setup() {
${VSET}}

void loop() {
  veri[0] = map(analogRead(A0), 0, 1023, -255, 255);
  veri[1] = map(analogRead(A1), 0, 1023, -255, 255);
${VGIT}}`;
export const S_ALI = `${RF}
${RN}${PIN}int veri[2];
unsigned long son = 0;

${SUR}
void setup() {
${MOD}  radio.begin();
  radio.openReadingPipe(1, 1234);
  radio.startListening();
}

void loop() {
  if (radio.available()) {
    radio.read(veri, sizeof(veri));
    son = millis();
    int ileri = veri[0], don = veri[1];
    if (abs(ileri) < 50) ileri = 0;
    if (abs(don) < 50) don = 0;
    int sol = constrain(ileri + don, -255, 255);
    int sag = constrain(ileri - don, -255, 255);
    sur(sol, sag);
  }
  if (millis() - son > 500) sur(0, 0);
}`;
const MPU = '#include <Wire.h>\n#include <MPU6050.h>\n';
export const S_IVM = `${MPU}
MPU6050 sensor;
int x, y, z;

void setup() {
  Wire.begin();
  sensor.initialize();
  Serial.begin(9600);
}

void loop() {
  sensor.getAcceleration(&x, &y, &z);
  Serial.print(x);
  Serial.print("  ");
  Serial.print(y);
  Serial.print("  ");
  Serial.println(z);
  delay(300);
}`;
export const S_ACI = `${MPU}
MPU6050 sensor;
int x, y, z;

void setup() {
  Wire.begin();
  sensor.initialize();
  Serial.begin(9600);
}

void loop() {
  sensor.getAcceleration(&x, &y, &z);
  float aci = atan2(x, z) * 57.3;
  Serial.print("Aci: ");
  Serial.println(aci);
  delay(300);
}`;
export const S_ELD = `${RF}${MPU}
${RN}MPU6050 sensor;
int x, y, z;
int veri[2];

void setup() {
  Wire.begin();
  sensor.initialize();
${VSET}}

void loop() {
  sensor.getAcceleration(&x, &y, &z);
  veri[0] = map(x, -16384, 16384, 255, -255);
  veri[1] = map(y, -16384, 16384, -255, 255);
${VGIT}}`;
const QT = '#include <QTRSensors.h>\n\nQTRSensors qtr;\nconst byte GOZ[] = {A0, A1, A2, A3, A4, A5, A6, A7};\nunsigned int s[8];\n', QSET = '  qtr.setTypeAnalog();\n  qtr.setSensorPins(GOZ, 8);\n';
export const S_QTR = `${QT}
void setup() {
${QSET}  Serial.begin(9600);
}

void loop() {
  qtr.read(s);
  for (int i = 0; i < 8; i++) {
    Serial.print(s[i]);
    Serial.print(" ");
  }
  Serial.println();
  delay(300);
}`;
const AYAR = { iyi: ['Uygun', 0.04, 0.2], zik: ['KP büyük', 0.3, 0], az: ['KP küçük', 0.01, 0] };
const cizS = (kp, kd) => `${QT}${PIN}const int HIZ = 120;
const float KP = ${kp}, KD = ${kd};
int son = 0;

${SUR}
void setup() {
${MOD}${QSET}  pinMode(13, OUTPUT);
  digitalWrite(13, HIGH);
  for (int i = 0; i < 60; i++) {
    qtr.calibrate();
    delay(30);
  }
  digitalWrite(13, LOW);
  delay(2000);
}

void loop() {
  int konum = qtr.readLineWhite(s);
  int hata = konum - 3500;
  int fark = hata * KP + (hata - son) * KD;
  son = hata;
  fark = constrain(fark, -HIZ, HIZ);
  if (fark > 0) sur(HIZ, HIZ - fark);
  else sur(HIZ + fark, HIZ);
}`;
export const S_CIZ = cizS('0.04', '0.2');

/* ===================== 1. Kablosuz modül ===================== */
const JOY = [[0, 512], [1023, 512], [512, 0], [512, 1023], [1023, 1023], [768, 512], [512, 512]], jm = (n) => Math.trunc((n * 510) / 1023) - 255;
const kar = (y, x) => { const a = Math.abs(y) < 50 ? 0 : y, b = Math.abs(x) < 50 ? 0 : x; return [kis(a + b), kis(a - b)]; };
const NA = [['Seri ekranda hep <b>0</b> yazıyor.', 'Alıcı veriyi almıyor. Alıcının açık olduğuna, iki programdaki <b>1234</b>’ün aynı olduğuna ve kablolara bak.'], ['Robot joystick’i bırakınca yavaşça <b>kayıyor</b>.', 'Joystick tam ortada 512 vermez. Programdaki 50 sınırını 70 yap.'], ['Joystick ileri itilince robot <b>geri</b> gidiyor.', 'veri[0] satırındaki −255 ile 255’in yerini değiştir.'], ['Yakında çalışıyor, uzakta <b>kesiliyor</b>.', 'Besleme zayıf olabilir. Modülün VCC ile GND ucu arasına <b>10 µF</b> kondansatör bağla.'], ['Başka grubun kumandası <b>senin robotunu</b> sürüyor.', 'Adresler aynı. İki programda da 1234 yerine grubunun sayısını yaz.']];
const mkN = () => { const k = pick(['j', 'j', 's', 's', 'e', 'a', 'a']); return k === 'j' ? { k, n: pick([0, 256, 512, 768, 1023]) } : k === 's' ? { k, i: pick([0, 1, 2, 3, 4, 5, 6]) } : k === 'e' ? { k, v: pick([20, 49, 50, 120, -30, -200]) } : { k, i: pick([0, 1, 2, 3, 4]) }; };
const nNext = deckOf(() => [
  () => ['nRF24L01 modülü kaç voltla beslenir?', '3,3 V', ['5 V', '9 V', '12 V'], 'Adaptör kartına takılırsa adaptöre 5 V verilir.', nrfPin('bes')],
  () => ['nRF24L01 Arduino ile hangi yolla haberleşir?', 'SPI', ['I²C', 'UART', 'PWM'], 'SCK, MOSI ve MISO uçları kullanılır.', nrfPin('spi')],
  () => ['Modüller hangi frekansta yayın yapar?', '2,4 GHz', ['50 Hz', '433 MHz', '16 MHz'], 'Wi-Fi ve Bluetooth da bu frekansı kullanır.'],
  () => ['Verici ile alıcının anlaşması için ne aynı olmalıdır?', 'Adres', ['Kartın rengi', 'Pil gerilimi', 'USB portu'], 'Programda ikisine de 1234 yazılır.'],
  () => { const [y, x] = pick([[255, 0], [-255, 0], [0, 255], [0, -255]]), [a, b] = kar(y, x), s = bas(har(a, b)); return [`Alıcıya <b>${eks(y)}, ${eks(x)}</b> geldi. Robot ne yapar?`, s, wr(s, ['Düz ileri gider', 'Düz geri gider', 'Olduğu yerde sağa döner', 'Olduğu yerde sola döner']), 'İlk sayı ileri geri, ikinci sayı dönüş içindir.', harFig(a, b)]; },
  () => ['Joystick ortadayken <code>analogRead</code> yaklaşık kaç verir?', '512', ['0', '1023', '255'], 'İki uç 0 ve 1023’tür.', verFig(0, 0, [0, 0])],
  () => ['Programda 50’den küçük değerler neden 0 yapılır?', 'Joystick ortada tam 512 vermez', ['Motor 50’de yanar', 'Modül küçük sayı gönderemez', 'Pil daha çabuk dolar'], 'Yapılmazsa robot kendi kendine kayar.'],
  () => ['<code>radio.write</code> 0 verdi. Bu ne demektir?', 'Alıcı veriyi almadı', ['Joystick ortada', 'Veri 0 gönderildi', 'Motor durdu'], 'Alıcı aldığında 1 verir.', verFig(1, 0, [255, 0], 0)],
  () => ['Vericinin pili bitti. Bu programda robot ne yapar?', 'Yarım saniye sonra durur', ['Son hızla devam eder', 'Geri döner', 'Olduğu yerde döner'], 'Son verinin üstünden 500 ms geçince sur(0, 0) çalışır.'],
]);
export const KABL_TOPIC = {
  id: 'kablosuz', title: 'Kablosuz Modül', short: 'nRF24L01, joystickle robot sürme',
  html: tabs([['ned', 'Nedir?'], ['bag', 'Bağla'], ['cal', 'Çalıştır'], ['orn', 'Örnek'], ['soru', 'Alıştırma']], 'nr'),
  mount: (el) => {
    choose($('#nrned', el), [['k', Object.entries(TUR).map(([k, v]) => [k, v[0]])]], ([k], g) => `<p><b>nRF24L01</b>, iki Arduino’nun kablosuz haberleşmesini sağlayan modüldür.</p>${g(0)}${fig(turFig(k))}<p>${TUR[k][1]}</p>`);
    $('#nrned', el).insertAdjacentHTML('afterend', `${rows([['Frekans', '2,4 GHz'], ['Besleme', '3,3 V', 1], ['Bağlantı', 'SPI'], ['Açık alanda', 'Yaklaşık 100 m'], ['Dış antenli model', 'Yaklaşık 1000 m']])}<p>Her modül hem <b>verici</b> hem <b>alıcı</b> olabilir. Hangisi olacağını program belirler.</p>`);
    choose($('#nrbag', el), [['k', [...Object.entries(NR).map(([k, v]) => [k, v[0]]), ['joy', 'Joystick']]]], ([k], g) => `${g(0)}${fig(k === 'joy' ? joyPin() : nrfPin(k))}<p>${k === 'joy' ? 'Joystick yalnız <b>vericiye</b> bağlanır. İçinde iki potansiyometre vardır. SW ucu boş kalır.' : NR[k][2]}</p>`);
    $('#nrbag', el).insertAdjacentHTML('afterend', `<div class="note"><b>İki tarafta da aynı</b><span>Modül, vericide de robotta da aynı pinlere bağlanır.</span></div><div class="note"><b>Robotta yer aç</b><span>11, 12 ve 13 numaralı pinler modülündür. HC-05 ile HC-SR04’ü sök.</span></div>${rows([['Verici', 'Nano, nRF24, joystick, pil'], ['Alıcı', 'Robot araç ve nRF24']])}${more('Bağlantı sık kopuyor', '<p>Modül veri gönderirken bir anda çok akım çeker. VCC ile GND ucu arasına <b>10 µF</b> kondansatör bağla. Kondansatörün eksi ucu GND’ye gelir.</p>')}`);
    $('#nrcal', el).insertAdjacentHTML('beforebegin', '<p><b>Çalıştır</b>’a bas, joystick’i kaydırıcılarla oynat.</p>');
    const yuz = (x) => (x > 540 ? 'ileri' : x < 484 ? 'geri' : 'ortada'), yan = (x) => (x > 540 ? 'sağda' : x < 484 ? 'solda' : 'ortada'), J = (y, x) => [[y, 'İleri geri', 0, 1023, 512, yuz], [x, 'Sağ sol', 0, 1023, 512, yan]];
    mountRun($('#nrcal', el), { groups: [['k', [['v', 'Verici'], ['a', 'Alıcı']]]], src: ([k]) => (k === 'v' ? S_VER : S_ALI), mon: ([k]) => k === 'v', keys: ([k]) => [['BAG', k === 'v' ? 'Alıcıyı kapat' : 'Vericiyi kapat', k === 'v' ? 'Alıcıyı aç' : 'Vericiyi aç', 1]], dials: ([k]) => (k === 'v' ? J(14, 15) : J('Y', 'X').map((d) => [...d, jm])), view: (c, [k]) => (k === 'v' ? verFig((c.in(14) - 512) / 512, (c.in(15) - 512) / 512, c.gon, c.gon ? c.in('BAG') : null) : robFig(c)) });
    $('#nrcal', el).insertAdjacentHTML('afterend', `${rows([['veri[0]', 'İleri geri'], ['veri[1]', 'Sağ sol'], ['Seri ekranda 1', 'Alıcı veriyi aldı'], ['Seri ekranda 0', 'Alan yok']])}<div class="note"><b>Her gruba ayrı adres</b><span>İki programda da <b>1234</b> yerine grubunuzun sayısını yazın. Yoksa kumandalar karışır.</span></div>${more('Joystick’in düğmesiyle korna', `<p>SW ucunu vericide <b>2</b> numaralı pine, buzzer’ı robotta <b>2</b> numaralı pine bağla. İki programda da diziyi <b>veri[3]</b> yap.</p>${codeBox('// vericide setup içine\npinMode(2, INPUT_PULLUP);\n// vericide radio.write satırından önce\nveri[2] = !digitalRead(2);\n\n// robotta setup içine\npinMode(2, OUTPUT);\n// robotta radio.read satırından sonra\ndigitalWrite(2, veri[2]);')}`)}`);
    example($('#nrorn', el), { k: 'j', n: 1023 }, mkN, (r, o) => {
      if (r.k === 'j') { const v = jm(r.n); return `<p>Joystick’ten <b>${r.n}</b> okundu. Kaç gönderilir?</p>${codeN('veri[0] = map(analogRead(A0), 0, 1023, -255, 255);')}${o ? `${fig(verFig((r.n - 512) / 512, 0, [v, 0]))}${rows([['Okunan', r.n], ['Gönderilen', eks(v), 1], ['Anlamı', Math.abs(v) < 50 ? 'Dur' : v > 0 ? 'İleri' : 'Geri']])}` : ''}`; }
      if (r.k === 's') { const [y, x] = JOY[r.i].map(jm), [a, b] = kar(y, x), s = har(a, b); return `<p>Robota <b>${eks(y)}, ${eks(x)}</b> geldi. Robot ne yapar?</p>${codeN('int sol = constrain(ileri + don, -255, 255);\nint sag = constrain(ileri - don, -255, 255);')}${o ? `${fig(harFig(a, b))}${rows([['Sol', `${eks(y)} + ${x < 0 ? `(${eks(x)})` : x} → ${eks(a)}`], ['Sağ', `${eks(y)} − ${x < 0 ? `(${eks(x)})` : x} → ${eks(b)}`], ['Robot', bas(s), 1]])}` : ''}`; }
      if (r.k === 'e') { const d = Math.abs(r.v) < 50; return `<p>Robota ileri değeri olarak <b>${eks(r.v)}</b>, dönüş olarak <b>0</b> geldi. Robot ne yapar?</p>${codeN('if (abs(ileri) < 50) ileri = 0;')}${o ? rows([['abs(ileri)', Math.abs(r.v)], [`${Math.abs(r.v)} < 50`, d ? 'doğru' : 'yanlış'], ['Robot', d ? 'Durur' : r.v > 0 ? 'İleri gider' : 'Geri gider', 1]]) : ''}`; }
      return `<p>${NA[r.i][0]} Ne yaparsın?</p>${o ? `<div class="note"><span>${NA[r.i][1]}</span></div>` : ''}`;
    });
    mountMcq($('#nrsoru', el), nNext); mountTabs(el);
  },
};

/* ===================== 2. İvme sensörü ===================== */
const G = 16384, ivm = (a) => Math.min(Math.round(G * Math.sin((a * Math.PI) / 180)), 32767);
export const mpuPin = () => { const X = NX[4]; return conn(`${pin(X)}<rect x="76" y="4" width="168" height="90" rx="6" fill="#1d5fa8" stroke="#0f3560" stroke-width="2"/><rect x="142" y="22" width="36" height="36" rx="3" fill="#0d1012" stroke="#5d666b"/><circle cx="92" cy="20" r="7" fill="#fff" stroke="#0f3560"/><circle cx="228" cy="20" r="7" fill="#fff" stroke="#0f3560"/>${tw(160, 80, 'MPU6050', 16, '#fff')}`, [[X[0], 'VCC', '5 V', RED], [X[1], 'GND', 'GND', BLK], [X[2], 'SCL', 'A5', BL], [X[3], 'SDA', 'A4', OR]], 'MPU6050 modülü: VCC 5 V, GND GND, SCL A5, SDA A4'); };
// Yandan görünüş: ok ucu a derece yukarıda (eksi: aşağıda)
const yanG = (cx, ad, a, c, w = 58) => `<g transform="translate(${cx} 74) rotate(${-a})"><rect x="${-w}" y="-9" width="${w * 2 - 22}" height="18" rx="3" fill="#1d5fa8" stroke="#0f3560" stroke-width="2"/><rect x="-28" y="-19" width="28" height="11" fill="#0d1012"/>${line(`M${w - 30} 0H${w}M${w - 11} -9L${w} 0L${w - 11} 9`, c, 5)}</g>${line(`M${cx - 66} 74H${cx + 66}`, GY, 1.5)}${t(cx, 160, `${ad} oku ${a ? `${Math.abs(a)}° ${a > 0 ? 'yukarı' : 'aşağı'}` : 'yatay'}`, 'middle', 14)}${t(cx, 184, `${ad.toLowerCase()} = ${eks(ivm(a))}`, 'middle', 18)}`;
// gizli: okunan sayılar yazılmaz
export const egFig = (x, y, gizli) => (gizli ? (s) => s.replace(/<text[^>]*>[xy] = [^<]*<\/text>/g, '').replace(/, [xy] −?\d+/g, '') : (s) => s)(pic(320, 194, y == null ? yanG(160, 'X', x, OR, 66) : `${yanG(80, 'X', x, OR)}${yanG(240, 'Y', y, GR)}`, `X oku ${eks(x)} derece, x ${eks(ivm(x))}${y == null ? '' : `. Y oku ${eks(y)} derece, y ${eks(ivm(y))}`}`));
const EL = { duz: ['Düz', 0, 0], ile: ['Öne eğ', -45, 0], ger: ['Geriye eğ', 45, 0], sag: ['Sağa eğ', 0, 45], sol: ['Sola eğ', 0, -45] };
const eldV = (x, y) => [255 - Math.trunc(((ivm(x) + G) * 510) / (2 * G)), Math.trunc(((ivm(y) + G) * 510) / (2 * G)) - 255];
export const eldFig = (x, y, v, ok) => pic(320, 176, `<g transform="translate(6 8) scale(.52)">${yanG(160, 'X', x, OR, 110).replace(/<text[\s\S]*?<\/text>/g, '')}</g><g transform="translate(6 76) scale(.52)">${yanG(160, 'Y', y, GR, 110).replace(/<text[\s\S]*?<\/text>/g, '')}</g>${t(12, 20, 'X', 'start', 16)}${t(12, 92, 'Y', 'start', 16)}${dal(164, 72, ok === 0 ? GY : BL)}${[['veri[0]', v?.[0]], ['veri[1]', v?.[1]]].map(([s, q], i) => `<rect x="204" y="${14 + i * 62}" width="108" height="54" rx="8" fill="#fff" stroke="${INK}" stroke-width="2"/>${t(258, 33 + i * 62, s, 'middle', 14)}${t(258, 59 + i * 62, q == null ? '–' : eks(q), 'middle', 22)}`).join('')}${t(258, 158, ok == null ? 'Giden veri' : ok ? 'Alıcı aldı' : 'Alan yok', 'middle', 16)}`, `X oku ${eks(x)} derece, Y oku ${eks(y)} derece. Gönderilen: ${v ? v.map(eks).join(', ') : 'yok'}`);
const IA = [['Üç değer de hep <b>0</b> yazıyor.', 'Modül cevap vermiyor. SDA’nın A4’te, SCL’nin A5’te olduğuna ve beslemeye bak.'], ['Sensör dururken sayılar <b>biraz oynuyor</b>.', 'Normaldir, sensör çok hassastır. Bu yüzden 50’den küçük değerler sayılmaz.'], ['El düzken robot <b>yavaşça gidiyor</b>.', 'Sensör eldivene eğik takılmış. Düz takamazsan 50 sınırını büyüt.'], ['Sağa eğince robot <b>sola</b> dönüyor.', 'Sensör ters takılmış. X oku parmaklara baksın ya da veri[1] satırındaki −255 ile 255’in yerini değiştir.']];
const mkI = () => { const k = pick(['g', 'g', 'e', 'e', 'a', 'b']); return k === 'g' ? { k, v: pick([16384, 8192, 0, -8192, -16384, 4096, 32767]) } : k === 'e' ? { k, i: pick(['duz', 'ile', 'ger', 'sag', 'sol']) } : k === 'a' ? { k, i: pick([0, 1, 2, 3]) } : { k, v: pick([30, 90, -30, -90]) }; };
const iNext = deckOf(() => [
  () => ['Sensör masada düz duruyor. z yaklaşık kaçtır?', '16384', ['0', '1023', '255'], 'Z oku yukarı bakar. 1 g’nin karşılığı 16384’tür.'],
  () => ['Sensör masada düz duruyor. x yaklaşık kaçtır?', '0', ['16384', '−16384', '512'], 'X oku yatayken yerçekimi x’e etki etmez.', egFig(0)],
  () => ['MPU6050’nin içinde ivmeölçerden başka ne vardır?', 'Jiroskop', ['Mikrofon', 'Barometre', 'Wi-Fi'], 'Jiroskop dönme hızını ölçer.'],
  () => ['MPU6050 Arduino’ya hangi yolla bağlanır?', 'I²C', ['SPI', 'UART', 'Kızılötesi'], 'SDA ve SCL uçları kullanılır.', mpuPin()],
  () => ['SDA ucu Uno’nun hangi pinine bağlanır?', 'A4', ['A5', 'A0', '11'], 'SCL de A5’e bağlanır.', mpuPin()],
  () => { const v = pick([90, -90]); return ['X oku böyle duruyor. x yaklaşık kaçtır?', eks(ivm(v)), wr(eks(ivm(v)), ['16384', '−16384', '0', '8192']), 'Ok tam yukarı bakınca 16384, tam aşağı bakınca −16384 olur.', egFig(v, undefined, 1)]; },
  () => ['Eldivenli kumandada robotun programı ne olur?', 'Aynı kalır', ['Baştan yazılır', 'Silinir', 'Joystick kütüphanesi eklenir'], 'Yalnız verici değişir. Robota yine aynı iki sayı gelir.'],
  () => ['<code>getAcceleration</code> neyi okur?', 'x, y ve z ivmesini', ['Sıcaklık ve nemi', 'Uzaklığı', 'Dönme hızını'], 'Üç değer, adları verilen üç değişkene yazılır.'],
]);
export const IVME_TOPIC = {
  id: 'ivme', title: 'İvme Sensörü', short: 'MPU6050 ile eğimi ölçme, elle robot sürme',
  html: tabs([['ned', 'Nedir?'], ['bag', 'Bağla'], ['cal', 'Çalıştır'], ['orn', 'Örnek'], ['soru', 'Alıştırma']], 'iv'),
  mount: (el) => {
    const K = { a: ['Yatay', 0, 'Ok yatayken değer <b>0</b> olur.'], b: ['30° yukarı', 30, 'Değer <b>yarım g</b> olur.'], c: ['Tam yukarı', 90, 'Değer <b>1 g</b> olur.'], d: ['30° aşağı', -30, 'Ok aşağı eğilince değer <b>eksi</b> olur.'] };
    choose($('#ivned', el), [['k', Object.entries(K).map(([k, v]) => [k, v[0]])]], ([k], g) => `<p><b>MPU6050</b>, hareketi ve eğimi ölçen sensördür. Kartında <b>X</b> ve <b>Y</b> okları çizilidir.</p>${g(0)}${fig(egFig(K[k][1]))}<p>${K[k][2]}</p>`);
    $('#ivned', el).insertAdjacentHTML('afterend', `<h3>İçinde iki sensör var</h3>${rows([['İvmeölçer', 'Hızlanmayı ve yerçekimini ölçer'], ['Jiroskop', 'Dönme hızını ölçer']])}<p>Sensör dururken yalnız <b>yerçekimini</b> görür. Eğim bu yüzden ölçülebilir. Yerçekiminin karşılığı <b>1 g = 16384</b>’tür.</p>`);
    $('#ivbag', el).innerHTML = `${fig(mpuPin())}<p>Öbür uçlar boş kalır.</p>${rows([['Bağlantı', 'I²C'], ['Adres', '0x68', 1], ['AD0 ucu 5 V’a bağlanırsa', '0x69']])}<h3>Eldivene takma</h3><p>Sensörü elin üstüne düz koy. <b>X oku parmaklara</b> baksın.</p><div class="note"><b>Kütüphane</b><span>Kütüphane Yöneticisi’nde <b>MPU6050</b> ara, <b>Electronic Cats</b> yazanı kur.</span></div>`;
    $('#ivcal', el).insertAdjacentHTML('beforebegin', '<p><b>Çalıştır</b>’a bas, sensörü kaydırıcılarla eğ.</p>');
    const d = (x) => (x ? `${Math.abs(x)}° ${x > 0 ? 'yukarı' : 'aşağı'}` : 'yatay'), C = { x: S_IVM, a: S_ACI, e: S_ELD };
    mountRun($('#ivcal', el), { groups: [['k', [['x', 'x, y, z'], ['a', 'Açı'], ['e', 'Eldiven']]]], src: ([k]) => C[k], mon: ([k]) => k !== 'e', dials: ([k]) => [['GX', 'X oku', -90, 90, 0, d], ...(k === 'a' ? [] : [['GY', 'Y oku', -90, 90, 0, d]])], keys: ([k]) => (k === 'e' ? [['BAG', 'Alıcıyı kapat', 'Alıcıyı aç', 1]] : []), view: (c, [k]) => (k === 'e' ? eldFig(c.in('GX'), c.in('GY'), c.gon, c.gon ? c.in('BAG') : null) : k === 'a' ? egFig(c.in('GX')) : egFig(c.in('GX'), c.in('GY'))) });
    $('#ivcal', el).insertAdjacentHTML('afterend', `<h3>Eldivenle sürme</h3><p>Robotun programı <b>aynı kalır</b>. Yalnız verici değişir, joystick’in yerini sensör alır.</p>${rows([['Eli öne eğ', 'Robot ileri gider'], ['Geriye eğ', 'Geri gider'], ['Sağa eğ', 'Sağa döner'], ['Sola eğ', 'Sola döner'], ['Düz tut', 'Durur']])}${more('57.3 nereden geliyor?', '<p><b>atan2</b> açıyı <b>radyan</b> olarak verir. Bir radyan 57,3 derecedir, çarpınca derece bulunur.</p>')}${more('Denge robotu', '<p>İki tekerlekli robot eğimini saniyede yüzlerce kez ölçer. Öne eğilince ileri, geriye eğilince geri giderek ayakta kalır. Titreşimden etkilenmemek için ivmeölçer ile jiroskop birlikte kullanılır.</p>')}`);
    example($('#ivorn', el), { k: 'g', v: 8192 }, mkI, (r, o) => {
      if (r.k === 'g') return `<p>x olarak <b>${eks(r.v)}</b> okundu. Bu kaç g’dir?</p>${o ? rows([['1 g', '16384'], ['Hesap', `${eks(r.v)} / 16384`], ['İvme', `${r.v < 0 ? '−' : ''}${num(Math.round((Math.abs(r.v) / G) * 100) / 100)} g`, 1], ['Anlamı', r.v > G ? 'Ölçebildiği en büyük değer. Sensör sallanıyor' : r.v === 0 ? 'Ok yatay' : r.v > 0 ? 'Ok yukarı eğik' : 'Ok aşağı eğik']]) : ''}`;
      if (r.k === 'e') { const [n, x, y] = EL[r.i], v = eldV(x, y), [a, b] = kar(...v); return `<p>Eldivenli el ${r.i === 'duz' ? '<b>düz</b> tutuluyor' : `45° <b>${{ ile: 'öne', ger: 'geriye', sag: 'sağa', sol: 'sola' }[r.i]}</b> eğildi`}. Robot ne yapar?</p>${o ? `${fig(eldFig(x, y, v))}${rows([['Gönderilen', v.map(eks).join(', ')], ['Sol, sağ', `${eks(a)}, ${eks(b)}`], ['Robot', bas(har(a, b)), 1]])}` : ''}`; }
      if (r.k === 'b') { const v = ivm(r.v); return `<p>X oku <b>${Math.abs(r.v)}° ${r.v > 0 ? 'yukarı' : 'aşağı'}</b> bakıyor. x yaklaşık kaç okunur?</p>${o ? `${fig(egFig(r.v))}${rows([['x', eks(v), 1]])}` : ''}`; }
      return `<p>${IA[r.i][0]} Ne yaparsın?</p>${o ? `<div class="note"><span>${IA[r.i][1]}</span></div>` : ''}`;
    });
    mountMcq($('#ivsoru', el), iNext); mountTabs(el);
  },
};

/* ===================== 3. Çizgi izleyen robot ===================== */
// Çizginin yeri k (0 soldaki göz, 7 sağdaki göz). Göz değerleri: 0 beyaz, 1000 siyah
const gozV = (k) => Array.from({ length: 8 }, (_, i) => Math.round(Math.min(Math.max((Math.abs(i - k) - 0.55) / 0.9, 0), 1) * 1000));
const konum = (k) => { const l = gozV(k).map((v) => 1000 - v), s = l.reduce((a, b) => a + b, 0); return s < 200 ? (k < 3.5 ? 0 : 7000) : Math.round(l.reduce((a, v, i) => a + v * i * 1000, 0) / s); };
export const qtrFig = (k, o = {}) => { const V = gozV(k), X = (i) => 20 + i * 40, x = X(k); return pic(320, 196, `<rect x="2" y="4" width="316" height="112" fill="#1a1d1f"/><rect x="${x - 21}" y="4" width="42" height="112" fill="#fff"/><rect x="2" y="42" width="316" height="42" rx="6" fill="#0b7f86" stroke="#075a60" stroke-width="2"/>${V.map((v, i) => `<rect x="${X(i) - 11}" y="50" width="22" height="26" rx="3" fill="${v < 500 ? '#ffd54a' : BLK}" stroke="#fff" stroke-width="1.5"/>${t(X(i), 138, v, 'middle', 14)}`).join('')}${o.gizli ? '' : t(160, 180, `Konum ${konum(k)}`, 'middle', 22)}`, `Sekiz gözün değerleri ${V.join(', ')}${o.gizli ? '' : `. Konum ${konum(k)}`}`); };
export const yansiFig = () => pic(320, 178, [[80, 1], [240, 0]].map(([x, b]) => `<rect x="${x - 62}" y="10" width="124" height="40" rx="5" fill="#0b7f86" stroke="#075a60" stroke-width="2"/><rect x="${x - 44}" y="42" width="26" height="18" rx="3" fill="#c0392b"/><rect x="${x + 18}" y="42" width="26" height="18" rx="3" fill="${BLK}"/>${tw(x - 31, 32, 'IR', 13, '#fff')}${tw(x + 31, 32, 'alıcı', 13, '#fff')}<rect x="${x - 72}" y="118" width="144" height="18" fill="${b ? '#fff' : '#1a1d1f'}" stroke="${INK}" stroke-width="2"/>${line(`M${x - 31} 62L${x} 114`, RED, 4)}${b ? line(`M${x} 114L${x + 29} 66M${x + 17} 72L${x + 30} 64L${x + 31} 79`, RED, 4) : ''}${t(x, 164, b ? 'Beyaz: 0’a yakın' : 'Siyah: 5 V’a yakın', 'middle', 15)}`).join(''), 'Beyaz zemin kızılötesi ışığı yansıtır, çıkış 0 volta yakındır. Siyah zemin yansıtmaz, çıkış 5 volta yakındır');
export const qtrPin = () => conn(`${pin([104, 136, 194])}<rect x="40" y="20" width="240" height="72" rx="6" fill="#1c6b45" stroke="#0f3d27" stroke-width="2"/>${Array.from({ length: 8 }, (_, i) => `<rect x="${52 + i * 28}" y="30" width="18" height="22" rx="3" fill="${BLK}" stroke="#c9ced1"/>`).join('')}${line('M150 86H238', '#d9b24a', 9)}${tw(160, 74, 'QTR-8A', 17, '#fff')}`, [[104, 'VCC', '5 V', RED], [136, 'GND', 'GND', BLK], [194, '1 – 8', 'A0 – A7', OR]], 'QTR-8A: VCC 5 V, GND GND, 1 ile 8 arası uçlar A0 ile A7 arası pinler');

/* ---------- Yol ve robot ---------- */
const YOL = Array.from({ length: 181 }, (_, i) => { const a = (i * Math.PI) / 90, c = Math.cos(a), s = Math.sin(a); return [160 + 122 * c, 118 + 82 * s + (s < 0 ? 44 * Math.exp(-((c / 0.36) ** 2)) : 0)]; });
const uzak = (x, y) => { let m = 1e9; for (let i = 0; i < 180; i++) { const [a, b] = YOL[i], [c, d] = YOL[i + 1], u = c - a, v = d - b, k = Math.min(Math.max(((x - a) * u + (y - b) * v) / (u * u + v * v), 0), 1); m = Math.min(m, Math.hypot(x - a - k * u, y - b - k * v)); } return m; };
const gozler = (r) => { const e = (r.a * Math.PI) / 180, c = Math.cos(e), s = Math.sin(e), x = r.x + 24 * c, y = r.y + 24 * s; return Array.from({ length: 8 }, (_, i) => { const d = (i - 3.5) * 4.6; return Math.round(Math.min(Math.max((uzak(x - d * s, y + d * c) - 2.5) / 4, 0), 1) * 1000); }); };
const BASLA = { x: 150, y: 200, a: 180, L: 0, R: 0, mL: 0, mR: 0, ms: 0 };
export const izFig = (c, o = {}) => {
  const r = (c.rob ??= { ...BASLA }); c.goz ??= () => gozler(r);
  const E = { x: r.x, y: r.y, a: r.a }, dt = Math.min(Math.max((c.ms || 0) - r.ms, 0), 4000), w = Math.min(c.wait || 0, dt); r.ms = c.ms || 0;
  // Motor yeni güce birden değil, yaklaşık 0,2 saniyede ulaşır
  const yur = (ms) => { for (let k = ms; k > 0; k -= 10) { const s = Math.min(k, 10); r.mL += ((r.L - r.mL) * s) / 200; r.mR += ((r.R - r.mR) * s) / 200; const q = { x: r.x, y: r.y, a: r.a, L: r.mL, R: r.mR }; git(q, s, 1); r.x = q.x; r.y = q.y; r.a = q.a; } };
  yur(dt - w); [r.L, r.R] = guc(c); yur(w); r.x = Math.min(Math.max(r.x, 20), 300); r.y = Math.min(Math.max(r.y, 20), 216);
  const oyn = !still() && dt > 0, d = `dur="${dt}ms" fill="freeze"`, V = gozler(r), kal = c.pins?.[13];
  return pic(320, o.yazi === 0 ? 236 : 266, `<rect x="3" y="3" width="314" height="230" rx="6" fill="#1a1d1f"/><path d="M${YOL.map(([x, y]) => `${r1(x)} ${r1(y)}`).join('L')}Z" fill="none" stroke="#fff" stroke-width="9"/>
    <g transform="translate(${r1(r.x)} ${r1(r.y)})">${oyn ? `<animateTransform attributeName="transform" type="translate" from="${r1(E.x)} ${r1(E.y)}" to="${r1(r.x)} ${r1(r.y)}" ${d}/>` : ''}<g transform="rotate(${r1(r.a)})">${oyn && E.a !== r.a ? `<animateTransform attributeName="transform" type="rotate" from="${r1(E.a)}" to="${r1(r.a)}" ${d}/>` : ''}${bot()}<rect x="20" y="-20" width="9" height="40" rx="2" fill="#1c6b45" stroke="#fff"/>${V.map((v, i) => `<circle cx="24.5" cy="${r1((i - 3.5) * 4.6)}" r="1.900" fill="${v < 500 ? '#ffd54a' : '#0d1012'}"/>`).join('')}</g></g>
    ${o.yazi === 0 ? '' : `${t(8, 258, kal ? 'Kalibrasyon' : c.qt == null ? 'Bekliyor' : `Konum ${c.qt}`, 'start', 18)}${t(312, 258, `Sol ${eks(r.L)}  Sağ ${eks(r.R)}`, 'end', 17)}`}`, `Çizgi üzerindeki robot ${Math.round(r.x)}, ${Math.round(r.y)} noktasında. Konum ${c.qt ?? 'yok'}. Sol ${eks(r.L)}, sağ ${eks(r.R)}`);
};

const pd = (h, kp, kd = 0, s = h) => Math.min(Math.max(Math.trunc(r3(h * kp + (h - s) * kd)), -120), 120), r3 = (x) => Math.round(x * 1000) / 1000;
const mot = (f) => (f > 0 ? [120, 120 - f] : [120 + f, 120]);
const yonu = (f) => (f > 0 ? 'Sağa kıvrılır' : f < 0 ? 'Sola kıvrılır' : 'Düz gider');
const CA = [['Robot düz yolda bile <b>zikzak</b> yapıyor.', 'KP’yi küçült. Yetmezse KD’yi büyüt.'], ['Robot <b>virajda çizgiden çıkıyor</b>.', 'KP’yi büyüt ya da HIZ’ı azalt.'], ['Robot çizgiden <b>hemen uzağa</b> dönüyor.', 'Sensör ters sırada bağlanmış. Soldaki göz A0’da olmalı.'], ['Gözler beyazı da siyahı da <b>aynı</b> görüyor.', 'Sensör yere uzak. Zeminden <b>3 mm</b> yukarıda olsun.'], ['Dün giden robot bugün <b>çizgiyi görmüyor</b>.', 'Işık değişmiş olabilir. Açılışta LED yanarken sensörü çizginin iki yanına gezdir.']];
const mkC = () => { const k = pick(['k', 'k', 'f', 'f', 'a', 'a', 'y']); return k === 'k' ? { k, p: pick([0.5, 2, 3.5, 5, 6.5]) } : k === 'f' ? { k, h: pick([-3000, -1500, -1000, 0, 1000, 2000, 3000]) } : k === 'a' ? { k, i: pick([0, 1, 2, 3, 4]) } : { k, n: pick([8, 20, 40, 100]) }; };
const cNext = deckOf(() => [
  () => ['Çizgi sensörü zemini neyle görür?', 'Kızılötesi ışıkla', ['Ses dalgasıyla', 'Kamerayla', 'Mıknatısla'], 'Her gözde bir verici LED ve bir alıcı vardır.', yansiFig()],
  () => ['Beyaz zeminin üstündeki göz ne verir?', '0 V’a yakın gerilim', ['5 V’a yakın gerilim', '12 V', '−5 V'], 'Beyaz, ışığı yansıtır. Siyah yansıtmaz, çıkış 5 V’a yaklaşır.'],
  () => ['Çizgi sensörün tam ortasında. Konum kaçtır?', '3500', ['0', '7000', '8'], 'Konum 0 ile 7000 arasındadır.', qtrFig(3.5, { gizli: 1 })],
  () => { const p = pick([1.5, 5.5]), s = p < 3.5 ? 'Sola' : 'Sağa'; return ['Robot hangi yana dönmelidir?', s, ['Sola', 'Sağa', 'Dönmez'].filter((x) => x !== s), 'Çizgi hangi yandaysa robot o yana döner.', qtrFig(p, { gizli: 1 })]; },
  () => ['Sağa kıvrılmak için hangi motor yavaşlatılır?', 'Sağ motor', ['Sol motor', 'İkisi de', 'Hiçbiri'], 'Sol motor hızlı kalınca robot sağa kıvrılır.', harFig(120, 60)],
  () => ['Robot düz yolda zikzak yapıyor. Ne yapılır?', 'KP küçültülür', ['KP büyütülür', 'HIZ artırılır', 'Sensör yükseltilir'], 'KP büyükse robot küçük hataya bile sert döner.'],
  () => ['Sensör zeminden kaç mm yukarıda olmalıdır?', '3 mm', ['30 mm', '0 mm', '15 mm'], 'En çok 6 mm olabilir.'],
  () => ['Kalibrasyonda ne yapılır?', 'Sensör beyazın ve siyahın üstünde gezdirilir', ['Motorlar yağlanır', 'Pil şarj edilir', 'Program silinir'], 'Program en açık ve en koyu değeri öğrenir.'],
  () => ['Program her turda ilk olarak ne yapar?', 'Çizginin konumunu okur', ['Motorları durdurur', 'Kalibrasyon yapar', 'Pili ölçer'], 'Sonra hatayı bulur, motorları ayarlar.'],
]);
export const CIZGI_TOPIC = {
  id: 'cizgi-izleyen', title: 'Çizgi İzleyen Robot', short: 'QTR-8A sensör, konum, KP ve KD ayarı',
  html: tabs([['ned', 'Nedir?'], ['bag', 'Bağla'], ['cal', 'Çalıştır'], ['orn', 'Örnek'], ['soru', 'Alıştırma']], 'cz'),
  mount: (el) => {
    const K = { s: ['Solda', 1.5, 'Konum 3500’den <b>küçük</b>. Robot <b>sola</b> kıvrılır.'], o: ['Ortada', 3.5, 'Konum <b>3500</b>. Robot <b>düz</b> gider.'], g: ['Sağda', 5.5, 'Konum 3500’den <b>büyük</b>. Robot <b>sağa</b> kıvrılır.'] };
    choose($('#czned', el), [['k', Object.entries(K).map(([k, v]) => [k, v[0]])]], ([k], g) => `<p>Robotun önündeki <b>sekiz göz</b> çizginin yerini bulur. Çizgi nerede?</p>${g(0)}${fig(qtrFig(K[k][1]))}<p>${K[k][2]}</p>`);
    $('#czned', el).insertAdjacentHTML('afterend', `<h3>Göz nasıl görür?</h3>${fig(yansiFig())}<p>Her gözde bir <b>kızılötesi LED</b> ve bir <b>alıcı</b> vardır. Beyaz ışığı yansıtır, siyah yansıtmaz.</p><h3>Program ne hesaplar?</h3>${rows([['Hata', 'konum − 3500'], ['Fark', 'hata × KP + hatanın değişimi × KD'], ['Motorlar', 'Dönülecek yandaki motor fark kadar yavaşlar']])}`);
    choose($('#czbag', el), [['k', [['sen', 'Sensör'], ['sol', 'Sol motor'], ['sag', 'Sağ motor']]]], ([k], g) => `${g(0)}${fig(k === 'sen' ? qtrPin() : drvFig(k))}<p>${k === 'sen' ? 'Robotun <b>solundaki</b> göz A0’a, sağındaki göz A7’ye gelir. <b>LEDON</b> ucu boş kalır.' : 'Motorlar robot araçtaki gibi bağlanır.'}</p>`);
    $('#czbag', el).insertAdjacentHTML('afterend', `${rows([['Kart', 'Arduino Nano', 1], ['Sensörün yüksekliği', '3 mm, en çok 6 mm'], ['Yol', 'Siyah zeminde beyaz çizgi']])}<div class="note"><b>Neden Nano?</b><span>Uno’da A6 ve A7 yoktur. Öbür pinlerin numaraları aynıdır.</span></div><div class="note"><b>Kütüphane</b><span>Kütüphane Yöneticisi’nde <b>QTRSensors</b> ara, <b>Pololu</b> yazanı kur.</span></div>${more('Uno ile altı göz', `<p>Ortadaki altı gözü (2 – 7) sırayla A0 – A5’e bağla. Orta nokta <b>2500</b> olur.</p>${codeBox('const byte GOZ[] = {A0, A1, A2, A3, A4, A5};\nunsigned int s[6];\n// setup içinde\nqtr.setSensorPins(GOZ, 6);\n// loop içinde\nint hata = konum - 2500;')}`)}${more('Beyaz zeminde siyah çizgi', `<p>Yalnız okuma satırı değişir.</p>${codeBox('int konum = qtr.readLineBlack(s);')}`)}${more('TB6612FNG sürücü', `<p>L298N’den küçük ve hafiftir, daha az ısınır. Hızlı robotlarda bu kullanılır. Üç ucu dikkat ister:</p>${rows([['VM', 'Motor beslemesi, pilin artısı'], ['VCC', '5 V'], ['STBY', '5 V’a bağlanır. Boş kalırsa motorlar dönmez']])}<p>PWMA, AIN1 ve AIN2 bir motoru, PWMB, BIN1 ve BIN2 öbür motoru sürer.</p>`)}`);
    $('#czcal', el).insertAdjacentHTML('beforebegin', '<p><b>Çalıştır</b>’a bas. Önce kalibrasyon yapar, sonra yola çıkar.</p>');
    mountRun($('#czcal', el), { groups: [['k', Object.entries(AYAR).map(([k, v]) => [k, v[0]])]], src: ([k]) => cizS(AYAR[k][1], AYAR[k][2]), view: (c) => izFig(c) });
    $('#czcal', el).insertAdjacentHTML('afterend', `<h3>Ayar nasıl yapılır?</h3><ol class="al-ol"><li>KD’yi <b>0</b> yap. KP’yi robot çizgiyi izleyene kadar büyüt.</li><li>Zikzak başlarsa KP’yi biraz küçült.</li><li>KD’yi yavaşça büyüt, sallanma azalır.</li><li>En son HIZ’ı artır.</li></ol><div class="note"><b>Her robotun ayarı farklıdır</b><span>Ağırlık, boy ve pil değişince KP ile KD yeniden ayarlanır.</span></div>${more('Gözleri deneme programı', codeBox(S_QTR))}${more('Gidilen yolu ölçme', `<p>Tekerleğe beyaz noktalar yapıştırılır, optik sensörle sayılır.</p>${rows([['Tekerleğin çevresi', '2 × 3,14 × yarıçap'], ['Yol', 'çevre × sayılan / tekerlekteki nokta']])}`)}`);
    example($('#czorn', el), { k: 'k', p: 5 }, mkC, (r, o) => {
      if (r.k === 'k') { const k = konum(r.p), h = k - 3500; return `<p>Sensör çizgiyi böyle görüyor. Hata kaçtır, robot ne yapar?</p>${fig(qtrFig(r.p))}${o ? rows([['Hata', `${k} − 3500 = ${eks(h)}`], ['Robot', yonu(h), 1]]) : ''}`; }
      if (r.k === 'f') { const f = pd(r.h, 0.04), [a, b] = mot(f); return `<p>Hata <b>${eks(r.h)}</b>, KP <b>0,04</b>, KD <b>0</b>, HIZ <b>120</b>. Motorların gücü kaç olur?</p>${o ? `${rows([['Fark', `${eks(r.h)} × 0,04 = ${eks(f)}`], ['Sol motor', a], ['Sağ motor', b], ['Robot', yonu(f), 1]])}${fig(harFig(a, b))}` : ''}`; }
      if (r.k === 'y') { const cv = 2 * 3.14 * 3; return `<p>Tekerleğin yarıçapı <b>3 cm</b>, üstünde <b>4 beyaz nokta</b> var. Sensör <b>${r.n}</b> nokta saydı. Robot kaç cm gitti?</p>${o ? rows([['Çevre', `2 × 3,14 × 3 = ${num(r3(cv))} cm`], ['Tur', `${r.n} / 4 = ${r.n / 4}`], ['Yol', `${num(r3((cv * r.n) / 4))} cm`, 1]]) : ''}`; }
      return `<p>${CA[r.i][0]} Ne yaparsın?</p>${o ? `<div class="note"><span>${CA[r.i][1]}</span></div>` : ''}`;
    });
    mountMcq($('#czsoru', el), cNext); mountTabs(el);
  },
};
