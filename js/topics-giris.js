// 11. sınıf 2.7.3 Dijital giriş: buton, reed röle, optokuplör
import { $, shuffle } from './util.js';
import { mountTabs, mountMcq } from './topics-b6.js';
import { rows } from './topics-diode.js';
import { pic, t, line, INK } from './topics-solder.js';
import { deckOf, tabs, choose, pick } from './topics-vam.js';
import { example } from './topics-guc.js';
import { codeN } from './topics-yukle.js';
import { mountRun, finish, fig, PCB, BLK, tw, LC } from './topics-sim.js';

const HOT = '#d0473a', OR = '#e07b1f', W = '#fff';
const gnd = (x, y) => line(`M${x - 14} ${y}H${x + 14}M${x - 8} ${y + 6}H${x + 8}M${x - 3} ${y + 12}H${x + 3}`, INK, 3);
const ring = (x, y) => `<circle cx="${x}" cy="${y}" r="4.500" fill="#fff" stroke="${INK}" stroke-width="2.500"/>`;
const V = (x) => (x === 1 ? '5 V' : x === 0 ? '0 V' : x ?? '–');
const pinBox = (x, y, n, v) => `<rect x="${x - 22}" y="${y}" width="44" height="26" rx="4" fill="${BLK}"/>${tw(x, y + 19, n, 16, W)}${v === undefined ? '' : tw(x + 28, y + 19, V(v), 15, W, 'start')}`;

/* ===================== Buton devresi ===================== */
// mode: up (iç direnç), down (10 kΩ), bos (dirençsiz). on: basılı. led: 13 numaralı pinin değeri
export const inVal = (mode, on) => (mode === 'up' ? (on ? 0 : 1) : on ? 1 : mode === 'down' ? 0 : '?');
export const btnFig = (mode, on, led, o = {}) => {
  const v = o.gizli ? undefined : inVal(mode, on), L = led === 1;
  const left = mode === 'up'
    ? `${line('M100 102V140M100 186V238', INK, 2.5)}${line(on ? 'M100 182V144' : 'M100 182L78 148', INK, 4)}${ring(100, 144)}${ring(100, 182)}${gnd(100, 238)}${t(116, 168, 'Buton', 'start', 15)}`
    : `${line(`M100 102V128H84M38 128H22${mode === 'down' ? 'M100 128V144L92 148L108 156L92 164L108 172L92 180L100 184V238' : ''}`, INK, 2.5)}${line(on ? 'M42 128H80' : 'M42 128L76 106', INK, 4)}${ring(80, 128)}${ring(42, 128)}<circle cx="22" cy="128" r="4" fill="${INK}"/><circle cx="100" cy="128" r="4" fill="${INK}"/>${t(22, 152, '5 V', 'middle', 15)}${t(62, 152, 'Buton', 'middle', 14)}${mode === 'down' ? `${gnd(100, 238)}${t(116, 170, '10 kΩ', 'start', 14)}` : ''}`;
  return pic(320, 262, `<rect x="6" y="6" width="308" height="96" rx="8" fill="${PCB}" stroke="#075a60" stroke-width="2"/>${tw(302, 28, 'UNO', 14, '#cfeef0', 'end')}
    ${mode === 'up' ? `${tw(30, 43, '5 V', 14, W)}${line('M48 38H56L60 30L68 46L74 30L82 46L88 30L92 38H100V70', W, 2.5)}${tw(112, 34, 'iç direnç', 13, W, 'start')}` : ''}
    ${pinBox(100, 70, 2, v)}${led === null ? '' : `${pinBox(232, 70, 13, led)}
    ${L ? `<circle cx="232" cy="186" r="25" fill="${LC.k}" opacity=".35"/>` : ''}${line('M232 102V118L224 122L240 129L224 136L240 143L224 150L232 154V238', INK, 2.5)}<path d="M219 174H245L232 198Z" fill="${L ? LC.k : W}" stroke="${INK}" stroke-width="2.5"/>${line('M219 198H245', INK, 3)}${gnd(232, 238)}${t(248, 141, '220 Ω', 'start', 13)}${t(262, 191, 'LED', 'start', 13)}`}${left}`, `Buton 2 numaralı pine ${mode === 'up' ? 've GND’ye' : 've 5 V’a'} bağlı, ${on ? 'basılı' : 'basılı değil'}`);
};
// Dört bacaklı buton
const legFig = () => pic(320, 150, `${[[104, 22], [104, 108], [216, 22], [216, 108]].map(([x, y]) => `<rect x="${x - 34}" y="${y}" width="68" height="14" rx="3" fill="#b9c1c5" stroke="${INK}" stroke-width="2"/>`).join('')}<rect x="114" y="10" width="92" height="124" rx="8" fill="#3b4247" stroke="${INK}" stroke-width="2.5"/><circle cx="160" cy="72" r="27" fill="#20262a" stroke="#8a9299" stroke-width="3"/>${line('M72 29H248', OR, 5)}${line('M72 115H248', '#4d9be6', 5)}${[[46, 35, 'A'], [274, 35, 'A'], [46, 121, 'B'], [274, 121, 'B']].map(([x, y, s]) => t(x, y, s, 'middle', 19)).join('')}`, 'Butonun karşılıklı bacakları içeriden bağlıdır');

