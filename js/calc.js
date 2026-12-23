// Hesaplayıcılar
import { $, $$, si, num, parseNum, unitField, readUnit, e12Up, e12Near, icon } from './util.js';
import { mountOpampCalc } from './topics-more.js';
import { mountRegCalc } from './topics-reg.js';

export const CALCS = [
  { id: 'renk', title: 'Direnç Renk Kodu', desc: 'Bantlardan değeri, değerden rengi bul', icon: 'resistor', render: renderColor },
  { id: 'ohm', title: 'Ohm Kanunu', desc: 'V, I, R, P: ikisini gir, gerisini bul', icon: 'ohm', render: renderOhm },
  { id: 'led', title: 'LED Direnci', desc: 'LED\'e seri bağlanacak direnç', icon: 'led', render: renderLed },
  { id: 'seri-paralel', title: 'Seri / Paralel', desc: 'Eşdeğer direnç hesabı', icon: 'sp', render: renderSeriesParallel },
  { id: 'bolucu', title: 'Gerilim Bölücü', desc: 'İki dirençle çıkış gerilimi', icon: 'divider', render: renderDivider },
  { id: 'kondansator', title: 'Kondansatör Kodu', desc: '104, 223 gibi kodları çöz', icon: 'cap', render: renderCap },
  { id: '555', title: '555 Zamanlayıcı', desc: 'Frekans, süre ve yanıp sönen LED', icon: 'chip', render: render555 },
  { id: 'regulator', title: 'Regülatör', desc: 'LM317 ayarı ve 78xx ısınması', icon: 'reg', render: (el) => { el.innerHTML = '<p class="page-sub">LM317 çıkış gerilimini ve regülatörün ısınmasını hesaplar.</p><div class="card" id="rc"></div><p><a class="btn ghost block" href="#/konu/regulator">Regülatör konusunu oku</a></p>'; mountRegCalc($('#rc', el)); } },
  { id: 'opamp', title: 'Op-amp Kazancı', desc: 'Eviren / evirmeyen yükselteç', icon: 'opamp', render: (el) => { el.innerHTML = '<p class="page-sub">Direnç değerlerinden kazancı ve çıkış gerilimini hesaplar; doyumu gösterir.</p><div class="card" id="oc"></div><p><a class="btn ghost block" href="#/konu/opamp">Op-amp konusunu oku</a></p>'; mountOpampCalc($('#oc', el)); } },
];

export function renderCalcList(el) {
  el.innerHTML = `
    <h1 class="page-title">Hesaplayıcılar</h1>
    <p class="page-sub">Değerleri gir, sonuç anında çıksın. Hesabın nasıl yapıldığı da yazar.</p>
    <div class="tiles">
      ${CALCS.map((c) => `
        <a class="tile" href="#/hesapla/${c.id}">
          <span class="ico">${icon(c.icon)}</span>
          <b>${c.title}</b><span>${c.desc}</span>
        </a>`).join('')}
    </div>`;
}

export function renderCalc(el, id) {
  const c = CALCS.find((x) => x.id === id);
  if (!c) { renderCalcList(el); return; }
  el.innerHTML = `<a class="back" href="#/hesapla">← Hesaplayıcılar</a>
    <h1 class="page-title">${c.title}</h1><div class="fade-in" id="calcBody"></div>`;
  c.render($('#calcBody', el));
}

// Bir kapsayıcıdaki tüm giriş alanları değişince fn çalışsın
function onInput(root, fn) {
  root.addEventListener('input', fn);
  root.addEventListener('change', fn);
}
function markFilled(root) {
  $$('input[type=text]', root).forEach((i) => i.classList.toggle('has-value', i.value.trim() !== ''));
}
const ok = (x) => isFinite(x) && x > 0;

/* ===================== Direnç renk kodu ===================== */
export const COLORS = [
  { k: 'siyah', n: 'Siyah', hex: '#1b1b1b', d: 0, m: 1 },
  { k: 'kahve', n: 'Kahverengi', hex: '#7a4522', d: 1, m: 10, t: 1 },
  { k: 'kirmizi', n: 'Kırmızı', hex: '#d32f2f', d: 2, m: 100, t: 2 },
  { k: 'turuncu', n: 'Turuncu', hex: '#f57c00', d: 3, m: 1e3 },
  { k: 'sari', n: 'Sarı', hex: '#fdd835', d: 4, m: 1e4 },
  { k: 'yesil', n: 'Yeşil', hex: '#2e7d32', d: 5, m: 1e5, t: 0.5 },
  { k: 'mavi', n: 'Mavi', hex: '#1565c0', d: 6, m: 1e6, t: 0.25 },
  { k: 'mor', n: 'Mor', hex: '#7b1fa2', d: 7, m: 1e7, t: 0.1 },
  { k: 'gri', n: 'Gri', hex: '#8a8a8a', d: 8, m: 1e8, t: 0.05 },
  { k: 'beyaz', n: 'Beyaz', hex: '#f4f4f4', d: 9, m: 1e9 },
  { k: 'altin', n: 'Altın', hex: '#c9a227', m: 0.1, t: 5 },
  { k: 'gumus', n: 'Gümüş', hex: '#b9c0c6', m: 0.01, t: 10 },
];
const C = Object.fromEntries(COLORS.map((c) => [c.k, c]));
const ROLE_NAME = { d: 'Rakam', m: 'Çarpan', t: 'Tolerans' };

