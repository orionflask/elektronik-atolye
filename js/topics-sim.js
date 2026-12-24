// Küçük Arduino yorumlayıcısı, satır satır çalıştırma ve pin devresi çizimleri
import { kodYazi } from './dil.js';
import { $, $$, num } from './util.js';
import { chips, rows } from './topics-diode.js';
import { pic, t, line, INK } from './topics-solder.js';
import { codeN } from './topics-yukle.js';
import { fig } from './topics-uno.js';
import { pcd } from './gfx.js';

/* ===================== Yorumlayıcı ===================== */
const TYPE = new Set(['int', 'byte', 'long', 'unsigned', 'float', 'double', 'bool', 'boolean', 'char', 'String', 'void', 'const', 'static', 'volatile', 'short', 'word']);
const TOK = /\/\/[^\n]*|\/\*[\s\S]*?\*\/|\n|"(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)'|0x[\da-f]+|0b[01]+|B[01]+\b|\d+\.\d+|\d+|[A-Za-z_]\w*|\+\+|--|[-+*/%=!<>]=|&&|\|\||<<|>>|[^\s\w]/gi;
function lex(src) {
  const out = []; let ln = 1, m; TOK.lastIndex = 0;
  while ((m = TOK.exec(src))) {
    const s = m[0];
    if (s === '\n') ln += 1; else if (/^\/[/*]/.test(s)) ln += s.split('\n').length - 1; else out.push({ s, ln, a: m.index, b: m.index + s.length });
  }
  return out;
}
const CLS = new Set(['LiquidCrystal', 'LiquidCrystal_I2C', 'Keypad', 'DHT', 'Adafruit_PCD8544', 'Servo', 'Stepper', 'SoftwareSerial', 'MFRC522', 'ESP8266WebServer', 'RF24', 'MPU6050', 'QTRSensors']); // kütüphane nesneleri
const BIN = [['||'], ['&&'], ['|'], ['^'], ['&'], ['==', '!='], ['<', '>', '<=', '>='], ['<<', '>>'], ['+', '-'], ['*', '/', '%']];
// RFID kartları ve kumanda tuşlarının kodları (1–9)
export const KART = [['Beyaz kart', [0x3C, 0x8A, 0x05, 0xB2]], ['Anahtarlık', [0x91, 0x4D, 0x7E, 0x20]]];
export const IRK = [0x0C, 0x18, 0x5E, 0x08, 0x1C, 0x5A, 0x42, 0x52, 0x4A];
export function parse(source) {
  const src = source.trim(), T = lex(src.replace(/^#.*$/gm, (s) => `//${s.slice(2)}`)); let i = 0;
  const is = (s) => T[i]?.s === s, eat = (s) => { if (!is(s)) throw Error(`${T[i]?.ln}. satır: ${s} bekleniyor`); return T[i++]; };
  const type = () => { const w = []; while (T[i] && TYPE.has(T[i].s)) w.push(T[i++].s); const h = (x) => w.includes(x); return h('float') || h('double') ? 'float' : h('long') ? (h('unsigned') ? 'ulong' : 'long') : h('byte') ? 'byte' : h('bool') || h('boolean') ? 'bool' : h('char') ? 'char' : h('String') ? 'str' : h('unsigned') || h('word') ? 'uint' : 'int'; };
  const prim = () => {
    const k = T[i++], s = k.s;
    if (s === '(') { if (TYPE.has(T[i].s)) { const ty = type(); eat(')'); return { k: 'cast', ty, x: unary() }; } const e = expr(); eat(')'); return e; }
    if (s === '{') { const l = []; while (!is('}')) { l.push(expr()); if (is(',')) i += 1; } i += 1; return { k: 'list', l }; }
    if (s[0] === '"') return { k: 'num', v: { v: s.slice(1, -1), s: 1 } };
    if (s[0] === '\'') return { k: 'num', v: { v: s.charCodeAt(1), c: 1 } };
    if (/^B[01]+$/.test(s)) return { k: 'num', v: { v: parseInt(s.slice(1), 2) } };
    if (/^\d/.test(s)) return { k: 'num', v: { v: Number(s), f: s.includes('.') } };
    let n = s; while (is('.')) { i += 1; n += '.' + T[i++].s; }
    if (is('(')) { i += 1; const a = []; while (!is(')')) { a.push(expr()); if (is(',')) i += 1; } i += 1; return { k: 'call', n, a }; }
    if (is('[')) { i += 1; const x = expr(); eat(']'); return { k: 'idx', n, x }; }
    return { k: 'var', n };
  };
  const post = () => { const x = prim(); if (is('++') || is('--')) return { k: 'inc', x, d: T[i++].s === '++' ? 1 : -1, post: 1 }; return x; };
  const unary = () => { const s = T[i].s; if (s === '!' || s === '-' || s === '~') { i += 1; return { k: 'un', o: s, x: unary() }; } if (s === '++' || s === '--') { i += 1; return { k: 'inc', x: unary(), d: s === '++' ? 1 : -1 }; } if (s === '&') { i += 1; return { k: 'ref', x: prim() }; } return post(); };
  const bin = (l) => { if (l === BIN.length) return unary(); let a = bin(l + 1); while (T[i] && BIN[l].includes(T[i].s)) { const o = T[i++].s; a = { k: 'bin', o, a, b: bin(l + 1) }; } return a; };
  const expr = () => { const s = i, a = bin(0); let e = a; if (T[i] && /^[-+*/%]?=$/.test(T[i].s)) { const o = T[i++].s; e = { k: 'set', x: a, o, b: expr() }; } e.src = src.slice(T[s].a, T[i - 1].b); return e; };
  const decl = () => { const ln = T[i].ln, ty = type(), l = []; do { if (is(',')) i += 1; const n = T[i++].s; let len = 0, arr = false, e = null; if (is('[')) { arr = true; i += 1; if (!is(']')) len = expr(); eat(']'); while (is('[')) { i += 1; expr(); eat(']'); } } if (is('=')) { i += 1; e = expr(); } l.push({ n, arr, len, e }); } while (is(',')); eat(';'); return { k: 'decl', ln, ty, l }; };
  const block = () => { if (!is('{')) return [stmt()]; i += 1; const l = []; while (!is('}')) l.push(stmt()); i += 1; return l; };
  const stmt = () => {
    const ln = T[i].ln, s = T[i].s;
    if (s === '{') return { k: 'block', ln, l: block() };
    if (TYPE.has(s)) return decl();
    if (s === 'if') { i += 1; eat('('); const c = expr(); eat(')'); const a = block(); let b = null, eln = 0; if (is('else')) { eln = T[i].ln; i += 1; b = block(); } return { k: 'if', ln, c, a, b, eln }; }
    if (s === 'while') { i += 1; eat('('); const c = expr(); eat(')'); const a = is(';') ? (i += 1, []) : block(); return { k: 'while', ln, c, a }; }
    if (s === 'do') { i += 1; const a = block(), ln2 = T[i].ln; eat('while'); eat('('); const c = expr(); eat(')'); eat(';'); return { k: 'do', ln, ln2, c, a }; }
    if (s === 'for') { i += 1; eat('('); const a = is(';') ? (i += 1, null) : TYPE.has(T[i].s) ? decl() : (() => { const x = { k: 'expr', ln, e: expr() }; eat(';'); return x; })(); const c = expr(); eat(';'); const n = { k: 'expr', ln, e: expr() }; eat(')'); return { k: 'for', ln, a, c, n, b: block() }; }
    if (s === 'switch') { i += 1; eat('('); const c = expr(); eat(')'); eat('{'); const l = []; while (!is('}')) { const cl = T[i].ln; let v = null; if (is('default')) i += 1; else { eat('case'); v = bin(0); } eat(':'); const b = []; while (!is('case') && !is('default') && !is('}')) b.push(stmt()); l.push({ v, b, ln: cl }); } i += 1; return { k: 'switch', ln, c, l }; }
    if (s === 'break') { i += 1; eat(';'); return { k: 'break', ln }; }
    if (s === 'return') { i += 1; const e = is(';') ? null : expr(); eat(';'); return { k: 'ret', ln, e }; }
    const e = expr(); eat(';'); return { k: 'expr', ln, e };
  };
  const g = [], f = {};
  while (i < T.length) {
    if (CLS.has(T[i].s)) { const ln = T[i].ln, cls = T[i++].s, n = T[i++].s; if (is('=')) i += 2; const a = []; if (is('(')) { i += 1; while (!is(')')) { a.push(expr()); if (is(',')) i += 1; } i += 1; } eat(';'); g.push({ k: 'obj', ln, cls, n, a }); continue; }
    let j = i; while (TYPE.has(T[j]?.s)) j += 1;
    if (T[j + 1]?.s === '(') { const ln = T[i].ln; type(); const n = T[i++].s; eat('('); const p = []; while (!is(')')) { const ty = type(); p.push({ ty, n: T[i++].s }); if (is(',')) i += 1; } i += 1; f[n] = { ln, p, b: block(), end: T[i - 1].ln }; } else g.push(decl());
  }
  return { g, f, src };
}
const wrap = (ty, x) => {
  if (x.s) return x; const v = x.v;
  return ty === 'float' ? { v: Math.fround(v), f: 1 } : ty === 'bool' ? { v: v ? 1 : 0 } : ty === 'byte' ? { v: Math.trunc(v) & 255 } : ty === 'uint' ? { v: Math.trunc(v) & 65535 } : ty === 'long' ? { v: Math.trunc(v) | 0 } : ty === 'ulong' ? { v: Math.trunc(v) >>> 0 } : ty === 'char' ? { v: Math.trunc(v), c: 1 } : { v: ((Math.trunc(v) + 32768) & 65535) - 32768 };
};
const CONST = { HIGH: 1, LOW: 0, OUTPUT: 1, INPUT: 0, INPUT_PULLUP: 2, true: 1, false: 0, LED_BUILTIN: 13, A0: 14, A1: 15, A2: 16, A3: 17, A4: 18, A5: 19, A6: 20, A7: 21, RISING: 3, FALLING: 2, CHANGE: 1, BIN: 2, DEC: 10, HEX: 16, DHT11: 11, DHT22: 22, BLACK: 1, WHITE: 0, D0: 16, D1: 5, D2: 4, D3: 0, D4: 2, D5: 14, D6: 12, D7: 13, D8: 15 };
const DPIN = { 16: 'D0', 5: 'D1', 4: 'D2', 0: 'D3', 2: 'D4', 14: 'D5', 12: 'D6', 13: 'D7', 15: 'D8' };
const sec = (ms) => (ms >= 1000 ? `${num(ms / 1000)} saniye` : `${ms} ms`);
const trn = (b) => (b ? 'doğru' : 'yanlış');
// c: çalışma durumu. pins: çıkışlar, in: girişi veren işlev, ser: seri ekran, wait: son delay
export function* run(P, c) {
  Object.assign(c, { pins: {}, mode: {}, pwm: {}, ser: '', ton: null, ms: 0, wait: 0, say: '', G: { m: {} }, env: null, tur: 0, isr: {}, obj: {}, lcd: null, kq: null, nok: null, srv: null, stp: null, gon: null, qt: undefined, tel: '', uid: null, kart: -1, ir: 0, yol: [], web: '' }); c.ee ??= { d: {}, n: 0 };
  const find = (e, n) => { for (let x = e; x; x = x.up) if (n in x.m) return x.m[n]; throw Error(`${n} tanımlı değil`); };
  const show = (x) => (x.s ? x.v : x.c && !x.v ? 'boş' : x.c ? `'${String.fromCharCode(x.v)}'` : Number.isNaN(x.v) ? 'nan' : String(+x.v.toPrecision(10)).replace('.', ','));
  const eeW = (a, v, upd) => { const x = Math.trunc(v.v) & 255; if (upd && (c.ee.d[a.v] ?? 255) === x) { c.say = `${a.v}. adreste zaten ${x} var, yazılmadı`; return; } c.ee.d[a.v] = x; c.ee.n += 1; c.say = `${a.v}. adrese ${x} yazıldı`; };
  // Ekrana ya da porta basılan yazı
  const prt = (x, b) => (b ? (x.f ? x.v.toFixed(b.v) : x.v.toString(b.v).toUpperCase()) : x.s ? x.v : x.f ? (Number.isNaN(x.v) ? 'nan' : x.v.toFixed(2)) : x.c ? String.fromCharCode(x.v) : String(x.v));
  const lcdNew = () => { c.lcd = { mem: [[], []], x: 0, y: 0, sh: 0, ch: c.lcd?.ch || {}, bl: 1 }; };
  const lcdPut = (k) => { const l = c.lcd; if (!l) return; l.mem[l.y][l.x] = k; if (++l.x === 40) { l.x = 0; l.y = 1 - l.y; } };
  const LCD = {
    begin: () => { lcdNew(); c.say = 'Ekran başladı: 16 sütun, 2 satır'; }, init: () => { lcdNew(); c.lcd.bl = 0; c.say = 'Ekran başladı'; },
    backlight: () => { if (c.lcd) c.lcd.bl = 1; c.say = 'Ekran ışığı yandı'; }, noBacklight: () => { if (c.lcd) c.lcd.bl = 0; c.say = 'Ekran ışığı söndü'; },
    clear: () => { if (c.lcd) Object.assign(c.lcd, { mem: [[], []], x: 0, y: 0, sh: 0 }); c.say = 'Ekran silindi, imleç başa döndü'; },
    setCursor: ([x, y]) => { if (c.lcd) { c.lcd.x = x.v; c.lcd.y = y.v ? 1 : 0; } c.say = `İmleç ${x.v}. sütun, ${y.v}. satırda`; },
    print: ([x, b]) => { const s = prt(x, b); (x.c ? [x.v & 255] : [...new TextEncoder().encode(s)]).forEach(lcdPut); c.say = `Ekrana yazar: ${s}`; },
    write: ([x]) => { lcdPut(x.v & 255); c.say = `${x.v} numaralı karakteri yazar`; },
    createChar: ([n, a]) => { if (c.lcd) c.lcd.ch[n.v & 7] = a.arr.map((r) => r.v); c.say = `${n.v} numaralı karakter tanımlandı`; },
    scrollDisplayLeft: () => { if (c.lcd) c.lcd.sh = (c.lcd.sh + 1) % 40; c.say = 'Yazı 1 kutu sola kayar'; }, scrollDisplayRight: () => { if (c.lcd) c.lcd.sh = (c.lcd.sh + 39) % 40; c.say = 'Yazı 1 kutu sağa kayar'; },
  };
  const OBJ = {
    LiquidCrystal: LCD, LiquidCrystal_I2C: LCD,
    Keypad: { getKey: (a, o) => { const k = c.kq; c.kq = null; if (!k) { c.say = 'Basılan tuş yok'; return { v: 0, c: 1, no: 1 }; } const r = o.a[0].arr[k[0]].arr[k[1]]; c.say = `${k[0] + 1}. satır, ${k[1] + 1}. sütun: ${show(r)}`; return r; } },
  };
  // DHT: c.in('T') sıcaklık, c.in('N') nem, c.in('K') veri teli çıkık
  const dht = (k) => () => ({ v: c.in?.('K') ? NaN : c.in?.(k) ?? 0, f: 1 });
  OBJ.DHT = { begin: () => { c.say = 'Sensör başladı'; }, readTemperature: dht('T'), readHumidity: dht('N') };
  OBJ.Adafruit_PCD8544 = pcd(c, prt);
  // Servo: a açı. Stepper: pos toplam adım, ms son dönüşün süresi
  OBJ.Servo = { attach: ([p]) => { c.srv = { p: p.v, a: 90 }; c.say = `Servo ${p.v} numaralı pinde`; }, write: ([a]) => { if (c.srv) c.srv.a = Math.min(Math.max(a.v, 0), 180); c.say = `Servo ${a.v}° açıya gider`; }, read: () => ({ v: c.srv?.a ?? 0 }), detach: () => { c.say = 'Servo bırakıldı'; } };
  OBJ.Stepper = {
    setSpeed: ([v]) => { c.stp = { pos: 0, rpm: v.v, ms: 0 }; c.say = `Hız dakikada ${v.v} tur`; },
    step: ([n], o) => { const s = (c.stp ??= { pos: 0, rpm: 10, ms: 0 }); s.ms = Math.round((Math.abs(n.v) * 60000) / (o.a[0].v * s.rpm)); s.pos += n.v; c.ms += s.ms; c.wait = s.ms; c.dt = c.tur; c.say = `${Math.abs(n.v)} adım ${n.v < 0 ? 'geri' : 'ileri'}, ${sec(s.ms)} sürer`; },
  };
  // Bluetooth: gelen c.rx, telefona giden c.tel
  const btp = (x, b, nl) => { const s = x ? prt(x, b) : ''; c.tel = `${c.tel}${s}${nl ? '\n' : ''}`.slice(-200); c.say = `Telefona gönderir: ${s}`; };
  OBJ.SoftwareSerial = { begin: ([b]) => { c.say = `Bluetooth hattı ${b.v} baud`; }, available: () => ({ v: (c.rx || '').length }), read: () => LIB['Serial.read'](), readString: () => LIB['Serial.readString'](), print: ([x, b]) => btp(x, b), println: ([x, b]) => btp(x, b, 1) };
  // RFID: pad düğmesiyle okutulan kart c.kq, kimlik c.uid
  OBJ.MFRC522 = {
    PCD_Init: () => { c.say = 'Okuyucu başladı'; },
    PICC_IsNewCardPresent: () => { const k = c.kq; c.kq = null; if (!k) { c.say = 'Yeni kart yok'; return { v: 0 }; } c.kart = k[0] * 2 + k[1]; c.uid = KART[c.kart][1]; c.say = 'Yeni kart var'; return { v: 1 }; },
    PICC_ReadCardSerial: () => { c.say = 'Kartın kimliği okundu'; return { v: 1 }; }, PICC_HaltA: () => { c.say = 'Kartla iş bitti'; },
  };
  // nRF24: c.in('BAG') öteki kart açık mı, c.in('Y') ve c.in('X') gelen veri, c.gon giden veri
  const nm = (a) => a.map((x) => String(x.v).replace('-', '−')).join(', ');
  OBJ.RF24 = {
    begin: () => { c.say = 'Kablosuz modül başladı'; return { v: 1 }; }, openWritingPipe: ([a]) => { c.say = `${a.v} adresine gönderecek`; }, openReadingPipe: ([, a]) => { c.say = `${a.v} adresini dinleyecek`; },
    startListening: () => { c.say = 'Dinlemeye başladı'; }, stopListening: () => { c.say = 'Gönderici oldu'; }, setChannel: ([n]) => { c.say = `Kanal ${n.v}`; },
    available: () => { const v = c.in?.('BAG') ? 1 : 0; c.say = v ? 'Veri geldi' : 'Veri yok'; return { v }; },
    read: ([a]) => { ['Y', 'X'].forEach((k, j) => { a.arr[j] = { v: Math.round(c.in(k)) }; }); c.say = `Gelen: ${nm(a.arr)}`; },
    write: ([a]) => { const v = c.in?.('BAG') ? 1 : 0; c.gon = a.arr.map((x) => x.v); c.say = `Gönderildi: ${nm(a.arr)}. ${v ? 'Alıcı aldı' : 'Alan yok'}`; return { v }; },
  };
  // İvme sensörü: c.in('GX'), c.in('GY') X ve Y oklarının yerle açısı
  OBJ.MPU6050 = { initialize: () => { c.say = 'İvme sensörü başladı'; }, getAcceleration: (a) => { const s = (k) => Math.sin(((c.in?.(k) || 0) * Math.PI) / 180), x = s('GX'), y = s('GY'), z = Math.sqrt(Math.max(0, 1 - x * x - y * y)), l = [x, y, z].map((q) => Math.min(Math.round(q * 16384), 32767)); a.forEach((r, j) => r.ref.set({ v: l[j] })); c.say = `Okunan: ${l.join(', ').replace(/-/g, '−')}`; } };
  // Çizgi sensörü: c.goz() sekiz gözün değeri (0 beyaz, 1000 siyah), c.qt son konum
  const goz = (a) => { const l = c.goz?.() || Array(8).fill(1000); if (a?.arr) l.forEach((v, j) => { a.arr[j] = { v }; }); return l; };
  OBJ.QTRSensors = {
    setTypeAnalog: () => { c.say = 'Analog sensör'; }, setSensorPins: ([, n]) => { c.say = `${n.v} göz tanıtıldı`; }, calibrate: () => { c.say = 'Beyazı ve siyahı öğreniyor'; },
    read: ([a]) => { goz(a); c.say = 'Sekiz göz okundu'; },
    readLineWhite: ([a]) => { const l = goz(a).map((v) => 1000 - v), t = l.reduce((x, y) => x + y, 0); c.qt = l.some((v) => v > 200) ? Math.round(l.reduce((s, v, j) => s + v * j * 1000, 0) / t) : (c.qt ?? 3500) < 3500 ? 0 : 7000; c.say = `Çizginin konumu ${c.qt}`; return { v: c.qt }; },
  };
  // NodeMCU sayfası: c.yol server.on adresleri, c.web gönderilen sayfa. handleClient ev içinde
  const esp = P.g.some((x) => x.cls === 'ESP8266WebServer'), pn = (p) => (esp ? `${DPIN[p]} pini` : `${p} numaralı pin`), volt = esp ? '3,3' : '5';
  OBJ.ESP8266WebServer = { on: ([a, f]) => { c.yol.push([a.v, f.fn]); c.say = `${a.v} adresi ${f.fn} işlevine bağlandı`; }, begin: () => { c.say = 'Sayfa yayında'; }, send: ([, , s]) => { c.web = s.v; c.say = 'Sayfa telefona gönderildi'; } };
  // c.ir: son gelen tuş kodu
  const VAL = (n) => (n === 'IrReceiver.decodedIRData.command' ? { v: c.ir } : null);
  const STR = { length: (s) => ({ v: s.v.length }), toInt: (s) => ({ v: parseInt(s.v, 10) || 0 }) };
  const LIB = {
    makeKeymap: ([m]) => m,
    'WiFi.softAP': ([a, s]) => { c.say = s && s.v.length < 8 ? 'Şifre kısa, ağ kurulmadı' : `${a.v} ağı kuruldu`; },
    'SPI.begin': () => { c.say = 'SPI hattı başladı'; },
    'IrReceiver.begin': ([p]) => { c.say = `Kızılötesi alıcı ${p.v} numaralı pinde`; },
    'IrReceiver.decode': () => { const k = c.kq; c.kq = null; if (!k) { c.say = 'Kumandadan sinyal yok'; return { v: 0 }; } c.ir = IRK[k[0] * 3 + k[1]]; c.say = 'Kumandadan kod geldi'; return { v: 1 }; },
    'IrReceiver.resume': () => { c.say = 'Yeni kod beklenir'; },
    sizeof: ([x]) => ({ v: (x.arr?.length || 1) * 2 }),
    'Wire.begin': () => { c.say = 'I²C hattı başladı'; },
    atan2: ([a, b]) => ({ v: Math.atan2(a.v, b.v), f: 1 }),
    max: ([a, b]) => (a.v > b.v ? a : b), min: ([a, b]) => (a.v < b.v ? a : b),
    analogWriteRange: ([n]) => { c.say = `PWM 0 ile ${n.v} arasında`; },
    isnan: ([x]) => ({ v: +Number.isNaN(x.v) }),
    delayMicroseconds: ([d]) => { c.say = `${d.v} µs bekler`; },
    pulseIn: (a) => { const cm = c.mes ? c.mes() : c.in?.('cm') || 0; return { v: cm > 400 ? (a[2] ? 0 : 38000) : Math.ceil((cm * 2) / 0.0343) }; }, // Echo darbesi, µs
    digitalPinToInterrupt: ([p]) => ({ v: p.v - 2 }),
    attachInterrupt: ([n, f, m]) => { c.isr[n.v + 2] = { fn: f.fn, m: m.v }; c.say = `${n.v + 2} numaralı pine kesme kuruldu: ${f.fn}`; },
    detachInterrupt: ([n]) => { delete c.isr[n.v + 2]; c.say = `${n.v + 2} numaralı pindeki kesme kapandı`; },
    'EEPROM.read': ([a]) => ({ v: c.ee.d[a.v] ?? 255 }),
    'EEPROM.write': ([a, v]) => eeW(a, v),
    'EEPROM.update': ([a, v]) => eeW(a, v, 1),
    'EEPROM.length': () => ({ v: 1024 }),
    pinMode: ([p, m]) => { c.mode[p.v] = m.v; c.pins[p.v] ??= 0; c.say = `${pn(p.v)} ${m.v === 1 ? 'çıkış' : 'giriş'} yapıldı`; },
    digitalWrite: ([p, v]) => { c.pins[p.v] = v.v ? 1 : 0; delete c.pwm[p.v]; c.say = `${pn(p.v)} ${v.v ? `HIGH, ${volt}\u00a0V` : 'LOW, 0\u00a0V'}`; },
    analogWrite: ([p, v]) => { const x = (p.v === 9 || p.v === 10) && v.v > 255 ? 255 : Math.trunc(v.v) & 255; /* 9 ve 10: 16 bitlik sayaç, 255 üstü hep açık */ delete c.pins[p.v]; c.pwm[p.v] = x; c.say = `${esp ? `${DPIN[p.v]} pinine` : `${p.v} numaralı pine`} PWM ${x}${x !== v.v ? ` (${v.v} sığmaz)` : ''}`; },
    digitalRead: ([p]) => ({ v: c.in && c.mode[p.v] !== 1 ? (c.in(p.v) ? 1 : 0) : c.pins[p.v] || 0 }),
    analogRead: ([p]) => ({ v: c.in ? c.in(p.v) : 0 }),
    delay: ([d]) => { c.ms += d.v; c.wait = d.v; c.dt = c.tur; c.say = `${sec(d.v)} bekler`; },
    millis: () => ({ v: c.ms }),
    tone: ([p, f, d]) => { c.ton = { p: p.v, f: f.v, end: d ? c.ms + d.v : 0 }; c.say = `${p.v} numaralı pinden ${f.v} Hz ses${d ? `, ${sec(d.v)}` : ''}`; },
    noTone: ([p]) => { c.ton = null; c.say = `${p.v} numaralı pinde ses kesilir`; },
    'Serial.available': () => ({ v: (c.rx || '').length }),
    'Serial.read': () => { const s = c.rx || ''; if (!s) return { v: -1 }; c.rx = s.slice(1); return { v: s.charCodeAt(0), c: 1 }; },
    'Serial.readString': () => { const s = c.rx || ''; c.rx = ''; return { v: s, s: 1 }; },
    'Serial.parseInt': () => { const m = /^\D*?(-?\d+)/.exec(c.rx || ''); c.rx = m ? c.rx.slice(m[0].length) : ''; return { v: m ? +m[1] : 0 }; },
    'Serial.begin': () => { c.say = 'Seri haberleşme başladı'; },
    'Serial.print': ([x, b]) => { const s = prt(x, b); c.ser += s; c.say = `Ekrana yazar: ${s}`; },
    'Serial.println': (a) => { if (a.length) { LIB['Serial.print'](a); c.say += ', alt satıra geçer'; } else c.say = 'Alt satıra geçer'; c.ser = `${c.ser}\n`.slice(-600); },
    constrain: ([x, a, b]) => ({ ...x, v: Math.min(Math.max(x.v, a.v), b.v) }),
    abs: ([x]) => ({ ...x, v: Math.abs(x.v) }),
    map: ([x, a, b, d, e]) => ({ v: Math.trunc(((x.v - a.v) * (e.v - d.v)) / (b.v - a.v)) + d.v }),
  };
  const lv = function* (x, E) { const o = find(E, x.n); if (x.k === 'idx') { const j = (yield* ev(x.x, E)).v; return { get: () => o.a[j] || { v: 0 }, set: (v) => { o.a[j] = wrap(o.ty, v); }, nm: `${x.n}[${j}]` }; } return { get: () => o.v, set: (v) => { o.v = wrap(o.ty, v); }, nm: x.n }; };
  const op = (o, a, b) => {
    if (o === '+' && (a.s || b.s)) return { v: prt(a) + prt(b), s: 1 };
    const x = a.v, y = b.v, f = a.f || b.f, r = (v) => ({ v, f });
    switch (o) {
      case '+': return r(x + y); case '-': return r(x - y); case '*': return r(x * y); case '/': return r(f ? x / y : Math.trunc(x / y)); case '%': return r(x % y);
      case '==': return { v: +(x === y) }; case '!=': return { v: +(x !== y) }; case '<': return { v: +(x < y) }; case '>': return { v: +(x > y) }; case '<=': return { v: +(x <= y) }; case '>=': return { v: +(x >= y) };
      case '&': return { v: x & y }; case '|': return { v: x | y }; case '^': return { v: x ^ y }; case '<<': return { v: x << y }; default: return { v: x >> y };
    }
  };
  const ev = function* (e, E) {
    switch (e.k) {
      case 'num': return e.v;
      case 'var': return VAL(e.n) || (e.n in CONST ? { v: CONST[e.n] } : P.f[e.n] ? { v: 0, fn: e.n } : ((o) => (o.a ? { v: 0, arr: o.a } : o.v))(find(E, e.n)));
      case 'list': { const l = []; for (const x of e.l) l.push(yield* ev(x, E)); return { v: 0, arr: l }; }
      case 'idx': if (e.n.endsWith('.uid.uidByte')) return { v: c.uid?.[(yield* ev(e.x, E)).v] ?? 0 }; return (yield* lv(e, E)).get();
      case 'ref': return { v: 0, ref: yield* lv(e.x, E) };
      case 'cast': return wrap(e.ty, yield* ev(e.x, E));
      case 'un': { const x = yield* ev(e.x, E); return e.o === '!' ? { v: +!x.v } : e.o === '-' ? { v: -x.v, f: x.f } : { v: ~x.v }; }
      case 'inc': { const r = yield* lv(e.x, E), a = r.get(); r.set({ ...a, v: a.v + e.d }); c.say = `${r.nm} = ${show(r.get())}`; return e.post ? a : r.get(); }
      case 'set': { const r = yield* lv(e.x, E), b = yield* ev(e.b, E); r.set(e.o === '=' ? b : op(e.o[0], r.get(), b)); c.say = `${r.nm} = ${show(r.get())}`; return r.get(); }
      case 'bin': { const a = yield* ev(e.a, E); if (e.o === '&&' && !a.v) return { v: 0 }; if (e.o === '||' && a.v) return { v: 1 }; const b = yield* ev(e.b, E); return e.o === '&&' || e.o === '||' ? { v: b.v ? 1 : 0 } : op(e.o, a, b); }
      case 'call': {
        const a = []; for (const x of e.a) a.push(yield* ev(x, E));
        const F = P.f[e.n];
        if (F) { const N = { m: {}, up: c.G }; F.p.forEach((p, j) => { N.m[p.n] = { ty: p.ty, v: wrap(p.ty, a[j]) }; }); c.say = `${e.n} çağrıldı`; yield F.ln; const s = yield* body(F.b, N); c.env = E; c.say = `${e.n} bitti, çağrıldığı yere döner`; return s?.r || { v: 0 }; }
        const [on, me] = e.n.split('.'), ob = c.obj[on];
        if (ob && me === 'handleClient') { const k = c.kq; c.kq = null; const y = k && c.yol[k[1]]; if (!y) { c.say = 'Bağlanan yok'; return { v: 0 }; } c.say = `Telefon ${y[0]} adresini istedi, ${y[1]} çalışır`; yield P.f[y[1]].ln; yield* body(P.f[y[1]].b, c.G); c.env = E; return { v: 0 }; }
        if (ob) { const M = OBJ[ob.cls][me]; if (!M) throw Error(`${e.n} bilinmiyor`); return M(a, ob) || { v: 0 }; }
        if (me && STR[me] && !LIB[e.n]) return STR[me](find(E, on).v, a);
        if (!LIB[e.n]) throw Error(`${e.n} bilinmiyor`);
        return LIB[e.n](a) || { v: 0 };
      }
      default: throw Error(e.k);
    }
  };
  const body = function* (l, up) { const E = { m: {}, up }; for (const s of l) { c.env = E; const r = yield* st(s, E); if (r) return r; } return null; };
  const cond = function* (e, E, ln, yes, no) { const v = (yield* ev(e, E)).v; c.say = `${e.src} ${trn(v)}, ${v ? yes : no}`; c.env = E; yield ln; return v; };
  const st = function* (s, E) {
    switch (s.k) {
      case 'decl': for (const d of s.l) {
        if (d.arr) { const x = d.e ? d.e.l : [], a = []; for (const y of x) { const v = yield* ev(y, E); a.push(v.arr ? v : wrap(s.ty, v)); } if (d.len) { const n = (yield* ev(d.len, E)).v; while (a.length < n) a.push({ v: 0 }); } E.m[d.n] = { ty: s.ty, a }; c.say = `${d.n} dizisi kuruldu`; } else { E.m[d.n] = { ty: s.ty, v: d.e ? wrap(s.ty, yield* ev(d.e, E)) : s.ty === 'str' ? { v: '', s: 1 } : { v: 0 } }; c.say = `${d.n} = ${show(E.m[d.n].v)}`; }
      } yield s.ln; return null;
      case 'expr': c.say = ''; yield* ev(s.e, E); yield s.ln; return null;
      case 'obj': { const a = []; for (const x of s.a) a.push(yield* ev(x, E)); c.obj[s.n] = { cls: s.cls, a }; c.say = `${s.n} nesnesi kuruldu`; yield s.ln; return null; }
      case 'block': return yield* body(s.l, E);
      case 'if': { const v = yield* cond(s.c, E, s.ln, 'içine girer', s.b ? 'else’e geçer' : 'atlar'); return v ? yield* body(s.a, E) : s.b ? yield* body(s.b, E) : null; }
      case 'while': while (yield* cond(s.c, E, s.ln, 'içine girer', 'döngü biter')) { const r = yield* body(s.a, E); if (r === 'b') break; if (r) return r; } return null;
      case 'do': do { const r = yield* body(s.a, E); if (r === 'b') break; if (r) return r; } while (yield* cond(s.c, E, s.ln2, 'başa döner', 'döngü biter')); return null;
      case 'for': { const N = { m: {}, up: E }; c.env = N; if (s.a) yield* st(s.a, N); while (yield* cond(s.c, N, s.ln, 'içine girer', 'döngü biter')) { const r = yield* body(s.b, N); c.env = N; if (r === 'b') break; if (r) return r; yield* st(s.n, N); } c.env = E; return null; }
      case 'switch': { const v = (yield* ev(s.c, E)).v; c.say = `${s.c.src} = ${v}`; yield s.ln; let on = -1; for (let j = 0; j < s.l.length; j++) if (s.l[j].v && (yield* ev(s.l[j].v, E)).v === v) { on = j; break; } if (on < 0) on = s.l.findIndex((x) => !x.v); for (let j = on; j >= 0 && j < s.l.length; j++) { const r = yield* body(s.l[j].b, E); if (r === 'b') break; if (r) return r; } return null; }
      case 'break': c.say = 'break: dışına çıkar'; yield s.ln; return 'b';
      case 'ret': { const r = s.e ? yield* ev(s.e, E) : { v: 0 }; c.say = `Sonucu geri verir: ${show(r)}`; yield s.ln; return { r }; }
      default: throw Error(s.k);
    }
  };
  c.vars = () => { const o = {}; for (const x of [c.G, ...(() => { const l = []; for (let e = c.env; e && e !== c.G; e = e.up) l.unshift(e); return l; })()]) for (const n in x.m) o[n] = x.m[n].a ? x.m[n].a.map((y) => show(y || { v: 0 })).join(', ') : show(x.m[n].v); return o; };
  // Kesme işlevi: ana programın durumunu saklar, bitince geri verir
  c.fire = function* (fn) { const { env, wait } = c; c.say = `Kesme: ana program durdu, ${fn} çalışır`; yield P.f[fn].ln; yield* body(P.f[fn].b, c.G); c.env = env; c.wait = wait; c.say = 'Kesme bitti, program kaldığı yerden sürer'; };
  for (const g of P.g) yield* st(g, c.G);
  if (P.f.setup) { c.say = 'setup başlar, bir kez çalışır'; c.env = c.G; yield P.f.setup.ln; yield* body(P.f.setup.b, c.G); }
  if (!P.f.loop?.b.length) { c.env = c.G; c.say = 'Program bitti'; c.end = 1; if (P.f.loop) yield P.f.loop.ln; return; }
  while (true) { c.tur += 1; c.env = c.G; c.say = c.tur === 1 ? 'loop başlar' : `loop başa döndü, ${c.tur}. tur`; yield P.f.loop.ln; yield* body(P.f.loop.b, c.G); }
}

