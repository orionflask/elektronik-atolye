// Doğrultma ve filtre: AC'den DC'ye adımlar, üç doğrultma devresi, kondansatörlü filtre, çıkış hesabı
import { $, $$, si, num, shuffle } from './util.js';
import { svg, label, mountTabs, mountMcq } from './topics-b6.js';
import { chips, rows, nb } from './topics-diode.js';

const pick = (a) => a[Math.floor(Math.random() * a.length)];
const V = (v) => si(v, 'V');
const CI = '#3a8bd0', ON = '#2fae66', BG = '#0d2a20', IN = '#ffe45c', OUT = '#6fe0ff';

/* ---------- Dalgalar ---------- */
const SINE = (p) => Math.sin(2 * Math.PI * p);
const RECT = { yarim: (p) => Math.max(0, SINE(p)), tam: (p) => Math.abs(SINE(p)) };
const PEAK = 15.6;
// Kondansatörlü filtre, 50 Hz tam dalga: c µF, r Ω. Son iki periyodun örnekleri (0…1)
function filtered(c, r) {
  const n = 300, dt = 0.04 / n, k = c ? Math.exp(-dt / (r * c * 1e-6)) : 0, out = [];
  let v = 1;
  for (let i = -n * 5; i <= n; i++) { v = Math.max(Math.abs(Math.sin(2 * Math.PI * 50 * i * dt)), v * k); if (i >= 0) out.push(v); }
  return out;
}
const ripple = (a) => (Math.max(...a) - Math.min(...a)) * PEAK;
const mean = (a) => (a.reduce((s, x) => s + x, 0) / a.length) * PEAK;
const line = (f, y0, h) => Array.from({ length: 301 }, (_, i) => `${i ? 'L' : 'M'}${i} ${(y0 - f(i) * h).toFixed(1)}`).join('');
const txt = (x, y, t, f, a = 'start') => `<text x="${x}" y="${y}" font-size="14" font-weight="800" fill="${f}" stroke="none" text-anchor="${a}">${t}</text>`;
const panel = (y, h, z, body) => `<svg x="4" y="${y}" width="300" height="${h}" viewBox="0 0 300 ${h}"><rect width="300" height="${h}" fill="${BG}" stroke="none"/>${body}<path d="M0 ${z}H300" stroke="#8fd0b5" stroke-width="1.500"/></svg>`;
const frame = (h, body, t) => svg(`0 0 308 ${h}`, `<rect width="308" height="${h}" rx="10" fill="#2d3134" stroke="none"/>${body}`, ` class="os-scr" role="img" aria-label="${t}"`);
// Giriş üstte, çıkış altta; half '+' | '−' seçili yarıyı aydınlatır
function waves(w, half) {
  const band = (h) => (half ? [0, 150].map((x) => `<rect x="${x + (half === '+' ? 0 : 75)}" y="0" width="75" height="${h}" fill="#fff" fill-opacity=".17" stroke="none"/>`).join('') : '');
  return frame(214, `${txt(8, 17, 'Giriş (AC)', IN)}${panel(24, 98, 49, `${band(98)}<path d="${line((i) => SINE(i / 150), 49, 42)}" stroke="${IN}" stroke-width="3"/>`)}
    ${txt(8, 140, 'Çıkış', OUT)}${panel(147, 61, 54, `${band(61)}<path d="${line((i) => RECT[w](i / 150), 54, 42)}" stroke="${OUT}" stroke-width="3"/>`)}`, `Girişte sinüs dalga, çıkışta ${w === 'yarim' ? 'aralarında boşluk olan tepeler' : 'yan yana tepeler'}`);
}
// Yalnız çıkış; ghost filtresiz dalgayı kesik çizgiyle gösterir
const outWave = (a, ghost, t) => frame(138, `${panel(4, 130, 112, `${ghost ? `<path d="${line((i) => RECT.tam(i / 150), 112, 92)}" stroke="#fff" stroke-opacity=".45" stroke-width="1.800" stroke-dasharray="5 6"/>` : ''}<path d="${line((i) => a[i], 112, 92)}" stroke="${OUT}" stroke-width="3.500"/>`)}${txt(10, 130, '0 V', '#cfe9de')}`, t);
const samples = (f) => Array.from({ length: 301 }, (_, i) => f(i / 150));

