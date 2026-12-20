// 11. sınıf 3.4 Sensörler: sıcaklık ve nem, ışık ve hareket, mesafe
import { $, num } from './util.js';
import { mountTabs, mountMcq } from './topics-b6.js';
import { rows } from './topics-diode.js';
import { pic, t, line, INK } from './topics-solder.js';
import { deckOf, tabs, choose, pick } from './topics-vam.js';
import { example } from './topics-guc.js';
import { codeN } from './topics-yukle.js';
import { mountRun, fig, BLK, tw, LC } from './topics-sim.js';
import { strip, ledArm, zig } from './topics-analog.js';
import { lcdFig } from './topics-ekran.js';

const OR = '#e07b1f', BL = '#1f62a8', RED = '#c0392b', GR = '#1c8a4c';
const wr = (c, a) => [...new Set(a.map(String))].filter((x) => x !== String(c)).slice(0, 3);
const mix = (a) => a.sort(() => Math.random() - 0.5);
const more = (b, h) => `<details class="st"><summary><span style="flex:1">Ek bilgi: ${b}</span><span class="chev">›</span></summary>${h}</details>`;
const n2 = (x) => x.toFixed(2).replace('.', ',');
const okuma = (c) => Math.round((c * 0.01 * 1023) / 5); // LM35: °C -> analogRead

/* ===================== Çizimler ===================== */
// Sensörün bacakları Uno'ya: L = [[x, bacak adı, Uno ucu, renk], …]
export const conn = (art, L, alt) => { const w = L.length > 3 ? 72 : 88, g = 4, x0 = 160 - (L.length * (w + g)) / 2; return pic(320, 232, `${L.map(([x, a, b, c], i) => { const q = x0 + i * (w + g) + (w + g) / 2; return `${line(`M${x} 104V120L${q} 142V152`, c, 5)}<rect x="${q - w / 2}" y="150" width="${w}" height="70" rx="8" fill="${c}"/>${tw(q, 178, a, 18, '#fff')}${tw(q, 205, b, 17, '#fff')}`; }).join('')}${art}`, alt); };
const pinz = (xs, y = 92) => xs.map((x) => `<rect x="${x - 4}" y="${y}" width="8" height="20" fill="#c9ced1" stroke="${INK}" stroke-width="1.5"/>`).join('');
export const lmFig = () => conn(`${pinz([136, 160, 184], 78)}<path d="M112 82V34Q112 12 134 12H186Q208 12 208 34V82Z" fill="#23282b" stroke="#000" stroke-width="2"/>${tw(160, 48, 'LM35', 22, '#fff')}${tw(160, 70, 'düz yüz', 14, '#cfd6d9')}`, [[136, '+V', '5 V', RED], [160, 'OUT', 'A0', OR], [184, 'GND', 'GND', BLK]], 'LM35 düz yüzü önde: sol bacak 5 V, orta bacak A0, sağ bacak GND');
export const dhtFig = () => conn(`${pinz([136, 160, 184])}<rect x="112" y="4" width="96" height="90" rx="6" fill="#2f7fc1" stroke="#17466e" stroke-width="2"/>${[0, 1, 2, 3].map((r) => [0, 1, 2, 3, 4].map((c) => `<rect x="${122 + c * 16}" y="${12 + r * 13}" width="11" height="8" rx="2" fill="#17466e"/>`).join('')).join('')}${tw(160, 84, 'DHT11', 17, '#fff')}`, [[136, 'VCC', '5 V', RED], [160, 'DATA', 'Pin 7', OR], [184, 'GND', 'GND', BLK]], 'DHT11 modülü: VCC 5 V’a, DATA 7 numaralı pine, GND GND’ye');
export const pirPin = () => conn(`${pinz([136, 160, 184])}<rect x="84" y="4" width="152" height="90" rx="5" fill="#1f7a46" stroke="#0f4426" stroke-width="2"/><circle cx="160" cy="46" r="39" fill="#f4f6f5" stroke="#aab4b0" stroke-width="2"/>${line('M160 8V84M122 46H198M133 19L187 73M187 19L133 73', '#c9d2ce', 2)}<circle cx="160" cy="46" r="18" fill="#f4f6f5" stroke="#c9d2ce" stroke-width="2"/>`, [[136, 'VCC', '5 V', RED], [160, 'OUT', 'Pin 2', OR], [184, 'GND', 'GND', BLK]], 'PIR sensörü: VCC 5 V’a, OUT 2 numaralı pine, GND GND’ye');
export const hcPin = () => conn(`${pinz([124, 148, 172, 196])}<rect x="60" y="8" width="200" height="86" rx="5" fill="#1d5fa8" stroke="#0f3560" stroke-width="2"/>${[104, 216].map((x, i) => `<circle cx="${x}" cy="50" r="34" fill="#c9ced1" stroke="${INK}" stroke-width="2"/><circle cx="${x}" cy="50" r="25" fill="#3b444a"/>${tw(x, 57, i ? 'R' : 'T', 19, '#fff')}`).join('')}`, [[124, 'VCC', '5 V', RED], [148, 'Trig', 'Pin 9', OR], [172, 'Echo', 'Pin 8', BL], [196, 'GND', 'GND', BLK]], 'HC-SR04: VCC 5 V’a, Trig 9, Echo 8 numaralı pine, GND GND’ye');

const bulb = (x, y, on, ad) => `${on ? `<circle cx="${x}" cy="${y}" r="27" fill="${LC.k}" opacity=".35"/>` : ''}<path d="M${x - 14} ${y + 14}V${y - 4}A14 14 0 0 1 ${x + 14} ${y - 4}V${y + 14}Z" fill="${on ? LC.k : '#fff'}" stroke="${INK}" stroke-width="2.5"/>${line(`M${x - 18} ${y + 14}H${x + 18}`, INK, 4)}${t(x, y + 40, ad || 'LED', 'middle', 15)}`;
// Termometre ve yanında okunan değerler. led: undefined ise çizilmez
export const isiFig = (c, yaz = [], led) => { const h = Math.max(0, Math.min(1, (c + 10) / 70)) * 92; return pic(320, 156, `<rect x="33" y="10" width="22" height="112" rx="11" fill="#fff" stroke="${INK}" stroke-width="2.5"/><circle cx="44" cy="128" r="18" fill="${RED}" stroke="${INK}" stroke-width="2.5"/><rect x="38" y="${114 - h}" width="12" height="${h + 8}" fill="${RED}"/>${[0, 20, 40, 60].map((v) => { const y = 114 - ((v + 10) / 70) * 92; return `${line(`M57 ${y}H64`, INK, 2)}${t(68, y + 5, v, 'start', 13)}`; }).join('')}${yaz.map((s, i) => t(108, (yaz.length === 1 ? 84 : 58) + i * 36, s, 'start', i ? 18 : 24)).join('')}${led == null ? '' : bulb(280, 70, led, 'Pin 13')}`, `Termometre ${num(c)} °C${yaz.length ? `, ${yaz.join(', ')}` : ''}`); };

