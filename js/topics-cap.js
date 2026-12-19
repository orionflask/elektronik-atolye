// Kondansatör: tanıma, kod okuma, seri ve paralel bağlama
import { $, $$, num, shuffle } from './util.js';
import { svg, label, mountTabs, mountMcq } from './topics-b6.js';
import { sym, leg, tx, dot, ECAP, CDISC } from './topics-sym.js';

/* ---------- Tanı ---------- */
const INSIDE = svg('0 0 320 170', `<rect x="140" y="34" width="40" height="104" rx="3" fill="#d98a3a" stroke="none"/>
  <path d="M20 86H128M192 86H300" stroke-width="3"/><path d="M134 34V138" stroke="#c0392b" stroke-width="12" stroke-linecap="butt"/><path d="M186 34V138" stroke="#3a8bd0" stroke-width="12" stroke-linecap="butt"/>
  ${[51, 75, 109, 133].map((y) => label(114, y, '+', 19).replace('currentColor', 'var(--bad)') + label(206, y, '−', 19).replace('currentColor', '#3a8bd0')).join('')}
  ${label(62, 30, 'iletken levha', 14)}${label(258, 30, 'iletken levha', 14)}${label(160, 160, 'yalıtkan', 14)}`, ' role="img" aria-label="Kondansatörün içi: iki iletken levha ve aralarında yalıtkan"');
const FILM = `${leg('M50 56V88')}${leg('M90 56V88')}<rect x="32" y="14" width="76" height="46" rx="7" fill="#b3372b" stroke="#6f1d15"/><path d="M40 20H100" stroke="#fff" stroke-opacity=".4" stroke-width="3"/>${tx(70, 45, '473J', 18)}`;
const TRIM = `${leg('M54 58V88')}${leg('M86 58V88')}<rect x="36" y="12" width="68" height="48" rx="6" fill="#e8e2d2" stroke="#a39d8d" stroke-width="1.500"/><circle cx="70" cy="36" r="19" fill="#c3cacf" stroke="#5e666b" stroke-width="1.500"/><path d="M57 36H83" stroke="#3a4145" stroke-width="5"/>`;
const KINDS = [
  [CDISC, 'kon', 'Seramik', 'Küçük değerli, kutupsuz. Değeri kodla yazar.', 'Genel amaçlı devreler'],
  [FILM, 'kon', 'Film (polyester)', 'Orta değerli, kutupsuz. Değeri az değişir, kararlıdır.', 'Hassas devreler'],
  [ECAP, 'elko', 'Elektrolitik', 'Büyük değerli, <b>kutuplu</b>. Değeri ve gerilimi gövdesinde yazar.', 'Güç kaynakları'],
  [TRIM, 'ayar', 'Ayarlı (trimer)', 'Değeri tornavidayla ayarlanır.', 'Radyo devreleri'],
];
const POLE = svg('-40 0 370 150', `<g stroke="none"><svg x="60" y="2" width="200" height="132" viewBox="0 0 140 92">${ECAP}</svg></g>
  <path d="M268 44H200" /><path d="M208 38L200 44L208 50"/>${label(272, 40, 'Şerit:', 14, 'start')}${label(272, 57, 'eksi', 14, 'start')}
  <path d="M64 112H138"/><path d="M130 106L138 112L130 118"/>${label(56, 108, 'Uzun bacak:', 14, 'end')}${label(56, 125, 'artı', 14, 'end')}`, ' role="img" aria-label="Elektrolitik kondansatör: şeritli taraf eksi, uzun bacak artı"');
const KINDS_HTML = KINDS.map(([p, s, n, d, w]) => `<div class="rk"><div class="rk-fig"><div class="rk-pic"><svg viewBox="0 0 140 92" fill="none" role="img" aria-label="${n}">${p}</svg></div><div class="rk-sym">${sym(s, `${n} sembolü`)}<small>sembolü</small></div></div>
  <b class="rk-n">${n}</b><p>${d}</p><small class="rk-w">${w}</small></div>`).join('');

