// 11. sınıf 2.8 Seri port: ekrana yazma, bilgisayardan veri alma
import { $ } from './util.js';
import { mountTabs, mountMcq } from './topics-b6.js';
import { rows } from './topics-diode.js';
import { pic, t, line, INK } from './topics-solder.js';
import { deckOf, tabs, choose, pick } from './topics-vam.js';
import { example } from './topics-guc.js';
import { codeN } from './topics-yukle.js';
import { mountRun, finish, ledFig, fig, monitor, PCB, BLK, tw } from './topics-sim.js';
import { btnFig } from './topics-giris.js';

const RND = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const LED = [[13, 'k']];

/* ===================== Çizimler ===================== */
// d: 'tx' karttan bilgisayara, 'rx' bilgisayardan karta
export const linkFig = (d) => pic(320, 168, `<rect x="10" y="30" width="112" height="76" rx="6" fill="#3b444a" stroke="${INK}" stroke-width="2"/><rect x="17" y="37" width="98" height="62" fill="#fff"/>${tw(66, 58, 'Seri ekran\u200b', 14, INK)}${tw(66, 82, d === 'tx' ? '25' : 'A', 18, '#007c82')}<path d="M0 112H132L124 126H8Z" fill="#8b949a" stroke="${INK}" stroke-width="2"/>
  ${line('M132 118H198', '#2f6fb0', 8)}${t(165, 146, 'USB', 'middle', 15)}${d === 'tx' ? line('M194 84H138M150 74L138 84L150 94', '#e07b1f', 5) : line('M138 84H194M182 74L194 84L182 94', '#e07b1f', 5)}
  <rect x="200" y="34" width="114" height="96" rx="8" fill="${PCB}" stroke="#075a60" stroke-width="2"/>${tw(257, 60, 'UNO', 17, '#fff')}${[['0 RX', 228, 'rx'], ['1 TX', 286, 'tx']].map(([s, x, k]) => `<rect x="${x - 26}" y="84" width="52" height="28" rx="4" fill="${k === d ? '#e07b1f' : BLK}"/>${tw(x, 104, s, 15, '#fff')}`).join('')}`, d === 'tx' ? 'Uno USB kablosuyla bilgisayara veri gönderiyor' : 'Bilgisayar USB kablosuyla Uno’ya veri gönderiyor');

/* ===================== Programlar ===================== */
export const S_HI = `
void setup() {
  Serial.begin(9600);
}

void loop() {
  Serial.println("Merhaba");
  delay(1000);
}`;
const S_YAZ = { hi: S_HI, yan: `
int sayi = 0;

void setup() {
  Serial.begin(9600);
}

void loop() {
  sayi++;
  Serial.print("Tur: ");
  Serial.println(sayi);
  delay(700);
}`, tek: `
int sayi = 0;

void setup() {
  Serial.begin(9600);
}

void loop() {
  sayi++;
  Serial.print(sayi);
  Serial.print(" ");
  delay(700);
}` };
export const S_MIL = `
void setup() {
  Serial.begin(9600);
}

void loop() {
  Serial.println(millis());
  delay(1000);
}`;
export const S_BTN = `
const byte buton = 2;

void setup() {
  Serial.begin(9600);
  pinMode(buton, INPUT_PULLUP);
}

void loop() {
  int durum = digitalRead(buton);
  Serial.println(durum);
  delay(500);
}`;
export const S_AB = `
void setup() {
  pinMode(13, OUTPUT);
  Serial.begin(9600);
}

void loop() {
  if (Serial.available() > 0) {
    char gelen = Serial.read();
    if (gelen == 'A') {
      digitalWrite(13, HIGH);
    }
    if (gelen == 'B') {
      digitalWrite(13, LOW);
    }
  }
}`;
export const S_STR = `
void setup() {
  pinMode(13, OUTPUT);
  Serial.begin(9600);
}

void loop() {
  if (Serial.available() > 0) {
    String gelen = Serial.readString();
    Serial.println(gelen);
    if (gelen == "yak") {
      digitalWrite(13, HIGH);
    }
    if (gelen == "kapat") {
      digitalWrite(13, LOW);
    }
  }
}`;
export const S_INT = `
void setup() {
  pinMode(13, OUTPUT);
  Serial.begin(9600);
}

void loop() {
  if (Serial.available() > 0) {
    int adet = Serial.parseInt();
    for (int i = 0; i < adet; i++) {
      digitalWrite(13, HIGH);
      delay(300);
      digitalWrite(13, LOW);
      delay(300);
    }
  }
}`;
const S_OKU = { ab: S_AB, str: S_STR, int: S_INT }, SND = { ab: ['A', 'B', 'a'], str: ['yak', 'kapat', 'Yak'], int: ['2', '3', '5'] };
const OSAY = { ab: '<b>Serial.read()</b> sıradaki <b>tek karakteri</b> alır. Büyük harf ile küçük harf farklıdır: <b>a</b> gönderince LED yanmaz.', str: '<b>Serial.readString()</b> gelen yazının <b>tamamını</b> alır. Gerçek kartta yazının bittiğini anlamak için yaklaşık <b>1 saniye</b> bekler.', int: '<b>Serial.parseInt()</b> gelen yazının içindeki <b>tam sayıyı</b> alır. LED o kadar kez yanıp söner.' };