/* ---------- Şemalar ---------- */
const coil = (x, a, b, s) => { const n = Math.floor((b - a - 8) / 14), p = (b - a - n * 14) / 2; return `<path d="M${x} ${a}v${p}${`a7 7 0 0 ${s} 0 14`.repeat(n)}V${b}"/>`; };
const trafo = (a, b) => `${coil(30, a, b, 1)}<path d="M30 ${a}H18M30 ${b}H18M43 ${a + 2}V${b - 2}M49 ${a + 2}V${b - 2}"/><text transform="translate(16 ${(a + b) / 2}) rotate(-90)" font-size="15" font-weight="800" fill="currentColor" stroke="none" text-anchor="middle">230 V</text>`;
const load = (x, y) => `<path d="M${x} ${y}l8 5l-16 10l16 10l-16 10l16 10l-16 10l8 5"/>`;
const dio = (x, y, rot, st, s = 0.8) => `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})" ${st === 'off' ? 'stroke-opacity=".38"' : ''}><path d="M-13 -15L13 0L-13 15Z" fill="${st === 'on' ? ON : 'var(--card-2)'}"/><path d="M13 -16V16" stroke-width="4"/></g>`;
const chev = ([x, y, r]) => `<path transform="translate(${x} ${y}) rotate(${r})" d="M-6 -8L5 0L-6 8" stroke="${CI}" stroke-width="3.500"/>`;
const pol = (a, b, half) => (half ? `${label(72, a + 21, half === '+' ? '+' : '−', 20)}${label(72, b - 8, half === '+' ? '−' : '+', 20)}` : '');
// wire: temel hat; D: [ad, x, y, açı, etiket x, y]; flow: yarıya göre yol, oklar, iletimdeki diyotlar
const CIR = {
  yarim: { n: 'Tek diyot', w: 'yarim', h: 190, a: 36, b: 160, wire: 'M60 36H268V68M268 128V160H60', R: [268, 68], D: [['D1', 165, 36, 0, 165, 70]], s: 1,
    flow: { '+': ['M60 160V36H268V160Z', [[110, 36, 0], [222, 36, 0], [268, 146, 90], [165, 160, 180]], ['D1']], '−': ['', [], []] } },
  orta: { n: 'Orta uçlu trafo', w: 'tam', h: 206, a: 28, b: 180, wire: 'M60 28H258V36M258 96V104H60M60 180H302V28H258', R: [258, 36], D: [['D1', 155, 28, 0, 155, 60], ['D2', 155, 180, 0, 155, 160]], s: 1,
    flow: { '+': ['M60 104V28H258V104Z', [[105, 28, 0], [212, 28, 0], [165, 104, 180]], ['D1']], '−': ['M60 104V180H302V28H258V104Z', [[105, 180, 0], [225, 180, 0], [302, 110, -90], [165, 104, 180]], ['D2']] } },
  kopru: { n: 'Köprü', w: 'tam', h: 222, a: 36, b: 160, wire: 'M60 36H175L237 98H290V118M290 178V204H96V166a6 6 0 0 1 0 -12V98H113L175 36M60 160H175L237 98M175 160L113 98', R: [290, 118], D: [['D1', 206, 67, 45, 228, 56], ['D2', 144, 129, 45, 122, 152], ['D3', 206, 129, -45, 230, 150], ['D4', 144, 67, -45, 122, 54]], s: 0.8,
    flow: { '+': ['M60 160V36H175L237 98H290V204H96V166a6 6 0 0 1 0 -12V98H113L175 160Z', [[110, 36, 0], [264, 98, 0], [190, 204, 180], [96, 122, -90], [120, 160, 180]], ['D1', 'D2']],
      '−': ['M60 36V160H175L237 98H290V204H96V166a6 6 0 0 1 0 -12V98H113L175 36Z', [[130, 160, 0], [264, 98, 0], [190, 204, 180], [96, 122, -90], [110, 36, 180]], ['D3', 'D4']] } },
};
// fil: köprünün çıkışına, yüke paralel filtre kondansatörü çizer (yalnız 'kopru')
function figRect(k, half, ask, fil) {
  const c = fil ? { ...CIR[k], wire: CIR[k].wire.replace('H290V118M290 178', 'H338V118M338 178').concat('M278 98V138M278 149V204'), R: [338, 118] } : CIR[k], [d, ar, on] = half && !ask ? c.flow[half] : ['', [], null];
  return svg(`0 0 ${fil ? 364 : 320} ${c.h}`, `${trafo(c.a, c.b)}${fil ? ecap(278, 138, 'C', 34) : ''}${k === 'orta' ? coil(60, c.a, 104, 0) + coil(60, 104, c.b, 0) : coil(60, c.a, c.b, 0)}
    <path d="${c.wire}"/>${load(...c.R)}${d ? `<path d="${d}" stroke="${CI}" stroke-width="5" stroke-opacity=".55"/>` : ''}${load(...c.R)}
    ${c.D.map(([n, x, y, r, lx, ly]) => `${dio(x, y, r, on ? (on.includes(n) ? 'on' : 'off') : '', c.s)}${label(lx, ly, n, 15)}`).join('')}${ar.map(chev).join('')}
    ${label(c.R[0] - 16, c.R[1] + 35, 'R', 16, 'end')}${pol(c.a, c.b, half)}`,
  ` role="img" aria-label="${c.n} ile ${c.w === 'yarim' ? 'yarım' : 'tam'} dalga doğrultma devresi${fil ? ', yüke paralel filtre kondansatörü' : ''}${half ? `, ${half === '+' ? 'pozitif' : 'negatif'} alternans` : ''}${on ? `, iletimde: ${on.join(', ') || 'yok'}` : ''}"`);
}
const ecap = (x, y, n, dy = 14) => `<path d="M${x - 17} ${y}H${x + 17}" stroke-width="4"/><path d="M${x - 17} ${y + 17}Q${x} ${y + 5} ${x + 17} ${y + 17}" stroke-width="4"/>${label(x - 24, y - 4, '+', 17)}${label(x + (dy > 20 ? 8 : 24), y + dy, n, 15, 'start')}`;
const src = `<rect x="6" y="28" width="66" height="104" rx="6" fill="var(--card-2)"/><path d="M28 64L54 80L28 96Z" transform="translate(-2 0)"/><path d="M52 64V96" stroke-width="4"/>${label(39, 122, 'Köprü', 14)}${label(82, 36, '+', 17)}${label(82, 124, '−', 17)}`;
const figFil = (c, r) => svg('0 0 320 160', `${src}<path d="M72 46H272V50M272 110V140H60V132"/>${c ? `<path d="M162 46V84M162 95V140"/>${ecap(162, 84, `${c} µF`, 44)}` : ''}${load(272, 50)}${label(258, 84, r, 15, 'end')}`, ` role="img" aria-label="Köprü doğrultucu, ${c ? `yüke paralel ${c} mikrofarad kondansatör` : 'kondansatör yok'} ve ${r} yük"`);
const figPi = svg('0 0 320 160', `${src}<path d="M72 46H150M214 46H292V50M292 110V140H60V132M122 46V84M122 95V140M234 46V84M234 95V140M150 46${'a8 8 0 0 1 16 0'.repeat(4)}"/>${ecap(122, 84, 'C1')}${ecap(234, 84, '').replace(/<text[^>]*><\/text>/, '')}${label(212, 116, 'C2', 15)}${label(182, 30, 'L', 16)}${load(292, 50)}`, ' role="img" aria-label="Pi filtre: yüke paralel iki kondansatör, aralarında seri bobin"');
const BRPIC = svg('0 0 200 104', `${[46, 82, 118, 154].map((x) => `<path d="M${x} 54V96" stroke="#8f979d" stroke-width="5"/>`).join('')}<path d="M24 14H164L176 26V58H24Z" fill="#23282b" stroke="#0f1213"/>${[['+', 46], ['~', 82], ['~', 118], ['−', 154]].map(([t, x]) => `<text x="${x}" y="50" font-size="22" font-weight="800" fill="#fff" stroke="none" text-anchor="middle">${t}</text>`).join('')}`, ' role="img" aria-label="Köprü diyot, dört bacaklı: artı, AC, AC, eksi"');

