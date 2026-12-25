// 11. sınıf 3.5 Motorlar: DC motor (L298N), step motor (28BYJ-48), servo motor
import { $, $$, num } from './util.js';
import { mountTabs, mountMcq } from './topics-b6.js';
import { rows } from './topics-diode.js';
import { pic, t, line, INK } from './topics-solder.js';
import { deckOf, tabs, choose, pick } from './topics-vam.js';
import { example } from './topics-guc.js';
import { codeN } from './topics-yukle.js';
import { mountRun, fig, BLK, tw, LC } from './topics-sim.js';
import { strip } from './topics-analog.js';
import { conn } from './topics-algi.js';

const OR = '#e07b1f', BL = '#1f62a8', RED = '#c0392b', GR = '#1c8a4c', GY = '#8b949a';
const wr = (c, a) => [...new Set(a.map(String))].filter((x) => x !== String(c)).slice(0, 3);
const more = (b, h) => `<details class="st"><summary><span style="flex:1">Ek bilgi: ${b}</span><span class="chev">›</span></summary>${h}</details>`;
const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const r1 = (x) => Math.round(x * 10) / 10;
// Dönen parça: a'dan b'ye ms sürede döner. son: sürekli
const turn = (g, cx, cy, a, b, ms, son) => (still() || a === b || !(ms > 0) ? `<g transform="rotate(${r1(b)} ${cx} ${cy})">${g}</g>` : `<g>${g}<animateTransform attributeName="transform" type="rotate" from="${r1(a)} ${cx} ${cy}" to="${r1(b)} ${cx} ${cy}" dur="${Math.round(ms)}ms" ${son ? 'repeatCount="indefinite"' : 'fill="freeze"'}/></g>`);

