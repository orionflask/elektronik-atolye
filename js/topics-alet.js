// Ölçü aletleri: hangi alet neyi ölçer, ibreli gösterge okuma, ölçme sınırı ve doğruluk, alıştırma
import { $, $$, num, shuffle } from './util.js';
import { mountTabs, mountMcq } from './topics-b6.js';
import { chips, rows, nb } from './topics-diode.js';
import { pic, t, line, INK } from './topics-solder.js';

const pick = (a) => a[Math.floor(Math.random() * a.length)];
const RED = '#c0392b';
const round = (x) => +x.toFixed(4);

/* ---------- İbreli gösterge (320 × 224) ---------- */
// s: { max, maj: yazılı aralık, n: aralıktaki bölme sayısı, u: birim, ac, cls: doğruluk sınıfı }
const CX = 160, CY = 186, R = 108, A0 = 60;
const P = (a, r) => { const k = ((a - 90) * Math.PI) / 180; return [CX + r * Math.cos(k), CY + r * Math.sin(k)]; };
const seg = (a, r1, r2) => `M${P(a, r1).map((x) => x.toFixed(1)).join(' ')}L${P(a, r2).map((x) => x.toFixed(1)).join(' ')}`;
const arc = (a, b, r) => `M${P(a, r).join(' ')}A${r} ${r} 0 0 1 ${P(b, r).join(' ')}`;
// mark: 'alan' | 'sinir' | 'dogru' işaretlenecek yer
function gauge(s, v, mark) {
  const st = s.maj / s.n, N = Math.round(s.max / st), ang = (x) => -A0 + (2 * A0 * x) / s.max;
  let min = '', maj = '', lab = '';
  for (let i = 0; i <= N; i++) {
    const x = i * st, a = ang(x);
    if (i % s.n) min += seg(a, R, R + 9); else { maj += seg(a, R, R + 15); const [px, py] = P(a, R + 30); lab += t(px.toFixed(1), (py + 5).toFixed(1), num(round(x)).replace('.', ''), 'middle', 14); }
  }
  const hi = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" stroke="${RED}" stroke-width="3"/>`, [ex, ey] = P(A0, R + 28);
  return pic(320, 224, `<rect x="6" y="6" width="308" height="212" rx="12" fill="#2c3033"/><rect x="16" y="16" width="288" height="192" rx="6" fill="#fdfdfb"/>
    ${mark === 'alan' ? line(arc(-A0, A0, R - 7), RED, 8) : ''}${line(arc(-A0, A0, R), INK, 2)}${line(min, INK, 1.5)}${line(maj, INK, 3)}${lab}
    ${t(242, 199, s.u, 'middle', 22)}${t(44, 198, num(s.cls), 'middle', 16)}${s.ac ? line('M262 190q7 -12 14 0t14 0', INK, 2.5) : line('M262 186H288', INK, 2.5) + line('M262 193H288', INK, 2.5).replace('/>', ' stroke-dasharray="5 5"/>')}
    ${mark === 'sinir' ? hi(ex, ey, 18) : mark === 'dogru' ? hi(44, 192, 15) : ''}
    ${line(`M${CX} ${CY}L${P(ang(v), R + 6).map((x) => x.toFixed(1)).join(' ')}`, RED, 3)}<circle cx="${CX}" cy="${CY}" r="10" fill="#2c3033"/>`, `İbreli ölçü aleti, skala 0 ile ${num(s.max)} ${s.u} arası`);
}
const SCALES = [
  { max: 30, maj: 5, n: 5, u: 'V', cls: 1.5 },
  { max: 300, maj: 50, n: 5, u: 'V', ac: 1, cls: 1.5 },
  { max: 15, maj: 5, n: 5, u: 'V', cls: 1 },
  { max: 500, maj: 100, n: 5, u: 'V', ac: 1, cls: 1.5 },
  { max: 6, maj: 1, n: 5, u: 'A', cls: 2.5 },
  { max: 10, maj: 2, n: 4, u: 'A', ac: 1, cls: 1.5 },
  { max: 60, maj: 10, n: 5, u: 'A', ac: 1, cls: 2.5 },
  { max: 1000, maj: 200, n: 4, u: 'W', ac: 1, cls: 1 },
];
const un = (x, u) => `${num(round(x))}\u00a0${u}`;
let last = -1;
// İbre hep bir çizginin üstünde, yazılı sayılarda değil
function reading() {
  let i; do { i = Math.floor(Math.random() * SCALES.length); } while (i === last);
  last = i;
  const s = SCALES[i], st = s.maj / s.n, big = Math.floor(Math.random() * Math.round(s.max / s.maj)), k = 1 + Math.floor(Math.random() * (s.n - 1));
  return { s, st, lo: big * s.maj, k, v: round(big * s.maj + k * st) };
}

