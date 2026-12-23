// Gerilim regülatörleri: bacaklar, dört regüle devresi, çıkış ve ısı hesabı
import { $, $$, si, num, shuffle } from './util.js';
import { svg, label, zigH, mountTabs, mountMcq } from './topics-b6.js';
import { chips, rows, nb } from './topics-diode.js';
import { dot } from './topics-sym.js';

const pick = (a) => a[Math.floor(Math.random() * a.length)];
const r3 = (v) => +v.toPrecision(3);
const V = (v, neg) => (neg && v ? '−' : '') + si(r3(v), 'V');

/* ---------- Tanı: TO-220 kılıf ---------- */
const CHIP = {
  7805: { pins: ['Giriş', 'GND', 'Çıkış'], t: 'Çıkışı <b>+5 V</b>, sabittir. 78 artı, 05 ise 5 volt demektir.' },
  7905: { pins: ['GND', 'Giriş', 'Çıkış'], t: 'Çıkışı <b>−5 V</b>, sabittir. 79 eksi, 05 ise 5 volt demektir.' },
  LM317: { pins: ['ADJ', 'Çıkış', 'Giriş'], t: 'Çıkışı <b>+1,25 V ile +37 V</b> arasında ayarlanır.' },
  LM337: { pins: ['ADJ', 'Giriş', 'Çıkış'], t: 'Çıkışı <b>−1,25 V ile −37 V</b> arasında ayarlanır.' },
  AMS1117: { pins: ['GND', 'Çıkış', 'Giriş'], t: '<b>LDO</b> regülatördür. Çıkışı sabittir, örneğin AMS1117-3.3 <b>+3,3 V</b> verir. Girişin çıkıştan yaklaşık <b>1 V</b> büyük olması yeter.' },
  LM2596: { pins: ['Giriş', 'Çıkış', 'GND', 'FB', 'ON/OFF'], t: '<b>Düşürücü</b> (anahtarlamalı) regülatördür. Az ısınır, <b>3 A</b>’e kadar akım verir. Çoğunlukla hazır modül olarak kullanılır.' },
  MT3608: { pkg: 'sot', pins: ['SW', 'GND', 'FB', 'EN', 'Giriş', 'NC'], t: '<b>Yükseltici</b> (anahtarlamalı) regülatördür. Gerilimi yükseltir: 3,7 V → 5 V. Çok küçüktür, çoğunlukla hazır modül olarak kullanılır.' },
};
const BASE = ['7805', '7905', 'LM317', 'LM337'];
// ask: bacak adları yerine soru işareti (yalnız 3 bacaklı TO-220)
const LEG = (x, y0, y1) => `<path d="M${x} ${y0}V${y1}" stroke="#5e666b" stroke-width="9"/><path d="M${x} ${y0}V${y1}" stroke="#c3cacf" stroke-width="6"/>`;
const pinPic = (n, ask) => {
  const c = CHIP[n], p = c.pins, al = `aria-label="${n}, önden görünüş${ask ? '' : `. Bacaklar: ${p.map((t, i) => `${i + 1} ${t}`).join(', ')}`}"`;
  if (c.pkg === 'sot') { // SOT-23-6: alt sıra 1-2-3, üst sıra 6-5-4
    const X = [72, 120, 168];
    return `<svg viewBox="0 0 240 208" fill="none" role="img" ${al}>${X.map((x) => LEG(x, 54, 78) + LEG(x, 130, 154)).join('')}
    <rect x="52" y="74" width="136" height="60" rx="4" fill="#2c3033" stroke="#121415"/><circle cx="62" cy="124" r="4" fill="#cfd6da"/>
    <g font-weight="800" text-anchor="middle"><text x="120" y="110" font-size="17" fill="#fff">${n}</text>
    <g font-size="12" fill="#cfd6da">${X.map((x, i) => `<text x="${x}" y="93">${6 - i}</text><text x="${x}" y="129">${i + 1}</text>`).join('')}</g>
    <g font-size="14" fill="#23282b">${X.map((x, i) => `<text x="${x}" y="44">${p[5 - i]}</text><text x="${x}" y="174">${p[i]}</text>`).join('')}</g>
    <text x="120" y="200" font-size="12" font-weight="600" fill="#5e666b">gerçekte yaklaşık 3 mm</text></g></svg>`;
  }
  const X = p.length === 5 ? [66, 93, 120, 147, 174] : [76, 120, 164], L = p.length === 5 ? X : [66, 120, 174];
  return `<svg viewBox="0 0 240 208" fill="none" role="img" ${al}>
  ${X.map((x) => LEG(x, 112, 164)).join('')}
  <path d="M54 6H186V52H54Z" fill="#b9c1c6" stroke="#5e666b" stroke-width="1.500"/><circle cx="120" cy="27" r="11" fill="#f7f5ef" stroke="#5e666b" stroke-width="1.500"/><rect x="50" y="48" width="140" height="68" rx="3" fill="#2c3033" stroke="#121415"/>
  <g font-weight="800" text-anchor="middle"><text x="120" y="82" font-size="${n.length > 5 ? 21 : 25}" fill="#fff">${n}</text><g font-size="14" fill="#cfd6da">${X.map((x, i) => `<text x="${x}" y="108">${i + 1}</text>`).join('')}</g>
  <g font-size="${p.length === 5 ? 13 : 15}" fill="#23282b">${L.map((x, i) => `<text x="${x}" y="${p.length === 5 && i % 2 ? 202 : 186}">${ask ? '?' : p[i]}</text>`).join('')}</g></g></svg>`;
};
function mountPins(P) {
  let k = '7805';
  const draw = (f) => {
    P.innerHTML = `<p><b>Regülatör</b>, giriş gerilimi ya da yük değişse bile çıkış gerilimini <b>sabit</b> tutan devre katıdır. Bu işleme <b>regülasyon</b> denir. Doğrultma ve filtreden sonra gelir.</p><p>Regülasyon <b>zener diyot</b>, <b>transistör</b>, <b>regülatör entegresi</b> ya da <b>anahtarlamalı güç kaynağı (SMPS)</b> ile yapılır.</p>
      ${chips('n', Object.keys(CHIP).map((n) => [n, n]), k)}
      <div class="rk-pic rg-pic">${pinPic(k)}</div><div class="note" aria-live="polite"><b>${k}</b>${CHIP[k].t}</div>`;
    $$('[data-n]', P).forEach((b) => b.addEventListener('click', () => { k = b.dataset.n; draw(1); }));
    if (f) $(`[data-n="${k}"]`, P).focus({ preventScroll: true });
  };
  draw();
}
const cap = (x, y) => `<path d="M${x} ${y}v12M${x - 10} ${y + 12}h20M${x - 10} ${y + 18}h20M${x} ${y + 18}v55"/>`;
const FIG_CAP = svg('0 0 320 160', `<rect x="115" y="24" width="90" height="46" rx="4" fill="var(--card-2)"/>${label(160, 53, '7805', 17)}<path d="M24 47H115M205 47H296M160 70V120M24 120H296"/><circle cx="20" cy="47" r="4"/><circle cx="300" cy="47" r="4"/>${cap(60, 47)}${cap(232, 47)}${label(20, 32, 'Giriş', 14)}${label(298, 32, '+5 V', 14)}${label(64, 142, '0,33 µF', 14)}${label(236, 142, '0,1 µF', 14)}`, ' role="img" aria-label="7805: girişte 0,33 mikrofarad, çıkışta 0,1 mikrofarad kondansatör"');
const TANI = `<h3>Adından oku</h3><div class="tbl-wrap"><table class="tbl"><tr><th>Yazan</th><th>Çıkış</th></tr>
    <tr><td><b>78</b>12</td><td>+12 V (78: artı). 78xx serisi +5 V ile +24 V arası sabit çıkış verir.</td></tr><tr><td><b>79</b>12</td><td>−12 V (79: eksi)</td></tr><tr><td><b>LM317</b></td><td>Ayarlı, artı</td></tr><tr><td><b>LM337</b></td><td>Ayarlı, eksi</td></tr></table></div>
  <div class="warn"><b>Bacakları farklı!</b>7805 ile 7905'in, LM317 ile LM337'nin bacak sırası aynı değildir. Yanlış takılan regülatör yanar.</div>
  <ul><li>78xx girişi, çıkıştan <b>en az 2 V büyük</b> olmalıdır.</li><li>Çıkış akımı en fazla yaklaşık <b>1 A</b>'dir.</li></ul>
  <details class="fold"><summary>Ek bilgi: kondansatörler</summary><div class="figure">${FIG_CAP}</div><p>Kondansatörler çıkışın titremesini önler. Entegreye yakın takılır.</p></details>`;

