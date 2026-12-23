// Kirchhoff yasaları: düğümde akım, çevrede gerilim, gerilim bölücü ve sorular
import { $, $$, si, num } from './util.js';
import { RES_DEFS, svg, label, zigH, mountTabs } from './topics-b6.js';
import { resAt, box, readAns } from './topics-ohm.js';
import { wire, flow, tx, fr } from './topics-sp.js';

const CV = 'var(--bad)', CI = '#3a8bd0', CR = 'var(--copper)', OK = 'var(--accent)';
const ohm = (r) => si(r, 'Ω');
const any = (a) => a[Math.floor(Math.random() * a.length)];
const int = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const sum = (a) => a.reduce((x, y) => x + y, 0);
// Ekranlı kutu (kaynak, voltmetre)
const meter = (x, y, name, val) => box(x, y, 80, 66, name, 'x', '#e8edef').replace('id="x"', '').replace('></text>', `>${val}</text>`);
const source = (y, v) => `${meter(46, y, 'Güç kaynağı', `${v} V`)}<circle cx="46" cy="${y - 36}" r="6" fill="#d93025"/>${tx(62, y - 38, '+', CV)}
  <circle cx="46" cy="${y + 36}" r="6" fill="#2b2b2b" stroke="#8b979d"/>${tx(62, y + 48, '−', 'currentColor')}`;