/* ---------- Tanı ---------- */
const WHAT = [['Gerilim', 'V (U)', 'volt (V)', 'Voltmetre'], ['Akım', 'I', 'amper (A)', 'Ampermetre'], ['Direnç', 'R', 'ohm (Ω)', 'Ohmmetre'], ['Frekans', 'f', 'hertz (Hz)', 'Frekansmetre'], ['Güç', 'P', 'watt (W)', 'Wattmetre'], ['Enerji', 'W', 'kilowatt-saat (kWh)', 'Elektrik sayacı']];
const ring = (l, z = 24) => `<circle cx="75" cy="46" r="30" fill="#fff" stroke="${INK}" stroke-width="3"/>${line('M14 46H45M105 46H136', INK, 3)}${t(75, 46 + z * 0.36, l, 'middle', z)}`;
const mini = (b, n) => pic(150, 92, b, n);
const face4 = `<rect x="38" y="6" width="74" height="80" rx="6" fill="#2c3033"/>`;
const KINDS = [
  ['Analog', 'Değeri ibre gösterir, skaladan okunur.', `${face4}<rect x="44" y="12" width="62" height="54" rx="3" fill="#fdfdfb"/>${line('M52 42A28 28 0 0 1 98 42', INK, 2)}${line('M52 42l4 4M62 32l3 5M75 28v6M88 32l-3 5M98 42l-4 4', INK, 2)}${line('M75 62L90 36', RED, 2.5)}${t(66, 60, 'V', 'middle', 13)}`],
  ['Dijital', 'Değeri rakamla yazar, okuması kolaydır.', `${face4}<rect x="44" y="18" width="62" height="32" rx="3" fill="#1b1f21"/><text x="75" y="41" font-size="20" font-weight="800" fill="#ff6b5e" text-anchor="middle">230</text>${t(75, 72, 'V', 'middle', 17).replace(INK, '#fff')}`],
  ['Tek fonksiyonlu', 'Yalnız bir büyüklük ölçer. Örnek: ampermetre.', `${face4}<rect x="44" y="18" width="62" height="32" rx="3" fill="#1b1f21"/><text x="75" y="41" font-size="20" font-weight="800" fill="#ff6b5e" text-anchor="middle">2,50</text>${t(75, 72, 'A', 'middle', 17).replace(INK, '#fff')}`],
  ['Çok fonksiyonlu', 'Birden çok büyüklük ölçer. Örnek: multimetre.', `<rect x="46" y="4" width="58" height="84" rx="8" fill="#e9b930" stroke="#8a6a1c" stroke-width="2"/><rect x="53" y="11" width="44" height="22" rx="3" fill="#e3ecdc" stroke="#59646b" stroke-width="1.500"/>${t(75, 28, '12,0', 'middle', 15)}<circle cx="75" cy="56" r="15" fill="#2c3033"/>${line('M75 56L84 47', '#fff', 3)}${t(54, 46, 'V', 'middle', 11)}${t(97, 46, 'A', 'middle', 11)}${t(54, 76, 'Ω', 'middle', 11)}`],
];
const SYMS = [['Voltmetre', ring('V')], ['Ampermetre', ring('A')], ['Frekansmetre', ring('Hz', 21)], ['Wattmetre', ring('W')]];
const TANI = `<p>Her elektriksel büyüklüğün kendi <b>ölçü aleti</b> vardır.</p>
  <div class="tbl-wrap"><table class="tbl"><tr><th>Büyüklük</th><th>Birim</th><th>Alet</th></tr>${WHAT.map(([a, b, c, d]) => `<tr><td>${a} <b>${b}</b></td><td>${c}</td><td>${d}</td></tr>`).join('')}</table></div>
  <p class="small muted">Gerilimin harfi U ya da V’dir, ikisi de kullanılır. W iki yerde geçer: enerjinin <b>harfi</b>, gücün <b>birimi</b> (watt). Karıştırma.</p>
  <h3>Şemadaki sembolleri</h3>
  <div class="bj-two ld-tools">${SYMS.map(([n, b]) => `<figure>${mini(b, `${n} sembolü`)}<figcaption><b>${n}</b></figcaption></figure>`).join('')}</div>
  <h3>Çeşitleri</h3>
  <div class="bj-two ld-tools">${KINDS.map(([n, d, b]) => `<figure>${mini(b, n)}<figcaption><b>${n}</b>${d}</figcaption></figure>`).join('')}</div>
  <p><b>DC</b> işareti düz çizgi, <b>AC</b> işareti dalgadır. Göstergenin köşesinde bulunur. Alet, ölçeceğin akıma uygun olmalı.</p>`;

