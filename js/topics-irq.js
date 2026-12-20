// 11. sınıf 2.10 Kesme ve 2.11 EEPROM
import { $ } from './util.js';
import { mountTabs, mountMcq } from './topics-b6.js';
import { rows } from './topics-diode.js';
import { pic, t, line, INK } from './topics-solder.js';
import { deckOf, tabs, choose, pick } from './topics-vam.js';
import { example } from './topics-guc.js';
import { codeN } from './topics-yukle.js';
import { btnFig } from './topics-giris.js';
import { mountRun, fig, PCB, BLK, tw, LC } from './topics-sim.js';

const OR = '#e07b1f', BL = '#1f62a8', GR = '#1c8a4c';
const wr = (c, a) => [...new Set(a.map(String))].filter((x) => x !== String(c)).slice(0, 3);
const mix = (a) => a.sort(() => Math.random() - 0.5);

/* ===================== Çizimler ===================== */
// Buton 2, LED 12 ve 13. c: çalışma durumu (pins)
export const irqFig = (on, pins = {}) => {
  const led = (x, p) => { const v = pins[p]; return `${v ? `<circle cx="${x}" cy="152" r="25" fill="${LC[p === 12 ? 'k' : 'y']}" opacity=".35"/>` : ''}${line(`M${x} 68V84L${x - 8} 88L${x + 8} 95L${x - 8} 102L${x + 8} 109L${x - 8} 116L${x} 120V206`, INK, 2.5)}<path d="M${x - 13} 140H${x + 13}L${x} 164Z" fill="${v ? LC[p === 12 ? 'k' : 'y'] : '#fff'}" stroke="${INK}" stroke-width="2.5"/>${line(`M${x - 13} 164H${x + 13}M${x - 14} 206H${x + 14}M${x - 8} 212H${x + 8}M${x - 3} 218H${x + 3}`, INK, 3)}${t(x + 14, 106, '220 Ω', 'start', 12)}`; };
  return pic(320, 232, `<rect x="6" y="6" width="308" height="62" rx="8" fill="${PCB}" stroke="#075a60" stroke-width="2"/>${[[56, 2, on == null ? '' : on ? '0 V' : '5 V'], [160, 12, pins[12] == null ? '' : pins[12] ? '5 V' : '0 V'], [254, 13, pins[13] == null ? '' : pins[13] ? '5 V' : '0 V']].map(([x, p, v]) => `<rect x="${x - 23}" y="13" width="46" height="26" rx="4" fill="${BLK}"/>${tw(x, 32, p, 16, '#fff')}${tw(x, 58, v, 14, '#fff')}`).join('')}
    ${line('M56 68V126M56 170V206M42 206H70M48 212H64M53 218H59', INK, 2.5)}${line(on ? 'M56 168V130' : 'M56 168L34 134', INK, 4)}<circle cx="56" cy="129" r="4" fill="#fff" stroke="${INK}" stroke-width="2.5"/><circle cx="56" cy="168" r="4" fill="#fff" stroke="${INK}" stroke-width="2.5"/>${t(68, 154, 'Buton', 'start', 15)}${led(160, 12)}${led(254, 13)}`, `Buton 2 numaralı pinde${on ? ', basılı' : ''}, LED’ler 12 ve 13 numaralı pinlerde`);
};
// Zaman çizgisi: basış, ana program ve kesme
const timeFig = (k) => {
  const i = k === 'irq', bar = (x, w, y, c, s) => `<rect x="${x}" y="${y}" width="${w}" height="30" rx="4" fill="${c}"/>${s ? tw(x + w / 2, y + 20, s, 14, '#fff') : ''}`;
  return pic(320, 196, `${t(104, 20, 'Butona basıldı', 'start', 15)}<path d="M96 46L88 32H92V10H100V32H104Z" fill="${OR}"/>${t(14, 64, 'loop', 'start', 14)}${i ? `${bar(14, 82, 72, BL, 'delay')}${bar(154, 152, 72, BL, 'delay sürer')}${t(154, 184, 'Hemen yanar', 'middle', 15).replace('x="154"', 'x="126"')}${bar(96, 58, 136, GR, 'yak')}${line('M96 102V136M154 136V102', INK, 2.5)}` : `${bar(14, 200, 72, BL, 'delay')}${bar(218, 40, 72, OR, 'if')}${bar(262, 44, 72, BL)}${line('M238 104V126', INK, 2.5)}${t(306, 144, 'Buton bırakıldı, LED yanmaz', 'end', 15)}`}`, i ? 'Basınca delay kesilir, yak çalışır, delay kaldığı yerden sürer' : 'Basış delay içinde kalır, if çalışana kadar buton bırakılmıştır');
};
// Buton sinyali: n basış, m moduna uyan kenarlar işaretli
const EDGE = { FALLING: [1, 0], RISING: [0, 1], CHANGE: [1, 1] };
const edgeFig = (n, m) => {
  const w = 250 / n, ok = EDGE[m] || [0, 0]; let p = 'M44 44', a = '';
  for (let i = 0; i < n; i++) { const x = 50 + i * w + w * 0.2, y = x + w * 0.45; p += `H${x}V104H${y}V44`; [[x, ok[0]], [y, ok[1]]].forEach(([q, o]) => { if (o) a += `<circle cx="${q}" cy="74" r="9" fill="${OR}" stroke="#fff" stroke-width="2"/>`; }); }
  return pic(320, 148, `${line('M44 26V112H306', INK, 2.5)}${line(`${p}H302`, BL, 4)}${a}${t(38, 49, '5 V', 'end', 13)}${t(38, 109, '0 V', 'end', 13)}${t(174, 138, 'Aşağıda: buton basılı', 'middle', 14)}`, `${n} basış${m ? `, ${m} modunda işaretli kenarlar` : ''}`);
};
// EEPROM hücreleri. d: { adres: değer }, hot: renkli adresler
const cellFig = (d, n = 6, hot = []) => { const w = 288 / n; return pic(320, 104, `${t(16, 20, 'EEPROM', 'start', 15)}${Array.from({ length: n }, (_, i) => { const h = hot.includes(i), x = 16 + i * w; return `<rect x="${x}" y="30" width="${w}" height="40" fill="${h ? OR : '#fff'}" stroke="${INK}" stroke-width="2"/>${d[i] == null ? t(x + w / 2, 56, 255, 'middle', 15).replace('<text', '<text opacity=".45"') : h ? tw(x + w / 2, 56, d[i], 16, '#fff') : t(x + w / 2, 56, d[i], 'middle', 16)}${t(x + w / 2, 90, i, 'middle', 14)}`; }).join('')}`, 'EEPROM hücreleri, altta adresler'); };
const powFig = (k) => { const off = k === 'off', box = (x, s, v, c) => `<rect x="${x}" y="52" width="136" height="92" rx="8" fill="${off ? '#cfd4d6' : c}" stroke="${INK}" stroke-width="2.5"/>${tw(x + 68, 78, s, 17, off ? INK : '#fff')}<rect x="${x + 30}" y="92" width="76" height="38" rx="4" fill="#fff" stroke="${INK}" stroke-width="2"/>${t(x + 68, 118, v, 'middle', 20)}`; return pic(320, 162, `${t(160, 30, { on: 'Enerji var', off: 'Enerji yok', re: 'Enerji geri geldi' }[k], 'middle', 18)}${box(16, 'RAM', { on: 7, off: '–', re: 0 }[k], BL)}${box(168, 'EEPROM', 7, GR)}`, `RAM: ${{ on: 7, off: 'boş', re: 0 }[k]}, EEPROM: 7`); };

