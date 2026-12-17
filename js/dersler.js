// Ders kitabı bölümü: ders sayfası, öğrenme birimi sayfası, uygulama föyleri
import { $, $$, store, si, num, esc, parseNum, UNITS } from './util.js';
import { TOPICS } from './topics.js';
import { CALCS } from './calc.js';
import { KITAP, birimById, birimTopics } from './kitap.js';

const topic = (id) => TOPICS.find((t) => t.id === id);
const zigH = (x, y) => `M${x} ${y} l5 -8 l10 16 l10 -16 l10 16 l10 -16 l10 16 l5 -8`;
const zigV = (x, y) => `M${x} ${y} l-8 5 l16 10 l-16 10 l16 10 l-16 10 l16 10 l-8 5`;
const svg = (vb, body) => `<svg viewBox="${vb}" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">${body}</svg>`;
const label = (x, y, t, size = 12) => `<text x="${x}" y="${y}" font-size="${size}" font-weight="700" fill="currentColor" stroke="none" text-anchor="middle">${t}</text>`;
const bat = (x, cy) => `<path d="M${x - 15} ${cy - 5}h30M${x - 8} ${cy + 5}h16" stroke-width="3"/>${label(x - 26, cy + 4, 'E')}`;

/* ===================== Ders sayfası ===================== */
export function renderDers(el) {
  const read = store.get('readTopics', []);
  el.innerHTML = `
    <a class="back" href="#/">← Ana sayfa</a>
    <div class="card course-head">
      <div class="eyebrow">${KITAP.sinif} · ${KITAP.alan}</div>
      <h1 style="margin:.2em 0">${KITAP.title}</h1>
      <p class="small muted" style="margin:0">Ders kitabındaki öğrenme birimleri, kitaptaki sırayla. Birimler hazırlandıkça açılır.</p>
    </div>
    <div class="list">
      ${KITAP.birimler.map((b) => {
        if (!b.id) return `<div class="row-link off"><span class="num">${b.no}</span><div><b>${b.title}</b><small>Hazırlanıyor</small></div></div>`;
        const ids = birimTopics(b);
        const done = ids.filter((id) => read.includes(id)).length;
        return `<a class="row-link" href="#/birim/${b.id}"><span class="num">${b.no}</span>
          <div><b>${b.title}</b><small>${ids.length} konu · ${b.uygulamalar.length} uygulama · ${done} okundu</small>
          <span class="mini-bar"><i style="width:${(done / ids.length) * 100}%"></i></span></div><span class="chev">›</span></a>`;
      }).join('')}
    </div>`;
}

/* ===================== Öğrenme birimi sayfası ===================== */
export function renderBirim(el, id) {
  const b = birimById(id);
  if (!b) { renderDers(el); return; }
  const read = store.get('readTopics', []);
  const ids = birimTopics(b);
  const done = ids.filter((x) => read.includes(x)).length;
  const best = store.get('quizBest', {})['birim:' + b.id];
  el.innerHTML = `
    <a class="back" href="#/ders">← ${KITAP.sinif} ${KITAP.title}</a>
    <div class="card course-head">
      <div class="eyebrow">${b.no}. Öğrenme Birimi</div>
      <h1 style="margin:.2em 0">${b.title}</h1>
      <details class="st"><summary class="small">Bu birimde neler öğreneceksin?</summary>
        <ul class="small" style="margin:.5em 0 0">${b.hedefler.map((h) => `<li>${h}</li>`).join('')}</ul></details>
      <div class="progress" style="margin:10px 0 4px"><i style="width:${(done / ids.length) * 100}%"></i></div>
      <div class="small muted">${done} / ${ids.length} konu okundu${best != null ? ` · Birim testinde en iyi: %${best}` : ''}</div>
    </div>
    ${b.bolumler.map((s) => `
      <h2 class="unit-title"><span>${s.no}</span>${s.title}</h2>
      <div class="list">
        ${s.konular.map((tid) => {
          const t = topic(tid);
          return `<a class="row-link" href="#/konu/${t.id}?birim=${b.id}"><span class="num">${s.no.split('.')[1]}</span>
            <div><b>${t.title}</b><small>${t.short}</small></div>
            ${read.includes(t.id) ? '<span class="badge">Okundu</span>' : '<span class="chev">›</span>'}</a>`;
        }).join('')}
      </div>
      ${s.araclar ? `<div class="chips" style="margin:8px 0 0">${s.araclar.map((cid) => {
        const c = CALCS.find((x) => x.id === cid);
        return `<a class="chip" href="#/hesapla/${c.id}">Hesapla: ${c.title}</a>`;
      }).join('')}</div>` : ''}`).join('')}
    <h2 class="unit-title"><span>Atölye</span>Uygulamalar</h2>
    <p class="small muted" style="margin-top:-4px">Atölyede kurduğun devrede ölçtüğün değerleri gir; site hesaplananla karşılaştırır.</p>
    <div class="list">
      ${b.uygulamalar.map((n) => {
        const u = UYG[n];
        const saved = store.get(`uyg_${b.id}_${n}`, null);
        const filled = saved && Object.entries(saved).some(([k, v]) => k.startsWith('m_') && v !== '');
        return `<a class="row-link" href="#/uygulama/${b.id}/${n}"><span class="num copper">U${n}</span>
          <div><b>${u.title}</b><small>${u.short}</small></div>
          ${filled ? '<span class="badge">Dolduruldu</span>' : '<span class="chev">›</span>'}</a>`;
      }).join('')}
    </div>
    <h2 class="unit-title"><span>Sınav</span>Birim testi</h2>
    <div class="card">
      <p style="margin-top:0">Birimin bütün konularından karışık <b>15 soru</b>. Her sorudan sonra açıklamasını görürsün.</p>
      <a class="btn block" href="#/test?birim=${b.id}">Birim testini çöz</a>
    </div>`;
}

