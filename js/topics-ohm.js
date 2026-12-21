// Ohm Yasası: canlı devre, V-I-R üçgeni, yeni sayılı sorular ve güç
import { $, $$, si, num, parseNum } from './util.js';
import { bigRes, byK, byD, multColor, RES_DEFS, RK_BODY, svg, label, zigH, mountTabs } from './topics-b6.js';

const R_STEPS = [100, 120, 150, 180, 220, 270, 330, 390, 470, 560, 680, 820, 1000];
const CV = 'var(--bad)', CI = '#3a8bd0', CR = 'var(--copper)';
const t = (s, c) => `<b style="color:${c}">${s}</b>`;
const tV = t('V', CV), tI = t('I', CI), tR = t('R', CR);

// Değerin 4 bantlı renkleri (altın toleranslı)
function bandsOf(v) {
  const p = Math.floor(Math.log10(v) + 1e-9) - 1, d = Math.round(v / Math.pow(10, p));
  return [byD(Math.floor(d / 10)), byD(d % 10), multColor(p), byK('altin')];
}
// Büyük direnci başka bir çizimin içine yerleştir; over: gövdenin üstüne binen çizim
const resAt = (v, x, y, w, over = '') => {
  const h = (w * 94) / 310;
  return bigRes(bandsOf(v)).replace('<svg class="rb"', `<svg x="${x - w / 2}" y="${y - h * 46 / 94}" width="${w}" height="${h}"`).replace(/<\/svg>$/, `${over}</svg>`);
};
const box = (x, y, w, h, name, id, col) => `<rect x="${x - w / 2}" y="${y - h / 2}" width="${w}" height="${h}" rx="9" fill="#39434a" stroke="#20272b" stroke-width="1.500"/>
  <rect x="${x - w / 2 + 6}" y="${y - h / 2 + 6}" width="${w - 12}" height="26" rx="4" fill="#cfe3cf"/><text id="${id}" x="${x}" y="${y - h / 2 + 25}" font-size="15" font-weight="800" fill="#17211d" text-anchor="middle"></text>
  <text x="${x}" y="${y + h / 2 - 8}" font-size="10.500" font-weight="700" fill="${col}" text-anchor="middle">${name}</text>`;

/* ---------- Dene ---------- */
const LOOP = 'M46 90V34H264V176H46V140';
const LIVE = `<svg class="oh-sc" viewBox="0 0 310 196" fill="none" role="img" aria-label="Güç kaynağı, direnç ve ampermetreden oluşan devre">
  <path d="${LOOP}" stroke="#59646b" stroke-width="9" stroke-linejoin="round"/>
  <path id="ohFlow" d="${LOOP}" stroke="#ffd54a" stroke-width="6" stroke-linecap="round" stroke-dasharray="0 18"/>
  ${box(46, 108, 80, 66, 'Güç kaynağı', 'ohV', '#e8edef')}${box(264, 108, 80, 66, 'Ampermetre', 'ohA', '#e8edef')}
  <circle cx="46" cy="72" r="6" fill="#d93025"/><text x="62" y="70" font-size="15" font-weight="800" fill="${CV}" text-anchor="middle">+</text>
  <circle cx="46" cy="144" r="6" fill="#2b2b2b" stroke="#8b979d"/><text x="62" y="158" font-size="15" font-weight="800" fill="currentColor" text-anchor="middle">−</text>
  <g id="ohR"></g><text id="ohRt" x="155" y="80" font-size="15" font-weight="800" fill="${CR}" text-anchor="middle"></text>
</svg>`;