/* ===================== Reed röle modülü ===================== */
export const reedFig = (near, o = {}) => pic(320, 250, `<rect x="6" y="6" width="308" height="44" rx="8" fill="${PCB}" stroke="#075a60" stroke-width="2"/>${[['5V', 56], ['GND', 112], ['2', 168]].map(([s, x]) => `<rect x="${x - 25}" y="14" width="50" height="28" rx="4" fill="${BLK}"/>${tw(x, 34, s, 15, W)}`).join('')}${tw(250, 35, 'UNO', 18, '#cfeef0')}
  ${line('M56 42V92', HOT, 5)}${line('M112 42V92', BLK, 5)}${line('M168 42V92', OR, 5)}
  <rect x="24" y="92" width="176" height="104" rx="8" fill="#1d4f91" stroke="#12315c" stroke-width="2"/>${[['VCC', 56], ['GND', 112], ['D0', 168]].map(([s, x]) => `<rect x="${x - 8}" y="88" width="16" height="12" fill="#d9b24a"/>${tw(x, 116, s, 14, W)}`).join('')}
  <rect x="44" y="146" width="136" height="26" rx="13" fill="#dff1ee" stroke="#8fb8b1" stroke-width="2"/>${line(`M30 159H118M106 ${near ? 163 : 168}H194`, '#59646b', 4)}${tw(112, 138, near ? 'kontak kapalı' : 'kontak açık', 14, W)}
  <g transform="translate(${near ? 214 : 256} 140)"><rect width="26" height="38" fill="${HOT}"/><rect x="26" width="26" height="38" fill="#2d62b5"/>${tw(13, 26, 'N', 16, W)}${tw(39, 26, 'S', 16, W)}</g>${t(near ? 244 : 282, 130, 'Mıknatıs', 'middle', 14)}${o.yaz === 0 ? '' : t(112, 226, near ? 'Mıknatıs yakın' : 'Mıknatıs uzak', 'middle', 16)}`, `Reed röle modülü, mıknatıs ${near ? 'yakın' : 'uzak'}`);