function renderColor(el) {
  const st = {
    n: 4,
    b4: ['kahve', 'siyah', 'kirmizi', 'altin'],
    b5: ['kahve', 'siyah', 'siyah', 'kahve', 'kahve'],
    sel: 0,
    mode: 'oku',
  };
  const roles = () => (st.n === 4 ? ['d', 'd', 'm', 't'] : ['d', 'd', 'd', 'm', 't']);
  const bands = () => (st.n === 4 ? st.b4 : st.b5);

  el.innerHTML = `
    <p class="page-sub">Direncin üzerindeki renk bantlarını seç ya da değeri yaz, renklerini gör.</p>
    <div class="seg" id="mode"><button data-v="oku" class="on">Renkten değere</button><button data-v="yaz">Değerden renge</button></div>
    <div class="seg" id="nb"><button data-v="4" class="on">4 bant</button><button data-v="5">5 bant</button></div>
    <div class="card">
      <div class="resistor" id="res"></div>
      <div id="out" style="margin-top:8px"></div>
      <div id="modeBody"></div>
    </div>
    <div class="note"><b>Nasıl okunur?</b>Toleransı gösteren bant (genelde altın ya da gümüş) <b>sağda</b> kalacak şekilde tut. Soldan okumaya başla: ilk bantlar rakam, sondan bir önceki çarpan, son bant toleranstır.</div>
    <div class="tbl-wrap"><table class="tbl">
      <tr><th>Renk</th><th>Rakam</th><th>Çarpan</th><th>Tolerans</th></tr>
      ${COLORS.map((c) => `<tr><td><span style="display:inline-block;width:14px;height:14px;border-radius:4px;background:${c.hex};border:1px solid rgba(0,0,0,.3);vertical-align:-2px;margin-right:6px"></span>${c.n}</td>
        <td>${c.d ?? '—'}</td><td>× ${mulText(c.m)}</td><td>${c.t != null ? '± %' + num(c.t) : '—'}</td></tr>`).join('')}
    </table></div>`;

  function mulText(m) {
    if (m < 1) return num(m);
    return m >= 1e3 ? si(m, '').trim() : String(m);
  }

  function drawResistor() {
    const b = bands();
    const xs = st.n === 4 ? [88, 114, 140, 206] : [84, 106, 128, 150, 206];
    const interactive = st.mode === 'oku';
    $('#res', el).innerHTML = `
      <svg viewBox="0 0 300 92" role="img" aria-label="Direnç">
        <line x1="0" y1="46" x2="300" y2="46" stroke="#9aa3a8" stroke-width="5" stroke-linecap="round"/>
        <rect x="58" y="16" width="184" height="60" rx="26" fill="#e6cf9f" stroke="#b79a5f" stroke-width="2"/>
        ${b.map((k, i) => `
          <g class="band" data-i="${i}">
            <rect x="${xs[i] - 2}" y="12" width="18" height="68" fill="transparent"/>
            <rect x="${xs[i]}" y="17" width="14" height="58" fill="${C[k].hex}" stroke="rgba(0,0,0,.25)"/>
            ${interactive && i === st.sel ? `<rect x="${xs[i] - 3}" y="6" width="20" height="80" rx="5" fill="none" stroke="var(--accent)" stroke-width="3"/>` : ''}
          </g>`).join('')}
      </svg>`;
    if (interactive) {
      $$('.band', el).forEach((g) => g.addEventListener('click', () => { st.sel = +g.dataset.i; drawAll(); }));
    }
  }

  function bandValue(b) {
    const r = roles();
    let digits = '';
    let m = 1, t = null;
    b.forEach((k, i) => {
      if (r[i] === 'd') digits += C[k].d;
      else if (r[i] === 'm') m = C[k].m;
      else t = C[k].t;
    });
    return { R: Number(digits) * m, t };
  }

  function drawRead() {
    const r = roles();
    const b = bands();
    $('#modeBody', el).innerHTML = `
      <div class="band-tabs">${b.map((k, i) => `<button data-i="${i}" class="${i === st.sel ? 'on' : ''}"><i style="background:${C[k].hex}"></i>${i + 1}. ${ROLE_NAME[r[i]]}</button>`).join('')}</div>
      <div class="palette">${COLORS.filter((c) => (r[st.sel] === 'd' ? c.d != null : r[st.sel] === 'm' ? c.m != null : c.t != null))
        .map((c) => `<button class="swatch ${b[st.sel] === c.k ? 'on' : ''}" data-k="${c.k}"><i style="background:${c.hex}"></i>${c.n}
          <small>${r[st.sel] === 'd' ? c.d : r[st.sel] === 'm' ? '×' + mulText(c.m) : '±%' + num(c.t)}</small></button>`).join('')}</div>`;
    $$('.band-tabs button', el).forEach((btn) => btn.addEventListener('click', () => { st.sel = +btn.dataset.i; drawAll(); }));
    $$('.swatch', el).forEach((s) => s.addEventListener('click', () => {
      b[st.sel] = s.dataset.k;
      if (st.sel < b.length - 1) st.sel++;
      drawAll();
    }));

    const { R, t } = bandValue(b);
    const lo = R * (1 - t / 100), hi = R * (1 + t / 100);
    const first0 = C[b[0]].d === 0;
    $('#out', el).innerHTML = `
      <div class="result">
        <div class="lbl">Direnç değeri</div>
        <div class="big">${si(R, 'Ω', 4)}</div>
        <div>Tolerans ± %${num(t)} → <b>${si(lo, 'Ω', 4)}</b> ile <b>${si(hi, 'Ω', 4)}</b> arası</div>
      </div>
      ${first0 ? '<div class="tip"><b>Dikkat</b>İlk bant siyah olmaz. Direnci ters tutuyor olabilirsin; toleransı sağa al.</div>' : ''}`;
  }

  function drawWrite() {
    $('#modeBody', el).innerHTML = `
      <label class="field" style="margin-top:12px"><span class="lbl">Direnç değeri</span>
        <span class="ui"><input id="rv" type="text" autocomplete="off" placeholder="örn. 4,7k  •  220  •  1M  •  4k7" value="${st.last || ''}"></span></label>`;
    const inp = $('#rv', el);
    inp.addEventListener('input', () => { st.last = inp.value; showWrite(); });
    showWrite();
  }

  function parseR(s) {
    s = s.trim().replace(/\s/g, '').replace(/(ohm|Ω)$/i, '');
    let m = s.match(/^(\d+)([rRkKmMgG])(\d+)$/); // 4k7, 2R2
    if (m) {
      const mul = { r: 1, k: 1e3, m: 1e6, g: 1e9 }[m[2].toLowerCase()];
      return Number(m[1] + '.' + m[3]) * mul;
    }
    m = s.match(/^([\d.,]+)([kKmMgG]?)$/);
    if (!m) return NaN;
    const mul = { '': 1, k: 1e3, m: 1e6, g: 1e9 }[m[2].toLowerCase()];
    return parseNum(m[1]) * mul;
  }

  function showWrite() {
    const R = parseR(st.last || '');
    const out = $('#out', el);
    if (!ok(R)) {
      out.innerHTML = `<div class="result empty">${(st.last || '').trim() ? 'Değeri anlayamadım. Örnek: 4,7k ya da 470' : 'Bir değer yaz'}</div>`;
      return;
    }
    const sig = st.n - 2; // anlamlı basamak sayısı
    let e = Math.floor(Math.log10(R)) - (sig - 1);
    let mant = Math.round(R / Math.pow(10, e));
    if (mant >= Math.pow(10, sig)) { mant /= 10; e++; }
    e = Math.max(-2, Math.min(9, e));
    mant = Math.round(R / Math.pow(10, e));
    const val = mant * Math.pow(10, e);
    const digits = String(mant).padStart(sig, '0');
    if (digits.length > sig || mant <= 0) {
      out.innerHTML = '<div class="result bad">Bu değer renk koduyla yazılamıyor.</div>';
      return;
    }
    const mulColor = COLORS.find((c) => Math.abs(Math.log10(c.m) - e) < 1e-9);
    const b = bands();
    digits.split('').forEach((d, i) => { b[i] = COLORS.find((c) => c.d === +d).k; });
    b[st.n - 2] = mulColor.k;
    drawResistor();
    const exact = Math.abs(val - R) / R < 1e-9;
    const inE12 = Math.abs(e12Near(R) - R) / R < 1e-9;
    out.innerHTML = `
      <div class="result">
        <div class="lbl">Renkler (soldan sağa)</div>
        <div style="font-weight:800;font-size:1.1rem;margin:4px 0">${b.map((k) => C[k].n).join(' – ')}</div>
        <div>${si(val, 'Ω', 4)} ± %${num(C[b[st.n - 1]].t)}</div>
      </div>
      ${!exact ? `<div class="tip"><b>Tam yazılamıyor</b>${st.n} bantla en yakın değer ${si(val, 'Ω', 4)}. ${st.n === 4 ? '5 bant seçersen daha hassas yazılır.' : ''}</div>` : ''}
      ${exact && st.n === 4 && !inE12 ? `<div class="note"><b>Standart değil</b>Bu değer E12 serisinde yok. En yakın standart değer: ${si(e12Near(R), 'Ω')}.</div>` : ''}`;
  }

  function drawAll() {
    $$('#mode button', el).forEach((x) => x.classList.toggle('on', x.dataset.v === st.mode));
    $$('#nb button', el).forEach((x) => x.classList.toggle('on', +x.dataset.v === st.n));
    if (st.sel >= st.n) st.sel = 0;
    drawResistor();
    if (st.mode === 'oku') drawRead(); else drawWrite();
  }

  $$('#mode button', el).forEach((x) => x.addEventListener('click', () => { st.mode = x.dataset.v; drawAll(); }));
  $$('#nb button', el).forEach((x) => x.addEventListener('click', () => { st.n = +x.dataset.v; drawAll(); }));
  drawAll();
}