/* ===================== Programlar ===================== */
const PINS = '  pinMode(13, OUTPUT);\n  pinMode(12, OUTPUT);\n  pinMode(2, INPUT_PULLUP);';
const ATT = (f) => `  attachInterrupt(\n    digitalPinToInterrupt(2),\n    ${f}, FALLING);`;
const blink = (d, x = '') => `void loop() {\n  digitalWrite(13, HIGH);\n  delay(${d});\n  digitalWrite(13, LOW);\n  delay(${d});${x}\n}`;
const YAK = '\n\nvoid yak() {\n  digitalWrite(12, HIGH);\n}';
const S_IF = `void setup() {\n${PINS}\n}\n\n${blink(2000, '\n  if (digitalRead(2) == LOW) {\n    digitalWrite(12, HIGH);\n  }')}`;
const S_IRQ = `void setup() {\n${PINS}\n${ATT('yak')}\n}\n\n${blink(2000)}${YAK}`;
export const S_F17 = `void setup() {\n${PINS}\n${ATT('yak')}\n}\n\n${blink(1000, '\n  digitalWrite(12, LOW);')}${YAK}`;
export const S_F17B = `void setup() {\n${PINS}\n}\n\n${blink(1000, '\n  digitalWrite(12, !digitalRead(2));')}`;
export const S_SAY = `volatile int sayac = 0;\n\nvoid setup() {\n  Serial.begin(9600);\n  pinMode(2, INPUT_PULLUP);\n${ATT('say')}\n}\n\nvoid loop() {\n  Serial.println(sayac);\n  delay(1000);\n}\n\nvoid say() {\n  sayac++;\n}`;
export const S_SAY2 = S_SAY.replace('sayac = 0;\n', 'sayac = 0;\nvolatile unsigned long son = 0;\n').replace('  sayac++;\n', '  if (millis() - son > 200) {\n    sayac++;\n    son = millis();\n  }\n');
const S_AC = `#include <EEPROM.h>

void setup() {
  Serial.begin(9600);
  byte n = EEPROM.read(0);
  n++;
  EEPROM.write(0, n);
  Serial.println(n);
}

void loop() { }`;
const S_LED = `#include <EEPROM.h>

int durum;

void setup() {
  pinMode(13, OUTPUT);
  pinMode(2, INPUT_PULLUP);
  durum = EEPROM.read(1) == 1;
  digitalWrite(13, durum);
}

void loop() {
  if (digitalRead(2) == LOW) {
    durum = !durum;
    digitalWrite(13, durum);
    EEPROM.update(1, durum);
    while (digitalRead(2) == LOW) { }
    delay(50);
  }
}`;

