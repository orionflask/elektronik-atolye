// Bobin: tanıma, seri ve paralel bağlama, alıştırma
import { $, $$, num, shuffle } from './util.js';
import { svg, label, mountTabs, mountMcq } from './topics-b6.js';
import { SYM, sym, leg, dot } from './topics-sym.js';
import { frac } from './topics-cap.js';

/* ---------- Çizimler ---------- */
const CU = '#c9803c', CU2 = '#8a5220';
const CORE = {
  hava: () => '',
  ferrit: (x, y, w, h) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="7" fill="#4a5055" stroke="#2b3034" stroke-width="1.500"/><path d="M${x + 6} ${y + 6}H${x + w - 6}" stroke="#fff" stroke-opacity=".22" stroke-width="3"/>`,
  demir: (x, y, w, h) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#9aa5ab" stroke="#4a5358" stroke-width="1.500"/>${[0.2, 0.4, 0.6, 0.8].map((k) => `<path d="M${x} ${y + h * k}H${x + w}" stroke="#5e686d" stroke-width="1.300"/>`).join('')}`,
};
// Silindir üstüne sarılmış tel. Arka yarım önce, nüve ortada, ön yarım en üstte çizilir
function wound(n, core, cx, cy, { len = 120, h = 40, w = 6, lead = 40, over = 18 } = {}) {
  const p = len / n, x0 = cx - len / 2, r = h / 2 + w / 2;
  const back = Array.from({ length: n - 1 }, (_, i) => `M${x0 + i * p + p / 2} ${cy - r}L${x0 + (i + 1) * p} ${cy + r}`).join('');
  const front = Array.from({ length: n }, (_, i) => `M${x0 + i * p} ${cy + r}C${x0 + i * p - p * 0.3} ${cy + r * 0.3} ${x0 + i * p + p * 0.2} ${cy - r * 0.6} ${x0 + i * p + p / 2} ${cy - r}`).join('');
  const l = `M${x0 - lead} ${cy + r}H${x0}M${x0 + len - p / 2} ${cy - r}H${cx + len / 2 + lead}`;
  return `<g fill="none" stroke-linecap="round"><path d="${back}" stroke="${CU2}" stroke-width="${w * 0.8}"/>${CORE[core](x0 - over, cy - h / 2, len + over * 2, h)}<path d="${l}" stroke="${CU}" stroke-width="${w}"/><path d="${front}" stroke="${CU2}" stroke-width="${w + 1.6}"/><path d="${front}" stroke="${CU}" stroke-width="${w}"/></g>`;
}
const PIC = {
  hava: wound(7, 'hava', 70, 46, { len: 70, h: 30, w: 5, lead: 22 }),
  ferrit: wound(9, 'ferrit', 70, 46, { len: 70, h: 24, w: 5, lead: 22, over: 12 }),
  demir: `${leg('M58 70V90')}${leg('M82 70V90')}<rect x="30" y="6" width="80" height="70" rx="2" fill="#8c979d" stroke="#3a4145" stroke-width="1.500"/>${[10, 14, 18, 64, 68, 72].map((y) => `<path d="M30 ${y}H110" stroke="#3a4145"/>`).join('')}
    <rect x="42" y="22" width="56" height="38" rx="3" fill="${CU}" stroke="${CU2}"/>${[27, 32, 37, 42, 47, 52, 57].map((y) => `<path d="M42 ${y}H98" stroke="${CU2}" stroke-width="1.400"/>`).join('')}<rect x="60" y="22" width="20" height="38" fill="#f3e3b0" fill-opacity=".9"/>`,
};
const KIND = {
  hava: ['Hava nüveli', 'bobin', 'İçi boştur. Endüktansı küçüktür.', 'Radyo ve anten devreleri'],
  ferrit: ['Ferrit nüveli', 'lferrit', 'İçinde koyu gri ferrit çubuk vardır. Yüksek frekansta az ısınır.', 'Filtreler, adaptörler'],
  demir: ['Demir nüveli', 'ldemir', 'İnce sac levhalara sarılır. Büyük ve ağırdır.', '50 Hz şebeke devreleri'],
};
const pic = (k) => `<svg viewBox="0 0 140 92" fill="none" role="img" aria-label="Bobin resmi">${PIC[k]}</svg>`;
const PARTS = svg('0 0 320 150', `<g stroke="none">${wound(8, 'ferrit', 160, 84, { len: 130, h: 44, w: 7, lead: 46, over: 24 })}</g>
  <path d="M160 34V52M155 46L160 53L165 46M80 46V58M75 52L80 59L85 52"/>${label(160, 26, 'sarım (spir)', 15)}${label(80, 38, 'nüve', 15)}${label(50, 138, 'tel ucu', 15)}`, ' role="img" aria-label="Bobinin yapısı: nüve üzerine sarılmış tel"');

