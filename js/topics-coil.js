// Bobin: tanıma, çalışma, DC ve AC, seri ve paralel bağlama, alıştırma
import { $, $$, num, shuffle } from './util.js';
import { svg, label, mountTabs, mountMcq } from './topics-b6.js';
import { sym, leg, dot } from './topics-sym.js';
import { frac } from './topics-cap.js';
import { mountField, mountRise } from './topics-bobin.js';
import { mountDcAc } from './topics-dcac.js';
import { mountCoilTest, COILQ } from './topics-saglam.js';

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
  hava: ['Hava nüveli', 'bobin', 'İçi boş, endüktansı küçük. Radyo devrelerinde.'],
  ferrit: ['Ferrit nüveli', 'lferrit', 'Yüksek frekansta az ısınır. Adaptörlerde, filtrelerde.'],
  demir: ['Demir nüveli', 'ldemir', 'İnce sac levhalara sarılır. 50 Hz şebekede.'],
};
const pic = (k) => `<svg viewBox="0 0 140 92" fill="none" role="img" aria-label="Bobin resmi">${PIC[k]}</svg>`;
/* ---------- Bağla ---------- */
const HUMP = 'a8 8 0 0 1 16 0'.repeat(4);
const cH = (x, y, n, v) => `<path d="M${x - 32} ${y}${HUMP}"/>${label(x, y - 18, n, 15)}${label(x, y + 24, v, 15)}`;
const cV = (x, y, n, v) => `<path d="M${x} ${y - 32}${'a8 8 0 0 1 0 16'.repeat(4)}"/>${label(x + 18, y - 4, n, 15, 'start')}${label(x + 18, y + 15, v, 15, 'start')}`;
const end = (x, y) => `<circle cx="${x}" cy="${y}" r="4.500" fill="var(--card-2)"/>`;
// 2 ya da 3 bobin
const figS = (...l) => {
  const X = l.length === 2 ? [102, 218] : [70, 160, 250];
  return svg('0 0 320 110', `<path d="M24 60${X.map((x) => `H${x - 32}M${x + 32} 60`).join('')}H296"/>${X.map((x, i) => cH(x, 60, `L${i + 1}`, `${num(l[i])} mH`)).join('')}${end(20, 60)}${end(300, 60)}${label(l.length === 2 ? 20 : 14, 46, 'A', 15)}${label(l.length === 2 ? 300 : 306, 46, 'B', 15)}`, ` role="img" aria-label="Seri bağlı ${l.length === 2 ? 'iki' : 'üç'} bobin"`);
};
const figP = (...l) => {
  const X = l.length === 2 ? [110, 220] : [66, 160, 254];
  return svg(`0 0 ${l.length === 2 ? 320 : 336} 170`, `<path d="M34 26H${X.at(-1)}M34 146H${X.at(-1)}${X.map((x) => `M${x} 26V54M${x} 118V146`).join('')}"/>${X.map((x, i) => cV(x, 86, `L${i + 1}`, `${num(l[i])} mH`)).join('')}${X.slice(0, -1).map((x) => dot(x, 26) + dot(x, 146)).join('')}${end(30, 26)}${end(30, 146)}${label(14, 31, 'A', 15)}${label(14, 151, 'B', 15)}`, ` role="img" aria-label="Paralel bağlı ${l.length === 2 ? 'iki' : 'üç'} bobin"`);
};
// Üçlülerde 1/L tam çıkar
const PAIRS = [[10, 10], [30, 30, 30], [15, 10], [20, 30, 60], [100, 100], [12, 6, 4], [150, 100]];
const inv = (l) => l.reduce((t, x) => t + 1 / x, 0), sumL = (l) => l.reduce((t, x) => t + x, 0), plus = (a) => a.join(' + '), fix = (v) => num(+v.toFixed(4));
const F = {
  seri: {
    t: 'Seri', fig: figS, p: 'Uç uca bağlanır. Toplam endüktans <b>artar</b>.', calc: sumL, cmp: (l) => `${Math.max(...l)} mH’den büyük`,
    rows: (l) => [['Formül', plus(l.map((_, i) => `L${i + 1}`))], ['Yerine koy', plus(l)]],
    tip: 'Bobinleri birbirine <b class="in">çok yaklaştırma</b>. Manyetik alanları birbirini etkilerse sonuç değişir.',
  },
  par: {
    t: 'Paralel', fig: figP, p: 'Aynı uçlar birleştirilir. Toplam endüktans <b>azalır</b>.', calc: (l) => 1 / inv(l), cmp: (l) => `${Math.min(...l)} mH’den küçük`,
    rows: (l) => (l.length === 2 ? [['Formül', frac('L1 × L2', 'L1 + L2')], ['Yerine koy', frac(l.join(' × '), plus(l))]]
      : [['Formül', `${frac(1, 'L')} = ${plus([1, 2, 3].map((i) => frac(1, `L${i}`)))}`], ['Yerine koy', `${frac(1, 'L')} = ${plus(l.map((x) => frac(1, x)))}`], ['Topla', `${frac(1, 'L')} = ${num(+inv(l).toFixed(6))}`], ['Ters çevir', `L = 1 ÷ ${num(+inv(l).toFixed(6))}`]]),
    tip: 'Akım bobinlere <b class="in">paylaşılır</b>.',
  },
};
function mountJoin(P) {
  let k = 'seri', i = 0;
  const draw = () => {
    const M = F[k], l = PAIRS[i];
    P.innerHTML = `<div class="note"><span><b class="in">Dirençle aynıdır:</b> seride artar, paralelde azalır.</span></div>
      <div class="chips">${Object.entries(F).map(([x, m]) => `<button class="chip ${x === k ? 'on' : ''}" data-k="${x}">${m.t}</button>`).join('')}</div>
      <p>${M.p}</p><div class="figure">${M.fig(...l)}</div>
      <ol class="kr-rows mt-rows cp-rows cp-bag" aria-live="polite">
        ${M.rows(l).map(([a, b]) => `<li class="ok"><span>${a}</span><span>${b}</span></li>`).join('')}
        <li class="now"><span>Toplam</span><span><b>${fix(M.calc(l))} mH</b></span></li>
        <li class="ok"><span>Kontrol et</span><span>${M.cmp(l)}</span></li></ol>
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
  ['Üzerinde <b>10 mH</b> yazıyor. Bu hangi eleman?', 'Bobin', ['Kondansatör', 'Direnç', 'Diyot'], 'Henri (H), endüktansın birimidir.'],
  ['Üzerinde <b>10 µF</b> yazıyor. Bu hangi eleman?', 'Kondansatör', ['Bobin', 'Direnç', 'Diyot'], 'Farad (F) kapasitenin birimidir.'],
  ['Enerjiyi <b>manyetik alanda</b> depolayan eleman hangisi?', 'Bobin', ['Kondansatör', 'Direnç', 'Diyot'], 'Kondansatör ise elektrik yükü depolar.'],
  ['Seri bağlayınca toplam değeri <b>azalan</b> hangisi?', 'Kondansatör', ['Bobin', 'Direnç'], 'Bobin ve direnç seride artar.'],
  ['Paralel bağlayınca toplam değeri <b>artan</b> hangisi?', 'Kondansatör', ['Bobin', 'Direnç'], 'Bobin ve direnç paralelde azalır.'],
  ['Bobinin sarım sayısı artarsa endüktansı ne olur?', 'Artar', ['Azalır', 'Değişmez'], 'Çok sarım daha güçlü manyetik alan oluşturur.'],
  ['Hava nüveli bobinin içine ferrit çubuk sokulursa endüktansı ne olur?', 'Artar', ['Azalır', 'Değişmez'], 'Ferrit, manyetik alanı güçlendirir.'],
  ['Bobinden geçen akımın <b>yönü</b> değişirse ne olur?', 'N ve S kutupları yer değiştirir', ['Manyetik alan kaybolur', 'Endüktansı iki katına çıkar'], 'Manyetik alanın yönü akımın yönüne bağlıdır.'],
  ['Bobinli devreye akım verildi. Lamba nasıl yanar?', 'Yavaşça parlar', ['Hemen tam parlar', 'Hiç yanmaz'], 'Bobin akımın birden artmasına karşı koyar.'],
  ['Bobinin akımı <b>birden kesilirse</b> ne olur?', 'Yüksek ters gerilim oluşur', ['Akım aynı değerde sürer', 'Endüktansı sıfır olur'], 'Bu gerilim anahtarda kıvılcım çıkarır, transistörü bozabilir.'],
  ['Röle bobinine ters bağlanan <b>diyot</b> ne yapar?', 'Ters gerilimin zararını önler', ['Bobinin akımını artırır', 'Bobini ısıtır'], 'Bobinin akımı diyottan dolaşıp azalır.'],
  ['Bobin hangisini <b>kolay geçirir</b>?', 'DC ve düşük frekansı', ['Yüksek frekansı', 'Yalnız AC’yi'], 'Frekans arttıkça bobinin gösterdiği zorluk artar.'],
  ['Hoparlöre seri <b>bobin</b> bağladın. Frekans artarsa ses ne olur?', 'Kısılır', ['Yükselir', 'Değişmez'], 'Kondansatörde ise tersi olur.'],
  ['Bobinden uzun süre fazla akım geçerse ne olur?', 'Yalıtım yanar, sarımlar kısa devre olur', ['Endüktansı kalıcı olarak artar', 'Kondansatöre dönüşür', 'Hiçbir şey olmaz'], 'Isınan telin yalıtımı bozulur.'],
  ['Bu sembol hangi elemanın?', 'Bobin', ['Kondansatör', 'Direnç', 'Sigorta'], 'Yarım daireler sarılmış teli gösterir.', pair('bobin')],
  ['Bu sembol hangi elemanın?', 'Kondansatör', ['Bobin', 'Direnç', 'Sigorta'], 'İki çizgi, karşılıklı iki levhayı gösterir.', pair('kon')],
  ...COILQ,
];
const WHY = { hava: 'Yarım dairelerin üstünde çizgi yoktur; içi boştur.', ferrit: 'Üstteki kesikli çizgiler ferrit nüveyi gösterir.', demir: 'Üstteki düz çizgiler demir nüveyi gösterir.' };
let deck = [];
function nextQ() {
  if (!deck.length) {
    const names = Object.values(KIND).map((k) => k[0]);
    const kinds = Object.entries(KIND).flatMap(([k, [n, s, d]]) => [
      ['Bu hangi bobin?', n, names.filter((x) => x !== n), d, `<div class="rk-pic hs-q">${pic(k)}</div>`],
      ['Bu hangi bobinin sembolü?', n, names.filter((x) => x !== n), WHY[k], pair(s)]]);
    const sums = shuffle(PAIRS).slice(0, 5).map((l, i) => {
      const k = i % 2 ? 'par' : 'seri', M = F[k], t = (v) => `${fix(v)} mH`, right = t(M.calc(l)), S = sumL(l), Q = 1 / inv(l);
      const wrong = [...new Set([k === 'seri' ? Q : S, Math.max(...l), S * 2, Q / 2, S * 10].map(t))].filter((x) => x !== right).slice(0, 3);
      return ['A ile B arasındaki toplam endüktans kaç?', right, wrong, i % 2 ? 'Paralelde toplam endüktans en küçüğünden de <b>küçük</b> çıkar.' : `Seride toplanır: ${plus(l)} = ${right}.`, `<div class="figure">${M.fig(...l)}</div>`];
    });
    deck = shuffle([...FIXED, ...kinds, ...sums]);
  }
  const [q, right, wrong, exp, f = ''] = deck.pop();
  return { html: `<p class="q-text">${q}</p>${f}`, opts: shuffle([right, ...wrong]), right, exp };
}

export const COIL_TOPIC = {
  id: 'bobin', title: 'Bobin', short: 'Çeşitleri, manyetik alan, DC ve AC, seri ve paralel bağlama, sağlamlık kontrolü',
  html: `
    <div class="seg bb-tabs tab6" role="tablist" aria-label="Sayfa bölümleri">
      <button role="tab" data-t="tani">Tanı</button><button role="tab" data-t="calis">Çalışma</button><button role="tab" data-t="dcac" data-full="DC ve AC’ye tepkisi">DC-AC</button><button role="tab" data-t="bagla">Bağla</button><button role="tab" data-t="test" data-full="Sağlam mı?">Ölç</button><button role="tab" data-t="soru">Alıştırma</button>
    </div>
    <section data-p="tani">
      <p><b>Bobin</b>, iletken telin bir gövde üzerine sarılmasıyla oluşan devre elemanıdır. <b>L</b> harfi ile temsil edilir.</p>
      <p>Bobinin enerji depolama özelliğine <b>endüktans</b> denir. Endüktansın birimi <b>henridir (H)</b>.</p>
      <div id="coA"></div>
      <h3>Çeşitleri</h3><p>Bobinin içindeki malzemeye <b>nüve</b> denir. Bobinler nüvesine göre adlandırılır.</p>
      <ul class="sy-list cp-kind">${Object.entries(KIND).map(([k, [n, s, d]]) => `<li><span class="rk-pic">${pic(k)}</span>${sym(s, `${n} bobin sembolü`)}<span><b>${n}</b><small>${d}</small></span></li>`).join('')}</ul>
      <div class="warn"><b>Yanabilir</b>Fazla akım teli ısıtır. Telin yalıtımı erir, sarımlar kısa devre olur.</div>
    </section>
    <section data-p="calis"><div id="coW"></div></section>
    <section data-p="dcac"><div id="coD"></div></section>
    <section data-p="bagla"><div id="coB"></div></section>
    <section data-p="test"><div id="coT"></div></section>
    <section data-p="soru"><div id="coQ"></div></section>`,
  mount: (el) => { mountField($('#coA', el)); mountRise($('#coW', el)); mountDcAc($('#coD', el), 'bobin'); mountJoin($('#coB', el)); mountCoilTest($('#coT', el), PIC.demir); mountMcq($('#coQ', el), nextQ); mountTabs(el); },
};

// Test soruları da kullanır
export { pic as coilPic, figS as coilS, figP as coilP };
