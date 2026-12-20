// 11. sınıf 3.6 Haberleşme: türler (UART, I²C, SPI), Bluetooth, kızılötesi kumanda, RFID
import { $, num } from './util.js';
import { mountTabs, mountMcq } from './topics-b6.js';
import { rows } from './topics-diode.js';
import { pic, t, line, INK } from './topics-solder.js';
import { deckOf, tabs, choose, pick } from './topics-vam.js';
import { example } from './topics-guc.js';
import { codeN } from './topics-yukle.js';
import { mountRun, fig, PCB, BLK, tw, LC, KART, IRK, codeBox } from './topics-sim.js';
import { zig } from './topics-analog.js';
import { conn } from './topics-algi.js';
import { svFig } from './topics-mot.js';

const OR = '#e07b1f', BL = '#1f62a8', RED = '#c0392b', GR = '#1c8a4c', GY = '#8b949a', MOR = '#7a4bb5';
const wr = (c, a) => [...new Set(a.map(String))].filter((x) => x !== String(c)).slice(0, 3);
const more = (b, h) => `<details class="st"><summary><span style="flex:1">Ek bilgi: ${b}</span><span class="chev">›</span></summary>${h}</details>`;
const hex = (n) => n.toString(16).toUpperCase();
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
const kutu = (x, y, w, h, s, c = BLK, z = 15) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="6" fill="${c}" stroke="${INK}" stroke-width="1.5"/>${s ? tw(x + w / 2, y + h / 2 + z * 0.35, s, z, '#fff') : ''}`;
const ok = (x1, y, x2, c) => { const d = x2 > x1 ? -9 : 9; return line(`M${x1} ${y}H${x2}M${x2 + d} ${y - 7}L${x2} ${y}L${x2 + d} ${y + 7}`, c, 4); };
const led = (x, y, f, ad) => `${f ? `<circle cx="${x}" cy="${y}" r="24" fill="${LC.k}" opacity="${0.35 * f}"/>` : ''}<path d="M${x - 12} ${y + 12}V${y - 3}A12 12 0 0 1 ${x + 12} ${y - 3}V${y + 12}Z" fill="#fff"/><path d="M${x - 12} ${y + 12}V${y - 3}A12 12 0 0 1 ${x + 12} ${y - 3}V${y + 12}Z" fill="${LC.k}" fill-opacity="${f}" stroke="${INK}" stroke-width="2.5"/>${line(`M${x - 16} ${y + 12}H${x + 16}`, INK, 4)}${ad ? t(x, y + 34, ad, 'middle', 14) : ''}`;

/* ===================== Haberleşme türleri çizimleri ===================== */
const bitsOf = (n) => [0, 1, 2, 3, 4, 5, 6, 7].map((i) => n >> i & 1);
const yolFig = (k) => pic(320, 190, `${kutu(8, 14, 62, 162, 'Uno', PCB, 18)}${kutu(250, 14, 62, 162, 'Alıcı', '#3b444a', 17)}${k === 'par' ? bitsOf(65).map((b, i) => `${line(`M70 ${27 + i * 19.5}H250`, BL, 3)}<rect x="148" y="${18 + i * 19.5}" width="24" height="18" rx="4" fill="${b ? OR : '#dfe3e5'}"/>${t(160, 32 + i * 19.5, b, 'middle', 14)}`).join('') : `${line('M70 95H250', BL, 4)}${bitsOf(65).map((b, i) => `<rect x="${222 - i * 21}" y="84" width="19" height="22" rx="4" fill="${b ? OR : '#dfe3e5'}" stroke="${INK}"/>${t(231.5 - i * 21, 101, b, 'middle', 14)}`).join('')}${ok(120, 130, 200, OR)}`}`, k === 'par' ? 'Paralel: 8 bit 8 ayrı telden aynı anda gider' : 'Seri: 8 bit tek telden sırayla gider');
const TUR = {
  uart: ['UART', 'İki cihaz, <b>çapraz</b> bağlanan iki tel. Saat teli yoktur, bu yüzden iki tarafta da <b>aynı hız</b> yazılır.', [['Teller', 'TX, RX, GND'], ['Uno pinleri', '1 (TX), 0 (RX)'], ['Cihaz sayısı', 'Bir cihaz'], ['Örnek', 'Seri ekran, Bluetooth']]],
  i2c: ['I²C', 'Bütün cihazlar aynı iki tele bağlanır. Her cihazın bir <b>adresi</b> vardır.', [['Teller', 'SDA, SCL, GND'], ['Uno pinleri', 'A4 (SDA), A5 (SCL)'], ['Cihaz sayısı', 'Çok, adresleri farklı'], ['Örnek', 'LCD modülü, ivme sensörü']]],
  spi: ['SPI', 'En hızlısıdır. Üç tel ortaktır, her cihaza ayrıca bir <b>seçme teli</b> (SS) gider. SS’i <b>LOW</b> olan cihaz konuşur.', [['Teller', 'MOSI, MISO, SCK, SS'], ['Uno pinleri', '11, 12, 13 ve SS için seçilen pin'], ['Cihaz sayısı', 'Çok, her birine bir SS'], ['Örnek', 'RFID, SD kart']]],
};
export const turFig = (k, o = {}) => {
  if (k === 'uart') { const ters = o.ters; return pic(320, 170, `${kutu(8, 14, 96, 146, '', PCB)}${tw(56, 38, 'Uno', 17, '#fff')}${kutu(216, 14, 96, 146, '', '#3b444a')}${tw(264, 38, 'Modül', 17, '#fff')}${[['TX', 66], ['RX', 102], ['GND', 138]].map(([s, y]) => `${kutu(62, y - 14, 44, 28, s)}${kutu(214, y - 14, 44, 28, s)}`).join('')}${line(ters ? 'M106 66H214' : 'M106 66H130L190 102H214', OR, 4)}${line(ters ? 'M106 102H214' : 'M106 102H130L190 66H214', BL, 4)}${line('M106 138H214', BLK, 4)}`, ters ? 'TX TX’e, RX RX’e bağlanmış' : 'UART: TX karşı tarafın RX ucuna, RX karşı tarafın TX ucuna'); }
  if (k === 'i2c') return pic(320, 190, `${kutu(6, 12, 64, 92, '', PCB)}${tw(38, 34, 'Uno', 16, '#fff')}${kutu(24, 44, 46, 24, 'A4', BLK, 14)}${kutu(24, 74, 46, 24, 'A5', BLK, 14)}${line('M70 56H312', BL, 4)}${line('M70 86H312', OR, 4)}${t(78, 48, 'SDA', 'start', 14)}${t(78, 105, 'SCL', 'start', 14)}${[['LCD', '0x27', 134], ['İvme', '0x68', 206], ['OLED', '0x3C', 278]].map(([a, b, x]) => `${line(`M${x - 12} 56V126`, BL, 4)}${line(`M${x + 12} 86V126`, OR, 4)}<circle cx="${x - 12}" cy="56" r="5" fill="${BL}"/><circle cx="${x + 12}" cy="86" r="5" fill="${OR}"/>${kutu(x - 32, 126, 64, 56, '', '#3b444a')}${tw(x, 149, a, 15, '#fff')}${tw(x, 172, b, 14, '#ffd54a')}`).join('')}`, 'I²C: üç cihaz aynı SDA ve SCL tellerinde, adresleri 0x27, 0x68, 0x3C');
  const on = o.ss ?? 0; return pic(320, 206, `${kutu(6, 10, 66, 186, '', PCB)}${tw(39, 32, 'Uno', 16, '#fff')}${[['13', 'SCK', 52, OR], ['11', 'MOSI', 78, BL], ['12', 'MISO', 104, GR]].map(([p, s, y, c]) => `${kutu(38, y - 11, 34, 22, p, BLK, 13)}${line(`M72 ${y}H300`, c, 3.5)}${t(78, y - 5, s, 'start', 12)}`).join('')}${['10', '9'].map((p, i) => { const x = i ? 264 : 168, y = i ? 186 : 148, C = on === i ? RED : GY; return `${kutu(38, y - 11, 34, 22, p, BLK, 13)}${line(`M72 ${y}H${i ? `${x}V170` : x - 36}`, C, 4)}${t(78, y - 6, `SS ${on === i ? 'LOW' : 'HIGH'}`, 'start', 12)}${[[52, OR, -22], [78, BL, 0], [104, GR, 22]].map(([yy, c, d]) => `${line(`M${x + d} ${yy}V126`, c, 3)}<circle cx="${x + d}" cy="${yy}" r="4" fill="${c}"/>`).join('')}${kutu(x - 36, 126, 76, 44, '', on === i ? '#23603c' : '#8b949a')}${tw(x, 144, i ? 'SD kart' : 'RFID', 15, '#fff')}${tw(x, 163, on === i ? 'seçili' : 'bekliyor', 13, '#fff')}`; }).join('')}`, `SPI: SCK, MOSI, MISO ortak. ${on ? 'SD kart' : 'RFID'} seçili`);
};
// UART çerçevesi: başlama, 8 bit (önce küçük), bitiş
export const sigFig = (ch, gizli) => { const b = bitsOf(ch.charCodeAt(0)), L = [0, ...b, 1], X = (i) => 24 + i * 27.4; let d = `M8 44H24`; L.forEach((v, i) => { const y = v ? 44 : 96; d += `V${y}H${X(i + 1)}`; }); return pic(320, 148, `${L.map((v, i) => `<rect x="${X(i)}" y="36" width="27.4" height="68" fill="${i === 0 ? RED : i === 9 ? GR : BL}" opacity="${i % 2 ? 0.2 : 0.11}"/>${t(X(i) + 13.7, 126, gizli && i && i < 9 ? '?' : v, 'middle', 17)}`).join('')}${line(`${d}V44H314`, OR, 4)}${t(10, 24, 'başla', 'start', 14)}${t(161, 24, `8 bit${gizli ? '' : `, ${esc(ch)} harfi`}`, 'middle', 14)}${t(312, 24, 'bitir', 'end', 14)}`, `UART sinyali: başlama biti 0, veri bitleri ${b.join(' ')}, bitiş biti 1`); };

/* ===================== Bluetooth çizimleri ===================== */
export const btPin = () => conn(`<rect x="84" y="6" width="152" height="88" rx="5" fill="#1d5fa8" stroke="#0f3560" stroke-width="2"/><rect x="112" y="12" width="96" height="46" rx="3" fill="#c9ced1" stroke="${INK}" stroke-width="1.5"/>${t(160, 41, 'HC-05', 'middle', 18)}${tw(160, 78, 'Bluetooth', 15, '#fff')}${[106, 127, 149, 171, 193, 214].map((x, i) => `<rect x="${x - 4}" y="92" width="8" height="14" fill="#d9b24a" stroke="${INK}" stroke-width="1"/>${i === 0 || i === 5 ? '' : ''}`).join('')}`, [[127, 'VCC', '5 V', RED], [149, 'GND', 'GND', BLK], [171, 'TXD', 'Pin 10', OR], [193, 'RXD', 'Bölücü', BL]], 'HC-05: VCC 5 V’a, GND GND’ye, TXD 10 numaralı pine, RXD gerilim bölücüye. EN ve STATE boş');
export const bolFig = () => pic(320, 220, `${kutu(12, 10, 108, 34, 'Uno pin 11', PCB)}${line('M66 44V62', INK, 2.5)}${line(zig(66, 62), INK, 2.5)}${line('M66 98V128', INK, 2.5)}${line(zig(66, 128), INK, 2.5)}${line('M66 164V184M50 184H82M56 191H76M61 198H71', INK, 3)}${t(82, 86, '1 kΩ', 'start', 17)}${t(82, 152, '2 kΩ', 'start', 17)}${line('M66 113H204', OR, 4)}<circle cx="66" cy="113" r="5" fill="${OR}"/>${kutu(204, 94, 106, 38, 'HC-05 RXD', BL)}${t(130, 33, '5 V', 'start', 18)}${t(150, 104, '3,3 V', 'start', 17)}${t(92, 198, 'GND', 'start', 15)}`, 'Gerilim bölücü: 11 numaralı pinden 1 kiloohm, orta nokta RXD ucuna, 2 kiloohm GND’ye. 5 volt 3,3 volta iner');
// Telefon ekranı. gel: Uno'dan gelen yazı, git: son gönderilen, f: LED parlaklığı (undefined: yok)
export const telFig = (gel, git, f, ad) => { const L = gel.split('\n').filter((x, i, a) => x || i < a.length - 1).slice(-3); return pic(320, 196, `<rect x="8" y="6" width="150" height="184" rx="14" fill="#23282b"/><rect x="16" y="18" width="134" height="160" rx="4" fill="#fff"/>${kutu(16, 18, 134, 26, 'HC-05', BL, 14)}${git ? `<rect x="${142 - 22 - git.length * 10}" y="54" width="${git.length * 10 + 22}" height="28" rx="8" fill="#cfeedd"/>${t(131, 74, esc(git), 'end', 17)}` : ''}${L.map((s, i) => `<text x="24" y="${106 + i * 24}" font-size="16" font-weight="700" font-family="Consolas, monospace" fill="${INK}">${esc(s.slice(0, 13))}</text>`).join('')}${[0, 1, 2].map((i) => line(`M${170 + i * 11} ${78 - i * 7}Q${178 + i * 13} 92 ${170 + i * 11} ${106 + i * 7}`, BL, 4)).join('')}<rect x="212" y="66" width="96" height="46" rx="5" fill="#1d5fa8" stroke="#0f3560" stroke-width="2"/>${tw(260, 95, 'HC-05', 17, '#fff')}${f == null ? '' : led(260, 148, f, ad)}`, `Telefon ekranı${git ? `, gönderilen ${git}` : ''}${L.length ? `, gelen ${L.join(' / ')}` : ''}${f == null ? '' : f ? ', LED yanıyor' : ', LED sönük'}`); };

/* ===================== Kızılötesi çizimleri ===================== */
// no: basılan tuş (1–9, 0 yok), L: LED'ler [[parlaklık, ad]]
export const irFig = (no, L = [], o = {}) => pic(320, 168, `<rect x="10" y="4" width="76" height="160" rx="12" fill="#23282b"/>${Array.from({ length: 9 }, (_, i) => { const x = 28 + (i % 3) * 20, y = 46 + Math.floor(i / 3) * 28, q = no === i + 1; return `<circle cx="${x}" cy="${y}" r="${q ? 10.5 : 8.5}" fill="${q ? OR : '#e9ecee'}"/>${tw(x, y + 5, i + 1, 13, q ? '#fff' : INK)}`; }).join('')}${tw(48, 156, 'kumanda', 13, '#fff')}<rect x="38" y="0" width="20" height="10" rx="4" fill="${MOR}"/>${no ? `<path d="M92 24H176" fill="none" stroke="${MOR}" stroke-width="4" stroke-dasharray="9 7"/>` : ''}${o.engel ? `<rect x="126" y="4" width="14" height="60" rx="3" fill="#a9825a" stroke="#5f4526" stroke-width="2"/>` : ''}<rect x="182" y="4" width="40" height="46" rx="5" fill="#23282b"/><circle cx="202" cy="24" r="12" fill="#4a5258"/>${[190, 202, 214].map((x) => `<rect x="${x - 2.5}" y="50" width="5" height="18" fill="#c9ced1" stroke="${INK}"/>`).join('')}${t(232, 32, 'Alıcı', 'start', 15)}${no && !o.engel ? t(96, 92, `0x${hex(IRK[no - 1]).padStart(2, "0")}`, 'start', 22) : ''}${L.map(([f, ad], i) => led(L.length === 1 ? 240 : 146 + i * 62, 118, f, ad)).join('')}`, `Kumanda${no ? `, ${no} tuşuna basıldı${o.engel ? ', araya engel girdi' : `, kod 0x${hex(IRK[no - 1])}`}` : ''}${L.length ? `. ${L.map(([f, ad]) => `${ad} ${f ? 'yanıyor' : 'sönük'}`).join(', ')}` : ''}`);
const ALI = { vs: ['VS1838B', [['OUT', 'Pin 2', OR], ['GND', 'GND', BLK], ['VCC', '5 V', RED]]], ts: ['TSOP1738', [['GND', 'GND', BLK], ['VCC', '5 V', RED], ['OUT', 'Pin 2', OR]]], ky: ['Modül', [['−', 'GND', BLK], ['+', '5 V', RED], ['S', 'Pin 2', OR]]] };
export const irPin = (k = 'vs') => { const X = [136, 160, 184]; return conn(`${X.map((x) => `<rect x="${x - 4}" y="88" width="8" height="18" fill="#c9ced1" stroke="${INK}" stroke-width="1.5"/>`).join('')}${k === 'ky' ? '<rect x="104" y="4" width="112" height="88" rx="5" fill="#23282b" stroke="#000" stroke-width="2"/>' : '<rect x="118" y="6" width="84" height="84" rx="8" fill="#23282b" stroke="#000" stroke-width="2"/>'}<circle cx="160" cy="38" r="24" fill="#4a5258" stroke="#6b757b" stroke-width="2"/>${tw(160, 82, ALI[k][0], 15, '#fff')}`, ALI[k][1].map(([a, b, c], i) => [X[i], a, b, c]), `${ALI[k][0]} kızılötesi alıcı: ${ALI[k][1].map(([a, b]) => `${a} ${b}`).join(', ')}`); };

/* ===================== RFID çizimleri ===================== */
const RF = { spi: ['SPI', [['SDA', 'Pin 10', OR], ['SCK', 'Pin 13', BL], ['MOSI', 'Pin 11', OR], ['MISO', 'Pin 12', BL]], 0, '<b>SDA</b> yazan uç seçme ucudur (SS). Dört tel SPI hattını oluşturur.'], bes: ['Besleme', [['GND', 'GND', BLK], ['RST', 'Pin 9', OR], ['3.3V', '3,3 V', RED]], 5, '<b>IRQ</b> boş kalır. <b>RST</b> modülü baştan başlatır.'] };
export const rfPin = (k) => { const [, L, i0] = RF[k]; return conn(`<rect x="62" y="4" width="196" height="92" rx="5" fill="#1d5fa8" stroke="#0f3560" stroke-width="2"/><rect x="82" y="12" width="156" height="50" rx="8" fill="none" stroke="#cfd6d9" stroke-width="3"/><rect x="92" y="20" width="136" height="34" rx="6" fill="none" stroke="#cfd6d9" stroke-width="2"/>${tw(160, 43, 'RC522', 17, '#fff')}${Array.from({ length: 8 }, (_, i) => { const h = i >= i0 && i < i0 + L.length; return `<circle cx="${76 + i * 24}" cy="84" r="${h ? 7 : 5}" fill="${h ? '#ffd54a' : '#d9b24a'}" stroke="#4a3a10" stroke-width="${h ? 2.5 : 1}"/>`; }).join('')}${L.map((q, i) => line(`M${76 + (i0 + i) * 24} 90V106`, q[2], 5)).join('')}`, L.map(([a, b, c], i) => [76 + (i0 + i) * 24, a, b, c]), `RC522 ${RF[k][0]} uçları: ${L.map(([a, b]) => `${a} ${b}`).join(', ')}`); };
// k: okutulan kart (0, 1; −1 yok). d: sonuç yazısı
export const rfFig = (k, d, o = {}) => pic(320, 158, `<rect x="10" y="24" width="100" height="116" rx="6" fill="#1d5fa8" stroke="#0f3560" stroke-width="2"/><rect x="22" y="38" width="76" height="66" rx="8" fill="none" stroke="#cfd6d9" stroke-width="3"/><rect x="32" y="48" width="56" height="46" rx="6" fill="none" stroke="#cfd6d9" stroke-width="2"/>${tw(60, 128, 'RC522', 16, '#fff')}${k < 0 && !o.gizli ? '' : [0, 1, 2].map((i) => line(`M${118 + i * 11} ${66 - i * 7}Q${126 + i * 12} 80 ${118 + i * 11} ${94 + i * 7}`, BL, 4)).join('')}${k < 0 ? t(160, 84, 'Kart okut', 'start', 18) : `${k ? `<path d="M196 50A34 40 0 0 1 264 50L258 88A28 28 0 0 1 202 88Z" transform="translate(6 2)" fill="#2d62b5" stroke="${INK}" stroke-width="2.5"/><circle cx="236" cy="34" r="9" fill="#f7f6f1" stroke="${INK}" stroke-width="2"/>` : `<rect x="166" y="22" width="140" height="84" rx="9" fill="#fff" stroke="${INK}" stroke-width="2.5"/><rect x="180" y="42" width="26" height="20" rx="4" fill="#d9b24a"/>`}${k ? tw(236, 78, 'ID', 18, '#fff') : t(290, 92, 'ID', 'end', 18)}`}${d ? t(k < 0 ? 160 : 236, 140, d, k < 0 ? 'start' : 'middle', 17) : ''}`, `RFID okuyucu${k < 0 ? ', kart yok' : `, ${KART[k][0]} okutuldu`}${d ? `. ${d}` : ''}`);

/* ===================== Programlar ===================== */
const BT = '#include <SoftwareSerial.h>\n\nSoftwareSerial bt(10, 11);\n';
export const S_BAB = `${BT}
void setup() {
  pinMode(13, OUTPUT);
  bt.begin(9600);
}