/* ===================== Optokuplör ===================== */
export const optoFig = (on, o = {}) => pic(320, 268, `<rect x="152" y="6" width="162" height="58" rx="8" fill="${PCB}" stroke="#075a60" stroke-width="2"/>${[['2', 206], ['GND', 276]].map(([s, x]) => `<rect x="${x - 24}" y="13" width="48" height="26" rx="4" fill="${BLK}"/>${tw(x, 32, s, 15, W)}`).join('')}${o.gizli ? '' : tw(206, 57, on ? '0 V' : '5 V', 14, W)}${tw(276, 57, 'UNO', 13, '#cfeef0')}
  ${line('M206 64V132M276 64V216H206V186', INK, 2.5)}
  ${line('M30 176V80H40M78 80H92V92L84 96L100 104L84 112L100 120L92 124V138M92 180V230H30V188', INK, 2.5)}${line(on ? 'M44 80H74' : 'M44 80L70 60', INK, 4)}${ring(42, 80)}${ring(76, 80)}${line('M16 176H44', INK, 2.5)}${line('M22 188H38', INK, 5)}
  ${t(58, 46, 'Buton', 'middle', 15)}${t(108, 113, '1 kΩ', 'start', 14)}${t(46, 208, '9 V', 'start', 15)}${t(12, 172, '+', 'middle', 16)}
  <rect x="74" y="132" width="150" height="54" rx="6" fill="none" stroke="${INK}" stroke-width="3"/>${line('M92 132V186', INK, 2.5)}<path d="M80 148H104L92 168Z" fill="${on ? LC.k : W}" stroke="${INK}" stroke-width="2.5"/>${line('M80 168H104', INK, 3)}
  ${line('M116 152H146M140 146L148 152L140 158M116 166H146M140 160L148 166L140 172', on ? HOT : '#aab2b6', 3)}${line('M176 142V176', INK, 5)}${line('M176 152L206 138V132M176 166L206 180V186', INK, 2.5)}${line('M192 178L203 179L197 169', INK, 2.5)}
  ${t(80, 128, '1', 'end', 14)}${t(100, 202, '2', 'start', 14)}${t(198, 126, '4', 'end', 14)}${t(198, 204, '3', 'end', 14)}${t(150, 250, on ? 'Işık var, transistör iletimde' : 'Işık yok, transistör kesimde', 'middle', 15)}`, `Optokuplör ${on ? 'iletimde' : 'kesimde'}`);

/* ===================== Programlar ===================== */
export const S_UP = `
const byte buton = 2;
const byte led = 13;

void setup() {
  pinMode(buton, INPUT_PULLUP);
  pinMode(led, OUTPUT);
}

void loop() {
  if (digitalRead(buton) == LOW) {
    digitalWrite(led, HIGH);
  }
  else {
    digitalWrite(led, LOW);
  }
}`;
export const S_DOWN = S_UP.replace('INPUT_PULLUP', 'INPUT').replace('== LOW', '== HIGH');
const S_TOG = `
const byte buton = 2;
const byte led = 13;
int durum = 0;

void setup() {
  pinMode(buton, INPUT_PULLUP);
  pinMode(led, OUTPUT);
}

void loop() {
  if (digitalRead(buton) == LOW) {
    durum = !durum;
    digitalWrite(led, durum);
    delay(50);
    while (digitalRead(buton) == LOW) { }
  }
}`;
const SRC = { up: S_UP, down: S_DOWN, tog: S_TOG }, MOD = { up: 'up', down: 'down', tog: 'up' };

/* ---------- Örnek ---------- */
const mk = () => ({ m: pick(['up', 'down']), c: pick(['LOW', 'HIGH']), on: pick([0, 1]), x: pick([0, 1]) });
const exSrc = (r) => `
void setup() {
  pinMode(2, ${r.m === 'up' ? 'INPUT_PULLUP' : 'INPUT'});
  pinMode(13, OUTPUT);
}

void loop() {
  if (digitalRead(2) == ${r.c}) {
    digitalWrite(13, ${r.x ? 'LOW' : 'HIGH'});
  }
  else {
    digitalWrite(13, ${r.x ? 'HIGH' : 'LOW'});
  }
}`;
const exLed = (r) => +((inVal(r.m, r.on) === (r.c === 'HIGH' ? 1 : 0)) !== !!r.x);