/* ---------- Tanı: sarım ve nüve denemesi ---------- */
const LEVEL = { hava: [7, 24], ferrit: [42, 100], demir: [42, 100] };
const WORD = (v) => (v < 10 ? 'çok küçük' : v < 30 ? 'küçük' : v < 60 ? 'büyük' : 'çok büyük');
function mountTry(P) {
  let n = 0, core = 'hava';
  const draw = (f) => {
    const v = LEVEL[core][n];
    const b = (a, k, t, on) => `<button class="chip ${on ? 'on' : ''}" data-${a}="${k}" aria-pressed="${on}">${t}</button>`;
    P.innerHTML = `<div class="figure co-fig">${svg('0 0 320 110', `<g stroke="none">${wound([5, 10][n], core, 160, 55, { len: 130, h: 46, w: 7, lead: 50, over: 22 })}</g>`, ' role="img" aria-label="Seçtiğin bobin"')}</div>
      <div class="co-bar" aria-live="polite"><span>Endüktans: <b>${WORD(v)}</b></span><div><i style="width:${v}%"></i></div></div>
      <div class="co-pick"><span>Sarım</span><div class="chips">${b('n', 0, 'Az', n === 0)}${b('n', 1, 'Çok', n === 1)}</div>
      <span>Nüve</span><div class="chips">${['hava', 'ferrit', 'demir'].map((k) => b('core', k, k[0].toUpperCase() + k.slice(1), core === k)).join('')}</div></div>`;
    $$('[data-n]', P).forEach((x) => x.addEventListener('click', () => { n = +x.dataset.n; draw(`[data-n="${n}"]`); }));
    $$('[data-core]', P).forEach((x) => x.addEventListener('click', () => { core = x.dataset.core; draw(`[data-core="${core}"]`); }));
    if (f) $(f, P).focus({ preventScroll: true });
  };
  draw();
}

/* ---------- Bağla ---------- */
const HUMP = 'a8 8 0 0 1 16 0'.repeat(4);
const cH = (x, y, n, v) => `<path d="M${x - 32} ${y}${HUMP}"/>${label(x, y - 18, n, 15)}${label(x, y + 24, v, 15)}`;
const cV = (x, y, n, v) => `<path d="M${x} ${y - 32}${'a8 8 0 0 1 0 16'.repeat(4)}"/>${label(x + 18, y - 4, n, 15, 'start')}${label(x + 18, y + 15, v, 15, 'start')}`;
const end = (x, y) => `<circle cx="${x}" cy="${y}" r="4.500" fill="var(--card-2)"/>`;
const figS = (a, b) => svg('0 0 320 110', `<path d="M24 60H70M134 60H186M250 60H296"/>${cH(102, 60, 'L1', `${num(a)} mH`)}${cH(218, 60, 'L2', `${num(b)} mH`)}${end(20, 60)}${end(300, 60)}${label(20, 46, 'A', 15)}${label(300, 46, 'B', 15)}`, ' role="img" aria-label="Seri bağlı iki bobin"');
const figP = (a, b) => svg('0 0 320 170', `<path d="M34 26H220V54M34 146H220V118M110 26V54M110 118V146"/>${cV(110, 86, 'L1', `${num(a)} mH`)}${cV(220, 86, 'L2', `${num(b)} mH`)}${dot(110, 26)}${dot(110, 146)}${end(30, 26)}${end(30, 146)}${label(14, 31, 'A', 15)}${label(14, 151, 'B', 15)}`, ' role="img" aria-label="Paralel bağlı iki bobin"');
const PAIRS = [[10, 10], [15, 10], [100, 100], [4.7, 4.7], [22, 22], [150, 100], [47, 47]];
const sum = (a, b) => a + b, par = (a, b) => (a * b) / (a + b);
const F = {
  seri: { t: 'Seri', fig: figS, p: 'Uç uca bağlanır. Toplam endüktans <b>artar</b>.', f: 'L1 + L2', put: (a, b) => `${num(a)} + ${num(b)}`, calc: sum, cmp: (a, b) => `${num(Math.max(a, b))} mH'den büyük`, tip: 'Bobinleri birbirine <b>yapıştırma</b>. Manyetik alanları karışırsa sonuç değişir.' },
  par: { t: 'Paralel', fig: figP, p: 'Aynı uçlar birleştirilir. Toplam endüktans <b>azalır</b>.', f: frac('L1 × L2', 'L1 + L2'), put: (a, b) => frac(`${num(a)} × ${num(b)}`, `${num(a)} + ${num(b)}`), calc: par, cmp: (a, b) => `${num(Math.min(a, b))} mH'den küçük`, tip: 'Akım iki bobine <b>paylaşılır</b>. Eşit iki bobinde sonuç, birinin yarısıdır.' },
};
function mountJoin(P) {
  let k = 'seri', i = 0;
  const draw = () => {
    const M = F[k], [a, b] = PAIRS[i];
    P.innerHTML = `<div class="note"><span><b>Dirençle aynıdır:</b> seride artar, paralelde azalır.</span></div>
      <div class="chips">${Object.entries(F).map(([x, m]) => `<button class="chip ${x === k ? 'on' : ''}" data-k="${x}">${m.t}</button>`).join('')}</div>
      <p>${M.p}</p><div class="figure">${M.fig(a, b)}</div>
      <ol class="kr-rows mt-rows cp-rows" aria-live="polite">
        <li class="ok"><span>Formül</span><span>${M.f}</span></li>
        <li class="ok"><span>Yerine koy</span><span>${M.put(a, b)}</span></li>
        <li class="now"><span>Toplam</span><span><b>${num(M.calc(a, b))} mH</b></span></li>
        <li class="ok"><span>Kontrol et</span><span>${M.cmp(a, b)}</span></li></ol>
      <div class="tip"><span>${M.tip}</span></div><button class="btn ghost block" data-new>Yeni örnek</button>`;
    $$('[data-k]', P).forEach((x) => x.addEventListener('click', () => { k = x.dataset.k; draw(); }));
    $('[data-new]', P).addEventListener('click', () => { i = (i + 1) % PAIRS.length; draw(); $('[data-new]', P).focus({ preventScroll: true }); });
  };
  draw();
}

