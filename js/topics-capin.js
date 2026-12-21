// Kondansatörün içi: üç boyutlu sahne (levhalar, yalıtkan, elektronlar, pil, ampul)
import { $, $$, shuffle, animate, calm } from './util.js';

const W = 340, H = 338, CX = 166, CY = 132, S = 1.28, FOC = 560, PITCH = 0.3;
const NQ = 16, SP = 15, XP = 52, XO = 58, XW = 98, YW = -106;
const GRID = [-39, -13, 13, 39];
const SITES = shuffle(GRID.flatMap((y) => GRID.map((z) => [y, z])));
const MOLS = [-21, 21].flatMap((x, i) => [-33, 0, 33].flatMap((y, j) => [-26, 26].map((z, k) => {
  const a = (i * 7 + j * 3 + k * 5) * 1.9, b = (i + j * 2 + k) * 1.3;
  return { x, y, z, u: [Math.cos(a) * Math.cos(b), Math.sin(a) * Math.cos(b), Math.sin(b)], p: a };
})));
const MSG = {
  dol: 'Elektronlar sağ levhada <b>birikiyor</b>, sol levhadan <b>ayrılıyor</b>.', dolu: '<b>Doldu.</b> Elektronlar yalıtkandan geçemez, akım durur.',
  cik: 'Pil yok ama yük <b>levhalarda kaldı</b>. Kondansatör yükü böyle depolar.', bos: 'Elektronlar lambadan geçip sol levhaya <b>dönüyor</b>. Lamba yanıyor.',
  son: '<b>Boşaldı.</b> Yükler eşitlendi, lamba söndü. Pili yeniden bağla.', yok: 'Kondansatör <b>boş</b>. Önce pili bağla.',
};

// Işıklı küre: bir kez çizilir, sonra resim olarak kullanılır
function sphere(hi, mid, low, sign) {
  const c = document.createElement('canvas'); c.width = c.height = 72;
  const g = c.getContext('2d'), r = g.createRadialGradient(26, 23, 2, 36, 36, 34);
  r.addColorStop(0, hi); r.addColorStop(0.42, mid); r.addColorStop(1, low);
  g.fillStyle = r; g.beginPath(); g.arc(36, 36, 33, 0, 7); g.fill();
  if (sign) { g.fillStyle = '#fff'; g.fillRect(19, 32, 34, 8); if (sign === '+') g.fillRect(32, 19, 8, 34); }
  g.fillStyle = 'rgba(255,255,255,.55)'; g.beginPath(); g.ellipse(26, 17, 9, 5, -0.5, 0, 7); g.fill();
  return c;
}