/* ---------- Alıştırma ---------- */
const loopOf = (r) => exSrc(r).slice(exSrc(r).indexOf('  if')).replace(/\n}$/, '').replace(/^ {2}/gm, '');
const YN = ['LED yanar', 'LED sönük kalır'];
const gNext = deckOf(() => [
  ...[0, 1, 2].map(() => () => { const r = mk(), w = exLed(r); return [`Buton <b>${r.on ? 'basılı' : 'bırakılmış'}</b>. LED ne yapar?${codeN(loopOf(r))}`, YN[w ? 0 : 1], [YN[w ? 1 : 0]], `Pin ${inVal(r.m, r.on) ? 'HIGH' : 'LOW'} okunur. Koşul ${inVal(r.m, r.on) === (r.c === 'HIGH' ? 1 : 0) ? 'doğru' : 'yanlış'}.`, btnFig(r.m, r.on, null, { gizli: 1 })]; }),
  ...['up', 'down'].map((m) => () => { const on = pick([0, 1]), w = inVal(m, on); return [`Buton ${on ? 'basılı' : 'bırakılmış'}. Pin kaç okunur?`, w ? 'HIGH (5 V)' : 'LOW (0 V)', [w ? 'LOW (0 V)' : 'HIGH (5 V)', 'Kararsız'], m === 'up' ? (on ? 'Basılınca pin GND’ye bağlanır.' : 'İç direnç pini 5 V’ta tutar.') : on ? 'Basılınca pin 5 V’a bağlanır.' : '10 kΩ direnç pini 0 V’ta tutar.', btnFig(m, on, null, { gizli: 1 })]; }),
  () => ['Bu bağlantıda buton bırakılınca pin kaç okunur?', 'Kararsız', ['HIGH', 'LOW'], 'Pin boşta kalır. Pull-up ya da pull-down direnci gerekir.', btnFig('bos', 0, null, { gizli: 1 })],
  () => ['İç pull-up direncini açan hangisidir?', '<code>INPUT_PULLUP</code>', ['<code>INPUT</code>', '<code>OUTPUT</code>', '<code>HIGH</code>'], 'Dışarıdan direnç bağlamaya gerek kalmaz.'],
  () => ['Reed röle neyle çalışır?', 'Mıknatısla', ['Işıkla', 'Isıyla', 'Sesle'], 'Mıknatıs yaklaşınca içindeki kontak kapanır.', reedFig(0, { yaz: 0 })],
  () => ['Optokuplör ne işe yarar?', 'İki devreyi birbirinden yalıtır', ['Gerilimi yükseltir', 'Saati gösterir', 'Pili doldurur'], 'İşaret ışıkla geçer, aralarında elektriksel bağlantı yoktur.', optoFig(1, { gizli: 1 })],
  () => ['Butona bir kez basıldı ama program üç kez saydı. Neden?', 'Kontak sıçrar', ['LED bozuk', 'Pin çıkış yapılmış', 'Pil bitmiş'], 'Kontak kapanırken birkaç milisaniye titrer. Kısa bir delay sorunu çözer.'],
]);

