// 9. sınıf 6. öğrenme birimi için yeni konular:
// breadboard, direnç türleri, renk kodu, LCR metre, devrede ölçme
import { $, $$, si, num, shuffle, calm } from './util.js';
import { COLORS } from './calc.js';
import { NEDIR_HTML, NEDIR_Q, mountNedir } from './topics-nedir.js';

const svg = (vb, body, extra = '') => `<svg viewBox="${vb}" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"${extra}>${body}</svg>`;
const label = (x, y, t, size = 13, anchor = 'middle') => `<text x="${x}" y="${y}" font-size="${size}" font-weight="700" fill="currentColor" stroke="none" text-anchor="${anchor}">${t}</text>`;
const zigH = (x, y) => `M${x} ${y} l5 -8 l10 16 l10 -16 l10 16 l10 -16 l10 16 l5 -8`;

/* ===================== 6.1 Breadboard ===================== */
const BB_COLS = 20;
const BB_ROWS_TOP = ['a', 'b', 'c', 'd', 'e'];
const BB_ROWS_BOT = ['f', 'g', 'h', 'i', 'j'];

function mountBreadboard(el) {
  const box = $('#bb', el);
  const X = (c) => 28 + c * 14.5;
  const rowsY = {};
  BB_ROWS_TOP.forEach((r, i) => { rowsY[r] = 78 + i * 15; });
  BB_ROWS_BOT.forEach((r, i) => { rowsY[r] = 168 + i * 15; });
  const rails = [['ust+', 22], ['ust-', 38], ['alt+', 262], ['alt-', 278]];

  const holes = [];
  rails.forEach(([g, y]) => { for (let c = 0; c < BB_COLS; c++) if (c % 5 !== 4) holes.push({ g, x: X(c), y, id: `${g}:${c}` }); });
  for (let c = 0; c < BB_COLS; c++) {
    BB_ROWS_TOP.forEach((r) => holes.push({ g: `u${c}`, x: X(c), y: rowsY[r], id: `${r}${c + 1}` }));
    BB_ROWS_BOT.forEach((r) => holes.push({ g: `d${c}`, x: X(c), y: rowsY[r], id: `${r}${c + 1}` }));
  }

  let sel = null;
  function draw() {
    const g = sel?.g;
    box.innerHTML = `
      <div class="figure bb" style="margin-top:0">
        <svg viewBox="0 0 320 300" role="img" aria-label="Breadboard: deliğe dokun, bağlı delikleri gör">
          <rect x="4" y="4" width="312" height="292" rx="10" fill="var(--card)" stroke="var(--line)"/>
          <rect x="6" y="148" width="308" height="8" fill="var(--card-2)" stroke="none"/>
          <path d="M18 14H306" stroke="#d32f2f" stroke-width="1.6"/><path d="M18 46H306" stroke="#1565c0" stroke-width="1.6"/>
          <path d="M18 254H306" stroke="#d32f2f" stroke-width="1.6"/><path d="M18 286H306" stroke="#1565c0" stroke-width="1.6"/>
          ${label(12, 26, '+', 12)}${label(12, 42, '−', 12)}${label(12, 266, '+', 12)}${label(12, 282, '−', 12)}
          ${[...BB_ROWS_TOP, ...BB_ROWS_BOT].map((r) => label(13, rowsY[r] + 4, r, 10)).join('')}
          ${[0, 4, 9, 14, 19].map((c) => label(X(c), 64, c + 1, 9)).join('')}
          ${g ? (g.length > 3 && /^(ust|alt)/.test(g)
              ? `<rect x="20" y="${rails.find((r) => r[0] === g)[1] - 6}" width="286" height="12" rx="6" fill="var(--accent-soft)" stroke="var(--accent)" stroke-width="1.5"/>`
              : `<rect x="${X(+g.slice(1)) - 7}" y="${(g[0] === 'u' ? rowsY.a : rowsY.f) - 8}" width="14" height="76" rx="6" fill="var(--accent-soft)" stroke="var(--accent)" stroke-width="1.5"/>`) : ''}
          ${holes.map((h) => `<g data-h="${h.id}" style="cursor:pointer"><rect x="${h.x - 7}" y="${h.y - 7}" width="14" height="14" fill="transparent" stroke="none"/>
            <rect x="${h.x - 3}" y="${h.y - 3}" width="6" height="6" rx="1" fill="${h.g === g ? 'var(--accent)' : 'var(--muted)'}" stroke="none"/></g>`).join('')}
        </svg>
        <figcaption>Bir deliğe dokun: içeride ona bağlı olan delikler yeşil görünür.</figcaption>
      </div>`;
    $$('[data-h]', box).forEach((n) => n.addEventListener('click', () => { sel = holes.find((h) => h.id === n.dataset.h); draw(); }));
  }
  draw();
}

/* ===================== 6.1 Etkileşimli örnek devre ===================== */
const BC_COLS = 14;
const BC_X = (c) => 24 + (c - 1) * 20;              // c: 1..14
const BC_ROW = { a: 80, b: 98, c: 116, d: 134, e: 152, f: 182, g: 200, h: 218, i: 236, j: 254 };
const BC_RAIL = { 'ust+': 22, 'ust-': 42, 'alt+': 288, 'alt-': 308 };
const railCol = (c) => c % 5 !== 0;                  // 5. ve 10. sütunda ray deliği yok

function bcHoles() {
  const hs = [];
  Object.entries(BC_RAIL).forEach(([r, y]) => { for (let c = 1; c <= BC_COLS; c++) if (railCol(c)) hs.push({ id: `${r}:${c}`, x: BC_X(c), y }); });
  Object.entries(BC_ROW).forEach(([r, y]) => { for (let c = 1; c <= BC_COLS; c++) hs.push({ id: `${r}${c}`, x: BC_X(c), y }); });
  return hs;
}
const BC_HOLES = bcHoles();
const bcHole = (id) => BC_HOLES.find((h) => h.id === id);
// Deliğin içeriden bağlı olduğu grup
const bcGroup = (id) => (id.includes(':') ? id.split(':')[0] : ('abcde'.includes(id[0]) ? 'U' : 'D') + id.slice(1));

const BC_PARTS = [
  { id: 'r', kind: 'r', n: 'Direnç 330 Ω' },
  { id: 'led', kind: 'led', n: 'Kırmızı LED' },
  { id: 'w1', kind: 'w', n: 'Kırmızı kablo', c: '#d32f2f' },
  { id: 'w2', kind: 'w', n: 'Siyah kablo', c: '#263238' },
  { id: 'w3', kind: 'w', n: 'Sarı kablo', c: '#f9a825' },
  { id: 'w4', kind: 'w', n: 'Yeşil kablo', c: '#2e7d32' },
];
const BC_EXAMPLE = { r: ['c3', 'c7'], led: ['d7', 'd9'], w1: ['ust+:2', 'a3'], w2: ['ust-:11', 'a9'] };
function bcSolve(pins) {
  const parent = {};
  const f = (x) => { parent[x] ??= x; return parent[x] === x ? x : (parent[x] = f(parent[x])); };
  ['w1', 'w2', 'w3', 'w4'].forEach((w) => { if (pins[w]) parent[f(bcGroup(pins[w][0]))] = f(bcGroup(pins[w][1])); });
  const n = (h) => f(bcGroup(h));
  const P = f('ust+'), N = f('ust-');
  if (!Object.keys(pins).length) return { k: 'idle', m: '<b>Başla</b>Parça kutusundan direnci, LED\'i ve kabloları sürükleyip breadboarda bırak. Amaç: LED\'i yakmak.' };
  if (P === N) return { k: 'short', m: '<b>Kısa devre!</b>Artı ve eksi hatları doğrudan birleşti. Gerçekte pil ısınır, kaynak korumaya geçer ya da kablo yanar. O kabloyu sök.' };
  if (!pins.led) return { k: 'open', m: '<b>LED takılı değil</b>Kutudan LED\'i seç ve breadboarda tak.' };
  const [A, K] = pins.led.map(n);
  if (A === K) return { k: 'open', m: '<b>LED kısa devre</b>LED\'in iki bacağı aynı sütunda; içeriden birbirine bağlı oldukları için LED yanmaz.' };
  const [r1, r2] = pins.r ? pins.r.map(n) : [null, null];
  const rOther = (x) => (!pins.r || r1 === r2 ? null : r1 === x ? r2 : r2 === x ? r1 : null);
  const chain = (a, k) => {
    if (a === P && k === N) return 'burn';
    if (rOther(P) === a && k === N) return 'ok';
    if (a === P && rOther(N) === k) return 'ok';
    return null;
  };
  const fw = chain(A, K);
  if (fw === 'ok') return { k: 'ok', m: '<b>Tebrikler, LED yanıyor!</b>Akım artı hattından direnç ve LED üzerinden eksi hattına dönüyor. 5 V ve 330 Ω ile I ≈ (5 − 2) / 330 ≈ 9 mA.' };
  if (fw === 'burn') return { k: 'burn', m: '<b>LED yandı!</b>LED dirençsiz olarak doğrudan 5 V\'a bağlandı; aşırı akımdan bozulur. Akımı sınırlayan direnci LED\'e seri bağla.' };
  if (chain(K, A)) return { k: 'rev', m: '<b>LED ters</b>Yol tamam ama LED ters: uzun bacak (anot) artı tarafa, kısa bacak (katot) eksi tarafa gelmeli. LED\'e dokunarak çevir.' };
  if (pins.r && r1 === r2) return { k: 'open', m: '<b>Direnç kısa devre</b>Direncin iki bacağı aynı sütunda; akım direncin içinden geçmez. Bacakları farklı sütunlara tak.' };
  const used = [A, K, r1, r2];
  if (!used.includes(P)) return { k: 'open', m: '<b>Devre açık</b>Artı (+) hattından devreye giden bir kablo yok.' };
  if (!used.includes(N)) return { k: 'open', m: '<b>Devre açık</b>Devreden eksi (−) hattına dönen bir kablo yok.' };
  return { k: 'open', m: '<b>Devre açık</b>Bir bağlantı kopuk. Seri bağlanacak iki bacak aynı sütunda (aynı yarıda) olmalı.' };
}

const POWER_TAG = '<rect x="92" y="5" width="62" height="13" rx="4" fill="#fff"/><text x="123" y="15" font-size="10" font-weight="700" fill="#b3261e" text-anchor="middle">5 V bağlı</text>';
// Parça çizimleri (koordinatlarla)
function drawRes(a, b, bands = ['#ef6c00', '#ef6c00', '#6d3b1d']) {
  const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
  const ang = (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI;
  const BODY = 'M-20 0C-20 -7 -17.5 -8 -14 -8C-11 -8 -10.5 -6 -8 -6H8C10.5 -6 11 -8 14 -8C17.5 -8 20 -7 20 0C20 7 17.5 8 14 8C11 8 10.5 6 8 6H-8C-10.5 6 -11 8 -14 8C-17.5 8 -20 7 -20 0Z';
  return `<path d="M${a.x} ${a.y}L${b.x} ${b.y}" stroke="#8f979d" stroke-width="2.6" stroke-linecap="round"/>
    <path d="M${a.x} ${a.y}L${b.x} ${b.y}" stroke="#e3e7ea" stroke-width=".9"/>
    <g transform="translate(${mx} ${my}) rotate(${ang})">
      <path d="${BODY}" fill="#e0c393"/>
      <rect x="-15.5" y="-8" width="3" height="16" fill="${bands[0]}"/>
      <rect x="-6.5" y="-6" width="3" height="12" fill="${bands[1]}"/>
      <rect x="-0.5" y="-6" width="3" height="12" fill="${bands[2]}"/>
      <rect x="11.5" y="-8" width="2.6" height="16" fill="#c9a227"/>
      <rect x="11.5" y="-8" width="2.6" height="16" fill="url(#resGold)"/>
      <path d="${BODY}" fill="url(#resShade)" stroke="rgba(60,40,20,.45)" stroke-width=".7"/>
    </g>`;
}

function drawLedModel(a, k, state = 'off', S = 1.3) {
  const cx = (a.x + k.x) / 2, by = Math.min(a.y, k.y) - 16;
  const flip = k.x < a.x ? -1 : 1;     // katot (büyük iç parça) hangi tarafta
  const C = state === 'on' ? { body: '#ff6f61', in: '#b71c1c' }
    : state === 'burn' ? { body: '#9e9e9e', in: '#555' }
    : { body: '#f6928c', in: '#a33a36' };
  const leg = (x0, p) => `<path d="M${x0} ${by + 3 * S}V${by + 8}L${p.x} ${p.y - 3}V${p.y}" stroke="#1f1f1f" stroke-width="2.6" fill="none" stroke-linejoin="round"/>`;
  return `
    ${state === 'on' ? `<circle cx="${cx}" cy="${by - 14 * S}" r="34" fill="url(#ledGlow)" stroke="none"/>` : ''}
    ${leg(cx - 5 * S * flip, a)}${leg(cx + 5 * S * flip, k)}
    <g transform="translate(${cx} ${by}) scale(${S * flip} ${S})">
      <path d="M-9 -2V-16A9 9 0 0 1 9 -16V-2Z" fill="${C.body}" stroke="none"/>
      <rect x="-10.5" y="-3" width="21" height="6" fill="${C.body}" stroke="none"/>
      <path d="M-6 3V-11H-4V3Z" fill="${C.in}" stroke="none"/>
      <path d="M-1.6 -11.5L1.4 -15H6.5V3H1.8V-6L-1.6 -8.6Z" fill="${C.in}" stroke="none"/>
      ${state === 'on' ? '<path d="M-6 -18A6 6 0 0 1 -1 -23" stroke="#fff" stroke-opacity=".6" stroke-width="1.6" fill="none" stroke-linecap="round"/>' : ''}
      ${state === 'burn' ? '<path d="M-4 -20L1 -14L-2 -10L4 -6" stroke="#222" stroke-width="1.2" fill="none"/>' : ''}
    </g>`;
}

function wirePath(a, b, lift) {
  const d = Math.hypot(a.x - b.x, a.y - b.y);
  const h = lift ?? 8 + d / 5;
  const top = (p) => p.y - 13;
  const cy = Math.max(lift == null ? 4 : -99, Math.min(top(a), top(b)) - h);
  return `M${a.x} ${top(a)}C${a.x} ${cy} ${b.x} ${cy} ${b.x} ${top(b)}`;
}

function drawWire(a, b, c, lift) {
  const path = wirePath(a, b, lift);
  const end = (p) => `
    <rect x="${p.x - 0.8}" y="${p.y - 6}" width="1.6" height="6" fill="#c3c9cd"/>
    <rect x="${p.x - 2.8}" y="${p.y - 14}" width="5.6" height="9" rx="1" fill="#2b2b2b"/>
    <rect x="${p.x - 2}" y="${p.y - 13}" width="1.2" height="7" fill="#fff" opacity=".25"/>`;
  return `<path d="${path}" stroke="#000" stroke-opacity=".4" stroke-width="5.2" fill="none" stroke-linecap="round"/>
    <path d="${path}" stroke="${c}" stroke-width="4" fill="none" stroke-linecap="round"/>
    <path d="${path}" stroke="#fff" stroke-opacity=".35" stroke-width="1.1" fill="none" transform="translate(-.9 -.9)"/>
    ${end(a)}${end(b)}`;
}

const RES_DEFS = `<linearGradient id="resShade" gradientUnits="userSpaceOnUse" x1="0" y1="-8" x2="0" y2="8"><stop offset="0" stop-color="#fff" stop-opacity=".1"/><stop offset=".22" stop-color="#fff" stop-opacity=".55"/><stop offset=".45" stop-color="#fff" stop-opacity="0"/><stop offset=".75" stop-color="#000" stop-opacity=".08"/><stop offset="1" stop-color="#000" stop-opacity=".38"/></linearGradient>
            <linearGradient id="resGold" gradientUnits="userSpaceOnUse" x1="0" y1="-8" x2="0" y2="8"><stop offset="0" stop-color="#fff59d" stop-opacity="0"/><stop offset=".3" stop-color="#fff59d" stop-opacity=".8"/><stop offset=".6" stop-color="#fff59d" stop-opacity="0"/></linearGradient>`;

// Tahtanın üst yarısı; cols = yeşil vurgulanan sütunlar
function bbHalf(cols = []) {
  return `
    <rect x="4" y="4" width="302" height="168" rx="10" fill="#f4f1ea" stroke="#d8d2c4"/>
    <path d="M14 12H300" stroke="#d32f2f" stroke-width="1.5"/><path d="M14 52H300" stroke="#1565c0" stroke-width="1.5"/>
    <g color="#17211d">${label(9, 26, '+', 12)}${label(9, 46, '−', 12)}
      ${['a', 'b', 'c', 'd', 'e'].map((r) => label(9, BC_ROW[r] + 4, r, 9)).join('')}
      ${[1, 3, 5, 7, 9, 11, 13].map((c) => label(BC_X(c), 66, c, 9)).join('')}</g>
    ${cols.map((c) => `<rect x="${BC_X(c) - 8}" y="71" width="16" height="90" rx="7" fill="#bfe6d2" stroke="#13865a" stroke-width="1.5"/>`).join('')}
    ${BC_HOLES.filter((h) => h.y < 160).map((h) => `<rect x="${h.x - 3}" y="${h.y - 3}" width="6" height="6" rx="1" fill="#4b4b4b" opacity=".55"/>`).join('')}`;
}

// Dirençlerle kurulmuş hazır örnek (tahtanın üst yarısı, durağan çizim)
function bbExample({ res, wires, cols, aria }) {
  const P = (id) => { const h = bcHole(id); return { x: h.x, y: h.y }; };
  const tag = (x, y, t) => `<rect x="${x - 11}" y="${y - 7}" width="22" height="14" rx="5" fill="#fff" stroke="#b9b3a5"/><text x="${x}" y="${y + 4}" font-size="10" font-weight="700" fill="#17211d" text-anchor="middle">${t}</text>`;
  return `<svg viewBox="0 0 310 176" role="img" aria-label="${aria}">
    <defs>${RES_DEFS}</defs>
    ${bbHalf(cols)}
    ${res.map(([a, b]) => drawRes(P(a), P(b))).join('')}
    ${res.map(([a, b], i) => tag((P(a).x + P(b).x) / 2, P(a).y + 18, `R${i + 1}`)).join('')}
    ${wires.map(([a, b, c]) => drawWire(P(a), P(b), c)).join('')}
    <rect x="236" y="5" width="66" height="16" rx="4" fill="#fff"/><text x="269" y="17" font-size="10" font-weight="700" fill="#b3261e" text-anchor="middle">5 V bağlı</text>
  </svg>`;
}

// Föyde ölçülen diziliş: res = [delik, delik, ohm, etiket: 1 sağda, 2 daha sağda], probes = [kırmızı, siyah]
const BAND_HEX = ['#1b1b1b', '#6d3b1d', '#c62828', '#ef6c00', '#fbc02d', '#2e7d32', '#1565c0', '#7b1fa2', '#78909c', '#f5f5f5'];
export function foyBoard({ res, probes, cols, aria }) {
  const P = (id) => { const h = bcHole(id); return { x: h.x, y: h.y }; };
  const bands = (v) => { const e = Math.floor(Math.log10(v) + 1e-9), t = String(Math.round(v / 10 ** (e - 1))); return [BAND_HEX[t[0]], BAND_HEX[t[1]], BAND_HEX[e - 1] || '#c9a227']; };
  const tag = (x, y, t) => `<rect x="${x - 11}" y="${y - 7}" width="22" height="14" rx="5" fill="#fff" stroke="#b9b3a5"/><text x="${x}" y="${y + 4}" font-size="10" font-weight="700" fill="#17211d" text-anchor="middle">${t}</text>`;
  const probe = (id, c, dir) => { const { x, y } = P(id), q = (d) => `${x + dir * d * 0.42} ${y + d}`; return `<path d="M${q(0)}L${q(14)}" stroke="#7d868c" stroke-width="3"/><path d="M${q(14)}L${q(60)}" stroke="${c}" stroke-width="11" stroke-linecap="round"/><path d="M${q(24)}L${q(54)}" stroke="#fff" stroke-opacity=".3" stroke-width="2.4"/>`; };
  return `<svg class="fy-bb" viewBox="0 52 310 168" role="img" aria-label="${aria}"><defs>${RES_DEFS}</defs>
    <rect x="4" y="55" width="302" height="117" rx="10" fill="#f4f1ea" stroke="#d8d2c4"/>
    <g color="#17211d">${['a', 'b', 'c', 'd', 'e'].map((r) => label(9, BC_ROW[r] + 4, r, 9)).join('')}${[1, 3, 5, 7, 9, 11, 13].map((c) => label(BC_X(c), 67, c, 9)).join('')}</g>
    ${cols.map((c) => `<rect x="${BC_X(c) - 8}" y="71" width="16" height="90" rx="7" fill="#bfe6d2" stroke="#13865a" stroke-width="1.5"/>`).join('')}
    ${BC_HOLES.filter((h) => h.y > 70 && h.y < 160).map((h) => `<rect x="${h.x - 3}" y="${h.y - 3}" width="6" height="6" rx="1" fill="#4b4b4b" opacity=".55"/>`).join('')}
    ${res.map(([a, b, v]) => drawRes(P(a), P(b), bands(v))).join('')}
    ${res.map(([a, b, , side], i) => (side ? tag(P(b).x + (side === 2 ? 38 : 20), P(b).y, `R${i + 1}`) : tag((P(a).x + P(b).x) / 2, P(a).y + 17, `R${i + 1}`))).join('')}
    ${probe(probes[0], '#d32f2f', -1)}${probe(probes[1], '#2b2f31', 1)}</svg>`;
}

// Kaynağı bağlı föy tahtası: w = [delik, delik, renk], probes = [kırmızı, siyah, kırmızının eğimi, siyahın eğimi], E = kaynak yazısı
export function foyLive({ res, w, probes, cols, E, aria }) {
  const P = (id) => { const h = bcHole(id); return { x: h.x, y: h.y }; };
  const bands = (v) => { const e = Math.floor(Math.log10(v) + 1e-9), t = String(Math.round(v / 10 ** (e - 1))); return [BAND_HEX[t[0]], BAND_HEX[t[1]], BAND_HEX[e - 1] || '#c9a227']; };
  const tag = (x, y, t) => `<rect x="${x - 11}" y="${y - 7}" width="22" height="14" rx="5" fill="#fff" stroke="#b9b3a5"/><text x="${x}" y="${y + 4}" font-size="10" font-weight="700" fill="#17211d" text-anchor="middle">${t}</text>`;
  const probe = (id, c, dir) => { const { x, y } = P(id), q = (d) => `${x + dir * d * 0.42} ${y + d}`; return `<path d="M${q(0)}L${q(14)}" stroke="#7d868c" stroke-width="3"/><path d="M${q(14)}L${q(60)}" stroke="${c}" stroke-width="11" stroke-linecap="round"/><path d="M${q(24)}L${q(54)}" stroke="#fff" stroke-opacity=".3" stroke-width="2.4"/>`; };
  return `<svg class="fy-bb" viewBox="0 0 310 220" role="img" aria-label="${aria}"><defs>${RES_DEFS}</defs>${bbHalf(cols)}
    <rect x="114" y="4" width="82" height="15" rx="4" fill="#fff"/><text x="155" y="15.500" font-size="10.500" font-weight="700" fill="#b3261e" text-anchor="middle">Kaynak ${E}</text>
    ${res.map(([a, b, v]) => drawRes(P(a), P(b), bands(v))).join('')}
    ${res.map(([a, b, , side, n], i) => (side ? tag(P(b).x + 20, P(b).y, n || `R${i + 1}`) : tag((P(a).x + P(b).x) / 2, P(a).y + 17, n || `R${i + 1}`))).join('')}
    ${w.map(([a, b, c]) => drawWire(P(a), P(b), c)).join('')}
    ${probe(probes[0], '#d32f2f', probes[2] ?? -1)}${probe(probes[1], '#2b2f31', probes[3] ?? 1)}</svg>`;
}

// Örneklerin devre şemaları; yeşil noktalar tahtadaki yeşil sütunlardır
function bbSchema(kind, plain) {
  const node = (x, y) => plain ? '' : `<circle cx="${x}" cy="${y}" r="4.5" fill="var(--accent)" stroke="none"/>`;
  const col = (x, y, t, anchor) => plain ? '' : `<g color="var(--accent)">${label(x, y, t, 11, anchor)}</g>`;
  const src = (y) => `<path d="M18 ${y}H42M24 ${y + 10}H36"/>${label(11, y - 4, '+', 12)}${label(48, y + 10, '5 V', 12, 'start')}`;
  const S = {
    seri: ['0 0 310 118', 'Devre şeması: 5 V kaynak, R1 ve R2 seri bağlı', `
      <path d="M30 62V34H75${zigH(75, 34).replace(/^M\S+ \S+/, '')}H185${zigH(185, 34).replace(/^M\S+ \S+/, '')}H285V106H30V72"/>${src(62)}
      ${label(105, 18, 'R1')}${label(215, 18, 'R2')}${node(160, 34)}${col(160, 54, '7. sütun')}`],
    paralel: ['0 0 310 134', 'Devre şeması: 5 V kaynak, R1 ve R2 paralel bağlı', `
      <path d="M30 82V52H110M110 52V30H135${zigH(135, 30).replace(/^M\S+ \S+/, '')}H220V52M110 52V76H135${zigH(135, 76).replace(/^M\S+ \S+/, '')}H220V52M220 52H285V122H30V92"/>${src(82)}
      ${label(165, 15, 'R1')}${label(165, 61, 'R2')}${node(110, 52)}${node(220, 52)}${col(102, 44, '4. sütun', 'end')}${col(228, 44, '8. sütun', 'start')}`],
    karisik: ['0 0 310 134', 'Devre şeması: 5 V kaynak, R1 seri, R2 ve R3 birbirine paralel', `
      <path d="M30 82V52H48${zigH(48, 52).replace(/^M\S+ \S+/, '')}H130M130 52V30H145${zigH(145, 30).replace(/^M\S+ \S+/, '')}H220V52M130 52V76H145${zigH(145, 76).replace(/^M\S+ \S+/, '')}H220V52M220 52H285V122H30V92"/>${src(82)}
      ${label(78, 37, 'R1')}${label(175, 15, 'R2')}${label(175, 61, 'R3')}${node(130, 52)}${node(220, 52)}${col(123, 74, '6. sütun', 'end')}${col(228, 44, '10. sütun', 'start')}`],
    led: ['0 0 310 118', 'Devre şeması: 5 V kaynak, 330 ohm direnç ve LED seri bağlı; LED anodu artı tarafta', `
      <path d="M30 62V34H75${zigH(75, 34).replace(/^M\S+ \S+/, '')}H200M200 22V46L222 34ZM222 22V46M222 34H285V106H30V72"/>${src(62)}
      <path d="M212 19L221 10M221 10H215M221 10V16M223 21L232 12M232 12H226M232 12V18" stroke-width="1.8"/>
      ${label(105, 18, '330 Ω')}${label(211, 64, 'LED')}${node(167, 34)}`],
    kol: ['0 0 310 134', 'Devre şeması: R1 ile R2 seri, R3 bu ikiliye paralel', `
      <path d="M30 82V52H75M75 52V30H90${zigH(90, 30).replace(/^M\S+ \S+/, '')}H165${zigH(165, 30).replace(/^M\S+ \S+/, '')}H250V52M75 52V76H132${zigH(132, 76).replace(/^M\S+ \S+/, '')}H250V52M250 52H285V122H30V92"/>${src(82)}
      ${label(120, 15, 'R1')}${label(195, 15, 'R2')}${label(162, 61, 'R3')}${node(75, 52)}${node(250, 52)}${node(157, 30)}`],
    hata: ['0 0 310 134', 'Devre şeması: R1 seri, sonra R2 ile R3 paralel, sonra R4 ile R5 paralel', `
      <path d="M30 82V52H44${zigH(44, 52).replace(/^M\S+ \S+/, '')}H120M120 52V30H130${zigH(130, 30).replace(/^M\S+ \S+/, '')}H200V52M120 52V76H130${zigH(130, 76).replace(/^M\S+ \S+/, '')}H200V52M200 52V30H210${zigH(210, 30).replace(/^M\S+ \S+/, '')}H280V52M200 52V76H210${zigH(210, 76).replace(/^M\S+ \S+/, '')}H280V52M280 52H298V122H30V92"/>${src(82)}
      ${label(74, 37, 'R1')}${label(160, 15, 'R2')}${label(160, 61, 'R3')}${label(240, 15, 'R4')}${label(240, 61, 'R5')}${node(120, 52)}${node(200, 52)}${node(280, 52)}`],
  };
  const [vb, aria, body] = S[kind];
  return `<div class="figure">${svg(vb, body, ` role="img" aria-label="${aria}"`)}<figcaption>Devre şeması</figcaption></div>`;
}

function bbBoard(cols = [1, 3, 5, 7, 9, 11, 13]) {
  return `
          <rect x="4" y="4" width="302" height="316" rx="10" fill="#f4f1ea" stroke="#d8d2c4"/>
          <rect x="6" y="163" width="298" height="10" fill="#e4dfd3" stroke="none"/>
          <path d="M14 12H300" stroke="#d32f2f" stroke-width="1.5"/><path d="M14 52H300" stroke="#1565c0" stroke-width="1.5"/>
          <path d="M14 278H300" stroke="#d32f2f" stroke-width="1.5"/><path d="M14 318H300" stroke="#1565c0" stroke-width="1.5"/>
          <g color="#17211d">${label(9, 26, '+', 12)}${label(9, 46, '−', 12)}${label(9, 292, '+', 12)}${label(9, 312, '−', 12)}
          ${Object.entries(BC_ROW).map(([r, y]) => label(9, y + 4, r, 9)).join('')}
          ${cols.map((c) => label(BC_X(c), 66, c, 9)).join('')}</g>
          <rect x="236" y="5" width="66" height="16" rx="4" fill="#fff" stroke="none"/><text x="269" y="17" font-size="10" font-weight="700" fill="#b3261e" text-anchor="middle">5 V bağlı</text>
          ${BC_HOLES.map((h) => `<rect x="${h.x - 3}" y="${h.y - 3}" width="6" height="6" rx="1" fill="#4b4b4b" opacity=".55"/>`).join('')}`;
}

/* ===================== 6.1 Hatayı bul ===================== */
const HB_NAME = { r1: 'R1', r2: 'R2', r3: 'R3', r4: 'R4', r5: 'R5', kr: 'Kırmızı kablo', ks: 'Siyah kablo', ky: 'Sarı kablo', kg: 'Yeşil kablo', km: 'Mavi kablo' };
const HB_COLOR = { kr: '#d32f2f', ks: '#263238', ky: '#f9a825', kg: '#2e7d32', km: '#1565c0' };
// Hepsi aynı şema (R1 + R2||R3 + R4||R5), her biri tahtada farklı kurulmuş
const HB_FAULTS = [
  { // soldan sağa, üst yarı
    ok: { r1: ['c1', 'c4'], r2: ['b4', 'b7'], r3: ['d4', 'd7'], r4: ['c7', 'c10'], r5: ['e7', 'e10'], kr: ['ust+:2', 'a1'], ks: ['ust-:9', 'a10'] },
    part: 'ky', pins: ['a4', 'a7'],
    hint: 'Tahtadaki her parçanın şemada karşılığı var mı?',
    why: 'Şemada olmayan sarı kablo 4. ve 7. sütunları birleştiriyor. Akım dirençsiz yoldan geçer; R2 ile R3 kısa devre olur.',
    fix: 'Sarı kablo çıkarılmalı.' },
  { // sağdan sola, üst yarı
    ok: { r1: ['c9', 'c12'], r2: ['b6', 'b9'], r3: ['d6', 'd9'], r4: ['c3', 'c6'], r5: ['e3', 'e6'], kr: ['ust+:11', 'a12'], ks: ['ust-:4', 'a3'] },
    part: 'r1', pins: ['b12', 'e12'],
    hint: 'Bir sütundaki a–e delikleri içeriden birbirine bağlıdır.',
    why: "R1'in iki bacağı da 12. sütunda. Sütun içeriden bağlı olduğu için R1 kısa devre olur; üstelik akım 9. sütuna hiç ulaşamaz.",
    fix: "R1'in bir bacağı 12. sütunda kalmalı, öbürü 9. sütuna gelmeli." },
  { // en zoru: paralel kollar iki yarıya dağılmış, üç atlama kablosuyla bağlı
    ok: {
      r1: ['c1', 'c4'], r2: ['b4', 'b8'], r3: ['h3', 'h7'], r4: ['c8', 'c12'], r5: ['i7', 'i11'],
      kr: ['ust+:2', 'a1'], ks: ['ust-:11', 'a12'], kg: ['e4', 'f3'], ky: ['e8', 'f7'], km: ['e12', 'f11'],
    },
    part: 'ky', pins: ['e8', 'f6'],
    hint: 'Üst ve alt yarıyı birleştiren üç kabloyu tek tek izle. Her biri iki yarıda da bir direncin bacağıyla buluşmalı.',
    why: "Sarı kablonun alt ucu 6. sütunda boşta kalmış; R3 ile R5 ise 7. sütunda birleşiyor. Şemadaki orta nokta kurulamamış: R2–R4 ve R3–R5 iki ayrı seri kol olmuş. Akım yine geçer; dirençler eşit olduğu için toplam direnç bile değişmez. Bu hatayı bağlantıları izleyerek bulursun.",
    fix: 'Sarı kablonun alt ucu 7. sütuna gelmeli.' },
  { // R1 oluğun üstünden aşağı iniyor
    ok: { r1: ['d3', 'g3'], r2: ['h3', 'h7'], r3: ['j3', 'j7'], r4: ['g7', 'g11'], r5: ['i7', 'i11'], kr: ['ust+:2', 'a3'], ks: ['ust-:11', 'f11'] },
    part: 'ks', pins: ['ust-:11', 'f12'],
    hint: 'Akımın eksi hattına dönüş yolunu izle.',
    why: 'Siyah kablo 12. sütuna takılmış. R4 ve R5 ise 11. sütunda bitiyor; akım eksi hattına dönemez, devre açıktır.',
    fix: 'Siyah kablonun ucu 11. sütuna gelmeli.' },
  { // R1 sağda oluğu geçiyor, devre sola doğru
    ok: { r1: ['c12', 'f12'], r2: ['g9', 'g12'], r3: ['i9', 'i12'], r4: ['h5', 'h9'], r5: ['j5', 'j9'], kr: ['ust+:11', 'a12'], ks: ['ust-:4', 'f5'] },
    part: 'ks', pins: ['ust+:4', 'f5'],
    hint: 'Kabloların hangi besleme hattından çıktığına bak.',
    why: 'Siyah kablo eksi (−) yerine artı (+) hattına takılmış. Devrenin iki ucu da artıda; arada gerilim farkı olmadığı için akım geçmez.',
    fix: 'Siyah kablo eksi (−) hattına takılmalı.' },
  { // R1 doğrudan artı hattından, kırmızı kablo yok
    ok: { r1: ['ust+:4', 'b4'], r2: ['c4', 'c8'], r3: ['e4', 'e8'], r4: ['b8', 'b12'], r5: ['d8', 'd12'], ks: ['ust-:11', 'a12'] },
    tag: { r1: [106, 32] },
    part: 'r2', pins: ['c4', 'c9'],
    hint: 'Paralel dirençlerin iki ucu da ortak sütunda olmalı. Bacakları tek tek say.',
    why: "R2'nin sağ bacağı 9. sütuna takılmış. 9. sütunda başka bacak yok, bu yüzden R2'den akım geçmez. (R1'in doğrudan artı hattına takılması hata değildir.)",
    fix: "R2'nin sağ bacağı 8. sütuna, R3'ün bacağıyla aynı sütuna gelmeli." },
];

function mountFindFault(el) {
  const box = $('#hbul', el);
  let order = shuffle([...HB_FAULTS]);
  let at = 0, first = 0, tried = false, found = false, fixed = false, msg = '';
  const P = (id) => { const h = bcHole(id); return { x: h.x, y: h.y }; };

  function layout(f) {
    return fixed ? f.ok : { ...f.ok, [f.part]: f.pins };
  }

  function partSvg(id, pins, f) {
    const [a, b] = pins.map(P);
    const wire = id[0] === 'k';
    const d = wire ? wirePath(a, b) : `M${a.x} ${a.y}L${b.x} ${b.y}`;
    const mark = found && id === f.part;
    const vertical = !wire && a.x === b.x;
    const [tx, ty] = f.tag?.[id] || (vertical ? [a.x + 22, (a.y + b.y) / 2] : [(a.x + b.x) / 2, a.y + 18]);
    return `<g data-f="${id}" role="button" tabindex="0" aria-label="${HB_NAME[id]}" style="cursor:pointer">
      ${mark ? `<path d="${d}" stroke="${fixed ? '#13865a' : '#d32f2f'}" stroke-opacity=".4" stroke-width="${wire ? 14 : 24}" stroke-linecap="round" fill="none"/>` : ''}
      ${wire ? drawWire(a, b, HB_COLOR[id]) : drawRes(a, b)}
      ${wire ? '' : `<rect x="${tx - 11}" y="${ty - 7}" width="22" height="14" rx="5" fill="#fff" stroke="#b9b3a5"/><text x="${tx}" y="${ty + 4}" font-size="10" font-weight="700" fill="#17211d" text-anchor="middle">${HB_NAME[id]}</text>`}
      <path d="${d}" stroke="transparent" stroke-width="${wire ? 16 : 18}" fill="none" pointer-events="stroke"/></g>`;
  }

  function render() {
    // Son devreye gelindi: "Sıradaki bölüm" bağlantısı görünebilir
    if (at >= order.length - 1 && !box.dataset.son) { box.dataset.son = '1'; box.dispatchEvent(new Event('sondevre')); }
    if (at >= order.length) {
      box.innerHTML = `<div class="note"><b>Bitti!</b>${order.length} hatalı devrenin ${first} tanesini ilk dokunuşta buldun.</div>
        <div class="btn-row"><button class="btn" id="hbAgain">Baştan başla</button></div>`;
      $('#hbAgain', box).addEventListener('click', () => { order = shuffle([...HB_FAULTS]); at = 0; first = 0; reset(); });
      return;
    }
    const f = order[at];
    const L = layout(f);
    const ids = Object.keys(L);
    box.innerHTML = `
      <div class="figure bb">
        <svg viewBox="0 0 310 324" role="group" aria-label="Breadboarda kurulmuş devre: hatalı parçaya dokun">
          <defs>${RES_DEFS}</defs>${bbBoard(Array.from({ length: BC_COLS }, (_, n) => n + 1))}
          ${ids.filter((i) => i[0] === 'r').map((i) => partSvg(i, L[i], f)).join('')}
          ${ids.filter((i) => i[0] === 'k').map((i) => partSvg(i, L[i], f)).join('')}
        </svg>
        <figcaption>Devre ${at + 1} / ${order.length} · ${found ? (fixed ? 'Doğru kurulmuş hâli' : 'Hatalı parça kırmızı') : 'Hatalı parçaya dokun'}</figcaption>
      </div>
      <div aria-live="polite">${msg}</div>
      <div class="btn-row" style="margin-top:10px">
        ${found
          ? `<button class="btn ghost" id="hbFix">${fixed ? 'Hatayı göster' : 'Doğrusunu göster'}</button><button class="btn" id="hbNext">${at + 1 < order.length ? 'Sıradaki devre' : 'Sonucu gör'}</button>`
          : '<button class="btn ghost" id="hbHint">İpucu</button>'}
      </div>`;
    const choose = (id) => {
      if (found) return;
      if (id === f.part) {
        found = true;
        if (!tried) first++;
        msg = `<div class="note"><b>Buldun: ${HB_NAME[id]}</b>${f.why}<br>${f.fix}</div>`;
      } else {
        tried = true;
        msg = `<div class="warn"><b>${HB_NAME[id]} doğru takılmış</b>Bacaklarının yeri şemaya uyuyor. Başka bir parçaya bak.</div>`;
      }
      render();
    };
    $$('[data-f]', box).forEach((g) => {
      g.addEventListener('click', () => choose(g.dataset.f));
      g.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); choose(g.dataset.f); } });
    });
    $('#hbHint', box)?.addEventListener('click', () => { tried = true; msg = `<div class="tip"><b>İpucu</b>${f.hint}</div>`; render(); });
    $('#hbFix', box)?.addEventListener('click', () => { fixed = !fixed; render(); });
    $('#hbNext', box)?.addEventListener('click', () => { at++; reset(); });
  }
  function reset() { tried = false; found = false; fixed = false; msg = ''; render(); }
  render();
}