void loop() {
  if (bt.available() > 0) {
    char gelen = bt.read();
    if (gelen == 'A') {
      digitalWrite(13, HIGH);
      bt.println("LED yandi");
    }
    if (gelen == 'B') {
      digitalWrite(13, LOW);
      bt.println("LED sondu");
    }
  }
}`;
export const S_BPW = `${BT}
void setup() {
  pinMode(3, OUTPUT);
  bt.begin(9600);
}

void loop() {
  if (bt.available() > 0) {
    String gelen = bt.readString();
    int guc = gelen.toInt();
    analogWrite(3, guc);
    bt.println(guc);
  }
}`;
export const S_BIS = `${BT}
void setup() {
  bt.begin(9600);
}

void loop() {
  float derece = analogRead(A0) * 500.0 / 1023;
  bt.print(derece);
  bt.println(" C");
  delay(2000);
}`;
const IR = '#include <IRremote.hpp>\n\nvoid setup() {\n  IrReceiver.begin(2);\n';
export const S_IRK = `${IR}  Serial.begin(9600);
}

void loop() {
  if (IrReceiver.decode()) {
    int kod = IrReceiver.decodedIRData.command;
    Serial.println(kod, HEX);
    delay(300);
    IrReceiver.resume();
  }
}`;
export const S_IRL = `${IR}  pinMode(4, OUTPUT);
  pinMode(5, OUTPUT);
  pinMode(6, OUTPUT);
}

