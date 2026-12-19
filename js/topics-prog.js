// 11. sınıf 2.6 Program yapısı, değişkenler ve döngüler
import { $, num, shuffle } from './util.js';
import { mountTabs, mountMcq } from './topics-b6.js';
import { rows } from './topics-diode.js';
import { pic, t, INK } from './topics-solder.js';
import { deckOf, tabs, choose, pick } from './topics-vam.js';
import { example } from './topics-guc.js';
import { codeN } from './topics-yukle.js';
import { mountRun, finish, ledFig, fig } from './topics-sim.js';

const OR = '#e07b1f', BL = '#1f62a8';
const L13 = (c) => ledFig([[13, 'k']], c);

/* ===================== Program yapısı ===================== */
const S_BLINK = `
void setup() {
  pinMode(13, OUTPUT);
}

void loop() {
  digitalWrite(13, HIGH);
  delay(1000);
  digitalWrite(13, LOW);
  delay(1000);
}`;
const PART = {
  set: ['setup', 'Program başlayınca <b>bir kez</b> çalışır. Ayarlar buraya yazılır.', 1],
  loo: ['loop', 'setup bitince başlar. Sona gelince <b>başa döner</b>, hiç durmaz.', 5],
  nok: [';', 'Her komutun sonuna konur. Nokta gibidir, “bu iş bitti” der.', 2],
  sus: ['{ }', 'Birlikte çalışacak satırları içine alır. Her <b>{</b> için bir <b>}</b> gerekir.', 10],
  yor: ['//', 'Açıklama yazmak içindir. Kart bu yazıyı <b>okumaz</b>.', 6],
};
const S_PART = S_BLINK.replace('digitalWrite(13, HIGH);', 'digitalWrite(13, HIGH); // yak');

/* ===================== Değişken ===================== */
const boxFig = (v) => { const e = Object.entries(v); return pic(320, 118, e.length ? e.map(([n, x], i) => { const w = e.length > 1 ? 130 : 180, cx = e.length > 1 ? 84 + i * 152 : 160; return `<rect x="${cx - w / 2}" y="38" width="${w}" height="66" rx="8" fill="${OR}" stroke="${INK}" stroke-width="2.5"/>${t(cx, 26, n, 'middle', 18)}<text x="${cx}" y="81" font-size="30" font-weight="800" fill="#fff" text-anchor="middle">${x}</text>`; }).join('') : t(160, 64, 'Henüz değişken yok', 'middle', 16), 'Bellekteki değişken kutuları'); };
const S_VAR = { a: `
int sayi = 5;

void setup() {
  sayi = sayi + 3;
  sayi = sayi * 2;
  sayi++;
}

void loop() { }`, b: `
int a = 4;
int b = 10;

void setup() {
  a = b;
  b = a + 1;
  a = 0;
}

void loop() { }`, c: `
const int ledPin = 13;
int sure = 500;

void setup() {
  pinMode(ledPin, OUTPUT);
}

void loop() {
  digitalWrite(ledPin, HIGH);
  delay(sure);
  digitalWrite(ledPin, LOW);
  delay(sure);
}` };
const VSAY = { a: 'Eşittir işareti “<b>sağdakini soldaki kutuya koy</b>” demektir. <b>sayi++</b> kutudaki sayıyı 1 artırır.', b: '<b>a = b</b> yazınca b’nin değeri a’ya kopyalanır. b değişmez.', c: 'Pin numarasını bir yere yazarsın, her yerde kullanırsın. <b>const</b> yazılan değişken sonradan değişmez.' };
const NAME = [['ledPin', 1, 'Doğru. İkinci kelime büyük harfle başlar.'], ['led_pin', 1, 'Doğru. Alt çizgi kullanılabilir.'], ['led2', 1, 'Doğru. Rakam sonda olabilir.'], ['2led', 0, 'Rakamla başlamaz.'], ['led pin', 0, 'Boşluk olmaz.'], ['ışık', 0, 'Türkçe harf kullanma.'], ['int', 0, 'Komut adı kullanılmaz.'], ['led-pin', 0, 'Eksi işareti olmaz.']];

