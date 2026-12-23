// Kart yapımı: öğrenci R1 + LED kartını temizlemekten çalıştırmaya kadar kendisi yapar
import { cevir } from './dil.js';
import { $, $$ } from './util.js';
import { INK, CU } from './topics-solder.js';
import { CARD, BOARD } from './topics-pcb.js';

const W = 320, H = 200, K = 3, BG = '#f7f5ef', RED = '#c0392b', GRN = '#12855a';
const flip = ([x, y]) => [W - x, y];
const NETS = CARD.seri.T.map((n) => n.map((p) => p.map(flip)));           // bakır yüzden yollar
const PINS = [[56, 64, 0], [104, 64, 0], [184, 64, 1], [244, 80, 1], [244, 120, 2], [56, 136, 2]];
const PAD = PINS.map(([x, y, n]) => [W - x, y, n]);                       // bakır yüzden pedler
const LEDP = [3, 4];
const dist = (a, b, x, y) => Math.hypot(a - x, b - y);
// Yolların üstündeki denetim noktaları: [x, y, bağlantı]
const MARK = [];
NETS.forEach((n, i) => n.forEach((p) => p.slice(1).forEach((b, j) => {
  const a = p[j], L = dist(...a, ...b), k = Math.ceil(L / 4);
  for (let q = 0; q <= k; q++) MARK.push([a[0] + (b[0] - a[0]) * q / k, a[1] + (b[1] - a[1]) * q / k, i]);
})));
const layer = () => { const c = document.createElement('canvas'); c.width = W * K; c.height = H * K; const g = c.getContext('2d', { willReadFrequently: true }); g.scale(K, K); g.lineCap = g.lineJoin = 'round'; return [c, g]; };

/* ---------- Çizimler ---------- */
const box = (g, x, y, w, h, r, f, s, lw = 1.5) => { g.beginPath(); g.roundRect(x, y, w, h, r); if (f) { g.fillStyle = f; g.fill(); } if (s) { g.strokeStyle = s; g.lineWidth = lw; g.stroke(); } };
const disc = (g, x, y, r, f, s, lw = 1.5) => { g.beginPath(); g.arc(x, y, r, 0, 7); if (f) { g.fillStyle = f; g.fill(); } if (s) { g.strokeStyle = s; g.lineWidth = lw; g.stroke(); } };
const path = (g, p, c, w) => { g.beginPath(); p.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.strokeStyle = c; g.lineWidth = w; g.stroke(); };
const word = (g, s, x, y, z = 14, c = INK, a = 'center') => { g.font = `800 ${z}px system-ui, sans-serif`; g.textAlign = a; g.fillStyle = c; g.fillText(cevir(s), x, y); };
const plate = (g, f) => box(g, 18, 14, 284, 172, 6, f, '#8f7740', 2);

// Üstten görünen elemanlar: [ad, deliklerin yeri, çizim]. x, y iki deliğin ortası
const PART = {
  R1: { n: 'R1', pin: [[-40, 0], [40, 0]], at: [144, 64], d: (g) => { path(g, [[-40, 0], [40, 0]], '#7d8589', 3); box(g, -22, -9, 44, 18, 7, '#e2c48d', '#7a5b24', 1.8); [[-11, '#ef6c00'], [-2, '#ef6c00'], [12, '#6d3b1e']].forEach(([x, c]) => path(g, [[x, -8], [x, 8]], c, 4)); } },
  LED: { n: 'LED', pin: [[0, -20], [0, 20]], at: [244, 100], d: (g, o) => {
    if (o.lit) disc(g, 0, 0, 30 + 16 * o.lit, `rgba(255,90,60,${0.35 * o.lit})`);
    g.save(); if (o.rev) g.rotate(Math.PI); g.beginPath(); g.moveTo(-22, 19); g.arc(0, 0, 29, 2.429, 0.7126); g.closePath(); g.fillStyle = '#e0463a'; g.fill(); g.strokeStyle = '#8e1f17'; g.lineWidth = 2; g.stroke(); g.restore();
    disc(g, 0, -4, 12, o.lit ? `rgba(255,243,196,${0.5 + 0.5 * o.lit})` : '#ff8a80'); } },
  KL: { n: 'Klemens', pin: [[0, -36], [0, 36]], at: [56, 100], d: (g) => { box(g, -16, -54, 32, 108, 3, '#4f9a6a', '#1b5a42', 2); disc(g, 0, -36, 9, '#d7dcdf', '#59646b'); disc(g, 0, 36, 9, '#d7dcdf', '#59646b'); } },
};
const part = (g, k, x, y, o = {}) => { g.save(); g.translate(x, y); PART[k].d(g, o); g.restore(); };

