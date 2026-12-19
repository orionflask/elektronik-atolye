// 11. sınıf 2.6 Operatörler, if – else, switch
import { $, shuffle } from './util.js';
import { mountTabs, mountMcq } from './topics-b6.js';
import { rows } from './topics-diode.js';
import { deckOf, tabs, choose, pick } from './topics-vam.js';
import { example } from './topics-guc.js';
import { codeN } from './topics-yukle.js';
import { mountRun, finish, ledFig, fig } from './topics-sim.js';
import { TL, AD } from './topics-cikis.js';

const RND = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const e = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const dy = (b) => (b ? 'Doğru (1)' : 'Yanlış (0)');

/* ===================== Operatör ===================== */
const CMP = { es: ['==', 'eşit mi?', (a, b) => a === b], ne: ['!=', 'farklı mı?', (a, b) => a !== b], bu: ['>', 'büyük mü?', (a, b) => a > b], ku: ['<', 'küçük mü?', (a, b) => a < b], be: ['>=', 'büyük ya da eşit mi?', (a, b) => a >= b], ke: ['<=', 'küçük ya da eşit mi?', (a, b) => a <= b] };
const ART = { to: ['+', 'Toplama', 22], ci: ['-', 'Çıkarma', 12], ca: ['*', 'Çarpma', 85], bo: ['/', 'Bölme. Tam sayılarda virgülden sonrası atılır.', 3], ka: ['%', 'Bölümden <b>kalan</b>. 17’nin içinde 3 tane 5 var, 2 kalır.', 2] };
const LOG = { ve: ['&&', 'Ve', 'İkisi de doğruysa doğrudur.'], ya: ['||', 'Veya', 'Biri bile doğruysa doğrudur.'], de: ['!', 'Değil', 'Doğruyu yanlış, yanlışı doğru yapar.'] };

/* ===================== if ===================== */
const PM = '  pinMode(13, OUTPUT);\n  pinMode(12, OUTPUT);\n  pinMode(11, OUTPUT);';
const ifSrc = (k, v, hi = 70, lo = 60) => `
int sicaklik = ${v};

void setup() {
${PM}
  if (sicaklik >= ${hi}) {
    digitalWrite(13, HIGH);
  }${k === 'uc' ? `
  else if (sicaklik >= ${lo}) {
    digitalWrite(12, HIGH);
  }` : ''}${k === 'tek' ? '' : `
  else {
    digitalWrite(11, HIGH);
  }`}
}

void loop() { }`;
const swSrc = (v) => `
int secim = ${v};

void setup() {
${PM}
  switch (secim) {
    case 1:
      digitalWrite(13, HIGH);
      break;
    case 2:
      digitalWrite(12, HIGH);
      break;
    default:
      digitalWrite(11, HIGH);
  }
}

void loop() { }`;
const view3 = (c) => ledFig(TL, c, { ad: AD });
const body = (s) => s.slice(s.indexOf('  if (')).replace(/\n}\n\nvoid loop\(\) { }$/, '').replace(/^ {2}/gm, '');
const lit = (src) => { const { c } = finish(src); return TL.map(([p], i) => (c.pins[p] ? AD[i] : '')).filter(Boolean).join(' ve ') || 'Hiçbiri'; };
const mk = () => { const lo = pick([20, 30, 40, 50, 60]), hi = lo + pick([10, 15, 20]); return { k: pick(['iki', 'uc', 'uc', 'uc', 'tek']), hi, lo, v: pick([hi, lo, hi + RND(1, 9), lo + RND(1, 8), lo - RND(1, 9)]) }; };