/* ===================== DC motor çizimleri ===================== */
const HB = { il: ['İleri', [1, 4], 'Akım motordan <b>soldan sağa</b> geçer.'], ge: ['Geri', [2, 3], 'Akım motordan <b>sağdan sola</b> geçer, motor ters döner.'], du: ['Boşta', [], 'Akım yok. Motor kendi kendine yavaşlayıp durur.'], fr: ['Fren', [3, 4], 'Motorun iki ucu birleşir. Dönen motorun ürettiği gerilim kısa devre olur, motor <b>hemen</b> durur.'] };
// Kapalı anahtarlara göre köprünün durumu
const hSt = (on) => { const v = (...a) => a.every((x) => on.includes(x)); return v(1, 3) || v(2, 4) ? 'ks' : v(1, 4) ? 'il' : v(2, 3) ? 'ge' : v(3, 4) || v(1, 2) ? 'fr' : 'du'; };
const H_KS = ['Kısa devre', '', 'Aynı koldaki iki anahtar birlikte kapandı. Artı doğrudan GND’ye bağlandı, gerçek devrede transistörler <b>yanar</b>. Hazır sürücüler buna izin vermez.'];
// k: HB anahtarı ya da kapalı anahtarların listesi
export const hFig = (k) => {
  const on = Array.isArray(k) ? [...k].sort() : HB[k][1], d = hSt(on), ks = d === 'ks', v = (a, b) => on.includes(a) && on.includes(b);
  const sw = (n, x, y) => { const q = on.includes(n), r = ks && (n % 2 ? v(1, 3) : v(2, 4)); return `<g class="hsw" data-s="${n}"><rect x="${x < 160 ? x - 48 : x - 26}" y="${y - 10}" width="74" height="60" fill="transparent"/><circle cx="${x}" cy="${y}" r="5" fill="${INK}"/><circle cx="${x}" cy="${y + 40}" r="5" fill="${INK}"/>${line(q ? `M${x} ${y}V${y + 40}` : `M${x} ${y + 40}L${x + 22} ${y + 6}`, q ? (r ? RED : OR) : INK, 5)}${t(x < 160 ? x - 14 : x + 32, y + 27, `S${n}`, x < 160 ? 'end' : 'start', 16)}</g>`; };
  const P = { il: 'M160 18H80V128H240V238H160', ge: 'M160 18H240V128H80V238H160', fr: v(3, 4) ? 'M134 128H80V238H240V128H186' : 'M134 128H80V18H240V128H186', du: '', ks: `${v(1, 3) ? 'M160 18H80V238H160' : ''}${v(2, 4) ? 'M160 18H240V238H160' : ''}` }[d];
  return pic(320, 262, `${line('M80 18H240M80 18V44M240 18V44M80 84V172M240 84V172M80 212V238M240 212V238M80 238H240M80 128H240', INK, 3)}${P ? line(P, ks ? RED : OR, ks ? 7 : 5) : ''}${sw(1, 80, 44)}${sw(2, 240, 44)}${sw(3, 80, 172)}${sw(4, 240, 172)}
    <circle cx="160" cy="128" r="28" fill="#fff" stroke="${INK}" stroke-width="3"/>${t(160, 136, 'M', 'middle', 24)}${d === 'il' || d === 'ge' ? line(d === 'il' ? 'M128 84H192M181 76L192 84L181 92' : 'M192 84H128M139 76L128 84L139 92', RED, 4) : ''}${t(160, 44, '+', 'middle', 24)}${t(160, 228, 'GND', 'middle', 15)}`, `H köprüsü, ${ks ? H_KS[0] : HB[d][0]}${on.length ? `: S${on.join(' ve S')} kapalı` : ': anahtarlar açık'}`);
};
// Dokununca açılıp kapanan anahtarlar
function mountKopru(box) {
  let on = [1, 4];
  const draw = () => {
    const d = hSt(on), h = d === 'ks' ? H_KS : HB[d];
    box.innerHTML = `<p>DC motorun uçları yer değişirse motor <b>ters döner</b>. Bunu dört anahtarlı <b>H köprüsü</b> yapar. Anahtarlara dokun.</p><div class="seg">${Object.entries(HB).map(([k, x]) => `<button data-k="${k}" class="${hSt(on) === k && x[1].join() === on.join() ? 'on' : ''}">${x[0]}</button>`).join('')}</div>${fig(hFig(on))}<p data-r aria-live="polite"><b>${h[0]}:</b> ${h[2]}</p>`;
    $$('.hsw', box).forEach((g) => { g.style.cursor = 'pointer'; g.addEventListener('click', () => { const n = +g.dataset.s; on = on.includes(n) ? on.filter((x) => x !== n) : [...on, n].sort(); draw(); }); });
    $$('[data-k]', box).forEach((b) => b.addEventListener('click', () => { on = [...HB[b.dataset.k][1]]; draw(); }));
  };
  draw();
}
// Açı kaydırıcısı: kol, darbe ve program satırı birlikte değişir
function mountAci(box) {
  box.innerHTML = `<p>Servo motorun kolu istenen <b>açıya</b> gider ve orada durur. Açıyı, gönderilen <b>darbenin süresi</b> belirler.</p><div data-f></div><label class="field"><span class="lbl">Açı: <b data-a></b> <code data-w style="float:right"></code></span><input type="range" min="0" max="180" value="90"></label><div data-s></div>`;
  const inp = $('input', box);
  const draw = () => { const a = +inp.value; $('[data-a]', box).textContent = `${a}°`; $('[data-w]', box).textContent = `kol.write(${a});`; $('[data-f]', box).innerHTML = fig(svFig(a)); $('[data-s]', box).innerHTML = `${fig(sinFig(a))}${rows([['Darbe', `${num(Math.round(darbe(a) * 100) / 100)} ms`], ['Tekrar', '20 ms’de bir (50 Hz)']])}`; };
  inp.addEventListener('input', draw); draw();
}
const LN = {
  kon: ['Kontrol', [['ENA', 'Pin 9', GR], ['IN1', 'Pin 8', OR], ['IN2', 'Pin 7', BL]], '<b>IN1</b> ile <b>IN2</b> yönü, <b>ENA</b> hızı belirler. Hız ayarı için ENA’daki <b>jumper çıkarılır</b>.'],
  guc: ['Güç', [['12V', 'Pil +', RED], ['GND', 'Pil −', BLK], ['GND', 'Uno GND', BLK]], 'Motor <b>ayrı kaynaktan</b> beslenir. Kaynağın eksisi ile Uno’nun GND’si aynı vidada birleşir.'],
  mot: ['Motor', [['OUT1', 'Motor', OR], ['OUT2', 'Motor', BL]], 'Motorun iki ucu. Uçlar yer değişirse motor ters döner.'],
};
export const l298 = (k) => { const L = LN[k][1], X = L.length === 3 ? [124, 160, 196] : [140, 180]; return conn(`<rect x="70" y="6" width="180" height="90" rx="6" fill="#b3372c" stroke="#6f1c14" stroke-width="2"/><rect x="104" y="12" width="112" height="46" rx="3" fill="#23282b"/>${[114, 128, 142, 156, 170, 184, 198].map((x) => `<rect x="${x}" y="14" width="6" height="42" fill="#4a5258"/>`).join('')}${tw(160, 78, 'L298N', 17, '#fff')}${X.map((x) => `<rect x="${x - 6}" y="88" width="12" height="16" fill="#d9b24a" stroke="${INK}" stroke-width="1.5"/>`).join('')}`, L.map(([a, b, c], i) => [X[i], a, b, c]), `L298N ${LN[k][0]} uçları: ${L.map(([a, b]) => `${a} ${b}`).join(', ')}`); };
const dcOf = (c) => { const p = (n) => c.pins?.[n] || 0, e = c.pwm?.[9] ?? p(9) * 255, d = p(8) - p(7); return { e, i1: p(8), i2: p(7), v: (d * e) / 255, fr: e > 0 && p(8) && p(7) }; };
// Motorun ve uçların durumu. m: { e, i1, i2, v, fr }; c: dönüş açısını saklayan nesne
export const dcFig = (m, c = {}) => {
  const now = performance.now(), dt = now - (c.rt || now), f = Math.abs(m.v) < 0.3 ? 0 : m.v; c.rot = ((c.rot || 0) + (c.rv || 0) * dt) % 360; c.rt = now; c.rv = f * 0.4;
  const w = `<circle cx="96" cy="170" r="46" fill="#23282b"/><circle cx="96" cy="170" r="31" fill="#f2c230"/>${[0, 60, 120].map((a) => `<path d="M96 139V201" stroke="#23282b" stroke-width="5" transform="rotate(${a} 96 170)"/>`).join('')}<circle cx="96" cy="129" r="6" fill="#fff"/><circle cx="96" cy="170" r="8" fill="#23282b"/>`;
  const s = f > 0 ? 'İleri' : f < 0 ? 'Geri' : m.v ? 'Dönemiyor' : m.fr ? 'Fren' : 'Duruyor';
  return pic(320, 226, `${strip([[60, 'ENA', `PWM ${m.e}`], [160, 'IN1', m.i1 ? '5 V' : '0 V'], [260, 'IN2', m.i2 ? '5 V' : '0 V']].map(([x, a, v]) => [x, a, v]))}${line('M60 68V80M160 68V80M260 68V80', INK, 4)}<rect x="24" y="80" width="272" height="30" rx="5" fill="#b3372c"/>${tw(160, 101, 'L298N', 16, '#fff')}
    ${turn(w, 96, 170, c.rot, f ? c.rot + Math.sign(f) * 360 : c.rot, f ? 360 / Math.abs(c.rv) : 0, 1)}${t(160, 158, `${s}${f ? (f > 0 ? ' ↻' : ' ↺') : ''}`, 'start', 23)}${t(160, 186, f || m.v ? `Güç %${Math.round(Math.abs(m.v) * 100)}` : 'Güç yok', 'start', 17)}`, `DC motor: ${s}, ENA ${m.e}, IN1 ${m.i1}, IN2 ${m.i2}`);
};