/* ---------- Lehim durumları ---------- */
const LIM = [900, 1500, 2500, 3300]; // ms: soğuk | yetersiz | iyi | aşırı
const kind = (ms) => (ms < LIM[0] ? 'soguk' : ms < LIM[1] ? 'az' : ms < LIM[2] ? 'iyi' : 'cok');
function solder(g, x, y, k) {
  if (k === 'soguk') {
    g.beginPath(); [[-9, -3], [-4, -10], [3, -7], [9, -8], [8, 0], [11, 6], [3, 10], [-3, 7], [-10, 8]].forEach(([a, b], i) => (i ? g.lineTo(x + a, y + b) : g.moveTo(x + a, y + b))); g.closePath();
    g.fillStyle = '#7f888d'; g.fill(); g.strokeStyle = '#4e565a'; g.lineWidth = 1.5; g.stroke(); [[-3, -2], [3, 3], [-4, 4], [4, -3]].forEach(([a, b]) => disc(g, x + a, y + b, 1.3, '#4e565a'));
  } else {
    const r = { az: 5.5, iyi: 10, cok: 16 }[k];
    disc(g, x, y, r, '#c3cbcf', '#6d7579'); disc(g, x - r * 0.3, y - r * 0.3, r * 0.32, '#fff');
  }
}

