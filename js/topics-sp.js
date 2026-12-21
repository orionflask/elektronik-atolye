// Seri ve paralel devreler: koparılabilen canlı devreler, sadeleştirme ve sorular
import { $, $$, si, num } from './util.js';
import { RES_DEFS, svg, label, zigH, mountTabs } from './topics-b6.js';
import { resAt, box, readAns } from './topics-ohm.js';

const CV = 'var(--bad)', CI = '#3a8bd0', CR = 'var(--copper)';
const E = 12;                                   // kaynak gerilimi
const RT = 'R<sub>T</sub>';
const fr = (a, b) => `<span class="fr"><i>${a}</i><i>${b}</i></span>`;
const par = (a, b) => (a * b) / (a + b);
const ohm = (r) => si(r, 'Ω');
const col = (s, c) => `<b style="color:${c}">${s}</b>`;
const row = (s) => `<div class="oh-f oh-one">${s}</div>`;
const n4 = (x) => num(x, 4).replace(/\./g, '');

/* ---------- Canlı devreler ---------- */
const wire = (d) => `<path d="${d}" stroke="#59646b" stroke-width="9" stroke-linejoin="round"/>`;
const flow = (d, k) => `<path data-f="${k}" d="${d}" stroke="#ffd54a" stroke-width="6" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="0 18"/>`;
const SRC = (y) => `${box(46, y, 80, 66, 'Güç kaynağı', 'x', '#e8edef').replace('id="x"', '').replace('></text>', `>${E} V</text>`)}
  <circle cx="46" cy="${y - 36}" r="6" fill="#d93025"/><text x="62" y="${y - 38}" font-size="15" font-weight="800" fill="${CV}" text-anchor="middle">+</text>
  <circle cx="46" cy="${y + 36}" r="6" fill="#2b2b2b" stroke="#8b979d"/><text x="62" y="${y + 50}" font-size="15" font-weight="800" fill="currentColor" text-anchor="middle">−</text>`;
const tx = (x, y, s, c, an = 'middle', z = 15) => `<text x="${x}" y="${y}" font-size="${z}" font-weight="800" fill="${c}" text-anchor="${an}">${s}</text>`;
const cut = (x, y, v) => `<path d="${v ? `M${x} ${y - 17}V${y + 17}` : `M${x - 17} ${y}H${x + 17}`}" stroke="var(--card)" stroke-width="13"/><path d="M${x - 9} ${y - 9}L${x + 9} ${y + 9}M${x + 9} ${y - 9}L${x - 9} ${y + 9}" stroke="${CV}" stroke-width="5" stroke-linecap="round"/>`;