/* ===================== Tür ===================== */
const TY = {
  bool: ['bool', 1, 'true ya da false', 'bool basili = true;', 'Evet / hayır bilgisi'],
  byte: ['byte', 1, '0 … 255', 'byte pin = 13;', 'Pin numarası, küçük sayı'],
  int: ['int', 2, '−32 768 … 32 767', 'int okunan = 712;', 'En çok kullanılan tür'],
  long: ['long', 4, '−2,1 … 2,1 milyar', 'long sayac = 90000;', 'Büyük sayılar'],
  ul: ['unsigned long', 4, '0 … 4,2 milyar', 'unsigned long zaman = 0;', 'Süre (millis)'],
  flo: ['float', 4, 'Virgüllü sayılar', 'float volt = 3.3;', 'Gerilim, sıcaklık'],
  cha: ['char', 1, 'Tek karakter', 'char harf = \'A\';', 'Bir harf ya da işaret'],
};
const tyFig = (k) => pic(320, 88, `${[0, 1, 2, 3].map((i) => `<rect x="${26 + i * 68}" y="14" width="62" height="38" rx="6" fill="${i < TY[k][1] ? BL : '#e4e2da'}" stroke="${INK}" stroke-width="2"/>`).join('')}${t(160, 76, `Bellekte ${TY[k][1]} bayt yer tutar`, 'middle', 16)}`, `${TY[k][0]} türü ${TY[k][1]} bayt`);

/* ---------- Değişken takibi ---------- */
const opLine = (n) => pick([() => `${n} = ${n} + ${pick([2, 3, 5, 10])};`, () => `${n} = ${n} - ${pick([1, 2, 3])};`, () => `${n} = ${n} * ${pick([2, 3])};`, () => `${n}++;`, () => `${n} += ${pick([2, 4, 5])};`, () => `${n}--;`])();
const mkTr = () => { const n = pick(['sayi', 'x', 'puan', 'hiz']), l = [`int ${n} = ${pick([2, 3, 4, 5, 6, 8, 10])};`]; let p = ''; while (l.length < 4) { const s = opLine(n); if (s !== p) l.push(s); p = s; } return { n, l }; };
const trace = (r) => { const R = finish(`${r.l[0]}\nvoid setup() {\n${r.l.slice(1).join('\n')}\n}`); return { v: R.v[r.n], log: R.log.map(([, v]) => v[r.n]).filter((_, i) => i !== 1) }; };
const numOpts = (v, ex = []) => { const s = new Set(); for (const x of [...ex, v + 1, v - 1, v + 2, v * 2, v + 5]) if (x !== v && s.size < 3) s.add(x); return [...s].map(String); };

const sNext = deckOf(() => [
  ...[0, 1, 2, 3].map(() => () => { const r = mkTr(), { v, log } = trace(r); return [`Sonunda <b>${r.n}</b> kaç olur?${codeN(r.l.join('\n'))}`, v, numOpts(+v, log.slice(0, -1).reverse().map(Number)), `Sırayla: ${log.join(' → ')}`]; }),
  ...shuffle(NAME.filter((x) => !x[1])).slice(0, 2).map((x) => () => ['Hangisi değişken adı <b>olamaz</b>?', `<code>${x[0]}</code>`, shuffle(NAME.filter((y) => y[1])).map((y) => `<code>${y[0]}</code>`), x[2]]),
  () => ['Açılışta bir kez çalışan bölüm hangisidir?', '<code>setup</code>', ['<code>loop</code>', '<code>delay</code>', '<code>int</code>'], 'loop ise sürekli tekrarlanır.'],
  () => ['Pin ayarı nereye yazılır?', '<code>setup</code> içine', ['<code>loop</code> sonuna', 'Açıklamaya', 'Hiçbir yere'], 'Ayar bir kez yapılınca yeter.'],
  () => ['3,7 sayısını saklamak için hangi tür gerekir?', 'float', ['int', 'byte', 'bool'], 'int, virgülden sonrasını atar, 3 kalır.'],
  () => ['Pin numarası için hangi tür yeter?', 'byte', ['float', 'unsigned long', 'String'], 'byte 0 ile 255 arasını tutar, 1 bayt yer kaplar.'],
  () => ['60 000 sayısı hangisine sığmaz?', 'int', ['long', 'unsigned long', 'float'], 'int en çok 32 767 tutar.'],
  () => ['<code>//</code> işaretinden sonra yazılan ne olur?', 'Kart okumaz, açıklamadır', ['İki kez çalışır', 'Seri ekrana yazılır', 'Hata verir'], 'Kodu okuyan kişi içindir.'],
  () => ['<code>const</code> ne demektir?', 'Değeri sonradan değişmez', ['Değeri hep sıfırdır', 'Virgüllü sayıdır', 'Yalnız loop’ta kullanılır'], 'Pin numarası için uygundur.'],
]);

