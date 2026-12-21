// Devrede Ölçme: multimetre şemada nereye girer, hesapla karşılaştırma, ölçümden arıza bulma
import { $, $$, num, shuffle } from './util.js';
import { svg, label, zigH, mountTabs, mountMcq } from './topics-b6.js';
import { box } from './topics-ohm.js';
import { tx } from './topics-sp.js';

const CV = 'var(--bad)', CI = '#3a8bd0', CR = 'var(--copper)', RED = '#d93025';
const any = (a) => a[Math.floor(Math.random() * a.length)];

/* ---------- Şema ---------- */
// o: kind 'seri'|'par', E, r [kΩ, kΩ], at 'V2'|'I'|'R2' (ölçüm yeri), open (devre ölçüm için açıldı),
//    fault 'op1'|'sh1'|'cut' (arıza işareti), meter (multimetre bağlı), read, off (enerji kesik), vals {E, v, i, t} (ölçülen değerler)
const dmm = (x, y, read) => `<g stroke="none">${box(x, y, 86, 62, 'Multimetre', 'x', '#e8edef').replace('id="x"', '').replace('></text>', `>${read || ''}</text>`)}</g>`;
const lead = (d, c) => `<path d="${d}" stroke="${c}" stroke-width="4"/>`;
const dot = (x, y, c = 'currentColor') => `<circle cx="${x}" cy="${y}" r="5" fill="${c}" stroke="none"/>`;
const T = (...a) => `<g stroke="none">${tx(...a)}</g>`;
function fig(o) {
  const par = o.kind === 'par', amp = o.at === 'I', B = 178, v = o.vals;
  const bat = `<g opacity="${o.off ? 0.3 : 1}"><path d="M24 108H56" stroke-width="3"/><path d="M32 118H48" stroke-width="3"/>${label(14, 106, '+', 15)}</g>`;
  const src = v ? T(64, 119, `${num(v.E)} V`, CV, 'start', 15) : o.off ? label(64, 119, 'enerji kesik', 13, 'start') : label(64, 119, `${o.E} V`, 15, 'start');
  const name = (i) => `R${i + 1}`, val = (i) => `${num(o.r[i])} kΩ`;
  let s, w;
  if (!par) {
    const gapI = amp && o.open, gapR = o.at === 'R2' && o.open;
    w = `M40 108V46H92M152 46H206M266 46${gapR ? 'H266M306 46' : 'H306'}V${B}${gapI ? 'H228M102 178' : ''}H40V118`;
    s = `<path d="${w}"/>${[92, 206].map((x, i) => `<path d="${zigH(x, 46)}"/>${label(x + 30, 24, `${name(i)} = ${val(i)}`, 14)}${v ? T(x + 30, 80, `${num(v.v[i])} V`, CV, 'middle', 17) : ''}`).join('')}${bat}${src}
      ${v ? T(174, 168, `I = ${num(v.i)} mA`, CI, 'middle', 16) : ''}`;
    if (gapR) s += dot(266, 46) + dot(306, 46);
    if (gapI) s += dot(228, B) + dot(102, B);
    if (o.meter) s += amp ? lead(`M228 ${B}H204`, RED) + lead(`M102 ${B}H126`, 'currentColor') + dmm(165, B, o.read)
      : lead('M184 46V112H198', RED) + lead(gapR ? 'M266 46H287V112H274' : 'M287 46V112H274', 'currentColor') + dot(184, 46, RED) + dot(gapR ? 266 : 287, 46) + dmm(236, 112, o.read);
  } else {
    const X = [186, 262], gap = amp && o.open;
    w = `M40 108V46${gap ? 'H52M148 46' : ''}H${X[1]}V82M${X[1]} 142V${B}H40V118M${X[0]} 46V82M${X[0]} 142V${B}`;
    s = `<path d="${w}"/>${X.map((x, i) => `<g transform="rotate(90 ${x} 112)"><path d="${zigH(x - 30, 112)}"/></g>${label(x - 14, 106, name(i), 14, 'end')}${label(x - 14, 123, val(i), 13, 'end')}${v ? T(x + 12, 160, `${num(v.v[i])} mA`, CI, 'start', 15) : ''}`).join('')}
      ${dot(X[0], 46)}${dot(X[0], B)}${bat}${src}${v ? T(100, 34, `${num(v.i)} mA`, CI, 'middle', 15) : ''}`;
    if (gap) s += dot(52, 46) + dot(148, 46);
    if (o.meter) s += amp ? lead('M52 46H64', RED) + lead('M148 46H136', 'currentColor') + dmm(100, 46, o.read)
      : lead(`M${X[1]} 62H318V82`, RED) + lead(`M${X[1]} 162H318V142`, 'currentColor') + dot(X[1], 62, RED) + dot(X[1], 162) + dmm(318, 112, o.read);
  }
  const cross = (x, y) => `<circle cx="${x}" cy="${y}" r="13" fill="var(--card)" stroke="none"/><path d="M${x - 8} ${y - 8}l16 16M${x + 8} ${y - 8}l-16 16" stroke="${RED}" stroke-width="4"/>`;
  if (o.fault === 'op1') s += par ? cross(262, 112) : cross(236, 46);
  if (o.fault === 'cut') s += cross(66, 46);
  if (o.fault === 'sh1') s += `<path d="M198 46V62H274V46" stroke="${RED}" stroke-width="4"/>`;
  const W = !par ? 324 : amp ? 290 : v ? 336 : 364;
  return svg(`0 8 ${W} ${par ? 182 : v ? 182 : 208}`, s, ` role="img" aria-label="${par ? 'Paralel' : 'Seri'} devre: R1 ${val(0)}, R2 ${val(1)}${v ? `; ölçülen kaynak ${num(v.E)} volt, ${par ? `R1 akımı ${num(v.v[0])}, R2 akımı ${num(v.v[1])}, ana kol ${num(v.i)} miliamper` : `R1 ${num(v.v[0])} volt, R2 ${num(v.v[1])} volt, akım ${num(v.i)} miliamper`}` : `, kaynak ${o.E} volt${o.meter ? `, multimetre bağlı${o.read ? `, ${o.read} gösteriyor` : ''}` : ''}`}"`);
}
const tipBox = (t) => { const bad = t[0] === '!'; return `<div class="${bad ? 'warn' : 'tip'} mt-tip">${bad ? t.slice(1) : t}</div>`; };
const rowsHtml = (names, vals, k) => `<ol class="kr-rows mt-rows lc-rows" aria-live="polite">${names.map((t, i) => `<li class="${i < k ? (i === k - 1 ? 'now' : 'ok') : ''}"><span>${t}</span><span>${i < k ? vals[i] : ''}</span></li>`).join('')}</ol>`;

