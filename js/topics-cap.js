// Kondansatör: tanıma, dolma ve boşalma, kod okuma, seri ve paralel bağlama, alıştırma
import { $, $$, num, shuffle } from './util.js';
import { svg, label, zigH, mountTabs, mountMcq } from './topics-b6.js';
import { sym, leg, tx, dot, ECAP, CDISC } from './topics-sym.js';

/* ---------- Tanı ---------- */
const INSIDE = svg('0 0 320 170', `<rect x="140" y="34" width="40" height="104" rx="3" fill="#d98a3a" stroke="none"/>
  <path d="M20 86H128M192 86H300" stroke-width="3"/><path d="M134 34V138" stroke="#c0392b" stroke-width="12" stroke-linecap="butt"/><path d="M186 34V138" stroke="#3a8bd0" stroke-width="12" stroke-linecap="butt"/>
  ${[51, 75, 109, 133].map((y) => label(114, y, '+', 19).replace('currentColor', 'var(--bad)') + label(206, y, '−', 19).replace('currentColor', '#3a8bd0')).join('')}
  ${label(62, 30, 'iletken levha', 14)}${label(258, 30, 'iletken levha', 14)}${label(160, 160, 'yalıtkan', 14)}`, ' role="img" aria-label="Kondansatörün içi: iki iletken levha ve aralarında yalıtkan"');
const FILM = `${leg('M50 56V88')}${leg('M90 56V88')}<rect x="32" y="14" width="76" height="46" rx="7" fill="#b3372b" stroke="#6f1d15"/><path d="M40 20H100" stroke="#fff" stroke-opacity=".4" stroke-width="3"/>${tx(70, 45, '473J', 18)}`;
const TRIM = `${leg('M54 58V88')}${leg('M86 58V88')}<rect x="36" y="12" width="68" height="48" rx="6" fill="#e8e2d2" stroke="#a39d8d" stroke-width="1.500"/><circle cx="70" cy="36" r="19" fill="#c3cacf" stroke="#5e666b" stroke-width="1.500"/><path d="M57 36H83" stroke="#3a4145" stroke-width="5"/>`;
const KINDS = [
  [CDISC, 'kon', 'Seramik', 'Küçük değerli, kutupsuz. Genel amaçlı.'],
  [FILM, 'kon', 'Film', 'Kutupsuz, değeri kararlı. Hassas devrelerde.'],
  [ECAP, 'elko', 'Elektrolitik', 'Büyük değerli, <b>kutuplu</b>. Güç kaynaklarında.'],
  [TRIM, 'ayar', 'Ayarlı', 'Tornavidayla ayarlanır. Radyo devrelerinde.'],
];
const POLE = svg('-40 0 370 150', `<g stroke="none"><svg x="60" y="2" width="200" height="132" viewBox="0 0 140 92">${ECAP}</svg></g>
  <path d="M268 44H200" /><path d="M208 38L200 44L208 50"/>${label(272, 40, 'Şerit:', 14, 'start')}${label(272, 57, 'eksi', 14, 'start')}
  <path d="M64 112H138"/><path d="M130 106L138 112L130 118"/>${label(56, 108, 'Uzun bacak:', 14, 'end')}${label(56, 125, 'artı', 14, 'end')}`, ' role="img" aria-label="Elektrolitik kondansatör: şeritli taraf eksi, uzun bacak artı"');
const KINDS_HTML = `<ul class="sy-list cp-kind">${KINDS.map(([p, s, n, d]) => `<li><span class="rk-pic"><svg viewBox="0 0 140 92" fill="none" role="img" aria-label="${n}">${p}</svg></span>${sym(s, `${n} sembolü`)}<span><b>${n}</b><small>${d}</small></span></li>`).join('')}</ul>`;