// LDR ile 10 kΩ bölücü. ust: LDR 5 V tarafında. n: okunan sayı, f: LED parlaklığı
const ldrS = (y) => `<circle cx="60" cy="${y + 24}" r="24" fill="#fff" stroke="${INK}" stroke-width="2.5"/>${line(`M60 ${y}V${y + 6}${zig(60, y + 6).slice(zig(60, y + 6).indexOf('L'))}V${y + 56}`, INK, 2.5)}${line(`M12 ${y - 2}L34 ${y + 12}M27 ${y + 12}L34 ${y + 12}L32 ${y + 5}M18 ${y + 18}L36 ${y + 26}M29 ${y + 28}L36 ${y + 26}L32 ${y + 20}`, OR, 3)}${t(90, y + 30, 'LDR', 'start', 16)}`;
const resS = (y) => `${line(`M60 ${y}V${y + 10}${zig(60, y + 10).slice(zig(60, y + 10).indexOf('L'))}V${y + 56}`, INK, 2.5)}${t(76, y + 34, '10 kΩ', 'start', 15)}`;
export const ldrFig = (ust, n, f) => pic(320, 250, `${strip([[60, '5V'], [146, 'A0', n == null ? null : n], ...(f == null ? [] : [[262, 3, n == null ? null : `PWM ${Math.round(f * 255)}`]])])}${line('M60 39V82', INK, 2.5)}${ust ? ldrS(82) : resS(82)}${line('M60 138V152', INK, 2.5)}${ust ? resS(152) : ldrS(152)}${line('M60 208V222', INK, 2.5)}${line('M60 144H146V68', OR, 3.5)}<circle cx="60" cy="144" r="5" fill="${OR}"/>${line('M46 222H74M52 228H68M57 234H63', INK, 3)}${t(84, 238, 'GND', 'start', 14)}${f == null ? '' : ledArm(f)}`, `${ust ? 'LDR 5 V tarafında, 10 kiloohm GND tarafında' : '10 kiloohm 5 V tarafında, LDR GND tarafında'}${n == null ? '' : `, A0 ${n}`}`);
const ldrR = (p) => 200 * (0.4 / 200) ** (p / 100); // % ışık -> kΩ
export const ldrN = (p, ust = 1) => { const r = ldrR(p); return Math.round(1023 * (ust ? 10 / (10 + r) : r / (10 + r))); };
const isikAd = (p) => (p < 25 ? 'karanlık' : p < 60 ? 'loş' : 'aydınlık');