void loop() {
  if (IrReceiver.decode()) {
    int kod = IrReceiver.decodedIRData.command;
    if (kod == 0x0C) digitalWrite(4, !digitalRead(4));
    if (kod == 0x18) digitalWrite(5, !digitalRead(5));
    if (kod == 0x5E) digitalWrite(6, !digitalRead(6));
    delay(300);
    IrReceiver.resume();
  }
}`;
const S_IRP = IR.replace('void setup', 'int guc = 100;\n\nvoid setup') + `  pinMode(5, OUTPUT);
  analogWrite(5, guc);
}

void loop() {
  if (IrReceiver.decode()) {
    int kod = IrReceiver.decodedIRData.command;
    if (kod == 0x18) guc += 50;
    if (kod == 0x52) guc -= 50;
    guc = constrain(guc, 0, 255);
    analogWrite(5, guc);
    delay(200);
    IrReceiver.resume();
  }
}`;
const RFB = (x = '') => `#include <SPI.h>\n#include <MFRC522.h>\n${x}\nMFRC522 okur(10, 9);\n`;
const RFS = '  SPI.begin();\n  okur.PCD_Init();\n}\n\nvoid loop() {\n  if (!okur.PICC_IsNewCardPresent()) return;\n  if (!okur.PICC_ReadCardSerial()) return;\n';
export const S_RFK = `${RFB()}
void setup() {
  Serial.begin(9600);
${RFS}  for (byte i = 0; i < 4; i++) {
    Serial.print(okur.uid.uidByte[i], HEX);
    Serial.print(" ");
  }
  Serial.println();
  okur.PICC_HaltA();
}`;
const GEC = `byte kapi[4] = {0x3C, 0x8A, 0x05, 0xB2};

bool gecerli() {
  for (byte i = 0; i < 4; i++) {
    if (okur.uid.uidByte[i] != kapi[i]) return false;
  }
  return true;
}
`;
export const S_RFG = `${RFB()}${GEC}
void setup() {
  Serial.begin(9600);
${RFS}  if (gecerli()) {
    Serial.println("Kart gecerli");
  } else {
    Serial.println("Kart kayitli degil");
  }
  okur.PICC_HaltA();
}`;
export const S_RFS = `${RFB('#include <Servo.h>\n')}Servo kol;
${GEC}
void setup() {
  kol.attach(6);
  kol.write(0);
${RFS}  if (gecerli()) {
    kol.write(90);
    delay(3000);
    kol.write(0);
  }
  okur.PICC_HaltA();
}`;