/* ---------- Ekrana ne yazar? ---------- */
const mk = () => { const k = pick(['ayr', 'for', 'say']), r = { k, a: RND(2, 9), b: RND(2, 9), ln: pick([0, 1]) }; if (k === 'for') r.b = RND(2, 5); return r; };
const body = (r) => (r.k === 'ayr' ? `int x = ${r.a};\nSerial.print${r.ln ? 'ln' : ''}("x = ");\nSerial.println(x);\nSerial.println(x + ${r.b});` : r.k === 'for' ? `for (int i = 1; i <= 3; i++) {\n  Serial.print${r.ln ? 'ln' : ''}(i * ${r.b});\n}` : `int x = ${r.a};\nSerial.print(x);\nSerial.print${r.ln ? 'ln' : ''}("+");\nSerial.println(${r.b});\nSerial.print(x + ${r.b});`);
const out = (r) => finish(`void setup() {\n${body(r)}\n}\nvoid loop() { }`).c.ser.trim();
const bad = (r) => { const o = out(r), one = out({ ...r, ln: +!r.ln }), s = new Set([one, o.replace(/\n/g, ''), o.replace(/(\d)(?=\d|$)/, '$1\n').trim(), o.split('\n').reverse().join('\n'), `${o}${r.k === 'for' ? `\n${r.b * 4}` : '\n0'}`, r.k === 'for' ? '1\n2\n3' : `x\n${r.b}`]); s.delete(o); return [...s].slice(0, 3); };
const ht = (s) => `<span class="sr-out">${s.replace(/\n/g, '<br>')}</span>`;

/* ---------- Alıştırma ---------- */
const sNext = deckOf(() => [
  ...[0, 1, 2].map(() => () => { const r = mk(); return [`Seri ekranda ne görünür?${codeN(body(r))}`, ht(out(r)), bad(r).map(ht), 'println yazdıktan sonra alt satıra geçer, print geçmez.']; }),
  () => { const p = pick(['A', 'B']); return [`LED ${p === 'A' ? 'sönük' : 'yanık'}. Bilgisayardan <b>${p}</b> gönderildi. Ne olur?${codeN("char gelen = Serial.read();\nif (gelen == 'A') digitalWrite(13, HIGH);\nif (gelen == 'B') digitalWrite(13, LOW);")}`, p === 'A' ? 'LED yanar' : 'LED söner', [p === 'A' ? 'LED söner' : 'LED yanar', 'LED değişmez', 'Kart sıfırlanır'], `Gelen ${p}, ${p === 'A' ? 'ilk' : 'ikinci'} koşula uyar.`]; },
  () => ['Ekranda anlamsız işaretler çıkıyor. İlk neye bakarsın?', 'Hız (baud) aynı mı', ['LED doğru mu', 'Pil dolu mu', 'Ekran parlak mı'], 'Seri ekrandaki hız, Serial.begin içindeki sayıyla aynı olmalı.'],
  () => ['Seri port kullanırken hangi pinler boş bırakılır?', '0 ve 1', ['2 ve 3', '12 ve 13', 'A0 ve A1'], '0 RX, 1 TX’tir. USB haberleşmesi bu pinleri kullanır.', linkFig('tx')],
  () => ['Haberleşmeyi başlatan satır nereye yazılır?', 'setup içine, bir kez', ['loop içine, her turda', 'Programın en sonuna', 'if içine'], '<code>Serial.begin(9600);</code> bir kez yeter.'],
  () => ['<code>Serial.available()</code> ne verir?', 'Bekleyen karakter sayısını', ['Haberleşme hızını', 'Gelen yazıyı', 'Pin numarasını'], '0’dan büyükse okunacak veri vardır.'],
  () => ['9600 baud ne demektir?', 'Saniyede 9600 bit', ['Saniyede 9600 volt', '9600 satır', '9600 milisaniye'], 'Haberleşmenin hızıdır.'],
  () => ['Gelen <b>tek karakteri</b> okuyan hangisidir?', '<code>Serial.read()</code>', ['<code>Serial.print()</code>', '<code>Serial.begin()</code>', '<code>digitalRead()</code>'], 'Yazının tamamı için readString kullanılır.', linkFig('rx')],
]);