/* ---------- Bağla ---------- */
const JOBS = [
  {
    n: 'Gerilim', at: 'V2', read: '6 V', cut: 9, plug: 3,
    rows: ['Enerji <b>açık</b>', 'DCV, <b>20 V</b>', 'R2’nin iki ucuna, <b>paralel</b>', '6 V'],
    tips: ['Gerilim, devre <b>çalışırken</b> ölçülür.', 'Kırmızı <b>VΩmA</b>, siyah <b>COM</b> soketinde.', 'Devreyi <b>bozmadan</b> ölçersin. Kırmızı prob artıya yakın uca.', 'R2’nin uçlarındaki gerilim <b>6 V</b>.'],
  },
  {
    n: 'Akım', at: 'I', read: '3 mA', cut: 1, plug: 3,
    rows: ['Enerjiyi kes, <b>bir kabloyu çıkar</b>', 'mA, <b>20 mA</b>', 'Kablonun yerine, <b>seri</b>', '3 mA'],
    tips: ['Kablo çıkınca akım <b>geçemez</b>.', 'Kırmızı <b>VΩmA</b>, siyah <b>COM</b> soketinde.', '!Probları kaynağın iki ucuna <b>asla</b> değdirme. Kısa devre olur, sigorta atar.', 'Enerjiyi ver. Akım cihazın <b>içinden</b> geçer.'],
    off: (k) => k < 4,
  },
  {
    n: 'Direnç', at: 'R2', read: '2 kΩ', cut: 1, plug: 3,
    rows: ['Enerjiyi kes, <b>bir ucu</b> ayır', 'Ω, <b>20 kΩ</b>', 'R2’nin iki ucuna', '2 kΩ'],
    tips: ['!Enerji açıkken direnç <b>ölçülmez</b>, cihaz bozulabilir.', 'Kırmızı <b>VΩmA</b>, siyah <b>COM</b> soketinde.', 'Bir uç ayrı olduğu için <b>öbür elemanlar</b> sonucu değiştirmez.', 'Üzerinde yazan değerle <b>karşılaştır</b>.'],
    off: () => true,
  },
];
function mountPlace(P) {
  let j = 0, k = 1;
  const N = ['Hazırla', 'Seç', 'Bağla', 'Oku'];
  const draw = (focus) => {
    const J = JOBS[j], end = k === 4, nj = (j + 1) % JOBS.length;
    P.innerHTML = `<p>Multimetre devrenin neresine girer? Seç ve adımları izle.</p>
      <div class="chips">${JOBS.map((x, i) => `<button class="chip ${i === j ? 'on' : ''}" data-j="${i}">${x.n}</button>`).join('')}</div>
      <div class="figure mt-fig">${fig({ kind: 'seri', E: 9, r: [1, 2], at: J.at, open: k >= J.cut, meter: k >= J.plug, read: end ? J.read : '', off: J.off?.(k) })}</div>
      ${rowsHtml(N, J.rows, k)}${tipBox(J.tips[k - 1] + (end ? '<br>İşin bitince <b>OFF</b> konumuna getir.' : ''))}
      <button class="btn block" data-a="go">${end ? `Sıradaki: ${JOBS[nj].n}` : 'Sonraki adım'}</button>`;
    const go = $('[data-a=go]', P);
    go.addEventListener('click', () => { if (end) { j = nj; k = 1; } else k++; draw(true); });
    $$('[data-j]', P).forEach((b) => b.addEventListener('click', () => { j = +b.dataset.j; k = 1; draw(); }));
    if (focus) go.focus({ preventScroll: true });
  };
  draw();
}

