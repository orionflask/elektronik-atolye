// Kirchhoff yasaları: düğümde akım, çevrede gerilim, gerilim bölücü ve sorular
import { $, $$, si, num, shuffle } from './util.js';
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

const tap = (g, f) => {
  g.addEventListener('click', () => f(false));
  g.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); f(true); } });
};

/* ---------- Akım: lambalar ve düğümler ---------- */
const LX = [128, 206, 284], LA = [1, 2, 3];       // lambaların yeri ve çektiği akım
function mountNode(P) {
  const on = [true, true, true], at = {};
  let node = 0, I;
  const T = 48, B = 208;
  // Yol parçaları: gidiş hattı, lamba kolları, dönüş hattı
  const D = [`M46 ${B}V${T}H${LX[0]}`, `M${LX[0]} ${T}H${LX[1]}`, `M${LX[1]} ${T}H${LX[2]}`, ...LX.map((x) => `M${x} ${T}V${B}`), `M${LX[0]} ${B}H46`, `M${LX[1]} ${B}H${LX[0]}`, `M${LX[2]} ${B}H${LX[1]}`];
  P.innerHTML = `<p>Lambalara dokun, yak söndür. Sonra <b>1</b> ve <b>2</b> numaralı düğümlere dokun.</p>
    <div class="card ev-card"><div data-o="d"></div>
      <div class="oh-f big" data-o="f" style="color:${CI}"></div><div class="oh-f kr-cap" data-o="c"></div>
      <div class="note ev-msg" data-o="m" aria-live="polite"></div></div>
    <div class="result oh-res"><div class="oh-f"><b>Giren akımlar = Çıkan akımlar</b></div><small>Kirchhoff'un Akımlar Yasası</small></div>`;
  const o = (k) => $(`[data-o=${k}]`, P);
  const lamp = (x, i) => `<g data-k="l${i}" role="button" tabindex="0" aria-pressed="${on[i]}" aria-label="Lamba ${i + 1}, ${LA[i]} amper, ${on[i] ? 'yanıyor' : 'sönük'}">
    ${on[i] ? `<circle cx="${x}" cy="128" r="${30 + i * 4}" fill="url(#krGlow)"/>` : ''}
    <path d="M${x - 9} 143h18v15h-18z" fill="#9aa4aa" stroke="#59646b"/><path d="M${x - 9} 148h18M${x - 9} 153h18" stroke="#59646b" stroke-width="1.500"/>
    <circle cx="${x}" cy="126" r="19" fill="${on[i] ? '#ffe27a' : '#cfd6da'}" stroke="${on[i] ? '#d99a00' : '#7d888e'}" stroke-width="2"/>
    <path d="M${x - 6} 142V130l3 -6 3 5 3 -5 3 6V142" stroke="${on[i] ? '#d9540b' : '#7d888e'}" stroke-width="2" stroke-linejoin="round"/>
    ${tx(x + 12, 90, `${on[i] ? LA[i] : 0} A`, CI, 'start', 15)}<rect x="${x - 34}" y="76" width="70" height="108" fill="transparent"/></g>`;
  const upd = (key) => {
    const b = LA.map((a, i) => (on[i] ? a : 0));
    I = [sum(b), b[1] + b[2], b[2], ...b, sum(b), b[1] + b[2], b[2]];
    const hot = node ? { in: 1, out: [4, 2], x: LX[1] } : { in: 0, out: [3, 1], x: LX[0] };
    o('d').innerHTML = `<svg class="oh-sc" viewBox="0 0 326 226" fill="none"><defs><radialGradient id="krGlow"><stop offset=".4" stop-color="#ffd54a" stop-opacity=".75"/><stop offset="1" stop-color="#ffd54a" stop-opacity="0"/></radialGradient></defs>
      ${D.map(wire).join('')}${D.map((d, i) => flow(d, i)).join('')}${source(130, 12)}${LX.map(lamp).join('')}
      ${[0, 1, 2].map((i) => tx([87, 167, 245][i], 28, `${I[i]} A`, CI, 'middle', 17)).join('')}
      ${LX.slice(0, 2).map((x) => `<circle cx="${x}" cy="${B}" r="7" fill="#59646b"/>`).join('')}
      ${[0, 1].map((i) => `<g data-k="n${i}" role="button" tabindex="0" aria-pressed="${i === node}" aria-label="${i + 1}. düğüm"><circle cx="${LX[i]}" cy="${T}" r="22" fill="transparent"/>${i === node ? `<circle cx="${LX[i]}" cy="${T}" r="17" stroke="${OK}" stroke-width="3"/>` : ''}<circle cx="${LX[i]}" cy="${T}" r="12" fill="${i === node ? OK : '#59646b'}"/>${tx(LX[i], T + 5, i + 1, '#fff', 'middle', 14)}</g>`).join('')}</svg>`;
    $$('path[data-f]', P).forEach((q) => { q.style.opacity = I[+q.dataset.f] ? 1 : 0; place(q); });
    const [g, l, d] = [I[hot.in], I[hot.out[0]], I[hot.out[1]]];
    o('f').textContent = `${g} = ${l} + ${d}`;
    o('c').innerHTML = `<b>${node + 1}. düğüm:</b> giren = lamba + devam eden`;
    const m = !I[0] ? 'Bütün lambalar sönük, akım yok.' : !g ? 'Bu düğüme akım gelmiyor.' : `<b>${g} A</b> geldi: ${l ? `<b>${l} A</b> lambaya indi` : 'lamba sönük, oraya inmedi'}, ${d ? `<b>${d} A</b> yoluna devam etti` : 'devam eden kalmadı'}.`;
    if (o('m').innerHTML !== m) o('m').innerHTML = m;
    $$('[data-k]', P).forEach((e) => tap(e, (k) => {
      const i = +e.dataset.k[1];
      if (e.dataset.k[0] === 'l') on[i] = !on[i]; else node = i;
      upd(k ? e.dataset.k : null);
    }));
    if (key) $(`[data-k=${key}]`, P).focus();
  };
  const place = (q) => q.setAttribute('stroke-dashoffset', (-(at[q.dataset.f] || 0)).toFixed(2));
  upd();
  let last = performance.now();
  const tick = (now) => {
    if (!P.isConnected) return;
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    if (P.offsetParent) $$('path[data-f]', P).forEach((q) => { const k = q.dataset.f, x = I[+k]; if (x) { at[k] = ((at[k] || 0) + (6 + x * 18) * dt) % 18; place(q); } });
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

/* ---------- Gerilim: voltmetreyi gezdir ---------- */
const SETS = [[12, 2, 4, 6], [10, 3, 2, 5], [9, 2, 4, 3], [12, 5, 3, 4], [15, 4, 5, 6]];
function mountLoop(P) {
  const X = [108, 182, 256], W = { s: [[46, 70], [46, 154]] };
  X.forEach((x, i) => { W[i] = [[x - 34, 40], [x + 34, 40]]; });
  let c = 0, pos = null, seen = [];
  const draw = (key) => {
    const [V, ...v] = SETS[c], done = seen.length === 3, left = V - sum(seen.map((i) => v[i]));
    const lead = (from, to, ctl, col) => `<path d="M${from.join(' ')}Q${ctl.join(' ')} ${to.join(' ')}" stroke="var(--card)" stroke-width="8"/><path d="M${from.join(' ')}Q${ctl.join(' ')} ${to.join(' ')}" stroke="${col}" stroke-width="4" stroke-linecap="round"/><circle cx="${to[0]}" cy="${to[1]}" r="6" fill="${col}" stroke="#fff" stroke-width="2"/>`;
    let probes = '';
    if (pos !== null) {
      const [a, b] = W[pos], s = pos === 's';
      probes = lead([170, 92], a, s ? [112, 48] : [a[0], 74], '#d93025') + lead(s ? [170, 150] : [194, 92], b, s ? [112, 184] : [b[0], 74], '#4a5358');
    }
    const msg = pos === null ? 'Bir dirence <b>dokun</b>, voltmetreyi uçlarına bağla.'
      : pos === 's' ? `Kaynağın uçlarında <b>${V} V</b> var.`
        : done ? `<b>Tam doldu!</b> Üç parçanın toplamı kaynak gerilimi kadar.` : `R${+pos + 1} uçlarında <b>${v[pos]} V</b> var. Geriye ${left} V kaldı.`;
    P.innerHTML = `<p>Voltmetreyle her direnci ölç. Ölçtüğün parçalar kaynağın altına dizilir.</p>
      <div class="card ev-card"><svg class="oh-sc" viewBox="0 0 310 216" fill="none">
        ${wire('M46 112V40H300V200H46Z')}${source(112, V).replace('x="62"', 'x="28"')}
        ${X.map((x, i) => `${resAt(v[i] * 100, x, 40, 74)}${tx(x, 18, `R${i + 1}`, CR, 'middle', 15)}`).join('')}
        ${probes}${meter(182, 122, 'Voltmetre', pos === null ? '- - -' : `${pos === 's' ? V : v[pos]} V`)}
        ${X.map((x, i) => `<rect data-k="${i}" role="button" tabindex="0" aria-label="R${i + 1} uçlarını ölç" x="${x - 34}" y="2" width="68" height="64" rx="8" fill="transparent" ${seen.includes(i) ? '' : `stroke="${OK}" stroke-width="2" stroke-dasharray="5 5"`}/>`).join('')}
        <rect data-k="s" role="button" tabindex="0" aria-label="Kaynağın uçlarını ölç" x="4" y="64" width="84" height="98" fill="transparent"/></svg>
      <div class="kr-st"><small>Kaynak</small><div><i class="src" style="width:100%">${V} V</i></div>
        <small>Dirençler</small><div>${seen.map((i) => `<i style="width:${(v[i] / V) * 100}%">R${i + 1}<br>${v[i]} V</i>`).join('')}</div></div>
      <div class="oh-f big" style="color:${CV}">${V} = ${[0, 1, 2].map((k) => (k < seen.length ? v[seen[k]] : '?')).join(' + ')}</div>
      <div class="note ev-msg" aria-live="polite">${msg}</div>
      ${done ? '<button class="btn block" data-a="n">Yeni devre</button>' : ''}</div>
      <div class="result oh-res"><div class="oh-f"><b>Kaynak gerilimi = Düşen gerilimlerin toplamı</b></div><small>Kirchhoff'un Gerilimler Yasası</small></div>`;
    $$('[data-k]', P).forEach((e) => tap(e, (kb) => {
      const k = e.dataset.k;
      pos = k === 's' ? k : +k;
      if (k !== 's' && !seen.includes(pos)) seen.push(pos);
      draw(kb ? k : null);
    }));
    $('[data-a=n]', P)?.addEventListener('click', () => { c = (c + 1) % SETS.length; pos = null; seen = []; draw(); });
    if (key) $(`[data-k="${key}"]`, P).focus();
  };
  draw();
}

/* ---------- Gerilim bölücü ---------- */
const E = 12, STEP = 100, TOP = 1000;
function mountDiv(P) {
  const r = [300, 300];
  let todo = [], goal, done = false, won = 0;
  const out = () => (E * r[1]) / (r[0] + r[1]);
  P.innerHTML = `<p>Seri iki direnç gerilimi <b>böler</b>. Çıkış, R2'nin uçlarından alınır.</p>
    <div class="card ev-card"><div class="q-meta"><span data-o="g"></span><span data-o="w"></span></div><div data-o="d"></div>
      <div class="sp-st" style="grid-template-columns:1fr 1fr">${[0, 1].map((i) => `<div><small>R${i + 1}</small><span><button class="btn ghost" data-s="${i}" data-d="-1" aria-label="R${i + 1} azalt">−</button><button class="btn ghost" data-s="${i}" data-d="1" aria-label="R${i + 1} artır">+</button></span></div>`).join('')}</div>
      <div class="kr-bar" aria-hidden="true"><i data-o="b1"></i><i data-o="b2"></i></div>
      <div class="oh-f" data-o="f"></div><div class="note ev-msg" data-o="m" aria-live="polite"></div>
      <button class="btn block" data-a="new" hidden>Yeni görev</button></div>
    <div class="result oh-res"><div class="oh-f"><b style="color:${CV}">V<sub>çıkış</sub></b> = <b style="color:${CV}">V</b> × ${fr('R2', 'R1 + R2')}</div><small>Büyük dirence büyük gerilim düşer</small></div>
    <div class="tip"><b>Unutma</b>Çıkışa bir yük bağlanınca çıkış gerilimi düşer.</div>
    <p><a class="btn ghost block" href="#/hesapla/bolucu">Gerilim bölücü hesaplayıcısını aç</a></p>`;
  const o = (k) => $(`[data-o=${k}]`, P);
  const upd = () => {
    const v = out(), hit = Math.abs(v - goal) < 0.005;
    if (hit && !done) { done = true; won++; }
    const D = 'M170 118H264V206H170';
    o('g').innerHTML = `<b>Görev:</b> çıkışı <b class="kr-goal">${goal} V</b> yap`;
    o('w').textContent = won ? `${won} görev tamam` : '';
    o('d').innerHTML = `<svg class="oh-sc" viewBox="0 0 310 220" fill="none" role="img" aria-label="Gerilim bölücü: R1 ${ohm(r[0])}, R2 ${ohm(r[1])}, çıkış ${num(v)} volt">
      ${wire('M46 118V30H170V206H46Z')}${wire(D)}${source(118, E)}${meter(264, 162, 'Voltmetre', `${num(v)} V`)}
      ${[[74, 0], [162, 1]].map(([y, i]) => `<g transform="rotate(90 170 ${y})">${resAt(r[i], 170, y, 80)}</g>${tx(150, y - 4, `R${i + 1}`, 'var(--muted)', 'end', 13)}${tx(150, y + 14, ohm(r[i]), CR, 'end', 15)}`).join('')}
      <circle cx="170" cy="118" r="7" fill="#59646b"/>${tx(264, 104, 'Çıkış', CV, 'middle', 14)}</svg>`;
    o('b1').style.width = `${100 - (v / E) * 100}%`; o('b2').style.width = `${(v / E) * 100}%`;
    o('b1').textContent = `R1: ${num(E - v)} V`; o('b2').textContent = `R2: ${num(v)} V`;
    o('f').innerHTML = `${E} × ${fr(num(r[1], 4), `${num(r[0], 4)} + ${num(r[1], 4)}`)} = <b>${num(v)} V</b>`;
    const m = hit ? `<b>Oldu!</b> Çıkış tam ${goal} V.` : v > goal ? 'Çıkış <b>fazla</b>. R2\'yi azalt ya da R1\'i artır.' : 'Çıkış <b>az</b>. R2\'yi artır ya da R1\'i azalt.';
    if (o('m').innerHTML !== m) o('m').innerHTML = m;
    $('[data-a=new]', P).hidden = !done;
    $$('[data-s]', P).forEach((b) => { const x = r[+b.dataset.s] + b.dataset.d * STEP; b.disabled = x < STEP || x > TOP; });
  };
  const next = () => {
    do { if (!todo.length) todo = shuffle([2, 3, 4, 5, 6, 7, 8, 9, 10]); goal = todo.pop(); } while (Math.abs(out() - goal) < 0.005);
    done = false; upd();
  };
  $$('[data-s]', P).forEach((b) => b.addEventListener('click', () => { r[+b.dataset.s] += b.dataset.d * STEP; upd(); }));
  $('[data-a=new]', P).addEventListener('click', next);
  todo = [4]; next();
}

/* ---------- Çöz ---------- */
const arrow = (x0, y0, x1, y1) => {
  const a = Math.atan2(y1 - y0, x1 - x0), x = (x0 + x1) / 2, y = (y0 + y1) / 2, p = (d) => `${(x - 11 * Math.cos(a + d)).toFixed(1)} ${(y - 11 * Math.sin(a + d)).toFixed(1)}`;
  return `M${x0} ${y0}L${x1} ${y1}M${p(0.5)}L${x} ${y}L${p(-0.5)}`;
};
// Düğüm şeması; değeri soru işareti olan kol aranıyor
function figNode(q) {
  const s = (a, side) => a.map((v, i) => {
    const y = a.length === 1 ? 75 : i ? 124 : 26, x = side ? 262 : 48, t = v === null ? '?' : `${v} ${q.u}`;
    return `<path d="${side ? arrow(155, 75, x, y) : arrow(x, y, 155, 75)}"/><g color="${CI}">${label(side ? 270 : 40, y + (v === null ? 10 : 6), t, v === null ? 28 : 17, side ? 'start' : 'end')}</g>`;
  }).join('');
  return svg('-22 0 354 150', `${s(q.in, 0)}${s(q.out, 1)}<circle cx="155" cy="75" r="7" fill="currentColor"/>`, ` role="img" aria-label="Düğüm: giren ${q.in.map((v) => v ?? 'soruluyor').join(', ')}; çıkan ${q.out.map((v) => v ?? 'soruluyor').join(', ')} ${q.u}"`);
}
// Seri devre şeması: üstte direnç, altında düşen gerilim
function figLoop(q) {
  const n = q.v.length, gap = (232 - n * 60) / (n + 1);
  let d = 'M54 72V42', x = 54, t = '';
  q.v.forEach((v, i) => {
    x += gap; d += `H${x}`;
    t += `<path d="${zigH(x, 42)}"/>${q.r ? `<g color="${CR}">${label(x + 30, 22, `R${i + 1} ${ohm(q.r[i])}`, 14)}</g>` : label(x + 30, 22, `R${i + 1}`, 14)}`;
    if (v !== undefined) t += `<g color="${CV}">${label(x + 30, v === null ? 82 : 74, v === null ? '?' : `${num(v)} V`, v === null ? 28 : 16)}</g>`;
    x += 60; d += `M${x} 42`;
  });
  return svg('0 0 310 146', `<path d="${d}H286V132H54V82"/><path d="M38 72H70M46 82H62" stroke-width="3"/>${label(28, 70, '+', 14)}${t}<g color="${CV}">${label(64, q.V === null ? 124 : 120, q.V === null ? '?' : `${q.V} V`, q.V === null ? 28 : 17, 'start')}</g>`,
    ` role="img" aria-label="Devre: kaynak ${q.V ?? 'soruluyor'} volt; ${q.v.map((v, i) => `R${i + 1}${q.r ? ` ${ohm(q.r[i])}` : ''}${v === undefined ? '' : ` ${v ?? 'soruluyor'}${v === null ? '' : ' volt'}`}`).join('; ')}"`);
}
const DIVS = [6, 9, 10, 12, 15, 24].flatMap((V) => [1, 2, 3, 4, 5, 6, 8, 9].flatMap((a) => [1, 2, 3, 4, 5, 6, 8, 9].map((b) => ({ V, a: a * 100, b: b * 100, o: (V * b) / (a + b) })))).filter((x) => Number.isInteger(x.o * 2));
const ASK = {
  node() {
    const m = any([1, 10]), u = m === 1 ? 'A' : 'mA', out = [int(1, 8) * m, int(1, 8) * m];
    let inn = [sum(out)];
    if (Math.random() < 0.5) { const x = int(1, sum(out) / m - 1) * m; inn = [x, sum(out) - x]; }
    const side = Math.random() < 0.35 ? 0 : 1, all = [inn, out], i = int(0, all[side].length - 1), a = all[side][i];
    const same = all[side].filter((_, j) => j !== i), other = all[1 - side];
    const q = { in: [...inn], out: [...out], u };
    (side ? q.out : q.in)[i] = null;
    const st = [];
    if (other.length > 1) st.push(`${side ? 'Giren' : 'Çıkan'} toplam: ${other.join(' + ')} = <b>${sum(other)} ${u}</b>`);
    st.push(same.length ? `Kalan kol: ${sum(other)} − ${same[0]} = <b>${a} ${u}</b>` : `${side ? 'Çıkan' : 'Giren'} = ${side ? 'giren' : 'çıkan'} = <b>${a} ${u}</b>`);
    return { fig: figNode(q), ask: 'Eksik akımı bul', sym: 'I', col: CI, a, u, us: [['A', u === 'A' ? 1 : 1000], ['mA', u === 'A' ? 0.001 : 1]], st, h: 'Düğüme <b>giren toplam</b>, <b>çıkan toplama</b> eşittir.' };
  },
  loop() {
    const v = Array.from({ length: any([2, 3]) }, () => int(1, 8)), V = sum(v), w = Math.random() < 0.3 ? -1 : int(0, v.length - 1);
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
};
function mountSolve(P) {
  const order = ['node', 'loop', 'div'];
  let total = 0, right = 0, n = 0, kind = '', last = '';
  const next = () => {
    kind = n < 3 ? order[n] : any(order.filter((x) => x !== kind)); n++;
    let q;
    do { q = ASK[kind](); } while (q.fig === last);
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
  mount: (el) => { mountNode($('#krA', el)); mountLoop($('#krG', el)); mountDiv($('#krB', el)); mountSolve($('#krC', el)); mountTabs(el); },
};