/* ---------- Çalışma: doldur, boşalt ---------- */
const VB = 9, VLED = 1.8, GRN = 'var(--accent)';
// mode: 'dol' | 'bos' | 'dur'; v kondansatörün gerilimi, glow LED'in parlaklığı (0-1)
function workFig(mode, v, glow, uf) {
  const L = mode === 'dol' ? GRN : 'currentColor', R = mode === 'bos' ? GRN : 'currentColor', arm = mode === 'dol' ? 'M165 62L142 36' : mode === 'bos' ? 'M165 62L188 36' : 'M165 62V28';
  const C = mode === 'dur' ? 'currentColor' : GRN;
  return svg('0 0 330 178', `<g stroke="${L}"><path d="M36 84V34H56M116 34H138M36 98V160H165"/><path d="M22 84H50"/><path d="M29 98H43" stroke-width="4.500"/><path d="${zigH(56, 34)}"/></g>
    <g stroke="${R}"><path d="M192 34H212M272 34H292V84M292 112V160H165"/><path d="${zigH(212, 34)}"/></g>
    <g stroke="${C}"><path d="M165 62V96M165 110V160M147 96H183" /><path d="M147 110H183" /><path d="${arm}" stroke-width="3.500"/></g>
    <circle cx="292" cy="98" r="27" fill="#ff5a47" stroke="none" opacity="${(glow * 0.55).toFixed(2)}" class="cw-g"/><path d="M280 86H304L292 108Z" fill="#e23b2e" fill-opacity="${(0.15 + glow * 0.85).toFixed(2)}" class="cw-l"/><path d="M280 109H304" stroke-width="3"/>
    ${dot(138, 34)}${dot(192, 34)}${dot(165, 62)}${dot(165, 160)}${label(16, 78, '+', 15)}${label(56, 98, '9 V', 14, 'start')}${label(86, 18, '470 Ω', 14)}${label(242, 18, '1 kΩ', 14)}${label(140, 92, '+', 15)}${label(130, 118, `${uf} µF`, 14, 'end')}${label(258, 104, 'LED', 14, 'end')}
    <text class="cw-v" x="192" y="126" font-size="17" font-weight="800" fill="var(--bad)" stroke="none">${num(v.toFixed(1))} V</text>`, ' role="img" aria-label="Pil, anahtar, kondansatör ve LED’li devre"');
}
function mountWork(P) {
  let uf = 470, v = 0, mode = 'dur', t0 = 0, msg = 'Kondansatör <b>boş</b>. Önce doldur.';
  const glow = () => (mode === 'bos' ? Math.sqrt(Math.max(0, v - VLED) / (VB - VLED)) : 0);
  const draw = (focus) => {
    P.innerHTML = `<p>Anahtar solda kondansatör <b>dolar</b>, sağda LED üzerinden <b>boşalır</b>.</p>
      <div class="chips">${[470, 2200].map((x) => `<button class="chip ${x === uf ? 'on' : ''}" data-u="${x}">${x} µF</button>`).join('')}</div>
      <div class="figure mt-fig">${workFig(mode, v, glow(), uf)}</div>
      <div class="cw-b"><span>Doluluk</span><div class="progress"><i style="width:${(v / VB) * 100}%"></i></div></div>
      <div class="btn-row"><button class="btn ${v > 8 ? 'ghost' : ''}" data-a="dol">Doldur</button><button class="btn ${v > 8 ? '' : 'ghost'}" data-a="bos">Boşalt</button></div>
      <div class="tip ev-msg oh-m2" aria-live="polite">${msg}</div>`;
    $$('[data-u]', P).forEach((b) => b.addEventListener('click', () => { uf = +b.dataset.u; v = 0; mode = 'dur'; msg = 'Kondansatör <b>boş</b>. Önce doldur.'; draw(); }));
    $$('[data-a]', P).forEach((b) => b.addEventListener('click', () => go(b.dataset.a)));
    if (focus) $(`[data-a=${focus}]`, P).focus({ preventScroll: true });
  };
  const go = (m) => {
    if (m === 'bos' && v < 2.2) { mode = 'dur'; msg = 'Kondansatör <b>boş</b>, LED yanmaz. Önce doldur.'; draw(m); return; }
    mode = m; t0 = 0;
    msg = m === 'dol' ? 'Akım pilden geliyor. Gerilim önce <b>hızlı</b>, sonra yavaş yükselir.' : 'Pil ayrıldı. LED’i artık <b>kondansatör</b> yakıyor.';
    draw(m); requestAnimationFrame(tick);
  };
  const tick = (t) => {
    if (mode === 'dur' || !P.isConnected) return;
    const dt = t0 ? Math.min(0.1, (t - t0) / 1000) : 0, c = uf * 1e-6;
    t0 = t;
    if (mode === 'dol') v += (VB - v) * (1 - Math.exp(-dt / (470 * c)));
    else v = VLED + (v - VLED) * Math.exp(-dt / (1000 * c));
    if (mode === 'dol' && v > 8.9) { v = VB; mode = 'dur'; msg = '<b>Doldu.</b> Artık doğru akım geçmez. Şimdi boşalt.'; draw(); return; }
    if (mode === 'bos' && v < 1.9) { v = VLED; mode = 'dur'; msg = uf > 1000 ? '<b>LED söndü.</b> Büyük kondansatör LED’i daha <b>uzun</b> yaktı.' : '<b>LED söndü.</b> Şimdi 2200 µF ile dene.'; draw(); return; }
    const g = glow();
    $('.cw-v', P).textContent = `${num(v.toFixed(1))} V`;
    $('.progress i', P).style.width = `${(v / VB) * 100}%`;
    $('.cw-g', P).setAttribute('opacity', (g * 0.55).toFixed(2));
    $('.cw-l', P).setAttribute('fill-opacity', (0.15 + g * 0.85).toFixed(2));
    requestAnimationFrame(tick);
  };
  draw();
}
const WORK_HTML = `<div class="note"><span>Kondansatör dolunca <b class="in">doğru akımı</b> geçirmez, <b class="in">alternatif akımı</b> geçirir.</span></div>
  <details class="fold"><summary>Ek bilgi: dolma süresi</summary>
    <p>Direnç üzerinden dolan kondansatör <b>1τ</b> sürede yaklaşık %63, <b>5τ</b> sürede tam dolar.</p>
    <div class="formula">τ = R × C</div><p>Örnek: 10 kΩ ve 100 µF için τ = 1 saniye. Tam dolması yaklaşık 5 saniye sürer.</p></details>`;