export const IN_TOPIC = {
  id: 'dijital-giris', title: 'Dijital Giriş', short: 'digitalRead, buton, pull-up, reed röle, optokuplör',
  html: tabs([['but', 'Buton'], ['oku', 'Çalıştır'], ['sen', 'Sensör'], ['orn', 'Örnek'], ['soru', 'Alıştırma']], 'dg2'),
  mount: (el) => {
    const SAY = { up: ['Bırakınca iç direnç pini <b>5 V’ta</b> tutar.', 'Basınca pin <b>GND’ye</b> bağlanır. <b>Ters çalışır:</b> basılı = LOW.'], down: ['Bırakınca 10 kΩ pini <b>0 V’ta</b> tutar.', 'Basınca pin <b>5 V’a</b> bağlanır. Basılı = HIGH.'], bos: ['Pin <b>boşta</b>. Bazen HIGH, bazen LOW okunur.', 'Basınca HIGH okunur, ama bırakınca yine kararsızdır.'] };
    choose($('#dg2but', el), [['k', [['up', 'Pull-up'], ['down', 'Pull-down'], ['bos', 'Dirençsiz']]], ['b', [['0', 'Bırakıldı'], ['1', 'Basılı']]]], ([k, b], c) => { const v = inVal(k, +b); return `<p><b>digitalRead(2)</b>, pindeki gerilimi okur: <b>HIGH</b> ya da <b>LOW</b>.</p>${c(0)}${c(1)}${fig(btnFig(k, +b, null))}${rows([['Okunan', v === '?' ? 'Kararsız' : v ? 'HIGH (1)' : 'LOW (0)', v !== '?']])}<p>${SAY[k][b]}</p>${codeN(`pinMode(2, ${k === 'up' ? 'INPUT_PULLUP' : 'INPUT'});`)}`; });
    $('#dg2but', el).insertAdjacentHTML('afterend', `<div class="tip"><b>Hangisini kullanayım?</b><span><b>INPUT_PULLUP</b>. Direnç kartın içinde hazırdır, butonu pin ile GND arasına bağlaman yeter.</span></div><h3>Butonun bacakları</h3>${fig(legFig())}<p>Butonun <b>karşılıklı</b> bacakları (A – A, B – B) <b>içeriden hep bağlıdır</b>. Basınca A ile B birleşir. Şaşırmamak için <b>çapraz</b> iki bacağı kullan.</p>`);
    const KEY = [['up', 1], ['down', 0], ['tog', 1]];
    mountRun($('#dg2oku', el), { groups: [['k', [['up', 'Pull-up'], ['down', 'Pull-down'], ['tog', 'Bas yak, bas söndür']]]], src: ([k]) => SRC[k], keys: ([k]) => [[2, 'Butona bas', 'Butonu bırak', Object.fromEntries(KEY)[k]]], view: (c, [k]) => { const up = MOD[k] === 'up', r = c.in(2); return btnFig(MOD[k], up ? !r : !!r, c.pins[13]); }, info: (c, [k]) => (k === 'tog' ? [['durum', c.vars().durum ?? 'yok']] : []) });
    $('#dg2oku', el).insertAdjacentHTML('beforebegin', '<p><b>Çalıştır</b>’a bas, sonra butona basıp bırak.</p>');
    $('#dg2oku', el).insertAdjacentHTML('afterend', '<div class="note"><b>Kontak sıçraması</b><span>Buton kapanırken birkaç milisaniye titrer, program bunu çok kez basılmış sanabilir. Üçüncü programdaki <b>delay(50)</b> bunun içindir. <b>while</b> satırı da elini çekmeni bekler.</span></div>');
    choose($('#dg2sen', el), [['k', [['ree', 'Reed röle'], ['opt', 'Optokuplör']]], ['b', [['0', '0'], ['1', '1']]]], ([k, b], c) => { const r = k === 'ree'; return `${c(0)}${c(1).replace('>0<', r ? '>Mıknatıs uzak<' : '>Buton bırakıldı<').replace('>1<', r ? '>Mıknatıs yakın<' : '>Buton basılı<')}${fig(r ? reedFig(+b) : optoFig(+b))}${r ? '<p>Cam tüpün içinde iki ince yaprak var. <b>Mıknatıs</b> yaklaşınca birbirine değer. Kapı, pencere ve bisiklet hız ölçerde kullanılır.</p><div class="note"><b>Modüle göre değişir</b><span>Bazı modüllerin D0 ucu mıknatıs yaklaşınca <b>HIGH</b>, bazılarının <b>LOW</b> olur. Denemeden varsayma.</span></div>' : '<p>İçinde bir <b>LED</b> ile ışığa duyarlı <b>transistör</b> var. İşaret ışıkla geçer, iki devre <b>birbirine bağlanmaz</b>. Öbür devrede arıza olursa Uno korunur.</p><div class="note"><b>Pin ne okur?</b><span>INPUT_PULLUP ile kullanılır. Işık yanınca transistör pini GND’ye çeker: <b>LOW</b>.</span></div>'}`; });
    $('#dg2sen', el).insertAdjacentHTML('afterend', '<details class="st"><summary><span style="flex:1">Ek bilgi: A0 – A5</span><span class="chev">›</span></summary><p>Analog pinler de dijital giriş olarak kullanılır: <code>pinMode(A0, INPUT_PULLUP);</code></p></details>');
    example($('#dg2orn', el), { m: 'up', c: 'LOW', on: 1, x: 0 }, mk, (r, o) => `<p>Buton <b>${r.on ? 'basılı' : 'bırakılmış'}</b>. LED yanar mı?</p>${fig(btnFig(r.m, r.on, o ? exLed(r) : undefined, { gizli: !o }))}${codeN(exSrc(r))}${o ? rows([['Pin 2', inVal(r.m, r.on) ? 'HIGH' : 'LOW'], [`== ${r.c}`, (inVal(r.m, r.on) ? 'HIGH' : 'LOW') === r.c ? 'Doğru' : 'Yanlış'], ['LED', exLed(r) ? 'Yanar' : 'Sönük', 1]]) : ''}`);
    mountMcq($('#dg2soru', el), gNext); mountTabs(el);
  },
};
export { legFig, gnd, ring, pinBox, finish, shuffle };