/* ---------- Alıştırma ---------- */
const exprs = (x) => { const l = []; while (l.length < 24) { const o = pick(Object.values(CMP)), n = x + pick([-5, -2, -1, 0, 0, 1, 2, 5]); l.push([`x ${o[0]} ${n}`, o[2](x, n)]); } return l; };
const uniq = (l) => [...new Map(l.map((a) => [a[0], a])).values()];
const kNext = deckOf(() => [
  ...[0, 1].map(() => () => { let d, y, x; do { x = RND(6, 40); const l = uniq(exprs(x)); d = l.filter((a) => a[1]); y = l.filter((a) => !a[1]); } while (!d.length || y.length < 3); return [`x = <b>${x}</b> iken hangisi <b>doğrudur</b>?`, `<code>${e(d[0][0])}</code>`, y.slice(0, 3).map((a) => `<code>${e(a[0])}</code>`), `${x} için yalnız bu karşılaştırma doğrudur.`]; }),
  ...[0, 1].map(() => () => { const r = mk(), s = ifSrc(r.k, r.v, r.hi, r.lo), w = lit(s); return [`sicaklik = <b>${r.v}</b>. Hangi LED yanar?${codeN(body(s))}`, w, ['Kırmızı', 'Sarı', 'Yeşil', 'Hiçbiri'].filter((a) => a !== w), '13 kırmızı, 12 sarı, 11 yeşildir. Koşullara yukarıdan aşağı bakılır, ilk doğru olan çalışır.']; }),
  () => { const b = pick([3, 4, 5, 6]), q = RND(2, 6), r = RND(1, b - 1), a = b * q + r, s = new Set([q, r, q + 1, b, a - b].filter((z) => z !== r)); return [`<code>${a} % ${b}</code> kaçtır?`, String(r), [...s].slice(0, 3).map(String), `${a}’in içinde ${q} tane ${b} var, ${r} kalır.`]; },
  () => { const [a, b, r] = pick([[7, 2, 3], [9, 4, 2], [11, 2, 5], [19, 5, 3]]), s = [String(r), String(a / b).replace('.', ','), String(r + 1), String(a % b === r ? r + 2 : a % b)]; return [`<code>int x = ${a} / ${b};</code> yazılırsa x kaç olur?`, s[0], [...new Set(s.slice(1))].concat('0').slice(0, 3), 'int tam sayıdır, virgülden sonrası atılır.']; },
  () => ['Eşit olup olmadığına bakan hangisidir?', '<code>==</code>', ['<code>=</code>', '<code>!=</code>', '<code>=&gt;</code>'], 'Tek eşittir değer yükler, çift eşittir karşılaştırır.'],
  () => ['Hem kapı kapalı <b>hem</b> düğme basılıysa çalışsın. Hangi işaret kullanılır?', '<code>&amp;&amp;</code>', ['<code>||</code>', '<code>!</code>', '<code>%</code>'], 'Ve (&amp;&amp;) için iki koşul da doğru olmalıdır.'],
  () => ['İki butondan <b>herhangi biri</b> yeterse hangi işaret kullanılır?', '<code>||</code>', ['<code>&amp;&amp;</code>', '<code>!=</code>', '<code>%</code>'], 'Veya (||) için birinin doğru olması yeter.'],
  () => ['switch içinde <code>break;</code> unutulursa ne olur?', 'Alttaki case de çalışır', ['Program derlenmez', 'Kart yeniden başlar', 'Hiçbiri çalışmaz'], 'break yazmazsan program aşağıya doğru sürer.'],
  () => ['Hiçbir koşul tutmazsa hangi bölüm çalışır?', '<code>else</code>', ['<code>if</code>', '<code>else if</code>', '<code>setup</code>'], 'else’in koşulu yoktur, geri kalan her durumda çalışır.'],
]);