/* ---------- Çalıştır: devreler ---------- */
// Yatay bobin: 4 tümsek, 56 genişlik (path devamı)
const coilH = (x, y) => `M${x} ${y}${'a7 7 0 0 1 14 0'.repeat(4)}`;
const load = (x, y) => `<path d="M${x} ${y}l8 5l-16 10l16 10l-16 10l16 10l-16 10l8 5"/>`;
const zen = (x, y) => `<g transform="translate(${x} ${y}) rotate(-90) scale(.8)"><path d="M-13 -15L13 0L-13 15Z" fill="var(--card-2)"/><path d="M6 -21L13 -15V15L20 21" stroke-width="4"/></g>`;
const ends = (vin, out, b, neg) => `<circle cx="16" cy="50" r="4"/><circle cx="16" cy="${b}" r="4"/><path d="M20 ${b}H282V${b / 2 + 55}M282 50V${b / 2 - 5}"/><circle cx="282" cy="${b / 2 + 25}" r="30" fill="var(--card-2)"/>${label(282, b / 2 + 30, out, String(out).length > 6 ? 13 : 15)}${label(8, 34, vin, 16, 'start')}${label(16, b - 12, neg ? '+' : '−', 17)}`;
const box = (n, pins) => `<rect x="108" y="26" width="94" height="48" rx="4" fill="var(--card-2)"/>${label(155, 57, n, 17)}<path d="M20 50H108M202 50H282"/>${label(100, 42, pins[0], 13, 'end')}${label(147, 91, pins[1], 13, 'end')}${label(210, 42, pins[2], 13, 'start')}`;
const pinNo = (n) => ['Giriş', /LM/.test(n) ? 'ADJ' : 'GND', 'Çıkış'].map((p) => CHIP[n.replace(/^(7[89])\d\d$/, '$105')].pins.indexOf(p) + 1);
// o: in, out (metin), pot (Ω), name, z (zener yazısı)
const FIG = {
  zener: (o) => svg('0 0 320 180', `<path d="M20 50H62"/><path d="${zigH(62, 50)}"/><path d="M122 50H282M180 50V94M180 115V160"/>${label(92, 30, 'R', 16)}${label(92, 80, '220 Ω', 15)}${zen(180, 105)}${label(158, 111, o.z || '5V1', 15, 'end')}${ends(o.in, o.out, 160)}`, ` role="img" aria-label="Direnç ve ters bağlı zener. Giriş ${o.in}, çıkış ${o.out}"`),
  seri: (o) => svg('0 0 320 196', `<path d="M20 50H124L139 66M161 66L176 50H282M150 66V112M72 50V112H78M138 112H150V134M150 155V176"/><path d="M134 66H166" stroke-width="4.500"/><path d="M176 50L165 54L172 61Z" fill="currentColor"/><circle cx="150" cy="58" r="27"/><path d="${zigH(78, 112)}"/>${label(150, 22, 'T1', 16)}${label(100, 142, '1 kΩ', 15)}${zen(150, 145)}${label(172, 151, o.z || '12 V', 15, 'start')}${ends(o.in, o.out, 176)}`, ` role="img" aria-label="Transistörlü seri regüle: transistör yüke seri, bazında ${o.z || '12 V'} zener. Giriş ${o.in}, çıkış ${o.out}"`),
  xx: (o) => svg('0 0 320 180', `${box(o.name, o.ask ? ['', '', ''] : pinNo(o.name))}<path d="M155 74V160"/>${ends(o.in, o.out, 160, /^79/.test(o.name))}`, ` role="img" aria-label="${o.name} devresi. Giriş ${o.in}, çıkış ${o.out}"`),
  lm: (o) => svg('0 0 320 214', `${box(o.name, o.ask ? ['', '', ''] : pinNo(o.name))}<path d="M226 50V54M226 114V122M155 74V118H226M226 182V194"/>${load(226, 54)}${load(226, 122)}<path d="M248 168L206 138M206 138L217 139M206 138L211 148" stroke-width="2"/>${label(212, 104, o.r1 || '240 Ω', 14, 'end')}${label(200, 164, o.pot, 14, 'end')}${ends(o.in, o.out, 194, o.name === 'LM337')}`, ` role="img" aria-label="${o.name} devresi, R1 240 ohm, potansiyometre ${o.pot}. Giriş ${o.in}, çıkış ${o.out}"`),
  ldo: (o) => FIG.xx(o),
  buck: (o) => svg('0 0 320 200', `<rect x="70" y="26" width="80" height="48" rx="4" fill="var(--card-2)"/>${label(110, 56, 'LM2596', 14)}<path d="M20 50H70M150 50H170${coilH(170, 50)}H282M160 50V104M160 120V180M110 74V180M250 50V14H135V26"/>
    <path d="M150 120H170L160 104Z" fill="var(--card-2)"/><path d="M150 104H170" stroke-width="3.500"/>${dot(160, 50)}${dot(250, 50)}${dot(160, 180)}${dot(110, 180)}
    ${label(66, 42, '1', 13, 'end')}${label(154, 42, '2', 13, 'start')}${label(104, 92, '3', 13, 'end')}${label(129, 20, '4', 13, 'end')}${label(256, 34, 'FB', 13, 'start')}${label(198, 34, 'L', 15)}${label(176, 118, 'D', 15, 'start')}${ends(o.in, o.out, 180)}`, ` role="img" aria-label="LM2596 düşürücü devresi: entegre, bobin ve diyot. Giriş ${o.in}, çıkış ${o.out}"`),
  boost: (o) => svg('0 0 320 200', `<path d="M20 50H70${coilH(70, 50)}H166M184 50H282M150 50V96M40 50V118H100M150 140V180M240 50V118H200"/><rect x="100" y="96" width="100" height="44" rx="4" fill="var(--card-2)"/>${label(150, 124, 'MT3608', 14)}
    <path d="M166 40V60L184 50Z" fill="var(--card-2)"/><path d="M184 40V60" stroke-width="3.500"/>${dot(40, 50)}${dot(150, 50)}${dot(240, 50)}${dot(150, 180)}
    ${label(156, 90, '1', 13, 'start')}${label(94, 112, '5', 13, 'end')}${label(156, 158, '2', 13, 'start')}${label(206, 112, '3', 13, 'start')}${label(98, 34, 'L', 15)}${label(175, 32, 'D', 15)}${ends(o.in, o.out, 180)}`, ` role="img" aria-label="MT3608 yükseltici devresi: bobin, entegre ve diyot. Giriş ${o.in}, çıkış ${o.out}"`),
};
const lmOut = (r2) => 1.25 * (1 + r2 / 240);
const CK = {
  zener: { n: 'Zener', hi: 5.1, need: 5.1, tip: 'Fazla gerilimi <b>direnç</b> alır. Yalnız küçük akımlar için uygundur.', loss: 'Dirençte' },
  seri: { n: 'Transistörlü', hi: 11.3, need: 12, tip: 'Zener beyzi 12 V\'ta tutar. Çıkış <b>0,7 V</b> daha azdır. Yük akımını transistör taşır.', loss: 'Transistörde' },
  xx: { n: '78xx / 79xx', need: 7, hi: 5, tip: 'Fazla gerilim entegrede <b>ısıya</b> dönüşür.', loss: 'Entegrede' },
  lm: { n: 'LM317 / LM337', tip: 'Potansiyometrenin değeri artınca çıkış gerilimi <b>büyür</b>.', loss: 'Entegrede' },
  ldo: { n: 'AMS1117', chip: 'AMS1117', hi: 3.3, need: 4.4, max: 12, v0: 5, tip: 'LDO’dur: girişin çıkıştan yaklaşık <b>1 V</b> büyük olması yeter. Fazla gerilim yine <b>ısıya</b> dönüşür.', loss: 'Entegrede' },
  buck: { n: 'LM2596', chip: 'LM2596', hi: 5, need: 6.5, sw: 'Düşürücü', tip: 'Anahtarlamalıdır: fazla gerilim ısıya dönüşmez, <b>az ısınır</b>. Çıkış, modüldeki potansiyometreyle ayarlanır.' },
  boost: { n: 'MT3608', chip: 'MT3608', hi: 5, min: 2, max: 6, step: 0.1, v0: 3.7, sw: 'Yükseltici', tip: 'Girişten <b>büyük</b> bir çıkış verir. Örneğin 3,7 V’luk pilden 5 V elde edilir.' },
};
function mountRun(P) {
  let k = 'xx', vin = 12, pot = 720;
  const nm = { xx: '7805', lm: 'LM317' };
  const upd = () => {
    const c = CK[k], hi = k === 'lm' ? lmOut(pot) : c.hi, need = k === 'lm' ? hi + 3 : c.need, neg = nm[k] === '7905' || nm[k] === 'LM337';
    const up = k === 'boost', ok = up ? vin < hi : vin >= need - 1e-9;
    const out = ok ? hi : up ? r3(vin - 0.4) : Math.max(0, k === 'seri' ? vin - 0.7 : k === 'zener' ? vin : vin - (need - hi));
    $('.figure', P).innerHTML = FIG[k]({ in: V(vin, neg), out: V(out, neg), name: nm[k] || c.chip, pot: si(pot, 'Ω') });
    const bad = up ? '<b>Giriş çıkıştan büyük.</b> Yükseltici gerilimi düşüremez, çıkış girişe yakın kalır.' : `<b>Giriş yetersiz.</b> Çıkış düştü. Giriş en az ${nb(V(need, neg))} olmalı.`;
    $('#rgO', P).innerHTML = `${rows([['Giriş', V(vin, neg)], c.sw ? ['Tür', c.sw] : [c.loss, V(r3(vin - out), neg)], ['Çıkış', nb(V(out, neg)), 1]])}
      <div class="${ok ? 'note' : 'warn'} os-say"><span>${ok ? `<b>Çıkış sabit.</b> ${c.tip}` : bad}</span></div>`;
    $('#rgV', P).textContent = V(vin, neg);
    if (k === 'lm') $('#rgP', P).textContent = si(pot, 'Ω');
  };
  const draw = (f) => {
    P.innerHTML = `<p>Girişi değiştir, çıkışa bak.</p>${chips('k', Object.entries(CK).map(([a, c]) => [a, c.n]), k)}
      ${nm[k] ? `<div class="rg-sub">${chips('m', (k === 'xx' ? ['7805', '7905'] : ['LM317', 'LM337']).map((n) => [n, n]), nm[k])}</div>` : ''}
      <div class="figure"></div>
      <label class="field"><span class="lbl">Giriş gerilimi: <b id="rgV"></b></span><input type="range" id="rgI" min="${CK[k].min || 3}" max="${CK[k].max || 20}" step="${CK[k].step || 1}" value="${vin}"></label>
      ${k === 'lm' ? `<label class="field"><span class="lbl">Potansiyometre: <b id="rgP"></b></span><input type="range" id="rgR" min="0" max="1000" step="20" value="${pot}"></label>` : ''}
      <div id="rgO" aria-live="polite"></div>`;
    upd();
    $('#rgI', P).addEventListener('input', (e) => { vin = +e.target.value; upd(); });
    $('#rgR', P)?.addEventListener('input', (e) => { pot = +e.target.value; upd(); });
    $$('[data-k]', P).forEach((b) => b.addEventListener('click', () => { k = b.dataset.k; vin = CK[k].v0 || (k === 'seri' ? 16 : 12); draw(`[data-k=${k}]`); }));
    $$('[data-m]', P).forEach((b) => b.addEventListener('click', () => { nm[k] = b.dataset.m; draw(`[data-m="${nm[k]}"]`); }));
    if (f) $(f, P).focus({ preventScroll: true });
  };
  draw();
}