/* ===================== Ses ve seri ekran ===================== */
let AC = null, OSC, GN, sesOn = false;
// f: Hz (0 susturur), ms: süre. Çıkış pini gibi kare dalga
export function beep(f, ms = 0) {
  if (!f) { if (GN) { GN.gain.cancelScheduledValues(0); GN.gain.value = 0; } return; }
  if (!AC) { AC = new (window.AudioContext || window.webkitAudioContext)(); OSC = AC.createOscillator(); GN = AC.createGain(); OSC.type = 'square'; GN.gain.value = 0; OSC.connect(GN).connect(AC.destination); OSC.start(); }
  AC.resume(); GN.gain.cancelScheduledValues(0); OSC.frequency.value = f; GN.gain.value = 0.05;
  if (ms) GN.gain.setValueAtTime(0, AC.currentTime + ms / 1000);
}
// Çalan ses: frekans ya da 0
export const tonNow = (c) => (c.ton && (!c.ton.end || c.ton.end > c.ms - (c.wait || 0)) ? c.ton.f : 0);
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
export const monitor = (s, baud = 9600, n = 5) => { const l = s.split('\n'); if (l.length > 1 && !l.at(-1)) l.pop(); return `<div class="sr-mon"><div class="sr-h"><span>Seri ekran</span><span>${baud} baud</span></div><pre style="--n:${n}">${esc(l.slice(-n).join('\n')) || ' '}</pre></div>`; };