/* ---------- Tanı ---------- */
const SOFT = filtered(100, 200);
const STEP = [
  ['Trafo', '230 V şebeke gerilimini <b>düşürür</b>. Çıkışı hâlâ AC\'dir.', (p) => 0.5 + 0.42 * SINE(p)],
  ['Doğrultma', 'Diyotlar akımı <b>tek yöne</b> çevirir. Çıkış dalgalı DC\'dir.', (p) => 0.08 + 0.8 * RECT.tam(p)],
  ['Filtre', 'Kondansatör <b>dalgalanmayı azaltır</b>.', (p) => 0.08 + 0.8 * SOFT[Math.round(p * 150)]],
  ['Regüle', 'Gerilimi <b>sabit</b> tutar. Giriş ya da yük değişse de çıkış değişmez.', () => 0.62],
];
function mountSteps(P) {
  let s = 0;
  const draw = (f) => {
    P.innerHTML = `<p><b>Doğrultma devresi (doğrultmaç)</b>, AC gerilimi diyotlar yardımıyla <b>dalgalı DC</b> gerilime çeviren devredir. <b>Yarım dalga</b> ve <b>tam dalga</b> olmak üzere iki çeşittir.</p><p>Elektronik devreler DC ile çalışır, prizde ise AC vardır. Çevirme dört adımda yapılır.</p><p>Bir adıma dokun.</p>
      <div class="rc-steps">${STEP.map(([n, , w], i) => `<button data-i="${i}" aria-pressed="${i === s}" class="${i === s ? 'on' : ''}"><span class="rc-no">${i + 1}</span><svg viewBox="0 0 120 56" aria-hidden="true"><rect width="120" height="56" rx="6" fill="${BG}"/><path d="${Array.from({ length: 101 }, (_, j) => `${j ? 'L' : 'M'}${10 + j} ${(52 - w(j / 50) * 48).toFixed(1)}`).join('')}" stroke="${i ? OUT : IN}" stroke-width="3.500" fill="none"/></svg><b>${n}</b></button>`).join('')}</div>
      <div class="note" aria-live="polite"><b>${STEP[s][0]}</b>${STEP[s][1]}</div>`;
    $$('[data-i]', P).forEach((b) => b.addEventListener('click', () => { s = +b.dataset.i; draw(1); }));
    if (f) $(`[data-i="${s}"]`, P).focus({ preventScroll: true });
  };
  draw();
}
const TANI = `<div class="warn"><b>230 V tehlikelidir!</b>Trafonun priz tarafına dokunma. Enerjiyi yalnız öğretmeninle birlikte ver.</div>
  <p class="small"><a href="#/konu/trafo">Trafo konusuna git</a></p><p class="small"><a href="#/konu/regulator">Regülatör konusuna git</a></p>`;