/* ---------- Kod oku ---------- */
// 104 -> 100 nF. 1000 pF'tan küçükler pF, 1 000 000 pF ve üstü µF yazılır
const capText = (pf) => (pf < 1000 ? `${num(pf)} pF` : pf < 1e6 ? `${num(pf / 1000)} nF` : `${num(pf / 1e6)} µF`);
const pfOf = (c) => +c.slice(0, 2) * 10 ** +c[2];
const grp = (n) => String(n).replace(/\B(?=(\d{3})+$)/g, ' ');
const CODES = ['104', '222', '101', '473J', '5n6', '47p', '0.1'];
const TOLS = { J: 5, K: 10, M: 20 };
const codeFig = (c) => svg('0 0 320 130', `<circle cx="160" cy="64" r="60" fill="#d98a3a" stroke="#a5611d"/>
  <text x="160" y="${c.length > 3 ? 78 : 82}" font-size="${c.length > 3 ? 40 : 50}" font-weight="800" text-anchor="middle" stroke="none" fill="#3a2108" letter-spacing="${c.length > 3 ? 1 : 3}">${/^\d{3}/.test(c) ? `${c.slice(0, 2)}<tspan fill="#fff">${c[2]}</tspan>${c.slice(3)}` : c.replace(/[np.]/, '<tspan fill="#fff">$&</tspan>')}</text>`, ` role="img" aria-label="Üzerinde ${c} yazan kondansatör"`);