/* ---------- Kod oku ---------- */
// 104 -> 100 nF. 1000 pF'tan küçükler pF, 1 000 000 pF ve üstü µF yazılır
const capText = (pf) => (pf < 1000 ? `${num(pf)} pF` : pf < 1e6 ? `${num(pf / 1000)} nF` : `${num(pf / 1e6)} µF`);
const pfOf = (c) => +c.slice(0, 2) * 10 ** +c[2];
const grp = (n) => String(n).replace(/\B(?=(\d{3})+$)/g, ' ');
const CODES = ['104', '103', '473', '222', '101'];
const codeFig = (c) => svg('0 0 320 130', `<circle cx="160" cy="64" r="60" fill="#d98a3a" stroke="#a5611d"/>
  <text x="160" y="82" font-size="50" font-weight="800" text-anchor="middle" stroke="none" fill="#3a2108" letter-spacing="3">${c.slice(0, 2)}<tspan fill="#fff">${c[2]}</tspan></text>`, ` role="img" aria-label="Üzerinde ${c} yazan kondansatör"`);
function mountCode(P) {
  const draw = (c) => {
    const z = +c[2], pf = pfOf(c);
    P.innerHTML = `<p>Küçük kondansatörlerde üç rakamlı kod yazar. Bir kod seç:</p>
      <div class="chips">${CODES.map((x) => `<button class="chip ${x === c ? 'on' : ''}" data-c="${x}">${x}</button>`).join('')}</div>
      <div class="figure cp-code">${codeFig(c)}</div>
      <ol class="kr-rows mt-rows cp-rows" aria-live="polite">
        <li class="ok"><span>İlk iki rakam</span><span>${c.slice(0, 2)}</span></li>
        <li class="ok"><span>Son rakam</span><span>${z} tane sıfır</span></li>
        <li class="ok"><span>Yan yana yaz</span><span>${grp(pf)} pF</span></li>
        <li class="now"><span>Sonuç</span><span><b>${capText(pf)}</b></span></li></ol>`;
    $$('[data-c]', P).forEach((b) => b.addEventListener('click', () => draw(b.dataset.c)));
  };
  draw('104');
}
const TABLE = [['101', '471', '102'], ['222', '103', '223'], ['473', '104', '474']];
const CODE_HTML = `<h3>Sık görülen kodlar</h3>
  <div class="cp-tab">${TABLE.flat().map((c) => `<div><b>${c}</b><span>${capText(pfOf(c))}</span></div>`).join('')}</div>
  <h3>Başka yazılışlar</h3>
  <div class="tbl-wrap"><table class="tbl"><tr><th>Yazan</th><th>Anlamı</th></tr>
    <tr><td><b>5n6</b></td><td>5,6 nF (n, virgülün yerinde)</td></tr><tr><td><b>47p</b></td><td>47 pF</td></tr><tr><td><b>0.1</b></td><td>0,1 µF (noktalıysa µF)</td></tr></table></div>
  <details class="fold"><summary>Kodun sonundaki harf</summary><p>Toleransı gösterir. <b>J</b> ±%5, <b>K</b> ±%10, <b>M</b> ±%20. Örnek: 473J, 47 nF ±%5.</p></details>
  <h3>Sıra sende</h3>`;