/* ---------- Çalışma ---------- */
export function mountKart(P) {
  let S, dull, ink, trk, vis, down = null, raf = 0, last = 0, say = '', tone = '';
  const cv = document.createElement('canvas'); cv.width = W * K; cv.height = H * K; cv.className = 'ky-cv'; cv.setAttribute('role', 'img');
  const g = cv.getContext('2d');

  function reset() {
    S = { i: 0, ph: 0, done: false, tool: 'kalem', grid: null, wear: new Set(), e: 0, hole: [], pick: null, pos: null, rev: true, put: new Set(), s: PAD.map(() => null), first: 0, hold: null, bridge: false, fix: 'isit', meas: false, v: 0, on: false, flash: null, bits: null };
    dull = layer(); ink = layer(); trk = layer(); vis = layer();
    plate(dull[1], '#a98055'); dull[1].fillStyle = 'rgba(70,45,25,.28)';
    [[70, 60, 26], [150, 130, 34], [240, 70, 22], [250, 150, 18], [100, 150, 16], [170, 45, 14]].forEach(([x, y, r]) => { dull[1].beginPath(); dull[1].ellipse(x, y, r, r * 0.6, 0.5, 0, 7); dull[1].fill(); });
    say = ''; tone = '';
  }
  // Silinecek yerler 8 birimlik karelerle sayılır
  const cells = (f) => { const m = []; for (let y = 20; y < 184; y += 8) for (let x = 24; x < 300; x += 8) if (f(x, y)) m.push([x, y]); return { m, all: m.length }; };
  const rub = (gx, x, y, r) => {
    gx.save(); gx.globalCompositeOperation = 'destination-out'; path(gx, [down.p, [x, y]], '#000', r * 2); gx.restore();
    const [a, b] = down.p, n = Math.max(1, Math.ceil(dist(a, b, x, y) / 8));
    S.grid.m = S.grid.m.filter(([u, v]) => { for (let q = 0; q <= n; q++) if (dist(a + (x - a) * q / n, b + (y - b) * q / n, u, v) < r) return false; return true; });
    return 1 - S.grid.m.length / S.grid.all;
  };
  const read = () => { const [c, k] = layer(); k.drawImage(ink[0], 0, 0, W, H); const d = c.getContext('2d').getImageData(0, 0, W * K, H * K).data, m = new Uint8Array(W * H); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) m[y * W + x] = d[((y * K + 1) * W * K + x * K + 1) * 4 + 3] > 110 ? 1 : 0; return m; };
  const drawGuide = (gx) => { NETS.forEach((n) => n.forEach((p) => path(gx, p, INK, 10))); PAD.forEach(([x, y]) => disc(gx, x, y, 11, INK)); };

  // Boyalı yolları denetle: eksik noktalar ve birleşmiş bağlantılar
  function check() {
    const m = read(), at = (x, y) => m[Math.round(y) * W + Math.round(x)], miss = [];
    MARK.forEach(([x, y]) => { if (!at(x, y)) miss.push([x, y]); });
    PAD.forEach(([x, y]) => { for (let a = 0; a < 6.2; a += 0.785) if (!at(x + 7 * Math.cos(a), y + 7 * Math.sin(a))) { miss.push([x, y]); break; } });
    if (miss.length) { S.flash = miss; return 'eksik'; }
    const id = new Int32Array(W * H); let c = 0; const net = {};
    const fill = (s) => { c++; const q = [s]; id[s] = c; while (q.length) { const p = q.pop(), x = p % W; for (const o of [p - W, p + W, x ? p - 1 : -1, x < W - 1 ? p + 1 : -1]) if (o >= 0 && o < W * H && m[o] && !id[o]) { id[o] = c; q.push(o); } } };
    for (const [x, y, n] of MARK) { const p = Math.round(y) * W + Math.round(x); if (!id[p]) fill(p); (net[id[p]] ||= new Set()).add(n); }
    const bad = Object.entries(net).find(([, s]) => s.size > 1);
    if (bad) {
      const f = []; for (let y = 16; y < 184; y += 5) for (let x = 20; x < 300; x += 5) if (id[y * W + x] === +bad[0] && MARK.every(([a, b]) => dist(a, b, x, y) > 12) && PAD.every(([a, b]) => dist(a, b, x, y) > 15)) f.push([x, y]);
      S.flash = f; return 'kopru';
    }
    return '';
  }
  // Boyanın altında kalan bakır, öğrencinin kendi çizdiği yoldur
  function makeTracks() {
    const [, k] = trk; k.clearRect(0, 0, W, H); k.save(); k.drawImage(ink[0], 0, 0, W, H); k.globalCompositeOperation = 'source-in'; k.fillStyle = CU; k.fillRect(0, 0, W, H); k.restore();
    vis[1].clearRect(0, 0, W, H); vis[1].drawImage(ink[0], 0, 0, W, H);
  }

  /* ---------- Sahne ---------- */
  const copper = () => {
    plate(g, BOARD);
    if (S.i < 2 || S.e < 1) { g.save(); g.globalAlpha = 1 - S.e; plate(g, CU); g.restore(); }
    if (S.e > 0) g.drawImage(trk[0], 0, 0, W, H);
  };
  const holes = (legs) => S.hole.forEach((i) => { const [x, y] = PAD[i]; disc(g, x, y, 4, '#2c3033'); if (legs) disc(g, x, y, 2.8, '#dfe5e8', '#6d7579', 0.8); });
  const joints = () => {
    if (S.bridge) { const [a, b] = LEDP.map((i) => PAD[i]); g.beginPath(); g.moveTo(a[0] - 8, a[1]); g.quadraticCurveTo(a[0] - 4, 100, b[0] - 8, b[1]); g.lineTo(b[0] + 8, b[1]); g.quadraticCurveTo(a[0] + 4, 100, a[0] + 8, a[1]); g.closePath(); g.fillStyle = '#c3cbcf'; g.fill(); g.strokeStyle = '#6d7579'; g.lineWidth = 1.5; g.stroke(); }
    S.s.forEach((k, i) => { if (k) solder(g, PAD[i][0], PAD[i][1], k); });
    if (S.bridge) path(g, [[PAD[3][0] - 1, 90], [PAD[3][0] - 1, 110]], '#e9eef0', 5);
  };
  const flashes = () => S.flash?.forEach(([x, y]) => disc(g, x, y, 5, 'rgba(255,40,30,.85)', '#fff', 1));
  const iron = (x, y, hot) => { g.save(); g.translate(x, y); g.rotate(-0.75); g.beginPath(); g.moveTo(0, -2); g.lineTo(26, -6); g.lineTo(26, 6); g.lineTo(0, 2); g.closePath(); g.fillStyle = hot ? '#e08a3a' : '#b9853f'; g.fill(); box(g, 26, -7, 34, 14, 2, '#b9c1c5', '#6d7579'); box(g, 60, -9, 70, 18, 6, '#2f5f8f', '#1d3d5e'); g.restore(); };
  function gauge(ms) {
    const x0 = 40, w = 240, T = 4200, X = (v) => x0 + w * Math.min(1, v / T), Z = [[0, LIM[0], '#8b9499', 'Soğuk'], [LIM[0], LIM[1], '#d9a62e', 'Az'], [LIM[1], LIM[2], GRN, 'İyi'], [LIM[2], T, RED, 'Fazla']];
    box(g, 32, 160, 256, 38, 8, '#fff', '#59646b');
    Z.forEach(([a, b, c, s]) => { g.fillStyle = c; g.fillRect(X(a), 180, X(b) - X(a), 11); word(g, s, (X(a) + X(b)) / 2, 175, 12, INK); });
    path(g, [[X(ms), 176], [X(ms), 195]], INK, 4);
  }
  function drawTop(o = {}) {
    plate(g, BOARD);
    g.save(); g.globalAlpha = 0.42; g.translate(W, 0); g.scale(-1, 1); g.drawImage(trk[0], 0, 0, W, H); g.restore();
    word(g, '+', 30, 70, 19); word(g, '−', 30, 142, 19);
    PINS.forEach(([x, y]) => disc(g, x, y, 4.5, '#2c3033'));
    S.put.forEach((k) => part(g, k, ...PART[k].at, o));
  }
  function scene() {
    g.setTransform(K, 0, 0, K, 0, 0); g.lineCap = g.lineJoin = 'round'; g.fillStyle = BG; g.fillRect(0, 0, W, H);
    STEP[S.i].draw();
  }

  /* ---------- Adımlar ---------- */
  const msg = (s, t = '') => { say = s; tone = t; const e = $('.ky-msg', P); if (e) { e.textContent = s; e.dataset.t = t; } };
  const finish = (s) => { S.done = true; down = null; say = s; tone = 'ok'; ui(); };
  const nearest = (L, x, y) => L.map((p, i) => [dist(p[0], p[1], x, y), i]).sort((a, b) => a[0] - b[0])[0];
  const seg = (a, L, on) => `<div class="chips ky-chips">${L.map(([k, t]) => `<button class="chip ${on(k) ? 'on' : ''}" aria-pressed="${on(k)}" data-${a}="${k}">${t}</button>`).join('')}</div>`;
  const leftBad = () => S.s.filter((k) => k !== 'iyi').length + (S.bridge ? 1 : 0);

  const STEP = [
    { n: 'Plaketi temizle', txt: () => 'Bakır kirli. Parmağını sürükle, her yeri <b>zımparala</b>.',
      enter() { S.grid = cells(() => true); },
      draw() { copper(); g.drawImage(dull[0], 0, 0, W, H); if (down) { box(g, down.p[0] - 20, down.p[1] - 15, 40, 30, 4, '#c9a27c', '#5c3a22', 2); } },
      move(x, y) { const r = rub(dull[1], x, y, 20); if (r > 0.96) { this.skip(); finish('Bakır parladı. Artık parmağınla dokunma, yağ boyayı tutturmaz.'); } else msg(`Temizlenen: %${Math.round(r * 100)}`); },
      skip() { dull[1].clearRect(0, 0, W, H); } },

    { n: 'Devreyi kalemle çiz', txt: () => 'Soluk çizgilerin üstünden <b>kalemle</b> geç. Yolları ve pedleri doldur.',
      ctl: () => `${seg('tool', [['kalem', 'Kalem'], ['silgi', 'Silgi']], (k) => k === S.tool)}<div class="btn-row"><button class="btn" data-check>Kontrol et</button></div>`,
      draw() {
        copper(); g.save(); g.globalAlpha = 0.5; NETS.forEach((n) => n.forEach((p) => path(g, p, '#fff', 7))); PAD.forEach(([x, y]) => disc(g, x, y, 11, '#fff')); g.restore();
        g.drawImage(ink[0], 0, 0, W, H); flashes(); if (down && S.tool === 'silgi') disc(g, ...down.p, 9, 'rgba(255,255,255,.7)', '#59646b');
      },
      stroke(x, y) {
        const k = ink[1]; k.save(); k.beginPath(); k.rect(19, 15, 282, 170); k.clip();
        if (S.tool === 'silgi') { k.globalCompositeOperation = 'destination-out'; path(k, [down.p, [x, y]], '#000', 18); }
        else { path(k, [down.p, [x, y]], INK, 11); PAD.forEach(([a, b]) => { if (dist(a, b, x, y) < 9) disc(k, a, b, 11, INK); }); }
        k.restore(); S.flash = null;
      },
      start(x, y) { this.stroke(x + 0.1, y); }, move(x, y) { this.stroke(x, y); },
      check() {
        const r = check();
        if (!r) { S.flash = null; return finish('Üç bağlantı da tamam. Boyanın altındaki bakır asitten korunacak.'); }
        msg(r === 'eksik' ? 'Kırmızı yerlerde boya eksik. Boş kalan yer erir, yol kopar.' : 'İki yol boyayla birleşmiş, kısa devre olur. Kırmızı yeri silgiyle temizle.', 'no'); scene();
      },
      skip() { ink[1].clearRect(0, 0, W, H); drawGuide(ink[1]); S.flash = null; } },

    { n: 'Asit banyosu',
      txt: () => ['Karışımı <b>öğretmen</b> hazırladı. Önce koruyucularını giy.', 'Kabı sallamak için parmağını <b>sağa sola</b> sürükle.', 'Kart asitli. Önce <b>bol suyla yıka</b>.', 'Boyayı silmek için parmağını yolların üstünde <b>sürükle</b>.'][S.ph],
      enter() { S.ph = 0; S.e = 0; makeTracks(); },
      ctl: () => [`${seg('wear', [['g', 'Gözlük'], ['e', 'Eldiven'], ['o', 'Önlük']], (k) => S.wear.has(k))}<div class="btn-row"><button class="btn" data-dip>Banyoya koy</button></div>`, '<div class="btn-row"><button class="btn" data-out>Maşayla çıkar</button></div>', '<div class="btn-row"><button class="btn" data-wash>Yıka</button></div>', ''][S.ph],
      draw() {
        const a = S.ph === 1 ? (S.tilt || 0) : 0;
        if (S.ph === 1) { box(g, 4 + a, 2, 312, 196, 18, '#eef2f4', '#8b9499', 3); box(g, 12 + a, 9, 296, 182, 11, '#a9d3c0'); }
        g.save(); if (S.ph === 1) { g.translate(26 + a * 1.4, 16); g.scale(0.84, 0.84); }
        copper(); g.drawImage(vis[0], 0, 0, W, H); g.restore();
        if (S.ph === 1) {
          box(g, 12 + a, 9, 296, 182, 11, 'rgba(110,185,155,.25)');
          if (S.e < 1) for (let i = 0; i < 26; i++) { const t = (last / 900 + i * 0.37) % 1; disc(g, 40 + (i * 53) % 240 + a, 30 + (i * 37) % 140 - 10 * t, 1.5 + 2.5 * t, `rgba(255,255,255,${0.8 * (1 - t)})`); }
          word(g, `Eriyen bakır: %${Math.round(S.e * 100)}`, 160 + a, 184, 14);
        }
        if (S.ph === 2) for (let i = 0; i < 14; i++) disc(g, 40 + (i * 71) % 240, 30 + (i * 43) % 140, 3.5, 'rgba(110,190,150,.9)', '#5a9c80', 1);
        if (S.ph === 3 && down) box(g, down.p[0] - 18, down.p[1] - 13, 36, 26, 8, '#f4f6f7', '#8b9499', 2);
      },
      start() { if (S.ph === 1) run(); },
      move(x, y) {
        if (S.ph === 1) {
          const dx = x - down.p[0]; S.tilt = Math.max(-8, Math.min(8, (S.tilt || 0) + dx * 0.12)); const was = S.e; S.e = Math.min(1, S.e + Math.abs(dx) / 2600);
          if (S.e === 1 && was < 1) msg('Açık bakır bitti. Hemen çıkar, uzun kalırsa yollar da incelir.', 'ok'); else if (S.e < 1) msg('Sallayınca hava kabarcıkları gider, bakır daha hızlı erir.');
        } else if (S.ph === 3) { const r = rub(vis[1], x, y, 16); if (r > 0.97) { this.skip(); finish('Bakır yollar ortaya çıktı. Bunlar senin çizdiğin yollar.'); } else msg(`Silinen boya: %${Math.round(r * 100)}`); }
      },
      skip() { S.e = 1; S.ph = 3; S.tilt = 0; vis[1].clearRect(0, 0, W, H); } },

    { n: 'Delikleri del', txt: () => 'Her pedin <b>tam ortasına</b> dokun, matkap orayı deler.',
      draw() { copper(); PAD.forEach(([x, y], i) => { if (!S.hole.includes(i)) path(g, [[x - 3, y], [x + 3, y]], INK, 1.5), path(g, [[x, y - 3], [x, y + 3]], INK, 1.5); }); holes(); if (S.bits) { const q = Math.min(1, (last - S.bits.t) / 350), [x, y] = S.bits.p; for (let i = 0; i < 8; i++) disc(g, x + Math.cos(i * 0.8) * (6 + 14 * q), y + Math.sin(i * 0.8) * (6 + 14 * q), 1.6, `rgba(120,80,30,${1 - q})`); if (q === 1) S.bits = null; } },
      start(x, y) {
        const [d, i] = nearest(PAD, x, y);
        if (d < 24 && S.hole.includes(i)) return msg('Bu ped delindi. Başka pede geç.');
        if (d > 24) return msg('Orada ped yok. Yalnız pedler delinir.', 'no');
        if (d > 12) return msg('Merkezi kaçırdın, matkap pedi koparır. Tam ortaya dokun.', 'no');
        S.hole.push(i); S.bits = { p: PAD[i], t: performance.now() }; run();
        if (S.hole.length === PAD.length) finish('Bütün delikler açıldı. Çapakları zımparayla al, tozunu sil.'); else msg(`${S.hole.length} / ${PAD.length} delik açıldı. Gözlüğün takılı kalsın.`);
      },
      skip() { S.hole = PAD.map((_, i) => i); S.bits = null; } },

    { n: 'Elemanları tak', txt: () => 'Kart çevrildi, <b>bakırsız yüze</b> bakıyorsun. Elemanı seç, parmağınla <b>deliklerine kaydır</b>.',
      ctl: () => `${seg('pick', Object.entries(PART).filter(([k]) => !S.put.has(k)).map(([k, p]) => [k, p.n]), (k) => k === S.pick)}${S.pick === 'LED' ? '<div class="btn-row"><button class="btn ghost" data-turn>LED’i çevir</button></div>' : ''}`,
      draw() { drawTop(); if (S.pick) { g.save(); g.globalAlpha = 0.88; part(g, S.pick, ...S.pos, { rev: S.pick === 'LED' && S.rev }); g.restore(); PART[S.pick].pin.forEach(([a, b]) => disc(g, S.pos[0] + a, S.pos[1] + b, 3, '#fff', INK)); } },
      start() { if (!S.pick) msg('Önce aşağıdan bir eleman seç.', 'no'); },
      // Parmak elemanı kapatmasın diye eleman, dokunulan yere zıplamaz; parmak kadar kayar
      move(x, y) { if (S.pick) S.pos = [Math.max(10, Math.min(310, S.pos[0] + x - down.p[0])), Math.max(10, Math.min(190, S.pos[1] + y - down.p[1]))]; },
      up() {
        if (!S.pick) return;
        const hit = Object.entries(PART).map(([k, p]) => [dist(...p.at, ...S.pos), k]).sort((a, b) => a[0] - b[0])[0];
        if (hit[0] > 24) return msg('Bacaklar deliklere gelmedi. Biraz daha kaydır.', 'no');
        if (hit[1] !== S.pick) return msg('Bacakların aralığı bu deliklere uymuyor.', 'no');
        S.pos = [...PART[S.pick].at];
        if (S.pick === 'LED' && S.rev) return msg('LED ters duruyor. Düz kenar eksi yola, yani alta bakmalı. LED’i çevir.', 'no');
        this.place();
      },
      place() { S.put.add(S.pick); S.pick = null; if (S.put.size === 3) finish('Üç eleman da yerinde. Bacakları hafifçe kıvır ki kartı çevirince düşmesin.'); else { say = 'Oturdu. Sıradaki elemanı seç.'; tone = 'ok'; ui(); } },
      skip() { S.put = new Set(Object.keys(PART)); S.pick = null; } },

    { n: 'Lehimle', txt: () => 'Pede <b>basılı tut</b>, gösterge <b>İyi</b> bölgesine gelince parmağını kaldır.',
      draw() { copper(); holes(1); joints(); if (S.hold) { const [x, y] = PAD[S.hold.i]; const m = last - S.hold.t; if (m > LIM[0]) solder(g, x, y, kind(m)); disc(g, x, y, 14, null, '#ef6a2a', 2.5); iron(x + 5, y - 5, 1); gauge(m); } },
      start(x, y) {
        const [d, i] = nearest(PAD, x, y);
        if (d > 20) return msg('Pedin üstüne bas.', 'no');
        if (S.s[i]) return msg('Bu ped lehimli. Boş bir pede geç.');
        S.hold = { i, t: performance.now() }; last = S.hold.t; msg('Ped ve bacak birlikte ısınıyor…'); run();
      },
      up() {
        if (!S.hold) return; const k = kind(performance.now() - S.hold.t); S.s[S.hold.i] = k; S.hold = null; if (k === 'iyi') S.first++;
        const T = { soguk: 'Erken bıraktın: soğuk lehim. Sonraki adımda düzelteceksin.', az: 'Az lehim gitti: yetersiz lehim. Sonraki adımda düzelteceksin.', iyi: 'İyi lehim: parlak ve düzgün.', cok: 'Geç bıraktın: aşırı lehim. Sonraki adımda düzelteceksin.' }[k];
        if (S.s.every(Boolean)) finish(`${T} Altı pedin ${S.first} tanesi ilk seferde iyi oldu.`); else msg(T, k === 'iyi' ? 'ok' : 'no');
      },
      skip() { S.s = S.s.map((k) => k || 'iyi'); S.hold = null; } },

    { n: 'Hatalı lehimleri düzelt', txt: () => 'Alıştırma olsun diye kartına <b>iki hata</b> ekledik. Aracı seç, hatalı yere dokun.',
      enter() { S.bridge = true; const L = [0, 1, 2, 5]; S.s[L[Math.floor(Math.random() * L.length)]] = 'soguk'; LEDP.forEach((i) => { if (S.s[i] === 'cok') S.s[i] = 'iyi'; }); say = `Düzeltilecek yer: ${leftBad()}`; },
      ctl: () => seg('fix', [['isit', 'Yeniden ısıt'], ['ekle', 'Lehim ekle'], ['pompa', 'Pompa']], (k) => k === S.fix),
      draw() { copper(); holes(1); joints(); },
      start(x, y) {
        const [d, i] = nearest(PAD, x, y), mid = S.bridge && Math.abs(x - PAD[3][0]) < 16 && y > 88 && y < 112, led = S.bridge && LEDP.includes(i) && d < 20;
        const ok = (t) => { const n = leftBad(); if (n) msg(`${t} Kalan: ${n}`, 'ok'); else finish(`${t} Hatalı lehim kalmadı.`); };
        if (mid || (led && S.s[i] === 'iyi')) { if (S.fix !== 'pompa') return msg('Bu lehim köprüsü, iki pedi birleştirmiş. Fazla lehim nasıl alınır?', 'no'); S.bridge = false; return ok('Köprüyü pompa çekti.'); }
        if (d > 22) return msg('Bir pedin üstüne dokun.', 'no');
        const k = S.s[i], need = { soguk: 'isit', az: 'ekle', cok: 'pompa' }[k];
        if (k === 'iyi') return msg('Bu lehim iyi. Gereksiz ısıtma pedi kaldırır.', 'no');
        if (S.fix !== need) return msg({ soguk: 'Bu mat ve pütürlü: soğuk lehim. Eksik olan ısı.', az: 'Pedin çoğu açıkta: yetersiz lehim. Eksik olan lehim.', cok: 'Top gibi: aşırı lehim. Fazlası alınmalı.' }[k], 'no');
        S.s[i] = 'iyi'; ok({ soguk: 'Soğuk lehim yeniden eridi, parladı.', az: 'Lehim pedi kapladı.', cok: 'Pompa fazla lehimi çekti.' }[k]);
      },
      skip() { S.s = S.s.map(() => 'iyi'); S.bridge = false; } },

    { n: 'Çalıştır', txt: () => 'Önce <b>kısa devre ölç</b>, sonra kaynağı <b>5 V</b> yap ve enerji ver.',
      enter() { S.meas = S.on = false; S.v = 0; },
      ctl: () => `<label class="ky-v"><span>Kaynak: <b>${volt(S.v)}</b></span><input type="range" min="0" max="12" step="0.5" value="${S.v}" data-volt aria-label="Kaynak gerilimi"></label><div class="btn-row"><button class="btn ghost" data-meas>Kısa devre ölç</button><button class="btn" data-on>Enerji ver</button></div>`,
      draw() {
        g.save(); g.translate(0, 34); g.scale(0.68, 0.68); drawTop({ lit: S.on ? 1 : 0 }); g.restore();
        const px = (x) => x * 0.68, py = (y) => 34 + y * 0.68;
        box(g, 224, 50, 88, 112, 8, '#d7dcdf', '#59646b', 2); box(g, 234, 60, 68, 32, 4, '#1b1f21'); word(g, volt(S.v), 268, 83, 17, '#ff6b5e'); word(g, '+', 248, 115, 17); word(g, '−', 288, 115, 17); disc(g, 248, 128, 7, RED); disc(g, 288, 128, 7, INK);
        if (S.on || S.done) { path(g, [[px(56), py(64)], [px(56), 22], [216, 22], [216, 128], [248, 128]], RED, 4); path(g, [[px(56), py(136)], [px(56), 186], [288, 186], [288, 128]], INK, 4); }
      },
      meas() { S.meas = true; msg('Buzzer ötmedi: artı ile eksi arasında kısa devre yok.', 'ok'); },
      power() {
        if (!S.meas) return msg('Dur! Enerji vermeden önce kısa devre ölç.', 'no');
        if (S.v > 5.5) return msg('Gerilim yüksek, LED’den fazla akım geçer. Kaynağı 5 V yap.', 'no');
        if (S.v < 4.5) return msg(S.v < 2 ? 'Bu gerilimde LED iletime geçmez. Kaynağı 5 V yap.' : 'LED sönük kalır. Kaynağı 5 V yap.', 'no');
        S.on = true; finish('Kartın çalışıyor! LED uçlarında yaklaşık 2 V, 330 Ω’luk R1 uçlarında yaklaşık 3 V var.');
      },
      skip() { S.meas = S.on = true; S.v = 5; } },
  ];
  const volt = (v) => `${v.toFixed(1).replace('.', ',')} V`;

  function run() {
    if (raf) return;
    const f = (t) => { raf = 0; last = t; if (!cv.isConnected) return; scene(); if (S.hold || S.bits || (down && S.i === 2 && S.ph === 1)) raf = requestAnimationFrame(f); };
    raf = requestAnimationFrame(f);
  }
  function enter(i) { S.i = i; S.done = false; S.flash = null; say = ''; tone = ''; STEP[i].enter?.(); ui(); }

  /* ---------- Arayüz ---------- */
  function ui() {
    const s = STEP[S.i], end = S.i === STEP.length - 1;
    P.innerHTML = `<div class="q-meta"><span><b>${s.n}</b></span><span>Adım ${S.i + 1} / ${STEP.length}</span></div><div class="progress"><i style="width:${((S.i + (S.done ? 1 : 0)) / STEP.length) * 100}%"></i></div>
      <p class="ky-do">${s.txt()}</p><div class="figure ld-fig ky-fig"></div>
      <div class="ky-ctl">${S.done ? `<div class="btn-row"><button class="btn" data-go>${end ? 'Baştan yap' : 'Sonraki adım'}</button></div>` : s.ctl?.() || ''}</div><p class="ky-msg" aria-live="polite" data-t="${tone}">${say}</p>${S.done ? '' : '<button class="ky-skip" data-skip>Bu adımı atla</button>'}`;
    cv.setAttribute('aria-label', `${S.i + 1}. adım: ${s.n}`); $('.ky-fig', P).append(cv);
    const on = (q, f) => $$(q, P).forEach((b) => b.addEventListener('click', () => f(b)));
    const again = (q) => { ui(); $(q, P)?.focus({ preventScroll: true }); };
    on('[data-go]', () => { if (end) { reset(); enter(0); } else enter(S.i + 1); });
    on('[data-skip]', () => { s.skip(); finish('Adım atlandı.'); });
    on('[data-tool]', (b) => { S.tool = b.dataset.tool; again(`[data-tool=${S.tool}]`); });
    on('[data-check]', () => s.check());
    on('[data-wear]', (b) => { const k = b.dataset.wear; if (S.wear.has(k)) S.wear.delete(k); else S.wear.add(k); say = ''; again(`[data-wear=${k}]`); });
    on('[data-dip]', () => { if (S.wear.size < 3) return msg('Gözlük, eldiven ve önlük olmadan asite yaklaşma.', 'no'); S.ph = 1; say = ''; tone = ''; ui(); });
    on('[data-out]', () => { if (S.e < 1) return msg('Açık bakır daha bitmedi. Sallamaya devam et.', 'no'); S.ph = 2; S.tilt = 0; say = ''; tone = ''; ui(); });
    on('[data-wash]', () => { S.ph = 3; const m = read(); S.grid = cells((x, y) => { for (let a = -4; a < 4; a += 2) for (let b = -4; b < 4; b += 2) if (m[(y + a) * W + x + b]) return true; return false; }); say = 'Asit gitti. Eldivenini çıkarma.'; tone = 'ok'; ui(); });
    on('[data-pick]', (b) => { S.pick = b.dataset.pick; S.pos = [150, 100]; say = ''; tone = ''; again(`[data-pick=${S.pick}]`); });
    on('[data-turn]', () => { S.rev = !S.rev; const [x, y] = PART.LED.at; if (!S.rev && dist(...S.pos, x, y) < 1) return s.place(); scene(); });
    on('[data-fix]', (b) => { S.fix = b.dataset.fix; again(`[data-fix=${S.fix}]`); });
    on('[data-meas]', () => s.meas());
    on('[data-on]', () => s.power());
    $('[data-volt]', P)?.addEventListener('input', (e) => { S.v = +e.target.value; $('.ky-v b', P).textContent = volt(S.v); scene(); });
    scene();
  }

  /* ---------- Dokunma ---------- */
  const pt = (e) => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * W, (e.clientY - r.top) / r.height * H]; };
  cv.addEventListener('pointerdown', (e) => {
    if (S.done || down) return; e.preventDefault(); const p = pt(e); down = { p, id: e.pointerId }; try { cv.setPointerCapture(e.pointerId); } catch { /* yakalanamazsa da çalışır */ }
    STEP[S.i].start?.(...p); if (down && !S.hold) scene();
  });
  cv.addEventListener('pointermove', (e) => { if (!down || down.id !== e.pointerId || S.done) return; const p = pt(e); STEP[S.i].move?.(...p); if (down) { down.p = p; if (!raf) scene(); } });
  const up = (e) => { if (!down || down.id !== e.pointerId) return; const live = !S.done; if (live) STEP[S.i].up?.(); down = null; scene(); };
  cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
  cv.addEventListener('contextmenu', (e) => e.preventDefault());

  reset(); enter(0);
}