/* ---------- Doğrultma ---------- */
const SAY = {
  yarim: { '+': 'Diyot iletir. Tepe yüke geçer.', '−': 'Diyot geçirmez. Yükte gerilim yoktur.', d: '0,7 V (iletirken)', note: 'Dalganın yalnız yarısı kullanılır. Bu yüzden adı <b>yarım dalga</b>.' },
  orta: { '+': 'Üstteki diyot iletir.', '−': 'Alttaki diyot iletir. Yükte akım yine aynı yöndedir.', d: '0,7 V', note: 'İki diyot yeter ama <b>orta uçlu trafo</b> gerekir.' },
  kopru: { '+': 'D1 ve D2 iletir.', '−': 'D3 ve D4 iletir. Yükte akım yine aynı yöndedir.', d: `2 × 0,7 = ${nb("1,4 V")}`, note: 'Orta uçlu trafo gerekmez. <b>En çok bu devre</b> kullanılır.' },
};
function mountRect(P) {
  let k = 'yarim', h = '+';
  const draw = (f) => {
    const s = SAY[k], on = CIR[k].flow[h][2];
    P.innerHTML = `<p>Alternansı değiştir, akımın yoluna bak.</p>${chips('k', Object.entries(CIR).map(([a, c]) => [a, c.n]), k)}
      <div class="figure">${figRect(k, h)}</div>
      <div class="rc-half"><button class="btn ${h === '+' ? '' : 'ghost'}" data-h="+" aria-pressed="${h === '+'}">Pozitif alternans</button><button class="btn ${h === '−' ? '' : 'ghost'}" data-h="−" aria-pressed="${h === '−'}">Negatif alternans</button></div>
      <p class="rc-say" aria-live="polite">${s[h]}</p>${waves(CIR[k].w, h)}
      ${rows([['Çıkış', CIR[k].w === 'yarim' ? 'Yarım dalga, 50 Hz' : 'Tam dalga, 100 Hz'], ['İletimde', on.join(' ve ') || 'Yok'], ['Kayıp', s.d]])}
      <div class="tip"><span>${s.note}</span></div>
      ${k === 'kopru' ? `<h3>Köprü diyot</h3><div class="rk-pic rc-br">${BRPIC}</div><p>Dört diyot tek parçadadır. <b>~</b> bacaklara AC girer, <b>+</b> ve <b>−</b> bacaklardan DC çıkar.</p>
      <div class="warn"><b>Girişi ve çıkışı aynı anda ölçme!</b>Osiloskopta iki siyah kıskaç içeride birleşiktir. Köprüde ikisi farklı yere takılırsa bir diyot kısa devre olur. Önce girişi, sonra çıkışı ölç.</div>` : ''}`;
    $$('[data-k]', P).forEach((b) => b.addEventListener('click', () => { k = b.dataset.k; h = '+'; draw(`[data-k=${k}]`); }));
    $$('[data-h]', P).forEach((b) => b.addEventListener('click', () => { h = b.dataset.h; draw(`[data-h="${h}"]`); }));
    if (f) $(f, P).focus({ preventScroll: true });
  };
  draw();
}