/* ===================== Çalıştırma kutusu ===================== */
// dials(sel): kaydırıcıyla değişen analog girişler [[pin, ad, en az, en çok, ilk, yazı(x), okunan(x)]]. tap(sel): bir kez okunan darbe [pin, yazı, değer]
// mon(sel): seri ekran göster. send(sel): gönderilecek yazılar. ses(sel): ses düğmesi. tick: adım adım giderken her turda geçen ms
// keys(sel): basılıp bırakılan girişler [[pin, 'bas yazısı', 'bırak yazısı', boştaki değer]]
// pow: Baştan düğmesi enerjiyi kesip verir (EEPROM hep korunur)
// pad(sel): tuş takımı düğmeleri, satır satır [['1', '2', …], …]
// groups: choose'daki gibi seçenekler. src(sel) kod, view(c, sel) çizim, info(c, sel) ek satırlar
export function mountRun(box, { groups = [], src, view, info = () => [], live = [], keys = () => [], pad = () => null, dials = () => [], tap = () => null, mon = () => 0, send = () => [], ses = () => 0, tick = 0, pow = 0 }) {
  const ee = { d: {}, n: 0 }, down = {}, dv = {}, sel = groups.map(([, o]) => o[0][0]);
  let c, gen, ln, tm = 0, isr = null, back = 0, due = 0;
  const hid = () => !box.isConnected;
  const stop = () => { clearTimeout(tm); tm = 0; beep(0); const b = $('[data-run]', box); if (b) b.textContent = 'Çalıştır'; };
  const upd = () => {
    c.ln = ln;
    $$('[data-key]', box).forEach((b) => { const k = keys(sel)[b.dataset.key]; b.textContent = down[k[0]] ? k[2] : k[1]; b.classList.toggle('ghost', !down[k[0]]); b.setAttribute('aria-pressed', !!down[k[0]]); });
    const f = $('[data-vw]', box); if (f) f.innerHTML = view(c, sel);
    const m = $('[data-m]', box); if (m) m.innerHTML = monitor(c.ser || '');
    $('[data-c]', box).innerHTML = codeN(src(sel), ln, 'hl-now');
    $('[data-r]', box).innerHTML = `<div class="sm-say" aria-live="polite">${(c.say || 'Çalıştı').replace(/</g, '&lt;')}</div>${((x) => (x.length ? rows(x) : ''))(info(c, sel))}`;
    $('[data-step]', box).disabled = !!c.end && !gen;
  };
  const one = () => { if (isr) { const q = isr.next(); if (q.done) { isr = null; ln = back; } else ln = q.value; return true; } const r = gen?.next(); if (!r || r.done) { gen = null; return false; } ln = r.value; return true; };
  // Basma ya da bırakma kesmeye uyuyorsa: çalışırken hemen, adım adım giderken sıradaki satırda
  const irq = (p) => {
    const q = c.isr?.[p], up = c.in(p); if (!q || isr || !gen || !(q.m === 1 || q.m === (up ? 3 : 2))) return false;
    back = ln; isr = c.fire(q.fn);
    if (!tm) { c.say = `Kesme geldi. Sıradaki satır ${q.fn} içinde`; return false; }
    const rem = Math.max(0, due - performance.now()), say = c.say; c.ms -= rem; one(); const at = ln; while (isr) one(); c.ms += rem;
    clearTimeout(tm); ln = at; c.say = `Kesme: ${q.fn} çalıştı`; upd(); due = performance.now() + Math.max(rem, 500); const id = setTimeout(play, Math.max(rem, 500)); tm = id;
    if (rem > 900) setTimeout(() => { if (tm === id) { ln = back; c.say = say; upd(); } }, 800);
    return true;
  };
  const reset = () => { stop(); isr = null; c = { ee, in: (p) => { const k = keys(sel).find((x) => x[0] === p); if (k) return down[p] ? 1 - k[3] : k[3]; const q = tap(sel); if (q && q[0] === p && c.vur) { c.vur = 0; return q[2]; } const d = dials(sel).find((x) => x[0] === p); return d ? Math.round((d[6] || ((x) => x))(dv[d[1]] ?? d[4])) : q && q[0] === p ? q[3] : 0; }, dial: (n) => dv[n] ?? dials(sel).find((x) => x[1] === n)?.[4] }; gen = run(parse(src(sel)), c); ln = 0; c.pins = {}; c.vars = () => ({}); c.say = 'Başlamadı'; };
  const play = () => {
    if (hid()) { clearTimeout(tm); beep(0); return; }
    if (!box.offsetParent) { stop(); return; }
    // delay'siz loop'ta her tur bir kez çizilir, satır işaretlenmez
    let k = 1; c.wait = 0; if (!one()) { upd(); stop(); return; }
    const t0 = Math.max(c.tur || 0, 1);
    while (k < 500 && !c.wait && !(c.tur > t0 && c.dt !== c.tur - 1)) { if (!one()) { upd(); stop(); return; } k += 1; }
    const free = !c.wait; if (free) { ln = 0; c.say = 'Çalışıyor, sürekli okuyor'; }
    upd(); if (free) c.ms += 60;
    if (ses(sel)) { const f = sesOn ? tonNow(c) : 0; beep(f, f && c.ton.end ? Math.max(1, c.ton.end - c.ms + c.wait) : 0); }
    due = performance.now() + (free ? 60 : c.wait); tm = setTimeout(play, free ? 60 : c.wait);
  };
  const go = (foc) => {
    box.innerHTML = `${groups.map(([g, o], i) => (live.includes(g) ? '' : chips(g, o, sel[i]))).join('')}${view ? '<div class="figure ld-fig" data-vw></div>' : ''}${keys(sel).map((k, i) => `<button class="btn ghost block sm-key" data-key="${i}"></button>`).join('')}${pad(sel) ? `<div class="kp" role="group" aria-label="${pad(sel).ad || 'Tuş takımı'}" style="--k:${pad(sel)[0].length}">${pad(sel).map((r, i) => r.map((k, j) => `<button data-pad="${i},${j}" class="${/\d/.test(k) || pad(sel).mavi ? '' : 'alt'}">${k}</button>`).join('')).join('')}</div>` : ''}${dials(sel).map((d, i) => `<label class="sm-dial"><span>${d[1]}</span><b></b><input type="range" min="${d[2]}" max="${d[3]}" value="${dv[d[1]] ?? d[4]}" data-dial="${i}"></label>`).join('')}${tap(sel) ? `<button class="btn ghost block sm-key" data-tap>${tap(sel)[1]}</button>` : ''}${mon(sel) ? '<div data-m></div>' : ''}${send(sel).length ? `<div class="sr-snd"><span>Gönder</span>${send(sel).map((s) => `<button class="btn ghost" data-snd="${s}">${s}</button>`).join('')}</div>` : ''}${ses(sel) ? '<button class="btn ghost block sm-key" data-ses></button>' : ''}<div data-c></div><div data-r></div>
      <div class="btn-row sm-b"><button class="btn ghost" data-run>Çalıştır</button><button class="btn" data-step>Sonraki satır</button></div><button class="btn ghost block sm-re" data-re>${pow ? 'Enerjiyi kes, ver' : 'Baştan'}</button>`;
    upd();
    groups.forEach(([g], i) => $$(`[data-${g}]`, box).forEach((b) => b.addEventListener('click', () => { sel[i] = b.dataset[g]; reset(); go(`[data-${g}="${sel[i]}"]`); })));
    $$('[data-key]', box).forEach((b) => b.addEventListener('click', () => { const p = keys(sel)[b.dataset.key][0]; down[p] = !down[p]; if (!irq(p)) upd(); }));
    $$('[data-dial]', box).forEach((b) => { const d = dials(sel)[b.dataset.dial], f = () => { b.previousElementSibling.textContent = d[5](+b.value); }; f(); b.addEventListener('input', () => { dv[d[1]] = +b.value; f(); upd(); }); });
    $$('[data-pad]', box).forEach((b) => b.addEventListener('click', () => { if (!gen) reset(); c.kq = b.dataset.pad.split(',').map(Number); if (!tm) c.say = `${b.textContent} seçildi, program sıradaki okumada alır`; upd(); }));
    $('[data-tap]', box)?.addEventListener('click', () => { c.vur = 1; upd(); });
    $$('[data-snd]', box).forEach((b) => b.addEventListener('click', () => { if (!gen) reset(); c.rx = (c.rx || '') + b.dataset.snd; upd(); }));
    const sb = $('[data-ses]', box), st = () => { sb.textContent = sesOn ? 'Sesi kapat' : 'Sesi aç'; sb.setAttribute('aria-pressed', sesOn); };
    if (sb) { st(); sb.addEventListener('click', () => { sesOn = !sesOn; st(); if (!AC && sesOn) beep(440, 1); beep(sesOn && tm ? tonNow(c) : 0); }); }
    $('[data-step]', box).addEventListener('click', () => { stop(); const t0 = c.tur || 0; c.wait = 0; one(); if (tick && t0 && c.tur > t0) c.ms += tick; upd(); });
    $('[data-re]', box).addEventListener('click', () => { reset(); upd(); if (pow) $('[data-run]', box).click(); });
    $('[data-run]', box).addEventListener('click', () => { if (tm) { stop(); return; } if (!gen) reset(); $('[data-run]', box).textContent = 'Durdur'; tm = 1; play(); });
    if (foc) $(foc, box).focus({ preventScroll: true });
  };
  reset(); go();
}
// Programı sonuna (ya da n adıma) kadar çalıştırır, değişkenleri verir
export const finish = (src, n = 900) => { const c = {}, g = run(parse(src), c), log = []; let r; while (n-- > 0 && !(r = g.next()).done) log.push([r.value, c.vars(), c.say]); return { c, v: c.vars(), log }; };