function mountLive(el) {
  const P = $('#ohLive', el);
  P.innerHTML = `<p>Akım, gerilim artınca <b>artar</b>; direnç artınca <b>azalır</b>. Buna <b>Ohm Yasası</b> denir.</p>
    <div class="oh-vir">${['V', 'I', 'R'].map((k) => `<div>${t(k, TRI[k].c)}<span>${TRI[k].n}</span><small>${TRI[k].u}</small></div>`).join('')}</div>
    <div class="card ev-card"><label class="field oh-rs"><span class="lbl">Direnç ${tR}: <b id="ohRo"></b></span><input id="ohRs" type="range" min="0" max="${R_STEPS.length - 1}" step="1" value="6"></label>
    <div class="ev-row oh-row"><div class="ev-v"><input id="ohVs" type="range" min="1" max="12" step="1" value="9" aria-label="Gerilim" aria-orientation="vertical"></div>${LIVE}</div>
    <p class="oh-vl">Gerilim ${tV}: <b id="ohVo"></b></p>
    <div class="oh-f oh-one" id="ohF"></div><div class="note ev-msg oh-m1" id="ohM" aria-live="polite"></div></div>
    <p>Sarı noktalar akımdır. Gerilim akımı <b>iter</b>, direnç akımı <b>zorlaştırır</b>.</p>`;
  let old = null, I = 0;
  const upd = () => {
    const V = +$('#ohVs', P).value, R = R_STEPS[+$('#ohRs', P).value];
    I = V / R;
    $('#ohVo', P).textContent = $('#ohV', P).textContent = `${V} V`;
    $('#ohRo', P).textContent = $('#ohRt', P).textContent = si(R, 'Ω');
    $('#ohA', P).textContent = si(I, 'A');
    if (!old || old.R !== R) $('#ohR', P).innerHTML = resAt(R, 155, 34, 150);
    $('#ohF', P).innerHTML = `${tI} = <span class="fr"><i>${tV}</i><i>${tR}</i></span> = <span class="fr"><i>${V}</i><i>${long(R)}</i></span> = ${num(I)} A = <b>${si(I, 'A')}</b>`;
    const m = !old ? 'Çubukları oynat, akımı izle.'
      : V !== old.V ? (V > old.V ? 'Gerilim <b>arttı</b> → akım <b>arttı</b>.' : 'Gerilim <b>azaldı</b> → akım <b>azaldı</b>.')
        : R !== old.R ? (R > old.R ? 'Direnç <b>arttı</b> → akım <b>azaldı</b>.' : 'Direnç <b>azaldı</b> → akım <b>arttı</b>.') : null;
    if (m) $('#ohM', P).innerHTML = m;
    old = { V, R };
  };
  $('#ohVs', P).addEventListener('input', upd);
  $('#ohRs', P).addEventListener('input', upd);
  upd();
  let off = 0, last = performance.now();
  const flow = $('#ohFlow', P);
  const tick = (now) => {
    if (!P.isConnected) return;
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    if (P.offsetParent) {
      off = (off + (4 + I * 1700) * dt) % 18;
      flow.setAttribute('stroke-dashoffset', (-off).toFixed(2));
    }
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

/* ---------- Üçgen ---------- */
const TRI = {
  V: { c: CV, n: 'Gerilim', u: 'volt (V)', d: 'M155 12L230.300 128H79.700Z', x: 155, y: 106, f: `${tV} = ${tI} × ${tR}`, q: '220 Ω dirençten 0,05 A geçiyor. Gerilim kaç?', a: '0,05 × 220 =', r: '11 V' },
  I: { c: CI, n: 'Akım', u: 'amper (A)', d: 'M79.700 128H155V220H20Z', x: 104, y: 192, f: `${tI} = <span class="fr"><i>${tV}</i><i>${tR}</i></span>`, q: '600 Ω dirence 12 V uygulanıyor. Akım kaç?', a: '<span class="fr"><i>12</i><i>600</i></span> = 0,02 A =', r: '20 mA' },
  R: { c: CR, n: 'Direnç', u: 'ohm (Ω)', d: 'M155 128H230.300L290 220H155Z', x: 206, y: 192, f: `${tR} = <span class="fr"><i>${tV}</i><i>${tI}</i></span>`, q: 'Uçlarında 4 V olan dirençten 0,002 A geçiyor. Direnç kaç?', a: '<span class="fr"><i>4</i><i>0,002</i></span> = 2000 Ω =', r: '2 kΩ' },
};
function mountTri(el) {
  const P = $('#ohTri', el);
  const show = (k) => {
    const T = TRI[k];
    P.innerHTML = `<p>Bulmak istediğin harfi <b>parmağınla kapat</b>. Kalan, formüldür.</p>
      <svg class="oh-tri" viewBox="0 0 310 232" fill="none">
        ${Object.entries(TRI).map(([n, z]) => `<g data-z="${n}" role="button" tabindex="0" aria-label="${z.n} harfini kapat" aria-pressed="${n === k}">
          <path d="${z.d}" style="fill:${n === k ? z.c : 'var(--card-2)'}"/><text x="${z.x}" y="${z.y}" font-size="${n === k ? 46 : 50}" font-weight="800" text-anchor="middle" style="fill:${n === k ? '#fff' : z.c}">${n === k ? '?' : n}</text></g>`).join('')}
        <path d="M155 12L290 220H20ZM79.700 128H230.300M155 128V220" stroke="currentColor" stroke-width="4" stroke-linejoin="round" pointer-events="none"/>
        <g pointer-events="none"><circle cx="155" cy="174" r="13" fill="var(--card)" stroke="currentColor" stroke-width="2"/>${label(155, 180, '×', 19)}<circle cx="155" cy="128" r="13" fill="var(--card)" stroke="currentColor" stroke-width="2"/>${label(155, 134, '÷', 19)}</g></svg>
      <div class="result oh-res"><div class="oh-f big">${T.f}</div><small>${T.n}, birimi ${T.u}</small></div>
      <div class="example"><b>Örnek</b>${T.q}<div class="oh-f left">${t(k, T.c)} = ${T.a} <b>${T.r}</b></div></div>
      <p>Kitapta gerilim <b>U</b> harfiyle gösterilir: U = I × R</p>`;
    $$('[data-z]', P).forEach((g) => {
      g.addEventListener('click', () => show(g.dataset.z));
      g.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); show(g.dataset.z); $(`[data-z=${g.dataset.z}]`, P).focus(); } });
    });
  };
  show('I');
}