/* ---------- Karşılaştır ---------- */
const TOL = 'Küçük fark normaldir: direncin <b>toleransı</b> vardır.';
const CMP = [
  { kind: 'seri', E: 9, r: [1, 2], at: 'V2', ask: 'R2 üzerindeki gerilim', calc: '6 V', how: 'I = 9 V ÷ 3 kΩ = 3 mA<br>V2 = 3 mA × 2 kΩ = <b>6 V</b>', read: '5,94 V', diff: '0,06 V, yani <b>%1</b>', ok: true, why: TOL },
  { kind: 'seri', E: 12, r: [1, 3], at: 'I', ask: 'Devre akımı', calc: '3 mA', how: 'Toplam direnç: 1 + 3 = 4 kΩ<br>I = 12 V ÷ 4 kΩ = <b>3 mA</b>', read: '3,05 mA', diff: '0,05 mA, yani <b>%1,7</b>', ok: true, why: TOL },
  { kind: 'par', E: 12, r: [2, 4], at: 'V2', ask: 'R2 üzerindeki gerilim', calc: '12 V', how: 'Paralel kolların gerilimi aynıdır.<br>V2 = kaynak = <b>12 V</b>', read: '11,9 V', diff: '0,1 V, yani <b>%0,8</b>', ok: true, why: 'Küçük fark normaldir: kaynak da tam <b>12 V</b> vermeyebilir.' },
  { kind: 'par', E: 6, r: [1, 2], at: 'I', ask: 'Ana kol akımı', calc: '9 mA', how: 'I1 = 6 ÷ 1 = 6 mA, I2 = 6 ÷ 2 = 3 mA<br>Toplam: 6 + 3 = <b>9 mA</b>', read: '8,92 mA', diff: '0,08 mA, yani <b>%0,9</b>', ok: true, why: TOL },
  { kind: 'seri', E: 9, r: [1, 2], at: 'V2', ask: 'R2 üzerindeki gerilim', calc: '6 V', how: 'I = 9 V ÷ 3 kΩ = 3 mA<br>V2 = 3 mA × 2 kΩ = <b>6 V</b>', read: '3,02 V', diff: '2,98 V, yani <b>%50</b>', ok: false, why: '3 V, 1 kΩ’a düşmesi gereken gerilimdir. <b>R1 ile R2’nin yeri karışmış.</b>' },
  { kind: 'par', E: 6, r: [1, 2], at: 'I', ask: 'Ana kol akımı', calc: '9 mA', how: 'I1 = 6 ÷ 1 = 6 mA, I2 = 6 ÷ 2 = 3 mA<br>Toplam: 6 + 3 = <b>9 mA</b>', read: '5,96 mA', diff: '3,04 mA, yani <b>%34</b>', ok: false, why: 'Eksik olan 3 mA, R2’nin akımıdır. <b>R2 kolu kopuk.</b>' },
];
function mountCompare(P) {
  let n = 0, k = 1;
  const N = ['Hesapla', 'Ölç', 'Fark', 'Sonuç'];
  const draw = (focus) => {
    const q = CMP[n], end = k === 4;
    const rows = [q.calc, q.read, q.diff, q.ok ? 'Devre <b style="color:var(--accent)">doğru</b>' : 'Devrede <b style="color:var(--bad)">hata var</b>'];
    const tips = [q.how, q.at === 'I' ? 'Akım ölçerken multimetre <b>seri</b> girer.' : 'Gerilim ölçerken multimetre <b>paralel</b> girer.', 'Altın bantlı dirençlerde <b>%5’e kadar</b> fark normaldir.' + (q.ok ? '' : ' Bu fark <b>çok büyük</b>.'), (q.ok ? '' : '!') + q.why];
    P.innerHTML = `<p>Önce hesapla, sonra ölç. İkisi yakınsa devre doğru çalışıyor.</p>
      <div class="q-meta"><span><b>${q.ask}</b></span><span>Örnek ${n + 1} / ${CMP.length}</span></div>
      <div class="figure mt-fig">${fig({ ...q, open: k > 1, meter: k > 1, read: k > 1 ? q.read : '' })}</div>
      ${rowsHtml(N, rows, k)}${tipBox(tips[k - 1])}
      <button class="btn block" data-a="go">${end ? 'Yeni örnek' : 'Sonraki adım'}</button>`;
    const go = $('[data-a=go]', P);
    go.addEventListener('click', () => { if (end) { n = (n + 1) % CMP.length; k = 1; } else k++; draw(true); });
    if (focus) go.focus({ preventScroll: true });
  };
  draw();
}