/* ---------- Filtre ---------- */
const RS = { 100: '100 Ω', 1000: '1 kΩ', 4700: '4,7 kΩ' };
function mountFil(P) {
  let c = 0, r = 100;
  const draw = (f) => {
    const a = filtered(c, r), d = ripple(a);
    P.innerHTML = `<p>Kondansatörü ve yükü değiştir, dalgaya bak.</p>
      <p class="rc-l">Kondansatör</p>${chips('c', [['0', 'Yok'], ['100', '100 µF'], ['470', '470 µF'], ['1000', '1000 µF']], String(c))}
      <p class="rc-l">Yük direnci</p>${chips('r', Object.entries(RS), String(r))}
      <div class="figure">${figFil(c, RS[r])}</div>
      ${outWave(a, c, `Filtre çıkışı, dalgalanma yaklaşık ${num(d, 2)} volt`)}
      ${rows([['Ortalama', nb(V(+mean(a).toPrecision(3)))], ['Dalgalanma', `≈ ${nb(V(+d.toPrecision(d > 10 ? 3 : 2)))}`, 1]])}
      <div class="tip"><span>${!c ? 'Kondansatör yokken gerilim her tepeden sonra <b>sıfıra</b> iner.' : r === 100 ? 'Küçük direnç <b>çok akım</b> çeker. Kondansatör çabuk boşalır, dalgalanma artar.' : 'Büyük direnç <b>az akım</b> çeker. Kondansatör az boşalır, çıkış düzgünleşir.'}</span></div>`;
    $$('[data-c]', P).forEach((b) => b.addEventListener('click', () => { c = +b.dataset.c; draw(`[data-c="${c}"]`); }));
    $$('[data-r]', P).forEach((b) => b.addEventListener('click', () => { r = +b.dataset.r; draw(`[data-r="${r}"]`); }));
    if (f) $(f, P).focus({ preventScroll: true });
  };
  draw();
}
const FIL = `<p><b>Filtre devresi</b>, dalgalı DC gerilimi düzgün hâle getirir. Kondansatör enerji depolayıp geri verir, bobin akım değişimine karşı koyar.</p>
  <div class="note"><b>Nasıl çalışır?</b>Kondansatör yüke <b class="in">paraleldir</b>. Tepede dolar, gerilim düşerken boşalıp yükü besler.</div>
  <div class="warn"><b>Ters bağlama!</b>Elektrolitik kondansatör ters takılırsa patlayabilir. Enerji kesilince de bir süre dolu kalır.</div>
  <h3>Pi (π) filtre</h3><div class="figure">${figPi}</div><p>İki kondansatörün arasına <b>bobin</b> eklenir. Önce C1 düzeltir, bobin dalgalanmayı azaltır, C2 kalanı süzer. Çıkış daha düzgündür ama devre büyür ve pahalanır.</p>`;