/* ===================== Step motor çizimleri ===================== */
const BOB = ['IN1', 'IN2', 'IN3', 'IN4'];
// i: enerjili bobin (0–3, −1 yok), a: rotor açısı
export const bobFig = (i, a = i * 90) => pic(320, 214, `${[[160, 34], [244, 107], [160, 180], [76, 107]].map(([x, y], n) => { const q = n === i; return `<rect x="${x - 32}" y="${y - 23}" width="64" height="46" rx="6" fill="${q ? OR : '#dfe3e5'}" stroke="${INK}" stroke-width="${q ? 4 : 2}"/>${tw(x, y + 6, BOB[n], 18, q ? '#fff' : INK)}`; }).join('')}<circle cx="160" cy="107" r="42" fill="#fff" stroke="${INK}" stroke-width="3"/><g transform="rotate(${a} 160 107)"><path d="M151 138V92H142L160 69L178 92H169V138Z" fill="${RED}" stroke="${INK}" stroke-width="2"/></g>`, i < 0 ? 'Step motor, enerjili bobin yok' : `Step motor, ${BOB[i]} bobini enerjili, rotor ona dönük`);
export const stPin = () => pic(320, 226, `<rect x="50" y="4" width="220" height="88" rx="6" fill="#1f7a46" stroke="#0f4426" stroke-width="2"/>${tw(160, 30, 'ULN2003', 18, '#fff')}${[0, 1, 2, 3].map((i) => `<circle cx="${112 + i * 32}" cy="52" r="8" fill="${LC.k}" stroke="#fff" stroke-width="1.5"/>`).join('')}${[['IN1', 8, OR], ['IN2', 9, BL], ['IN3', 10, OR], ['IN4', 11, BL], ['+', '5 V', RED], ['−', 'GND', BLK]].map(([a, b, c], i) => { const x = 28 + i * 52.8, q = 74 + i * 34.4; return `${line(`M${q} 84V104L${x} 126V140`, c, 5)}<circle cx="${q}" cy="80" r="6" fill="#ffd54a" stroke="#4a3a10" stroke-width="2"/><rect x="${x - 24.5}" y="138" width="49" height="76" rx="8" fill="${c}"/>${tw(x, 168, a, 17, '#fff')}${tw(x, 198, b, 17, '#fff')}`; }).join('')}`, 'ULN2003 kartı: IN1 8, IN2 9, IN3 10, IN4 11 numaralı pine; artı 5 V’a, eksi GND’ye');
const ADIM = 2048, derece = (n) => (n * 360) / ADIM;
// Mil: s = { pos, ms }; eski konumdan yenisine döner
export const milFig = (s, c = {}) => { const b = derece(s?.pos || 0), a = c.eski ?? b; c.eski = b; const mod = ((Math.round(b) % 360) + 360) % 360; return pic(320, 190, `<circle cx="104" cy="95" r="84" fill="#e9ecee" stroke="${INK}" stroke-width="2.5"/>${[0, 90, 180, 270].map((x) => `<g transform="rotate(${x} 104 95)">${line('M104 12V19', INK, 4)}</g>`).join('')}${t(104, 36, '0°', 'middle', 15)}${t(177, 100, '90°', 'end', 15)}${t(104, 167, '180°', 'middle', 15)}${t(31, 100, '270°', 'start', 15)}${turn(`<path d="M98 95V78H89L104 55L119 78H110V95Z" fill="${RED}" stroke="${INK}" stroke-width="2"/>`, 104, 95, a, b, s?.ms)}<circle cx="104" cy="95" r="14" fill="${GY}" stroke="${INK}" stroke-width="2.5"/>${t(206, 84, `${mod}°`, 'start', 30)}${t(206, 112, 'milin açısı', 'start', 16)}`, `Step motorun mili ${mod} derecede`); };

/* ===================== Servo çizimleri ===================== */
// a: açı. 0 solda, 180 sağda
export const svFig = (a, c = {}) => { const e = c.eskiS ?? a; c.eskiS = a; const ms = Math.abs(a - e) * 2, yay = (q) => `${r1((q * Math.PI * 50) / 180)} 400`, arm = `<path d="M160 129L74 137L60 142L74 147L160 155Z" fill="#f26a1b" stroke="#7a2c00" stroke-width="2.5"/><circle cx="160" cy="142" r="15" fill="#f26a1b" stroke="#7a2c00" stroke-width="2.5"/>`; return pic(320, 196, `<circle cx="160" cy="142" r="50" transform="rotate(180 160 142)" fill="none" stroke="#f28c1e" stroke-width="100" stroke-linecap="butt" opacity=".22" stroke-dasharray="${yay(a)}">${still() || !ms ? '' : `<animate attributeName="stroke-dasharray" from="${yay(e)}" to="${yay(a)}" dur="${Math.round(ms)}ms" fill="freeze"/>`}</circle><path d="M60 142A100 100 0 0 1 260 142" fill="none" stroke="${GY}" stroke-width="3" stroke-dasharray="3 7"/>${t(34, 148, '0°', 'middle', 16)}${t(160, 30, '90°', 'middle', 16)}${t(290, 148, '180°', 'middle', 16)}<rect x="106" y="112" width="108" height="66" rx="6" fill="${BL}" stroke="${INK}" stroke-width="2.5"/>${turn(arm, 160, 142, e, a, ms)}<circle cx="160" cy="142" r="5" fill="#fff" stroke="#7a2c00" stroke-width="2"/>${tw(160, 173, `${a}°`, 18, '#fff')}`, `Servo kolu ${a} derecede`); };
export const svPin = () => conn(`<rect x="90" y="30" width="140" height="62" rx="6" fill="${BL}" stroke="${INK}" stroke-width="2"/><circle cx="130" cy="30" r="17" fill="#f4f6f5" stroke="${INK}" stroke-width="2"/>${tw(172, 68, 'Servo', 18, '#fff')}${line('M136 92V106', '#7a4a22', 6)}${line('M160 92V106', RED, 6)}${line('M184 92V106', OR, 6)}`, [[136, 'Kahve', 'GND', '#7a4a22'], [160, 'Kırmızı', '5 V', RED], [184, 'Turuncu', 'Pin 9', OR]], 'Servo: kahverengi tel GND, kırmızı tel 5 V, turuncu tel 9 numaralı pin');
const darbe = (a) => 1 + a / 180;
const sinFig = (a) => { const w = darbe(a) * 40, p = 190; return pic(320, 138, `${line('M24 20V104H306', INK, 2.5)}<path d="M24 34H${24 + w}V104H24Z" fill="${OR}" opacity=".25"/>${line(`M24 104V34H${24 + w}V104H${24 + p}V34H${Math.min(24 + p + w, 304)}${24 + p + w < 304 ? 'V104H304' : ''}`, OR, 4)}${t(34 + w, 60, `${num(Math.round(darbe(a) * 100) / 100)} ms`, 'start', 18)}${line(`M24 116H${24 + p}M32 110L24 116L32 122M${16 + p} 110L${24 + p} 116L${16 + p} 122`, BL, 2.5)}${t(24 + p / 2, 134, '20 ms', 'middle', 15)}`, `Servo sinyali: 20 ms’de bir ${num(Math.round(darbe(a) * 100) / 100)} ms darbe`); };

