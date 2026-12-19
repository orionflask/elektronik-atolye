// 11. sınıf 2.6 Diziler, fonksiyonlar ve yedi segment
import { $ } from './util.js';
import { mountTabs, mountMcq } from './topics-b6.js';
import { rows } from './topics-diode.js';
import { pic, t, line, INK } from './topics-solder.js';
import { deckOf, tabs, choose, pick } from './topics-vam.js';
import { example } from './topics-guc.js';
import { codeN } from './topics-yukle.js';
import { mountRun, finish, ledFig, fig, PCB, BLK, tw } from './topics-sim.js';

const OR = '#e07b1f', BL = '#1f62a8', RND = (a, b) => a + Math.floor(Math.random() * (b - a + 1));

/* ===================== Dizi ===================== */
// Yan yana kutular; mark: turuncu kutu
export const arrFig = (name, v, mark = -1, x) => { const n = v.length, w = Math.min(64, 292 / n - 4), x0 = 160 - (n * (w + 4)) / 2; return pic(320, x === undefined ? 118 : 176, `${t(160, 20, name, 'middle', 17)}${v.map((a, i) => `<rect x="${x0 + i * (w + 4) + 2}" y="32" width="${w}" height="46" rx="6" fill="${i === mark ? OR : BL}" stroke="${INK}" stroke-width="2.5"/>${tw(x0 + i * (w + 4) + 2 + w / 2, 63, a, 22, '#fff')}${t(x0 + i * (w + 4) + 2 + w / 2, 100, i, 'middle', 16)}`).join('')}${x === undefined ? '' : `${t(130, 150, x[0], 'end', 17)}<rect x="142" y="122" width="70" height="42" rx="6" fill="#fff" stroke="${INK}" stroke-width="2.5"/>${t(177, 151, x[1], 'middle', 21)}`}`, `${name} dizisi: ${v.join(', ')}`); };
const S_ARR = { oku: `
int sayi[4] = {5, 8, 3, 9};
int x = 0;

void setup() {
  x = sayi[0];
  x = sayi[2];
  sayi[1] = 20;
  x = sayi[1];
}

void loop() { }`, top: `
int sayi[4] = {5, 8, 3, 9};
int x = 0;

void setup() {
  for (int i = 0; i < 4; i++) {
    x = x + sayi[i];
  }
}

void loop() { }`, led: `
int pin[4] = {2, 5, 3, 4};

void setup() {
  for (int i = 0; i < 4; i++) {
    pinMode(pin[i], OUTPUT);
  }
}

void loop() {
  for (int i = 0; i < 4; i++) {
    digitalWrite(pin[i], HIGH);
    delay(400);
    digitalWrite(pin[i], LOW);
  }
}` };
const arrView = (c, [k]) => {
  if (k === 'led') return ledFig([2, 3, 4, 5].map((p) => [p, 'k']), c);
  const v = c.vars(); if (!v.sayi) return arrFig('sayi', ['', '', '', ''], -1, ['x', '']);
  const l = S_ARR[k].trim().split('\n')[c.ln - 1] || '', m = /=.*\{/.test(l) ? null : /\[(\d)\]/.exec(l);
  return arrFig('sayi', v.sayi.split(', '), m ? +m[1] : v.i !== undefined && +v.i < 4 ? +v.i : -1, ['x', v.x ?? '']);
};

/* ===================== Fonksiyon ===================== */
const S_FN = { yok: `
void setup() {
  pinMode(13, OUTPUT);
}

void loop() {
  yakSondur();
  delay(1000);
}

void yakSondur() {
  digitalWrite(13, HIGH);
  delay(200);
  digitalWrite(13, LOW);
}`, par: `
void setup() {
  pinMode(13, OUTPUT);
}

void loop() {
  yakSondur(200);
  yakSondur(1000);
}

void yakSondur(int sure) {
  digitalWrite(13, HIGH);
  delay(sure);
  digitalWrite(13, LOW);
  delay(300);
}`, ret: `
int x = 0;

void setup() {
  x = topla(3, 4);
  x = topla(x, 10);
}

int topla(int a, int b) {
  return a + b;
}

void loop() { }` };
const FSAY = { yok: 'Sık kullanılan satırları bir <b>ada</b> toplarsın. Adını yazınca hepsi çalışır.', par: 'Parantez içinde <b>değer</b> gönderirsin. Aynı fonksiyon her seferinde başka süreyle çalışır.', ret: '<b>return</b> sonucu geri verir. Geri veren fonksiyonun başına <b>void</b> yerine türü yazılır: <b>int</b>.' };
const boxes = (v) => { const e = ['x', 'a', 'b'].filter((k) => v[k] !== undefined); return pic(320, 118, e.length ? e.map((n, i) => { const w = 78, cx = 160 + (i - (e.length - 1) / 2) * 98; return `<rect x="${cx - w / 2}" y="36" width="${w}" height="60" rx="8" fill="${n === 'x' ? OR : BL}" stroke="${INK}" stroke-width="2.5"/>${t(cx, 25, n, 'middle', 18)}${tw(cx, 75, v[n], 25, '#fff')}`; }).join('') : t(160, 64, 'Henüz değişken yok', 'middle', 16), 'Değişken kutuları'); };

/* ===================== Yedi segment ===================== */
export const SEG = ['1111110', '0110000', '1101101', '1111001', '0110011', '1011011', '1011111', '1110000', '1111111', '1111011'];
const AZ = 'abcdefg';
const digit = (s, x, y, z = 1, ad = 1) => {
  const P = { a: [12, 0, 48, 1], b: [60, 8, 44, 0], c: [60, 62, 44, 0], d: [12, 106, 48, 1], e: [4, 62, 44, 0], f: [4, 8, 44, 0], g: [12, 53, 48, 1] }, LB = { a: [36, -5], b: [84, 35], c: [84, 89], d: [36, 133], e: [-10, 89], f: [-10, 35], g: [36, 46] };
  return `<g transform="translate(${x} ${y}) scale(${z})"><rect x="-22" y="-24" width="118" height="166" rx="8" fill="#23282b"/>${[...AZ].map((k, i) => { const [a, b, l, h] = P[k]; return `<rect x="${a}" y="${b}" width="${h ? l : 10}" height="${h ? 10 : l}" rx="4" fill="${s[i] === '1' ? '#ff4a3a' : '#4a5257'}"/>${ad ? tw(LB[k][0], LB[k][1], k, 15, '#fff') : ''}`; }).join('')}</g>`;
};
// s: "1111110" gibi a…g dizisi ya da null
export const segFig = (s, o = {}) => { const xs = [...AZ].map((_, i) => 34 + i * 42); return pic(320, 330, `<rect x="6" y="6" width="308" height="62" rx="8" fill="${PCB}" stroke="#075a60" stroke-width="2"/>${xs.map((x, i) => `<rect x="${x - 16}" y="13" width="32" height="26" rx="4" fill="${BLK}"/>${tw(x, 32, i + 2, 16, '#fff')}${o.gizli ? '' : tw(x, 58, s ? (s[i] === '1' ? '5 V' : '0 V') : '–', 12, '#fff')}${line(`M${x} 68V80L${x - 8} 84L${x + 8} 91L${x - 8} 98L${x + 8} 105L${x - 8} 112L${x} 116V126`, INK, 2.5)}<circle cx="${x}" cy="138" r="12" fill="${OR}"/>${tw(x, 143, AZ[i], 15, '#fff')}`).join('')}${digit(s || '0000000', 123, 188, 0.94)}${t(24, 190, '7 direnç', 'start', 15)}${t(24, 210, '330 Ω', 'start', 15)}${t(224, 254, 'Ortak uç', 'start', 14)}${t(224, 274, 'GND’ye', 'start', 14)}`, `Yedi segment gösterge, yanan segmentler: ${s ? [...AZ].filter((_, i) => s[i] === '1').join(', ') || 'yok' : 'yok'}`); };
// Önden bacak dizilişi
export const segPin = () => { const U = ['g', 'f', 'GND', 'a', 'b'], D = ['e', 'd', 'GND', 'c', 'nokta'], xs = [0, 1, 2, 3, 4].map((i) => 64 + i * 48); return pic(320, 256, `${xs.map((x) => `${line(`M${x} 34V60M${x} 198V222`, '#9aa3a8', 6)}`).join('')}<rect x="36" y="56" width="248" height="146" rx="8" fill="#23282b"/><g transform="translate(128 80)">${digit('1111111', 0, 0, 0.86, 1).replace(/<rect x="-22"[^>]*>/, '').replace(/y="133"/, 'y="101"')}</g><circle cx="214" cy="174" r="6" fill="#ff4a3a"/>${xs.map((x, i) => `${t(x, 26, U[i], 'middle', 16)}${t(x, 242, D[i], 'middle', 15)}`).join('')}`, 'Yedi segment göstergenin bacakları. Üst: g, f, GND, a, b. Alt: e, d, GND, c, nokta'); };
const call = (n) => `goster(${[...SEG[n]].join(', ')});`;
export const S_SEG = `
void setup() {
  for (int i = 2; i <= 8; i++) {
    pinMode(i, OUTPUT);
  }
}

void loop() {
${SEG.map((_, n) => `  ${call(n)} // ${n}\n  delay(1000);`).join('\n')}
}