/* ---------- Hesapla ---------- */
const mkS = () => { const z = pick([5.1, 6.2, 9.1, 12, 15]); return { z, in: Math.ceil(z) + pick([3, 4, 5]), out: r3(z - 0.7) }; };
const mkL = () => { const r = pick([240, 360, 480, 720, 960]); return { r, q: r / 240, out: lmOut(r) }; };
const HEAT = [];
for (const u of [5, 9, 12]) for (const d of [3, 4, 7, 10]) for (const i of [0.1, 0.2, 0.5, 1]) if (d * i <= 0.5 || d * i > 1) HEAT.push({ u, in: u + d, i, p: r3(d * i) });
const JOB = {
  seri: { n: 'Transistörlü', f: 'U<sub>çıkış</sub> = U<sub>zener</sub> − 0,7', make: mkS, q: 'Çıkış gerilimi kaç volt?', fig: (s) => FIG.seri({ in: V(s.in), out: '?', z: V(s.z) }),
    rows: (s) => [['Zener', V(s.z), 'Zener, transistörün <b>beyzini</b> sabit tutar.'], ['U<sub>BE</sub>', '0,7 V', 'Beyz ile emiter arasında yaklaşık <b>0,7 V</b> düşer.'], ['Çıkış', `${num(s.z)} − 0,7 = ${nb(V(s.out))}`, `Geri kalan ${V(r3(s.in - s.out))} <b>transistörde</b> kalır.`]] },
  lm: { n: 'LM317', f: 'U<sub>çıkış</sub> = 1,25 × (1 + R2/R1)', make: mkL, q: 'Çıkış gerilimi kaç volt?', fig: (s) => FIG.lm({ name: 'LM317', in: '15 V', out: '?', pot: `${s.r} Ω` }),
    rows: (s) => [['R2 / R1', `${s.r} / 240 = ${num(s.q)}`, 'R2 potansiyometredir, R1 çoğunlukla <b>240 Ω</b> seçilir.'], ['+ 1', `1 + ${num(s.q)} = ${num(1 + s.q)}`, 'Bölmenin sonucuna <b>1 eklenir</b>.'], ['Çıkış', `1,25 × ${num(1 + s.q)} = ${nb(V(s.out))}`, '1,25 V, entegrenin <b>değişmeyen</b> iç gerilimidir.']] },
  isi: { n: 'Isınma', f: 'P = (U<sub>giriş</sub> − U<sub>çıkış</sub>) × I', make: () => pick(HEAT), q: 'Entegre kaç watt ısınır?', fig: (s) => FIG.xx({ name: `78${String(s.u).padStart(2, '0')}`, in: V(s.in), out: V(s.u) }),
    rows: (s) => [['Akım', nb(si(s.i, 'A')), 'Yükün çektiği akım entegreden geçer.'], ['Fark', `${s.in} − ${s.u} = ${nb(V(s.in - s.u))}`, 'Bu gerilim <b>entegrede</b> kalır.'], ['Güç', `${s.in - s.u} × ${num(s.i)} = ${nb(si(s.p, 'W'))}`, 'Gerilim farkı ile akım <b>çarpılır</b>.'], ['Soğutucu', s.p > 1 ? 'Gerekir' : 'Gerekmez', s.p > 1 ? '1 W\'tan fazla ısıda <b>soğutucu takılır</b>.' : 'Isı az. 1 W\'ı geçerse soğutucu takılır.']] },
};
function mountCalc(P) {
  let j = 'seri', s = { z: 12, in: 16, out: 11.3 }, n = 1;
  const draw = (f) => {
    const J = JOB[j], R = J.rows(s), last = n === R.length;
    P.innerHTML = `${chips('j', Object.entries(JOB).map(([a, b]) => [a, b.n]), j)}<p><b>${J.q}</b></p><div class="formula rg-f">${J.f}</div><div class="figure">${J.fig(s)}</div>
      <button class="btn block" data-go>${last ? 'Yeni örnek' : 'Sonraki adım'}</button><div class="tip dy-tip"><span>${R[n - 1][2]}</span></div>
      <ol class="kr-rows mt-rows bj-rows" aria-live="polite">${R.map(([a, b], i) => `<li class="${i < n ? (i === n - 1 ? 'now' : 'ok') : ''}"><span>${a}</span><span>${i < n ? b : ''}</span></li>`).join('')}</ol>`;
    $$('[data-j]', P).forEach((b) => b.addEventListener('click', () => { j = b.dataset.j; s = JOB[j].make(); n = 1; draw(`[data-j=${j}]`); }));
    $('[data-go]', P).addEventListener('click', () => { if (last) { const o = JSON.stringify(s); do s = J.make(); while (JSON.stringify(s) === o); n = 1; } else n++; draw('[data-go]'); });
    if (f) $(f, P).focus({ preventScroll: true });
  };
  draw();
}
const CALC = `<details class="fold"><summary>Ek bilgi: zenerin seri direnci</summary><div class="formula">R = (U<sub>giriş</sub> − U<sub>zener</sub>) / (I<sub>zener</sub> + I<sub>yük</sub>)</div><p>Giriş 12 V, zener 5,1 V, zener akımı 10 mA, yük akımı 20 mA ise R = 6,9 / 0,03 = 230 Ω. En yakın standart değer <b>220 Ω</b> seçilir.</p></details>
  <p><a class="btn ghost block" href="#/hesapla/regulator">Regülatör hesaplayıcısını aç</a></p>`;