/* ===================== Kesme ===================== */
const MD = {
  FALLING: ['5 V’tan 0 V’a inerken', 'Pull-up bağlı butonda <b>basma anı</b>.'],
  RISING: ['0 V’tan 5 V’a çıkarken', 'Pull-up bağlı butonda <b>bırakma anı</b>.'],
  CHANGE: ['Her değişmede', 'Hem basınca hem bırakınca çalışır.'],
};
const cnt = (n, m) => (m === 'CHANGE' ? 2 * n : n), MK = Object.keys(MD);
const mkI = () => (Math.random() < 0.6 ? { n: pick([1, 2, 3, 4]), m: pick(MK) } : { k: 's', d: pick([2000, 3000, 4000, 5000]), b: pick([500, 800, 1200, 1500]) });
const iNext = deckOf(() => [
  ...[0, 1, 2].map(() => () => { const n = pick([2, 3, 4]), m = pick(MK), c = cnt(n, m); return [`Butona ${n} kez basılıp bırakıldı. Mod <b>${m}</b>. Kesme işlevi kaç kez çalışır?`, `${c} kez`, wr(`${c} kez`, mix([1, 2, 3, 4, 6, 8]).map((x) => `${x} kez`)), `${MD[m][0]} çalışır${m === 'CHANGE' ? `, her basışta 2 kez: ${n} × 2 = ${c}` : ', her basışta 1 kez'}.`, edgeFig(n)]; }),
  () => ['Turuncu noktalar kesmenin çalıştığı anlar. Mod hangisi?', 'RISING', ['FALLING', 'CHANGE', 'OUTPUT'], 'Sinyal 0 V’tan 5 V’a çıkarken çalışıyor.', edgeFig(2, 'RISING')],
  () => ['Uno’da dış kesme hangi pinlere bağlanır?', '2 ve 3', ['0 ve 1', 'A0 ve A1', '12 ve 13'], 'Uno’da iki dış kesme pini vardır.'],
  () => ['delay(5000) çalışırken butona basıldı. Kesme kuruluysa ne olur?', 'Kesme işlevi hemen çalışır', ['5 saniye sonra çalışır', 'Hiç çalışmaz', 'Program baştan başlar'], 'Kesme delay’in bitmesini beklemez.', timeFig('irq')],
  () => ['Kesme işlevi bitince program ne yapar?', 'Kaldığı yerden sürer', ['setup’a döner', 'Durur', 'loop’un başına döner'], 'Ana program yalnız kısa bir süre bekletilir.'],
  () => ['Kesme içinde değişen değişkenin başına ne yazılır?', 'volatile', ['const', 'static', 'return'], 'volatile, değişkenin her seferinde bellekten yeniden okunmasını sağlar.'],
  () => ['Kesme işlevinin içine hangisi yazılmaz?', '<code>delay(1000);</code>', ['<code>sayac++;</code>', '<code>digitalWrite(12, HIGH);</code>', '<code>durum = 1;</code>'], 'Kesme sırasında zaman sayacı durur, uzun delay programı kilitler.'],
  () => ['Kurulan kesmeyi kapatan komut hangisidir?', 'detachInterrupt', ['attachInterrupt', 'noTone', 'digitalRead'], 'attach bağlar, detach ayırır.'],
]);
export const IRQ_TOPIC = {
  id: 'dis-kesme', title: 'Kesme', short: 'attachInterrupt, FALLING, RISING, volatile',
  html: tabs([['ned', 'Nedir?'], ['cal', 'Çalıştır'], ['mod', 'Modlar'], ['orn', 'Örnek'], ['soru', 'Alıştırma']], 'ir'),
  mount: (el) => {
    choose($('#irned', el), [['k', [['if', 'Kesmesiz'], ['irq', 'Kesmeli']]]], ([k], c) => `<p>Program <b>delay</b> ile beklerken butona basılırsa ne olur?</p>${c(0)}${fig(timeFig(k))}<p>${k === 'if' ? 'Program butona yalnız <b>if satırında</b> bakar. Kısa basış kaçar.' : '<b>Kesme</b>, ana programı durdurur ve kendi işlevini çalıştırır. İş bitince program <b>kaldığı yerden</b> sürer.'}</p>`);
    $('#irned', el).insertAdjacentHTML('afterend', `<h3>Kesme nasıl kurulur?</h3>${codeN('attachInterrupt(\n  digitalPinToInterrupt(2),\n  yak,\n  FALLING);')}${rows([['2', 'Pin. Uno’da yalnız <b>2</b> ve <b>3</b>'], ['yak', 'Çalışacak işlevin adı'], ['FALLING', 'Çalışma anı']])}`);
    $('#ircal', el).insertAdjacentHTML('beforebegin', '<p><b>Çalıştır</b>’a bas. 13’teki LED beklerken butona bas, hemen bırak.</p>');
    const C = { irq: S_IRQ, iff: S_IF, say: S_SAY };
    mountRun($('#ircal', el), { groups: [['k', [['iff', 'if ile'], ['irq', 'Kesme ile'], ['say', 'Sayaç']]]], src: ([k]) => C[k], keys: () => [[2, 'Butona bas', 'Butonu bırak', 1]], mon: ([k]) => k === 'say', view: (c, [k]) => (k === 'say' ? btnFig('up', !c.in(2), null) : irqFig(!c.in(2), c.pins)) });
    $('#ircal', el).insertAdjacentHTML('afterend', '<div class="warn"><b>Kısa tut</b>Kesme işlevine <b class="in">delay</b> yazma, program kilitlenir. Ekrana yazma işini de loop’a bırak.</div><div class="note"><b>volatile</b><span>Kesme içinde değişen değişkenin başına yazılır. Yazılmazsa loop eski değeri kullanabilir.</span></div>');
    choose($('#irmod', el), [['m', MK.map((m) => [m, m])]], ([m], c) => `<p>Mod, kesmenin <b>hangi anda</b> çalışacağını söyler. Turuncu noktalar o anlardır.</p>${c(0)}${fig(edgeFig(2, m))}${rows([['Çalışır', MD[m][0]], ['2 basışta', `${cnt(2, m)} kez`, 1]])}<p>${MD[m][1]}</p>`);
    $('#irmod', el).insertAdjacentHTML('afterend', '<details class="st"><summary><span style="flex:1">Ek bilgi: Buton sıçraması</span><span class="chev">›</span></summary><p>Butonun kontağı basınca birkaç milisaniye <b>titrer</b>. Kesme çok hızlı olduğu için bir basışı birkaç kez sayabilir. Çözümü 17. uygulamada.</p></details><details class="st"><summary><span style="flex:1">Ek bilgi: Öbür kesmeler</span><span class="chev">›</span></summary><p><b>LOW</b> modu, pin 0 V’ta kaldıkça kesmeyi tekrar tekrar çalıştırır, az kullanılır.</p><p><b>Zamanlayıcı kesmesi</b> buton beklemez, belirli aralıklarla kendiliğinden çalışır. Uno’da üç zamanlayıcı vardır. delay ve millis de bunlardan birini kullanır.</p></details>');
    example($('#irorn', el), { n: 3, m: 'FALLING' }, mkI, (r, o) => {
      if (r.k === 's') return `<p>loop içinde <code>delay(${r.d});</code> çalışıyor. Bekleme başladıktan <b>${r.b} ms</b> sonra butona basıldı. LED kaç ms sonra yanar?</p>${o ? rows([['if ile', `Buton basılı kalırsa ${r.d} − ${r.b} = ${r.d - r.b} ms sonra`], ['Kesme ile', 'Hemen', 1]]) : ''}`;
      return `<p>Mod <b>${r.m}</b>. Butona <b>${r.n}</b> kez basılıp bırakıldı. Kesme işlevi kaç kez çalışır?</p>${fig(edgeFig(r.n, o ? r.m : null))}${o ? rows([['Çalışır', MD[r.m][0]], ['Sayı', r.m === 'CHANGE' ? `${r.n} × 2 = ${2 * r.n} kez` : `${r.n} kez`, 1]]) : ''}`;
    });
    mountMcq($('#irsoru', el), iNext); mountTabs(el);
  },
};