const any = (a) => a[Math.floor(Math.random() * a.length)];
let last = '';
function codeQ() {
  let code, right, wrong, exp;
  do {
    if (Math.random() < 0.75) {
      const b = any(['10', '22', '33', '47', '68']), z = any([1, 2, 3, 4]);
      code = b + z; const pf = pfOf(code);
      right = capText(pf); exp = `${b} ve ${z} sıfır: ${grp(pf)} pF${pf >= 1000 ? ` = ${right}` : ''}.`;
      wrong = [capText(pf * 10), capText(pf / 10), pf === +code ? capText(pf * 100) : `${code} pF`];
    } else {
      const [a, d] = any([[5, 6], [2, 2], [4, 7], [3, 3]]);
      if (Math.random() < 0.6) { code = `${a}n${d}`; right = `${a},${d} nF`; wrong = [`${a}${d} nF`, `${a},${d} pF`, `${a},${d} µF`]; exp = 'n harfi hem birimdir (nF) hem de virgülün yerini tutar.'; }
      else { code = `${a}${d}p`; right = `${a}${d} pF`; wrong = [`${a},${d} pF`, `${a}${d} nF`, `${a}${d} µF`]; exp = 'p harfi pikofarad (pF) demektir.'; }
    }
  } while (code === last);
  last = code;
  return { html: `<p class="q-text">Üzerinde <span class="hs-ad">${code}</span> yazıyor. Değeri kaç?</p>`, opts: shuffle([right, ...wrong]), right, exp };
}

/* ---------- Bağla ---------- */
const PLATE = 'stroke-width="3.500"';
const cH = (x, y, n, v) => `<path d="M${x - 7} ${y - 18}V${y + 18}M${x + 7} ${y - 18}V${y + 18}" ${PLATE}/>${label(x, y - 28, n, 15)}${label(x, y + 40, v, 15)}`;
const cV = (x, y, n, v) => `<path d="M${x - 18} ${y - 7}H${x + 18}M${x - 18} ${y + 7}H${x + 18}" ${PLATE}/>${label(x + 26, y - 3, n, 15, 'start')}${label(x + 26, y + 16, v, 15, 'start')}`;
const end = (x, y, t) => `<circle cx="${x}" cy="${y}" r="4.500" fill="var(--card-2)"/>${label(x, y - 12, t, 15)}`;
const figS = (a, b) => svg('0 0 320 130', `<path d="M24 64H103M117 64H203M217 64H296"/>${cH(110, 64, 'C1', `${a} µF`)}${cH(210, 64, 'C2', `${b} µF`)}${end(20, 64, 'A')}${end(300, 64, 'B')}`, ' role="img" aria-label="Seri bağlı iki kondansatör"');
const figP = (a, b) => svg('0 0 320 170', `<path d="M34 26H230V78M34 146H230V92M120 26V78M120 92V146"/>${cV(120, 85, 'C1', `${a} µF`)}${cV(230, 85, 'C2', `${b} µF`)}${dot(120, 26)}${dot(120, 146)}<circle cx="30" cy="26" r="4.500" fill="var(--card-2)"/><circle cx="30" cy="146" r="4.500" fill="var(--card-2)"/>${label(14, 31, 'A', 15)}${label(14, 151, 'B', 15)}`, ' role="img" aria-label="Paralel bağlı iki kondansatör"');
const frac = (a, b) => `<em class="fr"><i>${a}</i><i>${b}</i></em>`;
const PAIRS = [[10, 10], [100, 100], [15, 10], [47, 47], [220, 220], [150, 100], [22, 22]];
const F = {
  seri: { t: 'Seri', fig: figS, p: 'Uç uca bağlanır. Toplam kapasite <b>azalır</b>.', f: frac('C1 × C2', 'C1 + C2'), put: (a, b) => frac(`${a} × ${b}`, `${a} + ${b}`), calc: (a, b) => (a * b) / (a + b), cmp: (a, b) => `${Math.min(a, b)} µF'tan küçük`, tip: 'Gerilim iki kondansatöre paylaşılır. Bu yüzden daha <b class="in">yüksek gerilime</b> dayanır.' },
  par: { t: 'Paralel', fig: figP, p: 'Aynı uçlar birleştirilir. Toplam kapasite <b>artar</b>.', f: 'C1 + C2', put: (a, b) => `${a} + ${b}`, calc: (a, b) => a + b, cmp: (a, b) => `${Math.max(a, b)} µF'tan büyük`, tip: 'İkisi de kaynağın <b class="in">bütün gerilimini</b> görür. Güç kaynağında dalgalanmayı azaltmak için kullanılır.' },
};
function mountJoin(P) {
  let k = 'seri', i = 0;
  const draw = () => {
    const M = F[k], [a, b] = PAIRS[i];
    P.innerHTML = `<div class="note"><span>Dirençlerin <b class="in">tam tersidir:</b> seride azalır, paralelde artar.</span></div>
      <div class="chips">${Object.entries(F).map(([x, m]) => `<button class="chip ${x === k ? 'on' : ''}" data-k="${x}">${m.t}</button>`).join('')}</div>
      <p>${M.p}</p><div class="figure">${M.fig(a, b)}</div>
      <ol class="kr-rows mt-rows cp-rows" aria-live="polite">
        <li class="ok"><span>Formül</span><span>${M.f}</span></li>
        <li class="ok"><span>Yerine koy</span><span>${M.put(a, b)}</span></li>
        <li class="now"><span>Toplam</span><span><b>${num(M.calc(a, b))} µF</b></span></li>
        <li class="ok"><span>Kontrol et</span><span>${M.cmp(a, b)}</span></li></ol>
      <div class="tip"><span>${M.tip}</span></div><button class="btn ghost block" data-new>Yeni örnek</button>`;
    $$('[data-k]', P).forEach((x) => x.addEventListener('click', () => { k = x.dataset.k; draw(); }));
    $('[data-new]', P).addEventListener('click', () => { i = (i + 1) % PAIRS.length; draw(); $('[data-new]', P).focus({ preventScroll: true }); });
  };
  draw();
}

