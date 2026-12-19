// 11. sınıf 2.7 Dijital çıkış
import { $, num, shuffle } from './util.js';
import { mountTabs, mountMcq } from './topics-b6.js';
import { rows } from './topics-diode.js';
import { deckOf, tabs, choose, pick } from './topics-vam.js';
import { example } from './topics-guc.js';
import { codeN } from './topics-yukle.js';
import { mountRun, ledFig, wireFig, relayFig, fig } from './topics-sim.js';

const TL = [[13, 'k'], [12, 's'], [11, 'y']], AD = ['Kırmızı', 'Sarı', 'Yeşil'];
const CMD = {
  pin: ['pinMode', 'pinMode(13, OUTPUT);', 'Pini <b>çıkış</b> yapar. setup içine bir kez yazılır.'],
  hig: ['HIGH', 'digitalWrite(13, HIGH);', 'Pine <b>5 V</b> verir. HIGH yerine <b>1</b> de yazılır.'],
  low: ['LOW', 'digitalWrite(13, LOW);', 'Pini <b>0 V</b> yapar. LOW yerine <b>0</b> da yazılır.'],
  del: ['delay', 'delay(1000);', 'Programı bekletir. Sayı <b>milisaniyedir</b>: 1000 ms = 1 saniye. Bu sürede pin olduğu gibi kalır.'],
};
const blink = (p, a, b) => `
void setup() {
  pinMode(${p}, OUTPUT);
}

void loop() {
  digitalWrite(${p}, HIGH);
  delay(${a});
  digitalWrite(${p}, LOW);
  delay(${b});
}`;
export const S_TRAFIK = `
const byte kirmizi = 13;
const byte sari = 12;
const byte yesil = 11;

void setup() {
  pinMode(kirmizi, OUTPUT);
  pinMode(sari, OUTPUT);
  pinMode(yesil, OUTPUT);
}

void loop() {
  digitalWrite(kirmizi, HIGH);
  delay(3000);
  digitalWrite(sari, HIGH);
  delay(1000);
  digitalWrite(kirmizi, LOW);
  digitalWrite(sari, LOW);
  digitalWrite(yesil, HIGH);
  delay(3000);
  digitalWrite(yesil, LOW);
  digitalWrite(sari, HIGH);
  delay(1000);
  digitalWrite(sari, LOW);
}`;
const SRC = { tek: blink(13, 500, 500), iki: `
void setup() {
  pinMode(13, OUTPUT);
  pinMode(12, OUTPUT);
}

void loop() {
  digitalWrite(13, HIGH);
  digitalWrite(12, LOW);
  delay(500);
  digitalWrite(13, LOW);
  digitalWrite(12, HIGH);
  delay(500);
}`, tra: S_TRAFIK };
const LEDS = { tek: [[13, 'k']], iki: [[13, 'k'], [12, 'm']], tra: TL };

/* ---------- Örnek: süre hesabı ---------- */
const mk = () => ({ p: pick([4, 7, 8, 12, 13]), a: pick([100, 200, 300, 500, 1000, 2000]), b: pick([100, 200, 300, 500, 1000, 2000]) });
const sn = (ms) => `${num(ms / 1000)} saniye`;

/* ---------- Alıştırma ---------- */
const cNext = deckOf(() => [
  ...[0, 1].map(() => () => { const r = mk(); if (r.a === r.b) r.b = r.a === 500 ? 2000 : 500; return [`LED her seferinde kaç ms <b>yanık</b> kalır?${codeN(blink(r.p, r.a, r.b))}`, `${r.a} ms`, [...new Set([r.b, r.a + r.b, r.p])].filter((x) => x !== r.a).map((x) => `${x} ms`), 'HIGH satırından sonraki delay yanık kalma süresidir.']; }),
  ...shuffle([[1, 0, 0], [0, 1, 0], [0, 0, 1], [1, 1, 0]]).slice(0, 2).map((v) => () => { const n = (w) => TL.map((_, i) => (w[i] ? AD[i] : '')).filter(Boolean).join(' ve '); return ['Hangi LED yanar?' + codeN(TL.map(([p], i) => `digitalWrite(${p}, ${v[i] ? 'HIGH' : 'LOW'});`).join('\n')), n(v), shuffle([[1, 0, 0], [0, 1, 0], [0, 0, 1], [1, 1, 0]].filter((x) => x.join() !== v.join())).map(n), 'HIGH yazılan pinin LED’i yanar.', ledFig(TL, { pins: {} }, { ad: AD })]; }),
  () => ['LED’in anodu 5 V’a, katodu dirençle pine bağlı. Ne zaman yanar?', 'Pin LOW olunca', ['Pin HIGH olunca', 'Her zaman', 'Hiçbir zaman'], 'Akım 5 V’tan pine doğru akar. Pin 0 V olmalıdır.', ledFig([[8, 'k']], { pins: {} }, { low: 1 })],
  () => ['LED’e neden seri direnç takılır?', 'Akımı sınırlamak için', ['Gerilimi artırmak için', 'LED’i hızlandırmak için', 'Rengi değiştirmek için'], 'Dirençsiz LED ve pin çok akım çeker, bozulabilir.'],
  () => ['1,5 saniye beklemek için ne yazılır?', '<code>delay(1500);</code>', ['<code>delay(1.5);</code>', '<code>delay(15);</code>', '<code>delay(150);</code>'], '1 saniye 1000 ms’dir.'],
  () => ['Motoru pine doğrudan bağlarsan ne olur?', 'Pin zarar görür', ['Motor hızlanır', 'Motor sessiz çalışır', 'Program silinir'], 'Pin en çok 20 mA verebilir. Sürücü kullanılır.'],
  () => ['Lamba NO ucuna bağlı. Röle çekilince ne olur?', 'Lamba yanar', ['Lamba söner', 'Kart kapanır', 'Sigorta atar'], 'Röle çekince COM ile NO birleşir.', relayFig(8, 0).replace('boşta', '')],
  () => ['<code>pinMode(13, OUTPUT);</code> unutulursa ne olur?', 'LED çok sönük yanar ya da yanmaz', ['LED patlar', 'Program derlenmez', 'LED daha parlak yanar'], 'Pin giriş olarak kalır, LED’i besleyecek akım veremez.'],
]);