/* ===================== 1. Haberleşme türleri ===================== */
const mkT = () => { const k = pick(['h', 'h', 'a', 's', 'b', 'c']); return k === 'h' ? { k, n: pick([1, 10, 48, 96]), b: pick([9600, 115200]) } : k === 'a' ? { k, i: pick([0, 1, 2, 3]) } : k === 's' ? { k, n: pick([2, 3, 4, 5]) } : k === 'b' ? { k, ch: pick(['A', 'C', '5', 'a']) } : { k, t: pick([0, 1]) }; };
const HNG = [['Bir Uno’ya üç ayrı I²C sensörü bağlanacak. Kaç veri teli gerekir?', [['Ortak teller', 'SDA ve SCL'], ['Sonuç', '2 tel', 1]]], ['İki I²C cihazının adresi de <b>0x27</b>. Birlikte çalışır mı?', [['Adresler', 'Aynı'], ['Sonuç', 'Çalışmaz, birinin adresi değiştirilir', 1]]], ['Uno 9600 baud, modül 115200 baud ayarlı. Ne görünür?', [['Hızlar', 'Farklı'], ['Sonuç', 'Anlamsız işaretler', 1]]], ['Seri ekran ve modül aynı anda 0 ve 1 numaralı pinlerde. Program yüklenir mi?', [['0 ve 1', 'USB de bu pinleri kullanır'], ['Sonuç', 'Yükleme hata verir', 1]]]];
const sure = (n, b) => (n * 10 * 1000) / b;
const hNext = deckOf(() => [
  () => ['Bitler tek telden sırayla gidiyor. Buna ne denir?', 'Seri iletişim', ['Paralel iletişim', 'Analog iletişim', 'PWM'], 'Paralel iletişimde her bitin ayrı teli vardır.', yolFig('ser')],
  () => ['Bu bağlantıda ne yanlış?', 'TX ile RX çapraz olmalı', ['GND bağlanmamalı', 'Tel sayısı az', 'Hız düşük'], 'Birinin gönderdiğini öteki alır: TX, RX’e gider.', turFig('uart', { ters: 1 })],
  () => ['Uno’da I²C pinleri hangileridir?', 'A4 ve A5', ['0 ve 1', '11 ve 12', '2 ve 3'], 'SDA A4, SCL A5.', turFig('i2c')],
  () => ['I²C’de cihazlar birbirinden nasıl ayrılır?', 'Adresleriyle', ['Renkleriyle', 'Ayrı SS telleriyle', 'Baud hızlarıyla'], 'Aynı hatta iki cihazın adresi aynı olamaz.'],
  () => { const s = pick([0, 1]); return ['Şu an Uno hangi cihazla konuşuyor?', s ? 'SD kart' : 'RFID', [s ? 'RFID' : 'SD kart', 'İkisiyle birden', 'Hiçbiriyle'], 'SS’i LOW olan cihaz seçilidir.', turFig('spi', { ss: s })]; },
  () => ['UART’ta bir harf için kaç bit gönderilir?', '10', ['8', '1', '16'], '8 veri biti, 1 başlama, 1 bitiş.', sigFig('A', 1)],
  () => ['Saat teli olmayan hangisidir?', 'UART', ['I²C', 'SPI', 'Hepsinde vardır'], 'Bu yüzden iki tarafın hızı aynı yazılır.'],
  () => { const n = pick([2, 3, 4]); return [`SPI ile <b>${n} cihaz</b> bağlanacak. Kaç SS teli gerekir?`, String(n), wr(n, [1, n + 1, n + 3, 8]), 'Her cihazın ayrı seçme teli vardır.']; },
]);
export const HAB_TOPIC = {
  id: 'haberlesme', title: 'Haberleşme Türleri', short: 'Seri ve paralel, UART, I²C, SPI',
  html: tabs([['ned', 'Nedir?'], ['tur', 'Türler'], ['sin', 'Sinyal'], ['orn', 'Örnek'], ['soru', 'Alıştırma']], 'hb'),
  mount: (el) => {
    const Y = { ser: ['Seri', 'Bitler <b>tek telden sırayla</b> gider. Tel azdır, Arduino modüllerinin çoğu böyledir.'], par: ['Paralel', 'Her bitin <b>ayrı teli</b> vardır, hepsi aynı anda gider. Hızlıdır ama çok pin ister.'] };
    choose($('#hbned', el), [['k', Object.entries(Y).map(([k, v]) => [k, v[0]])]], ([k], g) => `<p>İki cihaz birbirine veriyi <b>0 ve 1</b> olarak gönderir.</p>${g(0)}${fig(yolFig(k))}<p>${Y[k][1]}</p>`);
    $('#hbned', el).insertAdjacentHTML('afterend', `<h3>Saat teli</h3>${rows([['Senkron', 'Saat teli vardır. Alıcı her biti saatle okur.'], ['Asenkron', 'Saat teli yoktur. İki tarafta aynı hız yazılır.']])}`);
    choose($('#hbtur', el), [['k', Object.entries(TUR).map(([k, v]) => [k, v[0]])]], ([k], g) => `${g(0)}${fig(turFig(k))}<p>${TUR[k][1]}</p>${rows(TUR[k][2])}`);
    $('#hbtur', el).insertAdjacentHTML('afterend', more('I²C adresini bulma', `<p>Cihazın adresini bilmiyorsan bu programı yükle, adres seri ekrana yazılır.</p>${codeBox('#include <Wire.h>\n\nvoid setup() {\n  Wire.begin();\n  Serial.begin(9600);\n  for (byte a = 1; a < 127; a++) {\n    Wire.beginTransmission(a);\n    if (Wire.endTransmission() == 0) {\n      Serial.print("0x");\n      Serial.println(a, HEX);\n    }\n  }\n}\n\nvoid loop() { }')}`));
    choose($('#hbsin', el), [['c', [['A', 'A'], ['B', 'B'], ['a', 'a'], ['5', '5']]]], ([c], g) => { const n = c.charCodeAt(0); return `<p>UART ile <b>bir harf</b> gönderilince telde bu sinyal oluşur.</p>${g(0)}${fig(sigFig(c))}${rows([['Harfin sayısı', n], ['İkilik', n.toString(2).padStart(8, '0')], ['Telde', 'Son bit önce gider'], ['Toplam', '1 + 8 + 1 = 10 bit', 1]])}`; });
    $('#hbsin', el).insertAdjacentHTML('afterend', '<p><b>Başlama biti</b> 0’dır, alıcıya verinin geldiğini bildirir. <b>Bitiş biti</b> 1’dir.</p><div class="note"><b>9600 baud</b><span>Saniyede 9600 bit demektir. Bir harf 10 bit olduğu için saniyede en çok <b>960 harf</b> gider.</span></div>');
    example($('#hborn', el), { k: 'h', n: 96, b: 9600 }, mkT, (r, o) => {
      if (r.k === 'h') return `<p><b>${r.n}</b> harf <b>${r.b}</b> baud ile gönderiliyor. Kaç ms sürer?</p>${o ? rows([['Bit', `${r.n} × 10 = ${num(r.n * 10)}`], ['Süre', `${r.n * 10} / ${r.b} saniye ≈ ${num(sure(r.n, r.b))} ms`, 1]]) : ''}`;
      if (r.k === 'a') return `<p>${HNG[r.i][0]}</p>${o ? rows(HNG[r.i][1]) : ''}`;
      if (r.k === 's') return `<p>Uno’ya SPI ile <b>${r.n}</b> cihaz bağlanacak. Uno’da kaç pin kullanılır?</p>${o ? rows([['Ortak', 'SCK, MOSI, MISO = 3'], ['Seçme', `${r.n} SS`], ['Toplam', `3 + ${r.n} = ${r.n + 3} pin`, 1]]) : ''}`;
      if (r.k === 'b') { const n = r.ch.charCodeAt(0); return `<p>Telde bu sinyal var. Hangi harf gönderildi? Harfin sayısı: A = 65, C = 67, 5 = 53, a = 97.</p>${fig(sigFig(r.ch, !o).replace(/harfi/, ''))}${o ? rows([['Ters çevrilmiş bitler', n.toString(2).padStart(8, '0')], ['Sayı', n], ['Harf', r.ch, 1]]) : ''}`; }
      return `<p>Modül takıldı. Bağlantı doğru mu?</p>${fig(turFig('uart', { ters: r.t }))}${o ? rows([['Uno TX', r.t ? 'Modülün TX ucunda' : 'Modülün RX ucunda'], ['Sonuç', r.t ? 'Yanlış, çapraz olmalı' : 'Doğru', 1]]) : ''}`;
    });
    mountMcq($('#hbsoru', el), hNext); mountTabs(el);
  },
};