/* ===================== Programlar ===================== */
const UC = 'const int ENA = 9, IN1 = 8, IN2 = 7;\n\nvoid setup() {\n  pinMode(ENA, OUTPUT);\n  pinMode(IN1, OUTPUT);\n  pinMode(IN2, OUTPUT);\n';
export const S_DC = `${UC}  analogWrite(ENA, 200);
}

void loop() {
  digitalWrite(IN1, HIGH);
  digitalWrite(IN2, LOW);
  delay(2000);
  digitalWrite(IN1, LOW);
  delay(1000);
  digitalWrite(IN2, HIGH);
  delay(2000);
  digitalWrite(IN2, LOW);
  delay(1000);
}`;
export const S_TAM = (h) => `${UC}  digitalWrite(IN1, HIGH);
  digitalWrite(IN2, LOW);
  analogWrite(ENA, ${h});
}

void loop() { }`;
const S_RAM = `${UC}  digitalWrite(IN1, HIGH);
  digitalWrite(IN2, LOW);
}

void loop() {
  for (int hiz = 80; hiz <= 255; hiz += 25) {
    analogWrite(ENA, hiz);
    delay(700);
  }
  analogWrite(ENA, 0);
  delay(1500);
}`;
export const S_HIZ = `${UC}  digitalWrite(IN1, HIGH);
  digitalWrite(IN2, LOW);
}

void loop() {
  int pot = analogRead(A0);
  analogWrite(ENA, pot / 4);
  delay(100);
}`;
const S_YON = `${UC}}

void loop() {
  int pot = analogRead(A0);
  if (pot > 600) {
    digitalWrite(IN1, HIGH);
    digitalWrite(IN2, LOW);
    analogWrite(ENA, map(pot, 600, 1023, 80, 255));
  } else if (pot < 400) {
    digitalWrite(IN1, LOW);
    digitalWrite(IN2, HIGH);
    analogWrite(ENA, map(pot, 400, 0, 80, 255));
  } else {
    analogWrite(ENA, 0);
  }
  delay(100);
}`;
export const S_BOB = (d = 400) => `void setup() {
  for (int p = 8; p <= 11; p++) {
    pinMode(p, OUTPUT);
  }
}

void loop() {
  for (int p = 8; p <= 11; p++) {
    digitalWrite(p, HIGH);
    delay(${d});
    digitalWrite(p, LOW);
  }
}`;
const STB = (o = '8, 10, 9, 11') => `#include <Stepper.h>

Stepper motor(2048, ${o});

void setup() {
  motor.setSpeed(10);`;
export const S_TUR = (o) => `${STB(o)}
}

void loop() {
  motor.step(2048);
  delay(1000);
  motor.step(-2048);
  delay(1000);
}`;
export const S_CEY = `${STB()}
}

void loop() {
  motor.step(512);
  delay(2000);
}`;
const S_DUG = `${STB()}
  pinMode(2, INPUT_PULLUP);
}

void loop() {
  if (digitalRead(2) == LOW) {
    motor.step(512);
  }
}`;
const SVB = `#include <Servo.h>

Servo kol;
`;
export const S_UC = `${SVB}
void setup() {
  kol.attach(9);
}

void loop() {
  kol.write(0);
  delay(2000);
  kol.write(90);
  delay(2000);
  kol.write(180);
  delay(2000);
}`;
const S_SUP = `${SVB}
void setup() {
  kol.attach(9);
}

void loop() {
  for (int a = 0; a <= 180; a += 10) {
    kol.write(a);
    delay(100);
  }
  for (int a = 180; a >= 0; a -= 10) {
    kol.write(a);
    delay(100);
  }
}`;
export const S_SPOT = `${SVB}
void setup() {
  kol.attach(9);
}

void loop() {
  int pot = analogRead(A0);
  int aci = map(pot, 0, 1023, 0, 180);
  kol.write(aci);
  delay(20);
}`;
export const S_BAR = `${SVB}
void setup() {
  kol.attach(9);
  pinMode(2, INPUT_PULLUP);
  kol.write(0);
}

void loop() {
  if (digitalRead(2) == LOW) {
    kol.write(90);
    delay(3000);
    kol.write(0);
  }
  delay(50);
}`;