/* ===================== Ohm kanunu ===================== */
function renderOhm(el) {
  el.innerHTML = `
    <p class="page-sub">Bildiğin <b>iki</b> değeri yaz; diğer ikisi hesaplanır.</p>
    <div class="card" id="f">
      ${unitField('V', 'Gerilim (V)', 'V', 'V', '', 'örn. 12')}
      ${unitField('I', 'Akım (I)', 'A', 'mA', '', 'örn. 20')}
      ${unitField('R', 'Direnç (R)', 'R', 'Ω', '', 'örn. 470')}
      ${unitField('P', 'Güç (P)', 'W', 'W', '', '')}
      <button class="btn ghost block" id="clr">Temizle</button>
    </div>
    <div id="out"></div>
    <div class="figure">
      <svg viewBox="0 0 200 150"><path d="M100 12 L186 138 H14 Z" fill="var(--accent-soft)" stroke="var(--accent)" stroke-width="3" stroke-linejoin="round"/>
        <line x1="50" y1="88" x2="150" y2="88" stroke="var(--accent)" stroke-width="2.5"/><line x1="100" y1="88" x2="100" y2="138" stroke="var(--accent)" stroke-width="2.5"/>
        <text x="100" y="72" text-anchor="middle" font-size="30" font-weight="800" fill="currentColor">V</text>
        <text x="68" y="126" text-anchor="middle" font-size="28" font-weight="800" fill="currentColor">I</text>
        <text x="132" y="126" text-anchor="middle" font-size="28" font-weight="800" fill="currentColor">R</text></svg>
      <figcaption>Ohm üçgeni: bulmak istediğini kapat. V = I × R · I = V / R · R = V / I</figcaption>
    </div>`;

  const f = $('#f', el);
  const update = () => {
    markFilled(f);
    const k = {};
    for (const id of ['V', 'I', 'R', 'P']) {
      const v = readUnit(f, id);
      if (isFinite(v)) k[id] = v;
    }
    const keys = Object.keys(k);
    const out = $('#out', el);
    if (keys.length < 2) { out.innerHTML = '<div class="result empty">İki değer gir</div>'; return; }
    if (keys.length > 2) { out.innerHTML = '<div class="result bad">Yalnızca iki değer gir. Fazla olanı sil.</div>'; return; }
    if (keys.some((x) => k[x] <= 0)) { out.innerHTML = '<div class="result bad">Değerler sıfırdan büyük olmalı.</div>'; return; }
    const r = solveOhm(k);
    const U = { V: 'V', I: 'A', R: 'Ω', P: 'W' };
    const N = { V: 'Gerilim', I: 'Akım', R: 'Direnç', P: 'Güç' };
    out.innerHTML = `<div class="result">
      <div class="kv">${['V', 'I', 'R', 'P'].map((x) => `<div class="${keys.includes(x) ? 'given' : 'calc'}"><div class="k">${N[x]} ${keys.includes(x) ? '(verilen)' : ''}</div><div class="v">${si(r[x], U[x])}</div></div>`).join('')}</div>
      <div class="steps">${r.steps.map((s) => `<div>${s}</div>`).join('')}</div></div>`;
  };
  onInput(f, update);
  $('#clr', el).addEventListener('click', () => { $$('input', f).forEach((i) => { i.value = ''; }); update(); });
  update();
}