/* ---------- Akım ve Gerilim: şema + adım adım örnek ---------- */
// null aranan değerdir; örnekler kolaydan zora
const NODES = [[[5], [2, null]], [[3, 4], [null]], [[null], [2, 6]], [[8], [null, 5]], [[6, 3], [4, null]], [[null, 2], [7]], [[9], [3, null]], [[4, null], [5, 5]]];
const LOOPS = [[12, [4, null]], [9, [null, 3]], [null, [5, 7]], [10, [2, 3, null]], [24, [null, 14]], [null, [1, 3, 5]], [15, [6, null, 4]], [6, [null, 2]]];
// Paralel devrede düğüm: 60 mA girer, 40 mA ve 20 mA çıkar
const run = (d, ma) => flow(d, 'x').replace('/>', `><animate attributeName="stroke-dashoffset" from="0" to="-18" dur="${(18 / (4 + ma * 0.5)).toFixed(2)}s" repeatCount="indefinite"/></path>`);
const nodeLive = () => {
  const main = ['M46 82V38H150', 'M150 200H46V154'], b1 = 'M150 38V200', b2 = 'M150 38H254V200H150';
  return `<div class="card ev-card"><svg class="oh-sc" viewBox="0 0 330 222" fill="none" role="img" aria-label="Paralel devre: düğüme 60 mA giriyor, R1 koluna 40 mA, R2 koluna 20 mA çıkıyor">
    ${[...main, b1, b2].map(wire).join('')}${main.map((d) => run(d, 60)).join('')}${run(b1, 40)}${run(b2, 20)}${source(118, 12)}
    ${[[150, 300, 1, 40], [254, 600, 2, 20]].map(([x, r, n, ma]) => `<g transform="rotate(90 ${x} 119)">${resAt(r, x, 119, 88)}</g>${tx(x + 18, 104, `R${n}`, 'var(--muted)', 'start', 13)}${tx(x + 18, 122, ohm(r), CR, 'start', 14)}${tx(x + 18, 141, `${ma} mA`, CI, 'start', 16)}`).join('')}
    <circle cx="150" cy="200" r="7" fill="#59646b"/><circle cx="150" cy="38" r="11" fill="${OK}" stroke="var(--card)" stroke-width="3"/>${tx(166, 20, 'düğüm', OK, 'start', 15)}${tx(84, 24, '60 mA', CI, 'middle', 16)}</svg>
    <div class="oh-f"><b style="color:${CI}">60 mA</b> = <b style="color:${CI}">40 mA</b> + <b style="color:${CI}">20 mA</b></div></div>`;
};
const EX = {
  node: {
    rule: 'Giren akım = Çıkan akım', name: "Kirchhoff’un Akımlar Yasası", say: 'En az üç kablonun birleştiği nokta <b>düğümdür</b>. Düğüme ne kadar akım girerse o kadar akım çıkar. En çok <b>paralel</b> devrelerde kullanılır.', live: nodeLive,
    list: NODES, u: 'A', col: CI, rows: ['Giren', 'Çıkan'], hl: ['in', 'out'], get: (e) => e,
    fig: (e, o) => figNode({ in: e[0], out: e[1], u: 'A' }, o),
  },
  loop: {
    rule: 'Kaynak = V1 + V2 + …', name: "Kirchhoff’un Gerilimler Yasası", say: '<b>Kapalı bir devrede</b> dirençlerde düşen gerilimlerin toplamı kaynak gerilimine eşittir. En çok <b>seri</b> devrelerde kullanılır.', live: () => '',
    list: LOOPS, u: 'V', col: CV, rows: ['Kaynak', 'Dirençler'], hl: ['src', 'res'], get: (e) => [[e[0]], e[1]],
    fig: (e, o) => figLoop({ V: e[0], v: e[1] }, o),
  },
};
function mountEx(P, T) {
  let n = 0, k = 1;
  P.innerHTML = `<div class="result oh-res kr-rule"><div class="oh-f"><b>${T.rule}</b></div><small>${T.name}</small></div>
    <p>${T.say}</p>${T.live()}<div data-o="ex"></div>`;
  const X = $('[data-o=ex]', P);
  const draw = (focus) => {
    const e = T.list[n], [a, b] = T.get(e), end = k === 4;
    const inA = a.includes(null), same = (inA ? a : b).filter((x) => x !== null), other = inA ? b : a, ans = sum(other) - sum(same);
    const side = (x, u) => x.map((v) => (v === null ? '<b class="kr-q">?</b>' : u ? `${v} ${u}` : v)).join(' + ');
    const calc = same.length ? `${other.length > 1 && same.length ? `${sum(other)}` : other[0]} − ${same[0]}${same.length > 1 ? ` − ${same.slice(1).join(' − ')}` : ''}` : other.join(' + ');
    const rows = [[T.rows[0], side(a, T.u)], [T.rows[1], side(b, T.u)], ['Eşitle', `${side(a)} = ${side(b)}`], ['Sonuç', `${calc} = <b>${ans} ${T.u}</b>`]];
    X.innerHTML = `<div class="q-meta"><span>Örnek ${n + 1}</span></div>
      <div class="figure">${T.fig(e, { hl: T.hl[k - 1], ans: end ? ans : null, cap: true })}</div>
      <ol class="kr-rows" aria-live="polite" style="--c:${T.col}">${rows.map(([t, v], i) => `<li class="${i < k ? (i === k - 1 ? 'now' : 'ok') : ''}"><span>${t}</span><span>${i < k ? v : ''}</span></li>`).join('')}</ol>
      <button class="btn block" data-a="go">${end ? 'Yeni örnek' : 'Sonraki adım'}</button>`;
    const go = $('[data-a=go]', X);
    go.addEventListener('click', () => {
      if (end) { n = (n + 1) % T.list.length; k = 1; } else k++;
      draw(true);
    });
    if (focus) go.focus({ preventScroll: true });
  };
  draw();
}