const TRAY_Y = 336;
const TRAY_CELLS = { r: [57, 380], led: [155, 380], w1: [253, 380], w2: [57, 428], w3: [155, 428], w4: [253, 428] };
// Kutudan alınırken bacakların, tutulan noktaya göre yerleri
const NEW_OFFS = { r: [[-40, 0], [40, 0]], led: [[-10, 22], [10, 22]], w: [[0, 0], [60, 0]] };

function mountBoard(box, C) {
  const HOLES = C.half ? BC_HOLES.filter((h) => h.y < 160) : BC_HOLES;
  const trayY = C.half ? 182 : TRAY_Y;
  let pins = {};
  let drag = null;
  let note = '';
  const part = (id) => C.parts.find((p) => p.id === id);
  const pos = (h) => { const o = bcHole(h); return { x: o.x, y: o.y }; };
  const nearest = (p, free, own) => {
    let best = null, bd = 20;
    for (const h of HOLES) {
      const d = Math.hypot(h.x - p.x, h.y - p.y);
      if (d < bd && (!free || !isUsed(h.id, own))) { bd = d; best = h; }
    }
    return best;
  };
  const isUsed = (h, own) => Object.entries(pins).some(([id, ps]) => id !== own && ps.includes(h));

  function partSvg(id, pa, pb, state) {
    const p = part(id);
    if (p.kind === 'r') {
      const mx = (pa.x + pb.x) / 2, my = (pa.y + pb.y) / 2;
      return drawRes(pa, pb) + (p.tag ? `<rect x="${mx - 10}" y="${my - 6.5}" width="20" height="13" rx="4" fill="#fff" stroke="#8d7a55" stroke-width=".8"/><text x="${mx}" y="${my + 3.6}" font-size="10" font-weight="700" fill="#17211d" text-anchor="middle">${p.tag}</text>` : '');
    }
    if (p.kind === 'led') return drawLedModel(pa, pb, state);
    return drawWire(pa, pb, p.c);
  }

  function trayItem(p) {
    const [x, y0, w = 92] = C.cells[p.id], y = y0 + trayY - TRAY_Y;
    const used = !!pins[p.id];
    const icon = p.kind === 'r' ? partSvg(p.id, { x: x - 26, y: y - 6 }, { x: x + 26, y: y - 6 })
      : p.kind === 'led' ? drawLedModel({ x: x - 5, y: y + 9 }, { x: x + 5, y: y + 9 }, 'off', 0.7)
      : drawWire({ x: x - 24, y: y + 6 }, { x: x + 24, y: y + 6 }, p.c, 5);
    return `<g ${used ? '' : `data-drag="${p.id}" data-mode="new" class="drag"`} opacity="${used ? 0.3 : 1}">
      <rect x="${x - w / 2}" y="${y - 24}" width="${w}" height="44" rx="9" fill="var(--card)" stroke="var(--line)"/>
      ${icon}${label(x, y + 16, p.cap || p.n, 9)}</g>`;
  }

  function render() {
    const res = C.solve(pins);
    const ledState = res.k === 'ok' ? 'on' : res.k === 'burn' ? 'burn' : 'off';
    const placed = (filter) => Object.keys(pins).filter((id) => id !== drag?.id && filter(part(id))).map((id) => {
      const [pa, pb] = pins[id].map(pos);
      const k = part(id).kind;
      const pinsHtml = k === 'w'
        ? `<circle data-drag="${id}" data-mode="pin" data-pin="0" class="drag" cx="${pa.x}" cy="${pa.y}" r="11" fill="transparent"/><circle data-drag="${id}" data-mode="pin" data-pin="1" class="drag" cx="${pb.x}" cy="${pb.y}" r="11" fill="transparent"/>`
        : `<circle data-drag="${id}" data-mode="pin" data-pin="0" class="drag" cx="${pa.x}" cy="${pa.y}" r="9" fill="transparent"/><circle data-drag="${id}" data-mode="pin" data-pin="1" class="drag" cx="${pb.x}" cy="${pb.y}" r="9" fill="transparent"/>`;
      return `<g data-drag="${id}" data-mode="move" class="drag">${partSvg(id, pa, pb, ledState)}</g>${pinsHtml}`;
    }).join('');

    box.innerHTML = `
      <div class="figure bb" style="margin-top:0">
        <svg class="bbcSvg" viewBox="0 0 310 ${trayY + 120}" role="img" aria-label="Breadboard ve parça kutusu: parçaları sürükleyip breadboarda bırak">
          <defs>
            <radialGradient id="ledOn" cx=".4" cy=".35" r=".8"><stop offset="0" stop-color="#fff3e0"/><stop offset=".35" stop-color="#ff5a4e"/><stop offset="1" stop-color="#c62828"/></radialGradient>
            <radialGradient id="ledOff" cx=".4" cy=".35" r=".8"><stop offset="0" stop-color="#e88a84" stop-opacity=".95"/><stop offset="1" stop-color="#8e1b1b" stop-opacity=".95"/></radialGradient>
            <linearGradient id="ledLead" x1="0" x2="1"><stop offset="0" stop-color="#8d969c"/><stop offset=".45" stop-color="#eef1f3"/><stop offset="1" stop-color="#9aa3a9"/></linearGradient>
            ${RES_DEFS}
            <radialGradient id="ledGlow"><stop offset="0" stop-color="#ff5a4e" stop-opacity=".55"/><stop offset="1" stop-color="#ff5a4e" stop-opacity="0"/></radialGradient>
          </defs>
          ${C.half ? bbHalf() + POWER_TAG : bbBoard()}
          ${placed((p) => p.kind !== 'w')}${placed((p) => p.kind === 'w')}
          <rect x="4" y="${trayY}" width="302" height="116" rx="10" fill="var(--card-2)" stroke="var(--line)" stroke-dasharray="5 4"/>
          <text x="14" y="${trayY + 14}" font-size="10" font-weight="700" fill="currentColor">PARÇA KUTUSU</text>
          ${C.parts.map(trayItem).join('')}
          <g class="bbcSnap"></g><g class="bbcGhost" style="pointer-events:none"></g>
        </svg>
      </div>
      <div class="bb-status">${note || (Object.keys(pins).length ? 'Parçayı sürükleyip taşı · bacağından tutup tek bacağı oynat · kutuya geri bırakıp sök' + C.help : 'Kutudan bir parçayı sürükleyip breadboardun üzerine bırak.')}</div>
      ${Object.keys(pins).length && res.m ? `<div class="${res.k === 'ok' ? 'note' : res.k === 'idle' || res.k === 'open' || res.k === 'rev' ? 'tip' : 'warn'}" style="margin:0">${res.m}</div>` : ''}
      ${C.buttons(res, pins)}`;
    note = '';
    bind();
  }

  function svgPt(svgEl, e) {
    const p = svgEl.createSVGPoint();
    p.x = e.clientX; p.y = e.clientY;
    return p.matrixTransform(svgEl.getScreenCTM().inverse());
  }

  // Sürüklerken bacakların hedef noktaları
  function targets(pt, d = drag) {
    if (d.mode === 'pin') return d.base.map((b, i) => (i === d.pin ? { x: pt.x, y: pt.y } : b));
    return d.offs.map(([dx, dy]) => ({ x: pt.x + dx, y: pt.y + dy }));
  }

  function bind() {
    const s = $('.bbcSvg', box);
    const ghost = $('.bbcGhost', box), snap = $('.bbcSnap', box);

    // Parmak parçayı tam tutturamazsa yakınındaki parçayı al
    const pick = (e) => {
      const at = (dx, dy) => document.elementFromPoint(e.clientX + dx, e.clientY + dy)?.closest('.bbcSvg [data-drag]');
      const hit = e.target.closest('[data-drag]');
      if (hit || e.pointerType === 'mouse') return hit;
      for (const d of [8, 15]) {
        for (let k = 0; k < 8; k++) {
          const g = at(d * Math.cos((k * Math.PI) / 4), d * Math.sin((k * Math.PI) / 4));
          if (g) return g;
        }
      }
      return null;
    };

    s.addEventListener('pointerdown', (e) => {
      if (drag) return;
      const g = pick(e);
      if (!g) return;
      e.preventDefault();
      const id = g.dataset.drag, mode = g.dataset.mode, pt = svgPt(s, e);
      const p = part(id);
      // Dokunmada parça parmağın biraz üstünde durur ki altında kalmasın
      drag = { id, mode, start: pt, moved: false, pointer: e.pointerId, lift: e.pointerType === 'mouse' ? 0 : 30 };
      if (mode === 'new') drag.offs = NEW_OFFS[p.kind === 'w' ? 'w' : p.kind];
      else {
        const base = pins[id].map(pos);
        drag.base = base;
        drag.pin = +g.dataset.pin;
        drag.offs = base.map((b) => [b.x - pt.x, b.y - pt.y]);
      }
      s.setPointerCapture(e.pointerId);
    });
    // Parça tutuluyken telefonun sayfayı kaydırmasını engelle (boş yerden kaydırma serbest)
    ['touchstart', 'touchmove'].forEach((t) => s.addEventListener(t, (e) => { if (drag && e.cancelable) e.preventDefault(); }, { passive: false }));
    s.addEventListener('contextmenu', (e) => { if (drag) e.preventDefault(); });

    s.addEventListener('pointermove', (e) => {
      if (!drag || e.pointerId !== drag.pointer) return;
      const pt = svgPt(s, e);
      if (!drag.moved && Math.hypot(pt.x - drag.start.x, pt.y - drag.start.y) < 4) return;
      if (!drag.moved) { drag.moved = true; if (drag.mode !== 'new') $$(`[data-drag="${drag.id}"]`, s).forEach((x) => { x.style.visibility = 'hidden'; }); }
      pt.y -= drag.lift;
      bindDragLayer(pt);
    });

    function bindDragLayer(pt) {
      const sv = $('.bbcSvg', box);
      if (!pt) return;
      const t = targets(pt);
      const own = drag.mode === 'new' ? null : drag.id;
      const moving = drag.mode === 'pin' ? [drag.pin] : [0, 1];
      $('.bbcGhost', sv).innerHTML = `<g opacity=".85">${partSvg(drag.id, t[0], t[1], 'off')}</g>`;
      $('.bbcSnap', sv).innerHTML = moving.map((i) => {
        const h = nearest(t[i], true, own);
        if (!h) return '';
        return `<circle cx="${h.x}" cy="${h.y}" r="7" fill="none" stroke="#13865a" stroke-width="2.5"/>`;
      }).join('');
    }

    const end = (e) => {
      if (!drag || e.pointerId !== drag.pointer) return;
      const sv = $('.bbcSvg', box);
      const pt = svgPt(sv, e);
      const d = drag;
      drag = null;
      const p = part(d.id);
      if (!d.moved) {
        if (d.mode === 'new') note = 'Parçayı basılı tutup breadboardun üzerine sürükle.';
        else if (p.kind === 'led') { C.changed?.(); pins.led = [pins.led[1], pins.led[0]]; note = 'LED ters çevrildi.'; }
        render();
        return;
      }
      pt.y -= d.lift;
      if (pt.y > trayY - 6) {
        if (d.mode !== 'new') { C.changed?.(); delete pins[d.id]; note = `${p.n} söküldü, kutuya döndü.`; }
        render();
        return;
      }
      const t = targets(pt, d);
      const own = d.mode === 'new' ? null : d.id;
      const moving = d.mode === 'pin' ? [d.pin] : [0, 1];
      const result = d.mode === 'new' ? [null, null] : [...pins[d.id]];
      let fail = '';
      moving.forEach((i) => {
        let h = nearest(t[i], true, own);
        if (!h && p.kind === 'w' && i === 1 && d.mode === 'new') {
          // Kablonun ikinci ucu boşa düştüyse en yakın boş deliğe tak
          h = HOLES.filter((x) => !isUsed(x.id, own) && x.id !== result[0]).sort((a, b) => Math.hypot(a.x - t[1].x, a.y - t[1].y) - Math.hypot(b.x - t[1].x, b.y - t[1].y))[0];
        }
        if (!h) fail = 'Bacak boş bir deliğe denk gelmedi; parçayı bir deliğin üzerine bırak.';
        else result[i] = h.id;
      });
      if (!fail && result[0] === result[1]) fail = 'İki bacak aynı deliğe takılamaz.';
      if (!fail && p.kind !== 'w') {
        const [a, b] = result.map(pos);
        if (Math.hypot(a.x - b.x, a.y - b.y) > 90) fail = 'Bacaklar o kadar uzanmaz.';
      }
      if (fail) note = fail;
      else { C.changed?.(); pins[d.id] = result; }
      render();
    };
    s.addEventListener('pointerup', end);
    s.addEventListener('pointercancel', (e) => { if (drag && e.pointerId === drag.pointer) { drag = null; render(); } });

    C.bind(box, { set: (p, n = '') => { pins = JSON.parse(JSON.stringify(p)); note = n; render(); }, render });
  }
  render();
}