/* ---------- Çöz ---------- */
const ASK = [];
[2, 4, 5, 10, 20, 25, 30, 40, 50, 100].forEach((ma) => [100, 150, 200, 220, 300, 330, 400, 470, 500, 600, 1000, 1200, 1500, 2000, 2200].forEach((R) => {
  const V = (ma * R) / 1000;
  if (V >= 1 && V <= 24 && Number.isInteger(V * 2)) ASK.push({ V, R, I: ma / 1000 });
}));
// Birim çevirmesi olmayan amperli sorular; ilk üç soru bunlardan gelir
const ASK_A = [[6, 12], [9, 6], [10, 20], [12, 4], [12, 8], [20, 5], [24, 8], [24, 12], [30, 15], [36, 12], [48, 24], [50, 10], [60, 20]].map(([V, R]) => ({ V, R, I: V / R }));
const UNIT = { V: [['V', 1]], I: [['mA', 1e-3], ['A', 1]], R: [['Ω', 1], ['kΩ', 1e3]] };
const big = (q) => q.I >= 0.5;
const fv = (k, q) => (k === 'V' ? `${num(q.V)} V` : k === 'I' ? (big(q) ? `${num(q.I)} A` : `${num(q.I * 1000)} mA`) : si(q.R, 'Ω'));
const long = (x) => num(x, 6).replace(/\./g, '');      // 1000 (binlik noktası yok)

// "1.500" hem 1,5 hem 1500 olabilir; ikisini de dene
const readAns = (s) => {
  const a = [parseNum(s)];
  if (/^\s*[1-9]\d{0,2}(\.\d{3})+\s*$/.test(s)) a.push(Number(s.replace(/\./g, '')));
  return a.filter((x) => isFinite(x));
};

