// Kondansatörün içi: gövdesi açılmış elektrolitik kondansatör (sarılı folyolar, elektronlar, pil, ampul), üç boyutlu
import { $, $$, shuffle, animate, calm } from './util.js';

const W = 340, H = 338, CX = 172, CY = 142, S = 1.28, FOC = 620, PITCH = 0.42;
const NQ = 12, SP = 15, CAN = -46, RC = 48, YB = -64, YR = -26, YT = 58, YW = -130, BX = 26;
// Dıştan içe dört şerit: eksi folyo, yalıtkan, artı folyo, yalıtkan. len: dışarı açılan boy
const OUT = 21, GAP = 3.6, R0 = 43, TURN = 1.9 * 2 * Math.PI, LEN = [60, 73, 128, 139];
const ROWS = [-9, 10.5, 30, 49.5];
const mix = shuffle([...Array(NQ).keys()]);
const SITES = mix.map((n) => ({ y: ROWS[n % 4], a: 14 + Math.floor(n / 4) * 17, b: 84 + Math.floor(n / 4) * 17 }));
const MSG = {
  ac: 'Gövde açılıyor. İçinde iki iletken levha var: <b>sarılmış iki metal folyo</b>.',
  dol: 'Elektronlar eksi folyoda <b>birikiyor</b>, artı folyodan <b>ayrılıyor</b>.', dolu: '<b>Doldu.</b> Elektronlar yalıtkandan geçemez, akım durur.',
  cik: 'Pil yok ama yük <b>folyolarda kaldı</b>. Kondansatör yükü böyle depolar.', bos: 'Elektronlar lambadan geçip artı folyoya <b>dönüyor</b>. Lamba yanıyor.',
  son: '<b>Boşaldı.</b> Yükler eşitlendi, lamba söndü. Pili yeniden bağla.', yok: 'Kondansatör <b>boş</b>. Önce pili bağla.',
};
// Teller, folyodan pile doğru
const LEG = { eksi: [[-32, YB], [-32, -80], [88, -80], [88, YW]], arti: [[-60, YB], [-60, YW]] };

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

// Şeridin tepeden görünüşü: s > 0 açılan uç, s < 0 sarım (açı olarak)
const spot = (k, s, un) => {
  const r = R0 - GAP * k;
  if (s <= 0) { const q = r + (GAP * 4 * s) / (2 * Math.PI), t = Math.PI / 2 - s; return [CAN + q * Math.cos(t), q * Math.sin(t)]; }
  return [CAN + s, r - un * (s * 0.045 * k + s * s * 0.0009)];
};

