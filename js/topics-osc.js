// Osiloskop: düğmeler, ölçek ayarı, kare sayarak ölçme, alıştırma
import { $, $$, si, num, shuffle } from './util.js';
import { svg, mountTabs, mountMcq } from './topics-b6.js';
import { chips, nb } from './topics-diode.js';
import { frac } from './topics-cap.js';

const pick = (a) => a[Math.floor(Math.random() * a.length)];
const V = (v) => si(v, 'V'), S = (ms) => si(ms / 1000, 's'), HZ = (f) => si(f, 'Hz');
const D = 30;   // bir karenin kenarı
const TRACE = '#ffe45c', MARK = '#ff9d5c';

/* ---------- Ekran ---------- */
// Dalganın x periyot anındaki değeri (-1…1)
const WAVE = {
  sin: (p) => Math.sin(2 * Math.PI * p),
  kare: (p) => (((p % 1) + 1) % 1 < 0.5 ? 1 : -1),
  ucgen: (p) => { const q = (((p + 0.25) % 1) + 1) % 1; return q < 0.5 ? 4 * q - 1 : 3 - 4 * q; },
  dc: () => 1,
};
const SHAPE = { sin: 'Sinüs', kare: 'Kare', ucgen: 'Üçgen', dc: 'DC' };
// o: k şekil, a tepe (V), T periyot (ms), vd, td, x0 başlangıç karesi, mark 'v' | 'd' | 't', ask ölçek yazısını gizler
function trace(o) {
  let d = '';
  for (let x = 0; x <= 300; x += 0.5) {
    const y = 120 - (WAVE[o.k](((x / D - (o.x0 || 0)) * o.td) / o.T) * o.a * D) / o.vd;
    d += `${x ? 'L' : 'M'}${x} ${Math.max(-900, Math.min(1100, y)).toFixed(1)}`;
  }
  return d;
}
const arrow = (x1, y1, x2, y2) => {
  const v = x1 === x2, h = v ? `M${x1 - 6} ${y1 + 8}L${x1} ${y1}L${x1 + 6} ${y1 + 8}M${x1 - 6} ${y2 - 8}L${x1} ${y2}L${x1 + 6} ${y2 - 8}` : `M${x1 + 8} ${y1 - 6}L${x1} ${y1}L${x1 + 8} ${y1 + 6}M${x2 - 8} ${y1 - 6}L${x2} ${y1}L${x2 - 8} ${y1 + 6}`;
  return `<path d="M${x1} ${y1}L${x2} ${y2}${h}" stroke="${MARK}" stroke-width="3.500"/>`;
};
const tag = (x, y, t) => `<rect x="${x - 34}" y="${y - 14}" width="68" height="24" rx="6" fill="#10231b" stroke="${MARK}" stroke-width="1.500"/><text x="${x}" y="${y + 4}" font-size="15" font-weight="800" fill="${MARK}" stroke="none" text-anchor="middle">${t}</text>`;
function screen(o) {
  const g = [1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => `M${i * D} 0V240`).join('') + [1, 2, 3, 4, 5, 6, 7].map((i) => `M0 ${i * D}H300`).join('');
  const n = o.k === 'dc' ? o.a / o.vd : (2 * o.a) / o.vd, np = o.T / o.td, top = 120 - (o.a / o.vd) * D;
  let m = '';
  if (o.mark === 'v') m = `<path d="M0 ${top}H300M0 ${240 - top}H300" stroke="${MARK}" stroke-width="1.500" stroke-dasharray="5 5"/>${arrow(255, top, 255, 240 - top)}${tag(255, 120, `${num(n)} kare`)}`;
  if (o.mark === 'd') m = `${arrow(240, top, 240, 120)}${tag(196, (top + 120) / 2, `${num(n)} kare`)}`;
  if (o.mark === 't') { const a = (o.x0 || 0) * D, b = a + np * D; m = `<path d="M${a} 0V240M${b} 0V240" stroke="${MARK}" stroke-width="1.500" stroke-dasharray="5 5"/>${arrow(a, 222, b, 222)}${tag((a + b) / 2, 200, `${num(np)} kare`)}`; }
  return svg('0 0 312 284', `<rect x="1" y="1" width="310" height="282" rx="12" fill="#2d3134" stroke="#59646b"/>
    <svg x="6" y="6" width="300" height="240" viewBox="0 0 300 240"><rect width="300" height="240" fill="#0d2a20" stroke="none"/><path d="${g}" stroke="#4f8f76" stroke-opacity=".55" stroke-width="1"/><path d="M150 0V240M0 120H300" stroke="#8fd0b5" stroke-width="1.500"/><path d="${trace(o)}" stroke="${TRACE}" stroke-width="3"/>${m}</svg>
    <g fill="#fff" stroke="none" font-size="16" font-weight="800"><text x="14" y="270">V/div: ${V(o.vd)}</text><text x="298" y="270" text-anchor="end">Time/div: ${S(o.td)}</text></g>`,
  ` class="os-scr" role="img" aria-label="Osiloskop ekranı: ${SHAPE[o.k]}${o.k === 'dc' ? ` çizgisi, ortadan ${num(n)} kare yukarıda` : ` dalga, dikey ${num(n)} kare, bir periyot ${num(np)} kare`}. V/div ${V(o.vd)}, Time/div ${S(o.td)}"`);
}