function mountSolve(el) {
  const P = $('#ohSolve', el);
  let q, k, lastQ, right = 0, total = 0, tries;
  const steps = () => {
    const a = [];
    if (k !== 'I' && !big(q)) a.push(`Akımı ampere çevir: ${num(q.I * 1000)} mA ÷ 1000 = <b>${long(q.I)} A</b>`);
    if (k !== 'R' && q.R >= 1000) a.push(`Direnci ohma çevir: ${si(q.R, 'Ω')} = <b>${long(q.R)} Ω</b>`);
    a.push(`Formül: ${TRI[k].f}`);
    if (k === 'V') a.push(`${long(q.I)} × ${long(q.R)} = <b>${num(q.V)} V</b>`);
    if (k === 'I') a.push(`<span class="fr"><i>${num(q.V)}</i><i>${long(q.R)}</i></span> = ${big(q) ? `<b>${long(q.I)} A</b>` : `${long(q.I)} A = <b>${num(q.I * 1000)} mA</b>`}`);
    if (k === 'R') a.push(`<span class="fr"><i>${num(q.V)}</i><i>${long(q.I)}</i></span> = <b>${long(q.R)} Ω</b>${q.R >= 1000 ? ` = <b>${si(q.R, 'Ω')}</b>` : ''}`);
    return `<ol class="oh-st">${a.map((x) => `<li>${x}</li>`).join('')}</ol>`;
  };
  const next = () => {
    const L = total < 3 ? ASK_A : ASK;
    do { q = L[Math.floor(Math.random() * L.length)]; k = 'VIR'[Math.floor(Math.random() * 3)]; } while (lastQ && (lastQ.q === q || lastQ.k === k));
    lastQ = { q, k }; tries = 0;
    const val = (n, x, y, an) => (n === k ? `<g color="${TRI[n].c}">${label(x, y + 5, '?', 28, an)}</g>` : `<g color="${TRI[n].c}">${label(x, y, fv(n, q), 18, an)}</g>`);
    P.innerHTML = `<div class="q-meta"><span>${{ V: 'Gerilimi', I: 'Akımı', R: 'Direnci' }[k]} bul</span><span>${total ? `${total} sorudan ${right} doğru` : ''}</span></div>
      <div class="figure">${svg('0 0 310 158', `<path d="M60 76V36H125${zigH(125, 36).replace(/^M\S+ \S+/, '')}H250V64M250 100V140H60V86"/><path d="M44 76H76" stroke-width="3"/><path d="M51 86H69" stroke-width="3"/>
        <circle cx="250" cy="82" r="18"/>${label(250, 88, 'A', 17)}${label(34, 72, '+', 15)}${val('V', 84, 88, 'start')}${val('R', 155, 18)}${val('I', 224, 88, 'end')}`, ` role="img" aria-label="Devre: ${['V', 'I', 'R'].map((n) => `${TRI[n].n} ${n === k ? 'soruluyor' : fv(n, q)}`).join(', ')}"`)}</div>
      <form class="oh-form"><label class="lbl" for="ohIn">${t(k, TRI[k].c)} = ?</label><span class="ui"><input id="ohIn" type="text" inputmode="decimal" autocomplete="off" placeholder="Sonucu yaz">
        <select aria-label="Birim">${(big(q) && k === 'I' ? UNIT[k].slice().reverse() : UNIT[k]).map(([u]) => `<option>${u}</option>`).join('')}</select></span>
        <div class="btn-row" style="margin-top:10px"><button type="button" class="btn ghost" data-a="sol">Çözümü göster</button><button class="btn">Kontrol et</button></div></form>
      <div data-fb aria-live="polite"></div>`;
    const fb = $('[data-fb]', P);
    const end = (ok) => {
      total++; if (ok) right++;
      $('form', P).remove();
      fb.innerHTML = `<div class="${ok ? 'note' : 'example'} oh-end"><b>${ok ? `Doğru! ${k} = ${fv(k, q)}` : 'Çözüm'}</b>${steps()}</div><button class="btn block" data-a="next">Yeni soru</button>`;
      $('[data-a=next]', fb).addEventListener('click', next);
      $('button', fb).scrollIntoView({ block: 'nearest' });
    };
    $('[data-a=sol]', P).addEventListener('click', () => end(false));
    $('form', P).addEventListener('submit', (e) => {
      e.preventDefault();
      const u = UNIT[k].find(([n]) => n === $('select', P).value)[1], a = readAns($('input', P).value).map((x) => x * u);
      const is = (f) => a.some((x) => Math.abs(x * f - q[k]) <= q[k] * 0.011);
      if (!a.length) { fb.innerHTML = '<div class="warn"><b>Bir sayı yaz</b>Örnek: 4,7</div>'; return; }
      if (is(1)) { document.activeElement?.blur(); end(true); return; }
      tries++;
      fb.innerHTML = `<div class="warn hs-fb"><b>Olmadı</b><span>${is(1e3) || is(1e-3) ? 'Rakamlar doğru ama birim yanlış. mA ile A, Ω ile kΩ arasında <b>1000 kat</b> fark var.'
        : tries > 1 ? `Formülü kullan: ${TRI[k].f}` : `Üçgende ${k} harfini kapat. ${big(q) ? '' : k === 'I' ? 'Direnç kΩ ise önce ohma çevir.' : 'Akımı ampere çevirmeyi unutma.'}`}</span></div>`;
    });
  };
  next();
}