export function solveOhm(k) {
  let { V, I, R, P } = k;
  const s = [];
  const v = (x) => si(x, 'V'), a = (x) => si(x, 'A'), o = (x) => si(x, 'Ω'), w = (x) => si(x, 'W');
  if (V != null && I != null) {
    R = V / I; P = V * I;
    s.push(`R = V / I = ${v(V)} / ${a(I)} = ${o(R)}`, `P = V × I = ${v(V)} × ${a(I)} = ${w(P)}`);
  } else if (V != null && R != null) {
    I = V / R; P = (V * V) / R;
    s.push(`I = V / R = ${v(V)} / ${o(R)} = ${a(I)}`, `P = V × I = ${v(V)} × ${a(I)} = ${w(P)}`);
  } else if (V != null && P != null) {
    I = P / V; R = (V * V) / P;
    s.push(`I = P / V = ${w(P)} / ${v(V)} = ${a(I)}`, `R = V / I = ${v(V)} / ${a(I)} = ${o(R)}`);
  } else if (I != null && R != null) {
    V = I * R; P = I * I * R;
    s.push(`V = I × R = ${a(I)} × ${o(R)} = ${v(V)}`, `P = V × I = ${v(V)} × ${a(I)} = ${w(P)}`);
  } else if (I != null && P != null) {
    V = P / I; R = V / I;
    s.push(`V = P / I = ${w(P)} / ${a(I)} = ${v(V)}`, `R = V / I = ${v(V)} / ${a(I)} = ${o(R)}`);
  } else if (R != null && P != null) {
    V = Math.sqrt(P * R); I = V / R;
    s.push(`V = √(P × R) = √(${w(P)} × ${o(R)}) = ${v(V)}`, `I = V / R = ${v(V)} / ${o(R)} = ${a(I)}`);
  }
  return { V, I, R, P, steps: s };
}

/* ===================== LED direnci ===================== */
const LEDS = [
  ['Kırmızı', 2.0, '#e53935'], ['Turuncu', 2.0, '#fb8c00'], ['Sarı', 2.1, '#fdd835'], ['Yeşil', 2.2, '#43a047'],
  ['Mavi', 3.1, '#1e88e5'], ['Beyaz', 3.1, '#eeeeee'], ['Kızılötesi (IR)', 1.3, '#6d4c41'],
];
const RATINGS = [[0.25, '1/4 W'], [0.5, '1/2 W'], [1, '1 W'], [2, '2 W'], [5, '5 W']];