/* ===================== Pin devresi ===================== */
export const LC = { k: '#e0392b', s: '#f2b100', y: '#1fa04a', m: '#2d7dd2' };
const PCB = '#0b7f86', BLK = '#23282b', WIRE = '#6b757b';
const tw = (x, y, s, z, c, a = 'middle') => `<text x="${x}" y="${y}" font-size="${z}" font-weight="800" fill="${c}" text-anchor="${a}">${s}</text>`;
// Üstteki kart şeridi: her pin için [numara, değer]
const strip = (xs, L, w, val) => `<rect x="6" y="6" width="308" height="62" rx="8" fill="${PCB}" stroke="#075a60" stroke-width="2"/>${xs.map((x, i) => `<rect x="${x - w / 2}" y="13" width="${w}" height="26" rx="4" fill="${BLK}"/>${tw(x, 32, L[i], 16, '#fff')}${val ? tw(x, 58, val[i], w > 36 ? 14 : 12, '#fff') : ''}`).join('')}`;
// leds: [[pin, renk], …]; low: LED 5 V’a bağlı, pin 0 olunca yanar
export const ledFig = (leds, c, o = {}) => {
  const n = leds.length, xs = leds.map((_, i) => (n === 1 ? 160 : n === 2 ? 100 + i * 120 : n === 3 ? 50 + i * 98 : 26 + i * (268 / (n - 1)))), big = n < 4;
  const pw = leds.map(([p]) => c.pwm?.[p]), v = leds.map(([p], i) => pw[i] ?? c.pins[p]), col = (x, i) => {
    const f = pw[i] == null ? 1 : pw[i] / 255, on = pw[i] == null ? (o.low ? v[i] === 0 : v[i] === 1) : pw[i] > 0, C = LC[leds[i][1]], w = line(`M${x} 68V84L${x - 8} 88L${x + 8} 95L${x - 8} 102L${x + 8} 109L${x - 8} 116L${x} 120V204`, INK, 2.5);
    return `${on ? `<circle cx="${x}" cy="152" r="${big ? 25 : 19}" fill="${C}" opacity="${f < 1 ? (f * 0.35).toFixed(2) : '.35'}"/>` : ''}${w}${on && f < 1 ? `<path d="M${x - 13} 140H${x + 13}L${x} 164Z" fill="#fff"/>` : ''}<path d="${o.low ? `M${x - 13} 164H${x + 13}L${x} 140Z` : `M${x - 13} 140H${x + 13}L${x} 164Z`}" fill="${on ? C : '#fff'}"${on && f < 1 ? ` fill-opacity="${(0.15 + f * 0.85).toFixed(2)}"` : ''} stroke="${INK}" stroke-width="2.5"/>${line(`M${x - 13} ${o.low ? 140 : 164}H${x + 13}`, INK, 3)}${big ? `${t(x + 16, 107, '220 Ω', 'start', 13)}${t(x + (on ? 29 : 20), 157, o.ad?.[i] || 'LED', 'start', 13)}` : ''}`;
  };
  return pic(320, 240, `${strip(xs, leds.map(([p]) => p), big ? 50 : 32, v.map((x, i) => (pw[i] != null ? `PWM ${x}` : x == null ? '–' : x ? '5 V' : '0 V')))}${big && n < 3 ? tw(16, 60, 'UNO', 13, '#cfeef0', 'start').replace('y="60"', 'y="32"') : ''}${xs.map(col).join('')}${line(`M${Math.min(...xs)} 204H${Math.max(...xs)}`, INK, 2.5)}${line('M160 204V214', INK, 2.5)}${o.low ? `<circle cx="160" cy="217" r="4" fill="${INK}"/>${t(172, 230, '5 V', 'start', 15)}` : `${line('M146 214H174M152 220H168M157 226H163', INK, 3)}${t(182, 230, 'GND', 'start', 15)}`}`, `Uno pinlerine bağlı ${n} LED`);
};