/* ---------- Gerilim bölücü ---------- */
const E = 12, STEP = 100, TOP = 1000;
function mountDiv(P) {
  const r = [300, 300];
  let msg = '';
  const out = () => (E * r[1]) / (r[0] + r[1]);
  P.innerHTML = `<p>Seri iki direnç gerilimi <b>böler</b>. Çıkış, R2’nin uçlarından alınır.</p>
    <div class="card ev-card"><div data-o="d"></div><div class="note ev-msg oh-m1" data-o="m" aria-live="polite"></div>
      <div class="sp-st" style="grid-template-columns:1fr 1fr">${[0, 1].map((i) => `<div><small>R${i + 1}</small><span><button class="btn ghost" data-s="${i}" data-d="-1" aria-label="R${i + 1} azalt">−</button><button class="btn ghost" data-s="${i}" data-d="1" aria-label="R${i + 1} artır">+</button></span></div>`).join('')}</div>
      <div class="kr-bar" aria-hidden="true"><i data-o="b1"></i><i data-o="b2"></i></div>
      <div class="oh-f" data-o="f"></div></div>
    <div class="result oh-res"><div class="oh-f"><b style="color:${CV}">V<sub>çıkış</sub></b> = <b style="color:${CV}">V</b> × ${fr('R2', 'R1 + R2')}</div><small>Büyük dirence büyük gerilim düşer</small></div>
    <div class="example"><b>Nerede kullanılır?</b><ul class="kr-ul"><li><b>Ses ayarı:</b> Potansiyometre çevrilince R1 ile R2 değişir, çıkış da değişir.</li><li><b>Gece lambası:</b> Dirençlerden biri LDR’dir. Işık değişince çıkış değişir.</li></ul></div>
    <div class="tip"><b>Unutma</b>Çıkışa LED, motor gibi bir <b class="rb-in">yük</b> bağlanınca çıkış gerilimi düşer.</div>`;
  const o = (k) => $(`[data-o=${k}]`, P);
  const upd = () => {
    const v = out();
    const D = 'M170 118H264V206H170';
    o('d').innerHTML = `<svg class="oh-sc" viewBox="0 0 310 220" fill="none" role="img" aria-label="Gerilim bölücü: R1 ${ohm(r[0])}, R2 ${ohm(r[1])}, çıkış ${num(v)} volt">
      ${wire('M46 118V30H170V206H46Z')}${wire(D)}${source(118, E)}${meter(264, 162, 'Voltmetre', `${num(v)} V`)}
      ${[[74, 0], [162, 1]].map(([y, i]) => `<g transform="rotate(90 170 ${y})">${resAt(r[i], 170, y, 80)}</g>${tx(150, y - 4, `R${i + 1}`, 'var(--muted)', 'end', 13)}${tx(150, y + 14, ohm(r[i]), CR, 'end', 15)}`).join('')}
      <circle cx="170" cy="118" r="7" fill="#59646b"/>${tx(264, 104, 'Çıkış', CV, 'middle', 14)}</svg>`;
    o('b1').style.width = `${100 - (v / E) * 100}%`; o('b2').style.width = `${(v / E) * 100}%`;
    o('b1').textContent = `R1: ${num(E - v)} V`; o('b2').textContent = `R2: ${num(v)} V`;
    o('f').innerHTML = `${E} × ${fr(num(r[1], 4), `${num(r[0], 4)} + ${num(r[1], 4)}`)} = <b>${num(v)} V</b>`;
    const m = r[0] === r[1] ? `R1 = R2 → çıkış <b>yarısı</b>: ${num(v)} V` : msg;
    if (o('m').innerHTML !== m) o('m').innerHTML = m;
    $$('[data-s]', P).forEach((b) => { const x = r[+b.dataset.s] + b.dataset.d * STEP; b.disabled = x < STEP || x > TOP; });
  };
  $$('[data-s]', P).forEach((b) => b.addEventListener('click', () => {
    const i = +b.dataset.s, up = +b.dataset.d > 0;
    r[i] += b.dataset.d * STEP;
    msg = `R${i + 1} ${up ? 'arttı' : 'azaldı'} → çıkış <b>${up === (i === 1) ? 'arttı' : 'azaldı'}</b>.`;
    upd();
  }));
  upd();
}