/* ---------- Hesapla ---------- */
const DROP = { yarim: 0.7, orta: 0.7, kopru: 1.4 };
const peakOf = (u) => +(u * 1.414).toPrecision(3);
const outOf = (k, u) => +(peakOf(u) - DROP[k]).toPrecision(3);
const rate = (v) => [16, 25, 35, 50].find((x) => x >= v * 1.25);
function mountCalc(P) {
  let k = 'kopru', u = 12, n = 1;
  const draw = (f) => {
    const p = peakOf(u), o = outOf(k, u);
    const R = [['Trafo', k === 'orta' ? `2 × ${u} V` : `${u} V`, `Trafonun üstünde yazan değer <b>etkin değerdir</b>.${k === 'orta' ? ' Bir yarısı alınır.' : ''}`], ['Tepe', `${u} × 1,414 = ${nb(V(p))}`, 'Kondansatör <b>tepe değere</b> kadar dolar.'],
      ['Çıkış', `${num(p)} − ${num(DROP[k])} = ${nb(V(o))}`, k === 'kopru' ? 'Akım <b>iki diyottan</b> geçer: 2 × 0,7 = 1,4 V düşer.' : 'Akım <b>bir diyottan</b> geçer: 0,7 V düşer.'], ['Kondansatör', `en az ${rate(o)} V`, 'Üstünde yazan gerilim, çıkıştan <b>büyük</b> olmalıdır.']];
    const last = n === R.length;
    P.innerHTML = `<p>Filtreli devrenin çıkış gerilimi kaç volt?</p>${chips('m', Object.entries(CIR).map(([a, c]) => [a, c.n]), k)}<div class="figure">${figRect(k)}</div>
      <button class="btn block" data-go>${last ? 'Yeni örnek' : 'Sonraki adım'}</button><div class="tip dy-tip"><span>${R[n - 1][2]}</span></div>
      <ol class="kr-rows mt-rows bj-rows rc-rows" aria-live="polite">${R.map(([a, b], i) => `<li class="${i < n ? (i === n - 1 ? 'now' : 'ok') : ''}"><span>${a}</span><span>${i < n ? b : ''}</span></li>`).join('')}</ol>`;
    $$('[data-m]', P).forEach((b) => b.addEventListener('click', () => { k = b.dataset.m; n = 1; draw(`[data-m=${k}]`); }));
    $('[data-go]', P).addEventListener('click', () => { if (last) { const old = u; do u = pick([6, 9, 12, 15, 18, 24]); while (u === old); n = 1; } else n++; draw('[data-go]'); });
    if (f) $(f, P).focus({ preventScroll: true });
  };
  draw();
}

