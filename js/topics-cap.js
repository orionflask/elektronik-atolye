// Kondansatör: tanıma, dolma ve boşalma, kod okuma, seri ve paralel bağlama, alıştırma
import { cevir } from './dil.js';
import { $, $$, num, shuffle, animate, calm } from './util.js';
import { mountDcAc } from './topics-dcac.js';
import { svg, label, zigH, mountTabs, mountMcq } from './topics-b6.js';
import { sym, leg, tx, dot, ECAP, CDISC } from './topics-sym.js';
import { mountCapTest, CAPQ } from './topics-saglam.js';

/* ---------- Tanı ---------- */
// Levhaların içi: pil bağlı, pil çıkarılmış, lambaya bağlı. q: yer değiştiren elektron sayısı (0-NQ)
const W = 340, H = 262, NQ = 16, SP = 18, PY = 106, WY = 224, EL = '#2f7de0', POS = '#d33a2c';
const SITES = (() => { const col = (x) => shuffle([0, 1, 2, 3, 4, 5, 6, 7].map((r) => [x, 43 + r * 18])); return [...col(222), ...col(240)]; })();
const MOLS = Array.from({ length: 15 }, (_, k) => ({ x: 142 + (k % 3) * 28, y: 48 + Math.floor(k / 3) * 29, a: (k * 2.4) % 5.2 - 2.6, p: k * 1.7 }));
const MSG = {
  dol: 'Elektronlar sağ levhada <b>birikiyor</b>, sol levhadan <b>ayrılıyor</b>.', dolu: '<b>Doldu.</b> Elektronlar yalıtkandan geçemez, akım durur.',
  cik: 'Pil yok ama yük <b>levhalarda kaldı</b>. Kondansatör yükü böyle depolar.', bos: 'Elektronlar lambadan geçip sol levhaya <b>dönüyor</b>. Lamba yanıyor.',
  son: '<b>Boşaldı.</b> Yükler eşitlendi, lamba söndü. Pili yeniden bağla.', yok: 'Kondansatör <b>boş</b>. Önce pili bağla.',
};
function mountPlates(P) {
  P.innerHTML = `<canvas class="tr-cv" role="img" aria-label="Kondansatörün içi: iki iletken levha, aralarında yalıtkan. Elektronlar bir levhada birikir."></canvas>
    <p class="tr-key"><span><i style="background:${EL}"></i>elektron</span><span><i class="cp-p">+</i>artı yük</span><span><i class="cp-m"></i>yalıtkan molekülü</span></p>
    <div class="chips cp-3">${[['dol', 'Pili bağla'], ['cik', 'Pili çıkar'], ['bos', 'Lamba bağla']].map(([k, t]) => `<button class="chip" data-m="${k}">${t}</button>`).join('')}</div>
    <div class="tip ev-msg oh-m2" aria-live="polite"></div>`;
  const cv = $('canvas', P), g = cv.getContext('2d'), still = calm(), at = SITES.map(() => 0);
  let mode = 'dol', q = 0, time = 0, msg = '';
  const say = (k) => { if (k !== msg) { msg = k; $('.ev-msg', P).innerHTML = MSG[k]; } };
  const step = (dt) => {
    time += dt;
    if (mode === 'dol') q = still ? NQ : Math.min(NQ, q + ((NQ + 0.7 - q) / 2.2) * dt);
    if (mode === 'bos') q = still ? 0 : Math.max(0, q - ((q + 0.7) / 2.4) * dt);
    SITES.forEach((_, k) => { const on = k < Math.floor(q + 1e-6); at[k] = still ? +on : Math.max(0, Math.min(1, at[k] + (on ? dt : -dt) / 0.4)); });
    say(mode === 'dol' ? (q >= NQ ? 'dolu' : 'dol') : mode === 'cik' ? (q < 1 ? 'yok' : 'cik') : q > 0 ? 'bos' : msg === 'yok' ? 'yok' : 'son');
  };
  const draw = () => {
    const css = getComputedStyle(P), col = (n) => css.getPropertyValue(n).trim(), ink = col('--ink'), mut = col('--muted'), card = col('--card-2');
    const k = cv.clientWidth * (window.devicePixelRatio || 1) / W;
    if (Math.abs(cv.width - Math.round(k * W)) > 1) { cv.width = Math.round(k * W); cv.height = Math.round(k * H); }
    g.setTransform(k, 0, 0, k, 0, 0); g.clearRect(0, 0, W, H);
    const txt = (t, x, y, c, z = 13) => { g.fillStyle = c; g.font = `700 ${z}px system-ui, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(cevir(t), x, y); };
    const disc = (x, y, r, c) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
    const ball = (x, y) => { disc(x, y, 5, EL); g.fillStyle = '#fff'; g.fillRect(x - 2.6, y - 0.7, 5.2, 1.4); };
    const box = (x, y, w, h, r) => { g.beginPath(); g.roundRect(x, y, w, h, r); };
    const f = q / NQ, glow = mode === 'bos' ? Math.sqrt(f) : 0, X = mode === 'dol' ? 214 : mode === 'bos' ? 189 : 226;
    // Teller: sağdaki yol, soldaki onun aynası
    g.lineJoin = 'round'; g.lineCap = 'butt';
    for (const [w, c] of [[14, '#a8683a'], [11, '#e2ac7c']]) { g.strokeStyle = c; g.lineWidth = w; for (const m of [(x) => x, (x) => W - x]) { g.beginPath(); g.moveTo(m(247), PY); g.lineTo(m(306), PY); g.lineTo(m(306), WY); g.lineTo(m(X), WY); g.stroke(); } }
    // d: levhadan uzaklık. q artınca sağda levhaya, solda levhadan dışarı kayar
    const pos = (d) => (d < 58 ? [248 + d, PY] : d < 176 ? [306, PY + d - 58] : [306 - (d - 176), WY]), L = 176 + 306 - X, fr = q - Math.floor(q + 1e-6);
    for (let n = 0; n < 20; n++) {
      const a = (n + 1 - fr) * SP, b = (n + Math.max(0, fr)) * SP;
      if (a < L - 4) { const [x, y] = pos(a); ball(x, y); }
      if (b < L - 4 && b > 1) { const [x, y] = pos(b); ball(W - x, y); }
    }
    // Yalıtkan ve molekülleri: yük arttıkça hizalanır
    g.fillStyle = 'rgba(224,160,60,.22)'; g.fillRect(126, 32, 88, 148);
    g.strokeStyle = 'rgba(200,130,30,.6)'; g.lineWidth = 1; g.strokeRect(126, 32, 88, 148);
    for (const m of MOLS) {
      g.save(); g.translate(m.x, m.y); g.rotate(m.a * (1 - f) + (still ? 0 : Math.sin(time * 2.4 + m.p) * 0.1));
      g.lineWidth = 1.2; g.strokeStyle = '#b8791a'; g.fillStyle = '#fff8e8'; g.beginPath(); g.ellipse(0, 0, 11.5, 7, 0, 0, 7); g.fill(); g.stroke();
      txt('−', -5.5, 0.5, EL, 11); txt('+', 5.5, 0.5, POS, 11); g.restore();
    }
    // Levhalar
    for (const x of [92, 214]) {
      const m = g.createLinearGradient(x, 0, x + 34, 0); m.addColorStop(0, '#aab4ba'); m.addColorStop(0.45, '#e3e8eb'); m.addColorStop(1, '#a2acb2');
      g.fillStyle = m; box(x, 28, 34, 156, 4); g.fill(); g.strokeStyle = '#6f7a81'; g.lineWidth = 1.5; g.stroke();
    }
    SITES.forEach(([x, y], n) => {
      const p = at[n], e = p * p * (3 - 2 * p), mx = W - x;
      disc(x, y, 2.4, '#8d989f');
      if (p > 0) { disc(mx, y, 7, POS); txt('+', mx, y + 0.5, '#fff', 13); ball(250 + (x - 250) * e, PY + (y - PY) * e); if (p < 1) ball(mx + (90 - mx) * e, y + (PY - y) * e); } else disc(mx, y, 2.4, '#8d989f');
    });
    txt('iletken levha', 84, 14, ink); txt('yalıtkan', 170, 14, '#c07d18'); txt('iletken levha', 256, 14, ink);
    // Alttaki eleman
    if (mode === 'dol') {
      g.fillStyle = '#c9a227'; box(120, WY - 7, 10, 14, 2); g.fill();
      g.fillStyle = '#2b3338'; box(127, WY - 17, 88, 34, 6); g.fill(); g.fillStyle = '#c9782b'; box(127, WY - 17, 28, 34, 6); g.fill();
      txt('+', 141, WY + 0.5, '#fff', 19); txt('9 V', 176, WY + 1, '#fff', 14); txt('−', 204, WY, '#fff', 19);
    } else if (mode === 'bos') {
      if (glow > 0.02) { const r = g.createRadialGradient(170, WY, 8, 170, WY, 40); r.addColorStop(0, `rgba(255,205,50,${0.85 * glow})`); r.addColorStop(1, 'rgba(255,205,50,0)'); disc(170, WY, 40, r); }
      disc(170, WY, 19, card); g.globalAlpha = glow; disc(170, WY, 19, '#ffd54a'); g.globalAlpha = 1;
      g.strokeStyle = glow > 0.35 ? '#5a4300' : ink; g.lineWidth = 2.5; g.beginPath(); g.arc(170, WY, 19, 0, 7); g.moveTo(156.6, WY - 13.4); g.lineTo(183.4, WY + 13.4); g.moveTo(183.4, WY - 13.4); g.lineTo(156.6, WY + 13.4); g.stroke();
    } else txt('pil yok', 170, WY + 1, mut, 14);
    txt(`${num((f * 9).toFixed(1))} V`, 170, 191, col('--bad'), 15);
  };
  const ui = () => $$('[data-m]', P).forEach((b) => { const on = b.dataset.m === mode; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
  $$('[data-m]', P).forEach((b) => b.addEventListener('click', () => { mode = b.dataset.m; msg = ''; if (mode === 'bos' && q < 1) { q = 0; say('yok'); } ui(); }));
  ui(); say('dol'); animate(cv, (dt) => { step(dt); draw(); });
}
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
    P.innerHTML = `<p><b>Doldur:</b> Kondansatör pile bağlanır ve dolar.<br><b>Boşalt:</b> Pilden ayrılır, LED’e bağlanır. LED yanar, sonra yavaşça söner.</p>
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
// Şarj ve deşarj eğrisi: yatayda 1τ = 50 birim, düşeyde %100 = 140 birim
function curveFig(up) {
  const X = (t) => 46 + t * 50, Y = (p) => 168 - p * 140, v = (t) => (up ? 1 - Math.exp(-t) : Math.exp(-t));
  let d = ''; for (let t = 0; t <= 5.4; t += 0.1) d += `${d ? 'L' : 'M'}${X(t).toFixed(1)} ${Y(v(t)).toFixed(1)}`;
  const P = up ? [63, 86, 95, 98, 99] : [37, 14, 5, 2, 1];
  return svg('0 0 330 216', `<path d="${d}V168H46Z" fill="${GRN}" fill-opacity=".10" stroke="none"/>
    <path d="M46 28H318" stroke-width="1.200" stroke-dasharray="5 5" opacity=".5"/>${P.map((_, n) => `<path d="M${X(n + 1)} ${Y(v(n + 1)) + (up ? 30 : 0)}V168" stroke-width="1.200" stroke-dasharray="3 4" opacity=".6"/>`).join('')}
    <path d="M46 14V168H324" stroke-width="2.200"/><path d="M41 20L46 11L51 20M318 163L327 168L318 173" stroke-width="2.200"/>
    <path d="${d}" stroke="${GRN}" stroke-width="4"/>
    ${P.map((p, n) => `<circle cx="${X(n + 1)}" cy="${Y(v(n + 1))}" r="5" fill="var(--bad)" stroke="var(--card-2)" stroke-width="1.500"/>${label(X(n + 1) + (up ? (n ? 0 : 7) : n ? 0 : 8), Y(v(n + 1)) + (up ? 21 : -12), `%${p}`, 14, n ? 'middle' : 'start')}${label(X(n + 1), 186, `${n + 1}τ`, 14)}`).join('')}
    ${label(38, 33, '%100', 12, 'end')}${label(38, 172, '0', 13, 'end')}${label(58, 14, 'Gerilim', 13, 'start')}${label(324, 206, 'Zaman', 13, 'end')}`, ` role="img" aria-label="${up ? 'Şarj eğrisi: 1τ sonunda yüzde 63, 5τ sonunda yüzde 99 dolu' : 'Deşarj eğrisi: 1τ sonunda yüzde 37, 5τ sonunda yüzde 1 kalır'}"`);
}
const CURVE = {
  sarj: ['Şarj (dolma)', true, [['İlk anda', 'Kondansatör boştur, akım en büyüktür. Gerilim <b>hızlı</b> yükselir.'], ['Doldukça', 'Gerilimi kaynağınkine yaklaşır, akım azalır. Yükseliş <b>yavaşlar</b>.'], ['5τ sonra', '<b>Dolmuş</b> sayılır, akım kesilir.']]],
  desarj: ['Deşarj (boşalma)', false, [['İlk anda', 'Kondansatör doludur, akım en büyüktür. Gerilim <b>hızlı</b> düşer.'], ['Boşaldıkça', 'Gerilimi azalır, akım da azalır. Düşüş <b>yavaşlar</b>.'], ['5τ sonra', '<b>Boşalmış</b> sayılır, akım kesilir.']]],
};
function mountCurve(P) {
  const draw = (k) => {
    const [, up, R] = CURVE[k];
    P.innerHTML = `<h3>Şarj ve deşarj eğrisi</h3>
      <div class="chips cp-3 da-f">${Object.entries(CURVE).map(([x, [t]]) => `<button class="chip ${x === k ? 'on' : ''}" data-c="${x}" aria-pressed="${x === k}">${t}</button>`).join('')}</div>
      <div class="figure cp-cur">${curveFig(up)}</div>
      <ul class="ms-key">${R.map(([a, b]) => `<li><b>${a}</b><span>${b}</span></li>`).join('')}</ul>
      <div class="note"><b>τ (tau) nedir?</b>Zaman sabitidir. Direnç ya da kondansatör büyüdükçe süre uzar.<div class="formula">τ = R × C</div>10 kΩ ve 100 µF için τ = 1 saniye. Kondansatör yaklaşık <b class="in">5 saniyede</b> ${up ? 'dolar' : 'boşalır'}.</div>`;
    $$('[data-c]', P).forEach((b) => b.addEventListener('click', () => { draw(b.dataset.c); $(`[data-c=${b.dataset.c}]`, P).focus({ preventScroll: true }); }));
  };
  draw('sarj');
}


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
  ['Kondansatör hangi akımı <b>geçirir</b>?', 'Alternatif akımı (AC)', ['Doğru akımı (DC)', 'İkisini de aynı geçirir'], 'DC’de dolar ve akım kesilir. AC’de sürekli dolup boşalır.'],
  ['Hoparlöre <b>kondansatör üzerinden pil</b> bağladın. Ne duyarsın?', 'Bir kez kısa bir “pıt” sesi', ['Kesintisiz bir ses', 'Gittikçe yükselen bir ses'], 'Akım yalnız kondansatör dolarken geçer.'],
  ['Yükselteç ile hoparlör arasındaki kondansatör ne yapar?', 'DC’yi tutar, sesi geçirir', ['Sesi yükseltir', 'DC’yi geçirir, sesi tutar'], 'Buna kuplaj kondansatörü denir, hoparlörü DC’den korur.'],
  ['AC’nin <b>frekansı artarsa</b> kondansatör onu nasıl geçirir?', 'Daha kolay', ['Daha zor', 'Hiç geçirmez'], 'Frekans arttıkça kondansatörün gösterdiği zorluk azalır.'],
  ['Frekans <b>düşünce</b> hoparlöre giden gerilim neden azalır?', 'Kondansatörün zorluğu arttığı için', ['Hoparlör ısındığı için', 'Kondansatör boşaldığı için'], 'Gerilimin daha büyük kısmı kondansatörde kalır.'],
  ['Şarj olan kondansatör <b>5τ</b> sonra ne durumdadır?', 'Dolmuş sayılır', ['Yarı doludur', 'Boşalmıştır'], '1τ sonunda %63, 5τ sonunda %99 dolar.'],
  ['Kondansatör dolarken gerilimi nasıl yükselir?', 'Önce hızlı, sonra yavaş', ['Önce yavaş, sonra hızlı', 'Hep aynı hızda'], 'Kondansatör doldukça akım azalır, yükseliş yavaşlar.'],
  ['Kondansatörün <b>görevi</b> nedir?', 'Elektrik yükünü depolamak', ['Akımı tek yönde geçirmek', 'Gerilimi yükseltmek'], 'Depoladığı yükü gerektiğinde geri verir.'],
  ...CAPQ,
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
  id: 'kondansator', title: 'Kondansatör', short: 'Türleri, dolma ve boşalma, DC ve AC, kod okuma, seri ve paralel bağlama, sağlamlık kontrolü',
  html: `
    <div class="seg bb-tabs tab6 tab7" role="tablist" aria-label="Sayfa bölümleri">
      <button role="tab" data-t="tani">Tanı</button><button role="tab" data-t="calis">Çalışma</button><button role="tab" data-t="dcac" data-full="DC ve AC’ye tepkisi">DC-AC</button><button role="tab" data-t="kod" data-full="Kod oku">Kod</button><button role="tab" data-t="bagla">Bağla</button><button role="tab" data-t="test" data-full="Sağlam mı?">Ölç</button><button role="tab" data-t="soru">Alıştırma</button>
    </div>
    <section data-p="tani">
      <p><b>Kondansatör</b>, elektrik yükünü depolayan devre elemanıdır. <b>C</b> harfi ile temsil edilir.</p>
      <p>Kondansatörün yük depolama özelliğine <b>kapasite</b> denir. Kapasitenin birimi <b>faraddır (F)</b>.</p>
      <div id="cpP"></div>
      <h3>Türleri</h3>${KINDS_HTML}
      <h3>Elektrolitiğin üzerindeki yazı</h3><div class="rk-pic cp-pole">${POLE}</div>
      <ul class="ms-key"><li><b>100 µF</b><span>Kapasitesi</span></li><li><b>25 V</b><span>Dayanabileceği <b>en yüksek</b> gerilim. Devrenin geriliminden büyük olanı seç.</span></li></ul>
      <div class="warn"><b>Patlayabilir</b>Ters bağlarsan ya da üstünde yazan gerilimi aşarsan ısınır, şişer ve patlar.</div>
    </section>
    <section data-p="calis"><div id="cpW"></div><div id="cpC"></div></section>
    <section data-p="dcac"><div id="cpD"></div></section>
    <section data-p="kod"><div id="cpA"></div></section>
    <section data-p="bagla"><div id="cpB"></div></section>
    <section data-p="test"><div id="cpT"></div></section>
    <section data-p="soru"><div id="cpQ"></div></section>`,
  mount: (el) => { mountPlates($('#cpP', el)); mountCode($('#cpA', el)); mountWork($('#cpW', el)); mountCurve($('#cpC', el)); mountDcAc($('#cpD', el), 'kondansator'); mountMcq($('#cpQ', el), capQ); mountJoin($('#cpB', el)); mountCapTest($('#cpT', el)); mountTabs(el); },
};

// Test soruları da kullanır
export { codeFig, figS, figP, frac };