/* ===================== 2. Bluetooth ===================== */
const mkB = () => { const k = pick(['g', 'p', 'r', 'h']); return k === 'g' ? { k, r: pick([[1, 2], [10, 20], [1, 1], [2.2, 3.3]]) } : k === 'p' ? { k, y: pick([0, 25, 50, 75, 100]) } : k === 'r' ? { k, c: pick(['A', 'a', 'B', 'AB']) } : { k, i: pick([0, 1, 2, 3]) }; };
const ARZ = [['Modülün LED’i <b>hızlı hızlı</b> yanıp sönüyor.', 'Besleniyor ama telefon bağlı değil. Uygulamadan <b>Bağlan</b>’a bas.'], ['Telefon bağlandı, harf gönderiliyor ama LED yanmıyor.', 'TXD ile RXD yer değişmiş olabilir. TXD 10’a gider.'], ['iPhone, HC-05’i listede göstermiyor.', 'HC-05 iPhone ile çalışmaz. Android telefon kullan.'], ['Telefona anlamsız işaretler geliyor.', 'Hız yanlış. HC-05’in hızı çoğunlukla <b>9600</b>’dür.']];
const bNext = deckOf(() => [
  () => ['HC-05’in TXD ucu nereye bağlanır?', 'SoftwareSerial’in RX pinine (10)', ['SoftwareSerial’in TX pinine (11)', '5 V’a', 'GND’ye'], 'TXD gönderir, Uno’nun alan pinine gider.', btPin()],
  () => ['RXD ucuna neden gerilim bölücü konur?', 'Uno 5 V verir, RXD 3,3 V’luktur', ['Veri hızlansın diye', 'Pil uzun gitsin diye', 'Ses azalsın diye'], '1 kΩ ve 2 kΩ, 5 V’u 3,3 V’a indirir.', bolFig()],
  () => ['Neden 0 ve 1 yerine 10 ve 11 kullanılır?', 'Program yüklenirken çakışmasın diye', ['Daha hızlı oldukları için', 'PWM oldukları için', 'Daha yakın oldukları için'], '0 ve 1 numaralı pinler USB’ye de bağlıdır.'],
  () => ['HC-05’in eşleşme şifresi çoğunlukla nedir?', '1234 ya da 0000', ['9600', '1111', 'Şifresi yoktur'], 'Şifre telefonla ilk eşleşmede sorulur.'],
  () => ['Telefondan küçük <b>a</b> gönderildi, program <code>\'A\'</code> bekliyor. Ne olur?', 'LED değişmez', ['LED yanar', 'LED söner', 'Program durur'], 'Büyük ve küçük harf farklıdır.', telFig('', 'a', 0)],
  () => ['Modülün LED’i hızlı yanıp sönüyor. Ne demektir?', 'Telefon henüz bağlı değil', ['Modül bozuk', 'Veri gidiyor', 'Gerilim yüksek'], 'Bağlanınca LED seyrek yanıp söner.'],
  () => ['<code>gelen.toInt()</code> ne yapar?', 'Yazıyı sayıya çevirir', ['Sayıyı yazıya çevirir', 'Yazıyı siler', 'Yazının uzunluğunu verir'], '"200" yazısı 200 sayısı olur.'],
]);
export const BT_TOPIC = {
  id: 'bluetooth', title: 'Bluetooth', short: 'HC-05, telefondan LED yakma, veri alma',
  html: tabs([['ned', 'Nedir?'], ['bag', 'Bağla'], ['cal', 'Çalıştır'], ['orn', 'Örnek'], ['soru', 'Alıştırma']], 'bt'),
  mount: (el) => {
    $('#btned', el).innerHTML = `${fig(telFig('LED yandi\n', 'A', 1, 'Pin 13'))}<p><b>HC-05</b> modülü telefonla Uno arasında kablosuz <b>UART</b> hattı kurar. Yaklaşık <b>10 metreden</b> çalışır.</p><h3>Telefonu bağla</h3><ol class="al-ol"><li>Telefonun Bluetooth’unu aç, <b>HC-05</b>’i bul.</li><li>Şifre sorunca <b>1234</b> ya da <b>0000</b> yaz.</li><li>Bir Bluetooth terminal uygulaması kur, HC-05’e bağlan.</li><li>Harf gönder.</li></ol><div class="note"><b>Android gerekir</b><span>HC-05 iPhone ile çalışmaz.</span></div>${rows([['LED hızlı yanıp söner', 'Bağlı değil'], ['LED seyrek yanıp söner', 'Bağlı']])}`;
    $('#btbag', el).innerHTML = `${fig(btPin())}<p><b>EN</b> ve <b>STATE</b> uçları boş kalır. Uçların sırası modülün arkasında yazar.</p><h3>RXD için gerilim bölücü</h3>${fig(bolFig())}<div class="warn"><b>RXD’ye 5 V verme</b>RXD ucu <b class="in">3,3 V</b> içindir. Araya 1 kΩ ve 2 kΩ koy.</div><h3>SoftwareSerial</h3>${codeN(`${BT}\n// 10: alan pin, 11: gönderen pin`)}<p>0 ve 1 numaralı pinler USB’ye aittir. <b>SoftwareSerial</b> iki başka pini seri hat yapar. Kütüphane Arduino ile birlikte gelir.</p>${more('2 kΩ yoksa', '<p>İki tane 1 kΩ direnci <b>seri</b> bağla. 10 kΩ ve 20 kΩ da olur, önemli olan oranın 1’e 2 olmasıdır.</p>')}`;
    const C = { ab: S_BAB, pw: S_BPW, is: S_BIS }; let son = '', sk = '';
    $('#btcal', el).insertAdjacentHTML('beforebegin', '<p><b>Çalıştır</b>’a bas, telefondan gönder.</p>');
    mountRun($('#btcal', el), { groups: [['k', [['ab', 'LED'], ['pw', 'Parlaklık'], ['is', 'Sıcaklık']]]], src: ([k]) => C[k], send: ([k]) => ({ ab: ['A', 'B', 'a'], pw: ['0', '40', '255'], is: [] }[k]), dials: ([k]) => (k === 'is' ? [[14, 'Sıcaklık', 0, 50, 24, (x) => `${x} °C`, (x) => (x * 10.23) / 5]] : []),
      view: (c, [k]) => { if (k !== sk) { son = ''; sk = k; } if (c.rx) son = c.rx.slice(-3); return telFig(c.tel || '', k === 'is' ? '' : k === 'ab' ? son.slice(-1) : son, k === 'is' ? undefined : k === 'ab' ? c.pins[13] || 0 : (c.pwm?.[3] || 0) / 255, k === 'ab' ? 'Pin 13' : `PWM ${c.pwm?.[3] || 0}`); } });
    $('#btcal', el).insertAdjacentHTML('afterend', '<div class="note"><b>readString bekler</b><span>Gerçek kartta yazının bittiğini anlamak için yaklaşık <b>1 saniye</b> bekler. Parlaklık bu yüzden biraz geç değişir.</span></div>');
    example($('#btorn', el), { k: 'r', c: 'A' }, mkB, (r, o) => {
      if (r.k === 'g') { const [a, b] = r.r, v = (5 * b) / (a + b), iyi = v > 2.6 && v < 3.6; return `<p>RXD için <b>${num(a)} kΩ</b> ve GND tarafında <b>${num(b)} kΩ</b> kullanıldı. RXD’ye kaç volt gider?</p>${o ? `${rows([['Gerilim', `5 × ${num(b)} / ${num(a + b)} ≈ ${num(v)} V`, 1]])}<p>${iyi ? 'Uygundur, 3,3 V’a yakın.' : 'Düşüktür. Modül bazı bitleri kaçırabilir.'}</p>` : ''}`; }
      if (r.k === 'p') { const n = Math.round((255 * r.y) / 100); return `<p>LED <b>%${r.y}</b> parlak olsun. Telefondan hangi sayı gönderilir?</p>${o ? `${fig(telFig(`${n}\n`, String(n), r.y / 100, `%${r.y}`))}${rows([['Sayı', `255 × ${r.y} / 100 ≈ ${n}`, 1]])}` : ''}`; }
      if (r.k === 'r') { const y = r.c === 'A' || (r.c === 'a' ? 0 : 0), s = r.c === 'A' ? 'Yanar' : r.c === 'a' ? 'Sönük kalır' : r.c === 'B' ? 'Sönük kalır' : 'Önce yanar, hemen söner'; return `<p>LED sönükken telefondan <b>${r.c}</b> gönderildi. LED ne yapar?</p>${codeN('char gelen = bt.read();\nif (gelen == \'A\') digitalWrite(13, HIGH);\nif (gelen == \'B\') digitalWrite(13, LOW);')}${o ? `${fig(telFig('', r.c, y ? 1 : 0, 'Pin 13'))}${rows([['LED', s, 1]])}${r.c === 'a' ? '<p>Program büyük A bekliyor.</p>' : ''}` : ''}`; }
      return `<p>${ARZ[r.i][0]} Ne yaparsın?</p>${o ? `<div class="note"><span>${ARZ[r.i][1]}</span></div>` : ''}`;
    });
    mountMcq($('#btsoru', el), bNext); mountTabs(el);
  },
};

