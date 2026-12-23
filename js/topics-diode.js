// Diyot: tanıma, çalışma, zener, LED, multimetreyle kontrol, alıştırma
import { $, $$, shuffle } from './util.js';
import { svg, label, zigH, mountTabs, mountMcq } from './topics-b6.js';
import { sym, symPic, dot } from './topics-sym.js';
import { meter, SOCK } from './topics-meter.js';
import { mountInside, mountZener } from './topics-diyot.js';

const CI = '#3a8bd0', LEAD = '#8a9299';
const nb = (t) => `<span style="white-space:nowrap">${t}</span>`;

/* ---------- Tanı ---------- */
const KIND = [
  ['diyot', 'Kristal diyot', 'Akımı tek yönde geçirir. Adaptörlerde, güç kaynaklarında.'],
  ['zener', 'Zener diyot', 'Ters bağlanır, uçlarındaki gerilimi sabit tutar.'],
  ['led', 'LED', 'Akım geçince ışık verir. Göstergelerde, aydınlatmada.'],
];
// Yatay diyot gövdesi; kat = 1 ise şerit sağda
const body = (x, y, kat, w = 48, h = 24, t = '') => `<g stroke="none"><rect x="${x - w / 2}" y="${y - h / 2}" width="${w}" height="${h}" rx="4" fill="#23282b" stroke="#59646b"/><rect x="${x + kat * w * 0.34 - w * 0.07}" y="${y - h / 2}" width="${w * 0.14}" height="${h}" fill="#dfe3e6"/>${t ? `<text x="${x - kat * w * 0.1}" y="${y + 5}" font-size="13" font-weight="800" fill="#fff" text-anchor="middle">${t}</text>` : ''}</g>`;
const ENDS = svg('0 0 330 136', `<path d="M14 58H146" stroke="${LEAD}" stroke-width="5"/>${body(80, 58, 1, 78, 34, '1N4007')}
  <path d="M106 26V37M101 32L106 38L111 32"/>${label(106, 19, 'şerit', 14)}${label(26, 88, 'anot', 14)}${label(134, 88, 'katot', 14)}
  <g stroke="none"><svg x="164" y="0" width="156" height="103" viewBox="0 0 140 92">${/<svg[^>]*>([\s\S]*)<\/svg>/.exec(symPic('led', ''))[1]}</svg></g>
  ${label(224, 108, 'uzun', 14, 'end')}${label(224, 125, 'anot', 14, 'end')}${label(250, 108, 'kısa', 14, 'start')}${label(250, 125, 'katot', 14, 'start')}`, ' role="img" aria-label="Diyotta şeritli uç katot, LED’de kısa bacak katottur"');
const TANI = `<p><b>Diyot</b>, akımı <b>tek yönde</b> geçiren yarı iletken devre elemanıdır. <b>D</b> harfi ile temsil edilir. <b>Anot (+)</b> ve <b>katot (−)</b> olmak üzere iki ucu vardır.</p>
  <h3>Çeşitleri</h3>
  <ul class="sy-list cp-kind">${KIND.map(([k, n, d]) => `<li><span class="rk-pic">${symPic(k, n)}</span>${sym(k, `${n} sembolü`)}<span><b>${n}</b><small>${d}</small></span></li>`).join('')}</ul>
  <h3>Katot hangi uç?</h3><div class="rk-pic cp-pole">${ENDS}</div>
  <div class="tip"><span>Sembolde <b class="in">düz çizgi</b> katottur. Gövdedeki şerit de aynı uçtadır.</span></div>
  <h3>Üstünde ne yazar?</h3>
  <p>Diyotta model adı, zenerde zener gerilimi yazar. Modelin sınır değerleri katalogdan bulunur.</p>
  <div class="tbl-wrap"><table class="tbl"><tr><th>Yazan</th><th>En çok akım</th><th>En çok ters gerilim</th></tr>
    <tr><td><b>1N4001</b></td><td>1 A</td><td>50 V</td></tr><tr><td><b>1N4007</b></td><td>1 A</td><td>1000 V</td></tr></table></div>
  <div class="tbl-wrap"><table class="tbl"><tr><th>Yazan</th><th>Zener gerilimi</th></tr>
    <tr><td><b>5V1</b></td><td>5,1 V (V harfi virgülün yerindedir)</td></tr></table></div>
  <div class="warn"><b>Sınır aşılmaz</b>Akım ya da ters gerilim bu değerleri aşarsa diyot bozulur.</div>`;