function renderLed(el) {
  el.innerHTML = `
    <p class="page-sub">LED'i korumak için seri bağlanacak direnci bulur.</p>
    <div class="card" id="f">
      ${unitField('vs', 'Kaynak gerilimi', 'V', 'V', '5')}
      <label class="field"><span class="lbl">LED rengi</span>
        <select id="col">${LEDS.map(([n, vf], i) => `<option value="${i}">${n} (yaklaşık ${num(vf)} V)</option>`).join('')}</select></label>
      <label class="field"><span class="lbl">LED ileri gerilimi (U<sub>f</sub>)</span><span class="ui"><input id="vf" type="text" inputmode="decimal" value="2"><select disabled><option>V</option></select></span></label>
      ${unitField('if', 'LED akımı', 'A', 'mA', '20')}
      <label class="field"><span class="lbl">Seri bağlı LED sayısı</span>
        <select id="cnt">${[1, 2, 3, 4, 5].map((n) => `<option>${n}</option>`).join('')}</select></label>
    </div>
    <div id="out"></div>
    <div class="note"><b>Formül</b>R = (U<sub>kaynak</sub> − n × U<sub>f</sub>) / I<sub>LED</sub></div>
    <div class="tip"><b>Bilgi</b>Standart 5 mm LED'ler genelde 10–20 mA ile çalışır. Datasheet'teki değer her zaman önceliklidir.</div>`;

  const f = $('#f', el);
  $('#col', el).addEventListener('change', () => { $('#vf', el).value = String(LEDS[+$('#col', el).value][1]).replace('.', ','); update(); });

  function update() {
    const vs = readUnit(f, 'vs'), i = readUnit(f, 'if');
    const vf = parseNum($('#vf', el).value), n = +$('#cnt', el).value;
    const color = LEDS[+$('#col', el).value][2];
    const out = $('#out', el);
    if (!ok(vs) || !ok(i) || !ok(vf)) { out.innerHTML = '<div class="result empty">Değerleri gir</div>'; return; }
    const vr = vs - n * vf;
    if (vr <= 0) {
      out.innerHTML = `<div class="result bad">Kaynak gerilimi yetmiyor: ${n} LED için en az ${si(n * vf, 'V')} gerekli, kaynak ${si(vs, 'V')}.</div>`;
      return;
    }
    const R = vr / i;
    const Rs = e12Up(R);
    const iReal = vr / Rs;
    const p = iReal * iReal * Rs;
    const rating = (RATINGS.find(([w]) => w >= p * 2) || RATINGS[RATINGS.length - 1])[1];
    out.innerHTML = `<div class="result">
      <div style="display:flex;align-items:center;gap:14px">
        <svg viewBox="0 0 40 52" width="40" height="52"><circle cx="20" cy="18" r="15" fill="${color}" opacity=".35"/><path d="M8 34V18a12 12 0 0 1 24 0v16z" fill="${color}" stroke="rgba(0,0,0,.3)"/><rect x="6" y="34" width="28" height="4" fill="${color}" stroke="rgba(0,0,0,.3)"/><path d="M14 38v12M26 38v8" stroke="#999" stroke-width="2"/></svg>
        <div><div class="lbl">Kullanılacak standart direnç</div><div class="big">${si(Rs, 'Ω')}</div></div>
      </div>
      <div class="kv" style="margin-top:12px">
        <div class="calc"><div class="k">Hesaplanan</div><div class="v">${si(R, 'Ω')}</div></div>
        <div class="calc"><div class="k">Gerçek akım</div><div class="v">${si(iReal, 'A')}</div></div>
        <div class="calc"><div class="k">Dirençteki güç</div><div class="v">${si(p, 'W')}</div></div>
        <div class="calc"><div class="k">Önerilen güç</div><div class="v">${rating}</div></div>
      </div>
      <div class="steps">
        <div>Dirençteki gerilim = ${si(vs, 'V')} − ${n} × ${si(vf, 'V')} = ${si(vr, 'V')}</div>
        <div>R = ${si(vr, 'V')} / ${si(i, 'A')} = ${si(R, 'Ω')} → ${Math.abs(Rs - R) < R * 1e-6 ? 'standart değer' : 'bir üst standart'}: ${si(Rs, 'Ω')}</div>
      </div></div>`;
  }
  onInput(f, update);
  update();
}

/* ===================== Seri / paralel ===================== */
function renderSeriesParallel(el) {
  let rows = [['1', 1e3], ['2,2', 1e3], ['4,7', 1e3]];
  el.innerHTML = `
    <p class="page-sub">Direnç değerlerini gir; seri ve paralel eşdeğerini birlikte gösterir.</p>
    <div class="card"><div class="rlist" id="list"></div>
      <button class="btn ghost block" id="add">+ Direnç ekle</button></div>
    <div id="out"></div>
    <div class="note"><b>Seri</b>R<sub>T</sub> = R<sub>1</sub> + R<sub>2</sub> + … &nbsp;·&nbsp; Akım her dirençte aynıdır.</div>
    <div class="note"><b>Paralel</b>1/R<sub>T</sub> = 1/R<sub>1</sub> + 1/R<sub>2</sub> + … &nbsp;·&nbsp; Gerilim her dirençte aynıdır. Sonuç en küçük dirençten bile küçüktür.</div>`;

  const list = $('#list', el);
  function drawRows() {
    list.innerHTML = rows.map(([v, m], i) => `
      <span class="ui" data-i="${i}">
        <input type="text" inputmode="decimal" value="${v}" placeholder="R${i + 1}" aria-label="R${i + 1}">
        <select aria-label="R${i + 1} birimi">${[['Ω', 1], ['kΩ', 1e3], ['MΩ', 1e6]].map(([n, k]) => `<option value="${k}"${k === m ? ' selected' : ''}>${n}</option>`).join('')}</select>
        <button class="del" aria-label="Sil">×</button>
      </span>`).join('');
    $$('.del', list).forEach((b) => b.addEventListener('click', () => {
      const i = +b.parentElement.dataset.i;
      if (rows.length > 1) { rows.splice(i, 1); drawRows(); }
    }));
    calc();
  }
  function readRows() {
    rows = $$('.ui', list).map((u) => [$('input', u).value, +$('select', u).value]);
  }
  function calc() {
    readRows();
    const vals = rows.map(([v, m]) => parseNum(v) * m).filter(ok);
    const out = $('#out', el);
    if (vals.length === 0) { out.innerHTML = '<div class="result empty">Değer gir</div>'; return; }
    const s = vals.reduce((a, b) => a + b, 0);
    const p = 1 / vals.reduce((a, b) => a + 1 / b, 0);
    out.innerHTML = `<div class="result"><div class="kv">
      <div class="calc"><div class="k">Seri bağlı</div><div class="v">${si(s, 'Ω', 4)}</div></div>
      <div class="calc"><div class="k">Paralel bağlı</div><div class="v">${si(p, 'Ω', 4)}</div></div></div>
      <div class="steps">
        <div>Seri: ${vals.map((x) => si(x, 'Ω')).join(' + ')} = ${si(s, 'Ω', 4)}</div>
        ${vals.length === 2 ? `<div>Paralel (iki direnç): R₁×R₂ / (R₁+R₂) = ${si(p, 'Ω', 4)}</div>` : `<div>Paralel: 1 / (${vals.map((x) => '1/' + si(x, 'Ω')).join(' + ')}) = ${si(p, 'Ω', 4)}</div>`}
      </div></div>`;
  }
  list.addEventListener('input', calc);
  list.addEventListener('change', calc);
  $('#add', el).addEventListener('click', () => { readRows(); rows.push(['', 1e3]); drawRows(); $$('input', list).at(-1).focus(); });
  drawRows();
}