/* ---------- Çöz ---------- */
const arrow = (x0, y0, x1, y1) => {
  const a = Math.atan2(y1 - y0, x1 - x0), x = (x0 + x1) / 2, y = (y0 + y1) / 2, p = (d) => `${(x - 11 * Math.cos(a + d)).toFixed(1)} ${(y - 11 * Math.sin(a + d)).toFixed(1)}`;
  return `M${x0} ${y0}L${x1} ${y1}M${p(0.5)}L${x} ${y}L${p(-0.5)}`;
};
// Düğüm şeması; değeri soru işareti olan kol aranıyor
const val = (v, ans, u) => (v !== null ? `${num(v)} ${u}` : ans ? `${num(ans)} ${u}` : '?');
function figNode(q, o = {}) {
  const s = (a, side) => a.map((v, i) => {
    const y = [[75], [26, 124], [26, 75, 124]][a.length - 1][i], x = side ? 262 : 48, t = val(v, o.ans, q.u), on = o.hl === (side ? 'out' : 'in'), z = t === '?' ? 28 : o.cap ? 21 : 17;
    return `<g style="color:${on ? CI : 'inherit'}"><path d="${side ? arrow(155, 75, x, y) : arrow(x, y, 155, 75)}" stroke-width="${on ? 4.5 : 2.2}"/></g><g style="color:${v === null && o.ans ? OK : CI}">${label(side ? 270 : 40, y + z * 0.35, t, z, side ? 'start' : 'end')}</g>`;
  }).join('');
  return svg(`-22 0 354 ${o.cap ? 168 : 150}`, `${s(q.in, 0)}${s(q.out, 1)}<circle cx="155" cy="75" r="${o.cap ? 10 : 7}" fill="currentColor"/>${o.cap ? `${label(155, 108, 'düğüm', 13)}${label(60, 160, 'Giren', 15)}${label(250, 160, 'Çıkan', 15)}` : ''}`,
    ` role="img" aria-label="Düğüm: giren ${q.in.map((v) => v ?? 'soruluyor').join(', ')}; çıkan ${q.out.map((v) => v ?? 'soruluyor').join(', ')} ${q.u}"`);
}
// Seri devre şeması: üstte direnç, altında düşen gerilim
function figLoop(q, o = {}) {
  const n = q.v.length, In = Math.max(232, n * 60 + 8 * (n + 1)), z = (In + 78) / 310, gap = (In - n * 60) / (n + 1), big = (o.cap ? 20 : 16) * z, res = o.hl === 'res', src = o.hl === 'src';
  const vt = (x, y, v, an) => { const t = val(v, o.ans, 'V'); return `<g style="color:${v === null && o.ans ? OK : CV}">${label(x, t === '?' ? y + 6 : y, t, t === '?' ? 28 : big, an)}</g>`; };
  let d = 'M54 72V42', x = 54, t = '';
  q.v.forEach((v, i) => {
    x += gap; d += `H${x}`;
    t += `<g style="color:${res ? CV : 'inherit'}"><path d="${zigH(x, 42)}" stroke-width="${res ? 4 : 2.2}"/></g>${q.r ? `<g color="${CR}">${label(x + 30, 22, `R${i + 1} ${ohm(q.r[i])}`, 14)}</g>` : label(x + 30, 22, `R${i + 1}`, 14 * z)}`;
    if (v !== undefined) t += vt(x + 30, 71 + 5 * z, v);
    x += 60; d += `M${x} 42`;
  });
  return svg(`0 0 ${In + 78} 146`, `<path d="${d}H${54 + In}V132H54V82"/><g style="color:${src ? CV : 'inherit'}"><path d="M38 72H70M46 82H62" stroke-width="${src ? 5 : 3}"/></g>${label(28, 70, '+', 14)}${t}${vt(64, 119, q.V, 'start')}`,
    ` role="img" aria-label="Devre: kaynak ${q.V ?? 'soruluyor'} volt; ${q.v.map((v, i) => `R${i + 1}${q.r ? ` ${ohm(q.r[i])}` : ''}${v === undefined ? '' : ` ${v ?? 'soruluyor'}${v === null ? '' : ' volt'}`}`).join('; ')}"`);
}
const DIVS = [6, 9, 10, 12, 15, 24].flatMap((V) => [1, 2, 3, 4, 5, 6, 8, 9].flatMap((a) => [1, 2, 3, 4, 5, 6, 8, 9].map((b) => ({ V, a: a * 100, b: b * 100, o: (V * b) / (a + b) })))).filter((x) => Number.isInteger(x.o * 2));
const ASK = {
  node(N) {
    const m = any([1, 10]), u = m === 1 ? 'A' : 'mA', nOut = N === 3 ? any([1, 2]) : N === 4 ? any([1, 2, 3]) : any([2, 3]), nIn = N - nOut;
    const out = Array.from({ length: nOut }, () => int(nIn, 8) * m);
    // Giren kollar aynı toplamı paylaşır
    let left = sum(out) / m;
    const inn = Array.from({ length: nIn }, (_, i) => { const last = i === nIn - 1, x = last ? left : int(1, Math.min(9, left - (nIn - 1 - i))); left -= x; return x * m; });
    const side = N === 3 ? (nOut === 2 ? 1 : 0) : int(0, 1), all = [inn, out], i = int(0, all[side].length - 1), a = all[side][i];
    const same = all[side].filter((_, j) => j !== i), other = all[1 - side];
    const q = { in: [...inn], out: [...out], u };
    (side ? q.out : q.in)[i] = null;
    const st = [];
    if (other.length > 1) st.push(`${side ? 'Giren' : 'Çıkan'} toplam: ${other.join(' + ')} = <b>${sum(other)} ${u}</b>`);
    st.push(same.length ? `Kalan kol: ${sum(other)} − ${same.join(' − ')} = <b>${a} ${u}</b>` : `${side ? 'Çıkan' : 'Giren'} = ${side ? 'giren' : 'çıkan'} = <b>${a} ${u}</b>`);
    return { fig: figNode(q), ask: 'Eksik akımı bul', sym: 'I', col: CI, a, u, us: [['A', u === 'A' ? 1 : 1000], ['mA', u === 'A' ? 0.001 : 1]], st, h: 'Düğüme <b>giren toplam</b>, <b>çıkan toplama</b> eşittir.' };
  },
  loop(N) {
    const v = Array.from({ length: N }, () => int(1, 8)), V = sum(v), w = Math.random() < 0.3 ? -1 : int(0, v.length - 1);
    const rest = v.filter((_, j) => j !== w), a = w < 0 ? V : v[w];
    return {
      fig: figLoop({ V: w < 0 ? null : V, v: v.map((x, j) => (j === w ? null : x)) }), ask: w < 0 ? 'Kaynak gerilimini bul' : 'Eksik gerilimi bul', sym: 'V', col: CV, a, u: 'V', us: [['V', 1]],
      st: w < 0 ? [`Düşenleri topla: ${v.join(' + ')} = <b>${V} V</b>`] : [...(rest.length > 1 ? [`Bilinenleri topla: ${rest.join(' + ')} = <b>${sum(rest)} V</b>`] : []), `Kaynaktan çıkar: ${V} − ${sum(rest)} = <b>${a} V</b>`],
      h: 'Düşen gerilimlerin <b>toplamı</b>, kaynak gerilimine eşittir.',
    };
  },
  div() {
    const d = any(DIVS), t = d.a + d.b, k = int(0, 1), R = [d.a, d.b];
    if (k === 0) d.o2 = d.V - d.o;
    const a = k ? d.o : d.o2;
    return {
      fig: figLoop({ V: d.V, r: R, v: k ? [undefined, null] : [null, undefined] }), ask: `R${k + 1} üzerindeki gerilimi bul`, sym: `V${k + 1}`, col: CV, a, u: 'V', us: [['V', 1]],
      st: [`Dirençleri topla: ${d.a} + ${d.b} = <b>${num(t, 5)} Ω</b>`, `Payını al: ${d.V} × ${fr(R[k], num(t, 5))} = <b>${num(a)} V</b>`], h: `Gerilim dirençlere <b>oranlarına göre</b> bölünür: V × ${fr(`R${k + 1}`, 'R1 + R2')}`,
    };
  },
  // Ohm ile Kirchhoff birlikte: önce akım, sonra bir direncin gerilimi
  ohm(N) {
    let R, ma, V;
    do { R = Array.from({ length: N }, () => int(1, 6) * 100); ma = any([5, 10, 20, 30]); V = (sum(R) * ma) / 1000; } while (V > 24 || V < 3 || !Number.isInteger(V) || new Set(R).size < 2);
    const k = int(0, N - 1), a = (R[k] * ma) / 1000;
    return {
      fig: figLoop({ V, r: R, v: R.map((_, j) => (j === k ? null : undefined)) }), ask: `Önce akımı, sonra V${k + 1}${['’i', '’yi', '’ü'][k]} bul`, sym: `V${k + 1}`, col: CV, a, u: 'V', us: [['V', 1]],
      st: [`Dirençleri topla: ${R.join(' + ')} = <b>${sum(R)} Ω</b>`, `Akımı bul: ${fr(V, sum(R))} = ${num(ma / 1000)} A = <b>${ma} mA</b>`, `Gerilimi bul: ${num(ma / 1000)} × ${R[k]} = <b>${num(a)} V</b>`],
      h: `Önce toplam direnci bul. Akım = V ÷ toplam direnç. Sonra bu akımı <b class="rb-in">R${k + 1}</b> ile çarp.`,
    };
  },
};
// Kolaydan zora dokuz soru: [tür, kol ya da direnç sayısı]; sonrası karışık
const LEVELS = [['node', 3], ['loop', 2], ['div', 2], ['node', 4], ['loop', 3], ['ohm', 2], ['node', 5], ['loop', 4], ['ohm', 3]];
const MORE = [...LEVELS, ['loop', 5]];
function mountSolve(P) {
  let total = 0, right = 0, n = 0, kind = '', last = '';
  const next = () => {
    const L = LEVELS[n] || any(MORE.filter(([x]) => x !== kind));
    [kind] = L; n++;
    let q;
    do { q = ASK[kind](L[1]); } while (q.fig === last);
    last = q.fig;
    P.innerHTML = `<div class="q-meta"><span>${q.ask}</span><span>${total ? `${total} sorudan ${right} doğru` : ''}</span></div><div class="figure">${q.fig}</div>
      <form class="oh-form"><label class="lbl" for="krIn"><b style="color:${q.col}">${q.sym}</b> = ?</label><span class="ui"><input id="krIn" type="text" inputmode="decimal" autocomplete="off" placeholder="Sonucu yaz"><select aria-label="Birim">${q.us.map(([u]) => `<option ${u === q.u ? 'selected' : ''}>${u}</option>`).join('')}</select></span>
        <div class="btn-row" style="margin-top:10px"><button type="button" class="btn ghost" data-a="sol">Çözümü göster</button><button class="btn">Kontrol et</button></div></form><div data-fb aria-live="polite"></div>`;
    const fb = $('[data-fb]', P);
    const end = (ok) => {
      total++; if (ok) right++;
      $('form', P).remove();
      fb.innerHTML = `<div class="${ok ? 'note' : 'example'} oh-end"><b>${ok ? 'Doğru!' : 'Çözüm:'} ${num(q.a)} ${q.u}</b><ol class="oh-st">${q.st.map((x) => `<li>${x}</li>`).join('')}</ol></div><button class="btn block" data-a="next">Yeni soru</button>`;
      $('[data-a=next]', fb).addEventListener('click', next);
      $('button', fb).scrollIntoView({ block: 'nearest' });
    };
    $('[data-a=sol]', P).addEventListener('click', () => end(false));
    $('form', P).addEventListener('submit', (e) => {
      e.preventDefault();
      const raw = readAns($('input', P).value), u = q.us.find(([x]) => x === $('select', P).value)[1];
      const is = (f) => raw.some((x) => Math.abs(x * f - q.a) <= q.a * 0.006);
      if (!raw.length) { fb.innerHTML = '<div class="warn"><b>Bir sayı yaz</b>Örnek: 4,5</div>'; return; }
      if (is(u)) { document.activeElement?.blur(); end(true); return; }
      fb.innerHTML = `<div class="warn hs-fb"><b>Olmadı</b><span>${is(1) ? 'Rakam doğru, <b>birimi</b> kontrol et.' : q.h}</span></div>`;
    });
  };
  next();
}

export const KIR_TOPIC = {
  id: 'kirchhoff', title: 'Kirchhoff Yasaları', short: 'Düğüm akımları ve çevre gerilimleri',
  html: `
    <div class="seg bb-tabs" role="tablist" aria-label="Sayfa bölümleri">
      <button role="tab" data-t="akim">Akım</button><button role="tab" data-t="gerilim">Gerilim</button><button role="tab" data-t="bolucu" data-full="Gerilim bölücü">Bölücü</button><button role="tab" data-t="coz">Çöz</button>
    </div>
    <svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>${RES_DEFS}</defs></svg>
    <section data-p="akim"><div id="krA"></div></section>
    <section data-p="gerilim"><div id="krG"></div></section>
    <section data-p="bolucu"><div id="krB"></div></section>
    <section data-p="coz"><div id="krC"></div></section>`,
  mount: (el) => { mountEx($('#krA', el), EX.node); mountEx($('#krG', el), EX.loop); mountDiv($('#krB', el)); mountSolve($('#krC', el)); mountTabs(el); },
};

// Test soruları da kullanır
export { figNode, figLoop };