/* ---------- Alıştırma ---------- */
const pair = (s) => `<div class="hs-q hs-sym">${sym(s, 'Sorulan sembol')}</div>`;
const FIXED = [
  ['Şemada <b>L1</b> yazıyor. Bu hangi eleman?', 'Bobin', ['Kondansatör', 'Direnç', 'LED'], 'L bobinin, C kondansatörün harfidir.'],
  ['Üzerinde <b>10 mH</b> yazıyor. Bu hangi eleman?', 'Bobin', ['Kondansatör', 'Direnç', 'Diyot'], 'Henri (H) endüktansın birimidir.'],
  ['Üzerinde <b>10 µF</b> yazıyor. Bu hangi eleman?', 'Kondansatör', ['Bobin', 'Direnç', 'Diyot'], 'Farad (F) kapasitenin birimidir.'],
  ['Enerjiyi <b>manyetik alanda</b> depolayan eleman hangisi?', 'Bobin', ['Kondansatör', 'Direnç', 'Diyot'], 'Kondansatör ise elektrik yükü depolar.'],
  ['Seri bağlayınca toplam değeri <b>azalan</b> hangisi?', 'Kondansatör', ['Bobin', 'Direnç'], 'Bobin ve direnç seride artar.'],
  ['Paralel bağlayınca toplam değeri <b>artan</b> hangisi?', 'Kondansatör', ['Bobin', 'Direnç'], 'Bobin ve direnç paralelde azalır.'],
  ['Bobinin sarım sayısı artarsa endüktansı ne olur?', 'Artar', ['Azalır', 'Değişmez'], 'Çok sarım daha güçlü manyetik alan oluşturur.'],
  ['Hava nüveli bobinin içine ferrit çubuk sokulursa endüktansı ne olur?', 'Artar', ['Azalır', 'Değişmez'], 'Ferrit, manyetik alanı güçlendirir.'],
  ['Bobinden uzun süre fazla akım geçerse ne olur?', 'Yalıtım yanar, sarımlar kısa devre olur', ['Endüktansı kalıcı olarak artar', 'Kondansatöre dönüşür', 'Hiçbir şey olmaz'], 'Isınan telin yalıtımı bozulur.'],
  ['Bu sembol hangi elemanın?', 'Bobin', ['Kondansatör', 'Direnç', 'Sigorta'], 'Yarım daireler sarılmış teli gösterir.', pair('bobin')],
  ['Bu sembol hangi elemanın?', 'Kondansatör', ['Bobin', 'Direnç', 'Sigorta'], 'İki çizgi, karşılıklı iki levhayı gösterir.', pair('kon')],
];
const WHY = { hava: 'Yarım dairelerin üstünde çizgi yoktur; içi boştur.', ferrit: 'Üstteki kesikli çizgiler ferrit nüveyi gösterir.', demir: 'Üstteki düz çizgiler demir nüveyi gösterir.' };
let deck = [];
function nextQ() {
  if (!deck.length) {
    const names = Object.values(KIND).map((k) => k[0]);
    const kinds = Object.entries(KIND).flatMap(([k, [n, s, d]]) => [
      ['Bu hangi bobin?', n, names.filter((x) => x !== n), d, `<div class="rk-pic hs-q">${pic(k)}</div>`],
      ['Bu hangi bobinin sembolü?', n, names.filter((x) => x !== n), WHY[k], pair(s)]]);
    const sums = shuffle(PAIRS).slice(0, 5).map(([a, b], i) => {
      const M = F[i % 2 ? 'par' : 'seri'], t = (v) => `${num(v)} mH`, right = t(M.calc(a, b));
      const wrong = [...new Set([sum(a, b), par(a, b), a, b, sum(a, b) * 2].map(t))].filter((x) => x !== right).slice(0, 3);
      return ['A ile B arasındaki toplam endüktans kaç?', right, wrong, i % 2 ? `Paralel: (${num(a)} × ${num(b)}) / ${num(a + b)} = ${right}.` : `Seri: ${num(a)} + ${num(b)} = ${right}.`, `<div class="figure">${M.fig(a, b)}</div>`];
    });
    deck = shuffle([...FIXED, ...kinds, ...sums]);
  }
  const [q, right, wrong, exp, f = ''] = deck.pop();
  return { html: `<p class="q-text">${q}</p>${f}`, opts: shuffle([right, ...wrong]), right, exp };
}