// Kodun açıklaması: [ad, değer] satırları, son satır sonuç
function codeRows(c) {
  if (c.includes('n')) return [['n harfi', 'nF ve virgül'], ['Sonuç', `${c.replace('n', ',')} nF`]];
  if (c.includes('p')) return [['p harfi', 'pF'], ['Sonuç', `${c.replace('p', '')} pF`]];
  if (c.includes('.')) return [['Nokta', 'Değer µF’dır'], ['Sonuç', `${c.replace('.', ',')} µF`]];
  const pf = pfOf(c), t = TOLS[c[3]];
  return [['İlk iki rakam', c.slice(0, 2)], ['Son rakam', `${c[2]} tane sıfır`], ['Yan yana yaz', `${grp(pf)} pF`], ...(pf >= 1000 ? [['Birimi büyüt', '1000 pF = 1 nF']] : []), ...(t ? [[`${c[3]} harfi`, `±%${t} tolerans`]] : []), ['Sonuç', `${capText(pf)}${t ? ` ±%${t}` : ''}`]];
}
function mountCode(P) {
  const draw = (c) => {
    const rows = codeRows(c);
    P.innerHTML = `<p>Küçük kondansatörlerde değer <b>kodla</b> yazar. Bir kod seç:</p>
      <div class="chips cp-chips">${CODES.map((x) => `<button class="chip ${x === c ? 'on' : ''}" data-c="${x}">${x}</button>`).join('')}</div>
      <div class="figure cp-code">${codeFig(c)}</div>
      <ol class="kr-rows mt-rows cp-rows" aria-live="polite">${rows.map(([a, b], i) => `<li class="${i === rows.length - 1 ? 'now' : 'ok'}"><span>${a}</span><span>${i === rows.length - 1 ? `<b>${b}</b>` : b}</span></li>`).join('')}</ol>
      ${TOLS[c[3]] ? '<div class="tip"><span>Sondaki harf toleranstır: <b>J</b> ±%5, <b>K</b> ±%10, <b>M</b> ±%20.</span></div>' : ''}`;
    $$('[data-c]', P).forEach((b) => b.addEventListener('click', () => draw(b.dataset.c)));
  };
  draw('104');
}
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
// 2 ya da 3 kondansatör
const figS = (...c) => { const X = c.length === 2 ? [110, 210] : [84, 160, 236]; return svg('0 0 320 130', `<path d="M24 64${X.map((x) => `H${x - 7}M${x + 7} 64`).join('')}H296"/>${X.map((x, i) => cH(x, 64, `C${i + 1}`, `${c[i]} µF`)).join('')}${end(20, 64, 'A')}${end(300, 64, 'B')}`, ` role="img" aria-label="Seri bağlı ${c.length === 2 ? 'iki' : 'üç'} kondansatör"`); };
const figP = (...c) => {
  const X = c.length === 2 ? [120, 230] : [66, 162, 258];
  return svg(`0 0 ${c.length === 2 ? 320 : 344} 170`, `<path d="M34 26H${X.at(-1)}M34 146H${X.at(-1)}${X.map((x) => `M${x} 26V78M${x} 92V146`).join('')}"/>${X.map((x, i) => cV(x, 85, `C${i + 1}`, `${c[i]} µF`)).join('')}${X.slice(0, -1).map((x) => dot(x, 26) + dot(x, 146)).join('')}<circle cx="30" cy="26" r="4.500" fill="var(--card-2)"/><circle cx="30" cy="146" r="4.500" fill="var(--card-2)"/>${label(14, 31, 'A', 15)}${label(14, 151, 'B', 15)}`, ` role="img" aria-label="Paralel bağlı ${c.length === 2 ? 'iki' : 'üç'} kondansatör"`);
};
const frac = (a, b) => `<em class="fr"><i>${a}</i><i>${b}</i></em>`;
// Üçlülerde 1/C tam çıkar
const PAIRS = [[10, 10], [30, 30, 30], [15, 10], [20, 30, 60], [100, 100], [12, 6, 4], [150, 100]];
const inv = (c) => c.reduce((t, x) => t + 1 / x, 0), sumC = (c) => c.reduce((t, x) => t + x, 0), plus = (a) => a.join(' + ');
const F = {
  seri: {
    t: 'Seri', fig: figS, p: 'Uç uca bağlanır. Toplam kapasite <b>azalır</b>.', calc: (c) => 1 / inv(c), cmp: (c) => `${Math.min(...c)} µF’tan küçük`,
    rows: (c) => (c.length === 2 ? [['Formül', frac('C1 × C2', 'C1 + C2')], ['Yerine koy', frac(c.join(' × '), plus(c))]]
      : [['Formül', `${frac(1, 'C')} = ${plus([1, 2, 3].map((i) => frac(1, `C${i}`)))}`], ['Yerine koy', `${frac(1, 'C')} = ${plus(c.map((x) => frac(1, x)))}`], ['Topla', `${frac(1, 'C')} = ${num(+inv(c).toFixed(6))}`], ['Ters çevir', `C = 1 ÷ ${num(+inv(c).toFixed(6))}`]]),
    tip: 'Gerilim kondansatörlere paylaşılır. Bu yüzden daha <b class="in">yüksek gerilime</b> dayanır.',
  },
  par: {
    t: 'Paralel', fig: figP, p: 'Aynı uçlar birleştirilir. Toplam kapasite <b>artar</b>.', calc: sumC, cmp: (c) => `${Math.max(...c)} µF’tan büyük`,
    rows: (c) => [['Formül', plus(c.map((_, i) => `C${i + 1}`))], ['Yerine koy', plus(c)]],
    tip: 'Hepsi kaynağın <b class="in">bütün gerilimini</b> görür. Güç kaynağında dalgalanmayı azaltmak için kullanılır.',
  },
};
function mountJoin(P) {
  let k = 'seri', i = 0;
  const draw = () => {
    const M = F[k], c = PAIRS[i];
    P.innerHTML = `<div class="note"><span>Dirençlerin <b class="in">tam tersidir:</b> seride azalır, paralelde artar.</span></div>
      <div class="chips">${Object.entries(F).map(([x, m]) => `<button class="chip ${x === k ? 'on' : ''}" data-k="${x}">${m.t}</button>`).join('')}</div>
      <p>${M.p}</p><div class="figure">${M.fig(...c)}</div>
      <ol class="kr-rows mt-rows cp-rows cp-bag" aria-live="polite">
        ${M.rows(c).map(([a, b]) => `<li class="ok"><span>${a}</span><span>${b}</span></li>`).join('')}
        <li class="now"><span>Toplam</span><span><b>${num(+M.calc(c).toFixed(4))} µF</b></span></li>
        <li class="ok"><span>Kontrol et</span><span>${M.cmp(c)}</span></li></ol>
      <div class="tip"><span>${M.tip}</span></div><button class="btn ghost block" data-new>Yeni örnek</button>`;
    $$('[data-k]', P).forEach((x) => x.addEventListener('click', () => { k = x.dataset.k; draw(); }));
    $('[data-new]', P).addEventListener('click', () => { i = (i + 1) % PAIRS.length; draw(); $('[data-new]', P).focus({ preventScroll: true }); });
  };
  draw();
}