function mountBbCircuit(el, goNext) {
  mountBoard($('#bbc', el), {
    half: true, parts: BC_PARTS, cells: TRAY_CELLS, solve: bcSolve, help: ' · LED\'e dokun: çevir',
    buttons: (res) => `<div class="btn-row" style="margin-top:10px">
        <button class="btn ghost" data-b="clear">Hepsini sök</button>
        ${res.k === 'ok' ? '<button class="btn" data-b="next">Sıradaki devre</button>' : '<button class="btn ghost" data-b="ex">Örnek devreyi göster</button>'}
      </div>`,
    bind: (box, B) => {
      $('[data-b=clear]', box).addEventListener('click', () => B.set({}));
      $('[data-b=next]', box)?.addEventListener('click', goNext);
      $('[data-b=ex]', box)?.addEventListener('click', () => B.set(BC_EXAMPLE, 'Örnek devre kuruldu. Parçaları taşıyıp kendin dene.'));
    },
  });
}

/* ===================== 6.1 Şemadan tahtaya ===================== */
// Takılı parçalardan artı ile eksi arasındaki devrenin seri/paralel yapısını çıkarır.
// tree: 'R1' | ['S', ...] | ['P', ...] (kolların sırası önemsiz); out: akım geçmeyen dirençler
export function spRead(pins) {
  const parent = {};
  const f = (x) => { parent[x] ??= x; return parent[x] === x ? x : (parent[x] = f(parent[x])); };
  Object.entries(pins).forEach(([id, ps]) => { if (id[0] === 'w') parent[f(bcGroup(ps[0]))] = f(bcGroup(ps[1])); });
  const P = f('ust+'), N = f('ust-');
  if (P === N) return { short: true };
  const rs = Object.entries(pins).filter(([id]) => id[0] === 'r').map(([id, ps]) => ({ id: id.toUpperCase(), a: f(bcGroup(ps[0])), b: f(bcGroup(ps[1])) }));
  const loop = rs.filter((e) => e.a === e.b).map((e) => e.id);
  const touch = (n) => rs.filter((e) => e.a !== e.b && (e.a === n || e.b === n)).map((e) => e.id);
  const str = (t) => JSON.stringify(t);
  const join = (k, x, y) => [k, ...[x, y].flatMap((t) => (t[0] === k && Array.isArray(t) ? t.slice(1) : [t])).sort((m, n) => (str(m) < str(n) ? -1 : 1))];
  let E = rs.filter((e) => e.a !== e.b).map((e) => ({ a: e.a, b: e.b, t: e.id }));
  for (let go = true; go;) {
    go = false;
    for (let i = 0; i < E.length && !go; i++) for (let j = i + 1; j < E.length && !go; j++) {
      const x = E[i], y = E[j];
      if ((x.a === y.a && x.b === y.b) || (x.a === y.b && x.b === y.a)) { E.splice(j, 1); E[i] = { ...x, t: join('P', x.t, y.t) }; go = true; }
    }
    if (go) continue;
    for (const n of new Set(E.flatMap((e) => [e.a, e.b]))) {
      if (n === P || n === N) continue;
      const at = E.filter((e) => e.a === n || e.b === n);
      if (at.length > 2) continue;
      E = E.filter((e) => !at.includes(e));
      if (at.length === 2) {
        const o = (e) => (e.a === n ? e.b : e.a);
        if (o(at[0]) !== o(at[1])) E.push({ a: o(at[0]), b: o(at[1]), t: join('S', at[0].t, at[1].t) });
      }
      go = true;
      break;
    }
  }
  const tree = E[0]?.t || null;
  const live = tree ? str(tree) : '';
  return { tree, loop, plus: touch(P), minus: touch(N), out: rs.map((e) => e.id).filter((id) => !live.includes(id)) };
}

// Yapıyı cümleyle söyle: "R1 ile (R2 ve R3 paralel) seri"
const spText = (t) => (Array.isArray(t) ? `${t.slice(1).map((x) => (Array.isArray(x) ? `(${spText(x)})` : x)).join(' ile ')} ${t[0] === 'S' ? 'seri' : 'paralel'}` : t);

const W_ = (id, n, c) => ({ id, kind: 'w', n, c });
const SK_W = [W_('w1', 'Kırmızı kablo', '#d32f2f'), W_('w2', 'Siyah kablo', '#263238'), W_('w3', 'Sarı kablo', '#f9a825')];
const SK_W4 = W_('w4', 'Yeşil kablo', '#2e7d32');
const SK_R = [1, 2, 3].map((i) => ({ id: 'r' + i, kind: 'r', n: 'R' + i, tag: 'R' + i, cap: '330 Ω' }));
const SK_CELLS = { r1: [57, 380], r2: [155, 380], r3: [253, 380], w1: [57, 428], w2: [155, 428], w3: [253, 428] };
// Dört kablolu kutu: ikinci sıra dört dar göz
const SK_CELLS4 = { ...SK_CELLS, w1: [45, 428, 70], w2: [118.5, 428, 70], w3: [192, 428, 70], w4: [265.5, 428, 70] };
export const SK_TASKS = [
  { kind: 'seri', rs: 2, tree: ['S', 'R1', 'R2'], want: 'R1 ile R2 seri',
    why: 'Dirençlerin birer ucu ortak bir noktada buluşuyor. Akımın tek yolu var.',
    sol: { r1: ['b3', 'b7'], r2: ['d7', 'd11'], w1: ['ust+:2', 'a3'], w2: ['ust-:9', 'a11'] } },
  { kind: 'paralel', rs: 2, tree: ['P', 'R1', 'R2'], want: 'R1 ile R2 paralel',
    why: 'Dirençlerin iki ucu da ortak. Akım iki kola ayrılıyor.',
    sol: { r1: ['b4', 'b8'], r2: ['d4', 'd8'], w1: ['ust+:2', 'a4'], w2: ['ust-:11', 'a8'] } },
  { kind: 'karisik', rs: 3, tree: ['S', 'R1', ['P', 'R2', 'R3']], want: 'R2 ile R3 paralel, R1 bu ikiliye seri',
    why: 'R2 ile R3\'ün iki ucu da ortak. R1 ise bu ikiliye tek noktadan bağlı.',
    sol: { r1: ['c2', 'c6'], r2: ['b6', 'b10'], r3: ['d6', 'd10'], w1: ['ust+:1', 'a2'], w2: ['ust-:8', 'a10'] } },
  { kind: 'kol', rs: 3, w4: true, tree: ['P', 'R3', ['S', 'R1', 'R2']], want: 'R1 ile R2 seri, R3 bu ikiliye paralel',
    hint: 'R3\'ün bacakları yetişmezse sarı ve yeşil kabloyu kullan.',
    why: 'Bir kolda R1 ile R2 arka arkaya, öbür kolda tek başına R3 var.',
    sol: { r1: ['b2', 'b6'], r2: ['c6', 'c10'], r3: ['d4', 'd8'], w1: ['ust+:1', 'a2'], w2: ['ust-:8', 'a10'], w3: ['e2', 'e4'], w4: ['e8', 'e10'] } },
];

export function skCheck(T, pins) {
  const tip = (m) => ({ k: 'open', m });
  const x = spRead(pins);
  if (x.short) return { k: 'short', m: '<b>Kısa devre!</b>Artı ve eksi hatları kabloyla doğrudan birleşti. O kabloyu sök.' };
  const miss = SK_R.slice(0, T.rs).filter((p) => !pins[p.id]).map((p) => p.tag);
  if (miss.length) return tip(`<b>Eksik parça</b>${miss.join(' ve ')} henüz takılmadı.`);
  if (x.loop.length) return tip(`<b>${x.loop[0]} kısa devre</b>İki bacağı aynı bağlantı noktasında; akım ${x.loop[0]}'${x.loop[0] === 'R3' ? 'ün' : x.loop[0] === 'R2' ? 'nin' : 'in'} içinden geçmez.`);
  if (JSON.stringify(x.tree) === JSON.stringify(T.tree)) {
    const swap = T.kind !== 'paralel' && !x.plus.includes('R1');
    return { k: 'ok', m: `<b>Doğru, şemadaki devreyi kurdun!</b>${T.why}${swap ? ' Sıralama şemadan farklı ama seri bağlantıda sonucu değiştirmez.' : ''}` };
  }
  if (!x.plus.length) return tip('<b>Devre açık</b>Artı (+) hattından dirençlere giden bağlantı yok.');
  if (!x.minus.length) return tip('<b>Devre açık</b>Dirençlerden eksi (−) hattına dönen bağlantı yok.');
  if (!x.tree) return tip('<b>Devre açık</b>Artıdan çıkan yol eksiye ulaşmıyor. Birleşecek bacaklar aynı sütunda mı?');
  if (x.out.length) return tip(`<b>${x.out.join(' ve ')} boşta</b>Üzerinden akım geçmiyor. İki ucunu da şemadaki noktalara bağla.`);
  return tip(`<b>Devre çalışır ama şemadaki değil</b>Senin kurduğun: ${spText(x.tree)}. Şemadaki: ${T.want}.`);
}

function mountSchemaBuild(box, T, goNext) {
  box.innerHTML = `<p class="ol-task">Bu şemayı tahtaya kur.${T.hint ? ` <small class="muted">${T.hint}</small>` : ''}</p>
    ${bbSchema(T.kind, true).replace('<figcaption>Devre şeması</figcaption>', '')}<div class="sk-board"></div>`;
  let checked = false;
  mountBoard($('.sk-board', box), {
    half: true, help: '', cells: T.w4 ? SK_CELLS4 : SK_CELLS,
    parts: [...SK_R.slice(0, T.rs), ...SK_W, ...(T.w4 ? [SK_W4] : [])],
    changed: () => { checked = false; },
    solve: (pins) => (checked ? skCheck(T, pins) : { k: 'idle', m: '' }),
    buttons: (res, pins) => (res.k === 'ok'
      ? `<div class="btn-row" style="margin-top:10px"><button class="btn ghost" data-b="clear">Hepsini sök</button>${goNext ? '<button class="btn" data-b="next">Sıradaki devre</button>' : ''}</div>`
      : `<div class="btn-row" style="margin-top:10px"><button class="btn ghost" data-b="clear">Hepsini sök</button><button class="btn" data-b="check" ${Object.keys(pins).length ? '' : 'disabled'}>Kontrol et</button></div>
      <button class="btn ghost block" data-b="sol" style="margin-top:10px">Bir çözümü göster</button>`),
    bind: (b, B) => {
      const on = (k, fn) => $(`[data-b=${k}]`, b)?.addEventListener('click', fn);
      on('clear', () => { checked = false; B.set({}); });
      on('check', () => { checked = true; B.render(); });
      on('sol', () => { checked = true; B.set(T.sol, 'Bu, doğru kurulumlardan yalnız biri.'); });
      on('next', goNext);
    },
  });
}

// Devre kur sekmesi: LED ve dört şema, her biri kendi tahtasında (geçince kurulan devre kaybolmaz)
function mountBuild(el) {
  const ch = $$('[data-k]', el);
  const show = (k, scroll) => {
    ch.forEach((c) => c.classList.toggle('on', c.dataset.k === k));
    $$('[data-kp]', el).forEach((d) => { d.hidden = d.dataset.kp !== k; });
    if (scroll) $('#kurSec', el).scrollIntoView({ block: 'start' });
  };
  ch.forEach((c) => c.addEventListener('click', () => show(c.dataset.k)));
  const go = (i) => (SK_TASKS[i] ? () => show(SK_TASKS[i].kind, true) : null);
  mountBbCircuit(el, go(0));
  SK_TASKS.forEach((T, i) => mountSchemaBuild($(`[data-kp=${T.kind}]`, el), T, go(i + 1)));
  show('led');
}

/* ===================== 6.2 Direnç türleri ===================== */
// Gerçek görünüşler (140 x 92), semboller (100 x 60)
const RK_LEG = (x, y1, y2, c = '#9aa3a9') => `<path d="M${x} ${y1}V${y2}" stroke="#5e666b" stroke-width="3.6"/><path d="M${x} ${y1}V${y2}" stroke="${c}" stroke-width="2.4"/>`;
const RK_DEFS = `
  <linearGradient id="rkMetal" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f4f6f7"/><stop offset=".5" stop-color="#b9c1c6"/><stop offset="1" stop-color="#7f898f"/></linearGradient>
  <linearGradient id="rkBlue" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#4f8fe0"/><stop offset="1" stop-color="#1d4f9c"/></linearGradient>
  <linearGradient id="rkTube" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".55"/><stop offset=".4" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".4"/></linearGradient>
  <radialGradient id="rkDisc" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#fff" stop-opacity=".55"/><stop offset=".45" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".35"/></radialGradient>`;
const RK_BODY = 'M-20 0C-20 -7 -17.5 -8 -14 -8C-11 -8 -10.5 -6 -8 -6H8C10.5 -6 11 -8 14 -8C17.5 -8 20 -7 20 0C20 7 17.5 8 14 8C11 8 10.5 6 8 6H-8C-10.5 6 -11 8 -14 8C-17.5 8 -20 7 -20 0Z';
// Bantlı gövde: bands = [x, renk, uçtaysa 1]
const rkRes = (body, bands, k = 2.3, cx = 70, cy = 46, half = 27) => `<g transform="translate(${cx} ${cy}) scale(${k})">
  <path d="M${-half} 0H${half}" stroke="#8f979d" stroke-width="1.8"/><path d="M${-half} -.3H${half}" stroke="#e3e7ea" stroke-width=".6"/>
  <path d="${RK_BODY}" fill="${body}"/>${bands.map(([x, c, e]) => `<rect x="${x}" y="${e ? -8 : -6}" width="2.8" height="${e ? 16 : 12}" fill="${c}"/>`).join('')}
  <path d="${RK_BODY}" fill="url(#resShade)" stroke="rgba(40,40,40,.5)" stroke-width=".5"/></g>`;
const RK_CARBON = [[-15.5, '#fbc02d', 1], [-6.5, '#7b1fa2'], [-.5, '#c62828'], [11.8, '#c9a227', 1]];
const RK_PIC = {
  karbon: rkRes('#e0c393', RK_CARBON),
  metal: rkRes('#5aa6cf', [[-15.5, '#6d3b1d', 1], [-7.5, '#1b1b1b'], [-2.8, '#1b1b1b'], [1.9, '#6d3b1d'], [11.8, '#6d3b1d', 1]]),
  telli: `<path d="M6 48H134" stroke="#6f787d" stroke-width="4"/><path d="M6 47.5H134" stroke="#dfe4e7" stroke-width="1.6"/>
    <path d="M24 32L30 26H120L114 32Z" fill="#fffdf6" stroke="#a39d8d" stroke-width="1"/><path d="M114 32L120 26V58L114 64Z" fill="#c9c3b3" stroke="#a39d8d" stroke-width="1"/>
    <rect x="24" y="32" width="90" height="32" fill="#eeeadd" stroke="#a39d8d" stroke-width="1"/><text x="69" y="53.5" font-size="15" font-weight="700" fill="#33312b" text-anchor="middle">5W10ΩJ</text>`,
  smd: `<rect x="14" y="14" width="112" height="64" rx="5" fill="#1f7a4d"/><path d="M14 46H34M106 46H126" stroke="#58b586" stroke-width="7"/><rect x="28" y="26" width="20" height="40" rx="2" fill="#d9b45a"/><rect x="92" y="26" width="20" height="40" rx="2" fill="#d9b45a"/>
    <rect x="34" y="30" width="72" height="32" rx="2" fill="url(#rkMetal)" stroke="#646d72" stroke-width="1"/><rect x="45" y="29.500" width="50" height="33" rx="1" fill="#1d2124"/><path d="M46 31H94" stroke="#fff" stroke-opacity=".25" stroke-width="1.500"/>
    <text x="70" y="53" font-size="20" font-weight="700" fill="#f3f5f6" text-anchor="middle">103</text>`,
  trimpot: `${RK_LEG(54, 62, 86)}${RK_LEG(70, 62, 86)}${RK_LEG(86, 62, 86)}
    <rect x="42" y="10" width="56" height="54" rx="4" fill="url(#rkBlue)" stroke="#163a73" stroke-width="1.2"/>
    <circle cx="70" cy="37" r="20" fill="#163f80"/><circle cx="70" cy="37" r="17" fill="#f5f3ec" stroke="#b5b0a2" stroke-width="1"/>
    <path d="M70 26V48M59 37H81" stroke="#4a473f" stroke-width="5" stroke-linecap="butt"/>
    <text x="48" y="20" font-size="6.500" font-weight="700" fill="#dce9ff">103</text>`,
  pot: `${[50, 70, 90].map((x) => `<path d="M${x - 4} 58H${x + 4}V82A4 4 0 0 1 ${x - 4} 82Z" fill="url(#rkMetal)" stroke="#646d72" stroke-width="1"/><circle cx="${x}" cy="79" r="1.8" fill="#4a5257"/>`).join('')}
    <rect x="44" y="54" width="52" height="11" rx="2" fill="#8a5a33" stroke="#5c3a1e" stroke-width="1"/>
    <circle cx="70" cy="36" r="28" fill="url(#rkMetal)" stroke="#646d72" stroke-width="1.2"/><circle cx="70" cy="36" r="23" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="1"/>
    <circle cx="70" cy="36" r="13" fill="#c8a24a" stroke="#7d6224" stroke-width="1"/><circle cx="70" cy="36" r="10.500" fill="none" stroke="#7d6224" stroke-width=".8"/>
    <circle cx="70" cy="36" r="8" fill="#eceff1" stroke="#69737a" stroke-width="1"/><path d="M70 36L76 30" stroke="#333" stroke-width="2.400" stroke-linecap="round"/>`,
  reosta: `<path d="M12 22H128" stroke="#646d72" stroke-width="5"/><path d="M12 21H128" stroke="#e8ecee" stroke-width="1.800"/>
    <rect x="12" y="14" width="8" height="66" rx="2" fill="#3a4145"/><rect x="120" y="14" width="8" height="66" rx="2" fill="#3a4145"/>
    <rect x="20" y="42" width="100" height="28" fill="#b5713a"/>${Array.from({ length: 24 }, (_, i) => `<path d="M${22.5 + i * 4.15} 42V70" stroke="#6f3f18" stroke-width="1.200"/>`).join('')}
    <rect x="20" y="42" width="100" height="28" fill="url(#rkTube)"/>
    <path d="M78 28V43" stroke="#c8a24a" stroke-width="5"/><rect x="66" y="12" width="24" height="19" rx="3" fill="#b3261e" stroke="#6d1410" stroke-width="1"/><rect x="70" y="6" width="16" height="7" rx="2" fill="#22272a"/>
    <circle cx="16" cy="74" r="3.200" fill="#c8a24a"/><circle cx="124" cy="74" r="3.200" fill="#c8a24a"/><circle cx="124" cy="22" r="3.200" fill="#c8a24a"/>`,
  ldr: `${RK_LEG(60, 56, 88)}${RK_LEG(80, 56, 88)}
    <circle cx="70" cy="36" r="28" fill="#f0dcc0" stroke="#b58a5c" stroke-width="1.400"/>
    <path d="M52 22H88V28H52V34H88V40H52V46H88V52H56" stroke="#c4502c" stroke-width="3.200" fill="none" stroke-linejoin="round"/>
    <circle cx="70" cy="36" r="28" fill="url(#rkDisc)" opacity=".35"/><circle cx="48" cy="36" r="2.600" fill="#aab3b8"/><circle cx="92" cy="36" r="2.600" fill="#aab3b8"/>`,
  ntc: `<path d="M62 50C62 60 58 62 58 70V88M78 50C78 60 82 62 82 70V88" stroke="#5e666b" stroke-width="3.600" fill="none"/><path d="M62 50C62 60 58 62 58 70V88M78 50C78 60 82 62 82 70V88" stroke="#b9c1c6" stroke-width="2.200" fill="none"/>
    <circle cx="70" cy="34" r="22" fill="#2f3437"/><circle cx="70" cy="34" r="22" fill="url(#rkDisc)"/><text x="70" y="39" font-size="13" font-weight="700" fill="#eef1f2" text-anchor="middle">103</text>`,
  ptc: `<path d="M60 50V88M80 50V88" stroke="#5e666b" stroke-width="3.600" fill="none"/><path d="M60 50V88M80 50V88" stroke="#b9c1c6" stroke-width="2.200" fill="none"/>
    <path d="M55 52H65L63 62H57ZM75 52H85L83 62H77Z" fill="#e0a11c"/><circle cx="70" cy="34" r="24" fill="#f2b92d"/><circle cx="70" cy="34" r="24" fill="url(#rkDisc)"/>`,
  vdr: `<path d="M60 56V88M80 56V88" stroke="#5e666b" stroke-width="3.600"/><path d="M60 56V88M80 56V88" stroke="#b9c1c6" stroke-width="2.200"/>
    <circle cx="70" cy="34" r="27" fill="#2b6fc4"/><circle cx="70" cy="34" r="27" fill="url(#rkDisc)" opacity=".8"/><text x="70" y="33" font-size="12" font-weight="700" fill="#fff" text-anchor="middle">14D</text><text x="70" y="47" font-size="12" font-weight="700" fill="#fff" text-anchor="middle">471K</text>`,
};
// Gövde zikzak ya da dikdörtgen olabilir, üstündeki işaretler aynıdır
const mkSym = (body) => {
  const z = body(34);
  const t = (x) => `<path d="M24 52H34L66 14"/>${label(80, 16, x, 13)}`;
  return {
    sabit: z,
    trimpot: `${z}<path d="M30 54L68 14M62 8L75 20"/>`,
    pot: `${body(40)}<path d="M50 6V28M44.500 21L50 29L55.500 21"/>`,
    reosta: `${z}<path d="M30 54L70 12M70 12L59 15M70 12L68 23"/>`,
    ldr: `${body(34, 23)}<circle cx="50" cy="34" r="24" transform="translate(50 34) scale(1.400 .85) translate(-50 -34)"/><path d="M10 2L22 13M22 13L14.500 11.500M22 13L20.500 5.500M22 0L34 11M34 11L26.500 9.500M34 11L32.500 3.500" stroke-width="1.800"/>`,
    ntc: z + t('−t°'), ptc: z + t('+t°'), vdr: z + t('U'),
  };
};
const RK_SYM = mkSym((y) => `<path d="M6 ${y}H20${zigH(20, y).replace(/^M\S+ \S+/, '')}H94"/>`);
const RK_SYM2 = mkSym((y, h = 30) => `<path d="M6 ${y}H${50 - h}M${50 + h} ${y}H94"/><rect x="${50 - h}" y="${y - 9}" width="${2 * h}" height="18"/>`);
const RK_GROUPS = {
  sabit: ['Sabit', 'Değeri değişmez. Renk bantlarından ya da üstündeki yazıdan okunur.', [
    ['karbon', 'Karbon direnç', 'sabit', 'Ucuz ve en yaygın olanı. Toleransı genelde ±%5.', 'Genel amaçlı devreler'],
    ['metal', 'Metal film direnç', 'sabit', 'Daha hassas: toleransı ±%1 ve altı. Çoğu 5 bantlıdır.', 'Ölçü aletleri'],
    ['telli', 'Telli (taş) direnç', 'sabit', 'Seramik gövdenin içinde krom-nikel tel sarılıdır. Yüksek güce dayanır, ısınır.', 'Güç kaynakları'],
    ['smd', 'SMD direnç', 'sabit', 'Bacaksızdır, kartın yüzeyine lehimlenir. Değeri sayıyla yazar: 103 → 10 ve üç sıfır → 10 kΩ. Dört haneliyse ilk üçü sayıdır: 1002 → 100 ve iki sıfır → 10 kΩ.', 'Telefon ve bilgisayar kartları']]],
  ayarli: ['Ayarlı', 'Değerini biz ayarlarız. Üç uçludur; ortadaki uç hareketlidir.', [
    ['trimpot', 'Trimpot', 'trimpot', 'Devre kurulurken tornavidayla bir kez ayarlanır, sonra dokunulmaz.', 'Elektronik kartlar'],
    ['pot', 'Potansiyometre', 'pot', 'Mili elle çevrilir, sık sık ayarlanır.', 'Ses ve ışık ayarı'],
    ['reosta', 'Reosta', 'reosta', 'Büyük gövdelidir, yüksek akım taşır. Sürgüsü kaydırılır.', 'Laboratuvarda yük']]],
  ortam: ['Ortam etkili', 'Değerini ışık, sıcaklık ya da gerilim değiştirir.', [
    ['ldr', 'LDR', 'ldr', 'Işık <b>artınca</b> direnci <b>azalır</b>. Aydınlıkta az, karanlıkta çok fazladır.', 'Sokak lambası'],
    ['ntc', 'NTC', 'ntc', 'Sıcaklık <b>artınca</b> direnci <b>azalır</b>. N: negatif.', 'Sıcaklık ölçme'],
    ['ptc', 'PTC', 'ptc', 'Sıcaklık <b>artınca</b> direnci <b>artar</b>. P: pozitif.', 'Aşırı akım koruması'],
    ['vdr', 'VDR (varistör)', 'vdr', 'Gerilim <b>artınca</b> direnci <b>azalır</b>. Ani yüksek gerilimi üstüne alır, cihazı korur.', 'Korumalı prizler']]],
};
const rkPic = (k, n) => `<svg viewBox="0 0 140 92" fill="none" role="img" aria-label="${n}">${RK_PIC[k]}</svg>`;
const rkSym = (k, n, set = RK_SYM) => svg('0 -2 100 62', set[k], ` role="img" aria-label="${n} sembolü"`);