/* ===================== 3. Kızılötesi kumanda ===================== */
const mkI = () => { const k = pick(['t', 't', 'k', 'h', 'p']); return k === 't' ? { k, n: pick([1, 2, 3, 4]), b: pick([1, 2, 3]) } : k === 'k' ? { k, n: pick([1, 2, 3, 5, 8]) } : k === 'h' ? { k, n: pick([1, 2, 3, 4, 5, 6, 7, 8, 9]) } : { k, g: pick([100, 150, 200, 230]), n: pick([2, 8]) }; };
const iNext = deckOf(() => [
  () => ['Kumandanın her tuşu ne gönderir?', 'Farklı bir kod', ['Farklı bir renk', 'Aynı sinyali', 'Farklı bir gerilim'], 'Program kodu karşılaştırıp hangi tuş olduğunu bulur.', irFig(5)],
  () => ['Kumanda çalışıyor mu, nasıl anlarsın?', 'Telefon kamerasıyla LED’ine bakarım', ['Gözümle LED’ine bakarım', 'Sesini dinlerim', 'Pilini tadarım'], 'Kızılötesi ışığı göz görmez, çoğu kamera görür.'],
  () => ['Araya karton girince alıcı neden algılamaz?', 'Kızılötesi bir ışıktır, kartondan geçmez', ['Karton elektriği keser', 'Kod değişir', 'Pil biter'], 'Kumanda ile alıcı birbirini görmelidir.', irFig(1, [], { engel: 1 })],
  () => ['Yeni bir tuş kodu almak için hangi satır gerekir?', '<code>IrReceiver.resume();</code>', ['<code>Serial.begin(9600);</code>', '<code>pinMode(2, INPUT);</code>', '<code>delay(1000);</code>'], 'Bu satır yoksa yalnız ilk tuş okunur.'],
  () => ['Başka bir kumanda kullanacaksın. İlk ne yaparsın?', 'Tuşların kodlarını okurum', ['Alıcıyı değiştiririm', 'Direnç eklerim', 'Kartı değiştiririm'], 'Her kumandanın kodları farklıdır.'],
  () => ['Alıcı modülleri hangi frekanstaki ışığı seçer?', '38 kHz', ['50 Hz', '9600 Hz', '2,4 GHz'], 'Böylece güneş ve lamba ışığı karışmaz.'],
  () => ['<code>digitalWrite(4, !digitalRead(4));</code> ne yapar?', 'LED yanıksa söndürür, sönükse yakar', ['LED’i hep yakar', 'LED’i hep söndürür', 'LED’i kısar'], '! işareti tersini alır.'],
]);
export const IR_TOPIC = {
  id: 'kizilotesi', title: 'Kızılötesi Kumanda', short: 'Tuş kodu okuma, kumandayla LED',
  html: tabs([['ned', 'Nedir?'], ['bag', 'Bağla'], ['cal', 'Çalıştır'], ['orn', 'Örnek'], ['soru', 'Alıştırma']], 'iy'),
  mount: (el) => {
    choose($('#iyned', el), [['n', [['1', '1'], ['2', '2'], ['5', '5'], ['e', 'Araya engel']]]], ([n], g) => `<p>Kumanda, gözün görmediği <b>kızılötesi ışıkla</b> haber gönderir. Her tuşun ayrı bir <b>kodu</b> vardır.</p>${g(0)}${fig(n === 'e' ? irFig(1, [], { engel: 1 }) : irFig(+n))}<p>${n === 'e' ? 'Işık kartondan geçmez, alıcı bir şey almaz.' : `Alıcı <b>0x${hex(IRK[n - 1]).padStart(2, "0")}</b> kodunu alır.`}</p>`);
    $('#iyned', el).insertAdjacentHTML('afterend', `${rows([['Uzaklık', 'Yaklaşık 5 – 10 m'], ['Yanıp sönme hızı', '38 kHz']])}<div class="tip"><b>Kumanda çalışıyor mu?</b><span>LED’ine telefon kamerasıyla bak, tuşa bas. Kamerada mor bir ışık görünür.</span></div>${more('Neden 38 kHz?', '<p>Güneş ve lambalar da kızılötesi yayar. Alıcı yalnız saniyede <b>38.000</b> kez yanıp sönen ışığı alır, ötekileri eler.</p>')}`);
    choose($('#iybag', el), [['k', Object.entries(ALI).map(([k, v]) => [k, v[0]])]], ([k], g) => `${g(0)}${fig(irPin(k))}<p>${k === 'ky' ? 'Modüllerde uçların yanında harfler yazar, ona göre bağla.' : 'Yuvarlak göz sana bakarken bacakların sırası böyledir.'}</p>`);
    $('#iybag', el).insertAdjacentHTML('afterend', `<div class="warn"><b>Sıra modele göre değişir</b>Üstündeki yazıya bak. Ters bağlanan alıcı <b class="in">ısınıp bozulur</b>.</div><h3>Kütüphane</h3><p>Kütüphane yöneticisinden <b>IRremote</b> kurulur.</p>${codeN('#include <IRremote.hpp>\nIrReceiver.begin(2);')}${more('Eski programlar çalışmıyor', '<p>Kitaplarda ve internette <b>irrecv</b>, <b>decode_results</b> ve <b>results.value</b> ile yazılmış programlar vardır. Bunlar kütüphanenin <b>eski sürümü</b> içindir, yeni sürümde hata verir.</p><p>Eski kodlar da farklı görünür. Örneğin eski programdaki <b>0xFF30CF</b>, yenide <b>0x0C</b> olarak okunur.</p>')}${more('3 ve 11 numaralı pinler', '<p>IRremote çalışırken 3 ve 11 numaralı pinlerde <b>analogWrite</b> çalışmaz, <b>tone</b> da kullanılamaz. Parlaklık için 5, 6, 9 ya da 10’u kullan.</p>')}`);
    const C = { kod: S_IRK, led: S_IRL, par: S_IRP }, T3 = [['1', '2', '3'], ['4', '5', '6'], ['7', '8', '9']]; T3.ad = 'Kumanda tuşları';
    $('#iycal', el).insertAdjacentHTML('beforebegin', '<p><b>Çalıştır</b>’a bas, kumandanın tuşlarına dokun.</p>');
    mountRun($('#iycal', el), { groups: [['k', [['kod', 'Tuş kodu'], ['led', 'Üç LED'], ['par', 'Parlaklık']]]], src: ([k]) => C[k], pad: () => T3, mon: ([k]) => k === 'kod',
      view: (c, [k]) => irFig(IRK.indexOf(c.ir) + 1, k === 'led' ? [4, 5, 6].map((p) => [c.pins[p] || 0, `Pin ${p}`]) : k === 'par' ? [[(c.pwm?.[5] || 0) / 255, `PWM ${c.pwm?.[5] || 0}`]] : []) });
    $('#iycal', el).insertAdjacentHTML('afterend', `${rows([['Üç LED', '1, 2 ve 3 tuşları'], ['Parlaklık', '2 artırır, 8 azaltır']])}<div class="note"><b>Kendi kumandan</b><span>Önce <b>Tuş kodu</b> programını yükle, tuşların kodlarını yaz. Sonra programdaki sayıları bunlarla değiştir.</span></div>`);
    example($('#iyorn', el), { k: 't', n: 1, b: 1 }, mkI, (r, o) => {
      if (r.k === 't') { const L = r.n <= 3 ? r.n : 0, s = L ? (r.b % 2 ? 'Yanar' : 'Söner') : 'Değişmez'; return `<p>Üç LED programında bütün LED’ler sönük. <b>${r.n}</b> tuşuna <b>${r.b}</b> kez basıldı. Ne görünür?</p>${o ? `${fig(irFig(r.n, [4, 5, 6].map((p, i) => [L === i + 1 && r.b % 2 ? 1 : 0, `Pin ${p}`])))}${rows(L ? [['Her basış', 'LED’i tersine çevirir'], [`Pin ${3 + r.n}`, `${r.b} basıştan sonra ${r.b % 2 ? 'yanık' : 'sönük'}`, 1]] : [['0x08', 'Programda yok'], ['LED’ler', s, 1]])}` : ''}`; }
      if (r.k === 'k') return `<p>Seri ekranda <b>${hex(IRK[r.n - 1])}</b> yazdı. Bu tuşla 4 numaralı LED’i yakan satır nasıl yazılır?</p>${o ? codeN(`if (kod == 0x${hex(IRK[r.n - 1])}) digitalWrite(4, HIGH);`) : ''}`;
      if (r.k === 'h') { const v = IRK[r.n - 1]; return `<p>Tuşun kodu <b>0x${hex(v)}</b>. Bu sayı onlukta kaçtır?</p>${o ? rows([['Hesap', `${v >> 4} × 16 + ${v & 15}`], ['Onluk', v, 1]]) : ''}`; }
      const a = Math.min(255, Math.max(0, r.g + (r.n === 2 ? 50 : -50))); return `<p>Parlaklık programında <b>guc ${r.g}</b>. <b>${r.n}</b> tuşuna basıldı. Yeni değer kaç olur?</p>${codeN('if (kod == 0x18) guc += 50;\nif (kod == 0x52) guc -= 50;\nguc = constrain(guc, 0, 255);')}${o ? rows([['Hesap', `${r.g} ${r.n === 2 ? '+' : '−'} 50 = ${r.n === 2 ? r.g + 50 : r.g - 50}`], ['guc', `${a}${r.g + 50 > 255 && r.n === 2 ? ', en çok 255 olabilir' : ''}`, 1]]) : ''}`;
    });
    mountMcq($('#iysoru', el), iNext); mountTabs(el);
  },
};