/* ---------- Oku ---------- */
function mountRead(box) {
  const go = (r, open, f) => {
    const { s, st, lo, k, v } = r;
    box.innerHTML = `<div class="figure ld-fig">${gauge(s, v)}</div>
      ${rows([['Bir çizgi', `${num(s.maj)} / ${s.n} = ${un(st, s.u)}`], ['İbrenin yeri', `${num(lo)} sayısından sonra ${k}. çizgi`], ...(open ? [['Okunan', un(v, s.u), 1]] : [])])}
      ${open ? `<p>${num(lo)} + ${k} × ${num(st)} = <b>${un(v, s.u)}</b></p><button class="btn block" data-new>Yeni örnek</button>` : '<button class="btn block" data-show>Cevabı göster</button>'}`;
    const b = $('[data-new], [data-show]', box);
    b.addEventListener('click', () => (open ? go(reading(), 0, 1) : go(r, 1, 1)));
    if (f) b.focus({ preventScroll: true });
  };
  go({ s: SCALES[0], st: 1, lo: 15, k: 3, v: 18 });
}
const OKU = `<p>İki sayının arasındaki <b>bölmeleri say</b>, bir çizginin kaç ettiğini bul. Sonra ibreyi oku.</p><div id="alR"></div>
  <div class="note"><b>Tam karşıdan bak</b>Yandan bakarsan ibre başka çizginin üstünde görünür, yanlış okursun.</div>`;

/* ---------- Terimler ---------- */
const TERM = {
  alan: ['Ölçme alanı', 'Aletin ölçebildiği <b>en küçük ve en büyük</b> değerin arası.', [['Bu alette', '0 – 30 V', 1]]],
  sinir: ['Ölçme sınırı', 'Aletin ölçebildiği <b>en büyük</b> değer. Skalanın son sayısıdır.', [['Bu alette', '30 V', 1]]],
  dogru: ['Doğruluk', 'Aletin <b>en çok ne kadar yanılabileceğini</b> gösterir. Skalanın köşesinde yazar.', [['Sınıfı', '1,5 yani %1,5'], ['Yanılma', '30 × 1,5 / 100'], ['Sonuç', '± 0,45 V', 1]]],
};
function mountTerm(box) {
  const go = (k, f) => {
    const [, d, r] = TERM[k];
    box.innerHTML = `${chips('k', Object.entries(TERM).map(([x, y]) => [x, y[0]]), k)}<p>${d}</p><div class="figure ld-fig">${gauge(SCALES[0], 18, k)}</div>${rows(r)}${k === 'dogru' ? '<p>İbre 18 V gösteriyorsa gerçek değer <b>17,55 ile 18,45 V</b> arasındadır. Sayı küçüldükçe alet daha doğrudur.</p>' : ''}`;
    $$('[data-k]', box).forEach((b) => b.addEventListener('click', () => go(b.dataset.k, 1)));
    if (f) $(`[data-k=${k}]`, box).focus({ preventScroll: true });
  };
  go('alan');
}
const SEC = `<div id="alT"></div><h3>Doğru aleti seç</h3>
  <ol class="al-ol"><li><b>Ne ölçeceksin?</b> Gerilim için voltmetre, akım için ampermetre.</li><li><b>AC mi, DC mi?</b> Pil ve akü DC, priz AC.</li><li><b>Sınırı yetiyor mu?</b> Ölçme sınırı, ölçeceğin değerden <b>büyük</b> olmalı.</li></ol>
  <div class="note"><b>Örnek</b>${nb('12 V')} aküyü ölçmek için ${nb('15 V')} sınırlı DC voltmetre uygundur. ${nb('300 V')} sınırlıda ibre çok az oynar, okumak zorlaşır. ${nb('10 V')} sınırlıda ibre sona vurur, alet bozulabilir.</div>`;

