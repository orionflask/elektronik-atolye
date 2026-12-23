// Bobin animasyonları: manyetik alan (Tanı) ve akımın yavaş artması, koruma diyodu (Çalışma)
import { cevir } from './dil.js';
import { $, $$, animate, calm } from './util.js';

const EL = '#2f7de0', RED = '#d33a2c', W = 340;
const WIRE = [[2, '#a8683a'], [0, '#e2ac7c']];

/* ---------- Ortak çizim parçaları ---------- */
// Yol parçaları: { len, at(d) => [x, y, önde mi] }
export const lines = (pts) => pts.slice(1).map(([x, y], i) => { const [a, b] = pts[i], len = Math.hypot(x - a, y - b); return { len, at: (d) => [a + ((x - a) * d) / len, b + ((y - b) * d) / len, true] }; });
// Sarım: iki ucu da altta, ön yüzde tel aşağıdan yukarı çıkar
const helixAt = (x0, x1, cy, R, n, t) => [x0 + ((x1 - x0) * t) / (2 * Math.PI * n), cy + R * Math.cos(t), Math.sin(t) >= -0.05];
export const helix = (x0, x1, cy, R, n, rev) => { const len = 2 * Math.PI * R * n; return { len, at: (d) => helixAt(x0, x1, cy, R, n, (rev ? len - d : d) / R) }; };
const total = (P) => P.reduce((s, p) => s + p.len, 0);
const walk = (P, d) => { for (const p of P) { if (d <= p.len) return p.at(d); d -= p.len; } return null; };
export function electrons(g, P, off, sp = 17, skip = () => false) {
  const L = total(P), n = Math.floor(L / sp), s = L / n;
  for (let i = 0; i < n; i++) {
    const p = walk(P, (((i * s + off) % L) + L) % L); if (!p || !p[2] || skip(p[0], p[1])) continue;
    g.fillStyle = EL; g.beginPath(); g.arc(p[0], p[1], 4.5, 0, 7); g.fill(); g.fillStyle = '#fff'; g.fillRect(p[0] - 2.4, p[1] - 0.7, 4.8, 1.4);
  }
}
export function wires(g, list, w = 10) {
  g.lineJoin = 'round'; g.lineCap = 'butt';
  for (const [d, c] of WIRE) { g.strokeStyle = c; g.lineWidth = w + d * 1.5; for (const pts of list) { g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke(); } }
}
// Arka yarımlar, nüve, ön yarımlar
export function coil(g, x0, x1, cy, R, n, w, core) {
  const half = (a, b) => { g.beginPath(); for (let i = 0; i <= 14; i++) { const p = helixAt(x0, x1, cy, R, n, a + ((b - a) * i) / 14); if (i) g.lineTo(p[0], p[1]); else g.moveTo(p[0], p[1]); } g.stroke(); };
  g.lineCap = 'round'; g.strokeStyle = '#8a5220'; g.lineWidth = w * 0.85;
  for (let k = 0; k < n; k++) half((2 * k + 1) * Math.PI, (2 * k + 2) * Math.PI);
  if (core) core();
  for (const [d, c] of WIRE) { g.strokeStyle = c; g.lineWidth = w + d; for (let k = 0; k < n; k++) half(2 * k * Math.PI, (2 * k + 1) * Math.PI); }
}
export function stage(P, H) {
  const cv = $('canvas', P), g = cv.getContext('2d');
  return { cv, g, begin() {
    const css = getComputedStyle(P), c = (n) => css.getPropertyValue(n).trim(), k = cv.clientWidth * (window.devicePixelRatio || 1) / W;
    if (Math.abs(cv.width - Math.round(k * W)) > 1) { cv.width = Math.round(k * W); cv.height = Math.round(k * H); }
    g.setTransform(k, 0, 0, k, 0, 0); g.clearRect(0, 0, W, H); g.globalAlpha = 1;
    return { ink: c('--ink'), mut: c('--muted'), card: c('--card'), bg: c('--card-2'), line: c('--line'), acc: c('--accent') };
  }, txt(s, x, y, c, z = 13, a = 'center') { g.fillStyle = c; g.font = `700 ${z}px system-ui, sans-serif`; g.textAlign = a; g.textBaseline = 'middle'; g.fillText(cevir(s), x, y); },
  box(x, y, w, h, r, c) { g.fillStyle = c; g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); } };
}
export const chip = (a, k, t, on) => `<button class="chip ${on ? 'on' : ''}" data-${a}="${k}" aria-pressed="${!!on}">${t}</button>`;
export const mark = (P, a, v) => $$(`[data-${a}]`, P).forEach((b) => { const on = b.dataset[a] === String(v); b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });

/* ---------- Tanı: manyetik alan ---------- */
const LEVEL = { hava: [7, 24], ferrit: [42, 100], demir: [42, 100] }, LOOPS = { hava: [1, 2], ferrit: [3, 5], demir: [3, 5] };
const WORD = (v) => (v < 10 ? 'çok küçük' : v < 30 ? 'küçük' : v < 60 ? 'büyük' : 'çok büyük');
const FMSG = {
  ver: 'Akım geçince bobinin çevresinde <b>manyetik alan</b> oluşur. Bobin mıknatıs gibi davranır.',
  ters: 'Akımın yönü değişti. <b>N</b> ve <b>S</b> kutupları yer değiştirdi.',
  kes: 'Akım kesildi, manyetik alan <b>kayboldu</b>.',
};
export function mountField(P) {
  P.innerHTML = `<canvas class="tr-cv bo-cv" role="img" aria-label="Pile bağlı bobin ve çevresindeki manyetik alan çizgileri"></canvas>
    <p class="tr-key"><span><i style="background:${EL}"></i>elektron</span><span><i class="bo-l"></i>manyetik alan çizgisi</span></p>
    <div class="chips cp-3">${chip('m', 'ver', 'Akım ver', 1)}${chip('m', 'ters', 'Ters çevir')}${chip('m', 'kes', 'Akımı kes')}</div>
    <div class="tip ev-msg br-m" aria-live="polite"></div>
    <h3>Endüktansı ne değiştirir?</h3>
    <p>Sarımı ve nüveyi değiştir, yukarıdaki alan çizgilerine bak.</p>
    <div class="co-pick"><span>Sarım</span><div class="chips">${chip('n', 0, 'Az')}${chip('n', 1, 'Çok', 1)}</div>
      <span>Nüve</span><div class="chips">${chip('core', 'hava', 'Hava')}${chip('core', 'ferrit', 'Ferrit', 1)}${chip('core', 'demir', 'Demir')}</div></div>
    <div class="co-bar" aria-live="polite"><span>Endüktans: <b data-w></b></span><div><i data-v></i></div></div>`;
  const H = 268, { cv, g, begin, txt, box } = stage(P, H), still = calm();
  const X0 = 112, X1 = 228, CY = 102, R = 27, XL = 34, XR = 306, YB = 236;
  let mode = 'ver', many = 1, core = 'ferrit', cur = 0, off = 0, flow = 0;
  const ui = () => {
    mark(P, 'm', mode); mark(P, 'n', many); mark(P, 'core', core); $('.ev-msg', P).innerHTML = FMSG[mode];
    const v = LEVEL[core][many]; $('[data-w]', P).textContent = WORD(v); $('[data-v]', P).style.width = `${v}%`;
  };
  const step = (dt) => {
    const to = mode === 'ver' ? 1 : mode === 'ters' ? -1 : 0;
    cur = still ? to : cur + (to - cur) * Math.min(1, dt / 0.35); off += cur * 34 * dt; flow += cur * 26 * dt;
  };
  const draw = () => {
    const { ink, mut, bg } = begin(), n = many ? 9 : 5, y = CY + R, a = Math.min(1, Math.abs(cur) * 1.1);
    // Alan çizgileri: bobinin içinden geçip dışarıdan kapanır; akım sol uçtan girerse alan sola bakar
    const N = LOOPS[core][many], ring = (i, s) => {
      const h = 12 + i * 11, e = 20 + i * 13, yi = CY + s * (4 + i * 4), yo = CY + s * (R + 6 + h);
      g.beginPath(); g.moveTo(X0 - 6, yi); g.lineTo(X1 + 6, yi); g.bezierCurveTo(X1 + e + 14, yi, X1 + e + 14, yo, X1 - 20, yo); g.lineTo(X0 + 20, yo); g.bezierCurveTo(X0 - e - 14, yo, X0 - e - 14, yi, X0 - 6, yi);
      return yo;
    };
    const field = () => {
      g.lineCap = 'round'; g.lineWidth = 2.2; g.strokeStyle = '#8a55e0'; g.globalAlpha = a * 0.9;
      for (let i = 0; i < N; i++) for (const s of [-1, 1]) {
        g.setLineDash([9, 6]); g.lineDashOffset = flow; ring(i, s); g.stroke(); g.setLineDash([]);
        const yo = CY + s * (R + 6 + 12 + i * 11), d = cur > 0 ? 1 : -1; g.fillStyle = '#8a55e0'; g.beginPath(); g.moveTo(170 + d * 8, yo); g.lineTo(170 - d * 5, yo - 6); g.lineTo(170 - d * 5, yo + 6); g.fill();
      }
      g.globalAlpha = 1;
    };
    wires(g, [[[X0, y], [XL, y], [XL, YB], [XR, YB], [XR, y], [X1, y]]]);
    coil(g, X0, X1, CY, R, n, 8, () => {
      if (core === 'hava') return field();
      const x = X0 - 15, w = X1 - X0 + 30, h = 2 * R - 14;
      if (core === 'ferrit') { box(x, CY - h / 2, w, h, 7, '#4a5055'); box(x + 6, CY - h / 2 + 5, w - 12, 4, 2, 'rgba(255,255,255,.22)'); } else { box(x, CY - h / 2, w, h, 1, '#9aa5ab'); g.strokeStyle = '#5e686d'; g.lineWidth = 1.2; for (let i = 1; i < 6; i++) { g.beginPath(); g.moveTo(x, CY - h / 2 + (h * i) / 6); g.lineTo(x + w, CY - h / 2 + (h * i) / 6); g.stroke(); } }
      field();
    });
    const path = [...lines([[X0, y], [XL, y], [XL, YB], [XR, YB], [XR, y], [X1, y]]), helix(X0, X1, CY, R, n, true)];
    electrons(g, path, off, 17, (px, py) => py > YB - 4 && px > 120 && px < 220);
    // Kutuplar
    if (a > 0.05) for (const [x, p] of [[X0 - 30, cur > 0], [X1 + 30, cur < 0]]) { g.globalAlpha = a; box(x - 13, CY - 13, 26, 26, 13, p ? RED : EL); txt(p ? 'N' : 'S', x, CY + 1, '#fff', 16); g.globalAlpha = 1; }
    // Pil
    if (mode === 'kes') { g.clearRect(126, YB - 9, 88, 18); txt('pil yok', 170, YB + 1, mut, 14); } else {
      const f = mode === 'ters'; g.save(); g.translate(170, YB); if (f) g.scale(-1, 1);
      box(-50, -7, 10, 14, 2, '#c9a227'); box(-43, -17, 88, 34, 6, '#2b3338'); box(-43, -17, 28, 34, 6, '#c9782b'); g.restore();
      txt('+', f ? 199 : 141, YB + 1, '#fff', 19); txt('9 V', f ? 164 : 176, YB + 1, '#fff', 14); txt('−', f ? 136 : 204, YB, '#fff', 19);
    }
    box(147, YB - 43, 46, 18, 5, bg); txt('bobin', 170, YB - 34, ink);
  };
  for (const [a, set] of [['m', (v) => { mode = v; }], ['n', (v) => { many = +v; }], ['core', (v) => { core = v; }]]) $$(`[data-${a}]`, P).forEach((b) => b.addEventListener('click', () => { set(b.dataset[a]); ui(); }));
  ui(); animate(cv, (dt) => { step(dt); draw(); });
}