/* ---------- Alıştırma ---------- */
const fig = (s) => `<div class="figure">${s}</div>`;
const OUTS = { yarim: ['Yarım dalga doğrultma', 'Tepelerin arası boş: dalganın yarısı geçmemiş.'], tam: ['Tam dalga doğrultma', 'Tepeler yan yana ve sıfıra iniyor: filtre yok.'], fil: ['Tam dalga + kondansatör', 'Gerilim sıfıra inmiyor: kondansatör var.'], reg: ['Regüle', 'Düz çizgi: gerilim sabit.'] };
const outFig = (k) => fig(outWave(k === 'fil' ? filtered(100, 180) : samples(k === 'reg' ? () => 0.6 : RECT[k]), false, `Çıkış dalgası: ${{ yarim: 'aralıklı tepeler', tam: 'yan yana tepeler', fil: 'sıfıra inmeyen dalga', reg: 'düz çizgi' }[k]}`));
const ASK = {
  out: () => { const k = pick(Object.keys(OUTS)); return ['Bu çıkış hangi devreye ait?', OUTS[k][0], Object.keys(OUTS).filter((x) => x !== k).map((x) => OUTS[x][0]), OUTS[k][1], outFig(k)]; },
  kop: () => { const h = pick(['+', '−']), r = h === '+' ? 'D1 ve D2' : 'D3 ve D4'; return ['Trafo uçları şekildeki gibiyken hangi diyotlar iletir?', r, ['D1 ve D2', 'D3 ve D4', 'D1 ve D3', 'D2 ve D4'].filter((x) => x !== r), h === '+' ? 'Akım D1 ile yüke gider, D2 ile trafoya döner.' : 'Akım D3 ile yüke gider, D4 ile trafoya döner.', fig(figRect('kopru', h, true))]; },
  ort: () => { const h = pick(['+', '−']), r = h === '+' ? 'D1' : 'D2'; return ['Trafo uçları şekildeki gibiyken hangi diyot iletir?', r, [h === '+' ? 'D2' : 'D1', 'İkisi birden', 'Hiçbiri'], `Anodu artı uca bağlı olan ${r} iletir.`, fig(figRect('orta', h, true))]; },
  yar: () => { const h = pick(['+', '−']), r = h === '+' ? 'Diyot iletir, yükte gerilim olur' : 'Diyot geçirmez, yükte gerilim olmaz'; return ['Trafo uçları şekildeki gibiyken ne olur?', r, ['Diyot iletir, yükte gerilim olur', 'Diyot geçirmez, yükte gerilim olmaz', 'Yükteki akım ters döner'].filter((x) => x !== r), h === '+' ? 'Anot artıya bağlı: doğru polarma.' : 'Anot eksiye bağlı: ters polarma.', fig(figRect('yarim', h, true))]; },
  hes: () => { const k = pick(['yarim', 'kopru']), u = pick([6, 9, 12, 15, 18, 24]), o = V(outOf(k, u)); return [`Trafo ${u} V. Çıkışa kondansatör takılırsa yaklaşık kaç volt okunur?`, o, [`${u} V`, V(outOf(k === 'kopru' ? 'yarim' : 'kopru', u)), V(+(u - DROP[k]).toPrecision(3))], `${u} × 1,414 − ${num(DROP[k])} = ${o}`, fig(figRect(k))]; },
  kac: () => { const c = pick([0, 100, 1000]), n = (x) => (x ? `${x} µF` : 'Kondansatör yok'); return ['Yük 100 Ω. Hangi kondansatör takılı?', n(c), [0, 100, 1000].filter((x) => x !== c).map(n), c === 1000 ? 'Dalgalanma az: kondansatör büyük.' : c ? 'Dalgalanma çok ama sıfıra inmiyor: kondansatör küçük.' : 'Gerilim sıfıra iniyor: filtre yok.', fig(outWave(filtered(c, 100), false, `Çıkış, dalgalanma ${num(ripple(filtered(c, 100)), 2)} volt`))]; },
};
const FIXED = [
  ['Doğrultma devresi ne yapar?', 'AC\'yi DC\'ye çevirir', ['DC\'yi AC\'ye çevirir', 'Gerilimi yükseltir', 'Frekansı düşürür'], 'Bu işi diyotlar yapar.'],
  ['Filtre kondansatörü yüke nasıl bağlanır?', 'Paralel', ['Seri', 'Trafonun girişine'], 'Yüke paralel bağlanır, artı ucu artıya gelir.'],
  ['Kondansatör büyürse dalgalanma ne olur?', 'Azalır', ['Artar', 'Değişmez'], 'Daha çok enerji depolar, daha yavaş boşalır.'],
  ['Köprü doğrultmada akım aynı anda kaç diyottan geçer?', '2', ['1', '3', '4'], 'Biri gidişte, biri dönüşte iletir.'],
  ['Şebeke 50 Hz. Tam dalga çıkışın frekansı kaçtır?', '100 Hz', ['50 Hz', '25 Hz', '200 Hz'], 'Her periyotta iki tepe oluşur.'],
  ['Yarım dalga doğrultmada negatif alternansta çıkış ne olur?', 'Sıfır olur', ['Negatif olur', 'İki katına çıkar'], 'Diyot ters polarmalıdır, akım geçmez.'],
  ['Hangi doğrultma devresi orta uçlu trafo ister?', 'İki diyotlu tam dalga', ['Köprü', 'Tek diyotlu yarım dalga'], 'Orta uç, iki diyotun ortak dönüş yoludur.'],
  ['Köprü doğrultmada pozitif alternansta hangi diyotlar iletir?', 'D1 ve D2', ['D3 ve D4', 'Dördü birden', 'Hiçbiri'], 'Negatif alternansta D3 ve D4 iletir.'],
  ['Filtre devresinde bobinin görevi nedir?', 'Akım değişimine karşı koyar', ['Enerjiyi depolayıp geri verir', 'AC’yi DC’ye çevirir', 'Gerilimi yükseltir'], 'Böylece dalgalanma azalır.'],
  ['Pi filtrede bobin nereye bağlanır?', 'İki kondansatörün arasına, seri', ['Yüke paralel', 'Trafonun girişine'], 'Bobin akımdaki değişime karşı koyar.'],
];
let deck = [];
function nextQ() {
  if (!deck.length) deck = shuffle([...FIXED.map((x) => () => x), ...['out', 'out', 'out', 'kop', 'kop', 'ort', 'yar', 'hes', 'hes', 'hes', 'kac', 'kac'].map((k) => ASK[k])]);
  const [q, right, wrong, exp, f = ''] = deck.pop()();
  return { html: `<p class="q-text">${q}</p>${f}`, opts: shuffle([right, ...wrong]), right, exp };
}