const LIVE = {
  seri: {
    steps: [100, 200, 300, 400, 500, 600], r: [100, 200, 300], k: 1700,
    ask: 'Dirençler uç uca bağlıdır, akımın gidebileceği <b>tek yol</b> vardır.',
    solve(r, off) {
      const open = off.some(Boolean), sum = r[0] + r[1] + r[2], i = open ? 0 : E / sum;
      return { open, i: [i], sum, v: r.map((x) => i * x) };
    },
    draw(r, off, s) {
      const X = [108, 182, 256], d = 'M46 98V40H296V186H46V134';
      return `<svg class="oh-sc" viewBox="0 0 310 224" fill="none">${wire(d)}${flow(d, 0)}${SRC(116)}${box(178, 186, 84, 66, 'Ampermetre', 'x', '#e8edef').replace('id="x"', '').replace('></text>', `>${si(s.i[0], 'A')}</text>`)}
        ${X.map((x, i) => `<g data-r="${i}" role="button" tabindex="0" aria-label="R${i + 1} ${off[i] ? 'kopuk, bağla' : 'kopar'}">${off[i] ? cut(x, 40) : resAt(r[i], x, 40, 74)}
          ${tx(x, 18, ohm(r[i]), CR)}${tx(x, 74, off[i] ? 'kopuk' : `${num(s.v[i])} V`, CV)}${tx(x, 92, `R${i + 1}`, 'var(--muted)', 'middle', 12)}<rect x="${x - 36}" y="2" width="72" height="96" fill="transparent"/></g>`).join('')}</svg>`;
    },
    out: (r, s) => (s.open ? row(`${col('I', CI)} = <b>0 A</b>`) : `${row(`${RT} = R1 + R2 + R3`)}${row(`${RT} = ${r.join(' + ')} = <b>${ohm(s.sum)}</b>`)}
      <div class="oh-f oh-one sp-w">${col('I', CI)} = ${fr(col('V', CV), RT)} = ${fr(E, n4(s.sum))} = ${n4(s.i[0])} A <span>= <b>${si(s.i[0], 'A').replace(' ', ' ')}</b></span></div>
      <div class="sp-l">${s.v.map((v, i) => row(`${col(`V${i + 1}`, CV)} = ${n4(s.i[0])} × ${r[i]} = <b>${num(v)} V</b>`)).join('')}</div>
      ${row(`${s.v.map((v) => num(v)).join(' + ')} = <b>${E} V</b>`)}`),
    msg: (s) => (s.open ? '<b>Tek yol koptu</b> → akım duruyor → bütün devre <b>çalışmaz</b>.' : 'Hepsinden <b>aynı akım</b> geçer. Büyük dirençte <b>büyük gerilim</b> düşer.'),
  },
  par: {
    steps: [100, 200, 300, 400, 600, 1200], r: [200, 300, 600], k: 900,
    ask: 'Dirençlerin uçları aynı iki noktaya bağlıdır, akım <b>kollara ayrılır</b>.',
    solve(r, off) {
      const i = r.map((x, k) => (off[k] ? 0 : E / x)), t = i[0] + i[1] + i[2];
      return { open: off.some(Boolean), all: t === 0, t, c: i, i: [t, i[1] + i[2], i[2], ...i, i[1] + i[2], i[2]], sum: t ? E / t : 0 };
    },
    draw(r, off, s) {
      const X = [112, 190, 268], T = 34, B = 206;
      const p = [`M${X[0]} ${B}H46V156M46 84V${T}H${X[0]}`, `M${X[0]} ${T}H${X[1]}`, `M${X[1]} ${T}H${X[2]}`, ...X.map((x) => `M${x} ${T}V${B}`), `M${X[1]} ${B}H${X[0]}`, `M${X[2]} ${B}H${X[1]}`];
      return `<svg class="oh-sc" viewBox="0 0 336 220" fill="none">${p.map(wire).join('')}${p.map((d, k) => flow(d, k)).join('')}${SRC(120)}
        ${X.map((x) => [T, B].map((y) => `<circle cx="${x}" cy="${y}" r="7" fill="#59646b"/>`).join('')).join('')}
        ${tx(80, 20, si(s.t, 'A'), CI, 'middle', 14)}
        ${X.map((x, i) => `<g data-r="${i}" role="button" tabindex="0" aria-label="R${i + 1} ${off[i] ? 'kopuk, bağla' : 'kopar'}">${off[i] ? cut(x, 120, true) : `<g transform="rotate(90 ${x} 120)">${resAt(r[i], x, 120, 88)}</g>`}
          ${tx(x + 16, 108, ohm(r[i]), CR, 'start', 12.5)}${tx(x + 16, 126, off[i] ? 'kopuk' : si(s.c[i], 'A'), off[i] ? CV : CI, 'start', 12.5)}${tx(x + 16, 142, `R${i + 1}`, 'var(--muted)', 'start', 11.5)}<rect x="${x - 18}" y="60" width="70" height="120" fill="transparent"/></g>`).join('')}</svg>`;
    },
    out: (r, s, off) => (s.all ? row(`${col('I', CI)} = <b>0 A</b>`) : `<div class="sp-l">${s.c.map((x, i) => (off[i] ? '' : row(`${col(`I${i + 1}`, CI)} = ${fr(E, n4(r[i]))} = ${n4(x)} A = <b>${si(x, 'A')}</b>`))).join('')}</div>
      ${row(`${col('I', CI)} = ${s.c.filter((_, i) => !off[i]).map((x) => num(x * 1000)).join(' + ')} = <b>${num(s.t * 1000)} mA</b>`)}
      ${row(`${RT} = ${fr(col('V', CV), col('I', CI))} = ${fr(E, n4(s.t))} = <b>${ohm(s.sum)}</b>`)}`),
    msg: (s) => (s.all ? 'Bütün kollar koptu, akım yok.' : s.open ? 'Yalnız <b>o kol durdu</b>, öbürleri aynı akımla çalışıyor.' : `Hepsinin uçlarında <b>${E} V</b> var. Küçük dirençten <b>büyük akım</b> geçer.`),
  },
};