export const COIL_TOPIC = {
  id: 'bobin', title: 'Bobin', short: 'Çeşitleri, endüktans, seri ve paralel bağlama',
  html: `
    <div class="seg bb-tabs" role="tablist" aria-label="Sayfa bölümleri">
      <button role="tab" data-t="tani">Tanı</button><button role="tab" data-t="bagla">Bağla</button><button role="tab" data-t="soru">Alıştırma</button>
    </div>
    <section data-p="tani">
      <p><b>Bobin</b>, sarılmış teldir. Akım geçince çevresinde <b>manyetik alan</b> oluşur. Harfi <b>L</b>, birimi <b>henri (H)</b>.</p>
      <div class="figure">${PARTS}</div>
      <h3>Çeşitleri</h3>${Object.entries(KIND).map(([k, [n, s, d, w]]) => `<div class="rk"><div class="rk-fig"><div class="rk-pic">${pic(k)}</div><div class="rk-sym">${sym(s, `${n} bobin sembolü`)}<small>sembolü</small></div></div>
        <b class="rk-n">${n}</b><p>${d}</p><small class="rk-w">${w}</small></div>`).join('')}
      <h3>Endüktansı ne değiştirir?</h3>
      <p>Bobinin değerine <b>endüktans</b> denir. Sarımı ve nüveyi değiştir, çubuğa bak.</p>
      <div id="coA"></div>
      <div class="warn"><b>Yanabilir</b>Fazla akım teli ısıtır. Telin yalıtımı erir, sarımlar kısa devre olur.</div>
      <details class="fold"><summary>Meraklısına: ters gerilim</summary><p>Bobinin akımı birden kesilirse uçlarında yüksek bir gerilim oluşur. Bu yüzden rölenin bobinine koruma diyodu bağlanır.</p></details>
      <p><a class="btn ghost block" href="#/konu/lcr">Nasıl ölçülür? LCR Metre</a></p>
    </section>
    <section data-p="bagla"><div id="coB"></div></section>
    <section data-p="soru"><div id="coQ"></div></section>`,
  mount: (el) => { mountTry($('#coA', el)); mountJoin($('#coB', el)); mountMcq($('#coQ', el), nextQ); mountTabs(el); },
};

// Test soruları da kullanır
export { pic as coilPic, figS as coilS, figP as coilP };