export function mountPlates(P) {
  P.innerHTML = `<canvas class="tr-cv cp-cv" role="img" aria-label="Kondansatörün içi: iki iletken levha, aralarında yalıtkan. Elektronlar bir levhada birikir."></canvas>
    <p class="tr-key"><span><i class="cp-e">−</i>elektron</span><span><i class="cp-p">+</i>artı yük</span><span><i class="cp-m"></i>yalıtkan molekülü</span></p>
    <div class="chips cp-3">${[['dol', 'Pili bağla'], ['cik', 'Pili çıkar'], ['bos', 'Lamba bağla']].map(([k, t]) => `<button class="chip" data-m="${k}">${t}</button>`).join('')}</div>
    <div class="tip ev-msg oh-m2" aria-live="polite"></div>`;
  const cv = $('canvas', P), g = cv.getContext('2d'), still = calm(), at = SITES.map(() => 0);
  const BLUE = sphere('#cfe6ff', '#2f86f2', '#0a3b8c', '−'), RED = sphere('#ffd9d0', '#ea4335', '#8c1510', '+');
  const MB = sphere('#ffffff', '#a9cdf5', '#4d7fb8'), MR = sphere('#ffffff', '#f5b3a4', '#b8604d'), ATOM = sphere('#ffffff', '#b9c4cb', '#5d6a72');
  let mode = 'dol', q = 0, time = 0, msg = '', yaw = 0.62, vis = yaw, grab = null, hint = 1;
  const say = (k) => { if (k !== msg) { msg = k; $('.ev-msg', P).innerHTML = MSG[k]; } };
  const step = (dt) => {
    time += dt;
    if (mode === 'dol') q = still ? NQ : Math.min(NQ, q + ((NQ + 0.7 - q) / 2.6) * dt);
    if (mode === 'bos') q = still ? 0 : Math.max(0, q - ((q + 0.7) / 2.6) * dt);
    SITES.forEach((_, k) => { const on = k < Math.floor(q + 1e-6); at[k] = still ? +on : Math.max(0, Math.min(1, at[k] + (on ? dt : -dt) / 0.45)); });
    vis = yaw + (still || grab ? 0 : Math.sin(time * 0.6) * 0.05);
    say(mode === 'dol' ? (q >= NQ ? 'dolu' : 'dol') : mode === 'cik' ? (q < 1 ? 'yok' : 'cik') : q > 0 ? 'bos' : msg === 'yok' ? 'yok' : 'son');
  };

  // Uzaydaki noktayı ekrana düşürür: [x, y, ölçek, yakınlık]
  let ca, sa; const cp = Math.cos(PITCH), sp = Math.sin(PITCH);
  const pr = (x, y, z) => { const n = z * ca + x * sa, d = n * cp + y * sp, k = FOC / (FOC - d) * S; return [CX + (x * ca - z * sa) * k, CY - (y * cp - n * sp) * k, k, d]; };
  const txt = (t, x, y, c, z = 13) => { g.fillStyle = c; g.font = `700 ${z}px system-ui, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t, x, y); };
  const ball = (img, x, y, z, r, a = 1) => { const [X, Y, k] = pr(x, y, z), R = r * k; g.globalAlpha = a; g.drawImage(img, X - R, Y - R, R * 2, R * 2); g.globalAlpha = 1; };
  const glow = (X, Y, r, rgb, a) => { if (a < 0.02) return; const m = g.createRadialGradient(X, Y, 0, X, Y, r); m.addColorStop(0, `rgba(${rgb},${a})`); m.addColorStop(1, `rgba(${rgb},0)`); g.fillStyle = m; g.fillRect(X - r, Y - r, r * 2, r * 2); };
  // Kutu: önce arka yüzler, sonra içindekiler, sonra ön yüzler
  const FACES = [[[1, -1, -1], [1, 1, -1], [1, 1, 1], [1, -1, 1]], [[-1, -1, -1], [-1, -1, 1], [-1, 1, 1], [-1, 1, -1]], [[-1, 1, -1], [-1, 1, 1], [1, 1, 1], [1, 1, -1]], [[-1, -1, -1], [1, -1, -1], [1, -1, 1], [-1, -1, 1]], [[-1, -1, 1], [1, -1, 1], [1, 1, 1], [-1, 1, 1]], [[-1, -1, -1], [-1, 1, -1], [1, 1, -1], [1, -1, -1]]];
  const box = (cx, hx, hy, hz, paint, edge, inside) => {
    const F = FACES.map((f, i) => { const p = f.map(([a, b, c]) => pr(cx + a * hx, b * hy, c * hz)); let s = 0; p.forEach((v, n) => { const w = p[(n + 1) % 4]; s += v[0] * w[1] - w[0] * v[1]; }); return { p, i, front: s < 0 }; });
    const one = ({ p, i, front }) => { g.beginPath(); p.forEach((v, n) => (n ? g.lineTo(v[0], v[1]) : g.moveTo(v[0], v[1]))); g.closePath(); g.fillStyle = paint(i, front, p); g.fill(); g.strokeStyle = edge(front); g.lineWidth = front ? 1.3 : 0.8; g.stroke(); };
    g.lineJoin = 'round'; F.filter((f) => !f.front).forEach(one); inside(); F.filter((f) => f.front).forEach(one);
  };
  const metal = (rgb) => (i, front, p) => {
    if (!front) return 'rgba(120,136,146,.30)';
    if (i > 1) return i === 2 ? '#eef3f6' : '#9aa7af';
    const m = g.createLinearGradient(p[0][0], p[0][1], p[2][0], p[2][1]);
    m.addColorStop(0, `rgba(${rgb},.22)`); m.addColorStop(0.45, 'rgba(255,255,255,.30)'); m.addColorStop(0.55, 'rgba(255,255,255,.12)'); m.addColorStop(1, `rgba(${rgb},.26)`); return m;
  };
  const plate = (sg) => {
    const L = SITES.map(([y, z], n) => ({ y, z, p: at[n], d: pr(sg * XP, y, z)[3] })).sort((a, b) => a.d - b.d);
    box(sg * XP, 6, 55, 55, metal(sg < 0 ? '255,190,175' : '165,200,255'), (f) => (f ? 'rgba(255,255,255,.75)' : 'rgba(255,255,255,.25)'), () => {
      for (const { y, z, p } of L) {
        const e = p * p * (3 - 2 * p);
        if (sg < 0) { ball(p > 0 ? RED : ATOM, -XP, y, z, p > 0 ? 4 + 4.5 * e : 3); if (p > 0 && p < 1) ball(BLUE, -XP + (XP - XO - 2) * e, y * (1 - e), z * (1 - e), 6.5); }
        else { ball(ATOM, XP, y, z, 3); if (p > 0) ball(BLUE, XO + 2 + (XP - XO - 2) * e, y * e, z * e, 6.5 + 1.5 * e); }
      }
    });
  };
  const wire = (sg, xe) => {
    const m = [[XO, 0], [XW - 12, 0], [XW, -12], [XW, YW + 12], [XW - 12, YW], [xe, YW]].map(([x, y]) => pr(sg * x, y, 0)), cn = [pr(sg * XW, 0, 0), pr(sg * XW, YW, 0)];
    const path = () => { g.beginPath(); g.moveTo(m[0][0], m[0][1]); g.lineTo(m[1][0], m[1][1]); g.quadraticCurveTo(cn[0][0], cn[0][1], m[2][0], m[2][1]); g.lineTo(m[3][0], m[3][1]); g.quadraticCurveTo(cn[1][0], cn[1][1], m[4][0], m[4][1]); g.lineTo(m[5][0], m[5][1]); };
    const k = m[2][2]; g.lineCap = 'round';
    for (const [w, c, o] of [[12.5, '#5e3216', 0], [10.5, '#b06a36', 0], [7, '#d99561', -0.8], [2.2, 'rgba(255,232,205,.75)', -2.8]]) { g.save(); g.translate(0, o); g.strokeStyle = c; g.lineWidth = w * k * 0.82; path(); g.stroke(); g.restore(); }
    const L = XW - XO - YW + XW - xe, fr = Math.max(0, q - Math.floor(q + 1e-6));
    const pos = (d) => (d < XW - XO ? [XO + d, 0] : d < XW - XO - YW ? [XW, XW - XO - d] : [XW - (d - (XW - XO - YW)), YW]);
    for (let n = 0; n < 20; n++) { const d = (sg > 0 ? n + 1 - fr : n + fr) * SP; if (d > 3 && d < L - 3) { const [x, y] = pos(d); ball(BLUE, sg * x, y, 0, 5); } }
  };
  const battery = () => {
    const a = pr(-38, YW, 0), b = pr(38, YW, 0), k = (a[2] + b[2]) / 2, l = Math.hypot(b[0] - a[0], b[1] - a[1]) / 2, r = 15 * k, e = Math.max(1.5, r * Math.abs(Math.sin(vis)) * 0.9), sd = Math.sin(vis) >= 0 ? 1 : -1;
    g.save(); g.translate((a[0] + b[0]) / 2, (a[1] + b[1]) / 2); g.rotate(Math.atan2(b[1] - a[1], b[0] - a[0]));
    const cyl = (x0, x1, R, E, st) => { const m = g.createLinearGradient(0, -R, 0, R); st.forEach(([o, c]) => m.addColorStop(o, c)); g.fillStyle = m; g.beginPath(); g.ellipse(x0, 0, E, R, 0, Math.PI / 2, Math.PI * 1.5); g.lineTo(x1, -R); g.ellipse(x1, 0, E, R, 0, -Math.PI / 2, Math.PI / 2); g.closePath(); g.fill(); };
    const cap = (x, R, E, c0, c1) => { const m = g.createLinearGradient(0, -R, 0, R); m.addColorStop(0, c0); m.addColorStop(1, c1); g.fillStyle = m; g.beginPath(); g.ellipse(x, 0, E, R, 0, 0, 7); g.fill(); };
    const steel = [[0, '#8f999f'], [0.25, '#ffffff'], [0.6, '#aab4ba'], [1, '#545e64']];
    cyl(-l - 6 * k, -l, r * 0.38, e * 0.38, steel);
    if (sd < 0) cap(-l - 6 * k, r * 0.38, e * 0.38, '#fff', '#8f999f');
    cyl(-l, l, r, e, [[0, '#20272c'], [0.22, '#7c8a93'], [0.34, '#3a454c'], [1, '#090c0e']]);
    cyl(-l, -l * 0.44, r, e, [[0, '#8a4d14'], [0.22, '#ffd9a0'], [0.36, '#e08a2c'], [1, '#6b3508']]);
    if (sd > 0) cap(l, r, e, '#dfe6ea', '#7c878e'); else { cap(-l, r, e, '#f0b56a', '#8a4d14'); cyl(-l - 6 * k, -l, r * 0.38, e * 0.38, steel); cap(-l - 6 * k, r * 0.38, e * 0.38, '#fff', '#8f999f'); }
    txt('+', -l * 0.68 + (sd > 0 ? -e * 0.2 : e * 0.5), 1, '#fff', 20); txt('9 V', l * 0.1, 1, '#fff', 12); txt('−', l * 0.66 + (sd > 0 ? 0 : e * 0.4), 0, '#fff', 18);
    g.restore();
  };
  const bulb = (gl) => {
    const [X, Y, k0] = pr(0, YW, 0), k = k0 * 0.9, R = 17 * k, y0 = Y - 30 * k;
    // Duy
    const m = g.createLinearGradient(X - 9 * k, 0, X + 9 * k, 0); m.addColorStop(0, '#59636a'); m.addColorStop(0.35, '#f3f6f8'); m.addColorStop(0.7, '#98a3aa'); m.addColorStop(1, '#495258');
    g.fillStyle = m; g.beginPath(); g.roundRect(X - 9 * k, Y - 14 * k, 18 * k, 19 * k, 3); g.fill();
    g.strokeStyle = 'rgba(40,50,56,.55)'; g.lineWidth = 1.3; for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(X - 9 * k, Y - 9 * k + i * 4 * k); g.lineTo(X + 9 * k, Y - 11 * k + i * 4 * k); g.stroke(); }
    // Cam
    glow(X, y0, R * 3.4, '255,200,60', 0.85 * gl);
    const c = g.createRadialGradient(X, y0, 1, X, y0, R * 1.05); c.addColorStop(0, `rgba(255,${200 + 50 * gl},${120 + 90 * gl},${0.1 + 0.85 * gl})`); c.addColorStop(0.75, `rgba(255,214,90,${0.06 + 0.6 * gl})`); c.addColorStop(1, `rgba(225,240,250,${0.35 + 0.2 * gl})`);
    g.beginPath(); g.moveTo(X - 7 * k, Y - 13 * k); g.quadraticCurveTo(X - 8 * k, Y - 17 * k, X - R * 0.8, y0 + R * 0.6); g.arc(X, y0, R, Math.PI * 0.795, Math.PI * 0.205); g.quadraticCurveTo(X + 8 * k, Y - 17 * k, X + 7 * k, Y - 13 * k); g.closePath(); g.fillStyle = c; g.fill(); g.strokeStyle = 'rgba(235,245,250,.8)'; g.lineWidth = 1.2; g.stroke();
    // Tel ve parlama
    g.strokeStyle = '#aeb9c0'; g.lineWidth = 1.3; g.beginPath(); g.moveTo(X - 3 * k, Y - 14 * k); g.lineTo(X - 7 * k, y0); g.moveTo(X + 3 * k, Y - 14 * k); g.lineTo(X + 7 * k, y0); g.stroke();
    g.strokeStyle = gl > 0.05 ? '#fffbe0' : '#c98a4a'; g.lineWidth = 1.4 + gl * 1.6; g.beginPath(); g.moveTo(X - 7 * k, y0); for (let i = 0; i < 7; i++) g.lineTo(X - 5 * k + i * 1.7 * k, y0 + (i % 2 ? 2.8 : -2.8) * k); g.lineTo(X + 7 * k, y0); g.stroke();
    g.fillStyle = 'rgba(255,255,255,.55)'; g.beginPath(); g.ellipse(X - R * 0.45, y0 - R * 0.45, R * 0.13, R * 0.3, 0.7, 0, 7); g.fill();
  };

  const draw = () => {
    const k = cv.clientWidth * (window.devicePixelRatio || 1) / W;
    if (Math.abs(cv.width - Math.round(k * W)) > 1) { cv.width = Math.round(k * W); cv.height = Math.round(k * H); }
    g.setTransform(k, 0, 0, k, 0, 0); ca = Math.cos(vis); sa = Math.sin(vis);
    const f = q / NQ, bgd = g.createRadialGradient(CX, CY, 20, CX, CY + 20, 240);
    bgd.addColorStop(0, '#2c4150'); bgd.addColorStop(1, '#0d151b'); g.fillStyle = bgd; g.fillRect(0, 0, W, H);
    // Levhaların yük parıltısı
    const pl = pr(-XP, 0, 0), pR = pr(XP, 0, 0); glow(pl[0], pl[1], 105, '255,70,50', 0.42 * f); glow(pR[0], pR[1], 105, '50,130,255', 0.5 * f);
    const near = sa >= 0 ? 1 : -1, xe = mode === 'dol' ? { '-1': 42, 1: 37 } : mode === 'bos' ? { '-1': 7, 1: 7 } : { '-1': 42, 1: 42 };
    wire(-near, xe[-near]); plate(-near);
    box(0, 43, 50, 50, (i, fr) => (fr ? (i === 2 ? 'rgba(255,214,130,.30)' : 'rgba(255,186,80,.13)') : 'rgba(255,170,50,.10)'), (fr) => (fr ? 'rgba(255,214,140,.75)' : 'rgba(255,200,110,.25)'), () => {
      MOLS.map((m) => {
        let v = m.u.map((c, n) => c * (1 - f) + (n ? 0 : f)); const w = still ? 0 : Math.sin(time * 2.2 + m.p) * 0.12; v = [v[0], v[1] + w, v[2] + w * 0.6]; const l = Math.hypot(...v) || 1;
        return { m, v: v.map((c) => c / l * 5), d: pr(m.x, m.y, m.z)[3] };
      }).sort((a, b) => a.d - b.d).forEach(({ m, v }) => {
        const A = [m.x - v[0], m.y - v[1], m.z - v[2]], B = [m.x + v[0], m.y + v[1], m.z + v[2]], fA = pr(...A)[3] < pr(...B)[3];
        for (const [i, p] of fA ? [[MB, A], [MR, B]] : [[MR, B], [MB, A]]) ball(i, ...p, 5.2, 0.92);
      });
    });
    plate(near); wire(near, xe[near]);
    if (mode === 'dol') battery(); else if (mode === 'bos') bulb(Math.sqrt(f)); else { const [x, y] = pr(0, YW, 0); txt('pil yok', x, y, '#b9c8d2', 14); }
    // Adlar ve işaret çizgileri
    g.strokeStyle = 'rgba(255,255,255,.45)'; g.lineWidth = 1;
    for (const [t, x, px, c] of [['iletken levha', 54, -XP, '#fff'], ['yalıtkan', 166, 0, '#ffcf7d'], ['iletken levha', 284, XP, '#fff']]) { const e = pr(px, px ? 55 : 50, 0); g.beginPath(); g.moveTo(x, 24); g.lineTo(e[0], e[1]); g.stroke(); g.fillStyle = '#fff'; g.beginPath(); g.arc(e[0], e[1], 2, 0, 7); g.fill(); txt(t, x, 15, c); }
    g.fillStyle = 'rgba(0,0,0,.45)'; g.beginPath(); g.roundRect(10, H - 33, 62, 25, 8); g.fill(); txt(`${(f * 9).toFixed(1).replace('.', ',')} V`, 41, H - 20, '#ff8f80', 16);
    if (hint > 0) { g.globalAlpha = Math.min(1, hint); txt('↔ sürükle, döndür', 274, H - 19, '#b9c8d2', 12); g.globalAlpha = 1; }
  };
  const ui = () => $$('[data-m]', P).forEach((b) => { const on = b.dataset.m === mode; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
  $$('[data-m]', P).forEach((b) => b.addEventListener('click', () => { mode = b.dataset.m; msg = ''; if (mode === 'bos' && q < 1) { q = 0; say('yok'); } ui(); }));
  cv.addEventListener('pointerdown', (e) => { grab = { x: e.clientX, y: yaw }; try { cv.setPointerCapture(e.pointerId); } catch { /* eski tarayıcı */ } });
  cv.addEventListener('pointermove', (e) => { if (grab) { yaw = Math.max(-0.95, Math.min(0.95, grab.y - (e.clientX - grab.x) / 150)); hint = 0; } });
  for (const t of ['pointerup', 'pointercancel']) cv.addEventListener(t, () => { grab = null; });
  ui(); say('dol'); animate(cv, (dt) => { step(dt); draw(); });
}