void goster(int a, int b, int c, int d, int e, int f, int g) {
  digitalWrite(2, a);
  digitalWrite(3, b);
  digitalWrite(4, c);
  digitalWrite(5, d);
  digitalWrite(6, e);
  digitalWrite(7, f);
  digitalWrite(8, g);
}`;

/* ---------- Örnek ---------- */
const mk = () => {
  const v = []; while (v.length < 4) { const n = RND(1, 15); if (!v.includes(n)) v.push(n); }
  const k = pick(['el', 'top', 'fn', 'fn2']), i = RND(0, 3), a = RND(2, 9), b = RND(2, 9), o = pick(['+', '*', '-']);
  return k === 'el' ? { k, v, l: `x = sayi[${i}];` } : k === 'top' ? { k, v, l: `x = sayi[${i}] + sayi[${(i + RND(1, 3)) % 4}];` } : { k, a: o === '-' ? a + 9 : a, b, o, c: RND(1, 5) };
};
const exSrc = (r) => (r.v ? `int sayi[4] = {${r.v.join(', ')}};\nint x = 0;\n\nvoid setup() {\n  ${r.l}\n}` : r.k === 'fn' ? `int x = 0;\n\nvoid setup() {\n  x = hesap(${r.a}, ${r.b});\n}\n\nint hesap(int a, int b) {\n  return a ${r.o} b;\n}` : `int x = 0;\n\nvoid setup() {\n  x = hesap(${r.a}) + ${r.c};\n}\n\nint hesap(int a) {\n  return a ${r.o} ${r.b};\n}`);
const res = (r) => finish(exSrc(r)).v.x;
const opts = (v, ex = []) => { const s = new Set(); for (const x of [...ex, v + 1, v - 1, v + 2, v + 5, v * 2]) if (x !== v && s.size < 3) s.add(x); return [...s].map(String); };
const why = (r) => (r.v ? [...r.l.matchAll(/sayi\[(\d)\]/g)].map((m) => [m[0], r.v[+m[1]]]) : [['hesap', `${r.a} ${r.o} ${r.b} = ${{ '+': r.a + r.b, '*': r.a * r.b, '-': r.a - r.b }[r.o]}`]]);

/* ---------- Alıştırma ---------- */
const dNext = deckOf(() => [
  ...[0, 1, 2].map(() => () => { const r = mk(), x = +res(r); return [`Sonunda <b>x</b> kaç olur?${codeN(exSrc(r))}`, String(x), opts(x, r.v && r.k === 'el' ? [r.v[+/\d/.exec(r.l)[0] - 1] ?? r.v[1]] : []), `${why(r).map((a) => a.join(r.v ? ' = ' : ': ')).join(', ')}.${r.v ? ' Sıra 0’dan başlar.' : ''}`]; }),
  ...[0, 1].map(() => () => { const n = RND(0, 9), w = []; while (w.length < 3) { const a = RND(0, 9); if (a !== n && !w.includes(a)) w.push(a); } return [`Hangi rakam görünür?${codeN(call(n))}`, String(n), w.map(String), `Yanan segmentler: ${[...AZ].filter((_, i) => SEG[n][i] === '1').join(', ')}.`, segFig(null, { gizli: 1 })]; }),
  () => ['<code>int pin[5];</code> dizisinin son elemanı hangisidir?', '<code>pin[4]</code>', ['<code>pin[5]</code>', '<code>pin[1]</code>', '<code>pin[6]</code>'], 'Sıra 0’dan başlar: 0, 1, 2, 3, 4.'],
  () => ['Dizi ne işe yarar?', 'Aynı türden değerleri tek adla tutar', ['Programı hızlandırır', 'LED’i korur', 'Kartı sıfırlar'], 'Her değere sıra numarasıyla ulaşılır.'],
  () => ['Geriye değer vermeyen fonksiyonun başına ne yazılır?', '<code>void</code>', ['<code>int</code>', '<code>return</code>', '<code>float</code>'], 'setup ve loop da void ile başlar.'],
  () => ['Fonksiyonun sonucunu geri veren hangisidir?', '<code>return</code>', ['<code>break</code>', '<code>delay</code>', '<code>void</code>'], 'return çalışınca fonksiyon biter.'],
  () => ['Ortak katotlu göstergede ortak uç nereye bağlanır?', 'GND’ye', ['5 V’a', 'A0’a', 'Boşta kalır'], 'Segmentin pini HIGH olunca o segment yanar.', segPin()],
  () => ['8 yazmak için kaç segment yanar?', '7', ['5', '6', '8'], 'a’dan g’ye hepsi yanar.', segFig(null, { gizli: 1 })],
]);

export const ARR_TOPIC = {
  id: 'dizi-fonksiyon', title: 'Diziler ve Fonksiyonlar', short: 'Dizi, fonksiyon, return, yedi segment',
  html: tabs([['diz', 'Dizi'], ['fon', 'Fonksiyon'], ['seg', 'Rakam'], ['orn', 'Örnek'], ['soru', 'Alıştırma']], 'df'),
  mount: (el) => {
    $('#dfdiz', el).insertAdjacentHTML('beforebegin', '<p><b>Dizi</b>, yan yana duran numaralı kutulardır. Numara <b>0’dan</b> başlar.</p>');
    mountRun($('#dfdiz', el), { groups: [['k', [['oku', 'Oku, yaz'], ['top', 'Topla'], ['led', 'LED sırası']]]], src: ([k]) => S_ARR[k], view: arrView, info: (c, [k]) => { const v = c.vars(), i = v.i; return k === 'oku' ? [] : k === 'top' ? [['i', i ?? 'yok']] : [['i', i ?? 'yok'], ['pin[i]', i !== undefined && +i < 4 ? [2, 5, 3, 4][i] : '–']]; } });
    $('#dfdiz', el).insertAdjacentHTML('afterend', '<div class="warn"><b>Sınırı aşma</b>4 elemanlı dizinin son kutusu <b class="in">3</b> numaradır. 4 numarayı okursan anlamsız bir sayı gelir, program hata da vermez.</div><details class="st"><summary><span style="flex:1">Ek bilgi: İki boyutlu dizi</span><span class="chev">›</span></summary><p><code>int m[2][3] = {{1, 2, 3}, {4, 5, 6}};</code> satır ve sütunu olan bir tablodur. <code>m[1][2]</code>, 1 numaralı satırın 2 numaralı sütunudur: <b>6</b>.</p></details>');
    choose($('#dffon', el), [['k', [['yok', 'Değer almayan'], ['par', 'Değer alan'], ['ret', 'Sonuç veren']]]], ([k], c) => `${c(0)}<p>${FSAY[k]}</p><div data-run-${k}></div>`);
    const fnRun = () => { const b = $('#dffon > [data-run-yok], #dffon > [data-run-par], #dffon > [data-run-ret]', el); if (!b || b.childElementCount) return; const k = b.getAttributeNames().find((x) => x.startsWith('data-run-')).slice(9); mountRun(b, { src: () => S_FN[k], view: (c) => (k === 'ret' ? boxes(c.vars()) : ledFig([[13, 'k']], c)), info: (c) => (k === 'par' ? [['sure', c.vars().sure ?? 'yok']] : []) }); };
    fnRun(); $('#dffon', el).addEventListener('click', fnRun);
    $('#dfseg', el).insertAdjacentHTML('beforebegin', '<p><b>Yedi segment</b> göstergede 7 küçük LED vardır. Adları a’dan g’ye gider.</p>');
    choose($('#dfseg', el), [['n', SEG.map((_, i) => [String(i), String(i)])]], ([n], c) => `${c(0)}${fig(segFig(SEG[n]))}${codeN(call(n))}${rows([['Yanan', [...AZ].filter((_, i) => SEG[n][i] === '1').join(', '), 1]])}`);
    $('#dfseg', el).insertAdjacentHTML('afterend', `<p><b>goster</b> bizim yazdığımız fonksiyondur: 7 değeri sırayla 7 pine yazar.</p>${codeN('void goster(int a, int b, int c, int d, int e, int f, int g) {\n  digitalWrite(2, a);\n  digitalWrite(3, b);\n  // c, d, e, f de böyle\n  digitalWrite(8, g);\n}')}<h3>Bacakları</h3>${fig(segPin())}<p>Önden bakınca böyledir. Ortadaki iki bacak <b>ortak uçtur</b>.</p><div class="note"><b>İki çeşidi var</b><span><b>Ortak katot:</b> ortak uç GND’ye, HIGH yakar. <b>Ortak anot:</b> ortak uç 5 V’a, LOW yakar.</span></div>`);
    example($('#dforn', el), { k: 'top', v: [4, 9, 2, 7], l: 'x = sayi[1] + sayi[3];' }, mk, (r, o) => `<p>Sonunda <b>x</b> kaç olur?</p>${codeN(exSrc(r))}${o ? rows([...why(r), ['x', res(r), 1]]) : ''}`);
    mountMcq($('#dfsoru', el), dNext); mountTabs(el);
  },
};