const RK_HTML = `
      <p>Dirençler üç gruba ayrılır. Sembolleri şemada <b>zikzak</b> ya da <b>dikdörtgen</b> çizilir, ikisi de aynı elemandır.</p>
      <div class="chips">${Object.entries(RK_GROUPS).map(([g, [t]]) => `<button class="chip" data-g="${g}">${t}</button>`).join('')}</div>
      ${Object.entries(RK_GROUPS).map(([g, [, note, list]]) => `<div data-gp="${g}"><p>${note}</p>
        ${list.map(([k, n, sy, d, w]) => `<div class="rk"><div class="rk-fig"><div class="rk-pic">${rkPic(k, n)}</div><div class="rk-sym">${rkSym(sy, n)}${rkSym(sy, n, RK_SYM2)}<small>sembolleri</small></div></div>
          <b class="rk-n">${n}</b><p>${d}</p><small class="rk-w">${w}</small></div>`).join('')}
        ${g === 'sabit' ? `<div class="rk"><div class="rk-pic rk-pow"><svg viewBox="0 0 300 78" fill="none" role="img" aria-label="Gövde büyüdükçe güç artar: çeyrek, yarım ve bir watt dirençler">
            ${rkRes('#e0c393', RK_CARBON, 1, 45, 34, 30)}${rkRes('#e0c393', RK_CARBON, 1.6, 132, 34, 25)}${rkRes('#e0c393', RK_CARBON, 2.3, 239, 34, 23)}
            ${[['1/4 W', 45], ["1/2 W", 132], ['1 W', 239]].map(([t, x]) => `<text x="${x}" y="72" font-size="13" font-weight="700" fill="#17211d" text-anchor="middle">${t}</text>`).join('')}</svg></div>
          <b class="rk-n">Güç</b><p>Gövde büyüdükçe dayandığı güç artar. Gücü yetmeyen direnç <b>aşırı ısınır ve yanar</b>.</p></div>
          <details class="fold"><summary>Ek bilgi: Tolerans nedir?</summary><p>Direncin gerçek değeri, üstünde yazandan biraz farklı olabilir. Bu farkın sınırına <b>tolerans</b> denir.</p><p>100 Ω, ±%5 bir direnç <b>95 Ω ile 105 Ω</b> arasında çıkabilir.</p></details>` : g === 'ortam' ? '<div class="note">NTC, PTC ve VDR birbirine benzeyebilir. Rengine değil, üstündeki koda bakılır.</div>' : ''}</div>`).join('')}`;

function mountGroups(el) {
  const ch = $$('[data-g]', el);
  const show = (g) => {
    ch.forEach((c) => c.classList.toggle('on', c.dataset.g === g));
    $$('[data-gp]', el).forEach((d) => { d.hidden = d.dataset.gp !== g; });
  };
  ch.forEach((c) => c.addEventListener('click', () => show(c.dataset.g)));
  show('sabit');
}

// Pot ve Ortam Etkili sekmelerindeki devrelerden sorular; ilk şık doğrudur
const DEVRE_Q = [
  { q: 'Hava kararınca gece lambası devresinde ne olur?', a: ['LDR’nin direnci artar, lamba yanar', 'LDR’nin direnci azalır, lamba yanar', 'LDR’nin direnci artar, lamba söner', 'LDR’nin direnci değişmez, lamba yanar'], e: 'Karanlıkta LDR’nin direnci artar. Küçük akım beyze gider, transistör açılır, lamba yanar.' },
  { q: 'Gece lambasında LDR, transistörün beyzi ile eksi arasındadır. Gündüz dirençten gelen küçük akım nereden geçer?', a: ['LDR’den', 'Transistörün beyzinden', 'Lambadan', 'Hiçbir yerden'], e: 'Aydınlıkta LDR’nin direnci azdır, akım kolay yoldan gider. Beyze akım gitmediği için lamba sönüktür.' },
  { q: 'Fanlı devrede hava ısınınca ne olur?', a: ['NTC’nin direnci azalır, fan döner', 'NTC’nin direnci artar, fan döner', 'NTC’nin direnci azalır, fan durur', 'NTC’nin direnci değişmez, fan durur'], e: 'Sıcakta NTC’nin direnci azalır. Beyze akım gider, transistör açılır, fan döner.' },
  { q: 'Motor zorlanınca ona seri bağlı PTC ısınıyor. Motor neden durur?', a: ['PTC’nin direnci çok artar, akım çok azalır', 'PTC’nin direnci azalır, akım artar', 'PTC motorun gerilimini yükseltir', 'PTC akımın yönünü değiştirir'], e: 'PTC ısınınca direnci hızla artar. Akım çok azaldığı için motor durur ve yanmaktan korunur.' },
  { q: 'Prizdeki TV’ye paralel bir VDR bağlı. Şimşek çakınca fazla akım nereden geçer?', a: ['VDR’den', 'TV’den', 'Lambadan', 'Hiçbir yerden'], e: 'Gerilim yükselince VDR’nin direnci çok azalır. Fazla akım VDR’den geçer, TV korunur.' },
  { q: 'Prizde 230 V varken VDR ne yapar?', a: ['Direnci çok fazladır, akım geçirmez', 'Direnci çok azdır, akımı üstüne alır', 'Gerilimi 230 V’a yükseltir', 'TV’nin akımını keser'], e: 'Normal gerilimde VDR devrede yokmuş gibi durur. Gerilim çok yükselince devreye girer.' },
  { q: 'Potun 2–3 arası LED’e seri bağlı. Mili çevirince bu direnç azalıyor. LED ne yapar?', a: ['Daha parlak yanar', 'Daha sönük yanar', 'Hiç değişmez', 'Rengi değişir'], e: 'Direnç azalınca akım artar, LED daha parlak yanar.' },
  { q: '10 kΩ’luk potun 1–2 arası 3 kΩ. 2–3 arası kaçtır?', a: ['7 kΩ', '3 kΩ', '10 kΩ', '13 kΩ'], e: 'İki parçanın toplamı hep potun değeridir: 3 kΩ + 7 kΩ = 10 kΩ.' },
];

// 12 soru: sembolden, resimden, addan resme ve “Nedir?”den ikişer, devrelerden dört.
// PTC resimden sorulmaz: gerçekte NTC ve VDR'ye benzeyebilir, renginden ayırt edilmez
const RK_ALL = Object.entries(RK_GROUPS).flatMap(([g, [gn, , list]]) => list.map(([k, n, sy, d]) => ({ k, n, sy, d, g, gn })));
function rkQuestions() {
  const syms = shuffle(RK_ALL.filter((r) => r.sy !== 'sabit')).slice(0, 2);
  const rest = shuffle(RK_ALL.filter((r) => !syms.includes(r) && r.k !== 'ptc'));
  const make = (t) => (r) => {
    // Sembol sorusunda sabit dirençler seçenek olmaz (hepsinin sembolü aynı)
    const pool = shuffle(RK_ALL.filter((x) => x !== r && (t === 'sym' ? x.sy !== 'sabit' : x.k !== 'ptc')));
    return { t, r, set: Math.random() < 0.5 ? RK_SYM : RK_SYM2, opts: shuffle([r, ...pool.slice(0, 3)]) };
  };
  return shuffle([...syms.map(make('sym')), ...rest.slice(0, 2).map(make('pic')), ...rest.slice(2, 4).map(make('ad')),
    ...[...shuffle(NEDIR_Q).slice(0, 2), ...shuffle(DEVRE_Q).slice(0, 4)].map((x) => { const r = { n: x.a[0], d: x.e, soz: x.q }; return { t: 'soz', r, opts: shuffle([r, ...x.a.slice(1).map((n) => ({ n }))]) }; })]);
}

function mountKinds(el) {
  const box = $('#kinds', el);
  let qs, at, right, wrong;
  const start = () => { qs = rkQuestions(); at = 0; right = 0; wrong = []; ask(); };
  const ask = (scroll) => {
    const { t, r, opts, set } = qs[at];
    box.innerHTML = `<div class="q-meta"><span>Soru ${at + 1} / ${qs.length}</span><span>${right} doğru</span></div>
      <div class="q-text">${t === 'soz' ? r.soz : t === 'ad' ? `Hangisi <span class="hs-ad">${/^[A-ZÇĞİÖŞÜ]{2}/.test(r.n) ? r.n : r.n[0].toLocaleLowerCase('tr') + r.n.slice(1)}</span>?` : t === 'pic' ? 'Bu hangi direnç?' : 'Bu hangi direncin sembolü?'}</div>
      ${t === 'pic' ? `<div class="rk-pic hs-q">${rkPic(r.k, 'Sorulan direnç')}</div>` : t === 'sym' ? `<div class="hs-q hs-sym">${rkSym(r.sy, 'Sorulan direnç', set)}</div>` : ''}
      ${t === 'ad' ? `<div class="hs-grid">${opts.map((o, k) => `<button class="opt hs-opt" data-i="${k}"><span class="rk-pic">${rkPic(o.k, `${k + 1}. resim`)}</span><small></small></button>`).join('')}</div>`
        : `<div class="opts">${opts.map((o, k) => `<button class="opt" data-i="${k}"><span class="l">${'ABCD'[k]}</span><span>${o.n}</span></button>`).join('')}</div>`}
      <div data-fb aria-live="polite"></div>`;
    if (scroll && box.getBoundingClientRect().top < 0) window.scrollTo({ top: 0 });
    $$('[data-i]', box).forEach((b) => b.addEventListener('click', () => {
      const ok = opts[+b.dataset.i] === r;
      if (ok) right++; else wrong.push(r);
      $$('[data-i]', box).forEach((x, k) => {
        x.disabled = true;
        if (opts[k] === r) x.classList.add('right'); else if (x === b) x.classList.add('wrong');
        if (t === 'ad') $('small', x).textContent = opts[k].n;
      });
      const fb = $('[data-fb]', box), end = at === qs.length - 1;
      fb.innerHTML = `<div class="${ok ? 'note' : 'warn'} hs-fb"><b>${ok ? 'Doğru!' : `Doğrusu: ${r.n}`}</b><span>${r.soz ? '' : `${r.gn} direnç. `}${r.d}</span></div>
        <button class="btn block" data-next>${end ? 'Sonucu gör' : 'Sıradaki soru'}</button>`;
      $('[data-next]', fb).addEventListener('click', () => { at++; if (end) done(); else ask(true); });
      fb.scrollIntoView({ block: 'nearest' });
    }));
  };
  const done = () => {
    box.innerHTML = `<div class="result"><b>${right} / ${qs.length} doğru.</b> ${wrong.length ? 'Şunlara bir daha bak:' : 'Harika, hepsini bildin!'}</div>
      ${wrong.map((r) => (r.soz ? `<div class="hs-rev"><span><b>${r.soz}</b><small>${r.n}</small></span></div>` : `<div class="hs-rev"><span class="rk-pic">${rkPic(r.k, r.n)}</span><span><b>${r.n}</b><small>${r.gn}</small></span></div>`)).join('')}
      <button class="btn block" data-again style="margin-top:12px">Yeniden dene</button>`;
    $('[data-again]', box).addEventListener('click', start);
    window.scrollTo({ top: 0 });
  };
  start();
}

/* Ortam Etkili: LDR'li gece lambası, NTC'li fan, PTC'li motor koruması, VDR'li priz koruması */
const zigV = (x, y) => `M${x} ${y} l-8 5 l16 10 l-16 10 l16 10 l-16 10 l16 10 l-8 5`;
// Gerilim bölücü + NPN transistör. Artı hattı kırmızı, eksi hattı mavi, algılayıcı yeşil çizilir
const evDot = (x, y, c = 'currentColor') => `<circle cx="${x}" cy="${y}" r="3.600" fill="${c}" stroke="none"/>`;
// Canlı şema: akımın yolunda ilerleyen noktalar ve motorun çevresinde dönen ok
const evFlow = (d) => `<path data-v="akim" d="${d}" stroke="#e8871e" stroke-width="6.500" stroke-dasharray="0.1 15" opacity="0"/>`;
// Küçük akım (mor): üst dirençten iner, düğümde alt direnç ile beyz arasında paylaşılır
const EV_SMALL = ['kUst', 'kAlt', 'kBeyz'].map((n) => `<path data-v="${n}" stroke="#8a4fd3" stroke-dasharray="0.1 15" opacity="0"/>`).join('');
// Paylar 0-1: nokta büyüklüğü akımın büyüklüğüdür. on: büyük akım varken ortak hatlarda yalnız o görünür
function evSmallPaint(g, on, ust, alt, beyz) {
  const put = (n, d, pay, len) => {
    const p = g(n);
    p.setAttribute('d', d); p.dataset.len = len;
    p.setAttribute('stroke-width', (3.8 + 2.4 * pay).toFixed(1)); p.setAttribute('opacity', pay < 0.08 ? 0 : 1);
  };
  put('kUst', on ? 'M110 34V120' : 'M28 116V34H110V120', ust, 0);
  put('kAlt', on ? 'M110 120V212' : 'M110 120V212H28V128', alt, on ? 86 : 250);
  put('kBeyz', 'M110 120H204', beyz, on ? 86 : 250);
}
const evSpin = (x, y) => `<g data-v="rots" data-c="${x} ${y}" stroke="#e8871e" stroke-width="2.600" opacity="0"><path d="M${x} ${y - 21}A21 21 0 0 1 ${x + 21} ${y}M${x} ${y + 21}A21 21 0 0 1 ${x - 21} ${y}M${x + 15} ${y - 4}L${x + 21} ${y + 2}L${x + 26} ${y - 5}M${x - 15} ${y + 4}L${x - 21} ${y - 2}L${x - 26} ${y + 5}"/></g>`;
const evNpn = (top, bot, load, railX, flow, aria) => `<div class="ev-sema">${svg('0 0 310 228', `
  <g stroke="var(--bad)"><path d="M28 116V34H${railX}"/></g>
  <g stroke="#3f86cf"><path d="M28 128V212H230V140"/></g>
  <path d="M16 116H40" stroke-width="3"/><path d="M21 128H35" stroke-width="3"/>
  <path d="M110 34V46M110 106V134M110 194V212M110 120H204"/>
  <path d="M204 102V138" stroke-width="4"/><path d="M204 111L230 97M204 129L230 143M219 143L230 143L225 133"/><circle cx="215" cy="120" r="28" stroke-opacity=".6"/>
  ${top}${bot}${load}${evFlow(flow)}
  ${evDot(110, 34, 'var(--bad)')}${evDot(110, 120)}${evDot(110, 212, '#3f86cf')}
  <g color="var(--bad)">${label(12, 108, '+', 16)}</g><g color="#3f86cf">${label(12, 144, '−', 16)}</g>${label(46, 127, '5 V', 15, 'start')}${label(250, 125, 'NPN', 14, 'start')}`, ` role="img" aria-label="${aria}"`)}</div>`;
const evThermo = (x) => `<rect x="${x - 7}" y="22" width="14" height="112" rx="7" fill="#fff" stroke="#8b979d" stroke-width="1.500"/><circle cx="${x}" cy="140" r="13" fill="#d93025" stroke="#8b979d" stroke-width="1.500"/>
  <rect data-v="mer" x="${x - 3.5}" width="7" rx="3" fill="#d93025"/>${[0, 1, 2, 3, 4].map((k) => `<path d="M${x + 8} ${32 + k * 22}H${x + 13}" stroke="#8b979d" stroke-width="1.500"/>`).join('')}`;
const evTag = (x, y, t) => `<rect x="${x - 20}" y="${y - 12}" width="40" height="17" rx="8.500" fill="#fff" stroke="#b8c2c7"/><text x="${x}" y="${y + 1}" font-size="11" font-weight="700" fill="#17211d" text-anchor="middle">${t}</text>`;
const evPic = (k, x, y, sc) => `<g transform="translate(${x} ${y}) scale(${sc})">${RK_PIC[k]}</g>`;
const evClamp = (v) => Math.max(0, Math.min(1, v));

// 14D471K: 1 mA'de 470 V, akım gerilimin 30. kuvvetiyle artar; hat direnci 2 Ω. VDR uçlarındaki gerilim
const vdrI = (u) => 1e-3 * Math.pow(u / 470, 30);
function vdrU(v) {
  let a = 0, b = v;
  for (let i = 0; i < 40; i++) { const m = (a + b) / 2; if (m + 2 * vdrI(m) > v) b = m; else a = m; }
  return (a + b) / 2;
}

// Şimşek: buluttan direğe inen üç ayrı kol; 2 saniyede dört kez çakar
const BOLTS = ['M46 40L36 52L47 58L38 69L48 74L46 84', 'M52 40L58 50L46 57L55 67L43 73L46 84', 'M40 40L47 49L35 58L49 64L40 75L46 84'];
const BOLT_MS = 2000;