export const PROG_TOPIC = {
  id: 'program-yapisi', title: 'Program Yapısı ve Değişkenler', short: 'setup, loop, değişken, veri türleri',
  html: tabs([['yap', 'Yapı'], ['deg', 'Değişken'], ['tur', 'Tür'], ['orn', 'Örnek'], ['soru', 'Alıştırma']], 'pg'),
  mount: (el) => {
    mountRun($('#pgyap', el), { src: () => S_BLINK, view: L13 });
    $('#pgyap', el).insertAdjacentHTML('afterend', '<h3>Parçaları</h3><div id="pgpar"></div>');
    choose($('#pgpar', el), [['k', Object.entries(PART).map(([k, v]) => [k, v[0]])]], ([k], c) => `${c(0)}${codeN(S_PART, PART[k][2], 'hl-now')}<p>${PART[k][1]}</p>`);
    $('#pgdeg', el).insertAdjacentHTML('beforebegin', '<p><b>Değişken</b>, içinde değer duran <b>adlı bir kutudur</b>.</p>');
    mountRun($('#pgdeg', el), { groups: [['v', [['a', 'Tek kutu'], ['b', 'İki kutu'], ['c', 'LED süresi']]]], src: ([k]) => S_VAR[k], view: (c, [k]) => (k === 'c' ? L13(c) : boxFig(c.vars())), info: (c, [k]) => (k === 'c' ? Object.entries(c.vars()).map(([a, b]) => [a, b]) : []) });
    $('#pgdeg', el).insertAdjacentHTML('afterend', `<div class="note"><b>Aklında kalsın</b><span>${VSAY.a}</span></div><details class="st"><summary><span style="flex:1">Öbür örnekler ne anlatıyor?</span><span class="chev">›</span></summary><p><b>İki kutu:</b> ${VSAY.b}</p><p><b>LED süresi:</b> ${VSAY.c}</p></details><h3>Ad verme</h3><div id="pgad"></div>`);
    choose($('#pgad', el), [['k', NAME.map((x, i) => [String(i), x[0]])]], ([k], c) => `${c(0)}${rows([[NAME[k][0], NAME[k][1] ? 'Olur' : 'Olmaz', NAME[k][1]]])}<p>${NAME[k][2]} Büyük ve küçük harf farklıdır: <b>LED</b> ile <b>led</b> iki ayrı addır.</p>`);
    choose($('#pgtur', el), [['k', Object.entries(TY).map(([k, v]) => [k, v[0]])]], ([k], c) => `${c(0)}${fig(tyFig(k))}${rows([['Alabildiği', TY[k][2]], ['Nerede', TY[k][4]]])}${codeN(TY[k][3])}`);
    $('#pgtur', el).insertAdjacentHTML('afterend', '<div class="warn"><b>Taşma</b>Kutuya sığmayan sayı yanlış görünür. byte türünde <b class="in">255 + 1 = 0</b> olur.</div><details class="st"><summary><span style="flex:1">Ek bilgi: Nerede tanımlanır?</span><span class="chev">›</span></summary><p>En üstte tanımlanan değişkeni <b>bütün program</b> kullanır. Süslü parantez içinde tanımlanan, yalnız <b>o parantezin içinde</b> geçerlidir.</p></details>');
    example($('#pgorn', el), { n: 'sayi', l: ['int sayi = 5;', 'sayi = sayi + 3;', 'sayi = sayi * 2;', 'sayi++;'] }, mkTr, (r, o) => { const T = trace(r); return `<p>Satırlar sırayla çalışıyor. Sonunda <b>${r.n}</b> kaç olur?</p>${codeN(r.l.join('\n'))}${o ? rows(T.log.map((v, i) => [`${i + 1}. satır`, v, i === T.log.length - 1])) : ''}`; });
    mountMcq($('#pgsoru', el), sNext); mountTabs(el);
  },
};