/* ---------- Alıştırma ---------- */
const FIX = [
  ...WHAT.map(([a, , , d]) => () => [`${a} hangi aletle ölçülür?`, d, shuffle(WHAT.filter((x) => x[3] !== d)).slice(0, 3).map((x) => x[3]), `${a} ölçen alet: ${d.toLocaleLowerCase('tr')}.`]),
  () => ['Multimetre nasıl bir alettir?', 'Çok fonksiyonlu', ['Tek fonksiyonlu', 'Yalnız analog'], 'Gerilim, akım ve direnç gibi birçok büyüklüğü ölçer.'],
  () => ['İbreli alete nereden bakılır?', 'Tam karşıdan', ['Soldan', 'Sağdan', 'Alttan'], 'Yandan bakınca ibre başka çizginin üstünde görünür.'],
  () => ['Hangi sınıftaki alet daha doğru ölçer?', '0,5', ['1,5', '2,5', '5'], 'Sayı küçüldükçe yanılma payı azalır.'],
];
function readQ() {
  const { s, st, lo, k, v } = reading();
  const pool = [lo + k, v + st, v - st, lo + s.maj - k * st, v + s.maj].map(round).filter((x, i, a) => x > 0 && x <= s.max && x !== v && a.indexOf(x) === i);
  return ['Alet kaç gösteriyor?', un(v, s.u), pool.slice(0, 3).map((x) => un(x, s.u)), `Bir çizgi ${un(st, s.u)}. ${num(lo)} + ${k} × ${num(st)} = ${un(v, s.u)}.`, gauge(s, v)];
}
const LIMS = [['12 V’luk akü', '15 V', ['10 V', '300 V', '600 V']], ['230 V’luk priz', '300 V', ['150 V', '200 V', '1000 V']], ['1,5 V’luk pil', '3 V', ['1 V', '100 V', '300 V']], ['4 A çeken ısıtıcı', '5 A', ['3 A', '60 A', '100 A']], ['0,4 A çeken lamba', '1 A', ['0,3 A', '30 A', '60 A']]];
const limQ = (i) => () => { const [a, r, w] = LIMS[i]; return [`${a} ölçülecek. Hangi ölçme sınırı en uygun?`, r, w, `${w[0]} küçük kalır. ${w[2]} çok büyük, ibre az oynar. Değerin hemen üstündeki sınır seçilir.`]; };
const CLS = [0, 1, 3, 5];
function clsQ() {
  const s = SCALES[pick(CLS)], e = (s.max * s.cls) / 100;
  return ['Bu alet en çok ne kadar yanılabilir?', `± ${un(e, s.u)}`, [s.cls, e * 10, e * 2, e / 2].map(round).filter((x, i, a) => x !== round(e) && a.indexOf(x) === i).slice(0, 3).map((x) => `± ${un(x, s.u)}`), `Sınır ${un(s.max, s.u)}, sınıf ${num(s.cls)}. ${num(s.max)} × ${num(s.cls)} / 100 = ${un(e, s.u)}.`, gauge(s, s.maj * 2, 'dogru')];
}
const markQ = (k) => () => ['Kırmızıyla işaretlenen nedir?', TERM[k][0], [...Object.keys(TERM).filter((x) => x !== k).map((x) => TERM[x][0]), 'Okunan değer'], { alan: 'En küçük değerden en büyük değere kadar olan aralık.', sinir: 'Skalanın son sayısı ölçme sınırıdır.', dogru: 'Köşedeki sayı doğruluk sınıfıdır.' }[k], gauge(SCALES[0], 18, k)];
function typeQ() { const s = pick(SCALES.filter((x) => x.u !== 'W')); return ['Bu alet hangisidir?', `${s.ac ? 'AC' : 'DC'} ${s.u === 'V' ? 'voltmetre' : 'ampermetre'}`, ['DC voltmetre', 'AC voltmetre', 'DC ampermetre', 'AC ampermetre'].filter((x) => x !== `${s.ac ? 'AC' : 'DC'} ${s.u === 'V' ? 'voltmetre' : 'ampermetre'}`), `${s.u} harfi ${s.u === 'V' ? 'voltmetreyi' : 'ampermetreyi'}, ${s.ac ? 'dalga işareti AC’yi' : 'düz çizgi DC’yi'} gösterir.`, gauge(s, s.maj * 2)]; }
let deck = [];
function nextQ() {
  if (!deck.length) deck = shuffle([...FIX, ...Array(8).fill(readQ), ...LIMS.map((_, i) => limQ(i)), clsQ, clsQ, typeQ, typeQ, ...Object.keys(TERM).map(markQ)]);
  const [q, right, wrong, exp, f] = deck.pop()();
  return { html: `<p class="q-text">${q}</p>${f ? `<div class="figure ld-fig">${f}</div>` : ''}`, opts: shuffle([right, ...wrong]), right, exp };
}

export const INSTR_TOPIC = {
  id: 'olcu-aletleri', title: 'Ölçü Aletleri', short: 'Hangi alet neyi ölçer, ibre okuma, ölçme sınırı',
  html: `
    <div class="seg bb-tabs dy-tabs" role="tablist" aria-label="Sayfa bölümleri">
      <button role="tab" data-t="tani">Tanı</button><button role="tab" data-t="oku">Oku</button><button role="tab" data-t="sec">Seç</button><button role="tab" data-t="soru">Alıştırma</button>
    </div>
    <section data-p="tani">${TANI}</section>
    <section data-p="oku">${OKU}</section>
    <section data-p="sec">${SEC}</section>
    <section data-p="soru"><div id="alQ"></div></section>`,
  mount: (el) => { mountRead($('#alR', el)); mountTerm($('#alT', el)); mountMcq($('#alQ', el), nextQ); mountTabs(el); },
};

// Test soruları da kullanır
export { gauge, SCALES, reading };