/* ---------- Tanı ---------- */
const PARTS = {
  scr: ['Ekran', 'Dikey eksen <b>gerilimi</b>, yatay eksen <b>zamanı</b> gösterir. Ölçüm kareler sayılarak yapılır.'],
  vd: ['Volts/div', 'Bir dikey karenin kaç volt olduğunu seçer. Dalganın <b>boyunu</b> değiştirir.<br>Örnek: 1 V/div seçilince her dikey kare 1 V’tur.'],
  td: ['Time/div', 'Bir yatay karenin ne kadar süre olduğunu seçer. Dalgayı <b>açar ya da sıkıştırır</b>.<br>Örnek: 1 ms/div seçilince her yatay kare 1 ms’dir.'],
  yp: ['Y-POS', 'Çizgiyi <b>yukarı aşağı</b> kaydırır. Ölçülen değer değişmez.'],
  xp: ['X-POS', 'Çizgiyi <b>sağa sola</b> kaydırır.'],
  ac: ['AC / GND / DC', '<b>DC:</b> Sinyalin tamamını gösterir.<br><b>AC:</b> Yalnız değişen kısmı gösterir.<br><b>GND:</b> 0 V çizgisini gösterir, ölçmeden önce ortaya ayarlanır.'],
  ch: ['Prob girişi (CH1)', 'Prob buraya takılır. İkinci kanal (CH2) ile iki sinyal birlikte görülür. Hangi kanalın görüneceği <b>Mode</b> anahtarıyla seçilir.'],
};
const KN = [['vd', 224, 48, 'Volts/div', 21], ['td', 296, 48, 'Time/div', 21], ['yp', 224, 116, 'Y-POS', 13], ['xp', 296, 116, 'X-POS', 13]];
function device(sel) {
  const hl = (k, s) => (k === sel ? `<${s} stroke="#3ddc84" stroke-width="4" fill="none"/>` : '');
  const t = (x, y, s, z = 12) => `<text x="${x}" y="${y}" font-size="${z}" font-weight="800" text-anchor="middle" fill="#fff">${s}</text>`;
  const hit = (k, s) => `<${s} data-k="${k}" role="button" tabindex="0" aria-label="${PARTS[k][0]}" aria-pressed="${k === sel}" fill="transparent"/>`;
  const g = [1, 2, 3, 4, 5, 6, 7].map((i) => `M${12 + i * 21} 14V140`).join('') + [1, 2, 3, 4, 5].map((i) => `M12 ${14 + i * 21}H180`).join('');
  const w = Array.from({ length: 85 }, (_, i) => `${i ? 'L' : 'M'}${12 + i * 2} ${(77 - 40 * Math.sin(i / 8.91)).toFixed(1)}`).join('');
  return `<svg class="mt-big os-dev" viewBox="0 0 340 222" role="group" aria-label="Osiloskop" fill="none"><rect x="2" y="2" width="336" height="206" rx="14" fill="#3b4a54" stroke="#1f2a31" stroke-width="2"/><path d="M30 208V219M310 208V219" stroke="#1f2a31" stroke-width="10"/>
    <rect x="12" y="14" width="168" height="126" fill="#0d2a20"/><path d="${g}" stroke="#4f8f76" stroke-opacity=".6"/><path d="${w}" stroke="${TRACE}" stroke-width="2.500"/>${hl('scr', 'rect x="12" y="14" width="168" height="126"')}
    ${KN.map(([k, x, y, n, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#20292f" stroke="#8b979d" stroke-width="2"/><path d="M${x} ${y}L${x + r * 0.6} ${y - r * 0.6}" stroke="#fff" stroke-width="3"/>${t(x, y + r + 15, n)}${hl(k, `circle cx="${x}" cy="${y}" r="${r + 3}"`)}`).join('')}
    <rect x="30" y="160" width="84" height="18" rx="9" fill="#20292f" stroke="#8b979d"/><circle cx="102" cy="169" r="9" fill="#e6e6e6"/>${t(72, 197, 'AC  GND  DC')}${hl('ac', 'rect x="24" y="154" width="96" height="30" rx="8"')}
    <circle cx="224" cy="170" r="15" fill="#b8c0c5" stroke="#555"/><circle cx="224" cy="170" r="6" fill="#20292f"/>${t(224, 201, 'CH1')}<circle cx="296" cy="170" r="15" fill="#b8c0c5" stroke="#555"/><circle cx="296" cy="170" r="6" fill="#20292f"/>${t(296, 201, 'CH2')}${hl('ch', 'circle cx="224" cy="170" r="18"')}
    ${hit('scr', 'rect x="12" y="14" width="168" height="126"')}${KN.map(([k, x, y, , r]) => hit(k, `rect x="${x - 35}" y="${y - r - 6}" width="70" height="${2 * r + 26}"`)).join('')}${hit('ac', 'rect x="14" y="148" width="116" height="56"')}${hit('ch', 'rect x="190" y="150" width="140" height="56"')}</svg>`;
}
function mountParts(P) {
  let sel = null;
  const draw = (f) => {
    P.innerHTML = `<p><b>Osiloskop</b>, elektriksel büyüklüklerin zamana göre değişimini dalga şekli olarak gösteren ölçü aletidir. Devreye voltmetre gibi <b>paralel</b> bağlanır. <b>Analog</b> ve <b>dijital</b> çeşitleri vardır.</p><p>Bir yerine dokun, ne olduğunu oku.</p>
      ${device(sel)}<div class="note mt-info" aria-live="polite">${sel ? `<b>${PARTS[sel][0]}</b>${PARTS[sel][1]}` : '<b>Dokun</b>Ekran, düğmeler ve girişler dokununca açıklanır.'}</div>`;
    $$('[data-k]', P).forEach((g) => {
      g.addEventListener('click', () => { sel = g.dataset.k; draw(); });
      g.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); sel = g.dataset.k; draw(true); } });
    });
    if (f) $(`[data-k="${sel}"]`, P).focus();
  };
  draw();
}
const TANI = `<h3>Prob</h3><div class="tbl-wrap"><table class="tbl"><tr><th>Parça</th><th>Görevi</th></tr>
    <tr><td><b>Sivri uç</b></td><td>Ölçülecek noktaya değer</td></tr><tr><td><b>Siyah kıskaç</b></td><td>Devrenin şasesine (GND) takılır</td></tr>
    <tr><td><b>1x</b></td><td>Sinyali olduğu gibi iletir</td></tr><tr><td><b>10x</b></td><td>Sinyali 10 kat küçültür. Osiloskopta da 10x seçilir.</td></tr></table></div>
  <div class="warn"><b>Prize bağlama!</b>Siyah kıskaç çoğu osiloskopta <b class="in">topraklıdır</b>. Şebekeye değerse kısa devre olur, can ve cihaz tehlikeye girer.</div>
  <h3>Diğer ayarlar</h3><div class="tbl-wrap"><table class="tbl"><tr><th>Ayar</th><th>Görevi</th></tr>
    <tr><td><b>Variable</b></td><td>Volts/div ve Time/div’in ince ayarıdır. Doğru ölçüm için <b>CAL</b> konumunda bırakılır.</td></tr>
    <tr><td><b>Tetikleme</b></td><td>Dalgayı ekranda sabit tutar. Kayan dalga bununla durdurulur.</td></tr>
    <tr><td><b>Kalibrasyon</b></td><td>Prob, osiloskobun kare dalga çıkışına takılır. Köşeler net görünene kadar probun ayar vidası çevrilir.</td></tr></table></div>`;

/* ---------- Ayarla ---------- */
const VDS = [0.1, 0.2, 0.5, 1, 2, 5, 10], TDS = [0.05, 0.1, 0.2, 0.5, 1, 2, 5, 10, 20];
// Ayar yorumu: [uygun mu, yazı]
function judge(o) {
  const n = o.k === 'dc' ? o.a / o.vd : (2 * o.a) / o.vd, max = o.k === 'dc' ? 4 : 8, min = o.k === 'dc' ? 1 : 3, per = (10 * o.td) / o.T;
  if (n > max) return [false, 'Ekrana sığmıyor. <b>V/div</b> değerini büyüt.'];
  if (n < min) return [false, 'Çok küçük. <b>V/div</b> değerini küçült.'];
  if (o.k === 'dc') return [true, '<b>Okumaya uygun.</b> Düz çizgi, gerilimin değişmediğini gösterir.'];
  if (per > 5) return [false, 'Dalgalar çok sık. <b>Time/div</b> değerini küçült.'];
  if (per < 1) return [false, 'Bir periyot sığmıyor. <b>Time/div</b> değerini büyüt.'];
  return [true, '<b>Okumaya uygun.</b> Dalga ekrana sığıyor, kareler sayılabilir.'];
}
function mountSet(P) {
  let o = { k: 'sin', a: 3, T: 4, vd: 5, td: 5 };
  const knob = (k, n, a, v, f) => `<div class="os-knob"><span>${n}</span><button class="btn ghost" data-s="${k}-" aria-label="${n} küçült" ${v === a[0] ? 'disabled' : ''}>−</button><b>${nb(f(v))}</b><button class="btn ghost" data-s="${k}+" aria-label="${n} büyüt" ${v === a[a.length - 1] ? 'disabled' : ''}>+</button></div>`;
  const draw = (f) => {
    const [ok, t] = judge(o);
    P.innerHTML = `<p>Düğmelerle dalgayı okunur hâle getir.</p>${chips('w', Object.entries(SHAPE), o.k)}${screen(o)}
      ${knob('vd', 'Volts/div', VDS, o.vd, V)}${knob('td', 'Time/div', TDS, o.td, S)}
      <div class="${ok ? 'note' : 'tip'} os-say" aria-live="polite"><span>${t}</span></div>
      <button class="btn block" data-new>Yeni sinyal</button>
      <div class="tip"><span>V/div <b>küçüldükçe</b> dalga büyür. Sinyalin kendisi değişmez.</span></div>`;
    $$('[data-w]', P).forEach((b) => b.addEventListener('click', () => { o.k = b.dataset.w; draw(`[data-w=${o.k}]`); }));
    $$('[data-s]', P).forEach((b) => b.addEventListener('click', () => {
      const k = b.dataset.s.slice(0, 2), a = k === 'vd' ? VDS : TDS;
      o[k] = a[a.indexOf(o[k]) + (b.dataset.s[2] === '+' ? 1 : -1)];
      draw(`[data-s="${b.dataset.s}"]`);
    }));
    $('[data-new]', P).addEventListener('click', () => {
      const old = `${o.a}/${o.T}`;
      do o = { k: o.k, a: pick([0.3, 0.6, 1.5, 3, 6, 15]), T: pick([0.2, 0.4, 1, 2, 4, 10, 20]), vd: pick(VDS), td: pick(TDS) }; while (judge(o)[0] || `${o.a}/${o.T}` === old);
      draw('[data-new]');
    });
    const t2 = f && $(f, P);
    if (t2 && !t2.disabled) t2.focus({ preventScroll: true });
  };
  draw();
}

/* ---------- Ölç ---------- */
// Kolay sonuç veren rastgele sinyaller
const makeV = (k = 'sin') => { const vd = pick([0.5, 1, 2, 5]), n = pick([2, 4, 6]); return { k, vd, td: 1, T: 4, n, a: (n * vd) / 2, x0: 1 }; };
const makeD = () => { const vd = pick([0.5, 1, 2, 5]), n = pick([1.5, 2, 2.5, 3]); return { k: 'dc', vd, td: 1, T: 4, n, a: n * vd }; };
const FREQ = [];
for (const td of [0.05, 0.1, 0.2, 0.5, 1, 2, 5]) for (const n of [2, 4, 5, 8]) if (Number.isInteger(+(1000 / (n * td)).toFixed(6))) FREQ.push([n, td]);
const makeF = (k = 'sin') => { const [n, td] = pick(FREQ); return { k, vd: 1, a: 2, td, n, T: n * td, x0: 1 }; };
const JOB = {
  ac: { n: 'AC gerilim', make: makeV, mark: 'v', rows: (s) => { const u = s.n * s.vd; return [['Dikey', `${s.n} kare`], ['U<sub>tt</sub>', `${s.n} × ${V(s.vd)} = ${nb(V(u))}`], ['U<sub>max</sub>', `${num(u)} / 2 = ${nb(V(u / 2))}`], ['Etkin', `${num(u / 2)} × 0,707 = ${nb(V((u / 2) * 0.707))}`]]; },
    tip: ['En alttan en üste kareleri say.', 'U<sub>tt</sub>, <b>tepeden tepeye</b> gerilimdir. V<sub>tt</sub> diye de yazılır.', 'U<sub>max</sub>, ortadan tepeye kadardır.', 'Etkin değer: U = 0,707 × U<sub>max</sub>. Voltmetre <b>etkin değeri</b> gösterir, bu yüzden osiloskoptan farklı okunur.'] },
  dc: { n: 'DC gerilim', make: makeD, mark: 'd', rows: (s) => [['Dikey', `${num(s.n)} kare`], ['U', `${num(s.n)} × ${V(s.vd)} = ${nb(V(s.n * s.vd))}`]],
    tip: ['Ortadaki <b>0 V çizgisinden</b> yukarı say.', 'Çizgi ortanın altındaysa gerilim <b>eksidir</b>.'] },
  fr: { n: 'Frekans', make: makeF, mark: 't', rows: (s) => [['Yatay', `${s.n} kare`], ['T', `${s.n} × ${S(s.td)} = ${nb(S(s.T))}`], ['f = 1 / T', `${frac('1', S(s.T))} = ${nb(HZ(1000 / s.T))}`]],
    tip: ['Dalga aynı noktaya dönene kadar <b>bir periyottur</b>.', 'T, bir periyodun süresidir.', 'T\'yi <b>saniyeye</b> çevirmeyi unutma: 1 ms = 0,001 s.'] },
};
function mountMeas(P) {
  let j = 'ac', s = { ...JOB.ac.make(), vd: 2, n: 6, a: 6 }, k = 1;
  const draw = (f) => {
    const J = JOB[j], R = J.rows(s), last = k === R.length;
    P.innerHTML = `<p>Kareleri say, kademe ile çarp.</p>${chips('j', Object.entries(JOB).map(([a, b]) => [a, b.n]), j)}${screen({ ...s, mark: J.mark })}
      <button class="btn block" data-go>${last ? 'Yeni örnek' : 'Sonraki adım'}</button>
      <div class="tip dy-tip"><span>${J.tip[k - 1]}</span></div>
      <ol class="kr-rows mt-rows bj-rows" aria-live="polite">${R.map(([a, b], i) => `<li class="${i < k ? (i === k - 1 ? 'now' : 'ok') : ''}"><span class="os-l">${a}</span><span>${i < k ? b : ''}</span></li>`).join('')}</ol>`;
    $$('[data-j]', P).forEach((b) => b.addEventListener('click', () => { j = b.dataset.j; s = JOB[j].make(); k = 1; draw(`[data-j=${j}]`); }));
    $('[data-go]', P).addEventListener('click', () => {
      if (last) { const o = s; do s = J.make(); while (s.n === o.n && s.vd === o.vd && s.td === o.td); k = 1; } else k++;
      draw('[data-go]');
    });
    if (f) $(f, P).focus({ preventScroll: true });
  };
  draw();
}

/* ---------- Alıştırma ---------- */
const fig = (o) => `<div class="os-q">${screen(o)}</div>`;
// Doğru cevapla çakışmayan üç yanlış
const wr = (v, f, l) => [...new Set(l.filter((x) => x > 0).map(f))].filter((x) => x !== f(v)).slice(0, 3);
const ASK = {
  utt: () => { const s = makeV(pick(['sin', 'kare', 'ucgen'])), u = s.n * s.vd; return ['Tepeden tepeye gerilim (U<sub>tt</sub>) kaç?', V(u), wr(u, V, [u / 2, u * 2, u * 1.5, s.n * 10]), `${s.n} kare × ${V(s.vd)} = ${V(u)}`, fig(s)]; },
  max: () => { const s = makeV(), u = s.a; return ['U<sub>max</sub> kaç?', V(u), wr(u, V, [u * 2, u / 2, u * 3, u * 4]), `U<sub>tt</sub> = ${V(u * 2)}. Yarısı ${V(u)}.`, fig(s)]; },
  dc: () => { const s = makeD(), u = s.a; return ['DC gerilim kaç volt?', V(u), wr(u, V, [u * 2, u / 2, u * 3, u * 4]), `${num(s.n)} kare × ${V(s.vd)} = ${V(u)}`, fig(s)]; },
  T: () => { const s = makeF(pick(['sin', 'kare', 'ucgen'])), t = s.T; return ['Bir periyodun süresi (T) kaç?', S(t), wr(t, S, [t / 2, t * 2, t * 3, t * 4]), `${s.n} kare × ${S(s.td)} = ${S(t)}`, fig(s)]; },
  f: () => { const s = makeF(), f = 1000 / s.T; return ['Frekans kaç?', HZ(f), wr(f, HZ, [f * 2, f / 2, f * 10, f * 4]), `T = ${s.n} × ${S(s.td)} = ${S(s.T)}. f = 1 / T = ${HZ(f)}`, fig(s)]; },
  sek: () => { const k = pick(['sin', 'kare', 'ucgen', 'dc']), o = k === 'dc' ? makeD() : makeV(k); return ['Bu hangi sinyal?', SHAPE[k], Object.values(SHAPE).filter((x) => x !== SHAPE[k]), { sin: 'Yumuşak ve yuvarlak dalga sinüstür.', kare: 'Gerilim iki değer arasında birden değişir.', ucgen: 'Gerilim düz çizgiyle artar ve azalır.', dc: 'Düz çizgi: gerilim değişmiyor.' }[k], fig(o)]; },
  buy: () => ['Dalga çok küçük görünüyor. Ne yaparsın?', 'V/div değerini küçültürüm', ['V/div değerini büyütürüm', 'Time/div değerini büyütürüm', 'Y-POS ile yukarı alırım'], 'V/div küçülünce dalga büyür.', fig({ k: 'sin', a: 1, T: 4, vd: 2, td: 1 })],
  sik: () => ['Dalgalar çok sık görünüyor. Ne yaparsın?', 'Time/div değerini küçültürüm', ['Time/div değerini büyütürüm', 'V/div değerini küçültürüm', 'X-POS ile kaydırırım'], 'Time/div küçülünce dalga yatayda açılır.', fig({ k: 'sin', a: 3, T: 4, vd: 1, td: 5 })],
};
const FIXED = [
  ['Osiloskop devreye nasıl bağlanır?', 'Paralel', ['Seri', 'Devre açılıp araya'], 'Voltmetre gibi iki noktaya paralel bağlanır.'],
  ['Ekranın yatay ekseni neyi gösterir?', 'Zamanı', ['Gerilimi', 'Akımı', 'Direnci'], 'Yatay zaman, dikey gerilimdir.'],
  ['Probun siyah kıskacı nereye takılır?', 'Şaseye (GND)', ['Artı uca', 'Prize', 'Boşta kalır'], 'Siyah kıskaç devrenin şasesine takılır.'],
  ['10x prob ne yapar?', 'Sinyali 10 kat küçültür', ['Sinyali 10 kat büyütür', 'Frekansı 10 kat artırır'], 'Osiloskopta da 10x seçilirse değer doğru okunur.'],
  ['AC / GND / DC anahtarı <b>GND</b> konumunda ne olur?', 'Ekranda 0 V çizgisi görünür', ['Sinyalin tamamı görünür', 'Yalnız AC kısmı görünür', 'Cihaz kapanır'], 'Giriş topraklanır. 0 V çizgisi ölçmeden önce hizalanır.'],
  ['Doğru ölçüm için Variable düğmesi hangi konumda bırakılır?', 'CAL', ['En sonda', 'En başta', 'GND'], 'CAL, kalibre edilmiş konumdur.'],
  ['Volts/div <b>1 V</b> seçili. Bir dikey kare kaç volttur?', '1 V', ['10 V', '0,1 V', '2 V'], 'Her dikey kare seçilen kademe kadardır.'],
  ['Osiloskopta U<sub>tt</sub> = 34 V okundu. U<sub>max</sub> kaç volttur?', '17 V', ['34 V', '68 V', '24 V'], 'U<sub>max</sub>, U<sub>tt</sub>’nin yarısıdır.'],
  ['Voltmetre AC gerilimde hangi değeri gösterir?', 'Etkin değeri', ['Tepeden tepeye değeri', 'Maksimum değeri'], 'Bu yüzden voltmetre ile osiloskopta görülen değer farklıdır.'],
  ['Osiloskop probu doğrudan prize bağlanır mı?', 'Hayır, kısa devre tehlikesi var', ['Evet, AC konumunda', 'Evet, 1x ile'], 'Siyah kıskaç çoğu cihazda topraklıdır.'],
];
let deck = [];
function nextQ() {
  if (!deck.length) deck = shuffle([...FIXED.map((x) => () => x), ...['utt', 'utt', 'max', 'dc', 'dc', 'T', 'T', 'f', 'f', 'sek', 'sek', 'buy', 'sik'].map((k) => ASK[k])]);
  const [q, right, wrong, exp, f = ''] = deck.pop()();
  return { html: `<p class="q-text">${q}</p>${f}`, opts: shuffle([right, ...wrong]), right, exp };
}

export const OSC_TOPIC = {
  id: 'osiloskop', title: 'Osiloskop', short: 'Düğmeler, gerilim ve frekans ölçme',
  html: `
    <div class="seg bb-tabs dy-tabs" role="tablist" aria-label="Sayfa bölümleri">
      <button role="tab" data-t="tani">Tanı</button><button role="tab" data-t="ayar">Ayarla</button><button role="tab" data-t="olc">Ölç</button><button role="tab" data-t="soru">Alıştırma</button>
    </div>
    <section data-p="tani"><div id="osA"></div>${TANI}</section>
    <section data-p="ayar"><div id="osB"></div></section>
    <section data-p="olc"><div id="osC"></div>
      <div class="formula os-f">U<sub>tt</sub> = kare × V/div<br>U<sub>max</sub> = U<sub>tt</sub> / 2<br>U = 0,707 × U<sub>max</sub><br>T = kare × Time/div<br>f = 1 / T</div>
      <h3>Ölçme adımları</h3><ol class="tr-ol"><li>Kanalı seç. Giriş anahtarını AC ölçümde <b>AC</b>’ye, DC ölçümde <b>DC</b>’ye getir.</li><li>Probu ölçülecek noktalara bağla.</li><li>Volts/div ile dalgayı ekranda <b>büyük</b> göster.</li><li>Kareleri say.</li><li>Kare sayısını <b>kademe</b> ile çarp.</li></ol>
      <p class="small"><a href="#/konu/ac">Etkin değer ve frekans: AC konusuna git</a></p></section>
    <section data-p="soru"><div id="osQ"></div></section>`,
  mount: (el) => { mountParts($('#osA', el)); mountSet($('#osB', el)); mountMeas($('#osC', el)); mountMcq($('#osQ', el), nextQ); mountTabs(el); },
};

// Test soruları da kullanır
export { screen };