/* ---------- Şemalar ve LED ---------- */
const GLOW = { k: ['Kırmızı', '#ff4436', '2'], s: ['Sarı', '#ffc928', '2,1'], y: ['Yeşil', '#35d06a', '2,2'], m: ['Mavi', '#3d8bff', '3,1'], b: ['Beyaz', '#ffefa8', '3,1'] };
// Sembol; rot = 0 iken akım yönü sağa
const D = (x, y, rot, kind = 'd', fill = '') => `<g transform="translate(${x} ${y}) rotate(${rot})">${fill ? `<circle r="30" fill="${fill}" fill-opacity=".28" stroke="none"/>` : ''}<path d="M-13 -15L13 0L-13 15Z" ${fill ? `fill="${fill}"` : ''}/><path d="${kind === 'z' ? 'M6 -21L13 -15V15L20 21' : 'M13 -16V16'}" stroke-width="3.500"/></g>`;
const BAT = `<path d="M36 102V60M36 118V160"/><path d="M20 102H52"/><path d="M28 118H44" stroke-width="4.500"/>${label(14, 96, '+', 16)}${label(58, 115, '12 V', 15, 'start')}`;
const Rs = `<path d="${zigH(95, 60)}"/>${label(125, 40, 'R', 15)}${label(125, 88, '1 kΩ', 15)}`;
const arrow = `<g stroke="${CI}" stroke-width="3"><path d="M182 44H218M210 37L219 44L210 51"/></g>${label(200, 32, 'I', 16).replace('currentColor', CI)}`;
const volt = (t) => `<path d="M190 60H268V80M268 140V160H190"/><circle cx="268" cy="110" r="30" fill="var(--card-2)"/>${label(268, 116, t, 16)}${dot(190, 60)}${dot(190, 160)}`;
// ask: soru çiziminde sonuç gösterilmez
function figLamp(fwd, ask) {
  const on = fwd && !ask;
  return svg('0 0 320 176', `${BAT}<path d="M36 60H117M143 60H262V90M262 130V160H36"/>${D(130, 60, fwd ? 0 : 180)}<path d="M92 22H168" stroke="${LEAD}" stroke-width="3.500"/>${body(130, 22, fwd ? 1 : -1, 44, 18)}
    ${on ? '<circle cx="262" cy="110" r="38" fill="#ffd54a" fill-opacity=".3" stroke="none"/>' : ''}<circle cx="262" cy="110" r="20" ${on ? 'fill="#ffd54a"' : ''}/><path d="M248 96L276 124M276 96L248 124" ${on ? 'stroke="#6b4c00"' : ''}/>${on ? arrow : ''}`, ` role="img" aria-label="Pil, ${fwd ? 'doğru' : 'ters'} yönde diyot ve lamba${ask ? '' : fwd ? ': lamba yanıyor' : ': lamba sönük'}"`);
}
const figZen = (v, ask) => svg('0 0 320 176', `${BAT}<path d="M36 60H95M155 60H190V97M190 123V160H36"/>${Rs}${D(190, 110, -90, 'z')}${label(162, 120, ask ? `${v}V1` : 'D', 15, 'end')}${volt(ask ? '?' : `${v} V`)}`, ` role="img" aria-label="12 volt kaynak, 1 kilohm direnç ve ters bağlı zener; voltmetre ${ask ? 'soru işareti' : `${v} volt`} gösteriyor"`);
const figLed = (c) => svg('0 0 320 176', `${BAT}<path d="M36 60H95M155 60H190V97M190 123V160H36"/>${Rs}${D(190, 110, 90, 'd', GLOW[c][1])}<path d="M166 102L152 92M152 92H160M152 92V100M166 118L152 108M152 108H160M152 108V116" stroke-width="1.900"/>${volt(`${GLOW[c][2]} V`)}`, ` role="img" aria-label="12 volt kaynak, 1 kilohm direnç ve ${GLOW[c][0].toLocaleLowerCase('tr')} LED"`);
const rows = (l) => `<ol class="kr-rows mt-rows cp-rows" aria-live="polite">${l.map(([a, b, now]) => `<li class="${now ? 'now' : 'ok'}"><span>${a}</span><span>${now ? `<b>${b}</b>` : b}</span></li>`).join('')}</ol>`;
const chips = (a, o, on) => `<div class="chips">${o.map(([k, t]) => `<button class="chip ${k === on ? 'on' : ''}" aria-pressed="${k === on}" data-${a}="${k}">${t}</button>`).join('')}</div>`;
const E12 = { k: [150, 330], s: [150, 330], y: [150, 330], m: [100, 220], b: [100, 220] }; // 5 V için, bir üst standart değer
function mountLed(P) {
  let led = 'k';
  const draw = (f) => {
    const [n, , v] = GLOW[led], num = (x) => String(x.toFixed(1)).replace('.', ',').replace(',0', '');
    P.innerHTML = `<p><b>LED</b>, doğru polarmada ışık yayan diyottur. Her rengin çalışma gerilimi farklıdır. Rengi değiştir, gerilimine bak.</p>${chips('l', Object.entries(GLOW).map(([k, [t]]) => [k, t]), led)}
      <div class="figure">${figLed(led)}</div>
      ${rows([['Kaynak', '12 V'], ['Dirençte', `yaklaşık ${num(12 - +v.replace(',', '.'))}\u00a0V`], [`${n} LED’de`, `yaklaşık ${v}\u00a0V`, 1]])}
      <div class="warn"><b>Dirençsiz bağlanmaz</b>Direnç olmazsa akım çok artar, LED yanar.</div>
      <h3>Direnç nasıl bulunur?</h3>
      <div class="formula">R = (U<sub>kaynak</sub> − U<sub>LED</sub>) ÷ I</div>
      <p>Örnek: 5 V kaynak, 2 V’luk kırmızı LED, 20 mA akım.<br>R = (5 − 2) ÷ 0,02 = <b>150 Ω</b></p>
      <h3>5 V için ön dirençler</h3>
      <div class="tbl-wrap"><table class="tbl"><tr><th>Renk</th><th>Gerilim</th><th>20 mA</th><th>10 mA</th></tr>${Object.entries(GLOW).map(([k, [t, , x]]) => `<tr class="${k === led ? 'hl' : ''}"><td><b>${t}</b></td><td>${x} V</td><td>${E12[k][0]} Ω</td><td>${E12[k][1]} Ω</td></tr>`).join('')}</table></div>
      <p>Hesaplanan değer satılmıyorsa bir <b>üst</b> standart direnç seçilir. 20 mA parlak, 10 mA daha kısık yanar.</p>
      <p><a class="btn ghost block" href="#/hesapla/led">LED direnci hesaplayıcısı</a></p>`;
    $$('[data-l]', P).forEach((b) => b.addEventListener('click', () => { led = b.dataset.l; draw(`[data-l="${led}"]`); }));
    if (f) $(f, P)?.focus({ preventScroll: true });
  };
  draw();
}