/* ===================== EEPROM ===================== */
const TY = { byte: [1, 200], int: [2, 1000], long: [4, 100000], float: [4, 3.14] };
const bytes = (ty, v) => { const b = new DataView(new ArrayBuffer(4)); if (ty === 'float') b.setFloat32(0, v, true); else b.setInt32(0, v, true); return Object.fromEntries(Array.from({ length: TY[ty][0] }, (_, i) => [i, b.getUint8(i)])); };
const PW = { on: 'Program çalışırken değişken RAM’de durur.', off: 'RAM <b>silinir</b>. EEPROM’daki bilgi kalır.', re: 'Program baştan başlar. EEPROM’daki bilgi <b>hâlâ yerindedir</b>, okunup kullanılır.' };
const mkE = () => { const k = pick(['w', 'o', 'a', 'p']); return k === 'w' ? { k, v: pick([200, 256, 260, 300, 400, 500, 513, 600, 1000]) } : k === 'o' ? { k, s: pick([1, 10, 60]) } : k === 'a' ? { k, v: pick([4, 9, 17, 41]), n: pick([2, 3, 5]) } : { k, a: pick([0, 2, 10, 20]), ty: pick(['byte', 'int', 'long', 'float']) }; };
const omr = (s) => { const h = (100000 * s) / 3600; return h < 72 ? `yaklaşık ${Math.round(h)} saat` : `yaklaşık ${Math.round(h / 24)} gün`; };
const eNext = deckOf(() => [
  ...[0, 1].map(() => () => { const v = pick([260, 300, 400, 500, 600]), m = v % 256; return [`<code>EEPROM.write(0, ${v});</code> Hücreye kaç yazılır?`, String(m), wr(m, [v, 255, 0, m + 1]), `Bir hücre en çok 255 tutar: ${v} − ${v - m} = ${m}.`]; }),
  () => { const a = pick([0, 4, 10]), ty = pick(['int', 'long', 'float']), s = TY[ty][0]; return [`<code>${ty}</code> türü bir değer ${a}. adrese put ile yazıldı. Sıradaki boş adres kaçtır?`, String(a + s), wr(a + s, [a + 1, a + 2, a + 4, a + 8]), `${ty} ${s} hücre kaplar: ${a} + ${s} = ${a + s}.`]; },
  () => { const v = pick([5, 12, 30]); return [`Hücrede <b>${v}</b> yazıyor. Enerji kesilip geri geldi. <code>EEPROM.read(0)</code> kaç verir?`, String(v), ['0', '255', String(v + 1)], 'EEPROM’daki bilgi enerji kesilince silinmez.']; },
  () => ['Enerji kesilince hangisi silinir?', 'RAM’deki değişken', ['EEPROM’daki bilgi', 'Yüklenen program', 'Hiçbiri'], 'Program flash bellekte, kalıcı bilgiler EEPROM’da durur.'],
  () => ['Uno’nun EEPROM’u kaç hücredir?', '1024', ['255', '100', '32'], '1 kB: adresler 0’dan 1023’e kadar.'],
  () => ['Hiç yazılmamış hücre okununca kaç gelir?', '255', ['0', '1', '1023'], 'Yeni hücrenin bütün bitleri 1’dir.'],
  () => ['Değer aynıysa yeniden yazmayan komut hangisidir?', 'EEPROM.update', ['EEPROM.write', 'EEPROM.read', 'EEPROM.length'], 'update önce okur, farklıysa yazar. Böylece ömür uzar.'],
  () => ['EEPROM.write neden loop içine beklemesiz yazılmaz?', 'Hücrenin yazma ömrü biter', ['Program derlenmez', 'RAM silinir', 'LED yanmaz'], 'Bir hücre yaklaşık 100.000 kez yazılır.'],
  () => ['<b>int</b> değeri tek komutla yazan hangisidir?', '<code>EEPROM.put(0, x);</code>', ['<code>EEPROM.write(0, x);</code>', '<code>EEPROM.read(0);</code>', '<code>EEPROM.length();</code>'], 'write yalnız 1 hücre yazar, int 2 hücredir.'],
]);
export const EEP_TOPIC = {
  id: 'eeprom', title: 'EEPROM', short: 'Enerji kesilince silinmeyen bellek',
  html: tabs([['ned', 'Nedir?'], ['cal', 'Çalıştır'], ['put', 'put, get'], ['orn', 'Örnek'], ['soru', 'Alıştırma']], 'ee'),
  mount: (el) => {
    choose($('#eened', el), [['k', [['on', 'Çalışıyor'], ['off', 'Kesildi'], ['re', 'Geri geldi']]]], ([k], c) => `<p>Değişkenler RAM’de durur. Kalıcı olacak bilgi <b>EEPROM</b>’a yazılır.</p>${c(0)}${fig(powFig(k))}<p>${PW[k]}</p>`);
    $('#eened', el).insertAdjacentHTML('afterend', `<h3>Uno’nun EEPROM’u</h3>${rows([['Hücre sayısı', '1024 (adres 0 – 1023)'], ['Bir hücre', '0 – 255 arası sayı'], ['Yazma ömrü', 'Yaklaşık 100.000 kez'], ['Yeni hücre', '255']])}${codeN('#include <EEPROM.h>\n\nEEPROM.write(0, 25);\nbyte x = EEPROM.read(0);')}<p><b>0</b> adres, <b>25</b> yazılan değerdir. <code>#include</code> satırı programın en üstüne yazılır.</p>`);
    const C = { ac: S_AC, led: S_LED };
    $('#eecal', el).insertAdjacentHTML('beforebegin', '<p>Programı çalıştır, sonra <b>Enerjiyi kes, ver</b> düğmesine birkaç kez bas.</p>');
    mountRun($('#eecal', el), { pow: 1, groups: [['k', [['ac', 'Açılış sayacı'], ['led', 'LED hatırlasın']]]], src: ([k]) => C[k], mon: ([k]) => k === 'ac', keys: ([k]) => (k === 'led' ? [[2, 'Butona bas', 'Butonu bırak', 1]] : []), view: (c, [k]) => `${k === 'led' ? btnFig('up', !c.in(2), c.pins[13] ?? 0) : ''}${cellFig(c.ee.d, 6, [k === 'ac' ? 0 : 1])}`, info: (c) => [['Yazma sayısı', c.ee.n]] });
    $('#eecal', el).insertAdjacentHTML('afterend', '<div class="note"><b>İlk açılışta neden 0?</b><span>Yeni hücre 255’tir. byte 255’ten sonra başa döner: 255 + 1 = 0.</span></div><div class="tip"><b>write yerine update</b><span><b>EEPROM.update</b>, hücrede aynı sayı varsa yazmaz. Ömür uzar.</span></div>');
    choose($('#eeput', el), [['k', Object.keys(TY).map((x) => [x, x])]], ([k], c) => { const [s, v] = TY[k]; return `<p>255’ten büyük ya da virgüllü sayı bir hücreye sığmaz. <b>put</b> onu yan yana hücrelere böler, <b>get</b> geri okur.</p>${c(0)}${codeN(`${k} x = ${v};\nEEPROM.put(0, x);\nEEPROM.get(0, x);`)}${fig(cellFig(bytes(k, v), 6, Array.from({ length: s }, (_, i) => i)))}${rows([['Kapladığı', `${s} hücre`, 1], ['Sıradaki boş', `${s}. adres`]])}`; });
    $('#eeput', el).insertAdjacentHTML('afterend', '<div class="warn"><b>Üst üste yazma</b>0. adrese int yazdıysan sıradaki değeri <b class="in">2. adresten</b> başlat. 1. adrese yazarsan ilk sayı bozulur.</div>');
    example($('#eeorn', el), { k: 'w', v: 300 }, mkE, (r, o) => {
      if (r.k === 'w') { const m = r.v % 256; return `<p><code>EEPROM.write(0, ${r.v});</code> Hücreye kaç yazılır?</p>${o ? `${fig(cellFig({ 0: m }, 6, [0]))}${rows([['Sığar mı?', r.v < 256 ? 'Evet, 255’ten büyük değil' : 'Hayır, 255’ten büyük'], ['Yazılan', r.v < 256 ? m : `${r.v} − ${r.v - m} = ${m}`, 1]])}` : ''}`; }
      if (r.k === 'o') return `<p>Program aynı hücreye <b>${r.s === 60 ? 'dakikada' : r.s === 1 ? 'saniyede' : '10 saniyede'} bir</b> yazıyor. Hücrenin ömrü ne kadar sürede biter?</p>${o ? rows([['Süre', `100.000 × ${r.s} saniye`], ['', omr(r.s), 1]]) : ''}`;
      if (r.k === 'a') return `<p>Açılış sayacı programında hücrede <b>${r.v}</b> yazıyor. Kart <b>${r.n}</b> kez kapatılıp açıldı. Ekranda en son kaç görünür?</p>${o ? rows([['Her açılışta', '1 artar'], ['Son sayı', `${r.v} + ${r.n} = ${r.v + r.n}`, 1]]) : ''}`;
      const s = TY[r.ty][0]; return `<p><code>EEPROM.put(${r.a}, x);</code> x’in türü <b>${r.ty}</b>. Hangi adresler dolar, sıradaki boş adres kaç?</p>${o ? rows([['Kapladığı', `${s} hücre`], ['Dolan', s === 1 ? r.a : `${r.a} – ${r.a + s - 1}`], ['Sıradaki boş', r.a + s, 1]]) : ''}`;
    });
    mountMcq($('#eesoru', el), eNext); mountTabs(el);
  },
};
export { edgeFig, timeFig, powFig };