function mountLive(P, L) {
  const r = [...L.r], off = [false, false, false];
  let s;
  P.innerHTML = `<p>${L.ask}</p><div class="card ev-card"><div data-o="d"></div>
    <div class="note ev-msg oh-m2" data-o="m" aria-live="polite"></div>
    <div class="sp-st">${r.map((_, i) => `<div><small>R${i + 1}</small><span><button class="btn ghost" data-s="${i}" data-d="-1" aria-label="R${i + 1} azalt">−</button><button class="btn ghost" data-s="${i}" data-d="1" aria-label="R${i + 1} artır">+</button></span></div>`).join('')}</div>
    <p class="sp-tip">Koparmak için dirence <b>dokun</b>.</p>
    <div data-o="f"></div></div>`;
  const o = (k) => $(`[data-o=${k}]`, P);
  const at = {};
  const place = (p) => p.setAttribute('stroke-dashoffset', (-(at[p.dataset.f] || 0)).toFixed(2));
  const upd = (focus) => {
    s = L.solve(r, off);
    o('d').innerHTML = L.draw(r, off, s);
    o('f').innerHTML = L.out(r, s, off);
    const m = L.msg(s);
    if (o('m').innerHTML !== m) o('m').innerHTML = m;
    $$('[data-f]', P).forEach((p) => { place(p); p.style.opacity = s.i[+p.dataset.f] ? 1 : 0; });
    $$('[data-s]', P).forEach((b) => { b.disabled = L.steps[L.steps.indexOf(r[+b.dataset.s]) + +b.dataset.d] === undefined; });
    $$('[data-r]', P).forEach((g) => {
      const flip = (key) => { off[+g.dataset.r] = !off[+g.dataset.r]; upd(key ? g.dataset.r : null); };
      g.addEventListener('click', () => flip());
      g.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); flip(true); } });
    });
    if (focus != null) $(`[data-r="${focus}"]`, P).focus();
  };
  $$('[data-s]', P).forEach((b) => b.addEventListener('click', () => {
    const i = +b.dataset.s;
    r[i] = L.steps[L.steps.indexOf(r[i]) + +b.dataset.d];
    upd();
  }));
  upd();
  let last = performance.now();
  const tick = (now) => {
    if (!P.isConnected) return;
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    if (P.offsetParent) {
      $$('[data-f]', P).forEach((p) => {
        const k = p.dataset.f, i = s.i[+k];
        if (i) { at[k] = ((at[k] || 0) + (4 + i * L.k) * dt) % 18; place(p); }
      });
    }
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

/* ---------- Şema: seri dizilen parçalar; parça = {t, n} direnç ya da {p: [[..],[..]]} paralel ---------- */
const W1 = 60, GAP = 16;
function sch(blocks, aria) {
  const chain = (a) => a.length * W1 + (a.length - 1) * GAP;
  const wid = (b) => (b.p ? Math.max(...b.p.map(chain)) + 36 : W1);
  const sum = blocks.reduce((a, b) => a + wid(b), 0), In = Math.max(244, sum + 10 * (blocks.length + 1)), X1 = 46 + In;
  const gap = (In - sum) / (blocks.length + 1);
  let x = 46, d = 'M46 78V50', out = '';
  const dash = (x0, y0, w, h) => `<rect x="${x0}" y="${y0}" width="${w}" height="${h}" rx="10" stroke="var(--accent)" stroke-width="2" stroke-dasharray="6 6"/>`;
  const res = (a, x0, y, up) => {
    out += `<g style="color:${a.n ? 'var(--accent)' : 'inherit'}"><path d="${zigH(x0, y)}" stroke-width="${a.n ? 3.2 : 2.2}"/></g><g style="color:${a.n ? 'var(--accent)' : CR}">${label(x0 + 30, up ? y - 14 : y + 24, a.t, 13)}</g>`;
  };
  blocks.forEach((b) => {
    x += gap;
    const w = wid(b);
    d += `H${x}`;
    if (b.p) {
      b.p.forEach((a, k) => {
        const y = k ? 76 : 24, c = chain(a);
        let q = x + (w - c) / 2;
        d += `M${x} 50V${y}H${q}`;
        a.forEach((e, i) => { res(e, q, y, !k); q += W1; d += `M${q} ${y}`; if (i < a.length - 1) { q += GAP; d += `H${q}`; } });
        d += `H${x + w}V50`;
        if (a.hi) out += dash(x + (w - c) / 2 - 7, y - 31, c + 14, 43);
      });
      out += [x, x + w].map((c) => `<circle cx="${c}" cy="50" r="3.600" fill="currentColor" stroke="none"/>`).join('');
      if (b.hi) out += dash(x - 8, -6, w + 16, 112);
    } else { res(b, x, 50, true); }
    x += w;
    d += `M${x} 50`;
  });
  if (blocks.hi) out += dash(58, 22, In - 24, 44);
  d += `H${X1}V132H46V88`;
  return `<div class="figure">${svg(In > 244 ? `16 -10 ${X1 - 10} 150` : '0 -10 310 150', `<path d="${d}"/><path d="M30 78H62M38 88H54" stroke-width="3"/>${label(24, 74, '+', 14)}${out}`, ` role="img" aria-label="${aria}"`)}</div>`;
}

/* ---------- Sadeleştirme: devreyi adım adım tek dirence indirir ----------
   Devre = seri parçalar; parça = {v, t} direnç ya da {p: [kol, kol]}; kol = seri direnç dizisi */
const pl = (x) => num(x, 6).replace(/\./g, '');
const nm = (e) => (e.r ? `R${e.r}` : ohm4(e.v));
const ohm4 = (v) => si(v, 'Ω', 4);
const sumS = (a) => `${a.map(pl).join(' + ')} = <b>${pl(a.reduce((x, y) => x + y, 0))} Ω</b>`;
const parS = (a, b) => (a === b ? `${fr(pl(a), 2)} = <b>${pl(a / 2)} Ω</b>` : `${fr(`${pl(a)} × ${pl(b)}`, `${pl(a)} + ${pl(b)}`)} = <b>${pl(par(a, b))} Ω</b>`);
const build = (shape, v) => { let n = 0; const one = () => ({ r: n + 1, v: v[n], t: `R${n + 1} ${ohm4(v[n++])}` }); return shape.map((b) => (b === 1 ? one() : { p: b.map((c) => Array.from({ length: c }, one)) })); };
const made = (v) => ({ v, t: ohm4(v), n: true });
const old = (e) => ({ ...e, n: false });
const list = (a) => (a.length > 2 ? `${a.slice(0, -1).map(nm).join(', ')} ve ${nm(a.at(-1))}` : a.map(nm).join(' ile '));
function reduce(blocks) {
  const out = [];
  let b = blocks;
  for (;;) {
    const copy = () => b.map((x) => (x.p ? { p: x.p.map((c) => c.map(old)) } : old(x)));
    const next = copy(), view = b.map((x) => (x.p ? { p: x.p.map((c) => [...c]) } : x));
    const iB = b.findIndex((x) => x.p && x.p.some((c) => c.length > 1)), iP = b.findIndex((x) => x.p);
    if (iB >= 0) {
      const k = b[iB].p.findIndex((c) => c.length > 1), c = b[iB].p[k];
      view[iB].p[k].hi = true;
      next[iB].p[k] = [made(c.reduce((x, e) => x + e.v, 0))];
      out.push({ view, go: `${list(c)} seri`, c: `<b>Seri:</b> ${sumS(c.map((e) => e.v))}` });
    } else if (iP >= 0) {
      const [[x], [y]] = b[iP].p;
      view[iP].hi = true;
      next[iP] = made(par(x.v, y.v));
      out.push({ view, go: `${list([x, y])} paralel`, c: `<b>Paralel:</b> ${parS(x.v, y.v)}` });
    } else if (b.length > 1) {
      view.hi = true;
      out.push({ view, go: `${list(b)} seri`, c: `<b>Seri:</b> ${sumS(b.map((e) => e.v))}` });
      b = [made(b.reduce((x, e) => x + e.v, 0))];
      continue;
    } else { return { steps: out, end: view, r: b[0].v }; }
    b = next;
  }
}
const say = (blocks) => blocks.map((x) => (x.p ? `(${x.p.map((c) => c.map((e) => e.t).join(' + ')).join(' paralel ')})` : x.t)).join(' + ');

/* ---------- Karışık: 3 dirençten 5 dirence ---------- */
const MIX = [
  [[1, [1, 1]], [100, 300, 600]],
  [[[2, 1]], [100, 200, 600]],
  [[1, [1, 1], 1], [100, 300, 600, 200]],
  [[1, [2, 1]], [100, 100, 300, 400]],
  [[1, [1, 1], [1, 1]], [100, 300, 600, 400, 400]],
  [[1, [2, 2]], [100, 100, 200, 200, 400]],
].map(([shape, v]) => ({ n: v.length, ...reduce(build(shape, v)) }));
function mountMix(P) {
  let m = 0, k = 0;
  const draw = () => {
    const M = MIX[m], S = M.steps, end = k === S.length;
    P.innerHTML = `<p>Bütün dirençlerin yerine geçen tek dirence <b>eşdeğer direnç (${RT})</b> denir. Karışık devrede adım adım bulunur.</p>
      <div class="sp-no" role="group" aria-label="Örnek seç">${MIX.map((x, i) => `<button class="chip ${i === m ? 'on' : ''}" data-m="${i}" aria-label="Örnek ${i + 1}, ${x.n} dirençli">${i + 1}</button>`).join('')}</div>
      <div class="q-meta"><span>Örnek ${m + 1}: ${M.n} dirençli devre</span></div>
      ${sch(end ? M.end : S[k].view, `Örnek ${m + 1}, adım ${k + 1}: ${say(end ? M.end : S[k].view)}`)}
      ${k ? `<ol class="oh-st sp-ol">${S.slice(0, k).map((x) => `<li>${x.c}</li>`).join('')}</ol>` : ''}
      <div class="note ev-msg sp-go" aria-live="polite">${end ? `Bitti. Kaynak artık tek bir <b>${ohm4(M.r)}</b> direnç görüyor.` : `${k ? 'Şimdi' : 'Önce'} kesik çizginin içi: ${S[k].go}.`}</div>
      <div class="btn-row"><button class="btn ghost" data-a="back" ${k ? '' : 'disabled'}>Geri</button>${end ? `<button class="btn" data-a="other">${m < MIX.length - 1 ? 'Sonraki örnek' : 'Başa dön'}</button>` : '<button class="btn" data-a="go">Sadeleştir</button>'}</div>`;
    $$('[data-m]', P).forEach((b) => b.addEventListener('click', () => { m = +b.dataset.m; k = 0; draw(); }));
    const on = (a, f) => $(`[data-a=${a}]`, P)?.addEventListener('click', () => { f(); draw(); });
    on('back', () => { k--; });
    on('go', () => { k++; });
    on('other', () => { m = (m + 1) % MIX.length; k = 0; });
  };
  draw();
}

/* ---------- Çöz ---------- */
const VALS = [100, 120, 150, 180, 200, 220, 300, 330, 400, 470, 600, 900, 1000, 1200];
const any = (a) => a[Math.floor(Math.random() * a.length)];
// Kolaydan zora: 2 dirençten 5 dirence
const LEVELS = [[[1, 1]], [[[1, 1]]], [[1, [1, 1]]], [[[2, 1]]], [[1, [1, 1], 1]], [[1, [2, 1]], [[1, 1], [1, 1]]], [[1, [1, 1], [1, 1]]], [[1, [2, 2]], [[2, 2], 1]]];
// Her ara sonucu 10'un katı çıkan rastgele değerler
function make(shape) {
  const n = shape.reduce((a, b) => a + (b === 1 ? 1 : b.reduce((x, y) => x + y, 0)), 0);
  for (;;) {
    const v = Array.from({ length: n }, () => any(VALS)), blocks = build(shape, v), z = reduce(blocks);
    const ok = blocks.every((b) => !b.p || par(...b.p.map((c) => c.reduce((x, e) => x + e.v, 0))) % 10 === 0);
    if (!ok || new Set(v).size < Math.min(n, 3)) continue;
    const h = shape.length > 1 && !shape.some((b) => b !== 1) ? 'Tek yol var, dirençler <b>seri</b>: topla.'
      : z.steps.length === 1 ? 'Akım iki kola ayrılıyor, dirençler <b>paralel</b>: çarpım bölü toplam.'
        : `Önce <b>${z.steps[0].go}</b>, sonra kalanları sadeleştir.`;
    return { v, a: z.r, s: blocks, st: z.steps.map((x) => (z.steps.length > 1 ? `${x.go}:<br>${x.c.replace(/^<b>.*?<\/b> /, '')}` : x.c)), h, seri: shape.every((b) => b === 1) };
  }
}
function mountSolve(P) {
  let total = 0, right = 0, n = 0, last = '', kind = -1;
  const next = () => {
    // İlk sekiz soru 2 dirençten 5 dirence çıkar; sonrası karışık
    let q;
    const k = n < LEVELS.length ? n : any(LEVELS.map((_, i) => i).filter((i) => i !== kind));
    kind = k; n++;
    do { q = make(any(LEVELS[k])); } while (String(q.v) === last);
    last = String(q.v);
    P.innerHTML = `<div class="q-meta"><span>Eşdeğer direnci bul (${q.v.length} direnç)</span><span>${total ? `${total} sorudan ${right} doğru` : ''}</span></div>
      ${sch(q.s, say(q.s))}
      <form class="oh-form"><label class="lbl" for="spIn"><b>${RT}</b> = ?</label><span class="ui"><input id="spIn" type="text" inputmode="decimal" autocomplete="off" placeholder="Sonucu yaz"><select aria-label="Birim"><option>Ω</option><option>kΩ</option></select></span>
        <div class="btn-row" style="margin-top:10px"><button type="button" class="btn ghost" data-a="sol">Çözümü göster</button><button class="btn">Kontrol et</button></div></form><div data-fb aria-live="polite"></div>`;
    const fb = $('[data-fb]', P);
    const end = (ok) => {
      total++; if (ok) right++;
      $('form', P).remove();
      fb.innerHTML = `<div class="${ok ? 'note' : 'example'} oh-end"><b>${ok ? `Doğru! ${ohm4(q.a)}` : `Çözüm: ${si(q.a, 'Ω', 4)}`}</b><ol class="oh-st">${q.st.map((x) => `<li>${x}</li>`).join('')}</ol></div><button class="btn block" data-a="next">Yeni soru</button>`;
      $('[data-a=next]', fb).addEventListener('click', next);
      $('button', fb).scrollIntoView({ block: 'nearest' });
    };
    $('[data-a=sol]', P).addEventListener('click', () => end(false));
    $('form', P).addEventListener('submit', (e) => {
      e.preventDefault();
      const u = $('select', P).value === 'kΩ' ? 1e3 : 1, a = readAns($('input', P).value).map((x) => x * u);
      const is = (v) => a.some((x) => Math.abs(x - v) <= v * 0.006);
      if (!a.length) { fb.innerHTML = '<div class="warn"><b>Bir sayı yaz</b>Örnek: 470</div>'; return; }
      if (is(q.a)) { document.activeElement?.blur(); end(true); return; }
      const all = q.v.reduce((x, y) => x + y, 0);
      fb.innerHTML = `<div class="warn hs-fb"><b>Olmadı</b><span>${is(q.a * 1e3) || is(q.a / 1e3) ? 'Rakamlar doğru, <b>birimi</b> kontrol et: 1 kΩ = 1000 Ω.' : !q.seri && is(all) ? `Hepsini topladın, bu yalnız seri devrede olur. ${q.h}` : q.h}</span></div>`;
    });
  };
  next();
}

export const SP_TOPIC = {
  id: 'seri-paralel', title: 'Seri ve Paralel Devreler', short: 'Eşdeğer direnç, akım ve gerilim dağılımı',
  html: `
    <div class="seg bb-tabs" role="tablist" aria-label="Sayfa bölümleri">
      <button role="tab" data-t="seri">Seri</button><button role="tab" data-t="paralel">Paralel</button><button role="tab" data-t="mix">Karışık</button><button role="tab" data-t="coz">Çöz</button>
    </div>
    <svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>${RES_DEFS}</defs></svg>
    <section data-p="seri"><div id="spS"></div>
      <div class="tip"><b>Evden örnek</b>Eski yılbaşı ampulleri seriydi: biri bozulunca hepsi sönerdi.</div></section>
    <section data-p="paralel"><div id="spP"></div>
      <div class="result oh-res"><div class="oh-f">${fr(1, RT)} = ${fr(1, 'R1')} + ${fr(1, 'R2')} + ${fr(1, 'R3')}</div><div class="oh-f">İki direnç: ${RT} = ${fr('R1 × R2', 'R1 + R2')}</div><div class="oh-f">n eşit direnç: ${RT} = ${fr('R', 'n')}</div><small>Sonuç, en küçük dirençten de küçüktür</small></div>
      <div class="tip"><b>Evden örnek</b>Prizler paraleldir: birini çekince öbürleri çalışır.</div>
      <h3>Seri ile paralelin farkı</h3>
      <div class="sp-tb"><table><thead><tr><th></th><th>Seri</th><th>Paralel</th></tr></thead><tbody>${[['Akım', 'Hepsinde aynı', 'Kollara ayrılır'], ['Gerilim', 'Paylaşılır', 'Hepsinde aynı'], ['Toplam direnç', 'En büyükten büyük', 'En küçükten küçük'], ['Biri koparsa', 'Hepsi durur', 'Öbürleri çalışır']].map(([a, b, c]) => `<tr><th>${a}</th><td>${b}</td><td>${c}</td></tr>`).join('')}</tbody></table></div></section>
    <section data-p="mix"><div id="spM"></div></section>
    <section data-p="coz"><div id="spC"></div></section>`,
  mount: (el) => { mountLive($('#spS', el), LIVE.seri); mountLive($('#spP', el), LIVE.par); mountMix($('#spM', el)); mountSolve($('#spC', el)); mountTabs(el); },
};

export { wire, flow, tx, fr };