/* ---------- Sağlam mı? ---------- */
const JOBS = [
  { n: 'Sağlam', a: '0.62', b: 'OL', ok: 'Sağlam', good: true, end: 'Bir yönde yaklaşık <b>0,6 V</b>, öbür yönde <b>OL</b>: diyot sağlam.' },
  { n: 'Kısa devre', a: '0.00', b: '0.00', ok: 'Bozuk: kısa devre', end: 'İki yönde de <b>0</b>: akım her yöne geçiyor. Diyodu değiştir.' },
  { n: 'Kopuk', a: 'OL', b: 'OL', ok: 'Bozuk: kopuk', end: 'İki yönde de <b>OL</b>: akım hiç geçmiyor. Diyodu değiştir.' },
  { n: 'LED', led: true, a: '1.85', b: 'OL', ok: 'Sağlam', good: true, end: 'LED’de değer daha büyüktür ve LED <b>hafifçe yanar</b>. Mavi LED’de bazı cihazlar OL gösterebilir.' },
];
const Z = 0.7, X1 = 222, X2 = 298, Y = 130;
function scene(J, k) {
  const rev = k === 4, on = k > 2, sx = (s) => 4 + SOCK[s] * Z, sy = 4 + 284 * Z, top = Y - 46;
  const lead = (d, col, x) => `<path d="${d}" stroke="var(--card-2)" stroke-width="9"/><path d="${d}" stroke="${col}" stroke-width="5" stroke-linecap="round"/><circle cx="${x}" cy="${Y}" r="5" fill="${col}" stroke="#fff" stroke-width="2"/>`;
  const w = !on ? '' : lead(`M${sx('com')} ${sy}C${sx('com')} 264 130 258 170 258H296C320 258 323 246 323 226V${top + 20}C323 ${top - 8} ${X2} ${top - 8} ${X2} ${Y}`, '#4a5358', X2)
    + lead(`M${sx('v')} ${sy}C${sx('v')} 244 160 242 178 242C194 242 196 232 196 216V${top + 20}C196 ${top - 8} ${X1} ${top - 8} ${X1} ${Y}`, '#d93025', X1);
  const lit = J.led && k === 3;
  const part = J.led ? `<path d="M${X1 - 8} ${Y}H252V112M${X2 + 8} ${Y}H268V112" stroke="${LEAD}" stroke-width="4" fill="none"/>${lit ? '<circle cx="260" cy="92" r="30" fill="#ff4436" fill-opacity=".25"/>' : ''}<path d="M241 112V92A19 19 0 0 1 279 92V112Z" fill="${lit ? '#ff6a5c' : '#b53026'}" stroke="#8e1b12"/><rect x="238" y="110" width="44" height="7" rx="2" fill="#a92a20"/>`
    : `<path d="M${X1 - 10} ${Y}H${X2 + 10}" stroke="${LEAD}" stroke-width="4"/>${body(260, Y, rev ? -1 : 1, 48, 26)}`;
  const t = (x, s) => `<text x="${x}" y="158" font-size="14" font-weight="700" text-anchor="middle" fill="currentColor">${s}</text>`;
  const badge = k < 5 ? '' : `<circle cx="260" cy="${J.led ? 46 : 92}" r="16" fill="${J.good ? '#12855a' : '#c0392b'}"/><path transform="translate(0 ${J.led ? 0 : 46})" d="${J.good ? 'M252 46l6 7 11-13' : 'M253 39l14 14M267 39l-14 14'}" stroke="#fff" stroke-width="4"/>`;
  return svg('0 0 330 268', `<g transform="translate(4 4) scale(${Z})" stroke="none">${meter({ dial: k > 1 ? 'test' : 'off', red: 'v', com: true, read: !on ? '' : rev ? J.b : J.a, unit: on && (rev ? J.b : J.a) !== 'OL' ? 'V' : '', hl: k === 2 ? 'dial' : on && k < 5 ? 'disp' : '' })}</g><g stroke="none">${part}${t(X1 - 2, rev ? 'katot' : 'anot')}${t(X2 + 2, rev ? 'anot' : 'katot')}</g>${w}${badge}`, ` role="img" aria-label="${J.n} diyot kontrolü, ${k}. adım"`);
}
const say = (r) => (r === 'OL' ? 'OL' : `${r.replace('.', ',')} V`);
function mountTest(P) {
  let j = 0, k = 1;
  const T = ['Hazırla', 'Kademe', 'Düz ölç', 'Ters ölç', 'Karar'];
  const draw = (f) => {
    const J = JOBS[j], nj = (j + 1) % JOBS.length, last = k === 5;
    const R = ['Enerjiyi kes, bir ucunu sök', 'Diyot testi ▶|', nb(say(J.a)), nb(say(J.b)), `<b>${J.ok}</b>`];
    const TIP = ['!Devrede enerji varken diyot testi yapma.', 'Siyah prob COM, kırmızı prob VΩmA soketinde.', 'Kırmızı prob <b>anotta</b>, siyah prob <b>katotta</b>.', `Diyodu çevirdik: kırmızı prob şimdi <b>katotta</b>. ${J.b === 'OL' ? 'OL, "geçmiyor" demektir.' : 'Burada OL görmeliydik!'}`, J.end];
    const tip = TIP[k - 1], bad = tip[0] === '!' || (last && !J.good);
    P.innerHTML = `<p>Bir örnek seç, adımları izle.</p>${chips('j', JOBS.map((x, i) => [String(i), x.n]), String(j))}
      <div class="figure mt-fig">${scene(J, k)}</div>
      <button class="btn block" data-go>${last ? `Sıradaki: ${JOBS[nj].n}` : 'Sonraki adım'}</button>
      <div class="${bad ? 'warn' : 'tip'} mt-tip dy-tip"><span>${tip.replace(/^!/, '')}</span></div>
      <ol class="kr-rows mt-rows lc-rows" aria-live="polite">${T.map((t, i) => `<li class="${i < k ? (i === k - 1 ? 'now' : 'ok') : ''}"><span>${t}</span><span>${i < k ? R[i] : ''}</span></li>`).join('')}</ol>`;
    $('[data-go]', P).addEventListener('click', () => { if (last) { j = nj; k = 1; } else k++; draw('[data-go]'); });
    $$('[data-j]', P).forEach((b) => b.addEventListener('click', () => { j = +b.dataset.j; k = 1; draw(); }));
    if (f) $(f, P).focus({ preventScroll: true });
  };
  draw();
}
const SUM = `<h3>Kısaca</h3><div class="tbl-wrap"><table class="tbl"><tr><th>Düz</th><th>Ters</th><th>Sonuç</th></tr>
  <tr><td>0,6 V</td><td>OL</td><td><b>Sağlam</b></td></tr><tr><td>0 V</td><td>0 V</td><td>Kısa devre</td></tr><tr><td>OL</td><td>OL</td><td>Kopuk</td></tr></table></div>`;