const ENV = [
  {
    k: 'ldr', tab: 'Gece lambası', ask: 'Işığı azalt, hava kararınca lambaya bak.', lbl: 'Işık', min: 0, max: 100, v: 85, rn: 'LDR direnci', wn: 'Lamba', key: 'lamba akımı',
    show: (v) => (v < 20 ? 'karanlık' : v < 56 ? 'alacakaranlık' : v < 75 ? 'bulutlu' : 'güneşli'),
    res: (v) => Math.pow(10, 6 - (3.3 * v) / 100),
    // Taban akımı = 100 kΩ'dan gelen − LDR'den kaçan; kazanç 200, LED en fazla 9 mA
    out: (r) => evClamp((200 * (4.3 / 1e5 - 0.7 / r)) / 8.6e-3),
    word: (o) => (o > 0.02 ? (o > 0.7 ? 'yanıyor' : 'kısık') : 'sönük'),
    msg: (o) => (o > 0.02 ? 'Karanlık → LDR direnci <b>arttı</b> → küçük akım <b>beyze</b> gidiyor → transistör açık → lamba <b>yanıyor</b>.' : 'Aydınlık → LDR direnci <b>az</b> → küçük akım <b>LDR’den</b> geçiyor → transistör kapalı → lamba <b>sönük</b>.'),
    scene: `<defs><linearGradient id="evSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7cc0ee"/><stop offset="1" stop-color="#dff1fb"/></linearGradient>
        <linearGradient id="evCone" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe27a" stop-opacity=".9"/><stop offset="1" stop-color="#ffe27a" stop-opacity=".15"/></linearGradient>
        <radialGradient id="evHalo"><stop offset="0" stop-color="#fff3b8"/><stop offset="1" stop-color="#ffe27a" stop-opacity="0"/></radialGradient></defs>
      <rect width="310" height="176" fill="url(#evSky)"/><circle data-v="sun" cx="78" r="17" fill="#ffc83d"/>
      <path d="M0 150H310V176H0Z" fill="#6f9a62"/><path d="M30 150V104L62 80L94 104V150Z" fill="#e9d9bf"/><path d="M24 107L62 77L100 107" stroke="#a4492f" stroke-width="6" stroke-linejoin="round"/>
      <rect x="54" y="112" width="18" height="18" fill="#8fa9b8"/><path d="M63 112V130M54 121H72" stroke="#fff" stroke-width="1.500"/>
      <rect data-v="night" width="310" height="176" fill="#0b1636"/>
      <g data-v="stars" fill="#fff">${[[20, 24], [52, 48], [104, 20], [128, 58], [160, 26], [262, 34], [290, 66], [280, 18], [244, 70]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.600"/>`).join('')}</g>
      <g data-v="lit"><path d="M160 66L118 164H222L180 66Z" fill="url(#evCone)"/><circle cx="170" cy="64" r="34" fill="url(#evHalo)"/></g>
      <path d="M228 158V52Q228 44 220 44H176" stroke="#59646b" stroke-width="6"/><path d="M155 62L161 46H179L185 62Z" fill="#59646b"/><ellipse data-v="bulb" cx="170" cy="63" rx="13" ry="5"/>
      ${evPic('ldr', 203, 10, 0.36)}${evTag(268, 46, 'LDR')}`,
    paint(g, v, o) {
      g('sun').setAttribute('cy', 165 - 1.3 * v);
      g('night').setAttribute('opacity', (0.86 * (1 - v / 100)).toFixed(2));
      g('stars').setAttribute('opacity', evClamp((35 - v) / 35).toFixed(2));
      g('lit').setAttribute('opacity', Math.sqrt(o).toFixed(2));
      g('bulb').setAttribute('fill', o > 0.02 ? '#fff3b8' : '#c9d0d4');
      ['halo', 'led'].forEach((n) => g(n).setAttribute('opacity', Math.sqrt(o).toFixed(2)));
      const b = evClamp(1 - 0.7 / (this.res(v) * 4.3e-5));   // beyze giden pay
      evSmallPaint(g, o > 0.02, 1, 1 - b, b);
    },
    sema: evNpn(`<path d="${zigV(110, 46)}"/>${label(126, 81, '100 kΩ', 15, 'start')}`,
      `<g stroke="var(--accent)" stroke-width="2.800"><path d="${zigV(110, 134)}"/><ellipse cx="110" cy="164" rx="20" ry="37"/><path d="M60 142L80 154M80 154L71 154M80 154L76 146M58 158L78 170M78 170L69 170M78 170L74 162" stroke-width="2.200"/></g><g color="var(--accent)">${label(138, 170, 'LDR', 17, 'start')}</g>`,
      `<radialGradient id="evGl"><stop offset="0" stop-color="#ffc928"/><stop offset="1" stop-color="#ffc928" stop-opacity="0"/></radialGradient><circle data-v="halo" cx="230" cy="62" r="30" fill="url(#evGl)" stroke="none" opacity="0"/><path data-v="led" d="M216 52H244L230 72Z" fill="#ffb300" stroke="none" opacity="0"/><path d="${zigH(138, 34)}" stroke="currentColor"/><path d="M198 34H230V52M216 52H244L230 72ZM216 72H244M230 72V97M250 54L261 43M261 43H254M261 43V50M253 66L264 55M264 55H257M264 55V62"/>${label(168, 18, '330 Ω', 15)}${label(270, 68, 'LED', 15, 'start')}${EV_SMALL}`,
      '138',
      'M28 116V34H230V97L204 111V129L230 143V212H28V128',
      'Gece lambası şeması: 100 kilohm direnç ile LDR gerilim bölücü; orta nokta NPN transistörün beyzine, LED ve 330 ohm kolektöre bağlı'),
  },
  {
    k: 'ntc', tab: 'Fan', ask: 'Sıcaklığı artır, fanın ne zaman döndüğünü bul.', lbl: 'Sıcaklık', min: 10, max: 80, v: 25, rn: 'NTC direnci', wn: 'Fan', key: 'fan akımı', spin: 620,
    show: (v) => `${v} °C`,
    res: (v) => 10000 * Math.exp(3950 * (1 / (v + 273.15) - 1 / 298.15)),
    out: (r) => evClamp((100 * (4.3 / r - 0.7 / 1000)) / 0.1),
    word: (o) => (o > 0.02 ? (o > 0.7 ? 'hızlı' : 'yavaş') : 'duruyor'),
    msg: (o) => (o > 0.02 ? 'Isındı → NTC direnci <b>azaldı</b> → küçük akım <b>beyze</b> gidiyor → transistör açık → fan <b>dönüyor</b>.' : 'Serin → NTC direnci <b>çok</b> → beyze akım <b>gitmiyor</b> → transistör kapalı → fan <b>duruyor</b>.'),
    scene: `<rect width="310" height="176" fill="#eaf2f6"/><rect data-v="warm" width="310" height="176" fill="#ff9a4d"/>${evThermo(38)}${evPic('ntc', 62, 44, 0.8)}${evTag(118, 138, 'NTC')}
      <path d="M223 148L216 166H254L247 148Z" fill="#4c575d"/><rect x="200" y="162" width="70" height="8" rx="4" fill="#39434a"/>
      <circle cx="235" cy="80" r="66" fill="#f8fbfc" stroke="#59646b" stroke-width="4"/>
      <g data-v="rot">${[0, 90, 180, 270].map((a) => `<path transform="rotate(${a} 235 80)" d="M235 80C222 62 220 36 236 22C254 28 256 58 235 80Z" fill="#2f80c2" stroke="#1d5688"/>`).join('')}</g>
      <circle cx="235" cy="80" r="10" fill="#39434a"/><circle cx="235" cy="80" r="33" stroke="#59646b" stroke-opacity=".4" stroke-width="1.500"/><circle cx="235" cy="80" r="50" stroke="#59646b" stroke-opacity=".4" stroke-width="1.500"/>`,
    paint(g, v, o) {
      g('warm').setAttribute('opacity', (0.5 * (v - 10) / 70).toFixed(2)); evMer(g, (v - 10) / 70);
      const r = this.res(v), beyz = Math.max(0, 4.3 / r - 0.7 / 1000), ust = beyz ? 4.3 / r : 5 / (r + 1000);   // 1 kΩ'da en çok 0,7 V
      const pay = (i) => evClamp(i / 2.5e-3);
      evSmallPaint(g, o > 0.02, Math.max(0.1, pay(ust)), Math.max(0.1, pay(ust - beyz)), o > 0.02 ? Math.max(0.1, pay(beyz)) : 0);
    },
    sema: evNpn(`<g stroke="var(--accent)" stroke-width="2.800"><path d="${zigV(110, 46)}"/><path d="M84 98H93L128 54"/></g><g color="var(--accent)">${label(88, 78, 'NTC', 17, 'end')}${label(133, 58, '−t°', 15, 'start')}</g>`,
      `<path d="${zigV(110, 134)}"/>${label(126, 169, '1 kΩ', 15, 'start')}`,
      `<path d="M230 34V44M230 76V97M276 34V54M264 72H288L276 54ZM264 54H288M276 72V86H230"/><circle cx="230" cy="60" r="16"/>${evSpin(230, 60)}${evDot(230, 34, 'var(--bad)')}${evDot(230, 86)}${label(230, 65.5, 'M', 16)}${label(201, 65, 'Fan', 15, 'end')}${label(278, 104, 'diyot', 14)}${EV_SMALL}`,
      '276',
      'M28 116V34H230V44M230 76V97L204 111V129L230 143V212H28V128',
      'Fan şeması: NTC ile 1 kilohm direnç gerilim bölücü; orta nokta NPN transistörün beyzine, fan motoru kolektöre bağlı, motora ters paralel diyot'),
  },
  {
    k: 'ptc', tab: 'Motor koruması', ask: 'Motor zorlanınca PTC ısınır. Sıcaklığı artır.', lbl: 'PTC sıcaklığı', min: 20, max: 120, v: 25, rn: 'PTC direnci', wn: 'Motor', spin: 520,
    show: (v) => `${v} °C`,
    res: (v) => 50 * (1 + 0.004 * (v - 25)) + 2e5 / (1 + Math.exp(-(v - 95) / 4)),
    out: (r) => { const o = 150 / (100 + r); return o < 0.2 ? 0 : evClamp(o); },   // 100 Ω motorla seri
    word: (o) => (o > 0.7 ? 'dönüyor' : o > 0 ? 'yavaşladı' : 'durdu'),
    msg: (o) => (o > 0.7 ? 'PTC serin → direnci <b>az</b> → akım rahat geçiyor → motor <b>dönüyor</b>.' : o > 0 ? 'PTC ısınıyor → direnci <b>artıyor</b> → akım azalıyor → motor <b>yavaşlıyor</b>.' : 'PTC ısındı → direnci <b>hızla arttı</b> → akım çok azaldı → motor <b>durdu, korundu</b>.'),
    scene: `<rect width="310" height="176" fill="#eaf2f6"/>${evThermo(38)}<path d="M0 160H112V106M128 106V148H228V130M248 130V168H0" stroke="#b3261e" stroke-width="3"/>
      <circle data-v="warm" cx="120" cy="70" r="42" fill="#ff6a2b"/>${evPic('ptc', 64, 36, 0.8)}${evTag(120, 28, 'PTC')}
      <path d="M196 122H280V134H196Z" fill="#39434a"/><rect x="190" y="42" width="96" height="82" rx="14" fill="url(#rkMetal)" stroke="#59646b" stroke-width="2"/>${[206, 218, 258, 270].map((x) => `<path d="M${x} 50V116" stroke="#59646b" stroke-opacity=".45" stroke-width="2"/>`).join('')}
      <circle cx="238" cy="83" r="33" fill="#39434a"/><g data-v="rot"><circle cx="238" cy="83" r="27" fill="#d8b04c" stroke="#7d6224" stroke-width="1.500"/>${[0, 120, 240].map((a) => `<circle transform="rotate(${a} 238 83)" cx="238" cy="68" r="7.500" fill="#39434a"/>`).join('')}</g><circle cx="238" cy="83" r="5" fill="#39434a"/>`,
    paint: (g, v) => { g('warm').setAttribute('opacity', (0.75 * evClamp((v - 40) / 60)).toFixed(2)); evMer(g, (v - 20) / 100); },
    sema: `<div class="ev-sema">${svg('0 0 310 146', `<path d="M30 86V40H80" stroke="var(--bad)"/><path d="M228 40H285V128H30V96" stroke="#3f86cf"/><path d="M140 40H196"/>
      <g stroke="var(--accent)" stroke-width="2.800"><path d="${zigH(80, 40)}"/><path d="M84 62H92L128 18"/></g><path d="M18 86H42" stroke-width="3"/><path d="M23 96H37" stroke-width="3"/><circle cx="212" cy="40" r="16"/>${evSpin(212, 40)}
      ${evFlow('M30 86V40H196M228 40H285V128H30V96')}<g color="var(--bad)">${label(12, 80, '+', 16)}</g><g color="#3f86cf">${label(12, 112, '−', 16)}</g>${label(48, 97, '12 V', 15, 'start')}<g color="var(--accent)">${label(146, 23, '+t°', 15)}${label(112, 82, 'PTC', 17)}</g>${label(212, 45.5, 'M', 16)}${label(212, 82, 'Motor', 15)}`, ' role="img" aria-label="Motor koruma şeması: 12 V kaynak, PTC ve motor seri bağlı"')}</div>`,
  },
  {
    k: 'vdr', tab: 'Priz koruması', ask: 'Şimşek çakınca prizdeki gerilim bir an yükselir. Şimşek çaktır, VDR’yi izle.', btn: 'Şimşek çaktır', lbl: 'Gelen gerilim', min: 230, max: 1000, v: 230, rn: 'VDR direnci', wn: 'TV’ye giden', key: 'TV akımı', key1: 'VDR akımı',
    show: (v) => `${Math.round(v / 10) * 10} V`,
    res: (v) => Math.min(1e6, vdrU(v) / vdrI(vdrU(v))),
    out: () => 1,
    word: (o, v) => `${Math.round(vdrU(v) / 10) * 10} V`,
    msg: (o, v, done) => (v > 470 ? 'Gerilim yükseldi → VDR direnci <b>çok azaldı</b> → fazla akım <b>VDR’den</b> geçiyor → TV <b>korunuyor</b>.'
      : done ? 'Şimşek geçti. Gelen 1000 V’un 300 V’u kabloda düştü, TV’ye <b>700 V</b> kaldı. VDR TV’yi <b>korudu</b>.'
        : 'Gerilim normal → VDR direnci <b>çok</b> → VDR’den akım <b>geçmiyor</b> → TV çalışıyor.'),
    scene: `<rect width="310" height="176" fill="#eaf2f6"/><rect width="92" height="176" fill="#8db9d8"/><rect data-v="storm" width="92" height="176" fill="#1f2d4d"/><path d="M0 160H92V176H0Z" fill="#628a5c"/>
      <path d="M46 164V84M28 92H64" stroke="#5b4636" stroke-width="5"/><path data-v="hat" d="M62 92C76 112 84 118 118 118" stroke="#39434a" stroke-width="3"/><path d="M182 118C196 118 196 128 212 128H240" stroke="#39434a" stroke-width="3"/>
      <rect data-v="flas" width="92" height="160" fill="#dfe8ff" opacity="0"/><g data-v="bolt" stroke-linejoin="round" stroke-linecap="round" opacity="0">${['#ffb300" stroke-width="7', '#fff7c2" stroke-width="3'].map((c) => `<path pathLength="1" stroke-dasharray="1 1" stroke="${c}"/>`).join('')}</g>
      <path data-v="bulut" d="M22 42A13 13 0 0 1 24 17A18 18 0 0 1 57 12A15 15 0 0 1 70 42Z" fill="#e6ebee"/>
      <rect x="112" y="58" width="76" height="86" rx="10" fill="#fff" stroke="#8b979d" stroke-width="2"/><circle data-v="warm" cx="150" cy="96" r="33" fill="#ff6a2b"/>${evPic('vdr', 101, 73, 0.7)}${evTag(150, 48, 'VDR')}<g data-v="darbe" opacity="0"><circle r="10" fill="#ffc928" opacity=".45"/><circle r="5" fill="#fff3a6" stroke="#ffb300" stroke-width="1.500"/></g>
      <path d="M244 126H262V140H276V146H230V140H244Z" fill="#39434a"/><rect x="204" y="54" width="98" height="74" rx="6" fill="#262d31"/><rect x="210" y="60" width="86" height="62" fill="#79c0ea"/><circle cx="277" cy="76" r="8" fill="#ffd34d"/><path d="M210 122V104L232 84L252 106L266 94L296 118V122Z" fill="#3f9b58"/>`,
    paint(g, v, o, ms) {
      const on = v > 470, pay = evClamp(Math.log10(vdrI(vdrU(v)) / 1e-3) / 5);
      g('storm').setAttribute('opacity', (0.85 * evClamp((v - 230) / 300)).toFixed(2));
      g('bulut').setAttribute('fill', on ? '#9aa6b5' : '#e6ebee');
      // Her çakış 500 ms: kol iner, parlar, söner; ışıklı nokta kablodan VDR'ye gider
      const act = ms !== undefined, t = act ? (calm() ? 0.4 : (ms % 500) / 500) : 0;
      g('bolt').setAttribute('opacity', act ? evClamp((1 - t) * 1.8).toFixed(2) : 0);
      g('flas').setAttribute('opacity', act && !calm() ? (0.55 * evClamp(1 - t * 2.5)).toFixed(2) : 0);
      g('bolt').querySelectorAll('path').forEach((p) => { p.setAttribute('d', BOLTS[act ? Math.floor(ms / 500) % 3 : 0]); p.setAttribute('stroke-dashoffset', (1 - evClamp(t / 0.2)).toFixed(2)); });
      const hat = g('hat'), k = evClamp((t - 0.2) / 0.5), q = hat.getPointAtLength(k * hat.getTotalLength());
      g('darbe').setAttribute('opacity', act && t > 0.2 && k < 1 ? 1 : 0); g('darbe').setAttribute('transform', `translate(${q.x.toFixed(1)} ${q.y.toFixed(1)})`);
      const src = g('src'); src.setAttribute('color', on ? 'var(--bad)' : 'currentColor'); src.firstElementChild.textContent = this.show(v);
      g('warm').setAttribute('opacity', (0.7 * pay).toFixed(2));
      // Ani yükselmede ortak hatlarda yalnız VDR akımı görünür
      const p = g('kVdr');
      p.setAttribute('opacity', on ? 1 : 0); p.setAttribute('stroke-width', (4.5 + 5 * pay).toFixed(1));
      g('akim').setAttribute('d', on ? 'M160 34H250V72M250 116V166H160' : 'M30 84V34H250V72M250 116V166H30V116');
    },
    sema: `<div class="ev-sema">${svg('0 0 310 184', `<path d="M30 84V34H62M102 34H250V72" stroke="var(--bad)"/><path d="M250 116V166H30V116" stroke="#3f86cf"/><path d="M160 34V64M160 124V166"/>
      <circle cx="30" cy="100" r="16"/><path d="M21 100C24 91 28 91 30 100S36 109 39 100"/><rect x="62" y="26" width="40" height="16"/><path d="M62 34H102"/><rect x="224" y="72" width="52" height="44" rx="4"/>
      <g stroke="var(--accent)" stroke-width="2.800"><path d="${zigV(160, 64)}"/><path d="M134 116H143L178 72"/></g>
      <path data-v="kVdr" data-len="0" d="M30 84V34H160V166H30V116" stroke="#8a4fd3" stroke-dasharray="0.1 15" opacity="0"/>${evFlow('M30 84V34H250V72M250 116V166H30V116')}
      ${evDot(160, 34, 'var(--bad)')}${evDot(160, 166, '#3f86cf')}<g color="var(--accent)">${label(132, 98, 'VDR', 17, 'end')}${label(183, 78, 'U', 15, 'start')}</g><g data-v="src">${label(52, 128, '230 V', 15, 'start')}</g>${label(82, 18, 'Sigorta', 15)}${label(250, 99.5, 'TV', 16)}${label(14, 78, 'L', 15)}${label(14, 132, 'N', 15)}`, ' role="img" aria-label="Priz koruması şeması: 230 V şebeke, sigorta, televizyona paralel bağlı VDR"')}</div>`,
    info: `<h3>VDR nasıl çalışır?</h3><ol>
        <li><b>Bekler:</b> 230 V’ta direnci çok fazladır. Akım geçirmez, devrede yokmuş gibi durur.</li>
        <li><b>Devreye girer:</b> Gerilim 470 V’u geçince direnci hızla azalır, 1000 V’ta birkaç ohma iner.</li>
        <li><b>Akımı üstüne alır:</b> Fazla akım TV’ye değil, kolay yol olan VDR’ye gider.</li>
        <li><b>Eski hâline döner:</b> Gerilim normale inince direnci yeniden çoğalır. TV çalışmayı sürdürür.</li></ol>`,
    folds: [['1000 V geldi, TV neden 700 V gördü?', '<p>Prize gelen <b>kablonun da küçük bir direnci vardır</b>. Örnekte 2 Ω aldık.</p><ul><li>VDR devreye girince kablodan yaklaşık 150 A geçer.</li><li>Kabloda düşen gerilim: 150 A × 2 Ω = <b>300 V</b></li><li>Kalan gerilim: 1000 V − 300 V = <b>700 V</b></li></ul><p>Kablo ile VDR gerilimi paylaşır. TV, VDR’ye paralel olduğu için onunla aynı gerilimi görür.</p><p><b>VDR olmasaydı</b> kablodan az akım geçer, kabloda gerilim düşmez, 1000 V’un neredeyse tamamı TV’ye giderdi.</p>'],
      ['700 V TV’yi bozmaz mı?', '<p>Sürekli gelseydi bozardı. Bu yükselme göz açıp kapayana kadar biter; cihazlar bu kadar kısa süreye genellikle dayanır. Animasyonda yavaşlatılmıştır.</p><p>VDR gerilimi 230 V’a indirmez, cihazın dayanabileceği düzeyde <b>sınırlar</b>.</p>'],
      ['VDR neden paralel bağlanır?', '<p>Fazla akıma TV’nin yanından ayrı bir yol açmak için. Seri bağlansaydı normalde direnci çok fazla olduğundan akımı keser, TV hiç çalışmazdı.</p>'],
      ['VDR bozulur mu?', '<p>Gerilim uzun süre yüksek kalırsa VDR aşırı ısınır; <b>sigorta</b> devreyi keser. Çok güçlü bir yıldırım VDR’yi bozabilir. O zaman yenisi takılır.</p>']],
  },
];
function evMer(g, t) {
  const m = g('mer'), h = 14 + 92 * t;
  m.setAttribute('y', (134 - h).toFixed(1)); m.setAttribute('height', h.toFixed(1));
}

const EV_TRAN = ['Transistör ne yapıyor?', '<p>Burada <b>elektronik anahtar</b> gibi çalışır. Beyz ucuna küçük bir akım gelince büyük akımın yolunu açar.</p><p>Ayrıntısını 7. birimde göreceksin.</p>'];
function mountEnvRes(el) {
  const box = $('#envRes', el);
  box.innerHTML = `<div class="chips">${ENV.map((E) => `<button class="chip" data-ev="${E.k}">${E.tab}</button>`).join('')}</div>
    ${ENV.map((E) => `<div data-evp="${E.k}"><p>${E.ask}</p><div class="card ev-card">
        <p class="ev-in">${E.lbl}: <b data-o="in"></b></p>
        <div class="${E.btn ? '' : 'ev-row'}"><svg class="ev-sc" viewBox="0 0 310 176" fill="none" aria-hidden="true">${E.scene}</svg>
          ${E.btn ? `<button class="btn ev-btn">⚡ ${E.btn}</button>` : `<div class="ev-v"><input type="range" min="${E.min}" max="${E.max}" value="${E.v}" aria-label="${E.lbl}" aria-orientation="vertical"></div>`}</div>
        ${E.sema}${E.key ? `<p class="ev-key"><span><i style="background:#8a4fd3"></i>${E.key1 || 'küçük akım'}</span><span><i style="background:#e8871e"></i>${E.key}</span></p>` : ''}
        <div class="kv"><div class="calc"><div class="k">${E.rn}</div><div class="v" data-o="r"></div></div><div class="calc"><div class="k">${E.wn}</div><div class="v" data-o="w"></div></div></div>
        <div class="note ev-msg" data-o="m" aria-live="polite"></div></div>${E.info || ''}${(E.folds || (E.k === 'ptc' ? [] : [EV_TRAN])).map(([t, h]) => `<details class="fold"><summary>Ek bilgi: ${t}</summary>${h}</details>`).join('')}</div>`).join('')}`;
  let cur = ENV[0].k;
  const speed = {}, flow = {}, off = {};
  ENV.forEach((E) => {
    const P = $(`[data-evp=${E.k}]`, box), g = (n) => $(`[data-v=${n}]`, P), o = (n) => $(`[data-o=${n}]`, P);
    const upd = (v, ms, done) => {
      const r = E.res(v), y = E.out(r), m = E.msg(y, v, done);
      o('in').textContent = E.show(v); o('r').textContent = si(r, 'Ω', 2); o('w').textContent = E.word(y, v);
      if (o('m').innerHTML !== m) o('m').innerHTML = m;
      speed[E.k] = y > 0.02 ? (0.25 + 0.75 * y) * (E.spin || 0) : 0;
      flow[E.k] = y > 0.02 ? 12 + 48 * y : 0;
      g('akim').setAttribute('opacity', y > 0.02 ? (0.45 + 0.55 * y).toFixed(2) : 0);
      if (g('rots')) g('rots').setAttribute('opacity', y > 0.02 ? 1 : 0);
      E.paint(g, v, y, ms);
    };
    upd(E.v);
    if (!E.btn) { const inp = $('input', P); inp.addEventListener('input', () => upd(+inp.value)); return; }
    const b = $('.ev-btn', P);
    b.addEventListener('click', () => {
      if (b.getAttribute('aria-disabled') === 'true') return;
      b.setAttribute('aria-disabled', 'true');
      const t0 = performance.now();
      const step = () => {
        if (!box.isConnected) return;
        const ms = performance.now() - t0;
        if (ms >= BOLT_MS) { upd(E.v, undefined, true); b.setAttribute('aria-disabled', 'false'); return; }
        upd(E.v + (E.max - E.v) * evClamp(Math.min(ms / 150, (BOLT_MS - ms) / 250)), ms);   // hızlı çıkar, tepede kalır, iner
        requestAnimationFrame(step);
      };
      step();
    });
  });
  const show = (k) => {
    cur = k;
    $$('[data-ev]', box).forEach((c) => c.classList.toggle('on', c.dataset.ev === k));
    $$('[data-evp]', box).forEach((d) => { d.hidden = d.dataset.evp !== k; });
  };
  $$('[data-ev]', box).forEach((c) => c.addEventListener('click', () => show(c.dataset.ev)));
  show(cur);
  // Dönen parçalar: yalnız görünen sahne, sayfadan çıkınca durur
  const at = { ntc: 0, ptc: 0 }, now = { ntc: 0, ptc: 0 };
  let last = performance.now();
  const tick = (t) => {
    if (!box.isConnected) return;
    const dt = Math.min(0.05, (t - last) / 1000); last = t;
    const rot = cur in at && box.offsetParent ? $(`[data-evp=${cur}] [data-v=rot]`, box) : null;
    if (rot) {
      now[cur] += (speed[cur] - now[cur]) * Math.min(1, dt * 3);
      if (now[cur] > 1) {
        at[cur] = (at[cur] + now[cur] * dt) % 360;
        rot.setAttribute('transform', `rotate(${at[cur].toFixed(1)} ${cur === 'ntc' ? '235 80' : '238 83'})`);
        const r2 = $(`[data-evp=${cur}] [data-v=rots]`, box);
        r2.setAttribute('transform', `rotate(${at[cur].toFixed(1)} ${r2.dataset.c})`);
      }
    }
    if (cur !== 'ptc' && box.offsetParent && !calm()) {
      off.k = ((off.k || 0) - (cur === 'vdr' ? 75 : 24) * dt) % 15.1;
      $$(`[data-evp=${cur}] [data-len]`, box).forEach((p) => p.setAttribute('stroke-dashoffset', (off.k + +p.dataset.len).toFixed(2)));
    }
    if (flow[cur] && box.offsetParent && !calm()) {
      off[cur] = ((off[cur] || 0) - flow[cur] * dt) % 15.1;
      $(`[data-evp=${cur}] [data-v=akim]`, box).setAttribute('stroke-dashoffset', off[cur].toFixed(2));
    }
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

/* ===================== 6.3 Renk kodu alıştırması ===================== */
const E12D = [10, 12, 15, 18, 22, 27, 33, 39, 47, 56, 68, 82];
const byD = (d) => COLORS.find((c) => c.d === d);
const multColor = (p) => COLORS.find((c) => c.m === Math.pow(10, p));

const byK = (k) => COLORS.find((c) => c.k === k);
const fullNum = (m) => (m < 1 ? num(m) : m < 1e4 ? String(m) : String(m).replace(/\B(?=(\d{3})+$)/g, '\u00a0'));
const multTxt = (m) => `×${fullNum(m)}`;
const bandRole = (i, n) => (i === n - 1 ? 't' : i === n - 2 ? 'm' : 'd');
const bandTxt = (c, r) => (r === 'd' ? c.d : r === 'm' ? multTxt(c.m) : `±%${num(c.t)}`);
// Banda konabilecek renkler: ilk rakam 0 olmaz, toleransı olmayan renk son banda gelmez
const bandOk = (c, i, n) => ({ d: c.d != null && !(i === 0 && c.d === 0), m: c.m != null, t: c.t != null })[bandRole(i, n)];
const bandsVal = (b) => b.slice(0, -2).reduce((a, c) => a * 10 + c.d, 0) * b.at(-2).m;
const RB_X = { 1: [-1.4], 3: [-15.5, -7.6, -1.8], 4: [-15.5, -7.6, -1.8, 11.9], 5: [-15.5, -8.4, -3.9, .6, 11.9], 6: [-15.5, -8.4, -3.9, .6, 5.2, 11.9] };
let rbNo = 0;
// Büyük direnç: bands = renkler (boş bant null), o = { sel, tap, txt(i), cls(i) }
function bigRes(bands, o = {}) {
  const id = `rbc${++rbNo}`, n = bands.length, K = 6.6, KY = 4.9;
  const X = (i) => 155 + (RB_X[n][i] + 1.4) * K;
  return `<svg class="rb" viewBox="0 0 310 ${o.txt ? 128 : 94}" fill="none" ${o.tap ? 'role="group" aria-label="Direnç: bantlara dokun"' : `role="img" aria-label="${bands.map((b) => b.n).join(', ')} bantlı direnç"`}>
    <defs><clipPath id="${id}"><path d="${RK_BODY}"/></clipPath></defs>
    <path d="M4 46H306" stroke="#8f979d" stroke-width="7"/><path d="M4 45H306" stroke="#e3e7ea" stroke-width="2.200"/>
    <g transform="translate(155 46) scale(${K} ${KY})"><path d="${RK_BODY}" fill="${n >= 5 ? '#6db3d6' : '#e6cb9f'}"/>
      <g clip-path="url(#${id})">${bands.map((c, i) => `<rect x="${RB_X[n][i]}" y="-9" width="2.800" height="18" fill="${c ? c.hex : '#fff'}" ${c ? '' : 'fill-opacity=".65"'}/>`).join('')}</g>
      <path d="${RK_BODY}" fill="url(#resShade)" stroke="rgba(40,40,40,.5)" stroke-width=".3"/></g>
    ${bands.map((c, i) => (c ? '' : `<text x="${X(i)}" y="52" font-size="17" font-weight="800" fill="#5b5b5b" text-anchor="middle">?</text>`)).join('')}
    ${o.txt ? bands.map((c, i) => `<path d="M${X(i)} 88V96" stroke="var(--muted)" stroke-width="1.500"/><text class="${o.cls?.(i) || ''}" x="${X(i)}" y="114" font-size="15" font-weight="800" fill="currentColor" text-anchor="middle">${o.txt(i)}</text>`).join('') : ''}
    ${(o.sel == null ? [] : [o.sel].flat()).map((i) => `<rect x="${X(i) - 14.5}" y="2" width="29" height="88" rx="8" stroke="var(--accent)" stroke-width="3"/>`).join('')}
    ${o.tap ? bands.map((c, i) => `<rect data-band="${i}" x="${X(i) - 14.5}" y="0" width="29" height="128" fill="transparent" style="cursor:pointer"/>`).join('') : ''}</svg>`;
}
const rbNames = { 4: ['1. rakam', '2. rakam', 'Çarpan', 'Tolerans'], 5: ['1. rakam', '2. rakam', '3. rakam', 'Çarpan', 'Tolerans'] };
const rbPalette = (i, n, cur) => `<div class="palette">${COLORS.filter((c) => bandOk(c, i, n)).map((c) => `<button class="swatch ${cur === c ? 'on' : ''}" data-c="${c.k}"><i style="background:${c.hex}"></i>${c.n}</button>`).join('')}</div>`;

// Nasıl okunur? Adıma dokununca o adımın bantları çerçevelenir, altlarında değerleri belirir
const RB_EX = { 4: ['sari', 'mor', 'kirmizi', 'altin'], 5: ['sari', 'mor', 'siyah', 'kahve', 'kahve'] };
function mountColorHow(el) {
  const box = $('#rkHow', el);
  let n = 4, at = 0;
  const lower = (c) => c.n.toLocaleLowerCase('tr');
  const draw = () => {
    const b = RB_EX[n].map(byK), dg = b.slice(0, -2), m = b.at(-2), t = b.at(-1), no = dg.map((c) => c.d).join('');
    const val = si(bandsVal(b), 'Ω'), all = b.map((_, i) => i), sel = [[n - 1], all.slice(0, n - 2), [n - 2], [n - 1], []][at];
    const seen = (i) => (i < n - 2 ? at > 0 : i === n - 2 ? at > 1 : at > 2);
    const steps = [
      ['Yönü bul', n === 4 ? '<b>Altın</b> ya da <b>gümüş</b> bandı sağa al, soldan oku.' : 'Öbürlerinden <b>ayrı duran</b> bandı sağa al, soldan oku.'],
      ['Rakamları yaz', `İlk ${n === 4 ? 'iki' : '<b>üç</b>'} bant rakamdır: ${dg.map((c) => `${lower(c)} ${c.d}`).join(', ')} → <b>${no}</b>`],
      ['Çarp', `Sıradaki bant çarpandır: ${lower(m)} ${multTxt(m.m)}<br>${no} × ${m.m} = <b>${bandsVal(b)} Ω</b>`],
      ['Toleransa bak', `Son bant toleranstır: ${lower(t)} → <b>±%${num(t.t)}</b>`],
      ['Sonucu yaz', `1000 Ω = 1 kΩ olduğundan ${bandsVal(b)} Ω = ${val.replace(' ', '\u00a0')}<br><b class="rb-son">${val.replace(' ', '\u00a0')} ±%${num(t.t)}</b>`]];
    box.innerHTML = `<div class="chips">${[4, 5].map((k) => `<button class="chip ${n === k ? 'on' : ''}" data-n="${k}">${k} bantlı</button>`).join('')}</div>
      <p>Adımlara sırayla dokun, direnci izle.</p>
      <div class="rt-top">${bigRes(b, { sel, txt: (i) => (seen(i) ? bandTxt(b[i], bandRole(i, n)) : '') })}</div>
      <div class="rb-steps">${steps.map(([h, d], i) => `<button data-s="${i}" class="${i === at ? 'on' : ''}" aria-pressed="${i === at}"><i>${i + 1}</i><span><b>${h}</b>${d}</span></button>`).join('')}</div>`;
    $$('[data-n]', box).forEach((x) => x.addEventListener('click', () => { n = +x.dataset.n; at = 0; draw(); }));
    $$('[data-s]', box).forEach((x) => x.addEventListener('click', () => { at = +x.dataset.s; draw(); $(`[data-s="${at}"]`, box).focus({ preventScroll: true }); }));
  };
  draw();
}

// Renkler: her bant tabloda kendi sütununa iner; hücreye dokununca bant o renge boyanır
const darkText = { sari: 1, beyaz: 1, altin: 1, gumus: 1, turuncu: 1 };
const RT_NAME = 76;          // 310 birimlik genişlikte renk adı sütunu; öbür sütunlar RT_COL (çarpan en geniş)
const RT_COL = { 4: [44, 44, 94, 52], 5: [32, 32, 32, 92, 46] };
// 1 Ω'dan küçük değer miliohm değil, ondalıklı ohm yazılır: 0,56 Ω
const ohmTxt = (v) => (v < 1 ? `${String(+v.toPrecision(4)).replace('.', ',')} Ω` : si(v, 'Ω', 4));
function mountColorBuild(el) {
  const box = $('#rkBuild', el);
  const st = { n: 4, b: { 4: ['sari', 'mor', 'kirmizi', 'altin'].map(byK), 5: ['sari', 'mor', 'siyah', 'kahve', 'kahve'].map(byK) } };
  const head = () => {
    const b = st.b[st.n], n = st.n, v = bandsVal(b), t = b.at(-1).t / 100, W = RT_COL[n];
    $('.rt-val', box).innerHTML = `<span class="rt-calc">${b.slice(0, -2).map((c) => c.d).join('')} ${multTxt(b.at(-2).m).replace('×', '× ')} =</span><b>${ohmTxt(v)}</b> <span>±%${num(b.at(-1).t)}</span>`;
    $('.rt-res', box).innerHTML = bigRes(b) + `<svg class="rt-ln" viewBox="0 0 310 26" fill="none" aria-hidden="true">${b.map((c, i) => {
      const x = 155 + (RB_X[n][i] + 1.4) * 6.6, y = RT_NAME + W.slice(0, i).reduce((a, c) => a + c, 0) + W[i] / 2;
      return ['var(--muted)', c.hex].map((col, k) => `<path d="M${x} 0C${x} 15 ${y} 9 ${y} 26" stroke="${col}" stroke-width="${k ? 4 : 6}"/>`).join('');
    }).join('')}</svg>`;
    $('.rt-rng', box).innerHTML = `Gerçek değer <b>${ohmTxt(v * (1 - t))}</b> ile <b>${ohmTxt(v * (1 + t))}</b> arasında olabilir.`;
    $$('[data-c]', box).forEach((x) => {
      const on = b[+x.dataset.i].k === x.dataset.c;
      x.classList.toggle('on', on); x.setAttribute('aria-pressed', on);
    });
  };
  const draw = () => {
    const n = st.n;
    box.innerHTML = `<div class="chips">${[4, 5].map((k) => `<button class="chip ${n === k ? 'on' : ''}" data-n="${k}">${k} bantlı</button>`).join('')}</div>
      <div class="rt-top"><div class="rt-val" aria-live="polite"></div><div class="rt-res"></div></div>
      <div class="rt" style="grid-template-columns:24.516% ${RT_COL[n].map((w) => `minmax(0,${w}fr)`).join(' ')}"><span></span><b class="rt-h" style="grid-column:span ${n - 2}">Rakamlar</b><b class="rt-h">Çarpan ×</b><b class="rt-h">Tol. ±</b>
        ${COLORS.map((c) => `<span class="rt-n">${c.n}</span>${rbNames[n].map((t, i) => (bandOk(c, i, n)
          ? `<button data-c="${c.k}" data-i="${i}" class="${darkText[c.k] ? 'dk' : ''} ${String(bandTxt(c, bandRole(i, n))).length > 5 ? 'sm' : ''}" style="background:${c.hex}" aria-label="${t}: ${c.n}, ${bandTxt(c, bandRole(i, n))}">${bandTxt(c, bandRole(i, n)).toString().replace(/[±×]/, '').replaceAll('\u00a0', '\u202f')}</button>` : '<i></i>')).join('')}`).join('')}</div>
      <p class="small muted center rt-rng"></p>`;
    $$('[data-n]', box).forEach((x) => x.addEventListener('click', () => { st.n = +x.dataset.n; draw(); }));
    $$('[data-c]', box).forEach((x) => x.addEventListener('click', () => { st.b[st.n][+x.dataset.i] = byK(x.dataset.c); head(); }));
    head();
  };
  draw();
}

// Boya: verilen değerin renklerini öğrenci seçer
function mountColorPaint(el) {
  const box = $('#rkPaint', el);
  let want, b, sel, checked, shown, last = 0, N = 5, no = 0;
  const start = () => {
    N = N === 4 ? 5 : 4;      // sırayla 4 ve 5 bantlı
    const easy = no++ < 4;    // ilk dört soruda ondalıklı değer çıkmaz
    let d, k;
    do { d = E12D[Math.floor(Math.random() * E12D.length)]; k = !easy && Math.random() < 1 / 3 ? (N === 5 || Math.random() < 0.4 ? -2 : -1) : Math.floor(Math.random() * (N === 4 ? 5 : 4)); } while (d * 10 + k === last);
    last = d * 10 + k;
    want = [byD(Math.floor(d / 10)), byD(d % 10), ...(N === 5 ? [byD(0)] : []), multColor(k), byK(N === 5 ? 'kahve' : 'altin')];
    b = want.map(() => null); sel = 0; checked = false; shown = false; draw();
  };
  const draw = () => {
    const full = b.every(Boolean), okAt = (i) => b[i] === want[i], done = full && b.every((_, i) => okAt(i));
    const end = checked && done;
    const bad = b.findIndex((_, i) => !okAt(i));
    box.innerHTML = `<p class="rb-want">Bu direnci boya: <b>${ohmTxt(bandsVal(want))}</b> ±%${num(want.at(-1).t)} <small>(${N} bantlı)</small></p>
      ${bigRes(b, { sel: end ? null : sel, tap: !end, txt: (i) => (end ? bandTxt(b[i], bandRole(i, N)) : checked ? (okAt(i) ? '✓' : '✗') : ''), cls: (i) => (checked ? (okAt(i) ? 'rb-ok' : 'rb-no') : '') })}
      ${end ? `<div class="note hs-fb"><b>${shown ? 'Doğrusu böyle' : 'Doğru!'}</b><span>${want.map((c) => c.n).join(' – ')}<br>${want.map((c, i) => bandTxt(c, bandRole(i, N))).join(', ')}</span></div><button class="btn block" data-a="new">Yeni direnç</button>`
        : `${checked ? `<div class="warn hs-fb"><b>${rbNames[N][bad]} yanlış</b><span>${['İlk rakam', 'İkinci rakam', ...(N === 5 ? ['Üçüncü rakam'] : []), want.at(-2).m < 1 ? 'Rakamlardan oluşan sayıyı küçültmek' : 'Rakamlardan sonra gelen sıfır sayısı', `±%${num(want.at(-1).t)} tolerans`][bad]} için hangi renk gerekir? Bandı değiştir.</span></div>` : ''}
        <p class="rb-pick"><b>${rbNames[N][sel]}</b> bandının rengini seç:</p>${rbPalette(sel, N, b[sel])}
        <div class="btn-row" style="margin-top:14px"><button class="btn ghost" data-a="show">Cevabı göster</button><button class="btn" data-a="check" ${full ? '' : 'disabled'}>Kontrol et</button></div>`}`;
    $$('[data-band]', box).forEach((x) => x.addEventListener('click', () => { sel = +x.dataset.band; draw(); }));
    $$('[data-c]', box).forEach((x) => x.addEventListener('click', () => {
      b[sel] = byK(x.dataset.c); checked = false;
      const e = b.findIndex((c) => !c);
      if (e >= 0) sel = e;      // sıradaki boş banda geç
      draw();
    }));
    const on = (a, fn) => $(`[data-a=${a}]`, box)?.addEventListener('click', fn);
    on('check', () => { checked = true; const w = b.findIndex((_, i) => !okAt(i)); if (w >= 0) sel = w; draw(); });
    on('show', () => { b = [...want]; checked = true; shown = true; draw(); });
    on('new', start);
  };
  start();
}

let rbNamesOn = false;   // Oku: renk adları görünsün mü, sorular boyunca hatırlanır
function newColorQ(easy) {
  const d = E12D[Math.floor(Math.random() * E12D.length)], five = Math.random() < 0.3;
  const small = !easy && Math.random() < 1 / 3;      // 10 Ω'dan küçük, ondalıklı değer
  const p = small ? (five || Math.random() < 0.6 ? -1 : -2) : Math.floor(Math.random() * (five ? 4 : 5)) + (five ? 1 : 0);
  const v = d * Math.pow(10, p);
  const dg = [Math.floor(d / 10), d % 10, ...(five ? [0] : [])], mul = multColor(five ? p - 1 : p);
  const bands = [...dg.map(byD), mul, byK(five ? 'kahve' : 'altin')];
  const wrongs = new Set([v * 10, v / 10, (d % 10 ? (d % 10) * 10 + Math.floor(d / 10) : d + 1) * Math.pow(10, p), v * 100]);
  wrongs.delete(v);
  const pool = [...wrongs].filter((w) => w >= (small ? 0.05 : 1));
  if (pool.length < 3) pool.push(v * 1000);      // 22, 33 gibi değerlerde ters yazım aynı sayıdır
  const opts = shuffle([v, ...shuffle(pool).slice(0, 3)]);
  return {
    html: `<div class="q-text">Bu direncin değeri nedir?</div>${bigRes(bands)}
      <div class="rb-names"><p class="small muted center" ${rbNamesOn ? '' : 'hidden'}>${bands.map((b) => b.n).join(' · ')}</p><button class="chip" data-names>${rbNamesOn ? 'Renk adlarını gizle' : 'Renk adlarını göster'}</button></div>`,
    opts: opts.map(ohmTxt),
    right: ohmTxt(v),
    exp: `${bands.slice(0, -2).map((c) => `${c.n} ${c.d}`).join(', ')}, çarpan ${mul.n.toLocaleLowerCase('tr')} ${multTxt(mul.m)}.<br>${dg.join('')} × ${fullNum(mul.m)} = <b class="rb-in">${ohmTxt(v)}</b>, ±%${num(bands.at(-1).t)}`,
  };
}

function mountMcq(box, make) {
  let score = 0, total = 0;
  function next() {
    const q = make();
    box.innerHTML = `${q.html}
      <div class="opts">${q.opts.map((o, k) => `<button class="opt" data-k="${k}"><span class="l">${'ABCD'[k]}</span><span>${o}</span></button>`).join('')}</div>
      <div data-x aria-live="polite"></div><p class="small muted center" style="margin:10px 0 0" data-score>${total ? `${total} sorudan ${score} doğru` : ''}</p>`;
    $('[data-names]', box)?.addEventListener('click', (e) => {
      rbNamesOn = !rbNamesOn;
      $('.rb-names p', box).hidden = !rbNamesOn;
      e.currentTarget.textContent = rbNamesOn ? 'Renk adlarını gizle' : 'Renk adlarını göster';
    });
    $$('.opt', box).forEach((b) => b.addEventListener('click', () => {
      const ok = q.opts[+b.dataset.k] === q.right;
      total++; if (ok) score++;
      $('[data-score]', box).textContent = `${total} sorudan ${score} doğru`;
      $$('.opt', box).forEach((x, j) => { x.disabled = true; if (q.opts[j] === q.right) x.classList.add('right'); else if (x === b) x.classList.add('wrong'); });
      $('[data-x]', box).innerHTML = `<div class="${ok ? 'note' : 'warn'} hs-fb"><b>${ok ? 'Doğru!' : `Doğrusu: ${q.right}`}</b><span>${q.exp}</span></div><button class="btn block" data-next>Yeni soru</button>`;
      $('[data-next]', box).addEventListener('click', next);
      $('[data-x]', box).scrollIntoView({ block: 'nearest' });
    }));
  }
  next();
}

// Ezber cümlesinin heceleri: So-Ka-K-Ta Sa-Ya-Ma-M Gi-Bi
const RB_HECE = ['So', 'Ka', 'K', 'Ta', 'Sa', 'Ya', 'Ma', 'M', 'Gi', 'Bi'];
// 6. bant: sıcaklık katsayısı (ppm/°C), büyükten küçüğe
const RB_PPM = [['siyah', 250], ['kahve', 100], ['kirmizi', 50], ['sari', 25], ['yesil', 20], ['turuncu', 15], ['mavi', 10], ['mor', 5], ['gri', 1]];
function mountColorTopic(el) {
  $('#rkPpm', el).innerHTML = RB_PPM.map(([k, v]) => { const c = byK(k); return `<div><i class="${darkText[k] ? 'dk' : ''}" style="background:${c.hex}">${v}</i><small>${c.n.replace('Kahverengi', 'Kahve')}</small></div>`; }).join('');
  $('#rkHece', el).innerHTML = RB_HECE.map((h, d) => { const c = byD(d); return `<div><i class="${darkText[c.k] ? 'dk' : ''}" style="background:${c.hex}">${h}</i><b>${d}</b><small>${c.n.replace('Kahverengi', 'Kahve')}</small></div>`; }).join('');
  $$('[data-rb]', el).forEach((x) => { x.innerHTML = bigRes(x.dataset.rb.split(',').map(byK)); });
  mountColorHow(el);
  mountColorBuild(el);
  let no = 0;
  mountMcq($('#rkRead', el), () => newColorQ(no++ < 4));      // ilk dört soru kolay
  mountColorPaint(el);
  mountTabs(el);
}

/* ===================== Konular ===================== */
/* ===================== Breadboard üzerinde multimetreyle ölçme (Multimetre Kullanımı konusunda) ===================== */
// Devre: 5 V → R1 (1 kΩ) → sarı kablo → R2 (1,5 kΩ) → eksi. Sarı kablo akım ölçerken çıkarılır.
const OL_R = { R1: 1000, R2: 1500 };
// Doğrusal devre çözümü: el = [düğüm, düğüm, iletkenlik], fixed = gerilimi bilinen düğümler
function olSolve(el, fixed) {
  const un = [...new Set(el.flatMap((e) => [e[0], e[1]]))].filter((n) => !(n in fixed));
  const n = un.length;
  const A = un.map(() => new Array(n + 1).fill(0));
  un.forEach((_, i) => { A[i][i] = 1e-12; });
  el.forEach(([a, b, g]) => [[a, b], [b, a]].forEach(([x, y]) => {
    const i = un.indexOf(x);
    if (i < 0) return;
    A[i][i] += g;
    if (y in fixed) A[i][n] += g * fixed[y]; else A[i][un.indexOf(y)] -= g;
  }));
  for (let c = 0; c < n; c++) {
    let m = c;
    for (let k = c + 1; k < n; k++) if (Math.abs(A[k][c]) > Math.abs(A[m][c])) m = k;
    [A[c], A[m]] = [A[m], A[c]];
    for (let k = 0; k < n; k++) {
      if (k === c) continue;
      const f = A[k][c] / A[c][c];
      for (let j = c; j <= n; j++) A[k][j] -= f * A[c][j];
    }
  }
  const V = { ...fixed };
  un.forEach((x, i) => { V[x] = A[i][n] / A[i][i]; });
  return V;
}

// mode: 'V' | 'R' | 'A'. Sonuç: volt, ohm ya da amper
export function olRead({ mode, power, wire, red, black }) {
  const a = red && bcGroup(red), b = black && bcGroup(black);
  if (!a || !b) return { v: mode === 'R' ? Infinity : 0 };
  if (mode === 'R' && power) return { err: true };
  if (a === b) return { v: 0 };
  const W = 1e4;
  const el = [['ust+', 'U2', W], ['U2', 'U6', 1 / OL_R.R1], ['U8', 'U12', 1 / OL_R.R2], ['U12', 'ust-', W]];
  if (wire) el.push(['U6', 'U8', W]);
  if (mode === 'R') {
    const V = olSolve(el, { [a]: 1, [b]: 0 });
    const i = el.reduce((t, [x, y, g]) => t + (x === a ? g * (1 - V[y]) : y === a ? g * (1 - V[x]) : 0), 0);
    return { v: i > 5e-8 ? 1 / i : Infinity };
  }
  if (!power) return { v: 0 };
  const g = mode === 'A' ? 20 : 1e-7;
  const V = olSolve([...el, [a, b, g]], { 'ust+': 5, 'ust-': 0 });
  const d = V[a] - V[b];
  return { v: mode === 'A' ? d * g : d };
}

const OL_TASKS = [
  { mode: 'V', t: 'Kaynağın gerilimini ölç.', val: 5, at: ['ust+', 'ust-'], sol: ['ust+:4', 'ust-:8'], where: 'artı (+) ve eksi (−) hatlarına',
    why: 'Kırmızı prob artı hattında, siyah prob eksi hattında. Ekranda kaynağın gerilimi var.' },
  { mode: 'V', t: "R1’in uçlarındaki gerilimi ölç.", val: 2, at: ['ust+', 'U6'], sol: ['b2', 'b6'], where: "R1’in iki ucuna (2. ve 6. sütun)",
    why: "Multimetre R1’e paralel bağlandı. Devreyi bozmadan ölçtün." },
  { mode: 'V', t: "R2’nin uçlarındaki gerilimi ölç.", val: 3, at: ['U6', 'ust-'], sol: ['b8', 'b12'], where: "R2’nin iki ucuna (8. ve 12. sütun)",
    why: "R1’de 2 V, R2’de 3 V var. İkisinin toplamı kaynağın 5 V’una eşit." },
  { mode: 'R', t: "R1’in direncini ölç.", val: 1000, at: ['ust+', 'U6'], sol: ['b2', 'b6'], where: "R1’in iki ucuna (2. ve 6. sütun)",
    why: 'Enerji kesikken ölçtün. Ω kademesinde multimetre kendi pilini kullanır; devrede gerilim varsa sonuç yanlış çıkar, cihaz bozulabilir.' },
  { mode: 'A', t: 'Devreden geçen akımı ölç.', val: 0.002, sol: ['b6', 'b8'], where: "sarı kablonun çıktığı iki sütuna (6. ve 8.)",
    why: 'Sarı kabloyu çıkardın, multimetreyi araya seri bağladın. Bütün akım artık multimetrenin içinden geçiyor.' },
];
const OL_UNIT = { V: 'V', R: 'Ω', A: 'mA' };
const OL_NAME = { V: 'V (gerilim)', R: 'Ω (direnç)', A: 'mA (akım)' };

function mountBoardMeter(el) {
  const box = $('#olc', el);
  const P = (id) => { const h = bcHole(id); return { x: h.x, y: h.y }; };
  const PARK = { red: { x: 38, y: 196 }, black: { x: 272, y: 196 } };
  const LEAN = { red: -16, black: 16 };
  const holes = BC_HOLES.filter((h) => h.y < 160);
  let at = 0, done = false, st, drag = null, blown = false;
  const reset = () => { st = { mode: 'V', power: true, wire: true, red: null, black: null }; blown = false; done = false; };
  reset();

  const tip = (k) => (drag && drag.k === k ? drag.p : st[k] ? P(st[k]) : PARK[k]);
  const end = (k) => { const t = tip(k); return { x: t.x + LEAN[k], y: t.y + 60 }; };

  function reading() { return blown && st.mode === 'A' ? { v: 0 } : olRead(st); }
  function lcd(res) {
    if (blown && st.mode === 'A') return '0.00 mA';
    if (res.err) return 'Err';
    const fix = (x) => { const t = x.toFixed(2); return t === '-0.00' ? '0.00' : t; };
    if (st.mode === 'V') return fix(res.v) + ' V';
    if (st.mode === 'A') return fix(res.v * 1000) + ' mA';
    return res.v === Infinity ? 'OL' : res.v < 1 ? '0 Ω' : fix(res.v / 1000) + ' kΩ';
  }

  function probe(k) {
    const t = tip(k), e = end(k), c = k === 'red' ? '#d32f2f' : '#2b2f31';
    const sx = k === 'black' ? 186 : 155, wx = k === 'red' ? 74 : 236;
    const u = { x: LEAN[k] / 60, y: 1 };
    const q = (d) => `${t.x + u.x * d} ${t.y + d}`;
    const lead = `M${e.x} ${e.y}C${e.x} ${e.y + 40} ${wx} 205 ${wx} 252C${wx} 330 ${sx} 345 ${sx} 304`;
    return `<path d="${lead}" stroke="${k === 'red' ? '#7f1d1d' : '#98a3a8'}" stroke-width="5.4"/><path d="${lead}" stroke="${c}" stroke-width="3.8"/>
      <circle cx="${sx}" cy="302" r="5.5" fill="${c}" stroke="#111" stroke-width="1"/>
      <g>
        <path d="M${q(0)}L${q(16)}" stroke="#7d868c" stroke-width="2.6"/><path d="M${q(0)}L${q(16)}" stroke="#e8ecee" stroke-width="1"/>
        <path d="M${q(18)}L${q(58)}" stroke="${k === 'red' ? '#7f1d1d' : '#98a3a8'}" stroke-width="13"/>
        <path d="M${q(18)}L${q(58)}" stroke="${c}" stroke-width="11"/>
        <path d="M${q(23)}L${q(25)}" stroke="#111" stroke-opacity=".5" stroke-width="15" stroke-linecap="butt"/>
        <path d="M${q(30)}L${q(54)}" stroke="#fff" stroke-opacity=".3" stroke-width="2.4"/>
      </g>`;
  }

  function scene() {
    const tag = (x, t) => `<rect x="${x - 25}" y="126" width="50" height="14" rx="5" fill="#fff" stroke="#b9b3a5" stroke-width="1"/><text x="${x}" y="137" font-size="9.500" font-weight="700" fill="#17211d" stroke="none" text-anchor="middle">${t}</text>`;
    const groups = ['red', 'black'].filter((k) => st[k]).map((k) => {
      const g = bcGroup(st[k]), c = k === 'red' ? '#d32f2f' : '#37474f';
      return g.startsWith('ust') ? `<rect x="16" y="${P(st[k]).y - 8}" width="286" height="16" rx="7" fill="${c}" fill-opacity=".14" stroke="${c}" stroke-width="1"/>`
        : `<rect x="${P(st[k]).x - 8}" y="71" width="16" height="90" rx="7" fill="${c}" fill-opacity=".16" stroke="${c}" stroke-width="1"/>`;
    }).join('');
    const ang = { V: -60, R: 0, A: 60 }[st.mode];
    return `
      <rect x="4" y="4" width="302" height="168" rx="10" fill="#f4f1ea" stroke="#d8d2c4" stroke-width="1"/>
      <path d="M14 12H300" stroke="#d32f2f" stroke-width="1.5"/><path d="M14 52H300" stroke="#1565c0" stroke-width="1.5"/>
      <g color="#17211d">${label(9, 26, '+', 12)}${label(9, 46, '−', 12)}${['a', 'b', 'c', 'd', 'e'].map((x) => label(9, BC_ROW[x] + 4, x, 9)).join('')}
        ${[2, 4, 6, 8, 10, 12, 14].map((c) => label(BC_X(c), 169.5, c, 9)).join('')}</g>
      ${groups}
      ${holes.map((h) => `<rect x="${h.x - 3}" y="${h.y - 3}" width="6" height="6" rx="1" fill="#4b4b4b" stroke="none" opacity=".55"/>`).join('')}
      ${drawRes(P('c2'), P('c6'), ['#6d3b1d', '#1b1b1b', '#c62828'])}${drawRes(P('c8'), P('c12'), ['#6d3b1d', '#2e7d32', '#c62828'])}
      ${tag(84, 'R1 1 kΩ')}${tag(204, 'R2 1,5 kΩ')}
      ${drawWire(P('ust+:1'), P('a2'), '#d32f2f')}${drawWire(P('ust-:13'), P('a12'), '#263238')}
      ${st.wire ? drawWire(P('e6'), P('e8'), '#f9a825') : `<path d="M${BC_X(6)} 152H${BC_X(8)}" stroke="#9a6a00" stroke-width="1.6" stroke-dasharray="3 4"/>`}
      <rect x="114" y="5" width="80" height="13" rx="4" fill="#fff" stroke="none"/><text x="154" y="15" font-size="10" font-weight="700" fill="${st.power ? '#b3261e' : '#5b6a62'}" stroke="none" text-anchor="middle">${st.power ? '5 V açık' : 'enerji kesik'}</text>
      ${drag?.snap ? `<circle cx="${drag.snap.x}" cy="${drag.snap.y}" r="8" stroke="#13865a" stroke-width="2.4"/>` : ''}
      <rect x="95" y="182" width="120" height="134" rx="14" fill="#f2b01e" stroke="#a87708" stroke-width="1.5"/>
      <rect x="101" y="188" width="108" height="122" rx="10" fill="#2f3538" stroke="none"/>
      <rect x="108" y="194" width="94" height="30" rx="5" fill="#cfdcc4" stroke="#161a1c" stroke-width="1.5"/>
      <text x="196" y="215.500" font-size="17" font-weight="700" font-family="var(--mono)" fill="#17211d" stroke="none" text-anchor="end" id="olLcd">${lcd(reading())}</text>
      <circle cx="155" cy="262" r="17" fill="#14181a" stroke="#70797e" stroke-width="1.5"/>
      <path d="M155 262L155 248" stroke="#fff" stroke-width="3" transform="rotate(${ang} 155 262)"/>
      ${[['V', 126, 256], ['R', 155, 240], ['A', 187, 256]].map(([m, x, y]) => `<text x="${x}" y="${y}" font-size="12" font-weight="700" fill="${m === st.mode ? '#ffca3a' : '#c4ccd0'}" stroke="none" text-anchor="middle">${OL_UNIT[m]}</text>`).join('')}
      ${[['10A', 124], ['VΩmA', 155], ['COM', 186]].map(([t, x]) => `<text x="${x}" y="292" font-size="8" font-weight="700" fill="#c4ccd0" stroke="none" text-anchor="middle">${t}</text><circle cx="${x}" cy="302" r="4.500" fill="#0c0e0f" stroke="#70797e" stroke-width="1"/>`).join('')}
      ${probe('black')}${probe('red')}`;
  }

  // Durumu göreve göre yorumla: [tür, metin]
  function status() {
    const T = OL_TASKS[at];
    if (blown) return ['warn', '<b>Sigorta attı!</b>mA kademesinde multimetre neredeyse bir tel gibidir. Probları kaynağın iki ucuna değdirince kısa devre oldu. Gerçekte cihaz da bozulabilir.', true];
    if (done) return ['note', `<b>Doğru: ${lcd(reading())}</b>${T.why}`];
    if (!st.red || !st.black) return ['', 'Kırmızı ve siyah probu sapından tutup deliklere sürükle.'];
    const r = reading(), n = { U2: 'ust+', U12: 'ust-', U8: 'U6' };
    const raw = [bcGroup(st.red), bcGroup(st.black)], g = raw.map((x) => n[x] || x);
    if (st.mode !== T.mode) return ['tip', `<b>Kademe yanlış</b>Bu ölçüm için kademeyi ${OL_NAME[T.mode]} yap.`];
    if (r.err) return ['warn', '<b>Enerji açık!</b>Direnç ölçerken devrenin enerjisi kesik olmalı. Enerjiyi kapat.'];
    if (st.mode !== 'R' && !st.power) return ['tip', '<b>Enerji kesik</b>Gerilim ve akım ölçmek için enerjiyi aç.'];
    if (raw[0] === raw[1]) return ['tip', '<b>Aynı nokta</b>İki prob da aynı bağlantı noktasında. Aralarında ölçülecek bir şey yok.'];
    if (g.some((x) => !['ust+', 'ust-', 'U6'].includes(x))) return ['tip', `<b>Boş sütun</b>Problardan biri devreye bağlı olmayan bir sütunda. Probları ${T.where} değdir.`];
    if (st.mode === 'A') {
      const gap = raw.includes('U6') && raw.includes('U8');
      if (st.wire) return ['tip', gap ? '<b>Akım kablodan geçiyor</b>Akım multimetreye uğramıyor. Sarı kabloyu çıkar.' : '<b>Multimetre paralel bağlı</b>Akım ölçerken multimetre devreye seri girer. Önce sarı kabloyu çıkar.'];
      if (!gap) return ['tip', `<b>Yer yanlış</b>Multimetre, kabloyu çıkardığın yere girmeli. Probları ${T.where} değdir.`];
    } else {
      if (!st.wire && st.mode === 'V') return ['tip', '<b>Devre açık</b>Sarı kablo çıkık olduğu için akım geçmiyor. Kabloyu geri tak.'];
      if (!T.at.every((x) => g.includes(x))) return ['tip', `<b>Yer yanlış</b>Bu, başka iki noktanın arası. Probları ${T.where} değdir.`];
    }
    if (st.mode !== 'R' && r.v < 0) return ['tip', '<b>Ekranda eksi (−) var</b>Yer doğru ama problar ters. Kırmızı prob artıya yakın uçta olmalı; yerlerini değiştir.'];
    if (Math.abs(r.v - T.val) < T.val * 0.01) { done = true; return status(); }
    return ['tip', `<b>Henüz değil</b>Probları ${T.where} değdir.`];
  }

  function draw() { $('#olScene', box).innerHTML = scene(); }

  function settle() {
    // Akım kademesinde kısa devre sigortayı attırır
    if (!blown && st.mode === 'A' && Math.abs(olRead(st).v) > 0.2) blown = true;
    render();
  }

  function render() {
    if (at >= OL_TASKS.length) {
      box.innerHTML = `<div class="note"><b>Beş ölçümü de yaptın</b>
        <ul><li>Kaynak 5 V, R1’de 2 V, R2’de 3 V: gerilimler toplandı.</li><li>Seri devrede akım her yerde aynı: 2 mA.</li></ul></div>
        <button class="btn block" id="olAgain">Baştan başla</button>`;
      $('#olAgain', box).addEventListener('click', () => { at = 0; reset(); render(); });
      return;
    }
    const [cls, msg, fuse] = status();
    box.innerHTML = `
      <p class="ol-task"><b>${at + 1} / ${OL_TASKS.length}</b> ${OL_TASKS[at].t}</p>
      <div class="figure bb"><svg id="olcSvg" viewBox="0 0 310 336" fill="none" stroke-linecap="round" stroke-linejoin="round" role="img" aria-label="Breadboard üzerinde seri R1 ve R2, altında multimetre ve iki prob"><g id="olScene">${scene()}</g><rect width="310" height="336" fill="transparent" stroke="none" style="cursor:grab"/></svg></div>
      <div class="seg" id="olMode" aria-label="Kademe">${['V', 'R', 'A'].map((m) => `<button data-m="${m}" class="${m === st.mode ? 'on' : ''}">${OL_UNIT[m]}</button>`).join('')}</div>
      <div class="btn-row ol-sw"><button class="btn ghost" id="olPow">${st.power ? 'Enerjiyi kes' : 'Enerjiyi aç'}</button><button class="btn ghost" id="olWire">${st.wire ? 'Sarı kabloyu çıkar' : 'Sarı kabloyu tak'}</button></div>
      <div class="${cls || 'small muted'}" id="olMsg" aria-live="polite">${msg}</div>
      ${fuse ? '<button class="btn block" id="olFuse">Sigortayı değiştir</button>'
        : done ? `<button class="btn block" id="olNext">${at < OL_TASKS.length - 1 ? 'Sıradaki ölçüm' : 'Bitir'}</button>`
        : '<button class="btn ghost block" id="olShow">Nasıl ölçülür, göster</button>'}`;
    $$('#olMode button', box).forEach((b) => b.addEventListener('click', () => { st.mode = b.dataset.m; done = false; settle(); }));
    $('#olPow', box).addEventListener('click', () => { st.power = !st.power; done = false; settle(); });
    $('#olWire', box).addEventListener('click', () => { st.wire = !st.wire; done = false; settle(); });
    $('#olFuse', box)?.addEventListener('click', () => { blown = false; st.red = null; st.black = null; render(); });
    $('#olNext', box)?.addEventListener('click', () => { at++; done = false; st.red = null; st.black = null; render(); box.scrollIntoView({ block: 'start' }); });
    $('#olShow', box)?.addEventListener('click', () => {
      const T = OL_TASKS[at];
      st = { mode: T.mode, power: T.mode !== 'R', wire: T.mode !== 'A', red: T.sol[0], black: T.sol[1] };
      render();
    });
    bind($('#olcSvg', box));
  }

  function bind(s) {
    const pt = (e) => { const m = s.getScreenCTM().inverse(); return { x: e.clientX * m.a + m.e, y: e.clientY * m.d + m.f }; };
    // Parmağın/farenin en yakın olduğu prob (sapın tamamı tutulabilir)
    const pick = (p) => {
      const dist = (k) => {
        const a = tip(k), b = end(k), dx = b.x - a.x, dy = b.y - a.y;
        const t = Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / (dx * dx + dy * dy)));
        return Math.hypot(p.x - a.x - t * dx, p.y - a.y - t * dy);
      };
      const k = dist('red') <= dist('black') ? 'red' : 'black';
      return dist(k) < 20 ? k : null;
    };
    const near = (p) => {
      const h = holes.reduce((m, x) => (Math.hypot(x.x - p.x, x.y - p.y) < Math.hypot(m.x - p.x, m.y - p.y) ? x : m));
      return Math.hypot(h.x - p.x, h.y - p.y) < 16 ? h : null;
    };
    s.addEventListener('pointerdown', (e) => {
      if (drag) return;
      const p = pt(e), k = pick(p);
      if (!k) return;
      const t = tip(k);
      drag = { k, id: e.pointerId, dx: t.x - p.x, dy: t.y - p.y, p: t, snap: null };
      st[k] = null; done = false;
      s.setPointerCapture(e.pointerId);
      draw();
    });
    s.addEventListener('pointermove', (e) => {
      if (!drag || e.pointerId !== drag.id) return;
      const p = pt(e);
      drag.p = { x: Math.max(18, Math.min(292, p.x + drag.dx)), y: Math.max(14, Math.min(250, p.y + drag.dy)) };
      drag.snap = near(drag.p);
      draw();
    });
    const drop = (e) => {
      if (!drag || e.pointerId !== drag.id) return;
      st[drag.k] = e.type === 'pointerup' && drag.snap ? drag.snap.id : null;
      drag = null;
      settle();
    };
    s.addEventListener('pointerup', drop);
    s.addEventListener('pointercancel', drop);
    // Telefonda prob tutulunca sayfa kaymasın; boş yerden kaydırma çalışsın
    s.addEventListener('touchstart', (e) => { if (drag || pick(pt(e.touches[0]))) e.preventDefault(); }, { passive: false });
    s.addEventListener('touchmove', (e) => { if (drag) e.preventDefault(); }, { passive: false });
  }
  render();
}

const BOARD_METER_HTML = `
      <svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>${RES_DEFS}</defs></svg>
      <p>R1 ile R2 seri bağlı. Kademeyi seç, probları sürükle, ölç.</p>
      <div id="olc"></div>
      <details class="fold"><summary>Ölçerken unutma</summary>
        <ul>
          <li><b>Gerilim (V):</b> enerji açık, multimetre elemana <b>paralel</b>.</li>
          <li><b>Direnç (Ω):</b> enerji <b>kesik</b>. Elemana paralel başka yol varsa bir bacağını tahtadan çıkar.</li>
          <li><b>Akım (mA):</b> devre açılır, multimetre araya <b>seri</b> girer. Bitince kademeyi akımda bırakma.</li>
          <li>Akım kademesindeyken probları <b>asla</b> kaynağın iki ucuna değdirme.</li>
        </ul></details>`;

// Bacakları etiketli büyük LED ve devre sembolü
function ledFigure() {
  const line = (d) => `<path d="${d}" stroke="currentColor" stroke-opacity=".55" stroke-width="1.2" fill="none"/>`;
  return `<svg class="led-fig" viewBox="0 0 310 218" role="img" aria-label="LED: uzun bacak anot, artı; kısa bacak katot, eksi. Gövdede küçük metal parça anot, büyük metal parça katot tarafında; katot tarafında alt kenar düz kesik.">
    <path d="M107 104V210" stroke="#8a9299" stroke-width="6" stroke-linecap="round"/>
    <path d="M143 104V172" stroke="#8a9299" stroke-width="6" stroke-linecap="round"/>
    <g transform="translate(125 95) scale(3.6)">
      <path d="M-9 -2V-16A9 9 0 0 1 9 -16V-2Z" fill="#f6928c"/>
      <path d="M-10.5 -3H9V3H-10.5A.8 .8 0 0 1 -11.3 2.2V-2.2A.8 .8 0 0 1 -10.5 -3Z" fill="#f6928c"/>
      <path d="M-6 3V-11H-4V3Z" fill="#a33a36"/>
      <path d="M-1.6 -11.5L1.4 -15H6.5V3H1.8V-6L-1.6 -8.6Z" fill="#a33a36"/>
      <path d="M-6 -18A6 6 0 0 1 -1 -23" stroke="#fff" stroke-opacity=".6" stroke-width="1.2" fill="none" stroke-linecap="round"/>
    </g>
    ${line('M80 62H105')}${label(76, 59, 'küçük', 12, 'end')}${label(76, 73, 'parça', 12, 'end')}
    ${line('M145 52H178')}${label(182, 49, 'büyük', 12, 'start')}${label(182, 63, 'parça', 12, 'start')}
    ${line('M160 95H178')}${label(182, 99, 'düz kenar', 12, 'start')}
    <g color="var(--bad)">${label(94, 150, 'Anot (+)', 15, 'end')}</g>${label(94, 167, 'uzun bacak', 12, 'end')}
    ${label(156, 138, 'Katot (−)', 15, 'start')}${label(156, 155, 'kısa bacak', 12, 'start')}
    <g stroke="currentColor" stroke-width="2.2" fill="none" stroke-linecap="round" stroke-linejoin="round">
      <path d="M206 196H232M232 184V208L254 196ZM254 184V208M254 196H282"/>
      <path d="M244 180L253 171M253 171H247.500M253 171V176.500M255 182L264 173M264 173H258.500M264 173V178.500"/></g>
    <g color="var(--bad)">${label(200, 201, '+', 15, 'end')}</g>${label(288, 201, '−', 15, 'start')}
    ${label(290, 172, 'sembol', 11, 'middle')}
  </svg>`;
}

// Sekmeli konu sayfası: üstte sekmeler, kartın altında "Sıradaki bölüm"
function mountTabs(el) {
  const tabs = $$('.bb-tabs [data-t]', el);
  // Geçiş bağlantısı konu kartının dışında, altta durur; test ve sonraki konu yalnız son bölümde
  const end = $('article + .btn-row', el);
  const next = document.createElement('button');
  next.className = 'bb-next';
  end.before(next);
  const hb = $('#hbul', el);
  const first = tabs[0].dataset.t, last = tabs.at(-1).dataset.t;
  let cur = first, curEx = 'seri';
  // Örneklerde yalnız karışık örnekte, hata bulmada yalnız son devreden sonra görünür
  const updateNext = () => {
    next.hidden = cur === last || (cur === 'ornek' && curEx !== 'karisik') || (cur === 'hata' && hb && !hb.dataset.son);
  };
  hb?.addEventListener('sondevre', updateNext);
  const show = (t, scroll) => {
    tabs.forEach((b) => { b.classList.toggle('on', b.dataset.t === t); b.setAttribute('aria-selected', b.dataset.t === t); });
    $$('section[data-p]', el).forEach((p) => { p.hidden = p.dataset.p !== t; });
    const after = tabs[tabs.findIndex((b) => b.dataset.t === t) + 1];
    cur = t;
    updateNext();
    end.hidden = !!after;
    if (after) {
      next.dataset.go = after.dataset.t;
      next.innerHTML = `<span><small>Sıradaki bölüm</small><b>${after.dataset.full || after.textContent}</b></span><i aria-hidden="true">›</i>`;
    }
    if (scroll) window.scrollTo({ top: 0 });
  };
  tabs.forEach((b) => b.addEventListener('click', () => show(b.dataset.t)));
  next.addEventListener('click', () => show(next.dataset.go, true));
  const ex = $$('.ex-tabs [data-x]', el);
  const showEx = (x) => {
    curEx = x;
    ex.forEach((b) => b.classList.toggle('on', b.dataset.x === x));
    $$('[data-e]', el).forEach((d) => { d.hidden = d.dataset.e !== x; });
  };
  ex.forEach((b) => b.addEventListener('click', () => { showEx(b.dataset.x); updateNext(); }));
  show(first);
  showEx('seri');
}

export const BREADBOARD_TOPIC = {
  id: 'breadboard', title: 'Breadboardun Yapısı', short: 'Delik sıraları, iç bağlantılar, besleme hatları',
  html: `
    <svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>${RES_DEFS}</defs></svg>
    <div class="seg bb-tabs" role="tablist" aria-label="Sayfa bölümleri">
      <button role="tab" data-t="tani">Tanı</button><button role="tab" data-t="ornek">Örnekler</button><button role="tab" data-t="hata">Hatayı bul</button><button role="tab" data-t="kur">Devre kur</button>
    </div>

    <section data-p="tani">
      <p><b>Breadboard</b> (deney tahtası), lehim yapmadan devre kurmaya yarayan delikli bir plakettir. İçindeki metal yaylar bacakları tutar ve belirli delikleri birbirine bağlar. İş bitince elemanlar çıkarılıp yeniden kullanılır.</p>
      <h2>Hangi delikler bağlı?</h2>
      <div id="bb"></div>
      <h2>Bölümleri</h2>
      <ul>
        <li><b>Besleme hatları:</b> Kırmızı (+) ve mavi (−) çizgili uzun sıralar. Bir sıradaki bütün delikler bağlıdır. Bazı uzun tahtalarda hat ortadan ikiye bölünür; emin değilsen multimetreyle kontrol et.</li>
        <li><b>Bağlantı alanı:</b> Numaralı sütunlar. Her sütunda <b>a–e</b> delikleri kendi arasında, <b>f–j</b> delikleri kendi arasında bağlıdır.</li>
        <li><b>Orta oluk:</b> İki yarıyı ayırır. Entegreler (ör. 555, 741) oluğun üstüne oturtulur; böylece her bacak ayrı sütuna düşer.</li>
      </ul>
    </section>

    <section data-p="ornek">
      <p>Aynı devrenin önce şeması, sonra tahtadaki hâli. Yeşil nokta ile yeşil sütun <b>aynı bağlantı noktasıdır</b>.</p>
      <div class="chips ex-tabs"><button class="chip" data-x="seri">Seri</button><button class="chip" data-x="paralel">Paralel</button><button class="chip" data-x="karisik">Karışık</button></div>
      <div data-e="seri">
    ${bbSchema('seri')}
    <div class="figure bb">
      ${bbExample({ res: [['b3', 'b7'], ['d7', 'd11']], wires: [['ust+:2', 'a3', '#d32f2f'], ['ust-:9', 'a11', '#263238']], cols: [7], aria: 'Breadboardda seri bağlı iki direnç: R1 3 ile 7, R2 7 ile 11 numaralı sütunlar arasında' })}
      <figcaption>R1: b3–b7 · R2: d7–d11 · Ortak nokta: 7. sütun</figcaption>
    </div>
    <p>R1’in bir bacağı ile R2’nin bir bacağı <b>aynı sütunda</b> (7. sütun, yeşil). Sütundaki delikler içeriden bağlı olduğu için arada kablo gerekmez. Akımın tek yolu vardır: önce R1’den, sonra R2’den geçer.</p>
      </div>
      <div data-e="paralel">
    ${bbSchema('paralel')}
    <div class="figure bb">
      ${bbExample({ res: [['b4', 'b8'], ['d4', 'd8']], wires: [['ust+:2', 'a4', '#d32f2f'], ['ust-:11', 'a8', '#263238']], cols: [4, 8], aria: 'Breadboardda paralel bağlı iki direnç: R1 ve R2 4 ile 8 numaralı sütunlar arasında' })}
      <figcaption>R1: b4–b8 · R2: d4–d8 · Ortak noktalar: 4. ve 8. sütunlar</figcaption>
    </div>
    <p>İki direncin <b>iki ucu da</b> ortak: sol bacaklar 4. sütunda, sağ bacaklar 8. sütunda. Akım ikiye ayrılır; her dirençte 5 V vardır.</p>
      </div>
      <div data-e="karisik">
    ${bbSchema('karisik')}
    <div class="figure bb">
      ${bbExample({ res: [['c2', 'c6'], ['b6', 'b10'], ['d6', 'd10']], wires: [['ust+:1', 'a2', '#d32f2f'], ['ust-:8', 'a10', '#263238']], cols: [6, 10], aria: 'Breadboardda karışık bağlantı: R1 2 ile 6, R2 ve R3 6 ile 10 numaralı sütunlar arasında' })}
      <figcaption>R1: c2–c6 · R2: b6–b10 · R3: d6–d10 · Ortak noktalar: 6. ve 10. sütunlar</figcaption>
    </div>
    <p><b>R2 ile R3 paralel</b>: iki uçları da ortak (6. ve 10. sütunlar). <b>R1 ise bu ikiliye seri</b>: bir bacağı 6. sütunda onlarla buluşur. Akım önce R1’den geçer, 6. sütunda ikiye ayrılır, 10. sütunda yeniden birleşir.</p>
      </div>
    </section>

    <section data-p="hata">
      <p>Bu devre tahtaya altı farklı biçimde kuruldu; her birinde <b>tek bir hata</b> var. <b>Görev:</b> Hatalı parçaya dokun.</p>
      ${bbSchema('hata', true)}
      <div id="hbul"></div>
      <details class="fold"><summary>Gerçek devrede hata ararken</summary>
        <p>Önce besleme hatlarında gerilim var mı ölç. Sonra her elemanın bacaklarının doğru sütunda olup olmadığına bak.</p></details>
    </section>

    <section data-p="kur">
      <div class="chips" id="kurSec"><button class="chip" data-k="led">Devre-1</button>${SK_TASKS.map((T, i) => `<button class="chip" data-k="${T.kind}">Devre-${i + 2}</button>`).join('')}</div>
      <div data-kp="led">
      <p class="ol-task">Bu şemayı tahtaya kur, LED’i yak.</p>
      ${bbSchema('led', true).replace('<figcaption>Devre şeması</figcaption>', '')}
      <div id="bbc"></div>
      <details class="fold"><summary>LED’in bacaklarını tanı</summary>
        ${ledFigure()}
        <ul>
          <li><b style="color:var(--bad)">+ Anot:</b> uzun bacak; gövdenin içindeki küçük metal parça bu taraftadır.</li>
          <li><b>− Katot:</b> kısa bacak; içerideki büyük metal parça bu taraftadır. Gerçek LED’de gövdenin alt kenarı da bu tarafta düz kesiktir.</li>
          <li>Akım anottan katoda akar: anot artıya, katot eksiye bakmalı.</li>
        </ul></details>
      </div>
      ${SK_TASKS.map((T) => `<div data-kp="${T.kind}"></div>`).join('')}
      <details class="fold"><summary>Kurarken dikkat</summary>
        <ul>
          <li>Bir elemanın iki bacağını, oluğun <b>aynı tarafında aynı sütuna takma</b>; eleman kısa devre olur.</li>
          <li>Parçaların yeri değişse de <b>bağlantılar aynıysa devre aynıdır</b>.</li>
          <li>Seri bağlanacak iki elemanın birer bacağı <b>aynı sütunda</b> olmalı.</li>
          <li>Kaynağı bağlamadan önce devreyi kontrol et; artı ve eksi hatları karıştırma.</li>
          <li>Kısa ve düzgün kablolar kullan: artı için kırmızı, eksi için siyah ya da mavi.</li>
          <li>Breadboard küçük akımlar içindir (yaklaşık 1 A’e kadar). Şebeke gerilimiyle <b>asla</b> kullanılmaz.</li>
        </ul></details>
    </section>`,
  mount: (el) => { mountBreadboard(el); mountBuild(el); mountFindFault(el); mountTabs(el); },
};

/* Mili çevrilen potansiyometre: 10 kΩ, 2-3 uçları LED’e seri. Açı yukarıdan ölçülür: -135° … +135° */
const PT = { x: 104, y: 88, r: 50, max: 135, R: 10000 };
const ptAt = (a, r) => [PT.x + r * Math.sin((a * Math.PI) / 180), PT.y - r * Math.cos((a * Math.PI) / 180)];
const ptArc = (a, b) => {
  const [x1, y1] = ptAt(a, PT.r), [x2, y2] = ptAt(b, PT.r);
  return `M${x1.toFixed(1)} ${y1.toFixed(1)}A${PT.r} ${PT.r} 0 ${b - a > 180 ? 1 : 0} 1 ${x2.toFixed(1)} ${y2.toFixed(1)}`;
};
const POT_HTML = (() => {
  const [lx, ly] = ptAt(-PT.max, PT.r), [rx, ry] = ptAt(PT.max, PT.r);
  const led = (c, d) => `<path d="M-9 -2V-16A9 9 0 0 1 9 -16V-2Z" fill="${c}"/><path d="M-10.5 -3H9V3H-10.5A.8 .8 0 0 1 -11.3 2.2V-2.2A.8 .8 0 0 1 -10.5 -3Z" fill="${c}"/>
    <path d="M-6 3V-11H-4V3Z" fill="${d}"/><path d="M-1.6 -11.5L1.4 -15H6.5V3H1.8V-6L-1.6 -8.6Z" fill="${d}"/>`;
  return `
      <p>Mili parmağınla çevir, LED’i ve şemayı izle.</p>
      <div class="card pt-card">
        <svg id="potSvg" viewBox="0 0 310 206" fill="none" role="group" aria-label="İçi görünen potansiyometre ve ona bağlı LED">
          <defs><radialGradient id="ptGlow"><stop offset="0" stop-color="#ff4a3d" stop-opacity=".85"/><stop offset=".5" stop-color="#ff5a4e" stop-opacity=".3"/><stop offset="1" stop-color="#ff5a4e" stop-opacity="0"/></radialGradient></defs>
          ${[[68, '1'], [104, '2'], [140, '3']].map(([x, t]) => `<path d="M${x - 6} 150H${x + 6}V176A6 6 0 0 1 ${x - 6} 176Z" fill="url(#rkMetal)" stroke="#646d72"/><circle cx="${x}" cy="173" r="2.600" fill="#4a5257"/>${label(x, 201, t, 14)}`).join('')}
          <circle cx="${PT.x}" cy="${PT.y}" r="72" fill="url(#rkMetal)" stroke="#646d72" stroke-width="1.500"/>
          <circle cx="${PT.x}" cy="${PT.y}" r="65" fill="#efe6d2" stroke="#b9ab8c"/>
          <path d="M${lx} ${ly}L68 ${PT.y + 58}V154M${rx} ${ry}L140 ${PT.y + 58}V154M104 ${PT.y + 20}V154" stroke="#8b9297" stroke-width="5"/>
          <path d="${ptArc(-PT.max, PT.max)}" stroke="#2b2b2b" stroke-width="15"/>
          <path id="ptUse" stroke="#e8871e" stroke-width="8"/>
          <g id="ptArm"><path d="M${PT.x - 5} ${PT.y}L${PT.x - 3} ${PT.y - 44}H${PT.x + 3}L${PT.x + 5} ${PT.y}Z" fill="#d8b04c" stroke="#7d6224"/><circle cx="${PT.x}" cy="${PT.y - 49}" r="7" fill="#d8b04c" stroke="#7d6224"/>
            <circle cx="${PT.x}" cy="${PT.y}" r="24" fill="url(#rkMetal)" stroke="#59626a" stroke-width="1.400"/><path d="M${PT.x} ${PT.y - 6}V${PT.y - 20}" stroke="#222" stroke-width="4.500" stroke-linecap="round"/></g>
          <circle id="ptHit" cx="${PT.x}" cy="${PT.y}" r="74" fill="transparent" role="slider" tabindex="0" aria-label="Potansiyometre mili" aria-valuemin="0" aria-valuemax="100"/>
          <path d="M240 112V196M264 112V180" stroke="#8a9299" stroke-width="4" stroke-linecap="round"/>
          <circle id="ptGl" cx="250" cy="80" r="62" fill="url(#ptGlow)"/>
          <g transform="translate(252 108) scale(2.500)">${led('#b9807c', '#7d3d39')}<g id="ptOn">${led('#ff4b40', '#b3201a')}</g>
            <path d="M-6 -18A6 6 0 0 1 -1 -23" stroke="#fff" stroke-opacity=".6" stroke-width="1.200" stroke-linecap="round"/></g>
        </svg>
        <div class="pt-sema">${svg('0 0 310 132', `
        <circle id="ptGl2" cx="147" cy="30" r="27" fill="url(#ptGlow)" stroke="none"/><path id="ptOn2" d="M136 18V42L158 30Z" fill="#ff4b40" stroke="none"/>
        <path d="M30 66V30H48${zigH(48, 30).replace(/^M\S+ \S+/, '')}H136M136 18V42L158 30ZM158 18V42M158 30H185M260 84H288V118H30V76"/>
        <path d="M20 66H40" stroke-width="2.600"/><path d="M25 76H35" stroke-width="2.600"/>
        <path d="M148 14L157 5M157 5H151M157 5V11M159 16L168 7M168 7H162M168 7V13" stroke-width="1.800"/>
        <path d="M176 84H190${zigH(190, 84).replace(/^M\S+ \S+/, '')}H262"/><circle cx="173" cy="84" r="3"/>
        <path id="ptW" stroke="#e8871e" stroke-width="2.600"/>
        ${label(78, 14, '330 Ω')}${label(147, 60, 'LED')}${label(13, 62, '+', 12)}${label(46, 76, '5 V', 13, 'start')}${label(172, 104, '1 (boş)', 12)}${label(268, 104, '3', 12)}${label(227, 108, '10 kΩ')}<g id="ptW2"></g>`, ' role="img" aria-label="Devre şeması: 5 V kaynak, 330 ohm direnç, LED ve potansiyometrenin 2 ile 3 numaralı uçları seri bağlı; 1 numaralı uç boş"')}</div>
        <div class="kv">
          <div class="calc"><div class="k">1–2 arası</div><div class="v" id="pt12"></div></div>
          <div class="calc"><div class="k"><i class="pt-dot"></i>2–3 arası</div><div class="v" id="pt23"></div></div>
        </div>
        <div class="note" id="ptMsg" aria-live="polite"></div>
      </div>
      <ul>
        <li><b>1–3 arası</b> hep aynıdır: burada 10 kΩ. Üstündeki yazı bu değerdir.</li>
        <li><b>2 numara</b> (orta uç) mille birlikte kayar.</li>
        <li>330 Ω direnç, pot sonuna kadar çevrilince LED’i <b>korur</b>.</li>
      </ul>`;
})();

function mountPot(el) {
  const root = $('#potSvg', el), hit = $('#ptHit', el);
  let a = -60, dir = 0;
  const draw = () => {
    const t = (a + PT.max) / (2 * PT.max);      // 0: 1 numaralı uçta, 1: 3 numaralı uçta
    const r23 = Math.round((PT.R * (1 - t)) / 100) * 100;
    const lum = Math.max(0.12, 1 + 0.58 * Math.log10(330 / (330 + r23)));  // göz parlaklığı logaritmik algılar
    $('#ptUse', el).setAttribute('d', a < PT.max - 0.5 ? ptArc(a, PT.max) : '');
    $('#ptArm', el).setAttribute('transform', `rotate(${a.toFixed(1)} ${PT.x} ${PT.y})`);
    $('#ptOn', el).setAttribute('opacity', lum.toFixed(2));
    $('#ptGl', el).setAttribute('opacity', Math.max(0, (lum - 0.15) / 0.85).toFixed(2));
    $('#ptOn2', el).setAttribute('opacity', lum.toFixed(2));
    $('#ptGl2', el).setAttribute('opacity', $('#ptGl', el).getAttribute('opacity'));
    $('#pt12', el).textContent = si(PT.R - r23, 'Ω', 2);
    $('#pt23', el).textContent = si(r23, 'Ω', 2);
    const x = 192 + 56 * t;
    $('#ptW', el).setAttribute('d', `M185 30H${x.toFixed(1)}V72M${(x - 5).toFixed(1)} 65L${x.toFixed(1)} 73L${(x + 5).toFixed(1)} 65`);
    $('#ptW2', el).innerHTML = label(x + 9, 50, '2', 12, 'start');
    hit.setAttribute('aria-valuenow', Math.round(t * 100));
    hit.setAttribute('aria-valuetext', `2-3 arası ${si(r23, 'Ω', 2)}`);
    const msg = t >= 0.995 ? 'Sona geldi: 2–3 arası <b>0 Ω</b>, LED en parlak.'
      : t <= 0.005 ? 'Sona geldi: 2–3 arası <b>10 kΩ</b>, LED en sönük.'
        : dir > 0 ? '2–3 arası direnç <b>azalıyor</b> → akım artıyor → LED <b>parlıyor</b>.'
          : dir < 0 ? '2–3 arası direnç <b>artıyor</b> → akım azalıyor → LED <b>sönüyor</b>.'
            : 'Turuncu kısım, akımın geçtiği dirençtir.';
    const m = $('#ptMsg', el);
    if (m.innerHTML !== msg) m.innerHTML = msg;
  };
  const turn = (d) => {
    const n = Math.max(-PT.max, Math.min(PT.max, a + d));
    if (n === a) return;
    dir = Math.sign(n - a); a = n; draw();
  };
  const angle = (e) => {
    const b = root.getBoundingClientRect(), k = b.width / 310;
    return (Math.atan2(e.clientX - b.left - PT.x * k, -(e.clientY - b.top - PT.y * k)) * 180) / Math.PI;
  };
  let last = null;
  hit.addEventListener('touchstart', (e) => e.preventDefault(), { passive: false });
  hit.addEventListener('pointerdown', (e) => { hit.setPointerCapture(e.pointerId); last = angle(e); });
  hit.addEventListener('pointermove', (e) => {
    if (last === null) return;
    const n = angle(e);
    turn(((n - last + 540) % 360) - 180);
    last = n;
  });
  ['pointerup', 'pointercancel'].forEach((k) => hit.addEventListener(k, () => { last = null; }));
  hit.addEventListener('keydown', (e) => {
    const d = { ArrowRight: 9, ArrowUp: 9, ArrowLeft: -9, ArrowDown: -9 }[e.key];
    if (d) { e.preventDefault(); turn(d); }
  });
  draw();
}

export const RES_KINDS_TOPIC = {
  id: 'direnc-turleri', title: 'Dirençler', short: 'Direnç nedir, ne işe yarar, türleri',
  html: `
    <div class="seg bb-tabs" role="tablist" aria-label="Sayfa bölümleri">
      <button role="tab" data-t="nedir" data-full="Direnç nedir, ne işe yarar?">Nedir?</button><button role="tab" data-t="tani" data-full="Dirençleri tanı">Tanı</button><button role="tab" data-t="pot" data-full="Potansiyometre" aria-label="Potansiyometre">Pot</button><button role="tab" data-t="isi">Ortam Etkili</button><button role="tab" data-t="grup">Alıştırma</button>
    </div>
    <svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>${RES_DEFS}${RK_DEFS}</defs></svg>
    <section data-p="nedir">${NEDIR_HTML}
    </section>
    <section data-p="tani">${RK_HTML}
    </section>
    <section data-p="pot">${POT_HTML}
    </section>
    <section data-p="isi">
      <div id="envRes"></div>
    </section>
    <section data-p="grup"><div id="kinds"></div></section>`,
  mount: (el) => { mountNedir(el); mountGroups(el); mountPot(el); mountEnvRes(el); mountKinds(el); mountTabs(el); },
};

export const COLOR_TOPIC = {
  id: 'renk-kodu', title: 'Direnç Renk Kodu', short: '4 ve 5 bantlı dirençleri okuma',
  html: `
    <div class="seg bb-tabs" role="tablist" aria-label="Sayfa bölümleri">
      <button role="tab" data-t="nasil" data-full="Nasıl okunur?">Nasıl?</button><button role="tab" data-t="renk">Renkler</button><button role="tab" data-t="oku" data-full="Direnci oku">Oku</button><button role="tab" data-t="boya" data-full="Direnci boya">Boya</button><button role="tab" data-t="istisna" data-full="İstisnalar">İstisna</button>
    </div>
    <svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>${RES_DEFS}</defs></svg>
    <section data-p="nasil">
      <div id="rkHow"></div>
      <details class="fold"><summary>Ek bilgi: Hangi taraftan okunur?</summary>
        <ul><li><b>4 bantlı:</b> Altın ya da gümüş bant sağda kalır. Bu renkler rakam olmaz, sayı onlarla başlamaz.</li>
        <li><b>5 bantlı:</b> Son bant genellikle kahverengidir (±%1). Öbür bantlardan daha <b>uzak</b> duran bant sondadır.</li>
        <li>Emin olamazsan <b>multimetreyle ölç</b>.</li></ul></details>
      <details class="fold"><summary>Ek bilgi: Ondalıklı değerler</summary>
        <p>Çarpan <b>altın</b> ise 0,1 ile, <b>gümüş</b> ise 0,01 ile çarpılır. Değer 10 Ω’dan küçük çıkar.</p>
        <div data-rb="kirmizi,mor,altin,altin"></div><p class="center">27 × 0,1 = <b>2,7 Ω</b> ±%5</p>
        <div data-rb="yesil,mavi,gumus,altin"></div><p class="center">56 × 0,01 = <b>0,56 Ω</b> ±%5</p>
        <p>Şemada ve direncin üstünde virgül yerine <b>harf</b> yazılabilir. Virgül küçük olduğu için gözden kaçar, harf kaçmaz:</p>
        <ul><li><b>2R7</b> = 2,7 Ω</li><li><b>R56</b> = 0,56 Ω</li><li><b>4K7</b> = 4,7 kΩ</li><li><b>1M5</b> = 1,5 MΩ</li></ul></details>
    </section>
    <section data-p="renk">
      <p>Tablodan renk seç, direnç değişsin.</p>
      <div id="rkBuild"></div>
      <details class="fold"><summary>Renk sırasını ezberle</summary>
        <p class="rb-ezber">So·Ka·K·Ta Sa·Ya·Ma·M Gi·Bi</p>
        <p class="center"><b>“Sokakta Sayamam Gibi”</b><br>Her hecenin ilk harfi, sırayla bir rengin ilk harfidir.</p>
        <div class="rb-hece" id="rkHece"></div></details>
      <details class="fold"><summary>Ek bilgi: Neden 5 kΩ değil de 4,7 kΩ?</summary>
        <p>Dirençler her değerde üretilmez. En yaygın <b>standart değerler</b> şunlardır:</p>
        <p class="center"><b>10 · 12 · 15 · 18 · 22 · 27<br>33 · 39 · 47 · 56 · 68 · 82</b></p>
        <p>Bu 12 değere <b>E12 serisi</b> denir. Bunların 10, 100, 1000… katları da bulunur: 47 Ω, 470 Ω, 4,7 kΩ, 47 kΩ.</p>
        <p>Seri, <b>±%10</b> toleransa göre seçilmiştir. 4,7 kΩ direnç 4,23–5,17 kΩ arasında çıkabilir, yani 5 kΩ da bu aralıktadır.</p>
        <p>5 kΩ gerekirse en yakın değer olan <b>4,7 kΩ</b> kullanılır.</p></details>
    </section>
    <section data-p="oku"><div id="rkRead"></div></section>
    <section data-p="boya"><div id="rkPaint"></div></section>
    <section data-p="istisna">
      <p>Okurken seni şaşırtabilecek durumlar:</p>
      <div class="rk"><b class="rk-n">Siyah başa gelmez</b><p>Siyah 0 demektir ve sayı 0 ile başlamaz. Bu yüzden <b>ilk bant siyah olmaz</b>. Başta siyah görüyorsan direnci ters tutuyor olabilirsin ya da renk kararmıştır.</p><p>Tek istisnası aşağıdaki tek bantlı 0 Ω dirençtir.</p></div>
      <div class="rk"><div class="rk-pic rb-ist" data-rb="siyah"></div><b class="rk-n">Tek siyah bant</b><p>Değeri <b>0 Ω</b>’dur. Direnç gibi görünür ama kart üzerinde köprü teli görevi yapar.</p></div>
      <div class="rk"><div class="rk-pic rb-ist" data-rb="kahve,siyah,kirmizi"></div><b class="rk-n">3 bantlı</b><p>Tolerans bandı yoktur, toleransı <b>±⁠%20</b>’dir. Buradaki: 10 × 100 = 1 kΩ</p></div>
      <div class="rk"><div class="rk-pic rb-ist" data-rb="sari,mor,siyah,kahve,altin"></div><b class="rk-n">Altın toleranslı 5 bantlı</b><p>Az da olsa vardır. Yine ilk <b>üç</b> bant rakamdır: 470 × 10 = 4,7 kΩ, ±%5</p></div>
      <div class="rk"><div class="rk-pic rb-ist" data-rb="kahve,siyah,siyah,kirmizi,kahve,kirmizi"></div><b class="rk-n">6 bantlı</b><p>İlk beş bant 5 bantlı gibi okunur. <b>Altıncı bant</b>, direnç ısınınca değerinin ne kadar değişeceğini söyler. Adı <b>sıcaklık katsayısı</b>, birimi ppm/°C’dir (ppm: milyonda bir).</p>
        <p><b>Buradaki:</b> 10 kΩ, 6. bant kırmızı → 50 ppm/°C</p>
        <ul><li>1 °C ısınınca: 10 000 × 50 ÷ 1 000 000 = <b>0,5 Ω</b> değişir.</li><li>40 °C ısınınca: 40 × 0,5 = <b>20 Ω</b> değişir.</li></ul>
        <div class="rb-hece" id="rkPpm"></div>
        <p>Sayı küçüldükçe direnç daha kararlıdır. Ölçü aletlerinde ve tıbbi cihazlarda kullanılır.</p>
        <p><b>NTC ve PTC ile karıştırma:</b> Onların direnci sıcaklıkla bilerek çok değişir. Burada değişimin az olması istenir.</p></div>
      <div class="rk"><b class="rk-n">Rengi solmuş direnç</b><p>Çok ısınan dirençte kırmızı, turuncu ve kahverengi karışabilir. Renge güvenme, <b>multimetreyle ölç</b>.</p></div>
    </section>`,
  mount: mountColorTopic,
};

/* ===================== Sorular ===================== */
export const Q6 = [
  // breadboard
  { t: 'breadboard', q: 'Breadboardda bir sütundaki a, b, c, d, e delikleri için hangisi doğrudur?', a: ['Hepsi birbirine bağlıdır', 'Hiçbiri birbirine bağlı değildir', 'Yalnızca a ile e bağlıdır', 'f–j delikleriyle de bağlıdır'], e: 'Her sütunda a–e arasındaki 5 delik içeriden bağlıdır; orta oluk bunları f–j tarafından ayırır.' },
  { t: 'breadboard', q: 'Breadboardun kenarındaki kırmızı ve mavi çizgili uzun sıralar ne için kullanılır?', a: ['Besleme (+ ve −) dağıtmak için', 'Entegre takmak için', 'Lehim yapmak için', 'Süs için'], e: 'Bunlar besleme hatlarıdır; bir sıradaki tüm delikler yatay olarak bağlıdır.' },
  { t: 'breadboard', q: 'Bir direncin iki bacağı breadboardda aynı sütuna (ör. a5 ve c5) takılırsa ne olur?', a: ['Direncin uçları kısa devre olur, direnç devrede işe yaramaz', 'Direnç değeri iki katına çıkar', 'Direnç yanar', 'Hiçbir şey olmaz, doğru bağlantıdır'], e: 'Aynı sütundaki delikler bağlı olduğundan iki bacak birbirine bağlanır; akım dirençten geçmez.' },
  { t: 'breadboard', q: 'Entegreler (ör. 555) breadboarda nasıl takılır?', a: ['Orta oluğun üzerine, iki sıra bacak oluğun iki yanına gelecek şekilde', 'Besleme hattına', 'Tüm bacakları aynı sütuna', 'Breadboarda takılamaz'], e: 'Oluk üst ve alt yarıyı ayırdığı için entegrenin karşılıklı bacakları birbirine bağlanmaz; her bacak ayrı bir sütuna düşer.' },
  { t: 'breadboard', q: 'Breadboard ile hangisi yapılmamalıdır?', a: ['Şebeke gerilimiyle (230 V) devre kurmak', 'LED devresi kurmak', 'Elemanları söküp yeniden kullanmak', '5 V ile entegre beslemek'], e: 'Breadboard küçük gerilim ve akımlı deneyler içindir; şebeke gerilimi hayati tehlike yaratır.' },
  // direnç türleri
  ...[...NEDIR_Q, ...DEVRE_Q].map((x) => ({ t: 'direnc-turleri', ...x })),
  { t: 'direnc-turleri', q: 'Işık şiddeti arttıkça direnci azalan eleman hangisidir?', a: ['LDR', 'NTC', 'PTC', 'Trimpot'], e: 'LDR ışığa duyarlı dirençtir: aydınlıkta küçük, karanlıkta çok büyük direnç gösterir.' },
  { t: 'direnc-turleri', q: 'Sıcaklık arttıkça direnci artan eleman hangisidir?', a: ['PTC', 'NTC', 'LDR', 'Karbon direnç'], e: 'PTC pozitif sıcaklık katsayılıdır; sıcaklıkla direnci artar.' },
  { t: 'direnc-turleri', q: 'Devre kurulurken bir kez tornavidayla ayarlanıp sonra dokunulmayan direnç hangisidir?', a: ['Trimpot', 'Potansiyometre', 'Reosta', 'NTC'], e: 'Trimpot ayar için kullanılır ve genelde bir kez ayarlanır. Potansiyometre elle sık sık ayarlanır.' },
  { t: 'direnc-turleri', q: 'Yüksek güçlü ve ısınan devrelerde hangi sabit direnç tercih edilir?', a: ['Telli direnç', 'Karbon direnç', 'LDR', 'Trimpot'], e: 'Telli dirençler krom-nikel tel sarılarak yapılır; yüksek gücü taşıyabilir.' },
  { t: 'direnc-turleri', q: 'Hassas ölçüm devrelerinde toleransı düşük olduğu için tercih edilen direnç hangisidir?', a: ['Metal film direnç', 'Karbon direnç', 'Reosta', 'PTC'], e: 'Metal film dirençlerin toleransı genelde %1 ve altındadır.' },
  { t: 'direnc-turleri', q: 'Gerilim yükselince direnci azalan ve cihazı ani yüksek gerilimden koruyan eleman hangisidir?', a: ['VDR (varistör)', 'PTC', 'LDR', 'Reosta'], e: 'VDR gerilime duyarlı dirençtir. Gerilim çok yükselince direnci hızla azalır, fazla gerilimi üstüne alır.' },
  { t: 'direnc-turleri', q: 'Üzerinde 103 yazan SMD direncin değeri kaçtır?', a: ['10 kΩ', '103 Ω', '1 kΩ', '103 kΩ'], e: 'İlk iki sayı 10, son sayı sıfır sayısıdır: 10 ve üç sıfır, 10 000 Ω = 10 kΩ.' },
  { t: 'direnc-turleri', q: 'Hangisi ortam etkili direnç değildir?', a: ['Potansiyometre', 'LDR', 'NTC', 'PTC'], e: 'Potansiyometre elle ayarlanan (ayarlı) dirençtir. LDR, NTC, PTC ortamdaki ışık ya da sıcaklıkla değişir.' },
  // renk kodu
  { t: 'renk-kodu', q: 'Kahverengi – Siyah – Turuncu – Altın renkli direncin değeri nedir?', a: ['10 kΩ', '1 kΩ', '100 kΩ', '103 Ω'], e: '1, 0, × 1000 → 10 × 1000 = 10 000 Ω = 10 kΩ, ±%5.' },
  { t: 'renk-kodu', q: 'Kırmızı – Kırmızı – Kahverengi – Altın renkli direncin değeri nedir?', a: ['220 Ω', '22 Ω', '2,2 kΩ', '221 Ω'], e: '2, 2, × 10 → 22 × 10 = 220 Ω.' },
  { t: 'renk-kodu', q: '4,7 kΩ değerindeki 4 bantlı direncin renkleri hangisidir (tolerans hariç)?', a: ['Sarı – Mor – Kırmızı', 'Sarı – Mor – Turuncu', 'Sarı – Mor – Kahverengi', 'Mor – Sarı – Kırmızı'], e: '4700 = 47 × 100 → Sarı (4), Mor (7), Kırmızı (× 100).' },
  { t: 'renk-kodu', q: '1 kΩ, ±%5 toleranslı bir direnç ölçülünce hangi değer kabul edilebilir aralıktadır?', a: ['980 Ω', '900 Ω', '1100 Ω', '1200 Ω'], e: '±%5 → 950 Ω ile 1050 Ω arası. 980 Ω bu aralıktadır.' },
  { t: 'renk-kodu', q: 'Dört bantlı dirençte altın renkli 4. bant neyi gösterir?', a: ['±%5 toleransı', '× 10 çarpanı', 'Direncin gücünü', '5 rakamını'], e: 'Altın 4. bantta ±%5 tolerans demektir. (3. bantta olsaydı × 0,1 çarpanı olurdu.)' },
  { t: 'renk-kodu', q: '5 bantlı dirençte Kahverengi – Siyah – Siyah – Kırmızı – Kahverengi değeri nedir?', a: ['10 kΩ, ±%1', '1 kΩ, ±%1', '100 kΩ, ±%2', '1002 Ω'], e: 'İlk üç bant rakam: 100. Kırmızı çarpan × 100 → 10 000 Ω = 10 kΩ. Kahverengi tolerans ±%1.' },
  // lcr
  { t: 'lcr', q: 'LCR metre hangi büyüklükleri ölçer?', a: ['Endüktans, kapasite ve direnç', 'Gerilim, akım ve direnç', 'Güç, frekans ve gerilim', 'Sıcaklık, ışık ve ses'], e: 'L (endüktans), C (kapasite), R (direnç).' },
  { t: 'lcr', q: 'Kondansatörü LCR metreyle ölçmeden önce ne yapılmalıdır?', a: ['Boşaltılmalıdır', 'Isıtılmalıdır', 'Devreye enerji verilmelidir', 'Ters bağlanmalıdır'], e: 'Dolu kondansatör ölçümü bozar ve cihaza zarar verebilir; önce boşaltılır.' },
  { t: 'lcr', q: 'Endüktansın birimi nedir?', a: ['Henri (H)', 'Farad (F)', 'Ohm (Ω)', 'Hertz (Hz)'], e: 'Bobinin endüktansı henri ile ölçülür; farad kapasitenin birimidir.' },
  { t: 'lcr', q: 'LCR metrede ölçüm yaparken eleman için hangisi doğrudur?', a: ['Devreden sökülü olmalıdır', 'Devrede enerji varken ölçülmelidir', 'Diğer elemanlarla paralel kalmalıdır', 'Uzun kablolarla bağlanmalıdır'], e: 'Devredeki diğer elemanlar ölçümü değiştirir; uzun kablolar da küçük değerleri bozar.' },
  // devrede ölçme
  { t: 'devre-olcme', q: 'Bir devredeki direncin değerini ölçmeden önce ne yapılmalıdır?', a: ['Devrenin enerjisi kesilmeli, direncin en az bir ucu ayrılmalıdır', 'Devreye enerji verilmelidir', 'Multimetre akım kademesine alınmalıdır', 'Kırmızı prob 10A soketine takılmalıdır'], e: 'Direnç ölçümü enerjisiz yapılır; paralel yollar ölçümü bozmasın diye eleman devreden ayrılır.' },
  { t: 'devre-olcme', q: 'Seri bağlı iki dirençten R1 üzerinde 4 V, R2 üzerinde 7,9 V ölçüldü. Kaynak gerilimi yaklaşık kaçtır?', a: ['11,9 V', '3,9 V', '7,9 V', '31,6 V'], e: 'Kirchhoff Gerilimler Yasası: seri devrede gerilimler toplamı kaynağa eşittir: 4 + 7,9 = 11,9 V.' },
  { t: 'devre-olcme', q: 'Paralel üç kolun akımları 2 mA, 3 mA ve 5 mA ölçüldü. Ana koldan geçen akım kaçtır?', a: ['10 mA', '5 mA', '30 mA', '2 mA'], e: 'Kirchhoff Akımlar Yasası: kol akımlarının toplamı ana akıma eşittir: 2 + 3 + 5 = 10 mA.' },
  { t: 'devre-olcme', q: 'Gerilim ölçerken problar ters bağlanırsa dijital multimetre ne gösterir?', a: ['Değeri eksi (−) işaretiyle gösterir', 'Bozulur', 'OL yazar', 'Sıfır gösterir'], e: 'Dijital multimetreler ters bağlantıda değerin önüne eksi işareti koyar.' },
  { t: 'devre-olcme', q: '9 V kaynağa 1 kΩ ve 2 kΩ seri bağlı. 2 kΩ üzerinde ölçülmesi beklenen gerilim kaçtır?', a: ['6 V', '3 V', '4,5 V', '9 V'], e: 'I = 9 / 3 kΩ = 3 mA → V = 3 mA × 2 kΩ = 6 V.' },
];

// Ohm sayfası da aynı çizimleri kullanır
export { bigRes, byK, byD, multColor, RES_DEFS, RK_DEFS, RK_PIC, RK_SYM, RK_BODY, svg, label, zigH, mountTabs, mountMcq, mountBoardMeter, BOARD_METER_HTML };