/* ---------- Alıştırma ---------- */
const fig = (f) => `<div class="figure">${f}</div>`;
const wr = (r, l) => [...new Set(l)].filter((x) => x !== r).slice(0, 3);
const ASK = {
  ad: () => { const n = pick([5, 9, 12, 15]), neg = Math.random() < 0.5, nm = `${neg ? '79' : '78'}${String(n).padStart(2, '0')}`, r = `${neg ? '−' : '+'}${n} V`; return [`${nm} çıkışında kaç volt verir?`, r, [`${neg ? '+' : '−'}${n} V`, `${neg ? '−' : '+'}${n * 2} V`, neg ? '−7,9 V' : '+7,8 V'], `${neg ? '79 eksi' : '78 artı'} demektir, son iki rakam ${n} volttur.`]; },
  bac: () => { const n = pick(BASE), i = pick([0, 1, 2]), r = CHIP[n].pins[i]; return [`${n} entegresinin ${i + 1} numaralı bacağı nedir?`, r, ['Giriş', 'Çıkış', /LM/.test(n) ? 'ADJ' : 'GND'].filter((x) => x !== r), `${n}: ${CHIP[n].pins.map((p, q) => `${q + 1} ${p}`).join(', ')}.`, `<div class="rk-pic rg-pic">${pinPic(n, true)}</div>`]; },
  ser: () => { const s = mkS(), r = V(s.out); return ['Çıkış kaç volt?', r, wr(r, [V(s.z), V(s.in), V(r3(s.z + 0.7))]), `${num(s.z)} − 0,7 = ${r}`, fig(JOB.seri.fig(s))]; },
  lm: () => { const s = mkL(), r = V(s.out); return ['Çıkış kaç volt?', r, wr(r, [V(1.25 * s.q), V(s.out * 2), '1,25 V', '15 V']), `1,25 × (1 + ${s.r} / 240) = ${r}`, fig(JOB.lm.fig(s))]; },
  isi: () => { const s = pick(HEAT), r = si(s.p, 'W'); return [`Yük ${si(s.i, 'A')} çekiyor. Entegrede kaç watt ısı oluşur?`, r, wr(r, [si(r3(s.in * s.i), 'W'), si(r3(s.u * s.i), 'W'), si(r3(s.p * 2), 'W'), si(r3(s.p * 10), 'W')]), `(${s.in} − ${s.u}) × ${num(s.i)} = ${r}`, fig(JOB.isi.fig(s))]; },
  en: () => { const u = pick([5, 9, 12]); return [`78${String(u).padStart(2, '0')} için giriş en az kaç volt olmalıdır?`, `${u + 2} V`, [`${u} V`, `${u - 2} V`, `${u * 3} V`], 'Giriş, çıkıştan en az 2 V büyük olmalıdır.']; },
};
const FIXED = [
  ['Regülatörün görevi nedir?', 'Çıkış gerilimini sabit tutmak', ['AC\'yi DC\'ye çevirmek', 'Gerilimi yükseltmek', 'Akımı ölçmek'], 'Giriş ya da yük değişse de çıkış değişmez.'],
  ['Zener regüle devresinde zener nasıl bağlanır?', 'Yüke paralel ve ters', ['Yüke seri ve düz', 'Yüke paralel ve düz'], 'Katodu artıya bakar, gerilimi sabit tutar.'],
  ['Transistörlü seri regülede yük akımını hangi eleman taşır?', 'Transistör', ['Zener', 'Beyz direnci'], 'Zener yalnız beyzi sabit tutar.'],
  ['LM317 devresinde potansiyometre ne yapar?', 'Çıkış gerilimini ayarlar', ['Girişi doğrultur', 'Dalgalanmayı süzer', 'Kısa devreyi önler'], 'R2 büyüdükçe çıkış artar.'],
  ['Gerilimi belirli bir değerde sabit tutma işlemine ne denir?', 'Regülasyon', ['Doğrultma', 'Filtreleme', 'Yükseltme'], 'Bu işi yapan devre katına regülatör denir.'],
  ['7805 entegresinin çıkışı kaç volttur?', '+5 V', ['−5 V', '+78 V', '+7,8 V'], '78 artı demektir, 05 ise 5 volttur.'],
  ['Negatif sabit çıkış için hangi seri kullanılır?', '79xx', ['78xx', 'LM317'], '79 eksi demektir.'],
  ['Ayarlı negatif çıkış için hangi entegre kullanılır?', 'LM337', ['LM317', '7805', '7905'], 'LM317 ayarlı artı, LM337 ayarlı eksi çıkış verir.'],
  ['Transistörlü seri regülede referans gerilimini hangi eleman verir?', 'Zener diyot', ['Transistör', 'Yük direnci', 'Kondansatör'], 'Zener beyzi sabit tutar, transistör yük akımını taşır.'],
  ['Entegrede 3 W ısı oluşuyor. Ne yapılmalı?', 'Soğutucu takılmalı', ['Giriş gerilimi artırılmalı', 'Bir şey gerekmez'], '1 W\'tan fazla ısıda soğutucu takılır.'],
];
let deck = [];
function nextQ() {
  if (!deck.length) deck = shuffle([...FIXED.map((x) => () => x), ...['ad', 'ad', 'bac', 'bac', 'bac', 'ser', 'ser', 'lm', 'lm', 'isi', 'isi', 'en'].map((k) => ASK[k])]);
  const [q, right, wrong, exp, f = ''] = deck.pop()();
  return { html: `<p class="q-text">${q}</p>${f}`, opts: shuffle([right, ...wrong]), right, exp };
}

export const REG_TOPIC = {
  id: 'regulator', title: 'Gerilim Regülatörleri', short: 'Zener, transistörlü, 78xx, LM317, ısı hesabı',
  html: `
    <div class="seg bb-tabs dy-tabs" role="tablist" aria-label="Sayfa bölümleri">
      <button role="tab" data-t="tani">Tanı</button><button role="tab" data-t="run">Devrede</button><button role="tab" data-t="hes">Hesapla</button><button role="tab" data-t="soru">Alıştırma</button>
    </div>
    <section data-p="tani"><div id="rgA"></div>${TANI}<p class="small"><a href="#/konu/dogrultma">Doğrultma ve Filtre konusuna git</a></p></section>
    <section data-p="run"><div id="rgB"></div><p class="small"><a href="#/konu/transistor">Transistör konusuna git</a></p></section>
    <section data-p="hes"><div id="rgC"></div>${CALC}</section>
    <section data-p="soru"><div id="rgQ"></div></section>`,
  mount: (el) => { mountPins($('#rgA', el)); mountRun($('#rgB', el)); mountCalc($('#rgC', el)); mountMcq($('#rgQ', el), nextQ); mountTabs(el); },
};

// Test soruları da kullanır
export { FIG as figReg, pinPic };