/* ===================== Döngüler ===================== */
const S_FOR = { a: `
void setup() {
  pinMode(13, OUTPUT);
  for (int i = 0; i < 3; i++) {
    digitalWrite(13, HIGH);
    delay(300);
    digitalWrite(13, LOW);
    delay(300);
  }
}

void loop() { }`, b: `
void setup() {
  for (int i = 2; i <= 5; i++) {
    pinMode(i, OUTPUT);
  }
}

void loop() { }` };
const FOR3 = { bas: ['Başlangıç', 'int i = 0', 'Sayaç kurulur. Yalnız <b>ilk başta</b> çalışır.'], kos: ['Koşul', 'i < 3', 'Her turdan önce bakılır. <b>Doğruysa</b> içeri girilir, yanlışsa döngü biter.'], art: ['Artırma', 'i++', 'Her turun <b>sonunda</b> çalışır. Sayaç 1 artar.'] };
const forFig = (k) => { const P = [['bas', 'int i = 0;', 46, 92], ['kos', 'i < 3;', 146, 60], ['art', 'i++', 214, 42]]; return pic(320, 92, `${t(6, 52, 'for (', 'start', 17)}${P.map(([id, s, x, w]) => `<rect x="${x}" y="30" width="${w}" height="34" rx="6" fill="${id === k ? OR : '#fff'}" stroke="${INK}" stroke-width="2"/><text x="${x + w / 2}" y="53" font-size="16" font-weight="800" fill="${id === k ? '#fff' : INK}" text-anchor="middle">${s.replace('<', '&lt;')}</text>`).join('')}${t(262, 52, ') {', 'start', 17)}`, 'for döngüsünün üç bölümü'); };
const S_WH = { w: `
int x = 0;

void setup() {
  pinMode(13, OUTPUT);
  while (x < 3) {
    digitalWrite(13, HIGH);
    delay(300);
    digitalWrite(13, LOW);
    delay(300);
    x++;
  }
}

void loop() { }`, d: `
int x = 5;

void setup() {
  pinMode(13, OUTPUT);
  do {
    digitalWrite(13, HIGH);
    delay(300);
    digitalWrite(13, LOW);
    delay(300);
    x++;
  } while (x < 3);
}

void loop() { }` };
const PINS8 = [2, 3, 4, 5, 6, 7, 8, 9];
export const S_KARA = `
int sure = 100;

void setup() {
  for (int i = 2; i <= 9; i++) {
    pinMode(i, OUTPUT);
  }
}

void loop() {
  for (int i = 2; i <= 9; i++) {
    digitalWrite(i, HIGH);
    delay(sure);
    digitalWrite(i, LOW);
  }
  for (int i = 8; i >= 3; i--) {
    digitalWrite(i, HIGH);
    delay(sure);
    digitalWrite(i, LOW);
  }
}`;
const S_LED = { yur: S_KARA.replace(/\n  for \(int i = 8[\s\S]*/, '\n}'), kar: S_KARA, dol: `
int sure = 100;

void setup() {
  for (int i = 2; i <= 9; i++) {
    pinMode(i, OUTPUT);
  }
}

void loop() {
  for (int i = 2; i <= 9; i++) {
    digitalWrite(i, HIGH);
    delay(sure);
  }
  for (int i = 2; i <= 9; i++) {
    digitalWrite(i, LOW);
    delay(sure);
  }
}` };
const mkFor = () => {
  const dn = Math.random() < 0.25, a = dn ? pick([5, 6, 8, 10]) : pick([0, 1, 2, 3]), s = pick([1, 1, 1, 2]), n = pick([3, 4, 5, 6]), eq = Math.random() < 0.5;
  const last = dn ? Math.max(a - s * (n - 1), 0) : a + s * (n - 1), c = dn ? `i ${eq ? '>=' : '>'} ${eq ? last : last - 1}` : `i ${eq ? '<=' : '<'} ${eq ? last : last + 1}`;
  return { h: `for (int i = ${a}; ${c}; ${s === 1 ? (dn ? 'i--' : 'i++') : dn ? 'i -= 2' : 'i += 2'})` };
};
const vals = (r) => finish(`void setup() {\n${r.h} {\ndelay(1);\n}\n}`).log.filter(([, , s]) => /bekler/.test(s)).map(([, v]) => v.i);
const forCode = (r) => codeN(`${r.h} {\n  // içerideki komutlar\n}`);
const lNext = deckOf(() => [
  ...[0, 1, 2].map(() => () => { const r = mkFor(), v = vals(r); return [`Döngü kaç kez döner?${forCode(r)}`, `${v.length} kez`, numOpts(v.length).map((x) => `${x} kez`), `i sırayla ${v.join(', ')} olur.`]; }),
  ...[0, 1].map(() => () => { const r = mkFor(), v = vals(r); return [`i’nin içerideki <b>son</b> değeri kaçtır?${forCode(r)}`, v.at(-1), numOpts(+v.at(-1)), `i sırayla ${v.join(', ')} olur.`]; }),
  () => ['for’un hangi bölümü yalnız bir kez çalışır?', 'Başlangıç', ['Koşul', 'Artırma', 'İçerideki komutlar'], 'Sayaç ilk başta bir kez kurulur.', forFig('')],
  () => ['Koşulu hiç yanlış olmayan döngü ne yapar?', 'Sonsuza kadar döner', ['Bir kez döner', 'Hiç dönmez', 'Derlenmez'], 'Örneğin x’i artırmayı unutursan <code>while (x &lt; 3)</code> bitmez.'],
  () => ['Koşul baştan yanlış olsa da bir kez çalışan hangisidir?', 'do – while', ['while', 'for', 'Hiçbiri'], 'Önce işi yapar, koşula sonra bakar.'],
  () => ['Döngüden hemen çıkmak için ne yazılır?', '<code>break;</code>', ['<code>delay;</code>', '<code>setup;</code>', '<code>stop;</code>'], 'Program döngünün altından sürer.'],
  () => ['8 LED’i sırayla yakmak için neden for kullanılır?', 'Kod kısalır', ['LED’ler daha parlak yanar', 'Direnç gerekmez', 'Pin sayısı artar'], 'Aynı satırlar 8 kez yazılmaz, i pin numarası olur.', ledFig(PINS8.map((p) => [p, 'k']), { pins: { 4: 1 } })],
]);

export const LOOP_TOPIC = {
  id: 'donguler', title: 'Döngüler', short: 'for, while, do – while, kara şimşek',
  html: tabs([['for', 'for'], ['whi', 'while'], ['led', 'Işık'], ['orn', 'Örnek'], ['soru', 'Alıştırma']], 'dg'),
  mount: (el) => {
    $('#dgfor', el).insertAdjacentHTML('beforebegin', '<p>Aynı işi birkaç kez yaptırmak için <b>döngü</b> kullanılır.</p>');
    choose($('#dgfor', el), [['k', Object.entries(FOR3).map(([k, v]) => [k, v[0]])]], ([k], c) => `${fig(forFig(k))}${c(0)}<p>${FOR3[k][2]}</p>`);
    $('#dgfor', el).insertAdjacentHTML('afterend', '<h3>Satır satır izle</h3><div id="dgf2"></div>');
    const I = (c) => { const v = c.vars(); return [['i', v.i ?? 'yok']]; };
    mountRun($('#dgf2', el), { groups: [['f', [['a', '3 kez yak'], ['b', 'Pinleri ayarla']]]], src: ([k]) => S_FOR[k], view: (c, [k]) => (k === 'a' ? L13(c) : ledFig([2, 3, 4, 5].map((p) => [p, 'k']), c)), info: I });
    mountRun($('#dgwhi', el), { groups: [['w', [['w', 'while'], ['d', 'do – while']]]], src: ([k]) => S_WH[k], view: L13, info: (c) => [['x', c.vars().x ?? 'yok']] });
    $('#dgwhi', el).insertAdjacentHTML('beforebegin', '<p><b>while</b> önce koşula bakar. <b>do – while</b> önce işi yapar, sonra bakar.</p>');
    $('#dgwhi', el).insertAdjacentHTML('afterend', '<div class="note"><b>Hangisini seçerim?</b>Kaç kez döneceği belliyse <b class="in">for</b>, bir şey olana kadar dönecekse <b class="in">while</b>.</div><div class="warn"><b>Sonsuz döngü</b>Koşulu değiştiren satırı unutma. Yoksa program orada takılır.</div>');
    mountRun($('#dgled', el), { groups: [['l', [['yur', 'Yürüyen ışık'], ['kar', 'Kara şimşek'], ['dol', 'Dolup boşalan']]], ['s', [['200', '200 ms'], ['100', '100 ms'], ['50', '50 ms']]]], src: ([k, s]) => S_LED[k].replace('sure = 100', `sure = ${s}`), view: (c) => ledFig(PINS8.map((p) => [p, 'k']), c), info: I });
    $('#dgled', el).insertAdjacentHTML('afterend', '<div class="tip"><b>İpucu</b>Burada <b class="in">i</b> aynı zamanda pin numarasıdır. Her turda sıradaki LED’e geçilir.</div><details class="st"><summary><span style="flex:1">Ek bilgi: break</span><span class="chev">›</span></summary><p><b>break;</b> yazan satıra gelince döngü hemen biter. Program döngünün altından sürer.</p></details>');
    example($('#dgorn', el), { h: 'for (int i = 2; i <= 5; i++)' }, mkFor, (r, o) => { const v = vals(r); return `<p>Döngü kaç kez döner? <b>i</b> hangi değerleri alır?</p>${forCode(r)}${o ? rows([['i', v.join(', ')], ['Dönme', `${num(v.length)} kez`, 1]]) : ''}`; });
    mountMcq($('#dgsoru', el), lNext); mountTabs(el);
  },
};
export { forFig, S_BLINK };