/* ---------- Breadboard üzerinde kurulum (en çok 3 LED) ---------- */
export const wireFig = (leds) => {
  const n = leds.length, Y = [162, 178, 194, 210, 226], px = (c) => 20 + c * 14, G = n === 1 ? [7] : n === 2 ? [2, 13] : [0, 7, 14];
  const hole = (x, y) => `<circle cx="${x}" cy="${y}" r="2.6" fill="#8d8f8a"/>`;
  const C = ['#e07b1f', '#d9b300', '#2f8f4e'];
  const s = G.map((g, i) => {
    const a = px(g + 1), b = px(g + 5), k = px(g + 6), pxn = n === 1 ? 160 : 60 + i * 80;
    return { j: `${line(`M${pxn} 40C${pxn} 96 ${a} 92 ${a} 162`, C[i], 5)}${line(`M${k} 162V130`, BLK, 5)}`, x: pxn,
      r: `${line(`M${a} 194H${b}`, '#9aa3a8', 3)}<rect x="${a + 10}" y="187" width="36" height="14" rx="6" fill="#dcc08d" stroke="#8d7442" stroke-width="1.5"/>${[['#c0392b', 16], ['#c0392b', 23], ['#7a4a22', 30], ['#c9a227', 39]].map(([f, d]) => `<rect x="${a + d}" y="187.700" width="4" height="12.600" fill="${f}"/>`).join('')}`,
      l: `<path d="M${b + 14} 217V235A11 11 0 1 1 ${b + 14} 217Z" transform="translate(1 0)" fill="${LC[leds[i][1]]}" stroke="${INK}" stroke-width="2"/><circle cx="${b + 4}" cy="222" r="3" fill="#fff" opacity=".6"/>` };
  });
  return pic(320, 286, `<rect x="6" y="6" width="308" height="44" rx="8" fill="${PCB}" stroke="#075a60" stroke-width="2"/>${s.map(({ x }, i) => `<rect x="${x - 24}" y="14" width="48" height="28" rx="4" fill="${BLK}"/>${tw(x, 34, leds[i][0], 17, '#fff')}`).join('')}<rect x="258" y="14" width="50" height="28" rx="4" fill="${BLK}"/>${tw(283, 34, 'GND', 15, '#fff')}
  <rect x="6" y="112" width="308" height="168" rx="8" fill="#f4f2ea" stroke="#b9b5a6" stroke-width="2"/>${line('M14 120H306', '#2d62b5', 2)}${Array.from({ length: 21 }, (_, i) => hole(px(i), 130) + Y.map((y) => hole(px(i), y)).join('')).join('')}${tw(13, 135, '−', 18, '#2d62b5')}
  ${line('M283 42C283 90 300 96 300 130', BLK, 5)}${s.map((q) => q.j).join('')}${s.map((q) => q.r + q.l).join('')}${t(160, 264, n === 1 ? 'LED’in düz kenarı eksi uçtur' : 'Düz kenarlar eksi tarafta', 'middle', 15)}`, `Breadboard üzerinde ${n} LED ve dirençler`);
};