/* ---------- Alıştırma ---------- */
const FIXED = [
  ['Elektrolitik kondansatörde <b>şeritli</b> taraf hangi uçtur?', 'Eksi', ['Artı', 'Fark etmez'], 'Şerit eksi ucu gösterir. Uzun bacak artıdır.'],
  ['Üzerinde <b>100 µF 25 V</b> yazıyor. 25 V ne demektir?', 'Dayanabileceği en yüksek gerilim', ['Çalışması için gereken gerilim', 'Dolunca ürettiği gerilim'], 'Devrenin gerilimi bu değeri geçmemelidir.'],
  ['<b>12 V</b> ile çalışan devreye hangi elektrolitiği takarsın?', '25 V', ['6,3 V', '10 V'], 'Üzerinde yazan gerilim devrenin geriliminden büyük olmalı.'],
  ['Elektrolitik kondansatör <b>ters</b> bağlanırsa ne olur?', 'Isınır, patlayabilir', ['Daha çabuk dolar', 'Bir şey olmaz'], 'Kutuplu kondansatör yalnız doğru yönde bağlanır.'],
  ['Hangisi <b>kutupludur</b>?', 'Elektrolitik', ['Seramik', 'Film', 'Trimer'], 'Seramik, film ve trimer kondansatörler iki yönde de bağlanabilir.'],
  ['Kondansatör <b>doldu</b>. Pilden akım gelmeye devam eder mi?', 'Hayır, akım kesilir', ['Evet, aynı akım geçer', 'Evet, akım artar'], 'Dolu kondansatör doğru akımı geçirmez.'],
  ['LED’in <b>daha uzun</b> yanması için hangi kondansatörü takarsın?', '2200 µF', ['470 µF', '100 µF'], 'Kapasite büyüdükçe daha çok yük depolanır.'],
  ['Kondansatörün <b>görevi</b> nedir?', 'Elektrik yükünü depolamak', ['Akımı tek yönde geçirmek', 'Gerilimi yükseltmek'], 'Depoladığı yükü gerektiğinde geri verir.'],
];
const JQ = [[10, 10], [100, 100], [30, 30, 30], [20, 20], [15, 10], [12, 6, 4]];
let deck = [];
function capQ() {
  if (!deck.length) deck = shuffle([...FIXED, ...JQ.flatMap((c) => [['j', 'seri', c], ['j', 'par', c]]), ...Array(10).fill(['kod'])]);
  const x = deck.pop();
  if (x[0] === 'kod') return codeQ();
  if (x[0] !== 'j') return { html: `<p class="q-text">${x[0]}</p>`, opts: shuffle([x[1], ...x[2]]), right: x[1], exp: x[3] };
  const [, k, c] = x, s = +(1 / inv(c)).toFixed(3), p = sumC(c), r = k === 'seri' ? s : p;
  const pool = [k === 'seri' ? p : s, Math.max(...c), p * 2, +(s / 2).toFixed(3), p * 10].filter((y, i, a) => y !== r && a.indexOf(y) === i);
  return { html: `<p class="q-text">A ile B arasındaki toplam kapasite kaçtır?</p><div class="figure">${F[k].fig(...c)}</div>`, opts: shuffle([r, ...pool.slice(0, 3)]).map((y) => `${num(y)} µF`), right: `${num(r)} µF`, exp: k === 'seri' ? 'Seride toplam kapasite en küçüğünden de <b>küçük</b> çıkar.' : `Paralelde toplanır: ${plus(c)} = ${num(p)} µF.` };
}