/* ===================== Uygulama föyleri ===================== */
const R3 = ['R1', 'R2', 'R3'];
const FIG = {
  seri: svg('0 0 300 130', `<path d="M30 65V20h20M110 20h10M180 20h10M250 20h20v95H30V75"/>${bat(30, 70)}
    <path d="${zigH(50, 20)}"/><path d="${zigH(120, 20)}"/><path d="${zigH(190, 20)}"/>
    ${label(80, 46, 'R1')}${label(150, 46, 'R2')}${label(220, 46, 'R3')}`),
  esdeger: svg('0 0 300 200', `
    ${label(150, 14, 'Seri: uçlar A–B', 11)}<path d="M20 30h20M100 30h10M170 30h10M240 30h20"/><path d="${zigH(40, 30)}"/><path d="${zigH(110, 30)}"/><path d="${zigH(180, 30)}"/>
    <circle cx="18" cy="30" r="4"/><circle cx="262" cy="30" r="4"/>${label(18, 52, 'A', 11)}${label(262, 52, 'B', 11)}
    ${label(150, 76, 'Karışık: R1 seri, R2 ∥ R3', 11)}<path d="M20 120h20M100 120h40M140 95v50M140 95h30M140 145h30M230 95h20v50h-20M250 120h12"/>
    <path d="${zigH(40, 120)}"/><path d="${zigH(170, 95)}"/><path d="${zigH(170, 145)}"/>
    <circle cx="18" cy="120" r="4"/><circle cx="264" cy="120" r="4"/>${label(70, 108, 'R1', 11)}${label(200, 84, 'R2', 11)}${label(200, 172, 'R3', 11)}
    ${label(150, 196, 'Paralel: üç direncin uçları aynı iki noktada', 11)}`),
  tek: svg('0 -22 300 162', `<path d="M40 70V25h90M190 25h70v35M260 90v35H40V80"/>${bat(40, 75)}
    <path d="${zigH(130, 25)}"/>${label(160, 52, 'R')}
    <circle cx="260" cy="75" r="15" fill="var(--card)"/>${label(260, 80, 'A', 13)}
    <path d="M130 25V-4h18M172 -4h18V25" stroke="var(--accent)" stroke-dasharray="5 4"/>
    <circle cx="160" cy="-4" r="12" fill="var(--card)" stroke="var(--accent)"/>${label(160, 1, 'V', 13)}`),
  paralel: svg('0 0 300 150', `<path d="M30 70V20h220M30 80v50h220"/>${bat(30, 75)}
    ${[110, 180, 250].map((x, i) => `<path d="M${x} 20v25M${x} 105v25"/><path d="${zigV(x, 45)}"/>${label(x + 22, 80, 'R' + (i + 1))}`).join('')}`),
};