/* ---------- Arıza: aynı devrede arıza değişince ölçülenler ---------- */
const S9 = [['R1', '3 V'], ['R2', '6 V'], ['Akım', '3 mA']], P6 = [['R1 akımı', '6 mA'], ['R2 akımı', '3 mA'], ['Ana kol', '9 mA']];
const FLT = [
  { n: 'Sağlam', v: [[3, 6], 3], t: '<b>Arıza yok.</b> İki direncin gerilimi toplanınca kaynağı verir: 3 + 6 = 9 V.' },
  { n: 'R2 kopuk', f: 'op1', v: [[0, 9], 0], t: '<b>Akım geçmez.</b> Kaynağın bütün gerilimi <b>kopuk</b> elemanın uçlarında görünür.' },
  { n: 'R2 kısa devre', f: 'sh1', v: [[9, 0], 9], t: '<b>Akım artar.</b> R2’ye uğramadan geçer, uçlarında <b>0 V</b> kalır.' },
  { n: 'Kablo kopuk', f: 'cut', v: [[0, 0], 0], t: '<b>Kaynak sağlam</b> ama dirençlere gerilim ulaşmıyor. İkisinde de 0 V var.' },
  { n: 'Paralelde R2 kopuk', f: 'op1', par: true, v: [[6, 0], 6], t: '<b>Yalnız o kol durur.</b> R2 kolunda akım yok, R1 kolu çalışmaya devam eder.' },
];
function mountFault(P) {
  let j = 0;
  const draw = () => {
    const F = FLT[j], E = F.par ? 6 : 9, [v, i] = F.v, u = F.par ? 'mA' : 'V';
    const got = [`${v[0]} ${u}`, `${v[1]} ${u}`, `${i} mA`];
    P.innerHTML = `<p>Bir arıza seç. Ölçülen değerler nasıl değişiyor?</p>
      <div class="chips">${FLT.map((x, n) => `<button class="chip ${n === j ? 'on' : ''}" data-j="${n}">${x.n}</button>`).join('')}</div>
      <div class="figure mt-fig">${fig({ kind: F.par ? 'par' : 'seri', E, r: [1, 2], fault: F.f, vals: { E, v, i } })}</div>
      <table class="tbl"><tr><th></th><th>Olması gereken</th><th>Ölçülen</th></tr>${(F.par ? P6 : S9).map(([a, b], n) => `<tr><td>${a}</td><td>${b}</td><td>${got[n] === b ? b : `<b style="color:var(--bad)">${got[n]}</b>`}</td></tr>`).join('')}</table>
      <div class="${j ? 'tip' : 'note'} ev-msg oh-m2" aria-live="polite">${F.t}</div>`;
    $$('[data-j]', P).forEach((b) => b.addEventListener('click', () => { j = +b.dataset.j; draw(); $(`[data-j="${j}"]`, P).focus({ preventScroll: true }); }));
  };
  draw();
}