export const CAP_TOPIC = {
  id: 'kondansator', title: 'Kondansatör', short: 'Türleri, dolma ve boşalma, kod okuma, seri ve paralel bağlama',
  html: `
    <div class="seg bb-tabs" role="tablist" aria-label="Sayfa bölümleri">
      <button role="tab" data-t="tani">Tanı</button><button role="tab" data-t="calis">Çalışma</button><button role="tab" data-t="kod" data-full="Kod oku">Kod</button><button role="tab" data-t="bagla">Bağla</button><button role="tab" data-t="soru">Alıştırma</button>
    </div>
    <section data-p="tani">
      <p><b>Kondansatör</b>, elektrik yükünü depolayan elemandır. Harfi <b>C</b>, birimi <b>farad (F)</b>.</p>
      <div class="figure">${INSIDE}</div>
      <h3>Türleri</h3>${KINDS_HTML}
      <h3>Elektrolitiğin üzerindeki yazı</h3><div class="rk-pic cp-pole">${POLE}</div>
      <ul class="ms-key"><li><b>100 µF</b><span>Kapasitesi</span></li><li><b>25 V</b><span>Dayanabileceği <b>en yüksek</b> gerilim. Devrenin geriliminden büyük olanı seç.</span></li></ul>
      <div class="warn"><b>Patlayabilir</b>Ters bağlarsan ya da üstünde yazan gerilimi aşarsan ısınır, şişer ve patlar.</div>
    </section>
    <section data-p="calis"><div id="cpW"></div>${WORK_HTML}</section>
    <section data-p="kod"><div id="cpA"></div></section>
    <section data-p="bagla"><div id="cpB"></div></section>
    <section data-p="soru"><div id="cpQ"></div></section>`,
  mount: (el) => { mountCode($('#cpA', el)); mountWork($('#cpW', el)); mountMcq($('#cpQ', el), capQ); mountJoin($('#cpB', el)); mountTabs(el); },
};

// Test soruları da kullanır
export { codeFig, figS, figP, frac };