const UYG = {
  1: {
    title: 'Dirençli Devrelerde Eşdeğer Direnç Ölçümü', short: 'Seri, paralel ve karışık bağlantıda eşdeğer direnç',
    amac: 'Dirençlerin değerini renk kodundan ve ölçerek bulmak; seri, paralel ve karışık bağlantıda eşdeğer direnci hesaplayıp ölçmek.',
    malzeme: ['Breadboard', 'Farklı değerde 3 adet direnç (ör. 1 kΩ, 2,2 kΩ, 4,7 kΩ)', 'Multimetre', 'Bağlantı kabloları'],
    adimlar: [
      'Dirençlerin değerlerini renk kodundan bul ve aşağıya yaz.',
      'Multimetreyi Ω kademesine al; her direnci tek başına ölçüp yaz.',
      'Üç direnci breadboardda seri bağla; iki uç arasını ölç.',
      'Üç direnci paralel bağla; ortak iki uç arasını ölç.',
      'R1 seri, R2 ile R3 paralel olacak şekilde bağla; iki uç arasını ölç.',
      'Ölçümlerini hesaplanan değerlerle karşılaştır ve farkların sebebini düşün.',
    ],
    fig: 'esdeger',
    inputs: [['R1', 'R', 'kΩ', '1'], ['R2', 'R', 'kΩ', '2,2'], ['R3', 'R', 'kΩ', '4,7']],
    rows: (v) => [
      ['R1 (tek başına)', 'R', v.R1], ['R2 (tek başına)', 'R', v.R2], ['R3 (tek başına)', 'R', v.R3],
      ['Seri eşdeğer', 'R', v.R1 + v.R2 + v.R3, 'R1 + R2 + R3'],
      ['Paralel eşdeğer', 'R', 1 / (1 / v.R1 + 1 / v.R2 + 1 / v.R3), '1 / (1/R1 + 1/R2 + 1/R3)'],
      ['Karışık eşdeğer', 'R', v.R1 + (v.R2 * v.R3) / (v.R2 + v.R3), 'R1 + (R2 × R3) / (R2 + R3)'],
    ],
  },
  2: {
    title: 'Tek Dirençli Devrede Akım ve Gerilim Ölçümü', short: 'Ohm kanununu ölçerek doğrulama',
    amac: 'Tek dirençli devrede direncin gerilimini ve devre akımını ölçmek; sonuçları Ohm kanunuyla karşılaştırmak.',
    malzeme: ['Ayarlı DC güç kaynağı ya da 9 V pil', 'Breadboard', '1 adet direnç (ör. 1 kΩ)', 'Multimetre (1 ya da 2 adet)', 'Bağlantı kabloları'],
    adimlar: [
      'Direnci enerjisizken ölç ve değerini yaz.',
      'Devreyi şemadaki gibi kur; akım ölçmek için multimetreyi devreye seri bağla.',
      'Kaynağı aç, direncin uçlarındaki gerilimi paralel bağlı voltmetreyle ölç.',
      'Devre akımını ampermetreden oku.',
      'Kaynak gerilimini değiştirip ölçümleri tekrarla: gerilim artınca akım nasıl değişiyor?',
      'Enerjiyi kes; multimetrenin kırmızı probunu VΩ soketine geri tak.',
    ],
    fig: 'tek',
    inputs: [['E', 'V', 'V', '9'], ['R', 'R', 'kΩ', '1']],
    rows: (v) => [
      ['Direnç R', 'R', v.R],
      ['Direnç gerilimi V', 'V', v.E, 'V = E'],
      ['Devre akımı I', 'A', v.E / v.R, 'I = E / R'],
    ],
    extra: (m) => (m[1] > 0 && m[2] > 0 ? `Ölçümlerinden direnç: R = V / I = ${si(m[1], 'V')} / ${si(m[2], 'A')} = <b>${si(m[1] / m[2], 'Ω')}</b>. Ölçtüğün direnç değerine yakın mı?` : ''),
  },
  3: {
    title: 'Çok Dirençli Devrelerde Akım ve Gerilim Ölçümü', short: 'Kirchhoff kanunlarını ölçerek doğrulama',
    amac: 'Seri devrede gerilimleri, paralel devrede kol akımlarını ölçmek; Kirchhoff gerilimler ve akımlar kanunlarını doğrulamak.',
    malzeme: ['Ayarlı DC güç kaynağı ya da 9 V pil', 'Breadboard', 'Farklı değerde 3 adet direnç', 'Multimetre', 'Bağlantı kabloları'],
    adimlar: [
      'Üç direnci seri bağla, kaynağı bağla.',
      'Devre akımını ölç (multimetre seri).',
      'Her direncin uçlarındaki gerilimi ölç (multimetre paralel); toplamı kaynak gerilimiyle karşılaştır.',
      'Enerjiyi kes, dirençleri paralel bağla, kaynağı bağla.',
      'Her kolun akımını ve ana kol akımını ölç; kol akımlarının toplamını ana akımla karşılaştır.',
      'Ölçüm bitince enerjiyi kes ve probları VΩ soketine al.',
    ],
    fig: ['seri', 'paralel'],
    inputs: [['E', 'V', 'V', '9'], ['R1', 'R', 'kΩ', '1'], ['R2', 'R', 'kΩ', '2,2'], ['R3', 'R', 'kΩ', '4,7']],
    rows: (v) => {
      const rt = v.R1 + v.R2 + v.R3, i = v.E / rt;
      return [
        ['Seri: devre akımı I', 'A', i, 'I = E / (R1 + R2 + R3)', 'Seri bağlantı'],
        ...R3.map((r, k) => [`Seri: ${r} gerilimi V${k + 1}`, 'V', i * v[r], `V${k + 1} = I × ${r}`]),
        ...R3.map((r, k) => [`Paralel: ${r} akımı I${k + 1}`, 'A', v.E / v[r], `I${k + 1} = E / ${r}`, k === 0 ? 'Paralel bağlantı' : null]),
        ['Paralel: ana akım I', 'A', v.E / v.R1 + v.E / v.R2 + v.E / v.R3, 'I = I1 + I2 + I3'],
      ];
    },
    extra: (m, v) => {
      const out = [];
      if (m[1] > 0 && m[2] > 0 && m[3] > 0) out.push(`<b>Gerilimler kanunu:</b> V1 + V2 + V3 = ${si(m[1] + m[2] + m[3], 'V')} · kaynak ${si(v.E, 'V')}`);
      if (m[4] > 0 && m[5] > 0 && m[6] > 0) out.push(`<b>Akımlar kanunu:</b> I1 + I2 + I3 = ${si(m[4] + m[5] + m[6], 'A')}${m[7] > 0 ? ` · ölçülen ana akım ${si(m[7], 'A')}` : ''}`);
      return out.join('<br>');
    },
  },
};