export const IF_TOPIC = {
  id: 'kosullar', title: 'Koşullar ve Operatörler', short: 'if – else, switch, karşılaştırma, ve – veya',
  html: tabs([['op', 'Operatör'], ['if', 'if'], ['man', 'Mantık'], ['orn', 'Örnek'], ['soru', 'Alıştırma']], 'ks'),
  mount: (el) => {
    choose($('#ksop', el), [['k', Object.entries(CMP).map(([k, v]) => [k, e(v[0])])], ['s', [['7-5', '7 ve 5'], ['5-5', '5 ve 5'], ['5-7', '5 ve 7']]]], ([k, s], c) => { const [a, b] = s.split('-').map(Number), o = CMP[k], r = o[2](a, b); return `<p>Karşılaştırmanın sonucu <b>doğru</b> ya da <b>yanlıştır</b>.</p>${c(0)}${c(1)}${codeN(`${a} ${o[0]} ${b}`)}${rows([[`${a}, ${b}`, o[1]], ['Sonuç', dy(r), r]])}`; });
    $('#ksop', el).insertAdjacentHTML('afterend', '<div class="warn"><b>= ile == aynı değil</b><span><b>x = 5</b> kutuya 5 koyar. <b>x == 5</b> “x, 5’e eşit mi?” diye sorar. if içinde <b>==</b> kullanılır.</span></div><h3>Hesap işaretleri</h3><div id="ksart"></div>');
    choose($('#ksart', el), [['k', Object.entries(ART).map(([k, v]) => [k, v[0]])]], ([k], c) => `${c(0)}${codeN(`int x = 17 ${ART[k][0]} 5;`)}${rows([['x', ART[k][2], 1]])}<p>${ART[k][1]}</p>`);
    $('#ksart', el).insertAdjacentHTML('afterend', '<details class="st"><summary><span style="flex:1">Ek bilgi: Kısa yazım</span><span class="chev">›</span></summary><p><code>x += 3</code>, <code>x = x + 3</code> demektir. <code>-=</code>, <code>*=</code> ve <code>/=</code> de böyle çalışır.</p></details>');
    $('#ksif', el).insertAdjacentHTML('beforebegin', '<p><b>if</b>, “eğer” demektir. Koşul doğruysa içindeki satırlar çalışır.</p>');
    mountRun($('#ksif', el), { groups: [['k', [['tek', 'if'], ['iki', 'if – else'], ['uc', 'else if']]], ['s', [['25', '25 °C'], ['62', '62 °C'], ['75', '75 °C']]]], src: ([k, s]) => ifSrc(k, s), view: view3 });
    $('#ksif', el).insertAdjacentHTML('afterend', '<h3>switch – case</h3><p>Bir değişkenin <b>belli değerlerine</b> göre iş yaptırır. <b>break</b> yapıdan çıkarır, <b>default</b> hiçbiri tutmazsa çalışır.</p><div id="kssw"></div>');
    mountRun($('#kssw', el), { groups: [['s', [['1', 'secim = 1'], ['2', 'secim = 2'], ['5', 'secim = 5']]]], src: ([s]) => swSrc(s), view: view3 });
    choose($('#ksman', el), [['k', Object.entries(LOG).map(([k, v]) => [k, v[1]])], ['a', [['1', 'A doğru'], ['0', 'A yanlış']]], ['b', [['1', 'B doğru'], ['0', 'B yanlış']]]], ([k, a, b], c) => { const r = k === 've' ? +a && +b : k === 'ya' ? +a || +b : !+a; return `<p>İki koşulu birleştirmek için kullanılır.</p>${c(0)}${c(1)}${k === 'de' ? '' : c(2)}${codeN(k === 'de' ? '!A' : `A ${LOG[k][0]} B`)}${rows([['Sonuç', dy(r), r]])}<p>${LOG[k][2]}</p>`; });
    $('#ksman', el).insertAdjacentHTML('afterend', `<h3>Örnekle</h3>${codeN('if (sicaklik > 30 && nem > 60) {\n  // sıcak ve nemli: fanı çalıştır\n}\nif (buton1 == 0 || buton2 == 0) {\n  // birine basıldı: zili çal\n}')}<div class="note"><b>Aralık sorusu</b><span>“20 ile 30 arasında mı?” sorusu <code>x &gt; 20 &amp;&amp; x &lt; 30</code> diye yazılır. <code>20 &lt; x &lt; 30</code> yanlış çalışır.</span></div><details class="st"><summary><span style="flex:1">Ek bilgi: Tek &amp; ve tek |</span><span class="chev">›</span></summary><p>Tek yazılan <code>&amp;</code>, <code>|</code>, <code>^</code> ve <code>~</code> sayıların <b>bitleriyle</b> işlem yapar. Koşul yazarken çift olanları kullan.</p></details>`);
    example($('#ksorn', el), { k: 'uc', hi: 70, lo: 60, v: 60 }, mk, (r, o) => { const s = ifSrc(r.k, r.v, r.hi, r.lo), p = (a, b) => [`${r.v} >= ${a}`, r.v >= a ? 'Doğru' : 'Yanlış', b]; return `<p>sicaklik = <b>${r.v}</b>. Hangi LED yanar? 13 kırmızı, 12 sarı, 11 yeşil.</p>${codeN(body(s))}${o ? rows([p(r.hi), ...(r.k === 'uc' && r.v < r.hi ? [p(r.lo)] : []), ['Yanan', lit(s), 1]]) : ''}`; });
    mountMcq($('#kssoru', el), kNext); mountTabs(el);
  },
};
export { fig, ifSrc, body, shuffle };