/* ---------- Alıştırma ---------- */
const NAMES = KIND.map((k) => k[1]);
const ST = ['Sağlam', 'Kısa devre', 'Kopuk'];
const FIXED = [
  ['Diyodun gövdesindeki <b>şerit</b> hangi ucu gösterir?', 'Katot', ['Anot', 'Artı uç', 'Hiçbiri'], 'Şeritli uç katottur (−).'],
  ['LED’in <b>kısa</b> bacağı hangi uçtur?', 'Katot (−)', ['Anot (+)', 'Fark etmez'], 'Uzun bacak anot, kısa bacak katottur.'],
  ['Üzerinde <b>5V1</b> yazıyor. Bu ne demek?', '5,1 V zener', ['51 V zener', '5 A diyot', '1,5 V zener'], 'V harfi virgülün yerini tutar.'],
  ['LED’e neden seri direnç bağlanır?', 'Akımı sınırlamak için', ['Işığı artırmak için', 'Rengini değiştirmek için', 'Ters bağlayabilmek için'], 'Direnç olmazsa akım çok artar, LED yanar.'],
  ['Gerilimi sabit tutmak için hangisi kullanılır?', 'Zener diyot', ['LED', 'Kristal diyot'], 'Zener ters bağlanır ve uçlarındaki gerilimi sabitler.'],
  ['Diyodun <b>P</b> bölgesine bağlı uç hangisidir?', 'Anot', ['Katot', 'Beyz'], 'P bölgesi anot, N bölgesi katottur.'],
  ['<b>Ters polarmada</b> engel bölgesi ne olur?', 'Genişler', ['Daralır', 'Kaybolur'], 'Engel genişlediği için akım geçmez.'],
  ['<b>Doğru polarmada</b> engel bölgesi ne olur?', 'Daralır', ['Genişler', 'Değişmez'], 'Engel daralınca akım geçer.'],
  ['Silisyum diyot iletimdeyken uçlarında yaklaşık kaç volt kalır?', '0,7 V', ['0 V', '5 V', '12 V'], 'Germanyum diyotta yaklaşık 0,3 V kalır.'],
  ['12 V pil, <b>doğru polarmalı</b> silisyum diyot ve lamba seri bağlı. Lambaya kaç volt kalır?', '11,3 V', ['12 V', '0,7 V', '12,7 V'], '12 − 0,7 = 11,3 V.'],
  ['5V1 zenerli devrede giriş 12 V’tan 15 V’a çıktı. Çıkış ne olur?', '5,1 V’ta kalır', ['15 V olur', '8,1 V olur', '3 V artar'], 'Fazla gerilim dirençte düşer.'],
  ['5V1 zenerli devrenin girişine <b>4 V</b> verildi. Çıkış kaç volttur?', '4 V', ['5,1 V', '0 V', '9,1 V'], 'Giriş zener geriliminden düşük, sabitleme olmaz.'],
  ['Zenere neden seri direnç bağlanır?', 'Akımı sınırlamak için', ['Zener gerilimini artırmak için', 'Zeneri doğru polarmak için'], 'Direnç olmazsa zener yanar.'],
  ['Devrede diyoda <b>400 V</b> ters gerilim geliyor. Hangisi kullanılır?', '1N4007', ['1N4001', 'İkisi de olur'], '1N4007 1000 V’a, 1N4001 yalnız 50 V’a dayanır.'],
  ['1N4001’den en çok kaç amper geçirilebilir?', '1 A', ['5 A', '10 A', '50 A'], 'Bu değer aşılırsa diyot bozulur.'],
  ['Diyot testinde ekranda <b>OL</b> yazıyor. Ne demek?', 'Akım geçmiyor', ['Diyot çok ısındı', 'Pil bitti', 'Akım çok yüksek'], 'Ters yönde OL görünmesi normaldir.'],
];
const READS = [['0,58 V', 'OL', 0], ['0,65 V', 'OL', 0], ['0 V', '0 V', 1], ['OL', 'OL', 2]];
const EXP = ['Bir yönde geçiriyor, öbür yönde geçirmiyor.', 'İki yönde de geçiriyor.', 'İki yönde de geçirmiyor.'];
let deck = [];
function nextQ() {
  if (!deck.length) {
    deck = shuffle([...FIXED,
      ...KIND.flatMap(([k, n, d]) => [['Bu hangi diyot?', n, NAMES.filter((x) => x !== n), d, `<div class="rk-pic hs-q">${symPic(k, 'Sorulan diyot')}</div>`],
        ['Bu hangi diyodun sembolü?', n, NAMES.filter((x) => x !== n), { diyot: 'Ucunda düz çizgi vardır.', zener: 'Çizginin uçları kıvrıktır.', led: 'Dışarı çıkan oklar ışığı gösterir.' }[k], `<div class="hs-q hs-sym">${sym(k, 'Sorulan sembol')}</div>`]]),
      ...[true, false].map((f) => ['Lamba yanar mı?', f ? 'Yanar' : 'Yanmaz', [f ? 'Yanmaz' : 'Yanar'], f ? 'Anot artıya bakıyor, diyot iletir.' : 'Anot eksiye bakıyor, diyot geçirmez.', `<div class="figure">${figLamp(f, true)}</div>`]),
      ...['5', '9'].map((v) => ['Voltmetre kaç volt gösterir?', `${v},1 V`, ['12 V', '0,7 V', '0 V'], `Zenerin üstünde ${v}V1 yazıyor. Uçlarında ${v},1 V kalır.`, `<div class="figure">${figZen(v, true)}</div>`]),
      ...READS.map(([a, b, r]) => [`Diyot testi: düz <b>${nb(a)}</b>, ters <b>${nb(b)}</b>. Diyot nasıl?`, ST[r], ST.filter((x) => x !== ST[r]), EXP[r]])]);
  }
  const [q, right, wrong, exp, f = ''] = deck.pop();
  return { html: `<p class="q-text">${q}</p>${f}`, opts: shuffle([right, ...wrong]), right, exp };
}