// PIR sahnesi: kişi, sensör ve LED
export const pirFig = (har, led, gece = 0) => { const C = gece ? '#e8eef0' : INK, x = har ? 152 : 208; return pic(320, 150, `<rect x="0" y="0" width="320" height="150" fill="${gece ? '#26323f' : '#f7f6f1'}"/><path d="M48 62L214 8V136L48 82Z" fill="${OR}" opacity="${har ? 0.35 : 0.14}"/><rect x="18" y="42" width="14" height="60" rx="3" fill="#1f7a46"/><path d="M32 48A24 24 0 0 1 32 96Z" fill="#f4f6f5" stroke="#8b949a" stroke-width="2"/><circle cx="${x}" cy="44" r="13" fill="${har ? RED : '#8b949a'}"/><path d="M${x} 60V96M${x - 18} 74H${x + 18}M${x} 96L${x - (har ? 18 : 8)} 128M${x} 96L${x + (har ? 18 : 8)} 128" stroke="${har ? RED : '#8b949a'}" stroke-width="9" stroke-linecap="round" fill="none"/><text x="28" y="130" font-size="15" font-weight="800" fill="${C}" text-anchor="middle">PIR</text>${gece ? bulb(280, 64, led).replace(/(<text[^>]*fill=")[^"]*"/, `$1${C}"`) : bulb(280, 64, led)}`, `${har ? 'Kişi sensörün önünde hareket ediyor' : 'Kişi hareketsiz'}, LED ${led ? 'yanıyor' : 'sönük'}`); };
// PIR'in arkası; hot: mes | sur | jmp
const pirArka = (k) => { const f = (a) => (k === a ? OR : '#e6b84a'), j = k === 'H' || k === 'L'; return pic(320, 190, `<rect x="30" y="8" width="260" height="140" rx="6" fill="#1f7a46" stroke="#0f4426" stroke-width="2"/>${[['sur', 100, 'Süre'], ['mes', 178, 'Mesafe']].map(([a, x, s]) => `<rect x="${x - 28}" y="88" width="56" height="50" rx="4" fill="${f(a)}" stroke="${INK}" stroke-width="${k === a ? 4 : 2}"/><circle cx="${x}" cy="113" r="16" fill="#fff" stroke="${INK}" stroke-width="2"/>${line(`M${x - 9} 113H${x + 9}M${x} 104V122`, INK, 4)}${t(x, 172, s, 'middle', 17)}`).join('')}<rect x="236" y="20" width="36" height="84" rx="4" fill="#23282b"/>${[34, 62, 90].map((y) => `<circle cx="254" cy="${y}" r="6" fill="#d9b24a"/>`).join('')}${j ? `<rect x="242" y="${k === 'H' ? 24 : 52}" width="24" height="48" rx="4" fill="${OR}" stroke="#fff" stroke-width="2"/>` : ''}${tw(224, 44, 'H', 17, '#fff')}${tw(224, 94, 'L', 17, '#fff')}${tw(116, 50, 'HC-SR501 arkası', 17, '#fff')}`, `PIR sensörünün arkası${{ sur: ', süre ayarı işaretli', mes: ', mesafe ayarı işaretli', H: ', jumper H konumunda', L: ', jumper L konumunda' }[k] || ''}`); };
// Çıkışın zamanla değişimi: hareket 3 kez
const pirTime = (H) => pic(320, 150, `${t(14, 22, 'Hareket', 'start', 15)}${[60, 110, 160].map((x) => `<circle cx="${x}" cy="44" r="10" fill="${RED}"/>`).join('')}${t(14, 82, 'Çıkış', 'start', 15)}${line(H ? 'M14 132H60V96H232V132H306' : 'M14 132H60V96H132V132H168V96H240V132H306', BL, 4)}`, H ? 'H konumu: hareket sürdükçe çıkış kesintisiz 1 kalır' : 'L konumu: süre dolunca çıkış 0 olur, sonraki harekette yeniden 1 olur');

// Ultrasonik sahne. cm > 400: yankı yok
export const mesFig = (cm, o = {}) => { const far = cm > 400, x = 118 + Math.min(cm, 400) ** 0.62 * 4.2; return pic(320, 140, `<rect x="8" y="30" width="30" height="84" rx="4" fill="#1d5fa8" stroke="#0f3560" stroke-width="2"/>${[50, 92].map((y, i) => `<rect x="38" y="${y - 15}" width="20" height="30" fill="#c9ced1" stroke="${INK}" stroke-width="2"/>${tw(23, y + 6, i ? 'R' : 'T', 15, '#fff')}`).join('')}${line(`M64 50H${far ? 300 : x - 14}M${(far ? 300 : x - 14) - 9} 43L${far ? 300 : x - 14} 50L${(far ? 300 : x - 14) - 9} 57`, OR, 3.5)}${far ? '' : `${line(`M${x - 8} 92H66M75 85L66 92L75 99`, BL, 3.5)}<rect x="${x}" y="24" width="20" height="94" rx="3" fill="#a9825a" stroke="#5f4526" stroke-width="2"/>`}${t(far ? 190 : Math.max((64 + x) / 2, 92), 76, o.gizli ? '? cm' : far ? 'Yankı yok' : `${num(cm)} cm`, 'middle', 17)}${o.buz ? t(304, 134, 'bip', 'end', 17) : ''}`, far ? 'Menzilde cisim yok, yankı dönmüyor' : `Cisim ${o.gizli ? 'bilinmeyen uzaklıkta' : `${num(cm)} cm uzakta`}`); };

/* ===================== Programlar ===================== */
const OKU = '  float derece = analogRead(A0) * 500.0 / 1023;';
export const S_LM = `void setup() {
  Serial.begin(9600);
}

void loop() {
${OKU}
  Serial.print(derece);
  Serial.println(" C");
  delay(1000);
}`;
export const S_LML = `#include <LiquidCrystal.h>

LiquidCrystal lcd(12, 11, 5, 4, 3, 2);

void setup() {
  lcd.begin(16, 2);
  lcd.print("Sicaklik");
}

void loop() {
${OKU}
  lcd.setCursor(0, 1);
  lcd.print(derece);
  lcd.print((char)223);
  lcd.print("C ");
  delay(1000);
}`;
export const S_LMU = `void setup() {
  pinMode(13, OUTPUT);
  Serial.begin(9600);
}

void loop() {
${OKU}
  Serial.println(derece);
  if (derece > 30) {
    digitalWrite(13, HIGH);
  } else if (derece < 28) {
    digitalWrite(13, LOW);
  }
  delay(500);
}`;
export const S_DHT = `#include <DHT.h>

DHT dht(7, DHT11);

void setup() {
  Serial.begin(9600);
  dht.begin();
}

void loop() {
  float nem = dht.readHumidity();
  float derece = dht.readTemperature();
  if (isnan(nem)) {
    Serial.println("Okunamadi");
  } else {
    Serial.print(derece);
    Serial.print(" C  Nem %");
    Serial.println(nem);
  }
  delay(2000);
}`;
export const S_LAM = `void setup() {
  Serial.begin(9600);
}

void loop() {
  int isik = analogRead(A0);
  analogWrite(3, 255 - isik / 4);
  Serial.println(isik);
  delay(200);
}`;
export const S_PIR = `int eski = LOW;

void setup() {
  pinMode(2, INPUT);
  pinMode(13, OUTPUT);
  Serial.begin(9600);
}

void loop() {
  int hareket = digitalRead(2);
  digitalWrite(13, hareket);
  if (hareket != eski) {
    Serial.println(hareket);
    eski = hareket;
  }
}`;
const S_PSAY = `int eski = LOW;
int sayi = 0;

void setup() {
  pinMode(2, INPUT);
  Serial.begin(9600);
}

void loop() {
  int hareket = digitalRead(2);
  if (hareket == HIGH && eski == LOW) {
    sayi++;
    Serial.println(sayi);
  }
  eski = hareket;
}`;
const S_IKI = `void setup() {
  pinMode(2, INPUT);
  pinMode(13, OUTPUT);
}

void loop() {
  int isik = analogRead(A0);
  int hareket = digitalRead(2);
  if (isik < 300 && hareket == HIGH) {
    digitalWrite(13, HIGH);
  } else {
    digitalWrite(13, LOW);
  }
  delay(100);
}`;
const OLC = `  digitalWrite(9, HIGH);
  delayMicroseconds(10);
  digitalWrite(9, LOW);
  long sure = pulseIn(8, HIGH);
  int cm = sure * 0.0343 / 2;`;
export const S_MES = `void setup() {
  pinMode(9, OUTPUT);
  pinMode(8, INPUT);
  Serial.begin(9600);
}

void loop() {
${OLC}
  Serial.println(cm);
  delay(500);
}`;
export const S_PARK = `void setup() {
  pinMode(9, OUTPUT);
  pinMode(8, INPUT);
}

void loop() {
${OLC}
  if (cm < 100) {
    tone(7, 1000, 60);
  }
  delay(60 + cm * 4);
}`;
const S_MLCD = `#include <LiquidCrystal.h>

LiquidCrystal lcd(12, 11, 5, 4, 3, 2);

void setup() {
  pinMode(9, OUTPUT);
  pinMode(8, INPUT);
  lcd.begin(16, 2);
  lcd.print("Mesafe");
}

void loop() {
${OLC}
  lcd.setCursor(0, 1);
  if (cm > 400) {
    lcd.print("Cisim yok");
  } else {
    lcd.print(cm);
    lcd.print(" cm      ");
  }
  delay(500);
}`;

/* ===================== Sıcaklık ve nem ===================== */
const DH = { d11: ['DHT11', '0 – 50 °C', '± 2 °C', '%20 – 90', '1 saniyede bir', 'Sınıf, oda gibi yerler için yeter. Ucuzdur, mavi renklidir.'], d22: ['DHT22', '−40 – 80 °C', '± 0,5 °C', '%0 – 100', '2 saniyede bir', 'Donma altını da ölçer, daha doğrudur. Beyaz renklidir.'] };
const mkT = () => { const k = pick(['v', 'n', 'd', 'e']); return k === 'v' ? { k, v: pick([180, 210, 250, 270, 320, 360]) } : k === 'n' ? { k, c: pick([10, 20, 25, 30, 40]) } : k === 'd' ? { k, i: pick([0, 1, 2, 3]) } : { k, c: pick([26, 29, 31, 33]), y: pick([0, 1]) }; };
const YER = [['Buzluk, −18 °C', 'd22', 'DHT11 0 °C’nin altını ölçemez.'], ['Sınıfın sıcaklığı, 2 °C fark önemsiz', 'd11', 'Aralık ve doğruluk yeter, ucuzdur.'], ['Kuluçka makinesi, 1 °C bile önemli', 'd22', 'DHT11 2 °C yanılabilir.'], ['Kışın dış ortam, −5 °C', 'd22', 'DHT11 0 °C’nin altını ölçemez.']];
const tNext = deckOf(() => [
  ...[0, 1].map(() => () => { const c = pick([18, 22, 25, 30, 37]); return [`LM35’in çıkışında <b>${c * 10} mV</b> ölçüldü. Sıcaklık kaç derecedir?`, `${c} °C`, wr(`${c} °C`, [`${c * 10} °C`, `${c + 10} °C`, `${num(c / 10)} °C`]), `Her 10 mV 1 °C’dir: ${c * 10} / 10 = ${c}.`]; }),
  () => ['LM35’in düz yüzü sana bakıyor. Orta bacak nereye bağlanır?', 'A0', ['5 V', 'GND', 'Pin 13'], 'Orta bacak çıkıştır.', lmFig()],
  () => ['LM35 takılınca çok ısındı. Sebebi ne olabilir?', '5 V ile GND ters bağlanmış', ['Program yüklenmemiş', 'Oda sıcak', 'A0 yerine A1 seçilmiş'], 'Hemen USB’yi çıkar, dokunma. Sonra bacakları kontrol et.'],
  () => { const y = pick(YER); return [`<b>${y[0]}</b>. Hangi sensör seçilir?`, DH[y[1]][0], [DH[y[1] === 'd11' ? 'd22' : 'd11'][0], 'PIR', 'LDR'], y[2]]; },
  () => ['DHT11’in DATA ucu nasıl okunur?', 'Dijital pinden, kütüphaneyle', ['analogRead ile', 'Yalnız multimetreyle', 'PWM ile'], 'Sensör sayıları sırayla gönderir, kütüphane çözer.'],
  () => ['Ekranda <b>nan</b> yazıyor. Ne demektir?', 'Sensörden sayı gelmedi', ['Sıcaklık 0', 'Nem çok yüksek', 'Program bitti'], 'DATA telini, beslemeyi ve koddaki pin numarasını kontrol et.'],
  () => ['Uyarı LED’i 30 °C civarında sürekli yanıp sönüyor. Çözüm nedir?', 'Yanma ve sönme için iki ayrı eşik', ['Daha büyük direnç', 'Daha kısa delay', 'Başka renk LED'], 'Örneğin 30’da yanar, 28’de söner.'],
  () => ['LM35 ile DHT11’in ortak yanı nedir?', 'İkisi de sıcaklık ölçer', ['İkisi de nem ölçer', 'İkisi de analog çıkışlıdır', 'İkisi de kütüphane ister'], 'Nemi yalnız DHT11 ölçer. LM35 analogdur, kütüphane istemez.'],
]);
export const ISI_TOPIC = {
  id: 'sicaklik-nem', title: 'Sıcaklık ve Nem', short: 'LM35, DHT11, DHT22, uyarı verme',
  html: tabs([['lm', 'LM35'], ['dht', 'DHT11'], ['cal', 'Çalıştır'], ['orn', 'Örnek'], ['soru', 'Alıştırma']], 'sn'),
  mount: (el) => {
    choose($('#snlm', el), [['c', [['10', '10 °C'], ['25', '25 °C'], ['40', '40 °C']]]], ([c], g) => `<p>LM35’in çıkış gerilimi sıcaklıkla artar. <b>Her 1 °C için 10 mV</b> verir.</p>${g(0)}${fig(isiFig(+c, [`${c * 10} mV`, `A0: ${okuma(+c)}`]))}${rows([['Gerilim', `${c} × 10 = ${c * 10} mV`], ['A0 sayısı', okuma(+c)], ['Programda', `${okuma(+c)} × 500 / 1023 ≈ ${Math.round((okuma(+c) * 500) / 1023)} °C`, 1]])}`);
    $('#snlm', el).insertAdjacentHTML('afterend', `<h3>Bağla</h3>${fig(lmFig())}<div class="warn"><b>Ters takma</b>5 V ile GND yer değişirse LM35 <b class="in">parmak yakacak kadar</b> ısınır. Isınıyorsa dokunma, USB’yi çıkar.</div>${more('500 sayısı nereden geliyor?', '<p>Uno’nun okuduğu sayı önce gerilime çevrilir: sayı × 5 / 1023. Sonra 10 mV’a bölünür, yani 100 ile çarpılır. İkisi birleşince <b>sayı × 500 / 1023</b> olur.</p><p><b>500.0</b> yazılır. 500 yazılırsa çarpma int sınırını aşar, sonuç bozulur.</p>')}${more('Daha ince ölçme', '<p>Uno 5 V’u 1023’e böler, bu yüzden sıcaklık yaklaşık <b>yarım derecelik</b> adımlarla değişir. setup içine <code>analogReference(INTERNAL);</code> yazılırsa üst sınır 1,1 V olur, adım 0,1 °C’ye iner. O zaman hesapta 500.0 yerine <b>110.0</b> yazılır. En çok 110 °C ölçülür.</p>')}`);
    choose($('#sndht', el), [['k', Object.entries(DH).map(([k, v]) => [k, v[0]])]], ([k], g) => { const d = DH[k]; return `<p>Hem <b>sıcaklık</b> hem <b>nem</b> ölçer. Sonucu dijital olarak tek telden gönderir.</p>${g(0)}${rows([['Sıcaklık', d[1]], ['Yanılma', d[2]], ['Nem', d[3]], ['Okuma', d[4]]])}<p>${d[5]}</p>`; });
    $('#sndht', el).insertAdjacentHTML('afterend', `<h3>Bağla</h3>${fig(dhtFig())}<div class="note"><b>Yazılara bak</b><span>Modüllerde uçların sırası değişebilir. Kartın üstündeki <b>+, S ya da DATA, −</b> yazılarına göre bağla.</span></div><div class="tip"><b>Dört bacaklı sensör</b><span>Kartsız DHT’nin 3. bacağı boştur. VCC ile DATA arasına <b>10 kΩ</b> takılır. Modülde bu direnç vardır.</span></div><p>Kütüphane yöneticisinden <b>DHT sensor library</b> (Adafruit) kurulur. Yanında istediği kütüphaneyi de kur.</p>`);
    const C = { lm: S_LM, lcd: S_LML, uy: S_LMU, dht: S_DHT };
    mountRun($('#sncal', el), { groups: [['k', [['lm', 'LM35'], ['lcd', 'LCD’li'], ['uy', 'Uyarı'], ['dht', 'DHT11']]]], src: ([k]) => C[k], mon: ([k]) => k !== 'lcd', keys: ([k]) => (k === 'dht' ? [['K', 'DATA telini çıkar', 'DATA telini tak', 0]] : []),
      dials: ([k]) => (k === 'dht' ? [['T', 'Sıcaklık', 0, 50, 24, (x) => `${x} °C`], ['N', 'Nem', 20, 90, 45, (x) => `%${x}`]] : [[14, 'Sıcaklık', 0, 60, 24, (x) => `${x} °C`, okuma]]),
      view: (c, [k]) => { const s = c.dial('Sıcaklık'); return k === 'lcd' ? lcdFig(c.lcd) : isiFig(s, k === 'dht' ? [`${s} °C`, `Nem %${c.dial('Nem')}`] : [`${s} °C`, `A0: ${okuma(s)}`], k === 'uy' ? c.pins[13] || 0 : undefined); } });
    $('#sncal', el).insertAdjacentHTML('beforebegin', '<p><b>Çalıştır</b>’a bas, sıcaklığı kaydır.</p>');
    $('#sncal', el).insertAdjacentHTML('afterend', '<div class="note"><b>Uyarıda neden 30 ve 28?</b><span>Uyarı programında tek eşik olsaydı, sıcaklık tam 30’da oynarken LED durmadan yanıp sönerdi. İki eşik bunu önler.</span></div>');
    example($('#snorn', el), { k: 'v', v: 250 }, mkT, (r, o) => {
      if (r.k === 'v') return `<p>LM35’in OUT bacağında <b>${r.v} mV</b> ölçüldü. Sıcaklık kaç derece?</p>${o ? rows([['Bilgi', '1 °C = 10 mV'], ['Sıcaklık', `${r.v} / 10 = ${r.v / 10} °C`, 1]]) : ''}`;
      if (r.k === 'n') { const n = okuma(r.c); return `<p>LM35 bağlı A0’dan <b>${n}</b> okundu. Sıcaklık yaklaşık kaç derece?</p>${o ? rows([['Gerilim', `${n} × 5 / 1023 ≈ ${n2((n * 5) / 1023)} V`], ['Sıcaklık', `${n2((n * 5) / 1023)} × 100 ≈ ${r.c} °C`, 1]]) : ''}`; }
      if (r.k === 'd') { const y = YER[r.i]; return `<p><b>${y[0]}</b>. DHT11 mi, DHT22 mi?</p>${o ? `${rows([['Seçim', DH[y[1]][0], 1]])}<p>${y[2]}</p>` : ''}`; }
      const s = r.c > 30 ? 'Yanar' : r.c < 28 ? 'Söner' : r.y ? 'Yanık kalır' : 'Sönük kalır'; return `<p>Uyarı programında LED şu an <b>${r.y ? 'yanık' : 'sönük'}</b>. Sıcaklık <b>${r.c} °C</b> oldu. LED ne yapar?</p>${codeN('if (derece > 30) {\n  digitalWrite(13, HIGH);\n} else if (derece < 28) {\n  digitalWrite(13, LOW);\n}')}${o ? rows([[`${r.c} > 30`, r.c > 30 ? 'Doğru' : 'Yanlış'], [`${r.c} < 28`, r.c < 28 ? 'Doğru' : 'Yanlış'], ['LED', s, 1]]) : ''}`;
    });
    mountMcq($('#snsoru', el), tNext); mountTabs(el);
  },
};

/* ===================== Işık ve hareket ===================== */
const PA = {
  sur: ['Süre', 'Hareket bitince çıkışın kaç saniye <b>1</b> kalacağını ayarlar. Yaklaşık 3 saniye ile 5 dakika arası. Denerken en aza al.'],
  mes: ['Mesafe', 'Kaç metreden algılayacağını ayarlar. Yaklaşık 3 – 7 metre.'],
  H: ['H konumu', 'Hareket sürdükçe süre <b>yeniden başlar</b>, çıkış kesilmez. Lamba için bu seçilir.'],
  L: ['L konumu', 'Süre dolunca çıkış 0 olur. Sonra yeni hareketle yeniden 1 olur.'],
};
const mkH = () => { const k = pick(['b', 'p', 'i', 'b']); return k === 'b' ? { k, u: pick([0, 1]), g: pick([0, 1]) } : k === 'p' ? { k, n: pick([0, 100, 200, 400, 600, 800, 1000]) } : { k, n: pick([120, 220, 450, 800]), h: pick([0, 1]) }; };
const hNext = deckOf(() => [
  ...[1, 0].map((u) => () => [`Bu devrede ortam <b>kararınca</b> A0 sayısı ne olur?`, u ? 'Küçülür' : 'Büyür', [u ? 'Büyür' : 'Küçülür', 'Değişmez', 'Hep 512 olur'], u ? 'LDR’nin direnci artar, A0 5 V’tan uzaklaşır.' : 'LDR’nin direnci artar, üzerindeki gerilim büyür. A0 bu gerilimi okur.', ldrFig(u)]),
  () => ['Karanlıkta LED yanması gerekirken aydınlıkta yanıyor. Neresi ters olabilir?', 'Karşılaştırma işareti ya da LDR’nin yeri', ['USB kablosu', 'LED’in rengi', 'Baud hızı'], 'Programdaki < ile devredeki LDR’nin yeri birbirine uymalıdır.'],
  () => ['PIR sensörü neyi algılar?', 'Hareket eden sıcak canlıyı', ['Duran sandalyeyi', 'Sesin yüksekliğini', 'Odanın ışığını'], 'Kızılötesi ışımadaki değişimi algılar.', pirFig(1, 1)],
  () => ['PIR’e enerji verildi, hemen rastgele yanıp sönüyor. Ne yaparsın?', 'Yaklaşık 1 dakika beklerim', ['Sensörü değiştiririm', 'Direnç eklerim', 'Baud hızını artırırım'], 'Ortama alışması 30 – 60 saniye sürer.'],
  () => ['PIR’in çıkışı nasıl okunur?', 'digitalRead ile', ['analogRead ile', 'pulseIn ile', 'Kütüphaneyle'], 'Çıkış yalnız 0 ya da 1’dir.'],
  () => ['Merdiven lambası, kişi yürüdükçe hiç sönmesin. Jumper nerede olmalı?', 'H konumunda', ['L konumunda', 'Takılmamalı', 'Fark etmez'], 'H’de her hareket süreyi yeniden başlatır.', pirTime(1)],
  () => ['Lamba hareket bitince 4 dakika yanık kalıyor. Neyi ayarlarsın?', 'Süre ayarını', ['Mesafe ayarını', 'LDR’yi', 'USB’yi'], 'Süre ayarı azaltılır.', pirArka()],
  () => ['Gece lambası yalnız karanlıkta ve hareket varken yansın. Koşul nasıl yazılır?', '&& ile', ['|| ile', '! ile', 'for ile'], 'İki koşulun da doğru olması gerekir.'],
]);
export const PIR_TOPIC = {
  id: 'isik-hareket', title: 'Işık ve Hareket', short: 'LDR’nin yeri, PIR sensörü, gece lambası',
  html: tabs([['ldr', 'LDR'], ['pir', 'PIR'], ['cal', 'Çalıştır'], ['orn', 'Örnek'], ['soru', 'Alıştırma']], 'ih'),
  mount: (el) => {
    choose($('#ihldr', el), [['u', [['1', 'LDR üstte'], ['0', 'LDR altta']]], ['p', [['8', 'Karanlık'], ['85', 'Aydınlık']]]], ([u, p], g) => { const n = ldrN(+p, +u); return `<p>LDR’nin direnci ışıkta <b>azalır</b>. Okunan sayının artması ya da azalması LDR’nin <b>yerine</b> bağlıdır.</p>${g(0)}${g(1)}${fig(ldrFig(+u, n))}${rows([['LDR', `${ldrR(+p) > 1 ? `${num(Math.round(ldrR(+p)))} kΩ` : `${Math.round(ldrR(+p) * 1000)} Ω`}`], ['A0', n, 1]])}<p>${+u ? 'Karanlıkta sayı <b>küçülür</b>.' : 'Karanlıkta sayı <b>büyür</b>.'} Karanlıkta LED yakmak için:</p>${codeN(+u ? 'if (isik < 300)' : 'if (isik > 700)')}`; });
    $('#ihldr', el).insertAdjacentHTML('afterend', '<div class="warn"><b>Devre ile program uymalı</b>LDR’nin yerini değiştirirsen karşılaştırma işaretini de <b class="in">ters çevir</b>. Yoksa LED gündüz yanar.</div>');
    $('#ihpir', el).insertAdjacentHTML('beforebegin', `<p><b>PIR</b>, insan ve hayvanın yaydığı kızılötesi ışığın <b>değişimini</b> algılar. Çıkışı dijitaldir: hareket varsa 1, yoksa 0.</p>${fig(pirPin())}<h3>Ayarları</h3>`);
    choose($('#ihpir', el), [['a', Object.entries(PA).map(([k, v]) => [k, v[0]])]], ([a], g) => `${g(0)}${fig(pirArka(a))}<p>${PA[a][1]}</p>${a === 'H' || a === 'L' ? fig(pirTime(a === 'H')) : ''}`);
    $('#ihpir', el).insertAdjacentHTML('afterend', '<div class="note"><b>İlk dakika</b><span>Enerji verilince ortama alışması <b>30 – 60 saniye</b> sürer. Bu sürede kendiliğinden 1 verebilir.</span></div><div class="tip"><b>Nereye konur?</b><span>Kalorifer, klima ve güneş gören pencereye bakmasın. Hiç kıpırdamayan kişiyi algılamaz.</span></div>');
    const C = { lam: S_LAM, pir: S_PIR, say: S_PSAY, iki: S_IKI };
    $('#ihcal', el).insertAdjacentHTML('beforebegin', '<p><b>Çalıştır</b>’a bas, ışığı ve hareketi değiştir.</p>');
    mountRun($('#ihcal', el), { groups: [['k', [['lam', 'Kısılan lamba'], ['pir', 'Hareket'], ['say', 'Sayaç'], ['iki', 'Gece lambası']]]], src: ([k]) => C[k], mon: ([k]) => k !== 'iki',
      keys: ([k]) => (k === 'lam' ? [] : [[2, 'Önünden geç', 'Dur', 0]]), dials: ([k]) => (k === 'lam' || k === 'iki' ? [[14, 'Işık', 0, 100, k === 'iki' ? 10 : 50, isikAd, (p) => ldrN(p)]] : []),
      view: (c, [k]) => (k === 'lam' ? ldrFig(1, c.in(14), (c.pwm?.[3] || 0) / 255) : pirFig(c.in(2), k === 'say' ? c.in(2) : c.pins[13] || 0, k === 'iki' && c.in(14) < 300)), info: (c, [k]) => (k === 'iki' ? [['A0', c.in(14)], ['PIR', c.in(2) ? 1 : 0]] : []) });
    $('#ihcal', el).insertAdjacentHTML('afterend', '<div class="note"><b>Sayaçtaki eski değişkeni</b><span>Hareket sürerken PIR hep 1 verir. Program yalnız <b>0’dan 1’e geçişi</b> sayar, yoksa bir geçişi yüzlerce kez sayardı.</span></div>');
    example($('#ihorn', el), { k: 'b', u: 1, g: 1 }, mkH, (r, o) => {
      if (r.k === 'b') { const p = r.g ? 5 : 90, n = ldrN(p, r.u); return `<p>Ortam <b>${r.g ? 'karanlık' : 'çok aydınlık'}</b>. A0’dan okunan sayı 0’a mı, 1023’e mi yakındır?</p>${fig(ldrFig(r.u))}${o ? rows([['LDR’nin direnci', r.g ? 'Çok büyük' : 'Çok küçük'], ['A0’a yakın olan', (r.g === r.u) ? 'GND' : '5 V'], ['Sayı', `${n}, ${n < 512 ? '0’a' : '1023’e'} yakın`, 1]]) : ''}`; }
      if (r.k === 'p') { const a = Math.trunc(r.n / 4); return `<p>Kısılan lamba programında A0’dan <b>${r.n}</b> okundu. 3 numaralı pine hangi PWM değeri gider?</p>${codeN('analogWrite(3, 255 - isik / 4);')}${o ? `${rows([['isik / 4', `${r.n} / 4 = ${a}`], ['PWM', `255 − ${a} = ${255 - a}`, 1]])}<p>${255 - a > 170 ? 'Ortam karanlık, LED parlak yanar.' : 255 - a < 60 ? 'Ortam aydınlık, LED çok sönük yanar ya da yanmaz.' : 'LED orta parlaklıkta yanar.'}</p>` : ''}`; }
      const a = r.n < 300; return `<p>Gece lambası programında A0 <b>${r.n}</b>, PIR <b>${r.h}</b>. LED yanar mı?</p>${codeN('if (isik < 300 && hareket == HIGH)')}${o ? rows([[`${r.n} < 300`, a ? 'Doğru' : 'Yanlış'], ['hareket == HIGH', r.h ? 'Doğru' : 'Yanlış'], ['LED', a && r.h ? 'Yanar' : 'Yanmaz', 1]]) : ''}`;
    });
    mountMcq($('#ihsoru', el), hNext); mountTabs(el);
  },
};

/* ===================== Mesafe ===================== */
const suf = (cm) => Math.round((cm * 2) / 0.0343);
const MC = [5, 10, 20, 30, 50, 100, 150, 200];
const ENG = { duz: ['Düz ve sert', 'Ses dik döner. <b>En doğru</b> ölçüm budur.'], egik: ['Eğik', 'Ses başka yöne sekip geri dönmeyebilir. Uzak ya da hatalı okunur.'], yum: ['Yumuşak', 'Sünger ve kumaş sesi yutar. Yankı zayıf kalır.'], yak: ['2 cm’den yakın', 'Sensör bu kadar yakını ölçemez, yanlış sayı verir.'] };
const engFig = (k) => pic(320, 140, `<rect x="8" y="30" width="30" height="84" rx="4" fill="#1d5fa8" stroke="#0f3560" stroke-width="2"/>${[50, 92].map((y, i) => `<rect x="38" y="${y - 15}" width="20" height="30" fill="#c9ced1" stroke="${INK}" stroke-width="2"/>${tw(23, y + 6, i ? 'R' : 'T', 15, '#fff')}`).join('')}${k === 'yak' ? `<rect x="66" y="24" width="20" height="94" rx="3" fill="#a9825a" stroke="#5f4526" stroke-width="2"/>` : `${line('M64 50H216M207 43L216 50L207 57', OR, 3.5)}${k === 'duz' ? line('M216 92H66M75 85L66 92L75 99', BL, 3.5) : k === 'egik' ? line('M222 52L270 14M256 17L270 14L265 28', BL, 3.5) : line('M214 92H150M159 85L150 92L159 99', BL, 2).replace('<path', '<path stroke-dasharray="8 7"')}${k === 'egik' ? '<path d="M204 20L222 12L262 112L244 120Z" fill="#a9825a" stroke="#5f4526" stroke-width="2"/>' : `<rect x="222" y="24" width="${k === 'yum' ? 44 : 20}" height="94" rx="${k === 'yum' ? 16 : 3}" fill="${k === 'yum' ? '#e3c84b' : '#a9825a'}" stroke="#5f4526" stroke-width="2"/>`}`}`, `Engel: ${ENG[k][0]}`);
const mkM = () => { const k = pick(['s', 's', 'c', 'p', 'y']); return k === 'p' ? { k, c: pick([10, 20, 50, 80, 150]) } : k === 'y' ? { k, i: pick(['egik', 'yum', 'yak']) } : { k, c: pick(MC) }; };
const mNext = deckOf(() => [
  ...[0, 1].map(() => () => { const c = pick(MC); return [`Echo <b>${num(suf(c))} µs</b> boyunca 1 kaldı. Cisim kaç cm uzakta?`, `${c} cm`, wr(`${c} cm`, [`${c * 2} cm`, `${num(c / 2)} cm`, `${c + 15} cm`]), `${num(suf(c))} × 0,0343 / 2 ≈ ${c} cm.`, mesFig(c, { gizli: 1 })]; }),
  () => ['Hesapta neden 2’ye bölünür?', 'Ses gidip geri döndüğü için', ['İki sensör olduğu için', '5 V yarıya indiği için', 'Trig iki kez verildiği için'], 'Süre gidiş ve dönüşün toplamıdır.', mesFig(60, { gizli: 1 })],
  () => ['Trig ucunun görevi nedir?', 'Ses göndermeyi başlatmak', ['Yankıyı bildirmek', 'Sensörü beslemek', 'Sesi yükseltmek'], '10 µs’lik bir darbe yeter.', hcPin()],
  () => ['Echo ucu ne verir?', 'Sesin gidiş dönüş süresi kadar 1', ['Mesafeyi yazı olarak', 'Mesafeyle artan gerilim', 'Sürekli 0'], 'Bu süreyi pulseIn ölçer.'],
  () => ['Hangisinin mesafesi en zor ölçülür?', 'Sünger', ['Duvar', 'Karton kutu', 'Cam'], 'Yumuşak yüzey sesi yutar.', engFig('yum')],
  () => ['Ses 1 µs’de kaç cm yol alır?', '0,0343 cm', ['3,43 cm', '343 cm', '1 cm'], 'Sesin hızı yaklaşık 343 m/s’dir.'],
  () => ['Park sensöründe cisim yaklaştıkça ses neden sıklaşır?', 'delay süresi mesafeyle küçüldüğü için', ['Buzzer ısındığı için', 'Gerilim arttığı için', 'Trig kısaldığı için'], 'Bekleme cm ile hesaplanır.'],
  () => ['<code>pulseIn(8, HIGH)</code> ne ölçer?', '8 numaralı pinin 1 kaldığı süreyi', ['8 numaralı pinin gerilimini', '8 saniyedeki darbe sayısını', 'Sesin şiddetini'], 'Sonuç mikrosaniyedir.'],
]);
export const MES_TOPIC = {
  id: 'mesafe', title: 'Mesafe Ölçme', short: 'HC-SR04 ultrasonik sensör, park sensörü',
  html: tabs([['ned', 'Nedir?'], ['bag', 'Bağla'], ['cal', 'Çalıştır'], ['orn', 'Örnek'], ['soru', 'Alıştırma']], 'ms'),
  mount: (el) => {
    choose($('#msned', el), [['c', [['10', '10 cm'], ['50', '50 cm'], ['200', '200 cm']]]], ([c], g) => `<p>Sensör, duyulmayan bir ses gönderir ve <b>yankısını</b> bekler. Süre uzunsa cisim uzaktadır.</p>${g(0)}${fig(mesFig(+c))}${rows([['Gidiş dönüş süresi', `${num(suf(+c))} µs`], ['Mesafe', `${num(suf(+c))} × 0,0343 / 2 = ${c} cm`, 1]])}<p>Ses 1 µs’de <b>0,0343 cm</b> gider. Süre gidiş ile dönüşün toplamı olduğu için <b>2’ye</b> bölünür.</p>`);
    $('#msned', el).insertAdjacentHTML('afterend', `<h3>Engel nasıl olmalı?</h3><div id="mseng"></div>${rows([['Ölçtüğü', '2 – 400 cm'], ['Açısı', 'Yaklaşık 15°']])}`);
    choose($('#mseng', el), [['e', Object.entries(ENG).map(([k, v]) => [k, v[0]])]], ([k], g) => `${g(0)}${fig(engFig(k))}<p>${ENG[k][1]}</p>`);
    $('#msbag', el).innerHTML = `${fig(hcPin())}${rows([['Trig', 'Uno ses göndermeyi başlatır'], ['Echo', 'Sensör süreyi bildirir']])}<h3>Bir ölçüm</h3>${codeN(OLC.replace(/^ {2}/gm, ''))}<ol class="al-ol"><li>Trig <b>10 µs</b> boyunca 1 yapılır.</li><li><b>pulseIn</b>, Echo’nun 1 kaldığı süreyi ölçer.</li><li>Süre santimetreye çevrilir.</li></ol><div class="note"><b>Ölçümler arası</b><span>En az <b>60 ms</b> bekle. Yoksa önceki sesin yankısı karışır.</span></div>${more('Hazır kütüphane', `<p><b>NewPing</b> kütüphanesi hesabı kendi yapar. Yankı yoksa 0 verir.</p>${codeN('#include <NewPing.h>\n\nNewPing sonar(9, 8, 200);\n\nvoid setup() {\n  Serial.begin(9600);\n}\n\nvoid loop() {\n  Serial.println(sonar.ping_cm());\n  delay(500);\n}')}<p><b>200</b>, en uzak mesafedir.</p>`)}${more('Sıcaklığın etkisi', '<p>Ses sıcak havada daha hızlı gider: 0 °C’de yaklaşık 331 m/s, 20 °C’de 343 m/s, 35 °C’de 352 m/s. Yaz ile kış arasında sonuç birkaç santimetre kayabilir.</p>')}`;
    const C = { mes: S_MES, park: S_PARK, lcd: S_MLCD };
    $('#mscal', el).insertAdjacentHTML('beforebegin', '<p><b>Çalıştır</b>’a bas, cismi yaklaştırıp uzaklaştır.</p>');
    mountRun($('#mscal', el), { groups: [['k', [['mes', 'Mesafe'], ['park', 'Park sensörü'], ['lcd', 'LCD’li']]]], src: ([k]) => C[k], mon: ([k]) => k === 'mes', ses: ([k]) => k === 'park', dials: () => [['cm', 'Cisim', 2, 420, 60, (x) => (x > 400 ? 'menzil dışında' : `${x} cm`)]],
      view: (c, [k]) => `${mesFig(c.dial('Cisim'), { buz: k === 'park' && c.ton && c.dial('Cisim') < 100 })}${k === 'lcd' ? lcdFig(c.lcd) : ''}`, info: (c, [k]) => (k === 'park' ? [['Bekleme', `60 + ${c.dial('Cisim') > 400 ? 651 : c.dial('Cisim')} × 4 ms`]] : []) });
    $('#mscal', el).insertAdjacentHTML('afterend', '<div class="note"><b>Yankı dönmezse</b><span>Menzilde cisim yokken Echo uzun süre 1 kalır, ekranda <b>400’den büyük</b> bir sayı görünür. Bazı sensörler 0 verir. Bu sayıyı mesafe sanma.</span></div>');
    example($('#msorn', el), { k: 's', c: 20 }, mkM, (r, o) => {
      if (r.k === 's') return `<p>Echo süresi <b>${num(suf(r.c))} µs</b>. Cisim kaç cm uzakta?</p>${fig(mesFig(r.c, { gizli: !o }))}${o ? rows([['Sesin yolu', `${num(suf(r.c))} × 0,0343 ≈ ${r.c * 2} cm`], ['Mesafe', `${r.c * 2} / 2 = ${r.c} cm`, 1]]) : ''}`;
      if (r.k === 'c') return `<p>Cisim <b>${r.c} cm</b> uzakta. Ses toplam kaç cm yol gider?</p>${fig(mesFig(r.c))}${o ? rows([['Yol', `${r.c} + ${r.c} = ${r.c * 2} cm`, 1], ['Süre', `${r.c * 2} / 0,0343 ≈ ${num(suf(r.c))} µs`]]) : ''}`;
      if (r.k === 'p') return `<p>Park sensörü programında cisim <b>${r.c} cm</b> uzakta. Buzzer öter mi, kaç ms beklenir?</p>${codeN('if (cm < 100) {\n  tone(7, 1000, 60);\n}\ndelay(60 + cm * 4);')}${o ? rows([[`${r.c} < 100`, r.c < 100 ? 'Doğru, öter' : 'Yanlış, ötmez'], ['Bekleme', `60 + ${r.c * 4} = ${60 + r.c * 4} ms`, 1]]) : ''}`;
      return `<p>Sensör bu engelde yanlış ölçüyor. Neden?</p>${fig(engFig(r.i))}${o ? `${rows([['Engel', ENG[r.i][0], 1]])}<p>${ENG[r.i][1]}</p>` : ''}`;
    });
    mountMcq($('#mssoru', el), mNext); mountTabs(el);
  },
};
