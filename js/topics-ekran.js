// 11. sınıf 3.1 Kütüphane, 3.2 Tuş takımı ve 3.3 LCD ekran
import { $, $$ } from './util.js';
import { mountTabs, mountMcq } from './topics-b6.js';
import { rows } from './topics-diode.js';
import { pic, t, line, INK, stepper, bindStep } from './topics-solder.js';
import { deckOf, tabs, choose, pick } from './topics-vam.js';
import { example } from './topics-guc.js';
import { codeN, menu } from './topics-yukle.js';
import { mountRun, fig, PCB, BLK, tw } from './topics-sim.js';

const OR = '#e07b1f', BL = '#1f62a8', RED = '#c0392b', GR = '#1c8a4c';
const wr = (c, a) => [...new Set(a.map(String))].filter((x) => x !== String(c)).slice(0, 3);
const mix = (a) => a.sort(() => Math.random() - 0.5);
const more = (b, h) => `<details class="st"><summary><span style="flex:1">Ek bilgi: ${b}</span><span class="chev">›</span></summary>${h}</details>`;
const steps = (P, L, label) => { const go = (i, f) => { P.innerHTML = stepper(L, i, (n) => L[n][3](), label); bindStep(P, i, L.length, go); if (f) $(f, P).focus({ preventScroll: true }); }; go(0); };