export const RECT_TOPIC = {
  id: 'dogrultma', title: 'Doğrultma ve Filtre', short: 'AC\'den DC\'ye: diyotlar, köprü, kondansatör',
  html: `
    <div class="seg bb-tabs dy-tabs rc-tabs" role="tablist" aria-label="Sayfa bölümleri">
      <button role="tab" data-t="tani">Tanı</button><button role="tab" data-t="dog">Doğrultma</button><button role="tab" data-t="fil">Filtre</button><button role="tab" data-t="hes">Hesapla</button><button role="tab" data-t="soru">Alıştırma</button>
    </div>
    <section data-p="tani"><div id="rcA"></div>${TANI}</section>
    <section data-p="dog"><div id="rcB"></div>
      <h3>Karşılaştır</h3><div class="tbl-wrap"><table class="tbl"><tr><th>Devre</th><th>Diyot</th><th>Özelliği</th></tr>
        <tr><td><b>Tek diyot</b></td><td>1</td><td>Basit ama verimi düşük. Küçük güçlü alıcılarda kullanılır.</td></tr>
        <tr><td><b>Orta uçlu</b></td><td>2</td><td>Tam dalga verir ama <b>orta uçlu trafo</b> gerekir.</td></tr>
        <tr><td><b>Köprü</b></td><td>4</td><td>Orta uç gerekmez. Güç kaynaklarında <b>en çok</b> bu kullanılır.</td></tr></table></div>
      <p class="small"><a href="#/konu/diyot">Diyot konusuna git</a></p></section>
    <section data-p="fil"><div id="rcC"></div>${FIL}<p class="small"><a href="#/konu/osiloskop">Dalgayı ölçmek: Osiloskop konusuna git</a></p></section>
    <section data-p="hes"><div id="rcD"></div></section>
    <section data-p="soru"><div id="rcQ"></div></section>`,
  mount: (el) => { mountSteps($('#rcA', el)); mountRect($('#rcB', el)); mountFil($('#rcC', el)); mountCalc($('#rcD', el)); mountMcq($('#rcQ', el), nextQ); mountTabs(el); },
};

// Test soruları da kullanır
export { figRect, figFil, outWave, filtered, samples, RECT };
// 7. birim föyleri de kullanır
export { coil, trafo };