/* ===================== Gerilim bölücü ===================== */
function renderDivider(el) {
  el.innerHTML = `
    <p class="page-sub">İki seri direnç, giriş gerilimini böler. Çıkış R2'nin üzerinden alınır.</p>
    <div class="figure"><svg viewBox="0 0 220 170" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round">
      <path d="M60 15h60v20M120 70v35M120 140v15H60"/>
      <path d="M120 35l-8 3 16 5-16 5 16 5-16 5 16 5-8 3" /><path d="M120 105l-8 3 16 5-16 5 16 5-16 5 16 5-8 3"/>
      <path d="M120 88h60" /><circle cx="180" cy="88" r="4" fill="currentColor"/><circle cx="60" cy="15" r="4" fill="currentColor"/><circle cx="60" cy="155" r="4" fill="currentColor"/>
      <g fill="currentColor" stroke="none" font-size="14" font-weight="700"><text x="50" y="20" text-anchor="end">V<tspan font-size="10">giriş</tspan></text><text x="140" y="58">R1</text><text x="140" y="128">R2</text><text x="160" y="80">V<tspan font-size="10">çıkış</tspan></text><text x="50" y="160" text-anchor="end">0 V</text></g>
    </svg></div>
    <div class="card" id="f">
      ${unitField('vin', 'Giriş gerilimi', 'V', 'V', '12')}
      ${unitField('r1', 'R1 (üstteki)', 'R', 'kΩ', '10')}
      ${unitField('r2', 'R2 (alttaki)', 'R', 'kΩ', '4,7')}
    </div>
    <div id="out"></div>
    <div class="note"><b>Formül</b>V<sub>çıkış</sub> = V<sub>giriş</sub> × R2 / (R1 + R2)</div>
    <div class="tip"><b>Dikkat</b>Çıkışa bir yük bağlanırsa (yük direnci R2'ye paralel olur) çıkış gerilimi düşer. Bölücü, güç beslemek için değil, ölçüm ve referans gerilimi için kullanılır.</div>`;
  const f = $('#f', el);
  const update = () => {
    const vin = readUnit(f, 'vin'), r1 = readUnit(f, 'r1'), r2 = readUnit(f, 'r2');
    const out = $('#out', el);
    if (!ok(vin) || !ok(r1) || !ok(r2)) { out.innerHTML = '<div class="result empty">Değerleri gir</div>'; return; }
    const vout = (vin * r2) / (r1 + r2), i = vin / (r1 + r2);
    out.innerHTML = `<div class="result"><div class="lbl">Çıkış gerilimi</div><div class="big">${si(vout, 'V')}</div>
      <div class="kv" style="margin-top:12px">
        <div class="calc"><div class="k">Devre akımı</div><div class="v">${si(i, 'A')}</div></div>
        <div class="calc"><div class="k">R1 üzerindeki</div><div class="v">${si(vin - vout, 'V')}</div></div></div>
      <div class="steps"><div>V<sub>çıkış</sub> = ${si(vin, 'V')} × ${si(r2, 'Ω')} / (${si(r1, 'Ω')} + ${si(r2, 'Ω')}) = ${si(vout, 'V')}</div></div></div>`;
  };
  onInput(f, update);
  update();
}

/* ===================== Kondansatör kodu ===================== */
const TOL = { B: '±0,1 pF', C: '±0,25 pF', D: '±0,5 pF', F: '±%1', G: '±%2', J: '±%5', K: '±%10', M: '±%20', Z: '+%80 / −%20' };

// Harfli ve noktalı kodlar: 5n6, 47p, n47, 4µ7, 0.1
function harfli(s) {
  const m = s.match(/^(\d*)([PNUµΜ.,])(\d*)([BCDFGJKMZ])?$/);
  if (!m || !(m[1] || m[3])) return null;
  const k = m[2], v = Number(`${m[1] || 0}.${m[3] || 0}`), [birim, kat] = k === 'P' ? ['pF', 1] : k === 'N' ? ['nF', 1e3] : ['µF', 1e6];
  if (!(v > 0)) return null;
  return { pf: +(v * kat).toPrecision(9), tol: m[4], why: `${/[.,]/.test(k) ? 'Noktalı değer µF’dır' : `Harf ${birim} demektir`}: ${num(v, 6)} ${birim}` };
}
const sonuc = (pf, tol, why) => `<div class="result"><div class="lbl">Kapasite</div><div class="big">${si(pf * 1e-12, 'F')}</div>
      <div class="kv" style="margin-top:12px">
        <div class="calc"><div class="k">pF</div><div class="v">${num(pf, 6)}</div></div>
        <div class="calc"><div class="k">nF</div><div class="v">${num(pf / 1e3, 6)}</div></div>
        <div class="calc"><div class="k">µF</div><div class="v">${num(pf / 1e6, 6)}</div></div>
        <div class="calc"><div class="k">Tolerans</div><div class="v">${tol ? TOL[tol] : '—'}</div></div></div>
      <div class="steps"><div>${why}</div></div></div>`;