export const SER_TOPIC = {
  id: 'seri-port', title: 'Seri Port', short: 'Serial.print, seri ekran, bilgisayardan veri alma',
  html: tabs([['yaz', 'Yaz'], ['but', 'Buton'], ['oku', 'Oku'], ['orn', 'Örnek'], ['soru', 'Alıştırma']], 'sp'),
  mount: (el) => {
    $('#spyaz', el).insertAdjacentHTML('beforebegin', `<p>Uno, USB kablosundan bilgisayara <b>yazı gönderir</b>. Gelen yazı editörün <b>Seri ekran</b> penceresinde görünür.</p>${fig(linkFig('tx'))}`);
    mountRun($('#spyaz', el), { mon: () => 1, groups: [['k', [['hi', 'Merhaba'], ['yan', 'Yazı ve sayı'], ['tek', 'print']]]], src: ([k]) => S_YAZ[k] });
    $('#spyaz', el).insertAdjacentHTML('afterend', `${rows([['print', 'Yazar, aynı satırda kalır'], ['println', 'Yazar, alt satıra geçer']])}<h3>Hız aynı olmalı</h3><div id="sphiz"></div><div class="warn"><b>0 ve 1 boş kalsın</b>Seri port bu iki pini kullanır. Bir şey bağlıysa program da yüklenmeyebilir.</div><details class="st"><summary><span style="flex:1">Ek bilgi: Sayıyı biçimli yazma</span><span class="chev">›</span></summary>${rows([['print(78, BIN)', '1001110'], ['print(78, HEX)', '4E'], ['print(1.234, 1)', '1.2']])}<p>Ondalıklı sayı normalde <b>2 basamakla</b> yazılır.</p></details>`);
    choose($('#sphiz', el), [['b', [['9600', '9600 baud'], ['115200', '115200 baud']]]], ([b], c) => `<p>Programda <code>Serial.begin(9600);</code> yazıyor. Seri ekranda seçilen hız:</p>${c(0)}${monitor(b === '9600' ? 'Merhaba\nMerhaba\nMerhaba' : '�x��~�\n��x�\u00a0�~��', b, 3)}<p>${b === '9600' ? 'İki hız aynı, yazı okunur.' : 'Hızlar farklı, yazı <b>okunmaz</b>. Kart bozuk değildir, listeden 9600’ü seç.'}</p>`);
    $('#spbut', el).insertAdjacentHTML('beforebegin', '<p>Seri ekran, programın <b>içini görmeni</b> sağlar. Pin kaç okuyor? Değişken kaç oldu? Ekrana yazdır, bak.</p>');
    mountRun($('#spbut', el), { mon: () => 1, src: () => S_BTN, keys: () => [[2, 'Butona bas', 'Butonu bırak', 1]], view: (c) => btnFig('up', !c.in(2), null) });
    $('#spbut', el).insertAdjacentHTML('afterend', '<div class="tip"><b>Hata ararken</b><span>Programın çalışmıyorsa araya <code>Serial.println</code> koy. Nereye kadar geldiğini ekrandan görürsün.</span></div>');
    $('#spoku', el).insertAdjacentHTML('beforebegin', `<p>Bilgisayar da karta yazı gönderir. <b>Serial.available()</b> bekleyen karakter sayısını verir.</p>${fig(linkFig('rx'))}<p><b>Çalıştır</b>’a bas, sonra bir yazı gönder.</p>`);
    mountRun($('#spoku', el), { mon: ([k]) => k === 'str', groups: [['k', [['ab', 'Tek karakter'], ['str', 'Yazı'], ['int', 'Sayı']]]], src: ([k]) => S_OKU[k], send: ([k]) => SND[k], view: (c) => ledFig(LED, c), info: (c) => [['Bekleyen', c.rx ? c.rx : 'yok']] });
    $('#spoku', el).insertAdjacentHTML('afterend', '<div id="spacik"></div><div class="note"><b>Satır sonu</b><span>Seri ekranın altındaki listeden <b>Satır sonu yok</b> seç. Yoksa yazının sonuna görünmeyen bir karakter eklenir ve <code>gelen == "yak"</code> tutmaz.</span></div>');
    const ac = () => { const k = $('#spoku [data-k][aria-pressed="true"], #spoku [data-k].on', el)?.dataset.k || 'ab', b = $('#spacik', el); if (b.dataset.a !== k) { b.dataset.a = k; b.innerHTML = `<p>${OSAY[k]}</p>`; } };
    ac(); $('#spoku', el).addEventListener('click', () => ac());
    example($('#sporn', el), { k: 'ayr', a: 5, b: 3, ln: 0 }, mk, (r, o) => `<p>Seri ekranda ne görünür?</p>${codeN(body(r))}${o ? monitor(out(r), 9600, out(r).split('\n').length) : ''}`);
    mountMcq($('#spsoru', el), sNext); mountTabs(el);
  },
};