/* ===================== LCD çizimi ===================== */
const codes = (s) => (Array.isArray(s) ? s : [...new TextEncoder().encode(s)]);
// Durağan ekran: iki satır yazı ya da kod dizisi
export const L2 = (a = '', b = '', ch = {}) => ({ mem: [codes(a), codes(b)], sh: 0, ch, bl: 1 });
// Karakter belleği: ASCII, 223 derece, 161–222 yarım katakana (Türkçe harfler bu yüzden bozuk çıkar)
const glyph = (k) => (k > 32 && k < 126 ? { '<': '&lt;', '&': '&amp;' }[String.fromCharCode(k)] || String.fromCharCode(k) : k === 223 ? '°' : k > 160 && k < 224 ? String.fromCharCode(0xff61 + k - 161) : k > 223 ? '¤' : '');
// l: lcd durumu, null ise ekran başlatılmamış. con: 0 silik, 2 fazla karşıtlık. hot: [sütun, satır] çerçeveli kutu
export const lcdFig = (l, { con = 1, hot } = {}) => {
  const X = (i) => 21 + i * 17.4, on = !l || l.bl;
  const cell = (r, i) => {
    const x = X(i), y = 34 + r * 31, k = l?.mem[r][(i + l.sh) % 40], C = '#f2f7ff';
    let g = '';
    if (con === 2 || (!l && r === 0)) g = `<rect x="${x + 1.5}" y="${y + 2}" width="13.500" height="24" fill="${C}" opacity="${con === 2 ? 0.6 : 0.85}"/>`;
    if (k < 8 && l.ch[k]) g += l.ch[k].map((b, j) => [4, 3, 2, 1, 0].map((q, n) => (b >> q & 1 ? `<rect x="${(x + 1.6 + n * 2.7).toFixed(1)}" y="${y + 2 + j * 3}" width="2.500" height="2.800" fill="${C}"/>` : '')).join('')).join('');
    else if (k != null) g += `<text x="${x + 8.25}" y="${y + 21}" font-size="20" font-weight="700" font-family="Consolas, monospace" fill="${C}" text-anchor="middle">${glyph(k)}</text>`;
    return `<rect x="${x}" y="${y}" width="16.500" height="28" rx="1.500" fill="${on ? '#1a3fa6' : '#0e1c46'}"/><g opacity="${con === 0 ? 0.08 : on ? 1 : 0.35}">${g}</g>`;
  };
  return pic(320, 128, `<rect x="4" y="4" width="312" height="120" rx="6" fill="#23603c" stroke="#123a22" stroke-width="2"/>${[12, 308].map((x) => [12, 116].map((y) => `<circle cx="${x}" cy="${y}" r="3.500" fill="#d9c26a"/>`).join('')).join('')}<rect x="12" y="22" width="296" height="84" rx="4" fill="#15181a"/><rect x="18" y="30" width="284" height="67" rx="2" fill="${on ? '#2257d6' : '#12255c'}"/>${[0, 1].map((r) => Array.from({ length: 16 }, (_, i) => cell(r, i)).join('')).join('')}${hot ? `<rect x="${X(hot[0]) - 1}" y="${33 + hot[1] * 31}" width="18.500" height="30" rx="2" stroke="${OR}" stroke-width="4"/>` : ''}`, l ? `LCD ekran. Üst satır: ${txt(l, 0)}. Alt satır: ${txt(l, 1)}` : 'LCD ekran, üst satırda dolu kutular');
};
const txt = (l, r) => Array.from({ length: 16 }, (_, i) => { const k = l.mem[r][(i + l.sh) % 40]; return k == null ? ' ' : k < 8 ? '■' : glyph(k) || ' '; }).join('').trim().replace(/"/g, '&quot;') || 'boş';

/* ===================== Bağlantı çizimleri ===================== */
const LP = [['VSS', 'GND'], ['VDD', '5 V'], ['V0', 'Pot orta'], ['RS', 12], ['RW', 'GND'], ['E', 11], ['D0'], ['D1'], ['D2'], ['D3'], ['D4', 5], ['D5', 4], ['D6', 3], ['D7', 2], ['A', '5 V'], ['K', 'GND']];
const LG = { bes: ['Besleme', [1, 2, 3], 'Ekranı çalıştırır. <b>V0</b>, potansiyometrenin orta ucuna gider ve yazının koyuluğunu ayarlar.'], kon: ['Kontrol', [4, 5, 6], '<b>RS</b> komut mu harf mi olduğunu söyler. <b>E</b> her veriyi onaylar. <b>RW</b> GND’ye bağlanır, çünkü yalnız yazılır.'], ver: ['Veri', [11, 12, 13, 14], 'Harfler bu dört telden gider. <b>D0 – D3</b> boş kalır.'], isi: ['Işık', [15, 16], 'Arka ışığın LED’idir. A ucu <b>220 Ω</b> dirençle 5 V’a bağlanır.'] };
const wcol = (s) => (s === 'GND' ? BLK : s === '5 V' ? RED : OR);
// 16 pinli LCD; g grubundaki pinlerin nereye gittiği
const lcdPin = (g) => {
  const N = LG[g][1], X = (n) => 20 + (n - 1) * 18.65, w = 72, x0 = Math.min(Math.max((X(N[0]) + X(N.at(-1))) / 2 - (N.length * (w + 4)) / 2, 6), 314 - N.length * (w + 4));
  return pic(320, 218, `<rect x="4" y="30" width="312" height="66" rx="6" fill="#23603c" stroke="#123a22" stroke-width="2"/><rect x="40" y="38" width="240" height="26" rx="3" fill="#2257d6"/>${tw(160, 57, 'LCD 16x2', 15, '#fff')}
  ${LP.map((_, i) => { const n = i + 1, h = N.includes(n), x = X(n); return `${t(x, 22, n, 'middle', h ? 15 : 12)}<circle cx="${x}" cy="84" r="${h ? 7 : 5}" fill="${h ? '#ffd54a' : '#d9b24a'}" stroke="#4a3a10" stroke-width="${h ? 2.5 : 1}"/>`; }).join('')}
  ${N.map((n, i) => { const x = x0 + i * (w + 4) + w / 2 + 2, [a, b] = LP[n - 1]; return `${line(`M${X(n)} 90V104L${x} 126V138`, wcol(b), 5)}<rect x="${x - w / 2}" y="138" width="${w}" height="66" rx="8" fill="${wcol(b)}"/>${tw(x, 163, a, 18, '#fff')}${tw(x, 190, typeof b === 'number' ? `Pin ${b}` : b, b === 'Pot orta' ? 14 : 16, '#fff')}`; }).join('')}`, `LCD ${LG[g][0]} pinleri: ${N.map((n) => `${LP[n - 1][0]} ${LP[n - 1][1]}`).join(', ')}`);
};
const i2cPin = () => pic(320, 200, `<rect x="4" y="6" width="312" height="58" rx="6" fill="#1c1f22" stroke="#000" stroke-width="2"/>${tw(160, 34, 'LCD arkasındaki I²C modülü', 15, '#fff')}${[['GND', 'GND', BLK], ['VCC', '5 V', RED], ['SDA', 'A4', BL], ['SCL', 'A5', OR]].map(([a, b, c], i) => { const x = 46 + i * 76; return `<circle cx="${x}" cy="52" r="7" fill="#ffd54a" stroke="#4a3a10" stroke-width="2"/>${line(`M${x} 60V114`, c, 6)}<rect x="${x - 35}" y="114" width="70" height="70" rx="8" fill="${c}"/>${tw(x, 142, a, 18, '#fff')}${tw(x, 169, b, 17, '#fff')}`; }).join('')}`, 'I²C modülü: GND GND’ye, VCC 5 V’a, SDA A4’e, SCL A5’e');

/* ---------- Tuş takımı ---------- */
export const K4 = [['1', '2', '3', 'A'], ['4', '5', '6', 'B'], ['7', '8', '9', 'C'], ['*', '0', '#', 'D']];
const RP = [9, 8, 7, 6], CP = [5, 4, 3, 2];
const posOf = (k) => { const r = K4.findIndex((x) => x.includes(k)); return [r, K4[r].indexOf(k)]; };
// İç yapı: satır ve sütun telleri. hot: [satır, sütun]; pin: Arduino pinlerini de yaz
export const padFig = (hot, { pin = 0, gizli = 0 } = {}) => {
  const X = (c) => 98 + c * 58, Y = (r) => 34 + r * 46, R = hot && !gizli ? hot[0] : -1, C = hot && !gizli ? hot[1] : -1;
  return pic(320, 238, `${[0, 1, 2, 3].map((r) => `${line(`M56 ${Y(r)}H296`, r === R ? OR : INK, r === R ? 6 : 2.5)}${t(46, Y(r) + 6, pin ? `R${r + 1}: ${RP[r]}` : `R${r + 1}`, 'end', pin ? 14 : 17)}`).join('')}${[0, 1, 2, 3].map((c) => `${line(`M${X(c)} 14V206`, c === C ? BL : INK, c === C ? 6 : 2.5)}${t(X(c), 227, pin ? `C${c + 1}: ${CP[c]}` : `C${c + 1}`, 'middle', pin ? 14 : 17)}`).join('')}
  ${K4.map((l, r) => l.map((k, c) => { const h = hot && hot[0] === r && hot[1] === c; return `<circle cx="${X(c)}" cy="${Y(r)}" r="17" fill="${h ? GR : '#fff'}" stroke="${INK}" stroke-width="2.5"/>${h ? tw(X(c), Y(r) + 7, k, 19, '#fff') : `<text x="${X(c)}" y="${Y(r) + 7}" font-size="19" font-weight="800" fill="#1b2226" text-anchor="middle">${k}</text>`}`; }).join('')).join('')}`, hot ? `Tuş takımının içi, ${K4[hot[0]][hot[1]]} tuşu basılı${gizli ? '' : `: R${hot[0] + 1} ile C${hot[1] + 1} birleşir`}` : 'Tuş takımının içi: 4 satır ve 4 sütun teli');
};
// Önden görünüş ve Uno’ya giden 8 tel
export const padWire = () => pic(320, 250, `<rect x="60" y="6" width="200" height="104" rx="8" fill="#23282b" stroke="#000" stroke-width="2"/>${K4.map((l, r) => l.map((k, c) => `<rect x="${72 + c * 45}" y="${13 + r * 23}" width="40" height="19" rx="3" fill="${/\d/.test(k) ? '#2d62b5' : RED}"/>${tw(92 + c * 45, 28 + r * 23, k, 14, '#fff')}`).join('')).join('')}<rect x="20" y="186" width="280" height="56" rx="8" fill="${PCB}" stroke="#075a60" stroke-width="2"/>${[...RP, ...CP].map((p, i) => { const x = 41 + i * 34, c = i < 4 ? OR : BL; return `${line(`M${104 + i * 16} 110V124L${x} 146V192`, c, 4.5)}<rect x="${x - 15}" y="192" width="30" height="24" rx="4" fill="${BLK}"/>${tw(x, 210, p, 16, '#fff')}<rect x="${x - 14}" y="152" width="28" height="22" rx="4" fill="${c}"/>${tw(x, 168, `${i < 4 ? 'R' : 'C'}${(i % 4) + 1}`, 14, '#fff')}`; }).join('')}${tw(160, 236, 'UNO', 14, '#cfeef0')}`, 'Tuş takımı bağlantısı: R1–R4 9, 8, 7, 6 numaralı, C1–C4 5, 4, 3, 2 numaralı pinlere');

/* ===================== Programlar ===================== */
const KHEAD = `#include <Keypad.h>

char tuslar[4][4] = {
  {'1', '2', '3', 'A'},
  {'4', '5', '6', 'B'},
  {'7', '8', '9', 'C'},
  {'*', '0', '#', 'D'}
};
byte satir[4] = {9, 8, 7, 6};
byte sutun[4] = {5, 4, 3, 2};

Keypad pad = Keypad(
  makeKeymap(tuslar),
  satir, sutun, 4, 4);
`;
export const S_KEY = `${KHEAD}
void setup() {
  Serial.begin(9600);
}

void loop() {
  char tus = pad.getKey();
  if (tus) {
    Serial.println(tus);
  }
}`;
export const S_KEYX = S_KEY.replace('{\'1\', \'2\', \'3\', \'A\'}', '{\'7\', \'8\', \'9\', \'A\'}').replace('  {\'7\', \'8\', \'9\', \'C\'}', '  {\'1\', \'2\', \'3\', \'C\'}');
export const S_SIFRE = `${KHEAD}
String sifre = "2580";
String giris = "";

void setup() {
  Serial.begin(9600);
  pinMode(13, OUTPUT);
}

void loop() {
  char tus = pad.getKey();
  if (tus == '#') {
    if (giris == sifre) {
      Serial.println(" Doğru");
      digitalWrite(13, HIGH);
      delay(2000);
      digitalWrite(13, LOW);
    } else {
      Serial.println(" Yanlış");
    }
    giris = "";
  } else if (tus) {
    giris += tus;
    Serial.print('*');
  }
}`;
const LHEAD = '#include <LiquidCrystal.h>\n\nLiquidCrystal lcd(12, 11, 5, 4, 3, 2);\n';
export const S_LCD = `${LHEAD}
void setup() {
  lcd.begin(16, 2);
  lcd.print("Merhaba!");
}

void loop() {
  lcd.setCursor(0, 1);
  lcd.print(millis() / 1000);
  delay(1000);
}`;
const geri = (x) => `${LHEAD}
void setup() {
  lcd.begin(16, 2);
  lcd.print("Geri sayim");
}

void loop() {
  for (int i = 11; i >= 7; i--) {
    lcd.setCursor(0, 1);
    lcd.print(i);${x}
    delay(1000);
  }
}`;
export const S_GERI = geri(''), S_GERI2 = geri('\n    lcd.print(" ");');
export const S_KAY = `${LHEAD}
void setup() {
  lcd.begin(16, 2);
  lcd.print("Elektronik Atolyesi 11-A");
}

void loop() {
  lcd.scrollDisplayLeft();
  delay(400);
}`;
const bits = (n) => `0b${n.toString(2).padStart(5, '0')}`;
const chSrc = (a) => `${LHEAD}
byte sekil[8] = {
${a.map((n, i) => `  ${bits(n)}${i < 7 ? ',' : ''}`).join('\n')}
};

void setup() {
  lcd.begin(16, 2);
  lcd.createChar(1, sekil);
  lcd.setCursor(0, 0);
  lcd.write(1);
}

void loop() { }`;
const PX = { kalp: ['Kalp', [0, 10, 31, 31, 14, 4, 0, 0]], yuz: ['Yüz', [0, 10, 10, 0, 17, 14, 0, 0]], s: ['ş harfi', [0, 14, 16, 14, 1, 30, 4, 8]], bos: ['Boş', [0, 0, 0, 0, 0, 0, 0, 0]] };
export const S_KALP = chSrc(PX.kalp[1]);
export const S_I2C = `#include <LiquidCrystal_I2C.h>

LiquidCrystal_I2C lcd(0x27, 16, 2);

void setup() {
  lcd.init();
  lcd.backlight();
  lcd.print("Merhaba!");
}

void loop() {
  lcd.setCursor(0, 1);
  lcd.print(millis() / 1000);
  delay(1000);
}`;

/* ===================== Kütüphane ===================== */
const win = (title, h, inner, alt) => pic(320, h, `<rect x="4" y="4" width="312" height="${h - 8}" rx="6" fill="#fff" stroke="${INK}" stroke-width="2"/><path d="M4 34V10Q4 4 10 4H310Q316 4 316 10V34Z" fill="#007c82"/>${tw(16, 25, title, 15, '#fff', 'start')}${inner}`, alt);
const dk = (x, y, s, z, c = '#1b2226', a = 'start') => `<text x="${x}" y="${y}" font-size="${z}" font-weight="700" fill="${c}" text-anchor="${a}">${s}</text>`;
export const mgr = (q, name, by, k = 0) => win('Kütüphane Yöneticisi', 196, `<rect x="16" y="46" width="288" height="32" rx="5" fill="#fff" stroke="${k === 1 ? OR : '#8b949a'}" stroke-width="${k === 1 ? 4 : 2}"/>${dk(26, 67, q, 16)}<rect x="16" y="90" width="288" height="92" rx="5" fill="#eef3f4" stroke="#b5bfc3" stroke-width="1.500"/>${dk(26, 113, name, 16)}${dk(26, 134, by, 13, '#4a565c')}<rect x="204" y="144" width="90" height="30" rx="5" fill="${k === 2 ? OR : k === 3 ? GR : '#0b979e'}"/>${dk(249, 164, k === 3 ? 'Kuruldu' : 'Kur', 15, '#fff', 'middle')}`, `Kütüphane yöneticisi, aranan: ${q}${k === 3 ? ', kuruldu' : ''}`);
const zipFig = () => win('İndirilenler', 130, `<path d="M28 52H58L66 60H92V108H28Z" fill="#e6b84a" stroke="#8a6a1c" stroke-width="2"/>${line('M60 60V108', '#8a6a1c', 3).replace('<path', '<path stroke-dasharray="4 4"')}${dk(108, 78, 'kutuphane.zip', 17)}${dk(108, 100, 'Çift tıklama, açma', 14, '#4a565c')}`, 'İndirilenler klasöründe kutuphane.zip dosyası');
const KUR = [
  ['Yöneticiyi aç', '<b>Taslak › Library Ekle › Kütüphaneleri Yönet</b> yolunu izle.', 'Sürüm 2’de soldaki <b>kitaplar</b> simgesine bas.', () => menu(['Taslak', 'Library Ekle', 'Kütüphaneleri Yönet'])],
  ['Ara', 'Arama kutusuna kütüphanenin adını yaz.', 'Bilgisayar internete bağlı olmalı.', () => mgr('keypad', 'Keypad', 'Mark Stanley, Alexander Brevig', 1)],
  ['Kur', 'Doğru adı bul, <b>Kur</b> düğmesine bas.', 'Benzer adlar çoktur. <b>Yazan kişiye</b> de bak.', () => mgr('keypad', 'Keypad', 'Mark Stanley, Alexander Brevig', 2)],
  ['Kontrol et', 'Yanında <b>Kuruldu</b> yazmalı.', 'Yeni örnekler <b>Dosya › Örnekler</b> menüsüne gelir.', () => mgr('keypad', 'Keypad', 'Mark Stanley, Alexander Brevig', 3)],
];
const ZIP = [
  ['İndir', 'Kütüphaneyi <b>.zip</b> dosyası olarak indir.', 'Dosyayı açma, olduğu gibi kalsın. Yalnız bildiğin siteden indir.', zipFig],
  ['Menüyü aç', '<b>Taslak › Library Ekle › .ZIP Kitaplığı Ekle</b> yolunu izle.', 'Bu yol, yöneticide bulunmayan kütüphaneler içindir.', () => menu(['Taslak', 'Library Ekle', '.ZIP Kitaplığı Ekle'])],
  ['Dosyayı seç', 'İndirdiğin .zip dosyasını seç, <b>Aç</b>’a bas.', 'Birkaç saniye sürer.', zipFig],
  ['Kontrol et', '<b>Dosya › Örnekler</b> menüsünde kütüphanenin adını ara.', 'Görünmüyorsa programı kapatıp yeniden aç.', () => menu(['Dosya', 'Örnekler', 'Yeni kütüphane'])],
];
const SAM = '#include <LiquidCrystal.h>\nLiquidCrystal lcd(12, 11, 5, 4, 3, 2);\nvoid setup() {\n  lcd.begin(16, 2);\n  lcd.print("Merhaba");\n}\nvoid loop() { }';
const PART = { inc: ['Ekle', 1, 'Kütüphaneyi programa katar. En üste yazılır, sonuna <b>noktalı virgül konmaz</b>.'], obj: ['Nesne kur', 2, '<b>lcd</b> senin verdiğin addır. Parantezin içine bağlantı pinleri yazılır.'], beg: ['Başlat', 4, 'Parçayı çalışmaya hazırlar. <b>setup</b> içine yazılır.'], use: ['Kullan', 5, 'Önce nesnenin adı, sonra <b>nokta</b>, sonra komut yazılır.'] };
// Hatalar: [mesaj, neden, çözüm, açıklama]
const CL = [['Keypad', 'pad', 'getKey()'], ['LiquidCrystal', 'lcd', 'print("A")'], ['Servo', 'motor', 'write(90)'], ['DHT', 'dht', 'begin()']];
const ERR = {
  yok: (c) => [`${c[0]}.h: No such file or directory`, 'Kütüphane kurulu değil', 'Kütüphaneyi kur', 'Dosya bulunamadı demektir. Ad yanlış yazıldıysa da bu hata çıkar.'],
  inc: (c) => [`'${c[0]}' does not name a type`, '#include satırı yok', `#include <${c[0]}.h> satırını ekle`, 'Derleyici bu adı tanımıyor.'],
  ad: (c) => [`'${c[1]}' was not declared in this scope`, 'Nesne kurulmamış', `${c[1]} nesnesini setup’tan önce kur`, 'Nesnenin adı iki yerde farklı yazıldıysa da bu hata çıkar.'],
  kom: (c) => [`'class ${c[0]}' has no member named 'yaz'`, 'Kütüphanede böyle komut yok', 'Komutun adını örneklerden kontrol et', 'Sürüm değişince de bazı komutların adı değişebilir.'],
};
const EK = Object.keys(ERR), msg = (m) => `<div class="cd-msg" role="note">error: ${m}</div>`;
const mkL = () => ({ k: pick(EK), c: pick([0, 1, 2, 3]) });
const lNext = deckOf(() => [
  ...[0, 1, 2].map((_, i) => () => { const k = mix([...EK])[i], c = pick(CL), e = ERR[k](c); return [`Derleyici şunu yazdı:${msg(e[0])}Sebebi ne olabilir?`, e[1], EK.filter((x) => x !== k).map((x) => ERR[x](c)[1]), e[3]]; }),
  () => ['Kütüphane nedir?', 'Bir parçayı kullanmak için hazır yazılmış komutlar', ['Kartın içindeki bir çip', 'Programın yedeği', 'Seri ekranın adı'], 'Uzun işleri tek komutla yapmanı sağlar.'],
  () => ['Doğru yazılan hangisidir?', '<code>#include &lt;Keypad.h&gt;</code>', ['<code>#include &lt;Keypad.h&gt;;</code>', '<code>include Keypad.h</code>', '<code>#include Keypad;</code>'], 'Başında # var, sonunda noktalı virgül yok.'],
  () => ['#include satırı nereye yazılır?', 'Programın en üstüne', ['loop’un içine', 'setup’ın içine', 'Programın sonuna'], 'Komutlar kullanılmadan önce tanınmalıdır.'],
  () => ['Yöneticide bulunmayan kütüphane nasıl eklenir?', '.ZIP Kitaplığı Ekle ile', ['Seri ekrandan', 'Port menüsünden', 'Doğrula düğmesiyle'], '.zip dosyası açılmadan seçilir.'],
  () => ['Kurulan kütüphanenin hazır programları nerededir?', 'Dosya › Örnekler', ['Araçlar › Port', 'Araçlar › Kart', 'Düzen › Kopyala'], 'Yeni kütüphanede işe hep örneklerden başla.'],
  () => ['Eskiden çalışan program, kütüphane güncellenince hata verdi. Ne yaparsın?', 'Yöneticiden eski sürümü seçip kurarım', ['Kartı değiştiririm', 'USB kablosunu değiştiririm', 'Dirençleri büyütürüm'], 'Yeni sürümde komutlar değişmiş olabilir.'],
]);
export const KUT_TOPIC = {
  id: 'kutuphane', title: 'Kütüphane Kurma', short: '#include, kütüphane yöneticisi, .zip',
  html: tabs([['ned', 'Nedir?'], ['kur', 'Kur'], ['zip', '.zip'], ['orn', 'Örnek'], ['soru', 'Alıştırma']], 'kt'),
  mount: (el) => {
    choose($('#ktned', el), [['k', Object.entries(PART).map(([k, v]) => [k, v[0]])]], ([k], c) => `<p><b>Kütüphane</b>, bir parçayı kullanmak için hazır yazılmış komutlardır. Dört adımda kullanılır:</p>${c(0)}${codeN(SAM, PART[k][1], 'hl-now')}<p>${PART[k][2]}</p>`);
    $('#ktned', el).insertAdjacentHTML('afterend', `<h3>Hazır gelenler</h3>${rows([['LiquidCrystal', 'LCD ekran'], ['Servo', 'Servo motor'], ['EEPROM', 'Kalıcı bellek'], ['SoftwareSerial', 'İkinci seri port']])}<p>Bunlar Arduino programıyla birlikte gelir. Öbürlerini sen kurarsın.</p>`);
    steps($('#ktkur', el), KUR, 'Baştan izle');
    $('#ktkur', el).insertAdjacentHTML('afterend', `<div class="note"><b>Sürüm önemli</b><span>Yeni sürümde komutlar değişmiş olabilir. Program hata verirse yöneticiden <b>eski sürümü</b> seçip kur.</span></div>`);
    steps($('#ktzip', el), ZIP, 'Baştan izle');
    $('#ktzip', el).insertAdjacentHTML('afterend', more('Elle kurma', '<p>.zip dosyasını aç. Çıkan klasörü <b>Belgeler › Arduino › libraries</b> klasörünün içine kopyala. Arduino programını kapatıp yeniden aç.</p>'));
    example($('#ktorn', el), { k: 'yok', c: 0 }, mkL, (r, o) => { const c = CL[r.c], e = ERR[r.k](c); return `<p>Program derlenmedi. Mesaj ne anlatıyor?</p>${codeN(`${r.k === 'inc' ? '' : `#include <${c[0]}.h>\n`}${r.k === 'ad' ? '' : `${c[0]} ${c[1]}…\n`}\nvoid loop() {\n  ${c[1]}.${r.k === 'kom' ? 'yaz()' : c[2]};\n}`)}${msg(e[0])}${o ? `${rows([['Sebep', e[1]], ['Çözüm', e[2], 1]])}<p>${e[3]}</p>` : ''}`; });
    mountMcq($('#ktsoru', el), lNext); mountTabs(el);
  },
};

/* ===================== Tuş takımı ===================== */
const ALLK = K4.flat(), rc = (k) => { const [r, c] = posOf(k); return `R${r + 1} ve C${c + 1}`; };
const mkK = () => { const k = pick(['t', 'p', 'n', 'm']); return k === 'n' ? { k, r: 4, c: pick([3, 4]) } : { k, s: pick(ALLK) }; };
const kNext = deckOf(() => [
  ...[0, 1].map(() => () => { const k = pick(ALLK), a = rc(k); return [`<b>${k}</b> tuşuna basılınca hangi iki tel birleşir?`, a, wr(a, mix(ALLK.map(rc))), 'Tuşun bulunduğu satır ile sütun birleşir.', padFig(posOf(k), { gizli: 1 })]; }),
  ...[0, 1].map(() => () => { const k = pick(ALLK), [r, c] = posOf(k); return [`R${r + 1} ile C${c + 1} birleşti. Hangi tuşa basıldı?`, k, wr(k, mix([K4[r][(c + 1) % 4], K4[(r + 1) % 4][c], K4[(r + 1) % 4][(c + 1) % 4]])), `${r + 1}. satır, ${c + 1}. sütun.`, padFig()]; }),
  () => ['4x4 tuş takımında 16 tuş var. Kaç pin yeter?', '8', ['16', '4', '32'], '4 satır + 4 sütun = 8 pin.'],
  () => ['4x3 tuş takımı kaç pin ister?', '7', ['12', '4', '3'], '4 satır + 3 sütun = 7 pin.'],
  () => ['<code>pad.getKey()</code> ne verir?', 'Basılan tuşun karakterini', ['Pinin gerilimini', 'Tuş sayısını', 'Satır numarasını'], 'Basılan tuş yoksa boş değer verir.'],
  () => ['<code>if (tus)</code> ne demektir?', 'Bir tuşa basıldıysa', ['Tuş takımı varsa', 'Tuş 1 ise', 'Tuş bozuksa'], 'getKey basılan tuş yokken boş değer verir, if içine girilmez.'],
  () => ['1’e basınca ekrana 7 yazıyor. Neresi yanlıştır?', 'Programdaki tuş tablosu ya da satır pinleri', ['USB kablosu', 'Baud hızı', 'LED’in yönü'], 'Doğru sütun, yanlış satır okunuyor.'],
  () => ['Tuş tablosunda harfler neden tek tırnakla yazılır?', 'Her biri tek karakter olduğu için', ['Sayı oldukları için', 'Yorum oldukları için', 'Renkli görünsün diye'], '\'5\' bir karakterdir, 5 sayısından farklıdır.'],
]);
export const PAD_TOPIC = {
  id: 'tus-takimi', title: 'Tuş Takımı', short: '4x4 tuş takımı, satır ve sütun, şifre',
  html: tabs([['ned', 'Nedir?'], ['bag', 'Bağla'], ['cal', 'Çalıştır'], ['orn', 'Örnek'], ['soru', 'Alıştırma']], 'td'),
  mount: (el) => {
    choose($('#tdned', el), [['k', ['1', '6', '8', 'D'].map((x) => [x, x])]], ([k], c) => { const [r, s] = posOf(k); return `<p>İçinde satır ve sütun telleri vardır. Basılan tuş, <b>bir satırla bir sütunu</b> birleştirir. Bir tuş seç:</p>${c(0)}${fig(padFig([r, s]))}${rows([['Satır', `R${r + 1}`], ['Sütun', `C${s + 1}`], ['Tuş', k, 1]])}`; });
    $('#tdned', el).insertAdjacentHTML('afterend', `<h3>Neden böyle?</h3>${rows([['16 ayrı buton', '16 pin'], ['4x4 tuş takımı', '4 + 4 = 8 pin', 1]])}${more('Uno tuşu nasıl bulur?', '<p>Kütüphane sütunları <b>sırayla</b> 0 V yapar ve satırlara bakar. Hangi satır 0 V’a inerse basılan tuş o satırla o sütunun kesiştiği yerdedir. Bu tarama çok hızlıdır, gözle fark edilmez.</p>')}`);
    $('#tdbag', el).innerHTML = `<p>Tuş takımı önden bakarken kablonun uçları <b>soldan sağa</b> R1’den C4’e sıralanır.</p>${fig(padWire())}${rows([['R1 – R4', '9, 8, 7, 6'], ['C1 – C4', '5, 4, 3, 2']])}<p>Direnç gerekmez. Kütüphane, kartın içindeki dirençleri kullanır.</p><div class="note"><b>Sıra farklı olabilir</b><span>Bazı modellerde uçların sırası değişiktir. Emin değilsen <b>buzzer kademesiyle</b> ölç: 1’e basılıyken öten iki uç R1 ve C1’dir.</span></div><div class="tip"><b>4x3 tuş takımı</b><span>A, B, C, D sütunu yoktur. 7 pin kullanılır, programda sütun sayısı <b>3</b> yazılır.</span></div>`;
    const C = { key: S_KEY, sif: S_SIFRE };
    $('#tdcal', el).insertAdjacentHTML('beforebegin', '<p><b>Çalıştır</b>’a bas, sonra tuşlara dokun.</p>');
    mountRun($('#tdcal', el), { groups: [['k', [['key', 'Tuşu yaz'], ['sif', 'Şifre']]]], src: ([k]) => C[k], pad: () => K4, mon: () => 1, info: (c, [k]) => (k === 'sif' ? [['13’teki LED', c.pins[13] ? 'Yanıyor, kapı açık' : 'Sönük, kapı kilitli', 1], ['Şifre', '2580, sonra #']] : []) });
    $('#tdcal', el).insertAdjacentHTML('afterend', more('LED yerine kilit', '<p>Elektrikli kilit Uno pininden çok daha fazla akım çeker, doğrudan bağlanmaz. Pin bir <b>röle modülünü</b> sürer, kilidi röle çalıştırır. Kilidin ayrı beslemesi olur.</p>'));
    example($('#tdorn', el), { k: 'p', s: '6' }, mkK, (r, o) => {
      if (r.k === 'n') return `<p>${r.r}x${r.c} tuş takımında kaç tuş vardır, kaç pin gerekir?</p>${o ? rows([['Tuş', `${r.r} × ${r.c} = ${r.r * r.c}`], ['Pin', `${r.r} + ${r.c} = ${r.r + r.c}`, 1]]) : ''}`;
      const [a, b] = posOf(r.s);
      if (r.k === 't') return `<p>R${a + 1} ile C${b + 1} birleşti. Hangi tuşa basıldı?</p>${fig(padFig(o ? [a, b] : null))}${o ? rows([['Tuş', r.s, 1]]) : ''}`;
      if (r.k === 'p') return `<p><b>${r.s}</b> tuşuna basılınca Uno’nun hangi iki pini birleşir?</p>${fig(padFig([a, b], { pin: 1, gizli: !o }))}${o ? rows([['Satır', `R${a + 1}, pin ${RP[a]}`], ['Sütun', `C${b + 1}, pin ${CP[b]}`]]) : ''}`;
      const z = K4[(a + 1) % 4][b]; return `<p>Kablolar doğru ama <b>${r.s}</b> tuşu ekrana <b>${z}</b> yazıyor. Hatayı nerede ararsın?</p>${o ? rows([['Sütun', `Doğru: C${b + 1}`], ['Satır', `R${a + 1} yerine R${((a + 1) % 4) + 1} yazısı geliyor`], ['Bakılacak yer', 'Programdaki tuslar tablosu', 1]]) : ''}`;
    });
    mountMcq($('#tdsoru', el), kNext); mountTabs(el);
  },
};

/* ===================== LCD ===================== */
const KON = { az: ['Silik', 0, 'Ekran boş görünür. Program doğru olsa bile yazı okunmaz.'], iyi: ['Doğru', 1, 'Yazı net okunur.'], cok: ['Fazla', 2, 'Kutular belirir, yazı zor seçilir.'] };
const WORD = ['ISI', 'NEM', 'HIZ', 'DUR', 'ACIK'];
const mkC = () => { const k = pick(['c', 'e', 't', 'o']); if (k === 'c') return { k, x: pick([0, 3, 5, 8, 11]), y: pick([0, 1]), w: pick(WORD) }; if (k === 'e') { const a = pick([100, 10, 1000]); return { k, a, b: a - 1 }; } if (k === 't') return { k, x: pick([8, 10, 12, 13]), w: pick(['Sicaklik', 'Merhaba', 'Mesafe']) }; return { k, w: pick(['Merhaba!', 'DIKKAT', 'Hos geldin', 'DUR!']) }; };
const at = (w, x, y) => { const a = [...Array(x).fill(32), ...codes(w)]; return y ? L2('', a) : L2(a); };
const lcNext = deckOf(() => [
  ...[0, 1].map(() => () => { const x = pick([0, 2, 5, 9]), y = pick([0, 1]), a = `lcd.setCursor(${x}, ${y});`; return ['Yazı bu yere gelsin. Hangi komut yazılır?', `<code>${a}</code>`, [`lcd.setCursor(${x + 1}, ${y});`, `lcd.setCursor(${x}, ${1 - y});`, `lcd.setCursor(${x + 1}, ${y + 1});`].map((z) => `<code>${z}</code>`), `Sayma 0’dan başlar: ${x}. sütun, ${y}. satır.`, lcdFig(L2(), { hot: [x, y] })]; }),
  () => ['Alt satırın numarası kaçtır?', '1', ['2', '0', '16'], 'Üst satır 0, alt satır 1’dir.'],
  () => ['Ekran yanıyor, üst satırda yalnız dolu kutular var. Sebebi ne olabilir?', 'Ekran başlatılmamış ya da bir tel yanlış', ['Yazı çok uzun', 'Pil bitmiş', 'Seri ekran kapalı'], 'begin satırına, sonra RS, E ve veri tellerine bak.', lcdFig(null)],
  () => ['Program doğru ama ekran bomboş, yalnız ışığı yanıyor. İlk neyi denersin?', 'Potansiyometreyi çevirmeyi', ['Kartı değiştirmeyi', 'Yeni program yazmayı', 'Ekranı ters çevirmeyi'], 'V0 gerilimi yanlışsa yazı görünmez.', lcdFig(L2('Merhaba!'), { con: 0 })],
  () => ['Ekranda 100 yazarken üstüne 99 yazıldı. Ekranda ne görünür?', '990', ['99', '10099', '199'], 'Üçüncü kutudaki 0 silinmez. Sonuna boşluk yazılır.'],
  () => ['Ekranın tamamını silen komut hangisidir?', '<code>lcd.clear();</code>', ['<code>lcd.begin(16, 2);</code>', '<code>lcd.print("sil");</code>', '<code>lcd.setCursor(0, 0);</code>'], 'clear yazıyı siler, imleci başa alır.'],
  () => ['I²C modüllü LCD, Uno’nun hangi pinlerine bağlanır?', 'A4 ve A5', ['0 ve 1', '2 ve 3', '12 ve 13'], 'SDA A4’e, SCL A5’e gider.'],
  () => ['ş harfi ekranda neden bozuk çıkar?', 'Ekranın belleğinde Türkçe harf yok', ['Kablo gevşek', 'Işık zayıf', 'Baud hızı yanlış'], 'İstersen harfi createChar ile kendin çizersin.', lcdFig(L2('Işık'))],
  () => ['16x2 ne demektir?', '16 sütun, 2 satır', ['16 satır, 2 sütun', '16 harf, 2 renk', '16 pin, 2 ekran'], 'Aynı anda en çok 32 harf görünür.'],
]);
// Karakter çizme: 5x8 kutu
const mountPx = (box) => {
  let a = [...PX.kalp[1]], on = 'kalp';
  const draw = (foc) => {
    box.innerHTML = `<p>Bir harf <b>5x8</b> noktadır. Kutulara dokun, kendi şeklini çiz.</p><div class="chips">${Object.entries(PX).map(([k, v]) => `<button class="chip ${k === on ? 'on' : ''}" aria-pressed="${k === on}" data-px="${k}">${v[0]}</button>`).join('')}</div><div class="px" role="group" aria-label="5 sütun, 8 satır nokta">${a.map((n, r) => [4, 3, 2, 1, 0].map((b, c) => `<button data-d="${r},${b}" aria-pressed="${!!(n >> b & 1)}" aria-label="${r + 1}. satır, ${c + 1}. nokta"></button>`).join('')).join('')}</div>${fig(lcdFig(L2([1], '', { 1: a })))}${codeN(chSrc(a))}<button class="btn ghost block" data-copy="${encodeURIComponent(chSrc(a))}">Kodu kopyala</button>`;
    $$('[data-px]', box).forEach((b) => b.addEventListener('click', () => { on = b.dataset.px; a = [...PX[on][1]]; draw(`[data-px="${on}"]`); }));
    $$('[data-d]', box).forEach((b) => b.addEventListener('click', () => { const [r, q] = b.dataset.d.split(',').map(Number); a[r] ^= 1 << q; on = ''; draw(`[data-d="${r},${q}"]`); }));
    if (foc) $(foc, box).focus({ preventScroll: true });
  };
  draw();
};
export const LCD_TOPIC = {
  id: 'lcd', title: 'LCD Ekran', short: '16x2 ekran, setCursor, print, I²C modülü',
  html: tabs([['ned', 'Nedir?'], ['bag', 'Bağla'], ['cal', 'Çalıştır'], ['ciz', 'Çiz'], ['orn', 'Örnek'], ['soru', 'Alıştırma']], 'lc'),
  mount: (el) => {
    choose($('#lcned', el), [['p', [['0,0', '0, 0'], ['5,0', '5, 0'], ['0,1', '0, 1'], ['15,1', '15, 1']]]], ([p], c) => { const [x, y] = p.split(',').map(Number); return `<p>16 sütun, 2 satırdır. İmlecin yeri <b>(sütun, satır)</b> diye yazılır. Sayma <b>0’dan</b> başlar.</p>${c(0)}${fig(lcdFig(L2(), { hot: [x, y] }))}${codeN(`lcd.setCursor(${x}, ${y});`)}${rows([['Sütun', `${x}, soldan ${x + 1}. kutu`], ['Satır', y ? '1, alttaki' : '0, üstteki']])}`; });
    $('#lcned', el).insertAdjacentHTML('afterend', `<h3>Komutlar</h3>${rows([['begin(16, 2)', 'Ekranı başlatır'], ['print(x)', 'İmleçten başlayarak yazar'], ['setCursor(x, y)', 'İmleci taşır'], ['clear()', 'Ekranı siler']])}`);
    choose($('#lcbag', el), [['g', [...Object.entries(LG).map(([k, v]) => [k, v[0]]), ['i2c', 'I²C modülü']]]], ([g], c) => (g === 'i2c' ? `${c(0)}${fig(i2cPin())}<p>Arkasında modül olan ekran <b>4 telle</b> çalışır, yazının koyuluğu modüldeki vidadan ayarlanır. Programın başı değişir:</p>${codeN('#include <LiquidCrystal_I2C.h>\nLiquidCrystal_I2C lcd(0x27, 16, 2);\n\nvoid setup() {\n  lcd.init();\n  lcd.backlight();\n}')}<p><b>LiquidCrystal I2C</b> kütüphanesini kurman gerekir. Yazı çıkmazsa adres olarak <b>0x3F</b> dene.</p>` : `${c(0)}${fig(lcdPin(g))}<p>${LG[g][2]}</p>${rows(LG[g][1].map((n) => [`${n}. pin, ${LP[n - 1][0]}`, n === 3 ? 'Potun orta ucu' : n === 15 ? '220 Ω ile 5 V' : typeof LP[n - 1][1] === 'number' ? `Uno pin ${LP[n - 1][1]}` : LP[n - 1][1]]))}`));
    $('#lcbag', el).insertAdjacentHTML('afterend', '<h3>Yazı görünmüyor mu?</h3><p>Potansiyometrenin kenar uçları 5 V ve GND’ye bağlıdır. Çevirince karşıtlık değişir.</p><div id="lckon"></div>');
    choose($('#lckon', el), [['q', Object.entries(KON).map(([k, v]) => [k, v[0]])]], ([k], c) => `${c(0)}${fig(lcdFig(L2('Merhaba!', 'Elektronik'), { con: KON[k][1] }))}<p>${KON[k][2]}</p>`);
    $('#lckon', el).insertAdjacentHTML('afterend', '<div class="note"><b>Üst satırda dolu kutular</b><span>Ekran besleniyor ama başlatılmamış. <b>begin</b> satırını, sonra RS, E ve veri tellerini kontrol et.</span></div>');
    const C = { mer: S_LCD, ger: S_GERI, ge2: S_GERI2, kay: S_KAY, i2c: S_I2C };
    mountRun($('#lccal', el), { groups: [['k', [['mer', 'Merhaba'], ['ger', 'Geri sayım'], ['ge2', 'Düzeltilmiş'], ['kay', 'Kayan yazı'], ['i2c', 'I²C']]]], src: ([k]) => C[k], view: (c) => lcdFig(c.lcd) });
    $('#lccal', el).insertAdjacentHTML('afterend', '<div class="note"><b>Eski rakam kalıyor</b><span><b>Geri sayım</b>da 10’dan sonra 90 görünür. Çünkü 9 yalnız ilk kutuya yazılır, yandaki 0 silinmez. <b>Düzeltilmiş</b> programda sayının arkasına boşluk yazılır.</span></div><div class="tip"><b>Sürekli clear yazma</b><span>loop içinde her turda <b>clear</b> yazarsan ekran titrer. Yalnız değişen yeri yeniden yaz.</span></div>');
    mountPx($('#lcciz', el));
    $('#lcciz', el).insertAdjacentHTML('afterend', `<h3>Türkçe harfler</h3>${fig(lcdFig(L2('Işık açık', 'Isik acik')))}<p>Ekranın belleğinde <b>ş, ğ, ı, İ</b> yoktur, yerine başka işaretler çıkar. Yazıyı Türkçe harf kullanmadan yaz ya da harfi kendin çiz. Aynı anda en çok <b>8</b> şekil saklanır.</p>${more('Derece işareti', `<p>Derece işareti ekranın belleğinde 223 numarada hazırdır:</p>${codeN('lcd.print(25);\nlcd.print((char)223);\nlcd.print("C");')}${fig(lcdFig(L2([50, 53, 223, 67])))}`)}`);
    example($('#lcorn', el), { k: 'c', x: 5, y: 1, w: 'ISI' }, mkC, (r, o) => {
      if (r.k === 'c') return `<p>Ekran boştu. Bu program yazıyı nereye yazar?</p>${codeN(`lcd.setCursor(${r.x}, ${r.y});\nlcd.print("${r.w}");`)}${o ? `${fig(lcdFig(at(r.w, r.x, r.y)))}${rows([['Satır', r.y ? '1, alttaki' : '0, üstteki'], ['İlk harf', `Soldan ${r.x + 1}. kutu`, 1]])}` : ''}`;
      if (r.k === 'e') return `<p>Ekranda <b>${r.a}</b> yazıyor. Aynı yere <b>${r.b}</b> yazıldı. Ekranda ne görünür?</p>${fig(lcdFig(L2(o ? `${r.b}0` : String(r.a))))}${o ? `${rows([['Görünen', `${r.b}0`, 1], ['Sebep', 'Sondaki 0 silinmedi']])}<p>Düzeltmek için sayıdan sonra <code>lcd.print(" ");</code> yaz.</p>` : ''}`;
      if (r.k === 't') { const n = Math.min(r.w.length, 16 - r.x); return `<p>Ekranda kaç harf görünür?</p>${codeN(`lcd.setCursor(${r.x}, 0);\nlcd.print("${r.w}");`)}${o ? `${fig(lcdFig(at(r.w, r.x, 0)))}${rows([['Kalan kutu', `16 − ${r.x} = ${16 - r.x}`], ['Yazı', `${r.w.length} harf`], ['Görünen', `${n} harf`, 1]])}` : ''}`; }
      const n = r.w.length, x = Math.floor((16 - n) / 2); return `<p><b>${r.w}</b> yazısı üst satırda ortada dursun. İmleç kaçıncı sütuna konur?</p>${o ? `${fig(lcdFig(at(r.w, x, 0)))}${rows([['Yazı', `${n} harf`], ['Boş kutu', `16 − ${n} = ${16 - n}`], ['Sütun', `${16 - n} ÷ 2 = ${x}`, 1]])}${codeN(`lcd.setCursor(${x}, 0);`)}` : ''}`;
    });
    mountMcq($('#lcsoru', el), lcNext); mountTabs(el);
  },
};
export { lcdPin, i2cPin, codes };