function renderCap(el) {
  el.innerHTML = `
    <p class="page-sub">Seramik ve polyester kondansatörlerin üzerindeki sayı kodunu çözer.</p>
    <div class="card">
      <label class="field"><span class="lbl">Kondansatör kodu</span>
        <span class="ui"><input id="code" type="text" autocomplete="off" autocapitalize="characters" placeholder="örn. 104 ya da 473J" value="104"></span></label>
      <div class="chips">${['101', '102', '103', '104', '105', '223', '474', '22', '5n6', '47p', '0.1'].map((c) => `<button class="chip" data-c="${c}">${c}</button>`).join('')}</div>
      <div id="out"></div>
    </div>
    <div class="note"><b>Nasıl okunur?</b>İlk iki rakam sayıdır, üçüncü rakam arkasına kaç sıfır geleceğini söyler. Sonuç <b>pikofarad (pF)</b> cinsindendir.<br>104 → 10 ve 4 sıfır → 100 000 pF = 100 nF = 0,1 µF<br><b class="in">Harfli kod:</b> n ve p hem birimdir hem virgülün yerini tutar: 5n6 = 5,6 nF, 47p = 47 pF. <b class="in">Noktalı kod</b> µF’dır: 0.1 = 0,1 µF.</div>
    <div class="tbl-wrap"><table class="tbl"><tr><th>Harf</th><th>Tolerans</th></tr>
      ${Object.entries(TOL).map(([k, v]) => `<tr><td><b>${k}</b></td><td>${v}</td></tr>`).join('')}</table></div>
    <div class="tip"><b>Elektrolitik kondansatörler</b>Kod kullanmaz; değeri (örn. 100 µF 25 V) doğrudan yazar. Kutupludur: şeritli bacak eksidir.</div>`;

  const inp = $('#code', el);
  const update = () => {
    const s = inp.value.trim().toUpperCase().replace(/\s/g, '');
    const out = $('#out', el);
    const m = s.match(/^(\d)(\d)(\d)?([BCDFGJKMZ])?$/), h = m ? null : harfli(s);
    $$('.chip', el).forEach((c) => c.classList.toggle('on', c.dataset.c.toUpperCase() === s));
    if (h) { out.innerHTML = sonuc(h.pf, h.tol, h.why); return; }
    if (!m) { out.innerHTML = `<div class="result ${s ? 'bad' : 'empty'}">${s ? 'Kodu anlayamadım. Örnek: 104, 473J, 5n6, 0.1' : 'Bir kod yaz'}</div>`; return; }
    const base = Number(m[1] + m[2]);
    let mul = 1;
    if (m[3] != null) {
      const d = +m[3];
      mul = d === 8 ? 0.01 : d === 9 ? 0.1 : Math.pow(10, d);
    }
    if (m[3] != null && (m[3] === '6' || m[3] === '7')) {
      out.innerHTML = '<div class="result bad">Çarpan rakamı 6 ya da 7 olmaz; kodu kontrol et.</div>';
      return;
    }
    const pf = base * mul;
    out.innerHTML = sonuc(pf, m[4], m[3] != null ? `${base} × ${num(mul, 6)} = ${num(pf, 6)} pF` : `İki rakamlı kod doğrudan pF: ${base} pF`);
  };
  inp.addEventListener('input', update);
  $$('.chip', el).forEach((c) => c.addEventListener('click', () => { inp.value = c.dataset.c; update(); }));
  update();
}