const DEF_UNIT = { R: 'kΩ', V: 'V', A: 'mA' };
const unitSel = (id, kind, val) => `<select id="${id}" aria-label="birim">${UNITS[kind].map(([n, m]) => `<option value="${m}"${(val ? String(m) === val : n === DEF_UNIT[kind]) ? ' selected' : ''}>${n}</option>`).join('')}</select>`;

export function renderUygulama(el, bid, n) {
  const b = birimById(bid);
  const u = UYG[n];
  if (!b || !u || !b.uygulamalar.includes(+n)) { renderDers(el); return; }
  const key = `uyg_${b.id}_${n}`;
  const saved = store.get(key, {});
  const figs = [].concat(u.fig);

  el.innerHTML = `
    <a class="back" href="#/birim/${b.id}">← ${b.no}. Öğrenme Birimi</a>
    <article class="card fade-in">
      <div class="eyebrow">${b.no}. Öğrenme Birimi · Uygulama ${n}</div>
      <h1>${u.title}</h1>
      <p><b>Amaç:</b> ${u.amac}</p>
      <h2>Malzemeler</h2><ul>${u.malzeme.map((x) => `<li>${x}</li>`).join('')}</ul>
      <h2>İşlem adımları</h2><ol>${u.adimlar.map((x) => `<li>${x}</li>`).join('')}</ol>
      ${figs.map((f) => `<figure class="figure">${FIG[f]}</figure>`).join('')}
      <div class="warn"><b>Güvenlik</b>Devreyi kurarken ve değiştirirken enerjiyi kes. Direnç ölçümünü enerjisiz yap. Enerjiyi öğretmenin kontrol ettikten sonra ver.</div>
    </article>
    <h2>1. Kullandığın değerler</h2>
    <div class="card" id="uIn">
      ${u.inputs.map(([id, kind, def, val]) => `<label class="field"><span class="lbl">${id === 'E' ? 'Kaynak gerilimi E' : id === 'R' ? 'Direnç R (renk kodundan)' : `${id} (renk kodundan)`}</span>
        <span class="ui"><input id="v_${id}" type="text" inputmode="decimal" autocomplete="off" value="${esc(saved['v_' + id] ?? val)}">
        ${unitSel('vu_' + id, kind, saved['vu_' + id])}</span></label>`).join('')}
    </div>
    <h2>2. Ölçüm tablosu</h2>
    <p class="small muted" style="margin-top:-4px">Ölçtüğün değeri yaz; fark kendiliğinden hesaplanır. Yazdıkların bu telefonda saklanır.</p>
    <div id="uRows"></div>
    <div id="uExtra"></div>
    <div class="btn-row" style="margin-top:14px">
      <a class="btn ghost" href="#/birim/${b.id}">Birime dön</a>
      <button class="btn ghost" id="uReset">Tabloyu temizle</button>
    </div>`;

  const vals = () => Object.fromEntries(u.inputs.map(([id]) => [id, parseNum($('#v_' + id, el).value) * Number($('#vu_' + id, el).value)]));

  function drawRows() {
    const v = vals();
    const ok = Object.values(v).every((x) => x > 0);
    if (!ok) { $('#uRows', el).innerHTML = '<div class="result empty">Önce kullandığın değerleri gir</div>'; $('#uExtra', el).innerHTML = ''; return; }
    const rows = u.rows(v);
    $('#uRows', el).innerHTML = rows.map(([name, kind, calc, formula, head], i) => `
      ${head ? `<h3 class="sub-head">${head}</h3>` : ''}
      <div class="mrow">
        <div class="mrow-h"><b>${name}</b><small>Hesaplanan: <b>${si(calc, kind === 'R' ? 'Ω' : kind)}</b>${formula ? ` · ${formula}` : ''}</small></div>
        <span class="ui"><input id="m_${i}" type="text" inputmode="decimal" autocomplete="off" placeholder="Ölçülen" value="${esc(saved['m_' + i] ?? '')}">
          ${unitSel('mu_' + i, kind, saved['mu_' + i])}</span>
        <div class="diff" id="d_${i}"></div>
      </div>`).join('');
    $$('#uRows input, #uRows select', el).forEach((x) => x.addEventListener('input', () => { save(); diffs(); }));
    diffs();
  }

  function measured() {
    const v = vals();
    return u.rows(v).map((_, i) => parseNum($('#m_' + i, el)?.value) * Number($('#mu_' + i, el)?.value));
  }

  function diffs() {
    const v = vals();
    const rows = u.rows(v);
    const m = measured();
    rows.forEach(([, , calc], i) => {
      const box = $('#d_' + i, el);
      if (!(m[i] > 0)) { box.innerHTML = ''; box.className = 'diff'; return; }
      const p = ((m[i] - calc) / calc) * 100;
      const a = Math.abs(p);
      box.className = 'diff ' + (a <= 5 ? 'ok' : a <= 10 ? 'mid' : 'far');
      box.innerHTML = `Fark: ${p > 0 ? '+' : p < 0 ? '−' : ''}%${num(a, 2)} · ${a <= 5 ? 'Uyumlu' : a <= 10 ? 'Kabul edilebilir' : 'Fark büyük: bağlantıyı ve kademeyi kontrol et'}`;
    });
    const ex = u.extra ? u.extra(m, v) : '';
    $('#uExtra', el).innerHTML = ex ? `<div class="note" style="margin-top:12px"><b>Sonuç</b>${ex}</div>` : '';
  }

  function save() {
    const o = {};
    $$('#uIn input, #uIn select, #uRows input, #uRows select', el).forEach((x) => { o[x.id] = x.value; });
    Object.assign(saved, o);
    store.set(key, saved);
  }

  $$('#uIn input, #uIn select', el).forEach((x) => x.addEventListener('input', () => { save(); drawRows(); }));
  $('#uReset', el).addEventListener('click', () => {
    if (!confirm('Ölçüm tablosundaki değerler silinsin mi?')) return;
    Object.keys(saved).forEach((k) => { if (k.startsWith('m')) delete saved[k]; });
    store.set(key, saved);
    drawRows();
  });
  drawRows();
}