/* ---------- Güç ---------- */
const PW = [[0.25, '1/4 W', 118], [0.5, '1/2 W', 160], [1, '1 W', 214]];
const PR = 100;
function mountPower(el) {
  const P = $('#ohPow', el);
  P.innerHTML = `<p>Dirençten akım geçince direnç <b>ısınır</b>. Isıya dönen enerjinin hızına <b>güç (P)</b> denir, birimi <b>watt (W)</b>.</p>
    <div class="chips">${PW.map(([, n], i) => `<button class="chip" data-w="${i}">${n}</button>`).join('')}</div>
    <div class="card ev-card"><svg class="oh-sc oh-pw" viewBox="0 26 310 96" fill="none" role="img" aria-label="Isınan 100 ohm direnç"><defs><radialGradient id="ohHeat"><stop offset="0" stop-color="#ff5a1f" stop-opacity=".9"/><stop offset="1" stop-color="#ff5a1f" stop-opacity="0"/></radialGradient></defs>
        <path d="M0 78H310" stroke="#8f979d" stroke-width="4"/><g id="pwR"></g><g id="pwS" class="oh-smoke">${[130, 152, 172, 146, 164].map((x, i) => `<circle cx="${x}" cy="60" r="${9 + i}" style="animation-delay:${-i * 0.5}s"/>`).join('')}</g></svg>
      <label class="field"><span class="lbl">100 Ω direncin gerilimi: <b id="pwV"></b></span><input id="pwI" type="range" min="1" max="10" step="0.5" value="3"></label>
      <div class="oh-f" id="pwF"></div><div class="note ev-msg oh-m2" id="pwM" aria-live="polite"></div>
      <button class="btn block" id="pwN" hidden>Yeni direnç tak</button></div>
    <div class="tip"><b>Kural</b>Direncin gücü, harcanan gücün <b>en az iki katı</b> olsun.<br>Örnek: 0,2 W harcanıyorsa iki katı 0,4 W eder, <b class="rb-in">1/2 W</b> direnç seçilir.</div>
    <details class="fold"><summary>Güç formülünün üç hâli</summary>
      <div class="oh-f">P = ${tV} × ${tI}</div><div class="oh-f">P = ${tI}² × ${tR}</div><div class="oh-f">P = <span class="fr"><i>${tV}²</i><i>${tR}</i></span></div></details>`;
  const inp = $('#pwI', P);
  let w = 0, heat = 0, burnt = false, p = 0;
  const paint = () => {
    const h = $('#pwH', P), g = $('#pwG', P);
    h.setAttribute('fill', burnt ? '#1c1a19' : '#ff3d0a');
    h.setAttribute('opacity', burnt ? '.86' : Math.min(0.6, Math.max(0, heat - 0.35) * 0.9).toFixed(2));
    g.setAttribute('opacity', burnt ? '0' : Math.min(1, Math.max(0, heat - 0.4) * 1.6).toFixed(2));
    $('#pwS', P).style.display = burnt ? '' : 'none';
  };
  const text = () => {
    const V = +inp.value, I = V / PR, [lim] = PW[w], k = p / lim;
    $('#pwV', P).textContent = `${num(V)} V`;
    $('#pwF', P).innerHTML = `P = ${tV} × ${tI} = ${num(V)} × ${num(I)} = <b>${num(p)} W</b>`;
    const m = burnt ? `<b>Yandı!</b> ${num(p)} W harcandı, bu direnç en çok ${num(lim)} W’a dayanır.`
      : k > 1 ? 'Çok ısınıyor, <b>yanmak üzere!</b>'
        : k > 0.5 ? `Isınıyor. ${num(lim)} W olan <b>sınırına yakın</b>${w < 2 ? ', bir büyüğünü seç' : '; 2 W direnç gerekir'}.` : `${num(lim)} W dayanan direnç bu işe <b>yeter</b>.`;
    const M = $('#pwM', P);
    M.className = `${burnt || k > 1 ? 'warn' : k > 0.5 ? 'tip' : 'note'} ev-msg oh-m2`;
    if (M.innerHTML !== m) M.innerHTML = m;
    inp.disabled = burnt;
    $('#pwN', P).hidden = !burnt;
  };
  const upd = () => { p = inp.value ** 2 / PR; text(); };
  const fit = (i) => {
    w = i; burnt = false; heat = 0;
    const W = PW[i][2];
    $('#pwR', P).innerHTML = `<ellipse id="pwG" cx="155" cy="78" rx="${W * 0.62}" ry="${Math.min(41, W * 0.3)}" fill="url(#ohHeat)"/>${resAt(PR, 155, 78, W, `<path id="pwH" d="${RK_BODY}" transform="translate(155 46) scale(6.600 4.900)"/>`)}`;
    $$('[data-w]', P).forEach((c) => c.classList.toggle('on', +c.dataset.w === i));
    upd(); paint();
  };
  inp.addEventListener('input', upd);
  $$('[data-w]', P).forEach((c) => c.addEventListener('click', () => fit(+c.dataset.w)));
  $('#pwN', P).addEventListener('click', () => { inp.value = 3; fit(w); });
  fit(0);
  let last = performance.now();
  const tick = (now) => {
    if (!P.isConnected) return;
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    if (P.offsetParent && !burnt) {
      const to = p / PW[w][0];
      heat += (to - heat) * Math.min(1, dt * 1.4);      // yavaş yavaş ısınır
      if (to > 1 && heat > 1 + (to - 1) * 0.6) { burnt = true; text(); }
      paint();
    }
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

export const OHM_TOPIC = {
  id: 'ohm', title: 'Ohm Yasası', short: 'V = I × R ve güç hesapları',
  html: `
    <div class="seg bb-tabs" role="tablist" aria-label="Sayfa bölümleri">
      <button role="tab" data-t="dene">Dene</button><button role="tab" data-t="ucgen">Üçgen</button><button role="tab" data-t="coz">Çöz</button><button role="tab" data-t="guc">Güç</button>
    </div>
    <svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>${RES_DEFS}</defs></svg>
    <section data-p="dene"><div id="ohLive"></div></section>
    <section data-p="ucgen"><div id="ohTri"></div></section>
    <section data-p="coz"><div id="ohSolve"></div></section>
    <section data-p="guc"><div id="ohPow"></div></section>`,
  mount: (el) => { mountLive(el); mountTri(el); mountSolve(el); mountPower(el); mountTabs(el); },
};

export { resAt, box, readAns };