/* ===================== 555 zamanlayıcı ===================== */
function render555(el) {
  const st = { mode: 'astable', trigEnd: 0 };
  el.innerHTML = `
    <p class="page-sub">Direnç ve kondansatör değerlerine göre 555'in frekansını ya da süresini hesaplar.</p>
    <div class="seg" id="m"><button data-v="astable" class="on">Kararsız (flaşör)</button><button data-v="mono">Tek kararlı (zamanlayıcı)</button></div>
    <div class="card">
      <div class="led555-row"><div class="led555" id="led"></div><div class="small muted" id="ledTxt"></div></div>
      <div id="wave" class="figure" style="margin:12px 0"></div>
      <div id="f"></div>
    </div>
    <div id="out"></div>
    <div id="formula"></div>`;
  const f = $('#f', el);

  function form() {
    $$('#m button', el).forEach((b) => b.classList.toggle('on', b.dataset.v === st.mode));
    if (st.mode === 'astable') {
      f.innerHTML = `${unitField('r1', 'R1 (7 ile 8. bacak arası)', 'R', 'kΩ', '1')}
        ${unitField('r2', 'R2 (6 ile 7. bacak arası)', 'R', 'kΩ', '10')}
        ${unitField('c', 'C (6. bacaktan toprağa)', 'C', 'µF', '10')}`;
      $('#formula', el).innerHTML = `<div class="note"><b>Formüller</b>t<sub>1</sub> = 0,693 (R1 + R2) C · t<sub>0</sub> = 0,693 R2 C · f = 1,44 / ((R1 + 2R2) C)</div>
        <div class="tip"><b>Bilgi</b>R1 en az 1 kΩ olmalı; çok küçük olursa 7. bacaktaki deşarj transistörü zorlanır.</div>`;
    } else {
      f.innerHTML = `${unitField('r', 'R (8 ile 6–7. bacak arası)', 'R', 'kΩ', '100')}
        ${unitField('c', 'C (6–7. bacaktan toprağa)', 'C', 'µF', '10')}
        <button class="btn block" id="trig">Tetikle (butona bas)</button>`;
      $('#trig', el).addEventListener('click', () => {
        const t = calc().t;
        if (t > 0) st.trigEnd = performance.now() + t * 1000;
      });
      $('#formula', el).innerHTML = `<div class="note"><b>Formül</b>t = 1,1 × R × C · Tetikleme (2. bacak) kısa süre 0'a çekilince çıkış t süresince 1 olur.</div>`;
    }
    update();
  }

  function calc() {
    if (st.mode === 'astable') {
      const r1 = readUnit(f, 'r1'), r2 = readUnit(f, 'r2'), c = readUnit(f, 'c');
      if (!ok(r1) || !ok(r2) || !ok(c)) return {};
      const t1 = 0.693 * (r1 + r2) * c, t0 = 0.693 * r2 * c;
      return { r1, r2, c, t1, t0, T: t1 + t0, fr: 1 / (t1 + t0), duty: t1 / (t1 + t0) };
    }
    const r = readUnit(f, 'r'), c = readUnit(f, 'c');
    if (!ok(r) || !ok(c)) return {};
    return { r, c, t: 1.1 * r * c };
  }

  function update() {
    const v = calc();
    const out = $('#out', el);
    const wave = $('#wave', el);
    if (st.mode === 'astable') {
      if (!v.T) { out.innerHTML = '<div class="result empty">Değerleri gir</div>'; wave.innerHTML = ''; return; }
      const w1 = 130 * v.duty, w0 = 130 - w1;
      let d = 'M10 70';
      let x = 10;
      for (let i = 0; i < 2; i++) { d += `V20H${(x + w1).toFixed(1)}V70H${(x + w1 + w0).toFixed(1)}`; x += 130; }
      wave.innerHTML = `<svg viewBox="0 0 290 95" fill="none" stroke-linecap="round" stroke-linejoin="round">
        <path d="M10 70H282" stroke="var(--muted)" stroke-width="1"/>
        <path d="${d}" stroke="var(--accent)" stroke-width="2.6"/>
        <text x="${10 + w1 / 2}" y="14" font-size="11" text-anchor="middle" fill="currentColor">t₁</text>
        <text x="${10 + w1 + w0 / 2}" y="86" font-size="11" text-anchor="middle" fill="currentColor">t₀</text></svg>
        <figcaption>3. bacaktaki çıkış dalgası</figcaption>`;
      out.innerHTML = `<div class="result"><div class="lbl">Frekans</div><div class="big">${si(v.fr, 'Hz')}</div>
        <div class="kv" style="margin-top:12px">
          <div class="calc"><div class="k">Periyot (T)</div><div class="v">${si(v.T, 's')}</div></div>
          <div class="calc"><div class="k">Doluluk oranı</div><div class="v">%${num(v.duty * 100, 3)}</div></div>
          <div class="calc"><div class="k">Yanık (t₁)</div><div class="v">${si(v.t1, 's')}</div></div>
          <div class="calc"><div class="k">Sönük (t₀)</div><div class="v">${si(v.t0, 's')}</div></div></div>
        <div class="steps"><div>t₁ = 0,693 × (${si(v.r1, 'Ω')} + ${si(v.r2, 'Ω')}) × ${si(v.c, 'F')} = ${si(v.t1, 's')}</div>
          <div>t₀ = 0,693 × ${si(v.r2, 'Ω')} × ${si(v.c, 'F')} = ${si(v.t0, 's')}</div>
          <div>f = 1 / (t₁ + t₀) = ${si(v.fr, 'Hz')}</div></div></div>`;
    } else {
      wave.innerHTML = `<svg viewBox="0 0 290 95" fill="none" stroke-linecap="round" stroke-linejoin="round">
        <path d="M10 70H282" stroke="var(--muted)" stroke-width="1"/>
        <path d="M10 70H60V20H200V70H280" stroke="var(--accent)" stroke-width="2.6"/>
        <path d="M60 80H200" stroke="currentColor" stroke-width="1"/><path d="M60 80l5 -3M60 80l5 3M200 80l-5 -3M200 80l-5 3" stroke="currentColor" stroke-width="1"/>
        <text x="130" y="92" font-size="11" text-anchor="middle" fill="currentColor">t = 1,1 R C</text>
        <text x="60" y="14" font-size="10" text-anchor="middle" fill="currentColor">tetik</text></svg>
        <figcaption>Tetiklenince çıkış t süresince 1 olur</figcaption>`;
      if (!v.t) { out.innerHTML = '<div class="result empty">Değerleri gir</div>'; return; }
      out.innerHTML = `<div class="result"><div class="lbl">Çıkışın 1 kalma süresi</div><div class="big">${si(v.t, 's')}</div>
        ${v.t >= 60 ? `<div>≈ ${num(v.t / 60, 3)} dakika</div>` : ''}
        <div class="steps"><div>t = 1,1 × ${si(v.r, 'Ω')} × ${si(v.c, 'F')} = ${si(v.t, 's')}</div></div></div>`;
    }
  }

  // LED'i gerçek zamanlı yak/söndür
  const led = $('#led', el), txt = $('#ledTxt', el);
  function tick(now) {
    if (!led.isConnected) return;
    const v = calc();
    let on = false, msg = '';
    if (st.mode === 'astable') {
      if (v.T) {
        if (v.fr > 25) { on = 'half'; msg = `${si(v.fr, 'Hz')}: göz yanıp sönmeyi ayırt edemez, LED sürekli yanıyor gibi görünür. Hoparlör bağlansaydı ses duyardın.`; }
        else if (v.T > 30) { on = ((now / 1000) % v.T) / v.T < v.duty; msg = 'Periyot çok uzun; LED çok yavaş yanıp söner.'; }
        else { on = ((now / 1000) % v.T) / v.T < v.duty; msg = `LED saniyede ${num(v.fr, 3)} kez yanıp söner.`; }
      }
    } else {
      const left = (st.trigEnd - now) / 1000;
      on = left > 0;
      msg = on ? `Çıkış 1 · kalan: ${num(left, 2)} s` : 'Tetikle düğmesine bas, LED hesaplanan süre kadar yansın.';
    }
    led.classList.toggle('on', on === true);
    led.classList.toggle('half', on === 'half');
    if (txt.textContent !== msg) txt.textContent = msg;
    requestAnimationFrame(tick);
  }

  $$('#m button', el).forEach((b) => b.addEventListener('click', () => { st.mode = b.dataset.v; st.trigEnd = 0; form(); }));
  onInput(f, update);
  form();
  requestAnimationFrame(tick);
}