/* ===================== DC motor ===================== */
const mkD = () => { const k = pick(['y', 'p', 'v', 's']); return k === 'y' ? { k, a: pick([0, 1]), b: pick([0, 1]), e: pick([150, 200, 255]) } : k === 'p' ? { k, y: pick([20, 40, 50, 60, 80, 100]) } : k === 'v' ? { k, u: pick([6, 9, 12]), e: pick([255, 128]) } : { k, i: pick([250, 400, 800]) }; };
const dcS = (a, b) => (a === b ? (a ? 'Fren yapar' : 'Durur') : a ? 'İleri döner' : 'Geri döner');
const durum = (a, b, e) => ({ e, i1: a, i2: b, v: ((a - b) * e) / 255, fr: a && b });
const dNext = deckOf(() => [
  ...[0, 1].map(() => () => { const [a, b] = pick([[1, 0], [0, 1], [1, 1]]); return [`IN1 <b>${a ? 'HIGH' : 'LOW'}</b>, IN2 <b>${b ? 'HIGH' : 'LOW'}</b>, ENA’da PWM 200 var. Motor ne yapar?`, dcS(a, b), ['İleri döner', 'Geri döner', 'Fren yapar', 'Durmadan hızlanır'].filter((x) => x !== dcS(a, b)), a === b ? 'Motorun iki ucu aynı gerilimdedir.' : 'Yönü IN1 ile IN2 belirler.']; }),
  () => ['Motor neden doğrudan Uno pinine bağlanmaz?', 'Pinin verebileceğinden çok akım çeker', ['Pin dijital olduğu için', 'Motor ses yaptığı için', 'PWM motoru bozduğu için'], 'Pinden en çok 20 mA çekilmelidir. Motor yüzlerce mA çeker.'],
  () => ['Motorun hızı hangi uçtan ayarlanır?', 'ENA', ['IN1', 'OUT1', 'GND'], 'ENA’ya PWM verilir. Önce jumper çıkarılır.', l298('kon')],
  () => ['Motor hiç dönmüyor. Pil ile Uno ayrı besleniyor. İlk neye bakarsın?', 'GND’ler birleşik mi', ['Seri ekran açık mı', 'Tekerlek takılı mı', 'Motorun rengine'], 'GND ortak değilse sürücü Uno’nun sinyalini algılamaz.', l298('guc')],
  () => { const k = pick(['il', 'ge']); return ['Bu köprüde motor ne yapar?', HB[k][0] === 'İleri' ? 'Akım soldan sağa geçer, döner' : 'Akım sağdan sola geçer, döner', [k === 'ge' ? 'Akım soldan sağa geçer, döner' : 'Akım sağdan sola geçer, döner', 'Akım geçmez, durur', 'Kısa devre olur'], 'Çapraz iki anahtar kapalıdır.', hFig(k)]; },
  () => ['Köprüde <b>S1 ile S3</b> birlikte kapanırsa ne olur?', 'Kaynak kısa devre olur', ['Motor hızlanır', 'Motor ters döner', 'Motor yavaşlar'], 'İkisi aynı koldadır. Hazır sürücüler buna izin vermez.', hFig('du')],
  () => ['Motor PWM 40 ile vınlıyor ama dönmüyor. Neden?', 'Verilen güç kalkmaya yetmiyor', ['Motor bozuk', 'Yön yanlış', 'Pin 9 giriş'], 'Çoğu motor PWM 70 – 100 civarında dönmeye başlar.'],
]);
export const DC_TOPIC = {
  id: 'dc-motor', title: 'DC Motor', short: 'H köprüsü, L298N, yön ve hız',
  html: tabs([['ned', 'Nedir?'], ['bag', 'Bağla'], ['cal', 'Çalıştır'], ['orn', 'Örnek'], ['soru', 'Alıştırma']], 'dm'),
  mount: (el) => {
    mountKopru($('#dmned', el));
    $('#dmned', el).insertAdjacentHTML('afterend', `<div class="warn"><b>Doğrudan bağlama</b>Uno pininden en çok <b class="in">20 mA</b> çekilmelidir. Motor yüzlerce mA çeker, araya <b class="in">sürücü</b> konur.</div><h3>Hız</h3><p>Hız <b>PWM</b> ile ayarlanır. Sayı büyüdükçe motor hızlanır.</p>${rows([['0', 'Durur'], ['80 civarı', 'Dönmeye başlar'], ['255', 'Tam hız']])}`);
    choose($('#dmbag', el), [['k', Object.entries(LN).map(([k, v]) => [k, v[0]])]], ([k], g) => `<p><b>L298N</b> modülünde iki H köprüsü vardır, iki motor sürer.</p>${g(0)}${fig(l298(k))}<p>${LN[k][2]}</p>`);
    $('#dmbag', el).insertAdjacentHTML('afterend', `<div class="note"><b>GND ortak</b><span>Uno ile pilin eksisi birleşmezse motor dönmez ya da rastgele döner.</span></div>${rows([['IN1, IN2', 'Motor'], ['1, 0', 'İleri'], ['0, 1', 'Geri'], ['0, 0', 'Durur'], ['1, 1', 'Fren']])}${more('Motora giden gerilim', '<p>L298N’nin üzerinde yaklaşık <b>2 V</b> kaybolur. 9 V verirsen motora 7 V kadar ulaşır. <b>TB6612FNG</b> ve <b>DRV8833</b> sürücülerinde kayıp çok daha azdır.</p>')}${more('L293D', '<p><b>L293D</b> entegresinin içinde de iki H köprüsü vardır, breadboard’a takılabilir. Kanal başına 600 mA verir, küçük motorlar içindir.</p>')}${more('İkinci motor', '<p>İkinci motor <b>OUT3</b> ile <b>OUT4</b>’e bağlanır. Yönünü <b>IN3, IN4</b>, hızını <b>ENB</b> belirler.</p>')}${more('5V ucu', '<p>Modülün 5 V jumperı takılıyken <b>5V</b> ucu çıkıştır, modül kendi 5 V’unu üretir. Kaynak 12 V’tan büyükse bu jumper çıkarılır ve 5V ucuna dışarıdan 5 V verilir.</p>')}`);
    const C = { dc: S_DC, ram: S_RAM, hiz: S_HIZ, yon: S_YON };
    $('#dmcal', el).insertAdjacentHTML('beforebegin', '<p><b>Çalıştır</b>’a bas, tekerleği izle.</p>');
    mountRun($('#dmcal', el), { groups: [['k', [['dc', 'İleri geri'], ['ram', 'Hızlanma'], ['hiz', 'Potla hız'], ['yon', 'Potla yön']]]], src: ([k]) => C[k], dials: ([k]) => (k === 'hiz' || k === 'yon' ? [[14, 'Potansiyometre', 0, 1023, 512, (x) => String(x)]] : []), view: (c) => dcFig(dcOf(c), c) });
    $('#dmcal', el).insertAdjacentHTML('afterend', '<div class="note"><b>Ortada duran bölge</b><span><b>Potla yön</b> programında 400 ile 600 arası boş bırakılır. Pot ortadayken motor titremez, durur.</span></div>');
    example($('#dmorn', el), { k: 'y', a: 1, b: 0, e: 200 }, mkD, (r, o) => {
      if (r.k === 'y') return `<p>Bu programda motor ne yapar?</p>${codeN(`digitalWrite(IN1, ${r.a ? 'HIGH' : 'LOW'});\ndigitalWrite(IN2, ${r.b ? 'HIGH' : 'LOW'});\nanalogWrite(ENA, ${r.e});`)}${o ? `${fig(dcFig(durum(r.a, r.b, r.e)))}${rows([['Motor', dcS(r.a, r.b), 1]])}` : ''}`;
      if (r.k === 'p') { const n = Math.round(r.y * 2.55); return `<p>Motora <b>%${r.y}</b> güç verilecek. ENA’ya hangi sayı yazılır?</p>${o ? `${rows([['Sayı', `255 × ${r.y} / 100 ≈ ${n}`, 1]])}${codeN(`analogWrite(ENA, ${n});`)}` : ''}`; }
      if (r.k === 'v') { const f = r.e === 255, x = (r.u - 2) * (f ? 1 : 0.5); return `<p>Kaynak <b>${r.u} V</b>, ENA <b>${r.e}</b>. Motora ortalama kaç volt gider? L298N’de 2 V kaybolur.</p>${o ? rows([['Tam güçte', `${r.u} − 2 = ${r.u - 2} V`], ...(f ? [] : [['Yarım güçte', `${r.u - 2} / 2 = ${num(x)} V`]]), ['Motor', `${num(x)} V`, 1]]) : ''}`; }
      return `<p>Motor <b>${r.i} mA</b> çekiyor. Doğrudan Uno pinine bağlanabilir mi?</p>${o ? rows([['Pinin sınırı', '20 mA'], ['Motor', `${r.i} / 20 = ${num(r1(r.i / 20))} katı`], ['Sonuç', 'Bağlanmaz, sürücü gerekir', 1]]) : ''}`;
    });
    mountMcq($('#dmsoru', el), dNext); mountTabs(el);
  },
};

