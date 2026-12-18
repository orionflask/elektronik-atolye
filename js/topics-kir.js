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

/* ---------- Akım ---------- */
function mountNode(P) {
  const D = ['M4 92H150', 'M150 92L206 36H306', 'M150 92L206 148H306'];
  P.innerHTML = `<p>Kabloların birleştiği noktaya <b>düğüm</b> denir. Akımı değiştir, kollara nasıl ayrıldığını izle.</p>
    <div class="card ev-card"><svg class="oh-sc" viewBox="0 0 310 184" fill="none" role="img" aria-label="Bir düğüme giren akım iki kola ayrılıyor">
      ${D.map(wire).join('')}${D.map((d, i) => flow(d, i)).join('')}<circle cx="150" cy="92" r="13" fill="${OK}" stroke="var(--card)" stroke-width="3"/>
      ${tx(112, 122, 'Düğüm', OK, 'middle', 13)}${tx(64, 54, 'Giren', 'var(--muted)', 'middle', 13)}${tx(64, 76, '<tspan data-i="0"></tspan>', CI, 'middle', 20)}
      ${tx(256, 22, 'Kol 1: <tspan data-i="1"></tspan>', CI, 'middle', 16)}${tx(256, 174, 'Kol 2: <tspan data-i="2"></tspan>', CI, 'middle', 16)}</svg>
      <label class="field"><span class="lbl">Giren akım: <b data-l="0"></b></span><input data-s="0" type="range" min="1" max="10" step="1" value="5"></label>
      <label class="field"><span class="lbl">Kol 1 akımı: <b data-l="1"></b></span><input data-s="1" type="range" min="0" max="5" step="1" value="2"></label>
      <div class="oh-f big" data-f></div><div class="note ev-msg" data-m aria-live="polite"></div></div>
    <div class="result oh-res"><div class="oh-f"><b>Giren akımlar = Çıkan akımlar</b></div><small>Kirchhoff'un Akımlar Yasası</small></div>`;
  const a = $('[data-s="0"]', P), b = $('[data-s="1"]', P), at = [0, 0, 0];
  let I;
  const upd = () => {
    b.max = a.value;                              // kol, girenden büyük olamaz
    if (+b.value > +a.value) b.value = a.value;
    I = [+a.value, +b.value, a.value - b.value];
    I.forEach((x, i) => { $(`[data-i="${i}"]`, P).textContent = `${x} A`; $(`[data-f="${i}"]`, P).style.opacity = x ? 1 : 0; });
    $('[data-l="0"]', P).textContent = `${I[0]} A`; $('[data-l="1"]', P).textContent = `${I[1]} A`;
    $('div[data-f]', P).innerHTML = `<span style="color:${CI}">${I[0]} = ${I[1]} + ${I[2]}</span>`;
    const m = I[1] && I[2] ? `Kalan <b>${I[2]} A</b> kol 2'den geçiyor. Akım düğümde kaybolmaz, birikmez.` : `Akımın <b>tamamı</b> tek koldan geçiyor.`;
    if ($('[data-m]', P).innerHTML !== m) $('[data-m]', P).innerHTML = m;
  };
  a.addEventListener('input', upd); b.addEventListener('input', upd);
  upd();
  let last = performance.now();
  const tick = (now) => {
    if (!P.isConnected) return;
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    if (P.offsetParent) I.forEach((x, i) => { if (x) { at[i] = (at[i] + (6 + x * 14) * dt) % 18; $(`path[data-f="${i}"]`, P).setAttribute('stroke-dashoffset', (-at[i]).toFixed(2)); } });
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

/* ---------- Gerilim: çevreyi dolaş ---------- */
const LOOPS = [{ V: 12, r: [100, 200], v: [4, 8] }, { V: 9, r: [200, 300, 400], v: [2, 3, 4] }];
const CORNER = [[46, 174], [46, 34], [262, 34], [262, 174], [46, 174]];
function mountLoop(P) {
  let c = 0, k = 0;
  const draw = () => {
    const L = LOOPS[c], n = L.r.length, end = k === n + 1;
    const lev = [0, L.V]; L.v.forEach((v) => lev.push(lev[lev.length - 1] - v));
    const path = CORNER.slice(0, end ? 5 : k + 1);
    const R = (i, x, y, rot) => `${rot ? `<g transform="rotate(90 ${x} ${y})">${resAt(L.r[i], x, y, 92)}</g>` : resAt(L.r[i], x, y, 92)}
      ${[[`R${i + 1}  ${ohm(L.r[i])}`, CR], [`−${L.v[i]} V`, k > i + 1 ? CV : 'transparent']].map(([s, col], j) => (rot ? tx(x - 19, y - 4 + j * 19, s, col, 'end', 14) : tx(x, y < 100 ? 62 + j * 19 : 134 + j * 19, s, col, 'middle', 14))).join('')}`;
    const [mx, my] = CORNER[end ? 4 : k];
    const X = (i) => 14 + i * (282 / (n + 2)), W = 282 / (n + 2), Y = (v) => 122 - (v * 88) / L.V;
    let st = '';
    for (let i = 0; i <= k; i++) {
      const up = i === 1;
      if (i) st += `<path d="M${X(i)} ${Y(lev[i - 1])}V${Y(lev[i])}" stroke="${up ? OK : CV}" stroke-width="5"/>`;
      st += `<path d="M${X(i)} ${Y(lev[i])}H${X(i + 1)}" stroke="currentColor" stroke-width="4" stroke-linecap="round"/>${tx(X(i) + W / 2, Y(lev[i]) - 9, `${lev[i]} V`, i === k ? OK : 'currentColor', 'middle', 14)}`;
    }
    const msg = k === 0 ? 'Kaynağın − ucundan başla: <b>0 V</b>.' : k === 1 ? `Kaynak gerilimi <b>${L.V} V yükseltti</b>.`
      : end ? `Başladığın yere döndün: <b>0 V</b>. Çıktığın kadar indin.` : `R${k - 1} üzerinde <b>${L.v[k - 2]} V düştü</b>, ${lev[k]} V kaldı.`;
    P.innerHTML = `<p>Devrenin çevresini dolaş. Gerilim kaynakta <b>çıkar</b>, dirençlerde <b>iner</b>.</p>
      <div class="chips">${LOOPS.map((x, i) => `<button class="chip ${i === c ? 'on' : ''}" data-c="${i}">${x.r.length} direnç</button>`).join('')}</div>
      <div class="card ev-card"><svg class="oh-sc" viewBox="0 0 310 192" fill="none" role="img" aria-label="Kaynak ve ${n} direnç, çevrede ${k}. adım">
        ${wire('M46 110V34H262V174H46Z')}${k ? `<path d="M${path.map((p) => p.join(' ')).join('L')}" stroke="${OK}" stroke-width="5" stroke-linejoin="round"/>` : ''}
        ${source(106, L.V)}${R(0, 154, 34)}${R(1, 262, 104, true)}${n > 2 ? R(2, 154, 174) : ''}
        <circle cx="${mx}" cy="${my}" r="10" fill="${OK}" stroke="var(--card)" stroke-width="3"/></svg>
      <svg class="oh-sc" viewBox="0 0 310 152" fill="none" role="img" aria-label="Gerilim merdiveni: ${lev.slice(0, k + 1).join(', ')} volt">
        <path d="M10 122H300" stroke="var(--muted)" stroke-width="1.500" stroke-dasharray="4 5"/>${st}
        ${['Başla', 'Kaynak', ...L.r.map((_, i) => `R${i + 1}`)].map((s, i) => tx(X(i) + W / 2, 144, s, i <= k ? 'currentColor' : 'var(--muted)', 'middle', 12)).join('')}</svg>
      <div class="note ev-msg" aria-live="polite">${msg}</div>
      <div class="btn-row"><button class="btn ghost" data-a="b" ${k ? '' : 'disabled'}>Geri</button><button class="btn" data-a="g">${end ? 'Baştan' : 'İlerle'}</button></div></div>
      <div class="result oh-res"><div class="oh-f big" style="color:${CV}">${L.V} = ${L.v.join(' + ')}</div><div class="oh-f"><b>Kaynak gerilimi = Düşen gerilimlerin toplamı</b></div><small>Kirchhoff'un Gerilimler Yasası</small></div>`;
    $$('[data-c]', P).forEach((b) => b.addEventListener('click', () => { c = +b.dataset.c; k = 0; draw(); }));
    $('[data-a=b]', P).addEventListener('click', () => { k--; draw(); });
    $('[data-a=g]', P).addEventListener('click', () => { k = end ? 0 : k + 1; draw(); $('[data-a=g]', P).focus({ preventScroll: true }); });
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