/* ---------- Röle modülü ---------- */
export const relayFig = (pin, on, o = {}) => pic(320, 262, `<rect x="6" y="6" width="308" height="44" rx="8" fill="${PCB}" stroke="#075a60" stroke-width="2"/>${[['5V', 56], ['GND', 112], [pin, 168]].map(([s, x]) => `<rect x="${x - 25}" y="14" width="50" height="28" rx="4" fill="${BLK}"/>${tw(x, 34, s, 15, '#fff')}`).join('')}${tw(250, 35, 'UNO', 18, '#cfeef0')}
  ${line('M56 42V92', '#d0473a', 5)}${line('M112 42V92', BLK, 5)}${line('M168 42V92', '#e07b1f', 5)}
  <rect x="24" y="92" width="176" height="122" rx="8" fill="#1d4f91" stroke="#12315c" stroke-width="2"/>${[['VCC', 56], ['GND', 112], ['IN', 168]].map(([s, x]) => `<rect x="${x - 8}" y="88" width="16" height="12" fill="#d9b24a"/>${tw(x, 116, s, 14, '#fff')}`).join('')}<rect x="40" y="126" width="100" height="76" rx="5" fill="#3a8bd0" stroke="#12315c" stroke-width="2"/>${tw(90, 160, 'RÖLE', 17, '#fff')}${tw(90, 180, on ? 'çekti' : 'boşta', 14, '#fff')}
  <rect x="160" y="126" width="40" height="76" rx="3" fill="#2f9d63" stroke="#17613a" stroke-width="2"/>${[['NO', 138], ['COM', 164], ['NC', 190]].map(([s, y]) => `${tw(180, y + 5, s, 13, '#fff')}`).join('')}
  ${line(o.nc ? 'M200 190H222V128H262' : 'M200 138H222V128H262', INK, 3.5)}${line('M290 128H304V240H266M200 164H212V240H246', INK, 3.5)}${line('M262 228V252', INK, 3.5)}${line('M250 234V246', INK, 6)}${t(262, 222, '12 V', 'middle', 15)}
  ${(o.nc ? !on : on) ? '<circle cx="276" cy="128" r="30" fill="#ffd54a" opacity=".5"/>' : ''}<circle cx="276" cy="128" r="15" fill="${(o.nc ? !on : on) ? '#ffd54a' : '#fff'}" stroke="${INK}" stroke-width="3"/>${line('M266 118L286 138M286 118L266 138', INK, 3)}${t(276, 90, 'Lamba', 'middle', 15)}`, `Röle modülü Uno’nun ${pin} numaralı pinine bağlı`);

/* ---------- Kopyalanabilir kod ---------- */
export const codeBox = (src) => `<div class="cd-box">${codeN(src)}<button class="btn ghost block" data-copy="${encodeURIComponent(src.trim())}">Kodu kopyala</button></div>`;
document.addEventListener('click', async (e) => {
  const b = e.target.closest?.('[data-copy]'); if (!b) return;
  try { await navigator.clipboard.writeText(kodYazi(decodeURIComponent(b.dataset.copy))); b.textContent = 'Kopyalandı'; } catch { b.textContent = 'Kopyalanamadı, elle yaz'; }
  setTimeout(() => { b.textContent = 'Kodu kopyala'; }, 1800);
});
export { WIRE, fig, PCB, BLK, tw };