export const CAP_TOPIC = {
  id: 'kondansator', title: 'Kondansatör', short: 'Türleri, kod okuma, seri ve paralel bağlama',
  html: `
    <div class="seg bb-tabs" role="tablist" aria-label="Sayfa bölümleri">
      <button role="tab" data-t="tani">Tanı</button><button role="tab" data-t="kod">Kod oku</button><button role="tab" data-t="bagla">Bağla</button>
    </div>
    <section data-p="tani">
      <p><b>Kondansatör</b>, elektrik yükünü depolayan elemandır. Harfi <b>C</b>, birimi <b>farad (F)</b>.</p>
      <div class="figure">${INSIDE}</div>
      <h3>Türleri</h3>${KINDS_HTML}
      <h3>Elektrolitikte artı ve eksi</h3><div class="rk-pic cp-pole">${POLE}</div>
      <div class="warn"><b>Patlayabilir</b>Ters bağlarsan ya da üstünde yazan gerilimi aşarsan ısınır, şişer ve patlar.</div>
      <p><a class="btn ghost block" href="#/konu/lcr">Nasıl ölçülür? LCR Metre</a></p>
    </section>
    <section data-p="kod"><div id="cpA"></div>${CODE_HTML}<div id="cpQ"></div>
      <p><a class="btn ghost block" href="#/hesapla/kondansator" style="margin-top:14px">Kod hesaplayıcısını aç</a></p></section>
    <section data-p="bagla"><div id="cpB"></div>
      <details class="fold" style="margin-top:16px"><summary>Ek bilgi: dolma süresi (RC)</summary>
        <p>Direnç üzerinden dolan kondansatör <b>1τ</b> sürede yaklaşık %63, <b>5τ</b> sürede tam dolar.</p>
        <div class="formula">τ = R × C</div><p>Örnek: 10 kΩ ve 100 µF için τ = 1 saniye. Tam dolması yaklaşık 5 saniye sürer.</p></details></section>`,
  mount: (el) => { mountCode($('#cpA', el)); mountMcq($('#cpQ', el), codeQ); mountJoin($('#cpB', el)); mountTabs(el); },
};

// Test soruları da kullanır
export { codeFig, figS, figP, frac };