/* ---------- Çalışma: akım yavaş artar, kesilince ters gerilim ---------- */
const RMSG = {
  ilk: 'Akım ver’e bas, lambanın nasıl parladığına bak.',
  art: 'Bobin akımın birden artmasına <b>karşı koyar</b>. Lamba yavaşça parlar.',
  tam: 'Akım en büyük değerine ulaştı. Bobin artık <b>düz bir tel</b> gibidir.',
  kiv: 'Akım birden kesildi. Bobin yüksek bir <b>ters gerilim</b> üretti, anahtarda <b>kıvılcım</b> çıktı.',
  diy: 'Bobinin akımı <b>diyottan</b> dolaşıp yavaşça azalır. Kıvılcım çıkmaz.',
  son: 'Akım bitti, lamba söndü.',
};
export function mountRise(P) {
  P.innerHTML = `<p><b>Akım ver:</b> Anahtar kapanır, lamba yavaşça parlar.<br><b>Akımı kes:</b> Anahtar açılır, bobin ters gerilim üretir.</p>
    <div class="chips cp-3 da-f">${chip('d', 0, 'Diyotsuz', 1)}${chip('d', 1, 'Koruma diyotlu')}</div>
    <canvas class="tr-cv br-cv" role="img" aria-label="Pil, anahtar, bobin ve lambalı devre. Altta akımın zamanla değişimi."></canvas>
    <div class="btn-row bo-b"><button class="btn" data-a="1">Akım ver</button><button class="btn ghost" data-a="0">Akımı kes</button></div>
    <div class="tip ev-msg oh-m2 br-m" aria-live="polite"></div>
    <div class="note"><b>Ne kadar sürer?</b>Endüktans büyüdükçe akım daha yavaş artar.<div class="formula">τ = L ÷ R</div>Akım 1τ sonunda %63’e, yaklaşık <b class="in">5τ</b> sonunda en büyük değerine ulaşır. 100 mH ve 100 Ω için τ = 1 milisaniyedir.</div>
    <div class="note"><b>Koruma diyodu nerede kullanılır?</b>Röle ve motor bobinlerinde. Diyot ters bağlanır, akım kesilince yüksek gerilimin öbür elemanları bozmasını önler.</div>`;
  const H = 306, SPAN = 8, { cv, g, begin, txt, box } = stage(P, H), still = calm();
  const XB = 36, XS = 74, XD = 134, X0 = 164, X1 = 236, XL = 300, YU = 48, YA = 150, R = 15, N = 6;
  let on = false, dio = 0, i = 0, t = 0, spark = 0, oB = 0, oA = 0, oC = 0, hist = [], msg = '';
  const say = (k) => { if (k !== msg) { msg = k; $('.ev-msg', P).innerHTML = RMSG[k]; } };
  const step = (dt) => {
    t += dt; if (on) i += (1.004 - i) * (dt / 1.1); else if (dio) i = Math.max(0, i - (i + 0.01) * (dt / 1.1)); else i = 0;
    i = Math.min(1, i); spark = Math.max(0, spark - dt / 0.7);
    oB += i * 46 * dt; if (on) oA += i * 46 * dt; else oC += i * 46 * dt;
    hist.push([t, i, on ? 1 : 0]); while (hist[0][0] < t - SPAN) hist.shift();
    if (on) say(i > 0.97 ? 'tam' : 'art'); else if (dio && i > 0.02) say('diy'); else if (msg === 'diy') say('son');
  };
  const draw = () => {
    const { ink, mut, card, line, acc } = begin(), nodeU = [XD, YU], nodeA = [XD, YA], glow = i * i;
    const A1 = [[XD, YU], [XS + 30, YU]], A2 = [[XS, YU], [XB, YU], [XB, YA], [XD, YA]], B1 = [[XD, YU], [X0, YU]], B2 = [[X1, YU], [XL, YU], [XL, YA], [XD, YA]];
    wires(g, [A1, A2, B1, B2, ...(dio ? [[nodeU, nodeA]] : [])], 9);
    coil(g, X0, X1, YU - R, R, N, 6, () => box(X0 - 8, YU - R - 7, X1 - X0 + 16, 14, 4, '#4a5055'));
    // Elektronlar: kaynak kolu, yük kolu, diyot kolu
    electrons(g, lines([[XD, YU], [XB, YU], [XB, YA], [XD, YA]]), oA, 17, (x, y) => (y === YU && x < XS + 34 && x > XS - 6 && !on) || (x === XB && y > 66 && y < 132));
    electrons(g, [...lines([[XD, YA], [XL, YA], [XL, YU], [X1, YU]]), helix(X0, X1, YU - R, R, N, true), ...lines([[X0, YU], [XD, YU]])], oB, 17, (x, y) => x === XL && y > 78 && y < 122);
    if (dio) {
      electrons(g, lines([nodeU, nodeA]), oC, 17, (x, y) => y > 82 && y < 118);
      box(XD - 10, 82, 20, 36, 4, '#22282c'); box(XD - 10, 87, 20, 6, 0, '#dfe5e8'); txt('diyot', XD + 15, 101, ink, 13, 'left');
    }
    // Anahtar
    for (const x of [XS, XS + 30]) box(x - 5, YU - 5, 10, 10, 5, ink);
    g.strokeStyle = ink; g.lineWidth = 5; g.lineCap = 'round'; g.beginPath(); g.moveTo(XS, YU); g.lineTo(on ? XS + 30 : XS + 25, on ? YU : YU - 18); g.stroke(); txt('anahtar', XS + 14, YU + 18, ink);
    if (spark > 0) { g.globalAlpha = spark; g.lineWidth = 3; for (let q = 0; q < 3; q++) { g.strokeStyle = q ? '#ffb300' : '#ff6a00'; g.beginPath(); g.moveTo(XS + 25, YU - 18); for (let j = 1; j < 5; j++) g.lineTo(XS + 25 + j * 1.2 + (Math.random() - 0.5) * 13, YU - 18 + j * 3.6); g.lineTo(XS + 30, YU); g.stroke(); } g.globalAlpha = 1; }
    // Pil
    box(XB - 7, 58, 14, 9, 2, '#c9a227'); box(XB - 17, 64, 34, 66, 6, '#2b3338'); box(XB - 17, 64, 34, 22, 6, '#c9782b'); txt('+', XB, 76, '#fff', 18); txt('9 V', XB, 101, '#fff', 13); txt('−', XB, 120, '#fff', 18);
    // Lamba
    if (glow > 0.02) { const m = g.createRadialGradient(XL, 100, 8, XL, 100, 42); m.addColorStop(0, `rgba(255,205,50,${0.85 * glow})`); m.addColorStop(1, 'rgba(255,205,50,0)'); g.fillStyle = m; g.fillRect(XL - 42, 58, 84, 84); }
    box(XL - 20, 80, 40, 40, 20, card); g.globalAlpha = glow; box(XL - 20, 80, 40, 40, 20, '#ffd54a'); g.globalAlpha = 1;
    g.strokeStyle = glow > 0.4 ? '#5a4300' : ink; g.lineWidth = 2.5; g.beginPath(); g.arc(XL, 100, 20, 0, 7); g.moveTo(XL - 14, 86); g.lineTo(XL + 14, 114); g.moveTo(XL + 14, 86); g.lineTo(XL - 14, 114); g.stroke();
    txt('bobin', 200, YU + 18, ink); txt('lamba', XL - 44, 101, ink);
    // Akım eğrisi
    const GX = 8, GY = 186, GW = 324, GH = 112, Y = (v) => GY + GH - 14 - v * (GH - 34), Xt = (h) => GX + GW - 10 - ((t - h) / SPAN) * (GW - 26);
    txt('Akım', GX + 2, GY - 12, acc, 13, 'left'); g.strokeStyle = mut; g.lineWidth = 2; g.setLineDash([5, 4]); g.beginPath(); g.moveTo(206, GY - 12); g.lineTo(230, GY - 12); g.stroke(); g.setLineDash([]); txt('bobin olmasaydı', 236, GY - 12, mut, 12, 'left');
    g.fillStyle = card; g.strokeStyle = line; g.lineWidth = 1.2; g.beginPath(); g.roundRect(GX, GY, GW, GH, 8); g.fill(); g.stroke();
    g.strokeStyle = mut; g.lineWidth = 1; g.beginPath(); g.moveTo(GX + 10, Y(0)); g.lineTo(GX + GW - 8, Y(0)); g.stroke();
    const plot = (n) => { g.beginPath(); hist.forEach((h, j) => (j ? g.lineTo(Xt(h[0]), Y(h[n])) : g.moveTo(Xt(h[0]), Y(h[n])))); g.stroke(); };
    g.lineJoin = 'round'; g.strokeStyle = mut; g.lineWidth = 1.8; g.setLineDash([5, 4]); plot(2); g.setLineDash([]); g.strokeStyle = acc; g.lineWidth = 3; plot(1);
  };
  const set = (v) => {
    if (!v && on && !dio && i > 0.05) { spark = 1; say('kiv'); } else if (!v && !on) say('ilk');
    on = v; $$('[data-a]', P).forEach((b) => b.classList.toggle('ghost', (b.dataset.a === '1') === on));
    if (still) for (let k = 0; k < 400; k++) step(0.016);
  };
  $$('[data-a]', P).forEach((b) => b.addEventListener('click', () => set(b.dataset.a === '1')));
  $$('[data-d]', P).forEach((b) => b.addEventListener('click', () => { dio = +b.dataset.d; on = false; i = 0; spark = 0; hist = []; mark(P, 'd', dio); set(false); say('ilk'); }));
  say('ilk'); animate(cv, (dt) => { if (!still || !hist.length) step(dt); draw(); });
}
