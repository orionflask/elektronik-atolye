// Geniş breadboard çizimi (Uygulama 14–16). Parçalar bb-parca.js'ten gelir
import { tw } from './topics-sim.js';
import { gos } from './topics-yedi.js';

const RED = '#d32f2f', SY = '#263238', INK = '#1f2a30', PB = 14, BX = (c) => 24 + (c - 0.5) * PB;
const RY = { 'ust+': 26, 'ust-': 40, a: 66, b: 82, c: 98, d: 114, e: 130, f: 178, g: 194, h: 210, i: 226, j: 242, 'alt+': 268, 'alt-': 282 };
const koyu = (c, w) => `stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" fill="none"`, SARI = '#ffd54a';
const BANT = { '330 Ω': ['#ef6c00', '#ef6c00', '#6d3b1d', '#c9a227'], '10 kΩ': ['#6d3b1d', '#222', '#ef6c00', '#c9a227'], '68 kΩ': ['#1565c0', '#8a8f93', '#ef6c00', '#c9a227'] };
const nok = (h) => { const m = h.match(/^(ust[+-]|alt[+-]|[a-j])(\d+)$/); return [BX(+m[2]), RY[m[1]]]; };
const direnc = (x, y, d, dik) => `<g transform="translate(${x} ${y})${dik ? ' rotate(90)' : ''}"><rect x="-13" y="-5" width="26" height="10" rx="4" fill="#e3c48f" stroke="#8a6d3b" stroke-width=".8"/>${BANT[d].map((k, j) => `<rect x="${-9.5 + j * 5 + (j > 2 ? 1 : 0)}" y="-5" width="2.6" height="10" fill="${k}"/>`).join('')}</g>`;
const et = (x, y, t0, c = INK) => { const cz = t0 === 'Q̅', t = cz ? 'Q' : t0, w = t.length * 6 + 7; return `${''}<rect x="${x - w / 2}" y="${y - 6.5}" width="${w}" height="13" rx="3" fill="#fff" opacity=".93"/>${tw(x, y + 4.2, t, t.length < 3 ? 13 : 10.5, c)}${cz ? `<path d="M${x - 5} ${y - 7}H${x + 5}" stroke="${c}" stroke-width="1.8"/>` : ''}`; };
// i: bu adıma kadar, i0..i arası parlak; win: [ilk sütun, son sütun]; bas: basılı buton
export function genis(D, o = {}) {
  const i = o.i ?? 99, i0 = o.i0 ?? i, { n, P } = D, yeni = (q) => q.s >= i0 && q.s <= i, [c0, c1] = o.win || [1, n], solda = c0 <= 1, sagda = c1 >= n;
  const vx = solda ? 0 : BX(c0) - 26, vw = (sagda ? BX(n) + 40 : BX(c1) + 12) - vx, W = BX(n) + 40, lx = solda ? 12 : vx + 9, ic = (c) => solda || BX(c) > vx + 19;
  const par = P.filter((q) => q.s <= i);
  let s = `<rect width="${W}" height="298" rx="9" fill="#fff"/><rect x="2" y="14" width="${W - 4}" height="282" rx="9" fill="#f7f4ec" stroke="#cfc8b8" stroke-width="1.5"/><rect x="3" y="146" width="${W - 6}" height="16" fill="#e2dccd"/>`;
  s += [['ust+', RED], ['ust-', '#1565c0'], ['alt+', RED], ['alt-', '#1565c0']].map(([r, c]) => `<path d="M22 ${RY[r] + (r[3] === '+' ? -7 : 7)}H${BX(n) + 6}" stroke="${c}" stroke-width="1.3"/>`).join('');
  for (let c = 1; c <= n; c++) for (const r in RY) if ((r.length < 2 || c % 6) && ic(c)) s += `<rect x="${BX(c) - 2.2}" y="${RY[r] - 2.2}" width="4.4" height="4.4" rx="1" fill="#77736a"/>`;
  s += [...'abcdefghij'].map((r) => tw(lx, RY[r] + 3.5, r, 10, '#6b665b')).join('');
  const isik = (q, x) => (yeni(q) ? x : '');
  const kablo = (q) => {
    const N = [nok(q.a), ...(q.via || []).map(([c, r]) => [BX(c), RY[r] ?? r]), nok(q.b)].filter(([x, y], k, L) => !k || Math.hypot(x - L[k - 1][0], y - L[k - 1][1]) > 0.5);
    const d = N.map(([x, y], k) => { if (!k) return `M${x} ${y}`; if (k === N.length - 1) return `L${x} ${y}`; const kk = ([a, b]) => { const L = Math.hypot(a - x, b - y) || 1, t = Math.min(4, L / 2); return `${x + ((a - x) / L) * t} ${y + ((b - y) / L) * t}`; }; return `L${kk(N[k - 1])}Q${x} ${y} ${kk(N[k + 1])}`; }).join('');
    const sol = !yeni(q) && o.soluk && q.s <= o.soluk;
    let r = '';
    if (q.rb) { const [cx, cy, dik] = [BX(q.rb[0]), q.rb[1], q.rb[2]]; r = direnc(cx, cy, '330 Ω', dik); }
    return `<g ${sol ? 'opacity=".4"' : ''}>${isik(q, `<path d="${d}" ${koyu(SARI, 8.5)} opacity=".75"/>`)}<path d="${d}" ${koyu('#fff', 4.8)}/><path d="${d}" ${koyu(q.c, 3.2)}/>${[N[0], N.at(-1)].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.8" fill="${q.c}" stroke="#fff" stroke-width=".7"/>`).join('')}${r}</g>`;
  };
  const C = {
    ic: (q) => {
      const k = q.uc / 2, x0 = BX(q.col) - 7, x1 = BX(q.col + k - 1) + 7, L = Array.from({ length: k }, (_, j) => j);
      return `${isik(q, `<rect x="${x0 - 3}" y="133" width="${x1 - x0 + 6}" height="42" rx="5" fill="${SARI}"/>`)}${L.map((j) => `<rect x="${BX(q.col + j) - 2.6}" y="127" width="5.2" height="11" fill="#b8c0c5" stroke="#6f7a80" stroke-width=".7"/><rect x="${BX(q.col + j) - 2.6}" y="170" width="5.2" height="11" fill="#b8c0c5" stroke="#6f7a80" stroke-width=".7"/>`).join('')}<rect x="${x0}" y="136" width="${x1 - x0}" height="36" rx="2.5" fill="#2b3035"/><path d="M${x0} 149A5 5 0 0 1 ${x0} 159Z" fill="#8f999f"/>${tw((x0 + x1) / 2, 157.5, q.no, 10, '#ffd98a')}${L.map((j) => tw(BX(q.col + j), 146, q.uc - j, 9.5, '#fff') + tw(BX(q.col + j), 169.5, j + 1, 9.5, '#fff')).join('')}`;
    },
    gos: (q) => {
      const g0 = BX(q.col) - 9, gw = 4 * PB + 18, ya = (L, y) => L.map((t, k) => tw(BX(q.col + k), y, t, 10, t === '+' ? '#ff8a80' : '#fff')).join('');
      return `${isik(q, `<rect x="${g0 - 3}" y="116" width="${gw + 6}" height="92" rx="6" fill="${SARI}"/>`)}${[0, 1, 2, 3, 4].map((k) => `<rect x="${BX(q.col + k) - 2.4}" y="112" width="4.8" height="12" fill="#b8c0c5"/><rect x="${BX(q.col + k) - 2.4}" y="200" width="4.8" height="12" fill="#b8c0c5"/>`).join('')}<rect x="${g0}" y="119" width="${gw}" height="86" rx="4" fill="#22292e"/>${gos(g0 + gw / 2 - 14, 138, 0.48, '', { govde: 0 })}${ya(['g', 'f', '+', 'a', 'b'], 129)}${ya(['e', 'd', '+', 'c', '.'], 202)}`;
    },
    btn: (q) => {
      const x0 = BX(q.col) - 7, x1 = BX(q.col + 2) + 7, m = (x0 + x1) / 2, c = q.ad === 'S' ? '#1565c0' : '#c79100';
      return `${isik(q, `<rect x="${x0 - 3}" y="131" width="${x1 - x0 + 6}" height="46" rx="6" fill="${SARI}"/>`)}${[q.col, q.col + 2].map((k) => `<rect x="${BX(k) - 2.4}" y="127" width="4.8" height="54" fill="#b8c0c5" stroke="#6f7a80" stroke-width=".6"/>`).join('')}<rect x="${x0}" y="134" width="${x1 - x0}" height="40" rx="4" fill="#4a5359" stroke="#20262a"/><circle cx="${m}" cy="154" r="13.5" fill="${c}" stroke="#fff" stroke-width="1.2"/>${tw(m, 159.5, q.ad, 15, '#fff')}`;
    },
    r: (q) => {
      const [xa, ya] = nok(q.a), [xb, yb] = nok(q.b), dik = xa === xb, mx = (xa + xb) / 2, my = (ya + yb) / 2, d = `M${xa} ${ya}L${xb} ${yb}`;
      return `${isik(q, `<path d="${d}" ${koyu(SARI, 15)} opacity=".75"/>`)}<path d="${d}" stroke="#8d969b" stroke-width="2.2"/>${direnc(mx, my, q.d, dik)}${dik ? et(mx + (q.pu ? -25 : 25), my + 6, q.d) : et(mx, my + (my < 154 ? -13 : 13), q.d)}`;
    },
    led: (q) => {
      const [xa, y] = nok(q.an), [xk] = nok(q.ka), m = (xa + xk) / 2, u = y < 154, cy = u ? y + 24 : y - 24;
      return `${isik(q, `<circle cx="${m}" cy="${cy}" r="14.5" fill="${SARI}"/>`)}<path d="M${xa} ${y}V${cy}M${xk} ${y}V${cy}" stroke="#8d969b" stroke-width="2.2"/><circle cx="${m}" cy="${cy}" r="11" fill="#e06a60" stroke="#7a2d27" stroke-width="1.5"/><path d="M${m + 8.6} ${cy - 7}V${cy + 7}" stroke="#7a2d27" stroke-width="2.6"/>${tw(m - 3, cy + 4, '+', 12, '#fff')}${et(m + 26, cy, q.ad)}`;
    },
    kon: (q) => {
      const [xa, y] = nok(q.a), [xb] = nok(q.b), m = (xa + xb) / 2;
      return `${isik(q, `<circle cx="${m}" cy="${y}" r="19" fill="${SARI}"/>`)}<circle cx="${m}" cy="${y}" r="15.5" fill="#2f4a78" stroke="#1c2d4a" stroke-width="1.2"/><path d="M${m + 7} ${y - 13.8}A15.5 15.5 0 0 1 ${m + 7} ${y + 13.8}Z" fill="#dfe5ec"/>${tw(m - 6, y + 5, '+', 14, '#fff')}${tw(m + 11, y + 4, '−', 12, '#1c2d4a')}${et(m + 38, y + 1, q.d)}`;
    },
  };
  const cz = (t) => par.filter((q) => q.t === t).map(C[t]).join('');
  if (i >= 1 || o.kay) {
    const son = n % 6 ? n : n - 1, isk = i0 <= 1 && i >= 1 && !o.kay, h1 = (a, b, x, c) => { const d = `M${BX(son)} ${RY[a]}H${x}V${RY[b]}H${BX(son)}`; return `${isk ? `<path d="${d}" ${koyu(SARI, 8)} opacity=".75"/>` : ''}<path d="${d}" ${koyu(c, 3)}/>`; };
    s += h1('ust+', 'alt+', BX(n) + 14, RED) + h1('ust-', 'alt-', BX(n) + 23, SY);
    s += [[D.kay[0], 'ust+', RED], [D.kay[1], 'ust-', SY]].map(([c, r, k]) => `<path d="M${BX(c)} 5V${RY[r]}" ${koyu(k, 3.2)}/><circle cx="${BX(c)}" cy="${RY[r]}" r="2.8" fill="${k}"/>`).join('') + tw(BX(D.kay[0]) - 6, 12, '+5 V', 12, RED, 'end') + tw(BX(D.kay[1]) + 6, 12, 'GND', 12, SY, 'start');
  }
  s += cz('ic') + cz('gos') + cz('btn') + par.filter((q) => q.t === 'w').map(kablo).join('') + cz('r') + cz('kon') + cz('led');
  return `<svg class="fy-bb" viewBox="${vx} 0 ${vw} 298" role="img" aria-label="${o.ad || 'Breadboard üzerinde devre'}">${s}</svg>`;
}