/* ===================== 4. RFID ===================== */
const ID = (k) => KART[k][1].map((x) => hex(x)).join(' ');
const mkR = () => { const k = pick(['g', 'g', 'y', 'h', 's']); return k === 'g' ? { k, d: pick([-1, 0, 1, 2, 3]) } : k === 'y' ? { k, v: [0, 0, 0, 0].map(() => pick([3, 7, 12, 60, 138, 178, 255])) } : k === 'h' ? { k, v: pick([60, 138, 178, 145, 77]) } : { k, i: pick([0, 1, 2]) }; };
const RS = [['Kart okunmuyor, modülün LED’i yanık. 3.3V yerine 5V ucuna takılmış.', 'Modül 3,3 V ile çalışır. 5 V onu bozar, hemen çıkar.'], ['13 numaralı pine uyarı LED’i bağlandı, okuyucu bozuldu.', '13, SPI’nin saat hattıdır. LED’i başka pine al.'], ['Servo 9 numaralı pinde, okuyucunun RST ucu da 9’da.', 'Aynı pin iki iş yapamaz. Servoyu 6’ya al.']];
const rNext = deckOf(() => [
  () => ['Karttaki çip elektriği nereden alır?', 'Okuyucunun manyetik alanından', ['İçindeki pilden', 'Elin ısısından', 'Güneşten'], 'Kartın içinde anten ve çip vardır, pil yoktur.', rfFig(0)],
  () => ['RC522 hangi gerilimle beslenir?', '3,3 V', ['5 V', '12 V', '9 V'], '5 V modüle zarar verir.', rfPin('bes')],
  () => ['RC522, Uno ile hangi yolla haberleşir?', 'SPI', ['UART', 'I²C', 'PWM'], '10, 11, 12 ve 13 numaralı pinler kullanılır.', rfPin('spi')],
  () => ['Kapı programında kart nasıl tanınır?', 'Kimliğin 4 sayısı tek tek karşılaştırılır', ['Rengine bakılır', 'Ağırlığı ölçülür', 'Yalnız ilk sayıya bakılır'], 'Dördü de aynıysa kart geçerlidir.'],
  () => ['Kimliğin 3. sayısı 0x05. Ekranda nasıl görünür?', '5', ['05', '50', '0x05'], 'print, baştaki 0’ı yazmaz.'],
  () => ['Araya karton konursa kart okunur mu?', 'Evet, radyo dalgası kartondan geçer', ['Hayır, ışık geçmez', 'Yalnız karanlıkta', 'Yalnız beyaz kart'], 'Metal araya girerse okunmaz.'],
  () => ['<code>PICC_IsNewCardPresent()</code> neyi sorar?', 'Yeni kart yaklaştı mı', ['Kart geçerli mi', 'Kapı açık mı', 'Modül sıcak mı'], 'Kart yoksa return ile loop baştan başlar.'],
]);
export const RF_TOPIC = {
  id: 'rfid', title: 'RFID Kart', short: 'RC522, kart kimliği okuma, kartlı kapı',
  html: tabs([['ned', 'Nedir?'], ['bag', 'Bağla'], ['cal', 'Çalıştır'], ['orn', 'Örnek'], ['soru', 'Alıştırma']], 'rf'),
  mount: (el) => {
    choose($('#rfned', el), [['k', KART.map((v, i) => [String(i), v[0]])]], ([k], g) => `<p>Kartın içinde bir <b>çip</b> ve <b>anten</b> vardır, pil yoktur. Okuyucuya yaklaşınca gücünü <b>radyo dalgasından</b> alır ve kimliğini gönderir.</p>${g(0)}${fig(rfFig(+k, ID(+k)))}${rows([['Kimlik', ID(+k), 1], ['Uzunluk', '4 sayı (4 bayt)'], ['Uzaklık', 'Birkaç santimetre'], ['Frekans', '13,56 MHz']])}`);
    $('#rfned', el).insertAdjacentHTML('afterend', '<p>Kâğıt, plastik ve cüzdan okumayı engellemez. <b>Metal</b> engeller.</p><div class="note"><b>Güvenlik</b><span>Kimlik kopyalanabilir. Bu devre öğrenmek içindir, evinin kapısında kullanma.</span></div>');
    choose($('#rfbag', el), [['k', Object.entries(RF).map(([k, v]) => [k, v[0]])]], ([k], g) => `${g(0)}${fig(rfPin(k))}<p>${RF[k][3]}</p>`);
    $('#rfbag', el).insertAdjacentHTML('afterend', `<div class="warn"><b>5 V verme</b>Modülün besleme ucunu Uno’nun <b class="in">3.3V</b> pinine tak.</div><div class="note"><b>Dolu pinler</b><span>9, 10, 11, 12 ve 13 bu modülündür. LED, buzzer ve servo için <b>2 – 8</b> arasını kullan.</span></div><p>Kütüphane yöneticisinden <b>MFRC522</b> kurulur. <b>SPI</b> Arduino ile birlikte gelir.</p>`);
    const C = { kim: S_RFK, gec: S_RFG, kap: S_RFS }, P2 = [KART.map((x) => x[0])]; P2.ad = 'Okutulacak kartlar';
    $('#rfcal', el).insertAdjacentHTML('beforebegin', '<p><b>Çalıştır</b>’a bas, kart okut.</p>');
    mountRun($('#rfcal', el), { groups: [['k', [['kim', 'Kimlik oku'], ['gec', 'Geçerli mi?'], ['kap', 'Kartlı kapı']]]], src: ([k]) => C[k], pad: () => P2, mon: ([k]) => k !== 'kap', view: (c, [k]) => `${rfFig(c.kart ?? -1, c.kart >= 0 ? ID(c.kart) : '')}${k === 'kap' ? svFig(c.srv?.a ?? 0, c) : ''}` });
    $('#rfcal', el).insertAdjacentHTML('afterend', '<div class="note"><b>Kendi kartın</b><span>Önce <b>Kimlik oku</b> programıyla kartının dört sayısını öğren. Sonra <b>kapi</b> dizisine başına 0x koyarak yaz.</span></div>');
    example($('#rforn', el), { k: 'g', d: 3 }, mkR, (r, o) => {
      if (r.k === 'g') { const a = KART[0][1], b = a.map((x, i) => (i === r.d ? x ^ 0x11 : x)); return `<p>Kayıtlı kart <b>${a.map(hex).join(' ')}</b>. Okunan kart <b>${b.map(hex).join(' ')}</b>. Kapı açılır mı?</p>${o ? `${rows([...a.map((x, i) => [`${i + 1}. sayı`, `${hex(b[i])} ${x === b[i] ? '= aynı' : '≠ farklı'}`]).slice(0, r.d < 0 ? 4 : r.d + 1), ['Kapı', r.d < 0 ? 'Açılır' : 'Açılmaz', 1]])}${r.d < 0 ? '' : '<p>İlk farklı sayıda kontrol biter.</p>'}` : ''}`; }
      if (r.k === 'y') return `<p>Seri ekranda kimlik <b>${r.v.map(hex).join(' ')}</b>. Programa nasıl yazılır?</p>${o ? `${codeN(`byte kapi[4] = {${r.v.map((x) => `0x${hex(x).padStart(2, '0')}`).join(', ')}};`)}<p>Her sayının başına <b>0x</b> konur.</p>` : ''}`;
      if (r.k === 'h') return `<p>Kimliğin ilk sayısı <b>0x${hex(r.v)}</b>. Onlukta kaçtır?</p>${o ? rows([['Hesap', `${r.v >> 4} × 16 + ${r.v & 15}`], ['Onluk', r.v, 1]]) : ''}`;
      return `<p>${RS[r.i][0]} Ne yaparsın?</p>${o ? `<div class="note"><span>${RS[r.i][1]}</span></div>` : ''}`;
    });
    mountMcq($('#rfsoru', el), rNext); mountTabs(el);
  },
};