/* ===================== Step motor ===================== */
const mkS = () => { const k = pick(['a', 'a', 'd', 't', 's']); return k === 'a' ? { k, d: pick([45, 90, 180, 270, 360, 720]) } : k === 'd' ? { k, n: pick([256, 512, 1024, 1536, 4096]) } : k === 't' ? { k, r: pick([5, 10, 12, 15]) } : { k, i: pick([0, 1, 2, 3]) }; };
const sNext = deckOf(() => [
  ...[0, 1].map(() => () => { const d = pick([45, 90, 180, 360]), n = (d * ADIM) / 360; return [`28BYJ-48 bir turu <b>2048</b> adımda atar. <b>${d}°</b> için kaç adım gerekir?`, String(n), wr(n, [n * 2, n / 2, d, 2048, 100]), `2048 × ${d} / 360 = ${n}.`]; }),
  () => ['Step motoru DC motordan ayıran nedir?', 'Adım adım döner, açısı bilinir', ['Daha hızlı döner', 'Sürücü istemez', 'Yalnız bir yöne döner'], 'Adım sayılınca milin yeri bulunur.'],
  () => { const i = pick([0, 1, 2]); return ['Şimdi bu bobin enerjili. İleri dönüşte sıradaki hangisidir?', BOB[i + 1], BOB.filter((x, j) => j !== i + 1), 'Bobinlere sırayla enerji verilir.', bobFig(i)]; },
  () => ['ULN2003 kartının görevi nedir?', 'Bobinlere gereken akımı vermek', ['Programı saklamak', 'Motoru soğutmak', 'Adımları saymak'], 'Uno pini bobinin akımını veremez.', stPin()],
  () => ['Motor dönmüyor, yalnız titriyor. Sebebi ne olabilir?', 'Programda pin sırası yanlış', ['Adım sayısı az', 'Seri ekran kapalı', 'Mil uzun'], 'Stepper satırında sıra 8, 10, 9, 11 olmalıdır.'],
  () => ['<code>motor.step(-512);</code> ne yapar?', 'Motoru ters yöne çeyrek tur döndürür', ['Motoru durdurur', '512 tur attırır', 'Hızı azaltır'], 'Eksi sayı ters yöndür. 512 / 2048 = çeyrek tur.'],
  () => ['<code>motor.setSpeed(10);</code> satırındaki 10 nedir?', 'Dakikadaki tur sayısı', ['Saniyedeki adım sayısı', 'Adım sayısı', 'Pin numarası'], 'Bir tur 60 / 10 = 6 saniye sürer.'],
]);
export const STEP_TOPIC = {
  id: 'step-motor', title: 'Step Motor', short: '28BYJ-48, ULN2003, adım ve açı',
  html: tabs([['ned', 'Nedir?'], ['bag', 'Bağla'], ['cal', 'Çalıştır'], ['orn', 'Örnek'], ['soru', 'Alıştırma']], 'st'),
  mount: (el) => {
    choose($('#stned', el), [['i', [0, 1, 2, 3].map((i) => [String(i), `${i + 1}. adım`])]], ([i], g) => `<p>Step motor <b>adım adım</b> döner. Bobinlere sırayla enerji verilir, rotor enerjili bobine yönelir.</p>${g(0)}${fig(bobFig(+i))}<p>Sıra <b>tersine</b> çevrilirse motor ters döner.</p>`);
    $('#stned', el).insertAdjacentHTML('afterend', `<h3>28BYJ-48</h3>${rows([['Bir tur', '2048 adım'], ['Bir adım', '360 / 2048 ≈ 0,18°'], ['Gerilim', '5 V'], ['Hızı', 'En çok 15 tur / dakika']])}<p>Çizim çalışmayı göstermek içindir. Gerçek motorda daha çok kutup ve dişli vardır, adım bu yüzden çok küçüktür.</p>${more('2048 mi, 2038 mi?', '<p>Dişli oranı tam 64 değil, yaklaşık 63,68’dir. Bu yüzden gerçek tur <b>2038</b> adım kadardır. Motor hep aynı yöne dönerse her turda 1 – 2 derece kayar. Çok tur atacaksa programa 2038 yazılır.</p>')}`);
    $('#stbag', el).innerHTML = `${fig(stPin())}<p>Motorun soketi <b>ULN2003</b> kartına tek yönlü takılır. Kart, bobinlerin akımını karşılar. Üstündeki dört LED hangi bobinin enerjili olduğunu gösterir.</p><div class="note"><b>Besleme</b><span>Motor yaklaşık <b>250 mA</b> çeker. Denemede Uno’nun 5 V’u yeter, projede ayrı 5 V kaynak kullan ve GND’leri birleştir.</span></div><h3>Programda sıra</h3>${codeN('Stepper motor(2048, 8, 10, 9, 11);')}<p>Teller 8, 9, 10, 11 sırasıyla takılır ama programa <b>8, 10, 9, 11</b> yazılır. Sıra yanlışsa motor dönmez, titrer.</p><p><b>Stepper</b> kütüphanesi Arduino ile birlikte gelir.</p>`;
    const C = { bob: S_BOB(), tur: S_TUR(), cey: S_CEY, dug: S_DUG };
    const bobin = (c) => [8, 9, 10, 11].findIndex((p) => c.pins?.[p]);
    $('#stcal', el).insertAdjacentHTML('beforebegin', '<p><b>Çalıştır</b>’a bas, adımları izle.</p>');
    mountRun($('#stcal', el), { groups: [['k', [['bob', 'Bobinler'], ['tur', 'Bir tur'], ['cey', 'Çeyrek tur'], ['dug', 'Düğmeyle']]]], src: ([k]) => C[k], keys: ([k]) => (k === 'dug' ? [[2, 'Düğmeye bas', 'Düğmeyi bırak', 1]] : []),
      view: (c, [k]) => { if (k !== 'bob') return milFig(c.stp, c); const i = bobin(c); if (i >= 0) c.sonB = i; return bobFig(i, (c.sonB || 0) * 90); }, info: (c, [k]) => (k === 'bob' ? [] : [['Toplam adım', num(c.stp?.pos || 0, 6)]]) });
    $('#stcal', el).insertAdjacentHTML('afterend', '<div class="note"><b>Bobinler programı</b><span>Sıra görünsün diye 400 ms beklenir. Gerçek motorda <b>3 ms</b> yazılınca mil döner.</span></div><div class="tip"><b>step bitene kadar</b><span>Motor dönerken program <b>step</b> satırında bekler. O sırada düğmeye basılsa da okunmaz.</span></div>');
    example($('#storn', el), { k: 'a', d: 90 }, mkS, (r, o) => {
      if (r.k === 'a') { const n = (r.d * ADIM) / 360; return `<p>Mil <b>${r.d}°</b> dönecek. Kaç adım gerekir?</p>${o ? `${rows([['Bir tur', '360° = 2048 adım'], ['Adım', `2048 × ${r.d} / 360 = ${num(n, 6)}`, 1]])}${codeN(`motor.step(${n});`)}` : ''}`; }
      if (r.k === 'd') { const d = derece(r.n); return `<p>Program <code>motor.step(${r.n});</code> satırını çalıştırdı. Mil kaç derece döndü?</p>${o ? `${fig(milFig({ pos: r.n }))}${rows([['Açı', `360 × ${num(r.n, 6)} / 2048 = ${num(d)}°`, 1], ...(d > 360 ? [['Yani', `${num(d / 360)} tur`]] : [])])}` : ''}`; }
      if (r.k === 't') return `<p><code>motor.setSpeed(${r.r});</code> yazıldı. Bir tur kaç saniye sürer?</p>${o ? rows([['Dakikada', `${r.r} tur`], ['Bir tur', `60 / ${r.r} = ${num(60 / r.r)} saniye`, 1]]) : ''}`;
      return `<p>Bu adımda <b>8, 9, 10, 11</b> numaralı pinlerden hangisi HIGH’dır?</p>${fig(bobFig(r.i))}${o ? rows([['Enerjili bobin', BOB[r.i]], ['Pin', 8 + r.i, 1]]) : ''}`;
    });
    mountMcq($('#stsoru', el), sNext); mountTabs(el);
  },
};