export function mountPlates(P) {
  P.innerHTML = `<canvas class="tr-cv cp-cv" role="img" aria-label="Gövdesi açılmış elektrolitik kondansatör: sarılmış iki metal folyo ve aralarında yalıtkan. Elektronlar eksi folyoda birikir."></canvas>
    <p class="tr-key"><span><i class="cp-e">−</i>elektron</span><span><i class="cp-p">+</i>artı yük</span><span><i class="cp-m"></i>yalıtkan</span></p>
    <div class="chips cp-3">${[['dol', 'Pili bağla'], ['cik', 'Pili çıkar'], ['bos', 'Lamba bağla']].map(([k, t]) => `<button class="chip" data-m="${k}">${t}</button>`).join('')}</div>
    <div class="tip ev-msg oh-m2" aria-live="polite"></div>`;
  const cv = $('canvas', P), g = cv.getContext('2d'), still = calm(), at = SITES.map(() => 0);
  const BLUE = sphere('#cfe6ff', '#2f86f2', '#0a3b8c', '−'), RED = sphere('#ffd9d0', '#ea4335', '#8c1510', '+'), ATOM = sphere('#ffffff', '#a9b5bd', '#5d6a72');
  let mode = 'dol', q = 0, time = 0, msg = '', yaw = 0.14, vis = yaw, grab = null, hint = 1, open = still ? 1 : -0.45;
  const say = (k) => { if (k !== msg) { msg = k; $('.ev-msg', P).innerHTML = MSG[k]; } };
  const step = (dt) => {
    time += dt;
    vis = yaw + (still || grab ? 0 : Math.sin(time * 0.6) * 0.05);
    if (open < 1) { open = Math.min(1, open + dt / 2.2); return; }
    if (mode === 'dol') q = still ? NQ : Math.min(NQ, q + ((NQ + 0.7 - q) / 2.6) * dt);
    if (mode === 'bos') q = still ? 0 : Math.max(0, q - ((q + 0.7) / 2.6) * dt);
    SITES.forEach((_, k) => { const on = k < Math.floor(q + 1e-6); at[k] = still ? +on : Math.max(0, Math.min(1, at[k] + (on ? dt : -dt) / 0.55)); });
    say(mode === 'dol' ? (q >= NQ ? 'dolu' : 'dol') : mode === 'cik' ? (q < 1 ? 'yok' : 'cik') : q > 0 ? 'bos' : msg === 'yok' ? 'yok' : 'son');
  };

  // Uzaydaki noktayı ekrana düşürür: [x, y, ölçek, yakınlık]
  let ca, sa; const cp = Math.cos(PITCH), sp = Math.sin(PITCH);
  const pr = (x, y, z) => { const n = z * ca + x * sa, d = n * cp + y * sp, k = FOC / (FOC - d) * S; return [CX + (x * ca - z * sa) * k, CY - (y * cp - n * sp) * k, k, d]; };
  const txt = (t, x, y, c, z = 13) => { g.fillStyle = c; g.font = `700 ${z}px system-ui, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t, x, y); };
  const ball = (img, x, y, z, r, a = 1) => { const [X, Y, k] = pr(x, y, z), R = r * k; g.globalAlpha *= a; g.drawImage(img, X - R, Y - R, R * 2, R * 2); g.globalAlpha /= a; };
  const glow = (X, Y, r, rgb, a) => { if (a < 0.02) return; const m = g.createRadialGradient(X, Y, 0, X, Y, r); m.addColorStop(0, `rgba(${rgb},${a})`); m.addColorStop(1, `rgba(${rgb},0)`); g.fillStyle = m; g.fillRect(X - r, Y - r, r * 2, r * 2); };
  const poly = (p) => { g.beginPath(); p.forEach((v, n) => (n ? g.lineTo(v[0], v[1]) : g.moveTo(v[0], v[1]))); g.closePath(); };
  // Dik silindir: a0-a1 bakana göre açı (0 sağ, π sol, araları ön)
  const ring = (y, R, a0, a1) => Array.from({ length: 25 }, (_, i) => { const t = a0 + ((a1 - a0) * i) / 24, a = R * Math.cos(t), b = R * Math.sin(t); return pr(CAN + a * ca + b * sa, y, b * ca - a * sa); });
  const side = (y0, y1, R, st, back) => {
    const t = ring(y1, R, 0, back ? -Math.PI : Math.PI), b = ring(y0, R, back ? -Math.PI : Math.PI, 0), m = g.createLinearGradient(b[0][0], 0, b[24][0], 0);
    st.forEach(([p, c]) => m.addColorStop(p, c)); g.fillStyle = m; poly([...t, ...b]); g.fill();
  };
  const disc = (y, R, fill, line) => { poly(ring(y, R, 0, 2 * Math.PI)); g.fillStyle = fill; g.fill(); if (line) { g.strokeStyle = line; g.lineWidth = 1.4; g.stroke(); } };
  const NAVY = [[0, '#0a1d33'], [0.2, '#24527f'], [0.34, '#79aede'], [0.45, '#2b5f92'], [0.8, '#163c62'], [1, '#081626']];
  const STEEL = [[0, '#5b656b'], [0.22, '#c9d2d7'], [0.34, '#ffffff'], [0.5, '#b4bfc5'], [1, '#4c565c']];
  // Kılıfın eksi şeridi, gövdeyle birlikte döner
  const band = (y0, y1) => {
    const p = [], A = 0.34, B = 0.8, at2 = (t, y) => pr(CAN + RC * Math.cos(t), y, RC * Math.sin(t));
    for (let i = 0; i <= 8; i++) p.push(at2(A + ((B - A) * i) / 8, y1)); for (let i = 8; i >= 0; i--) p.push(at2(A + ((B - A) * i) / 8, y0));
    poly(p); g.fillStyle = 'rgba(214,228,240,.9)'; g.fill();
    for (let y = y0 + 11; y < y1 - 6; y += 20) { const a = at2(0.45, y), b = at2(0.69, y); g.strokeStyle = '#12304e'; g.lineWidth = 3.2; g.lineCap = 'butt'; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke(); }
  };

  const wire = (path, xe, eksi) => {
    const P3 = [...path, [xe, YW]], m = P3.map(([x, y]) => pr(x, y, 0)), k = m[1][2];
    g.lineCap = 'round'; g.lineJoin = 'round';
    for (const [w, c, o] of [[12, '#5e3216', 0], [10, '#b06a36', 0], [6.5, '#d99561', -0.8], [2.1, 'rgba(255,232,205,.75)', -2.6]]) { g.save(); g.translate(0, o); g.strokeStyle = c; g.lineWidth = w * k * 0.82; g.beginPath(); m.forEach((v, n) => (n ? g.lineTo(v[0], v[1]) : g.moveTo(v[0], v[1]))); g.stroke(); g.restore(); }
    const fr = Math.max(0, q - Math.floor(q + 1e-6)); let L = 0; const seg = P3.slice(1).map((b, i) => { const a = P3[i], l = Math.abs(b[0] - a[0]) + Math.abs(b[1] - a[1]); L += l; return [a, b, l]; });
    for (let n = 0; n < 24; n++) {
      let d = (eksi ? n + 1 - fr : n + fr) * SP; if (d < 2 || d > L - 3) continue;
      for (const [a, b, l] of seg) { if (d <= l) { ball(BLUE, a[0] + ((b[0] - a[0]) * d) / l, a[1] + ((b[1] - a[1]) * d) / l, 0, 4.8); break; } d -= l; }
    }
  };
  const battery = () => {
    const a = pr(BX - 36, YW, 0), b = pr(BX + 36, YW, 0), k = (a[2] + b[2]) / 2, l = Math.hypot(b[0] - a[0], b[1] - a[1]) / 2, r = 15 * k, e = Math.max(1.5, r * Math.abs(Math.sin(vis)) * 0.9), sd = Math.sin(vis) >= 0 ? 1 : -1;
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
    const [X, Y, k0] = pr(BX, YW, 0), k = k0 * 0.9, R = 17 * k, y0 = Y - 30 * k;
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

  // Sarım ve açılan uç: küçük parçalar uzaktan yakına çizilir
  // Folyonun gövdeden taşan kısmı (s > OUT) gövdenin ön yüzünü örter: orası kırpılır
  const roll = (f, un, can) => {
    const L = [], tone = (c, s) => `rgb(${c.map((v) => Math.min(255, Math.round(v * s))).join()})`;
    const lerp = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
    const FO = [lerp([196, 206, 213], [120, 170, 235], f * 0.6), [238, 218, 170], lerp([206, 208, 210], [240, 150, 135], f * 0.6), [238, 218, 170]];
    const ED = [lerp([225, 233, 238], [70, 160, 255], f), [250, 232, 186], lerp([238, 238, 238], [255, 90, 70], f), [250, 232, 186]];
    for (let k = 0; k < 4; k++) {
      const E = LEN[k] * un, pts = [];
      for (let t = -TURN; t < -0.01; t += 0.2) pts.push([t, ...spot(k, t, un)]);
      for (let i = 0, n = Math.max(1, Math.round(E / 7)); i <= n; i++) pts.push([(E * i) / n, ...spot(k, (E * i) / n, un)]);
      const pap = k % 2, y1 = YT + (pap ? 3 : 0);
      for (let i = 1; i < pts.length; i++) {
        const [s0, xa, za] = pts[i - 1], [s1, xb, zb] = pts[i], low = (v) => YR - 12 + Math.max(0, Math.min(1, (v - OUT + 7) / 7)) * (18 - (pap ? 2 : 0));
        const nx = -(zb - za), nz = xb - xa, nl = Math.hypot(nx, nz) || 1, li = Math.abs((nx * (-0.45 * ca + 0.9 * sa) + nz * (0.45 * sa + 0.9 * ca)) / nl);
        const A = pr(xa, low(s0), za), B = pr(xb, low(s1), zb), C = pr(xb, y1, zb), D = pr(xa, y1, za);
        L.push({ d: (pr((xa + xb) / 2, 20, (za + zb) / 2))[3], go: () => {
          const c = tone(FO[k], 0.5 + 0.55 * li); poly([A, B, C, D]); g.fillStyle = c; g.strokeStyle = c; g.lineWidth = 0.7; g.fill(); g.stroke();
          g.strokeStyle = tone(ED[k], 1); g.lineWidth = pap ? 1.5 : 2.3; g.lineCap = 'round'; g.beginPath(); g.moveTo(D[0], D[1]); g.lineTo(C[0], C[1]); g.stroke();
          if (i === pts.length - 1) { g.strokeStyle = tone(ED[k], 0.95); g.lineWidth = 1.6; g.beginPath(); g.moveTo(B[0], B[1]); g.lineTo(C[0], C[1]); g.stroke(); }
        } });
      }
    }
    // Yükler: eksi folyoda elektron, artı folyoda elektronu gidince kalan artı
    if (un >= 1) SITES.forEach((c, n) => {
      const p = at[n], e = p * p * (3 - 2 * p), put = (k, s, y, img, r, a) => { const [x, z] = spot(k, s, 1); L.push({ d: pr(x, 20, z)[3] + (k ? 4 : 6), go: () => ball(img, x, y, z + 1, r, a) }); };
      put(0, c.a, c.y, ATOM, 2.4, 1); if (p > 0) put(0, -0.5 + (c.a + 0.5) * e, c.y, BLUE, 7.6, Math.min(1, p * 4));
      put(2, c.b, c.y, p > 0 ? RED : ATOM, p > 0 ? 3 + 5 * e : 2.4, 1); if (p > 0 && p < 1) put(2, c.b * (1 - e) + 1, c.y, BLUE, 6.6, 1);
    });
    L.sort((a, b) => a.d - b.d).forEach((x) => x.go());
    g.save();
    for (let k = 0; k < 4; k++) {
      const E = LEN[k] * un; if (E <= OUT) continue;
      const t = [], b = []; for (let i = 0; i <= 10; i++) { const [x, z] = spot(k, OUT + ((E - OUT) * i) / 10, un); t.push(pr(x, YT, z)); b.unshift(pr(x, k % 2 ? -22 : -20, z)); }
      poly([...t, ...b]); g.rect(0, 0, W, H); g.clip('evenodd');
    }
    can(); g.restore();
  };

  const draw = () => {
    const k = cv.clientWidth * (window.devicePixelRatio || 1) / W;
    if (Math.abs(cv.width - Math.round(k * W)) > 1) { cv.width = Math.round(k * W); cv.height = Math.round(k * H); }
    g.setTransform(k, 0, 0, k, 0, 0); ca = Math.cos(vis); sa = Math.sin(vis);
    const f = q / NQ, bgd = g.createRadialGradient(CX, CY, 20, CX, CY + 20, 240);
    bgd.addColorStop(0, '#2c4150'); bgd.addColorStop(1, '#0d151b'); g.fillStyle = bgd; g.fillRect(0, 0, W, H);
    const o = Math.max(0, open), lift = Math.min(1, o / 0.5), li = lift * lift * (3 - 2 * lift), u0 = Math.max(0, (o - 0.4) / 0.6), un = u0 * u0 * (3 - 2 * u0);
    const g1 = pr(CAN + 28, 20, 40), g2 = pr(CAN + 105, 20, 30); glow(g1[0], g1[1], 90, '50,130,255', 0.4 * f); glow(g2[0], g2[1], 90, '255,70,50', 0.45 * f);
    // Teller, bacaklar, alttaki eleman
    const [xl, xr] = mode === 'dol' ? [BX - 40, BX + 35] : mode === 'bos' ? [BX - 7, BX + 7] : [BX - 36, BX + 36];
    wire(LEG.arti, xl, false); wire(LEG.eksi, xr, true);
    if (mode === 'dol') battery(); else if (mode === 'bos') bulb(Math.sqrt(f)); else { const [x, y] = pr(BX, YW, 0); txt('pil yok', x, y, '#b9c8d2', 14); }
    // Alt gövde: taban, iç, sarım, ön yüz
    side(YB - 3, YB + 3, RC - 3, [[0, '#0b0d0f'], [0.35, '#4a5157'], [1, '#0b0d0f']]);
    disc(YR, RC, '#101a22'); side(YB, YR, RC, STEEL, true);
    roll(f, un, () => {
    side(YB, YR, RC, NAVY); band(YB, YR);
    g.strokeStyle = '#e8eef2'; g.lineWidth = 2; g.lineCap = 'butt'; g.beginPath(); ring(YR, RC, 0, Math.PI).forEach((v, n) => (n ? g.lineTo(v[0], v[1]) : g.moveTo(v[0], v[1]))); g.stroke();
    { const v = pr(CAN - 12, (YB + YR) / 2, RC); txt('100 µF', v[0], v[1] - 7, '#fff', 12); txt('25 V', v[0], v[1] + 8, '#fff', 12); }
    });
    // Üst gövde: açılırken yükselir ve kaybolur
    if (li < 1) {
      const up = li * 60; g.globalAlpha = 1 - li; side(YR + up, YT + 8 + up, RC, NAVY); band(YR + up, YT + 8 + up); disc(YT + 8 + up, RC, '#1c4a75'); disc(YT + 9 + up, RC - 5, '#c3ccd2', '#7b878e');
      g.strokeStyle = '#7b878e'; g.lineWidth = 1.6; for (const t of [0.6, 2.17]) { const a = pr(CAN + 26 * Math.cos(t), YT + 9 + up, 26 * Math.sin(t)), b = pr(CAN - 26 * Math.cos(t), YT + 9 + up, -26 * Math.sin(t)); g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke(); }
      g.globalAlpha = 1;
    }
    // Adlar ve işaret çizgileri
    if (un > 0.9) {
      g.globalAlpha = (un - 0.9) * 10; g.lineWidth = 1;
      for (const [t, x, n, s, c] of [['eksi folyo', 112, 0, 40, '#9ccbff'], ['yalıtkan', 190, 1, 68, '#ffdf9a'], ['artı folyo', 272, 2, 112, '#ffab9e']]) { const [a, z] = spot(n, s, 1), e = pr(a, YT + (n === 1 ? 3 : 0), z); g.strokeStyle = 'rgba(255,255,255,.45)'; g.beginPath(); g.moveTo(x, 24); g.lineTo(e[0], e[1]); g.stroke(); g.fillStyle = '#fff'; g.beginPath(); g.arc(e[0], e[1], 2.2, 0, 7); g.fill(); txt(t, x, 15, c); }
      g.globalAlpha = 1;
    }
    g.fillStyle = 'rgba(0,0,0,.45)'; g.beginPath(); g.roundRect(10, H - 33, 62, 25, 8); g.fill(); txt(`${(f * 9).toFixed(1).replace('.', ',')} V`, 41, H - 20, '#ff8f80', 16);
    if (hint > 0) txt('↔ sürükle, döndür', 274, H - 13, '#b9c8d2', 12);
  };
  const ui = () => $$('[data-m]', P).forEach((b) => { const on = b.dataset.m === mode; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
  $$('[data-m]', P).forEach((b) => b.addEventListener('click', () => { mode = b.dataset.m; msg = ''; if (mode === 'bos' && q < 1) { q = 0; say('yok'); } ui(); }));
  cv.addEventListener('pointerdown', (e) => { grab = { x: e.clientX, y: yaw }; try { cv.setPointerCapture(e.pointerId); } catch { /* eski tarayıcı */ } });
  cv.addEventListener('pointermove', (e) => { if (grab) { yaw = Math.max(-0.5, Math.min(0.7, grab.y - (e.clientX - grab.x) / 150)); hint = 0; } });
  for (const t of ['pointerup', 'pointercancel']) cv.addEventListener(t, () => { grab = null; });
  ui(); say(open < 1 ? 'ac' : 'dol'); animate(cv, (dt) => { step(dt); draw(); });
}