/* ---------- Alıştırma: arıza bul ---------- */
const OK = 'Arıza yok', OP = (i) => `R${i + 1} kopuk`, SH = (i) => `R${i + 1} kısa devre`, SRC = 'Kaynak gerilim vermiyor', CUT = 'Bağlantı kablosu kopuk';
const SER = [[9, 1, 2], [12, 1, 3], [12, 1, 2], [6, 2, 1], [10, 2, 3], [12, 4, 2]], PAR = [[6, 1, 2], [12, 2, 4], [9, 3, 1], [12, 3, 2]];
const SERI = {
  ok: ([E, a, b]) => [[E * a / (a + b), E * b / (a + b)], E / (a + b), OK, 'Gerilimler toplanınca kaynağı veriyor. Büyük dirence büyük gerilim düşmüş.'],
  op0: ([E]) => [[E, 0], 0, OP(0), 'Akım yok. Kaynağın bütün gerilimi <b>kopuk</b> elemanın uçlarında görünür.'],
  op1: ([E]) => [[0, E], 0, OP(1), 'Akım yok. Kaynağın bütün gerilimi <b>kopuk</b> elemanın uçlarında görünür.'],
  sh0: ([E, , b]) => [[0, E], E / b, SH(0), 'Akım <b>var</b> ama R1’in uçlarında 0 V. Akım R1’e uğramadan geçiyor.'],
  sh1: ([E, a]) => [[E, 0], E / a, SH(1), 'Akım <b>var</b> ama R2’nin uçlarında 0 V. Akım R2’ye uğramadan geçiyor.'],
  src: () => [[0, 0], 0, SRC, 'Kaynağın kendi uçlarında da 0 V var. Önce kaynağa bak.'],
  cut: () => [[0, 0], 0, CUT, 'Kaynak sağlam ama dirençlere gerilim ulaşmıyor. Yol kabloda kesilmiş.'],
};
const PARA = {
  ok: ([E, a, b]) => [[E / a, E / b], OK, 'İki kolun akımı toplanınca ana kolu veriyor.'],
  op0: ([E, , b]) => [[0, E / b], OP(0), 'R1 kolunda akım yok, öbür kol çalışıyor.'],
  op1: ([E, a]) => [[E / a, 0], OP(1), 'R2 kolunda akım yok, öbür kol çalışıyor.'],
  src: () => [[0, 0], SRC, 'Kaynağın kendi uçlarında da 0 V var. Önce kaynağa bak.'],
  cut: () => [[0, 0], CUT, 'Kaynak sağlam ama iki kola da akım gitmiyor. Ana kolda kablo kopmuş.'],
};
let deck = [];
function nextFault() {
  if (!deck.length) deck = [...shuffle([...Object.keys(SERI).map((c) => ['seri', c]), ...Object.keys(PARA).map((c) => ['par', c])]), ['seri', 'op1']];
  const [kind, c] = deck.pop(), p = any(kind === 'seri' ? SER : PAR), E = c === 'src' ? 0 : p[0];
  let v, i, right, exp;
  if (kind === 'seri') [v, i, right, exp] = SERI[c](p);
  else { [v, right, exp] = PARA[c](p); i = v[0] + v[1]; }
  // Seride karıştırılan ikili: aynı gerilimi veren kopuk ve kısa devre
  const twin = kind === 'seri' ? { op0: SH(1), op1: SH(0), sh0: OP(1), sh1: OP(0) }[c] : undefined;
  const pool = (kind === 'seri' ? [OK, OP(0), OP(1), SH(0), SH(1), SRC, CUT] : [OK, OP(0), OP(1), SRC, CUT]).filter((x) => x !== right && x !== twin);
  const opts = shuffle([right, ...(twin ? [twin] : []), ...shuffle(pool).slice(0, twin ? 2 : 3)]);
  return {
    html: `<p class="q-text">${kind === 'seri' ? 'Seri' : 'Paralel'} devrenin kaynağı ${p[0]} V olmalı. Ölçülen değerler şemada. Arıza nerede?</p><div class="figure mt-fig">${fig({ kind, E: p[0], r: [p[1], p[2]], vals: { E, v, i } })}</div>`,
    opts, right, exp,
  };
}

export const MEASURE_TOPIC = {
  id: 'devre-olcme', title: 'Devrede Ölçme', short: 'Ölçerek devrenin doğru çalışıp çalışmadığını anlama',
  html: `
    <div class="seg bb-tabs" role="tablist" aria-label="Sayfa bölümleri">
      <button role="tab" data-t="bagla">Bağla</button><button role="tab" data-t="kars">Karşılaştır</button><button role="tab" data-t="ariza">Arıza</button><button role="tab" data-t="soru">Alıştırma</button>
    </div>
    <section data-p="bagla"><div id="msA"></div></section>
    <section data-p="kars"><div id="msB"></div></section>
    <section data-p="ariza"><div id="msF"></div></section>
    <section data-p="soru"><div id="msC"></div></section>`,
  mount: (el) => { mountPlace($('#msA', el)); mountCompare($('#msB', el)); mountFault($('#msF', el)); mountMcq($('#msC', el), nextFault); mountTabs(el); },
};

// Uygulama föyleri ve test soruları da bu çizimleri kullanır
export { fig, dmm, lead, dot, RED };