export const OUT_TOPIC = {
  id: 'dijital-cikis', title: 'Dijital Çıkış', short: 'digitalWrite, delay, LED ve röle bağlama',
  html: tabs([['kom', 'Komut'], ['dev', 'Devre'], ['cal', 'Çalıştır'], ['orn', 'Örnek'], ['soru', 'Alıştırma']], 'dc'),
  mount: (el) => {
    choose($('#dckom', el), [['k', Object.entries(CMD).map(([k, v]) => [k, v[0]])]], ([k], c) => `${c(0)}${fig(ledFig([[13, 'k']], { pins: k === 'pin' ? {} : { 13: k === 'low' ? 0 : 1 } }))}${codeN(CMD[k][1])}<p>${CMD[k][2]}</p>`);
    choose($('#dcdev', el), [['b', [['gnd', 'LED GND’ye'], ['vcc', 'LED 5 V’a']]], ['p', [['1', 'Pin HIGH'], ['0', 'Pin LOW']]]], ([b, p], c) => { const low = b === 'vcc', on = low ? p === '0' : p === '1'; return `${c(0)}${c(1)}${fig(ledFig([[13, 'k']], { pins: { 13: +p } }, { low }))}${rows([['LED', on ? 'Yanar' : 'Sönük', on]])}<p>${low ? 'LED 5 V’a bağlıysa iş tersine döner: pin <b>LOW</b> olunca yanar.' : 'Pin <b>HIGH</b> olunca akım pinden çıkar, LED’den geçip GND’ye gider.'}</p>`; });
    $('#dcdev', el).insertAdjacentHTML('afterend', `<h3>Breadboarda kur</h3>${fig(wireFig([[13, 'k']]))}${rows([['Pin 13', 'Direncin bir ucu'], ['Direncin öbür ucu', 'LED uzun bacak'], ['LED kısa bacak', 'GND']])}<h3>Büyük yükler</h3>${fig(relayFig(8, 1))}<p>Lamba ve motor pinden <b>beslenmez</b>. Pin yalnız <b>röle modülüne</b> işaret verir, röle kendi kontağıyla lambayı açar.</p><div class="warn"><b>Güvenlik</b>Çıplak röle bobinini pine doğrudan bağlama, <b class="in">modül</b> kullan. 230 V’luk lambayı yalnız öğretmenin bağlar.</div>`);
    mountRun($('#dccal', el), { groups: [['k', [['tek', 'Tek LED'], ['iki', 'İki LED'], ['tra', 'Trafik lambası']]]], src: ([k]) => SRC[k], view: (c, [k]) => ledFig(LEDS[k], c, k === 'tra' ? { ad: AD } : {}), info: (c) => [['Geçen süre', sn(c.ms || 0)]] });
    example($('#dcorn', el), { p: 13, a: 500, b: 1000 }, mk, (r, o) => `<p>LED ne kadar yanık, ne kadar sönük kalır? Bir dakikada kaç kez yanar?</p>${codeN(blink(r.p, r.a, r.b))}${o ? rows([['Yanık', `${r.a} ms`], ['Sönük', `${r.b} ms`], ['Bir tur', `${r.a} + ${r.b} = ${r.a + r.b} ms`], ['1 dakikada', `${60000 % (r.a + r.b) ? '≈ ' : ''}${num(Math.round(60000 / (r.a + r.b)))} kez`, 1]]) : ''}`);
    mountMcq($('#dcsoru', el), cNext); mountTabs(el);
  },
};
export { blink, TL, AD };