export const DIODE_TOPIC = {
  id: 'diyot', title: 'Diyot ve LED', short: 'Çeşitleri, çalışması, zener, LED, multimetreyle kontrol',
  html: `
    <div class="seg bb-tabs dy-tabs" role="tablist" aria-label="Sayfa bölümleri">
      <button role="tab" data-t="tani">Tanı</button><button role="tab" data-t="calis">Çalışma</button><button role="tab" data-t="zener" data-full="Zener diyot">Zener</button><button role="tab" data-t="led">LED</button><button role="tab" data-t="test">Sağlam mı?</button><button role="tab" data-t="soru">Alıştırma</button>
    </div>
    <section data-p="tani">${TANI}</section>
    <section data-p="calis"><div id="dyA"></div></section>
    <section data-p="zener"><div id="dyZ"></div></section>
    <section data-p="led"><div id="dyL"></div></section>
    <section data-p="test"><div id="dyB"></div>${SUM}</section>
    <section data-p="soru"><div id="dyQ"></div></section>`,
  mount: (el) => { mountInside($('#dyA', el)); mountZener($('#dyZ', el)); mountLed($('#dyL', el)); mountTest($('#dyB', el)); mountMcq($('#dyQ', el), nextQ); mountTabs(el); },
};

// Test soruları da kullanır
export { chips, rows, nb, say, figLamp, figZen, scene as diodeScene, JOBS as DIODE_JOBS };
// 7. birim föyleri de kullanır
export { D, BAT, Rs };