/* ===================== Servo motor ===================== */
const mkV = () => { const k = pick(['m', 'm', 'd', 'u']); return k === 'm' ? { k, n: pick([0, 256, 341, 512, 682, 1023]) } : k === 'd' ? { k, a: pick([0, 45, 90, 135, 180]) } : { k, a: pick([30, 60, 90, 120]), b: pick([0, 150, 180]) }; };
const vNext = deckOf(() => [
  () => ['Servonun turuncu teli nereye bağlanır?', 'Dijital pin 9', ['5 V', 'GND', '3,3 V'], 'Turuncu tel sinyaldir.', svPin()],
  () => { const a = pick([0, 90, 180]), d = { 0: '1 ms', 90: '1,5 ms', 180: '2 ms' }; return [`Kol <b>${a}°</b>’ye gidecek. Darbe yaklaşık kaç ms sürer?`, d[a], Object.values(d).filter((x) => x !== d[a]).concat('20 ms'), 'Darbe 1 ms ile 2 ms arasında değişir.', svFig(a)]; },
  () => ['Servoyu DC motordan ayıran nedir?', 'İstenen açıya gidip orada durur', ['Durmadan döner', 'Daha hızlı döner', 'Yalnız 12 V ile çalışır'], 'İçindeki potansiyometre kolun yerini bildirir.'],
  () => ['Servo oynayınca Uno yeniden başlıyor. Sebebi nedir?', 'Servo çok akım çekip gerilimi düşürüyor', ['Program uzun', 'Açı yanlış', 'Tel rengi yanlış'], 'Ayrı 5 V kaynak kullan, GND’leri birleştir.'],
  () => ['<code>map(pot, 0, 1023, 0, 180)</code> ne yapar?', 'Pot sayısını açıya çevirir', ['Açıyı gerilime çevirir', 'Servoyu durdurur', 'Pini çıkış yapar'], '0 – 1023 arası, 0 – 180 arasına çevrilir.'],
  () => ['Servoyu 9 numaralı pine bağlayan satır hangisidir?', '<code>kol.attach(9);</code>', ['<code>kol.write(9);</code>', '<code>pinMode(9, INPUT);</code>', '<code>analogWrite(9, 90);</code>'], 'attach pini tanıtır, write açıyı verir.'],
  () => ['Servo kütüphanesi kullanılırken hangi pinlerde analogWrite çalışmaz?', '9 ve 10', ['3 ve 5', '2 ve 4', 'A0 ve A1'], 'Kütüphane bu iki pinin zamanlayıcısını kullanır.'],
  () => ['Kol gideceği yere varmadan program yeni açı veriyor. Ne eklenir?', 'Yeterli delay', ['Seri direnç', 'İkinci servo', 'INPUT_PULLUP'], '0’dan 180’e gitmesi yaklaşık yarım saniye sürer.'],
]);
export const SERVO_TOPIC = {
  id: 'servo-motor', title: 'Servo Motor', short: 'Açı verme, potla kontrol, bariyer',
  html: tabs([['ned', 'Nedir?'], ['bag', 'Bağla'], ['cal', 'Çalıştır'], ['orn', 'Örnek'], ['soru', 'Alıştırma']], 'sv'),
  mount: (el) => {
    mountAci($('#svned', el));
    $('#svned', el).insertAdjacentHTML('afterend', `<h3>İçinde ne var?</h3><p>DC motor, dişliler, küçük bir <b>potansiyometre</b> ve kontrol devresi. Potansiyometre kolun yerini bildirir, devre açı tutana kadar motoru döndürür.</p>${more('Darbe sınırları', '<p>Her servonun sınırı biraz farklıdır. <b>Servo</b> kütüphanesi 0° için yaklaşık 0,54 ms, 180° için 2,4 ms gönderir. Kol uçlarda zorlanıp vınlıyorsa 10 – 170 arası kullan.</p>')}`);
    $('#svbag', el).innerHTML = `${fig(svPin())}<p>Bazı servolarda renkler siyah, kırmızı, beyazdır: siyah GND, beyaz sinyaldir. Sinyal teli <b>sarı</b> da olabilir.</p><div class="warn"><b>Elle çevirme</b>Enerjiliyken kolu <b class="in">elinle zorlama</b>, dişlileri kırılır.</div><div class="note"><b>Besleme</b><span>Bir küçük servo (SG90) Uno’nun 5 V’uyla denenebilir. Birden çok ya da büyük servo (MG996R) için ayrı 5 V kaynak kullan, GND’leri birleştir.</span></div><h3>Üç satır yeter</h3>${codeN('Servo kol;\nkol.attach(9);\nkol.write(90);')}<p><b>attach</b> pini tanıtır, <b>write</b> açıyı verir. <b>Servo</b> kütüphanesi Arduino ile birlikte gelir.</p>${more('9 ve 10 numaralı pinler', '<p>Servo kütüphanesi kullanılırken 9 ve 10 numaralı pinlerde <b>analogWrite</b> çalışmaz. LED parlaklığı için 3, 5, 6 ya da 11’i kullan.</p>')}`;
    const C = { uc: S_UC, sup: S_SUP, pot: S_SPOT, bar: S_BAR };
    $('#svcal', el).insertAdjacentHTML('beforebegin', '<p><b>Çalıştır</b>’a bas, kolu izle.</p>');
    mountRun($('#svcal', el), { groups: [['k', [['uc', 'Üç konum'], ['sup', 'Yavaş tarama'], ['pot', 'Potla'], ['bar', 'Bariyer']]]], src: ([k]) => C[k], keys: ([k]) => (k === 'bar' ? [[2, 'Düğmeye bas', 'Düğmeyi bırak', 1]] : []), dials: ([k]) => (k === 'pot' ? [[14, 'Potansiyometre', 0, 1023, 512, (x) => String(x)]] : []), view: (c) => svFig(c.srv?.a ?? 90, c) });
    $('#svcal', el).insertAdjacentHTML('afterend', '<div class="note"><b>Yavaş hareket</b><span>write kolu en yüksek hızla götürür. Yavaş gitsin diye açı küçük küçük artırılır, arada beklenir.</span></div>');
    example($('#svorn', el), { k: 'm', n: 512 }, mkV, (r, o) => {
      if (r.k === 'm') { const a = Math.trunc((r.n * 180) / 1023); return `<p>Potla programında A0’dan <b>${num(r.n, 6)}</b> okundu. Kol kaç dereceye gider?</p>${codeN('int aci = map(pot, 0, 1023, 0, 180);')}${o ? `${fig(svFig(a))}${rows([['Açı', `${num(r.n, 6)} × 180 / 1023 ≈ ${a}°`, 1]])}` : ''}`; }
      if (r.k === 'd') return `<p>Kol <b>${r.a}°</b>’ye gidecek. Darbe kaç ms olmalı? 0° için 1 ms, 180° için 2 ms.</p>${o ? `${fig(sinFig(r.a))}${rows([['Açıdan gelen', `${r.a} / 180 = ${num(r.a / 180)} ms`], ['Darbe', `1 + ${num(r.a / 180)} = ${num(darbe(r.a))} ms`, 1]])}` : ''}`;
      const d = Math.abs(r.a - r.b); return `<p>Kol <b>${r.b}°</b>’de duruyor. Bu satır çalışınca kaç derece döner?</p>${fig(svFig(o ? r.a : r.b))}${codeN(`kol.write(${r.a});`)}${o ? `${rows([['Gideceği yer', `${r.a}°`], ['Dönüş', `${Math.max(r.a, r.b)} − ${Math.min(r.a, r.b)} = ${d}°`, 1]])}<p>write kolun <b>gideceği yeri</b> söyler, ne kadar döneceğini değil.</p>` : ''}`;
    });
    mountMcq($('#svsoru', el), vNext); mountTabs(el);
  },
};
