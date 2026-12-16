// Ek konular: Op-amp, Multimetre
import { $, $$, si, num, parseNum, unitField, readUnit } from './util.js';

const svgOpen = (vb) => `<svg viewBox="${vb}" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">`;
const label = (x, y, t, size = 13, anchor = 'middle') => `<text x="${x}" y="${y}" font-size="${size}" font-weight="700" fill="currentColor" stroke="none" text-anchor="${anchor}">${t}</text>`;
const zigH = (x, y) => `M${x} ${y} l5 -8 l10 16 l10 -16 l10 16 l10 -16 l10 16 l5 -8`;
const zigV = (x, y) => `M${x} ${y} l-8 5 l16 10 l-16 10 l16 10 l-16 10 l16 10 l-8 5`;
const ground = (x, y) => `<path d="M${x} ${y}h0M${x - 12} ${y}h24M${x - 7} ${y + 5}h14M${x - 3} ${y + 10}h6"/>`;
const dot = (x, y) => `<circle cx="${x}" cy="${y}" r="3.2" fill="currentColor" stroke="none"/>`;

/* ===================== Op-amp çizimleri ===================== */
const OPAMP_BODY = `<path d="M140 50V150L220 100Z" fill="var(--card)"/>${label(150, 80, '−', 16)}${label(150, 131, '+', 14)}`;

const FIG_INV = `${svgOpen('0 0 310 185')}
  ${OPAMP_BODY}
  <circle cx="14" cy="75" r="5"/>${label(14, 62, 'V<tspan font-size="9">giriş</tspan>', 12)}
  <path d="M19 75H40M100 75H140"/><path d="${zigH(40, 75)}"/>${label(70, 98, 'R<tspan font-size="9">giriş</tspan>', 12)}
  <path d="M115 75V25H150M210 25H255V100"/><path d="${zigH(150, 25)}"/>${label(180, 14, 'R<tspan font-size="9">f</tspan>', 12)}
  <path d="M220 100H290"/><circle cx="295" cy="100" r="5"/>${label(290, 122, 'V<tspan font-size="9">çıkış</tspan>', 12)}
  <path d="M140 125H118V160"/>${ground(118, 160)}
  ${dot(115, 75)}${dot(255, 100)}</svg>`;

const FIG_NONINV = `${svgOpen('0 0 310 205')}
  ${OPAMP_BODY}
  <circle cx="14" cy="192" r="5"/>${label(14, 179, 'V<tspan font-size="9">giriş</tspan>', 12)}
  <path d="M19 192H125V125H140"/>
  <path d="M140 75H100V25H150M210 25H255V100"/><path d="${zigH(150, 25)}"/>${label(180, 14, 'R<tspan font-size="9">f</tspan>', 12)}
  <path d="M100 75V95"/><path d="${zigV(100, 95)}"/><path d="M100 155V170"/>${ground(100, 170)}${label(78, 128, 'R1', 12)}
  <path d="M220 100H290"/><circle cx="295" cy="100" r="5"/>${label(290, 122, 'V<tspan font-size="9">çıkış</tspan>', 12)}
  ${dot(100, 75)}${dot(255, 100)}</svg>`;

const FIG_741 = (() => {
  const L = ['Ofset', '− giriş', '+ giriş', '−V'];
  const R = ['NC', '+V', 'Çıkış', 'Ofset'];
  return `${svgOpen('0 0 300 170')}
    <rect x="100" y="12" width="100" height="148" rx="6" fill="var(--card)"/><path d="M140 12a10 10 0 0 0 20 0"/>
    ${label(150, 92, '741', 20)}
    ${L.map((n, i) => `<path d="M100 ${38 + i * 34}H78"/>${label(72, 43 + i * 34, (i + 1) + ' · ' + n, 12, 'end')}`).join('')}
    ${R.map((n, i) => `<path d="M200 ${38 + i * 34}H222"/>${label(228, 43 + i * 34, (8 - i) + ' · ' + n, 12, 'start')}`).join('')}</svg>`;
})();

/* ===================== Op-amp kazanç hesabı ===================== */
export function mountOpampCalc(box) {
  const st = { mode: 'inv' };
  box.innerHTML = `
    <div class="seg" id="om"><button data-v="inv" class="on">Eviren</button><button data-v="non">Evirmeyen</button></div>
    <div id="oFig" class="figure" style="margin-top:0"></div>
    <div id="oF">
      ${unitField('oRin', 'R<sub>giriş</sub> / R1', 'R', 'kΩ', '10')}
      ${unitField('oRf', 'R<sub>f</sub> (geri besleme)', 'R', 'kΩ', '100')}
      ${unitField('oVin', 'Giriş gerilimi (eksi de olabilir)', 'V', 'V', '0,5')}
      <label class="field"><span class="lbl">Besleme: ± <b id="oVccT">12</b> V</span><input id="oVcc" type="range" min="5" max="18" step="1" value="12"></label>
    </div>
    <div id="oOut"></div>`;

  const upd = () => {
    $$('#om button', box).forEach((b) => b.classList.toggle('on', b.dataset.v === st.mode));
    $('#oFig', box).innerHTML = st.mode === 'inv' ? FIG_INV : FIG_NONINV;
    const rin = readUnit(box, 'oRin'), rf = readUnit(box, 'oRf'), vin = readUnit(box, 'oVin');
    const vcc = +$('#oVcc', box).value;
    $('#oVccT', box).textContent = vcc;
    const out = $('#oOut', box);
    if (!(rin > 0) || !(rf >= 0) || !isFinite(vin)) { out.innerHTML = '<div class="result empty">Değerleri gir</div>'; return; }
    const av = st.mode === 'inv' ? -rf / rin : 1 + rf / rin;
    const ideal = av * vin;
    const sat = vcc - 1.5; // tipik çıkış salınım sınırı
    const real = Math.max(-sat, Math.min(sat, ideal));
    const clipped = Math.abs(ideal) > sat;
    const pct = ((real + vcc) / (2 * vcc)) * 100;
    out.innerHTML = `<div class="result ${clipped ? 'bad' : ''}">
      <div class="kv">
        <div class="calc"><div class="k">Kazanç (A<sub>v</sub>)</div><div class="v">${num(av, 4)}</div></div>
        <div class="calc"><div class="k">Çıkış gerilimi</div><div class="v">${si(real, 'V')}</div></div></div>
      <div style="margin:12px 0 4px;position:relative;height:16px;border-radius:99px;background:var(--card);border:1px solid var(--line)">
        <div style="position:absolute;left:50%;top:-3px;bottom:-3px;width:2px;background:var(--muted)"></div>
        <div style="position:absolute;top:1px;bottom:1px;border-radius:99px;background:${clipped ? 'var(--bad)' : 'var(--accent)'};left:${Math.min(50, pct)}%;width:${Math.abs(pct - 50)}%"></div></div>
      <div class="small muted" style="display:flex;justify-content:space-between"><span>−${vcc} V</span><span>0</span><span>+${vcc} V</span></div>
      ${clipped ? `<div style="margin-top:8px"><b>Doyum!</b> Hesaplanan ${si(ideal, 'V')} besleme sınırını aşıyor. Çıkış yaklaşık ±${num(sat)} V'ta kırpılır.</div>` : ''}
      <div class="steps">
        <div>A<sub>v</sub> = ${st.mode === 'inv' ? `−R<sub>f</sub> / R<sub>giriş</sub> = −${si(rf, 'Ω')} / ${si(rin, 'Ω')}` : `1 + R<sub>f</sub> / R1 = 1 + ${si(rf, 'Ω')} / ${si(rin, 'Ω')}`} = ${num(av, 4)}</div>
        <div>V<sub>çıkış</sub> = A<sub>v</sub> × V<sub>giriş</sub> = ${num(av, 4)} × ${si(vin, 'V')} = ${si(ideal, 'V')}</div></div></div>`;
  };
  $$('#om button', box).forEach((b) => b.addEventListener('click', () => { st.mode = b.dataset.v; upd(); }));
  box.addEventListener('input', upd);
  box.addEventListener('change', upd);
  upd();
}

export const OPAMP_TOPIC = {
  id: 'opamp', title: 'İşlemsel Yükselteç (Op-amp)', short: 'Eviren, evirmeyen, karşılaştırıcı',
  html: `
    <p><b>Op-amp</b>, iki girişi arasındaki farkı çok büyük bir kazançla yükselten entegredir. Yükselteç, filtre, karşılaştırıcı ve sensör devrelerinin temel elemanıdır. Yaygın örnekler: <b>741</b>, <b>LM358</b> (tek beslemeyle çalışır), <b>TL072</b>.</p>
    <h2>Uçları</h2>
    <ul>
      <li><b>Eviren giriş (−):</b> Buraya uygulanan sinyal çıkışta ters işaretli çıkar.</li>
      <li><b>Evirmeyen giriş (+):</b> Buraya uygulanan sinyal çıkışta aynı işaretle çıkar.</li>
      <li><b>Çıkış</b> ve <b>besleme uçları</b> (+V ve −V; örneğin ±12 V).</li>
    </ul>
    <figure class="figure">${FIG_741}<figcaption>741 bacak bağlantısı (üstten görünüş)</figcaption></figure>
    <h2>İdeal op-amp</h2>
    <ul>
      <li>Açık çevrim kazancı <b>sonsuz</b> (gerçekte 100 000 ve üzeri).</li>
      <li>Giriş direnci sonsuz: <b>girişlerden akım akmaz</b>.</li>
      <li>Çıkış direnci sıfır.</li>
    </ul>
    <div class="note"><b>Altın kural</b>Negatif geri besleme varken (çıkıştan − girişe direnç bağlıysa) op-amp, iki girişini <b>aynı gerilimde</b> tutmaya çalışır. Buna "sanal kısa devre" denir. Bütün hesaplar bu kurala dayanır.</div>
    <div class="warn"><b>Doyum</b>Çıkış, besleme geriliminden büyük olamaz. ±12 V ile beslenen 741'in çıkışı yaklaşık ±10,5 V'ta kırpılır.</div>
    <h2>Eviren yükselteç</h2>
    <figure class="figure">${FIG_INV}</figure>
    <div class="formula">A<sub>v</sub> = −R<sub>f</sub> / R<sub>giriş</sub> &nbsp;&nbsp; V<sub>çıkış</sub> = A<sub>v</sub> × V<sub>giriş</sub></div>
    <div class="example"><b>Örnek</b>R<sub>giriş</sub> = 10 kΩ, R<sub>f</sub> = 100 kΩ → A<sub>v</sub> = −10. Girişe 0,5 V verilirse çıkış <b>−5 V</b> olur.</div>
    <h2>Evirmeyen yükselteç</h2>
    <figure class="figure">${FIG_NONINV}</figure>
    <div class="formula">A<sub>v</sub> = 1 + R<sub>f</sub> / R1</div>
    <div class="example"><b>Örnek</b>R1 = 10 kΩ, R<sub>f</sub> = 100 kΩ → A<sub>v</sub> = 11. Girişe 0,5 V verilirse çıkış <b>5,5 V</b> olur.</div>
    <div class="tip"><b>Gerilim izleyici (buffer)</b>Çıkış doğrudan − girişe bağlanır, R1 kullanılmaz: A<sub>v</sub> = 1. Gerilimi değiştirmez ama zayıf bir kaynağı (örneğin gerilim bölücüyü) yükten ayırır.</div>
    <h2>Dene: Kazanç hesabı</h2>
    <div class="card" id="opampCalc"></div>
    <h2>Karşılaştırıcı (geri beslemesiz)</h2>
    <p>Geri besleme yoksa kazanç çok büyük olduğu için çıkış hep doyumdadır:</p>
    <ul>
      <li>V<sub>+</sub> &gt; V<sub>−</sub> ise çıkış ≈ <b>+V<sub>doyum</sub></b></li>
      <li>V<sub>+</sub> &lt; V<sub>−</sub> ise çıkış ≈ <b>−V<sub>doyum</sub></b></li>
    </ul>
    <div class="example"><b>Örnek: alacakaranlık anahtarı</b>LDR ve dirençle kurulan gerilim bölücü bir girişe, potansiyometreyle ayarlanan referans gerilimi diğer girişe bağlanır. Ortam kararınca çıkış durum değiştirir ve bir transistör üzerinden lambayı yakar.</div>
    <h2>Toplayıcı</h2>
    <p>Eviren girişe birden çok direnç bağlanırsa girişler toplanır (ses mikserlerinde kullanılır):</p>
    <div class="formula">V<sub>çıkış</sub> = −R<sub>f</sub> × (V1/R1 + V2/R2 + …)</div>
    <p><a class="btn ghost block" href="#/hesapla/opamp">Op-amp hesaplayıcısını aç</a></p>`,
  mount: (el) => mountOpampCalc($('#opampCalc', el)),
};

/* ===================== Multimetre ===================== */
const DIAL = ['OFF', 'DCV', 'ACV', 'Ω', '▶|  •)))', 'mA', '10A'];
const MEASURES = [
  {
    k: 'dcv', n: 'DC gerilim', ex: 'pil, adaptör, devre içi', dial: 1, sock: 'V', read: '9.12', unit: 'V ⎓',
    steps: ['Kırmızı prob <b>VΩmA</b>, siyah prob <b>COM</b> soketine.', 'Kademe: <b>DCV</b> (V⎓). Değeri bilmiyorsan en büyük kademeden başla.', 'Problar ölçülecek iki noktaya <b>paralel</b> değdirilir: kırmızı +, siyah −.', 'Ekranda eksi (−) işareti çıkarsa problar ters bağlıdır; zararı yok.'],
    note: 'Devre çalışırken (enerji varken) ölçülür.',
  },
  {
    k: 'acv', n: 'AC gerilim', ex: 'priz, trafo çıkışı', dial: 2, sock: 'V', read: '229.6', unit: 'V ~',
    steps: ['Kırmızı prob <b>VΩmA</b>, siyah prob <b>COM</b> soketine.', 'Kademe: <b>ACV</b> (V~).', 'Problar iki noktaya <b>paralel</b> değdirilir; AC\'de yön önemli değildir.', 'Ekrandaki değer <b>etkin (rms)</b> değerdir.'],
    warn: 'Prizde ölçerken problardan yalnızca yalıtılmış kısımdan tut, tek elle çalış. Öğretmen gözetimi olmadan şebekede ölçüm yapma.',
  },
  {
    k: 'ohm', n: 'Direnç', ex: 'direnç, potansiyometre, sargı', dial: 3, sock: 'V', read: '4.68', unit: 'kΩ',
    steps: ['Kırmızı prob <b>VΩmA</b>, siyah prob <b>COM</b> soketine.', 'Kademe: <b>Ω</b>.', 'Devrede <b>enerji olmamalı</b>. Mümkünse elemanın bir ucunu devreden sök; paralel yollar ölçümü bozar.', 'Problara iki elinle dokunma: vücut direnci de ölçüme katılır.'],
    note: 'Ekranda <b>OL</b> ya da <b>1</b> görünürse değer kademeyi aşıyordur ya da devre açıktır.',
  },
  {
    k: 'cont', n: 'Süreklilik (bip)', ex: 'kablo, sigorta, lehim', dial: 4, sock: 'V', read: '0.3', unit: 'Ω  •)))',
    steps: ['Kırmızı prob <b>VΩmA</b>, siyah prob <b>COM</b> soketine.', 'Kademe: <b>•)))</b> sembollü konum.', 'Enerji yokken kablonun iki ucuna değdir.', '<b>Bip</b> sesi gelirse yol sağlamdır; ses yoksa kopukluk vardır.'],
  },
  {
    k: 'diode', n: 'Diyot testi', ex: 'diyot, LED, transistör', dial: 4, sock: 'V', read: '0.624', unit: 'V  ▶|',
    steps: ['Kırmızı prob <b>VΩmA</b>, siyah prob <b>COM</b> soketine.', 'Kademe: <b>▶|</b> sembollü konum.', 'Kırmızı anoda, siyah katoda: silisyumda <b>0,5–0,7 V</b> okunur.', 'Problar ters çevrilince <b>OL</b> görünmeli. İki yönde de 0 ise diyot kısa devre, iki yönde de OL ise açık devredir.'],
    note: 'LED test edilirken hafifçe yanabilir. Transistörün B–E ve B–C uçları da diyot gibi test edilir.',
  },
  {
    k: 'ma', n: 'Küçük DC akım', ex: 'LED, sensör (mA)', dial: 5, sock: 'V', read: '18.6', unit: 'mA ⎓',
    steps: ['Kırmızı prob <b>VΩmA</b>, siyah prob <b>COM</b> soketine.', 'Kademe: <b>mA</b>.', 'Devreyi bir noktadan <b>aç</b>, multimetreyi araya <b>seri</b> bağla.', 'Bu sokette en fazla yaklaşık 200 mA ölçülür; fazlası iç sigortayı attırır.'],
    warn: 'Akım kademesindeyken problar asla bir gerilim kaynağının iki ucuna değdirilmez: kısa devre olur.',
  },
  {
    k: 'a10', n: 'Büyük DC akım', ex: 'motor, lamba (A)', dial: 6, sock: '10A', read: '1.24', unit: 'A ⎓',
    steps: ['Kırmızı prob <b>10A</b> soketine, siyah prob <b>COM</b> soketine.', 'Kademe: <b>10A</b>.', 'Devreyi aç, multimetreyi <b>seri</b> bağla.', 'Ölçümü kısa tut (çoğu cihazda en fazla 10–15 saniye).'],
    warn: 'Akım ölçtükten sonra kırmızı probu mutlaka <b>VΩmA</b> soketine geri tak. Sonraki gerilim ölçümünde unutulursa kısa devre olur.',
  },
];

function meterSvg(m) {
  const cx = 120, cy = 178;
  const n = DIAL.length;
  const ang = (i) => (-135 + (270 / (n - 1)) * i) * (Math.PI / 180);
  const a = ang(m ? m.dial : 0);
  const sockets = [['10A', 55], ['COM', 120], ['V', 185]];
  return `<svg viewBox="0 0 240 335" fill="none" stroke-linecap="round" stroke-linejoin="round">
    <rect x="8" y="6" width="224" height="322" rx="22" fill="#f2b632" stroke="#b97f0c" stroke-width="2"/>
    <rect x="18" y="16" width="204" height="302" rx="16" fill="#2d3134"/>
    <rect x="34" y="30" width="172" height="58" rx="6" fill="#bcd3b1" stroke="#7f9875"/>
    <text x="194" y="74" font-family="ui-monospace,Consolas,monospace" font-size="32" font-weight="700" text-anchor="end" fill="#1d2a1a">${m ? m.read : ''}</text>
    <text x="44" y="46" font-size="11" font-weight="700" fill="#1d2a1a">${m ? m.unit : ''}</text>
    ${DIAL.map((t, i) => {
      const x = cx + 78 * Math.sin(ang(i)), y = cy - 78 * Math.cos(ang(i));
      const on = m && m.dial === i;
      return `<text x="${x.toFixed(1)}" y="${(y + 4).toFixed(1)}" font-size="${t.length > 4 ? 10 : 12}" font-weight="800" text-anchor="middle" fill="${on ? '#f2b632' : '#e6e6e6'}">${t}</text>`;
    }).join('')}
    <circle cx="${cx}" cy="${cy}" r="50" fill="#1b1e20" stroke="#555"/>
    <circle cx="${cx}" cy="${cy}" r="38" fill="#3a3f43"/>
    <path d="M${cx - 38 * Math.sin(a)} ${cy + 38 * Math.cos(a)}L${cx + 52 * Math.sin(a)} ${cy - 52 * Math.cos(a)}" stroke="#f2b632" stroke-width="7"/>
    ${sockets.map(([s, x]) => {
      const red = m && m.sock === s;
      const black = s === 'COM' && m;
      return `<circle cx="${x}" cy="290" r="13" fill="${red ? '#e53935' : black ? '#111' : '#1b1e20'}" stroke="${red || black ? '#fff' : '#666'}" stroke-width="2"/>
        <circle cx="${x}" cy="290" r="4" fill="#666"/>
        <text x="${x}" y="268" font-size="11" font-weight="800" text-anchor="middle" fill="#e6e6e6">${s === 'V' ? 'VΩmA' : s}</text>`;
    }).join('')}
  </svg>`;
}

function mountMeter(el) {
  const box = $('#meter', el);
  let sel = null;
  function draw() {
    const m = MEASURES.find((x) => x.k === sel);
    box.innerHTML = `
      <p class="small muted" style="margin-top:0">Ne ölçmek istiyorsun? Seç; kademe, soket ve bağlantı gösterilsin.</p>
      <div class="chips">${MEASURES.map((x) => `<button class="chip ${x.k === sel ? 'on' : ''}" data-k="${x.k}">${x.n}</button>`).join('')}</div>
      <div class="meter-wrap"><div class="meter">${meterSvg(m)}</div>
        <div class="meter-info">${m ? `
          <b>${m.n}</b> <span class="small muted">(${m.ex})</span>
          <ol class="small" style="margin-top:6px">${m.steps.map((s) => `<li>${s}</li>`).join('')}</ol>
          ${m.note ? `<div class="note small"><b>Not</b>${m.note}</div>` : ''}
          ${m.warn ? `<div class="warn small"><b>Dikkat</b>${m.warn}</div>` : ''}` : '<p class="muted">Yukarıdan bir ölçüm seç.</p>'}
        </div></div>`;
    $$('.chip', box).forEach((c) => c.addEventListener('click', () => { sel = c.dataset.k; draw(); }));
  }
  draw();
}

export const METER_TOPIC = {
  id: 'multimetre', title: 'Multimetre Kullanımı', short: 'Kademe seçimi, gerilim, akım, direnç ölçme',
  html: `
    <p><b>Multimetre</b> (avometre), gerilim, akım ve direnci tek cihazla ölçer. Çoğunda süreklilik ve diyot testi de vardır; bazıları kapasite, frekans, sıcaklık ve transistör kazancı (h<sub>FE</sub>) da ölçer.</p>
    <h2>Dene: Ne ölçeceğim, nasıl bağlayacağım?</h2>
    <div class="card" id="meter"></div>
    <h2>Soketler</h2>
    <div class="tbl-wrap"><table class="tbl">
      <tr><th>Soket</th><th>Hangi prob</th><th>Ne için</th></tr>
      <tr><td><b>COM</b></td><td>Siyah</td><td>Her ölçümde ortak uç</td></tr>
      <tr><td><b>VΩmA</b></td><td>Kırmızı</td><td>Gerilim, direnç, diyot, süreklilik, küçük akım</td></tr>
      <tr><td><b>10A</b></td><td>Kırmızı</td><td>Büyük akım (kısa süreli)</td></tr>
    </table></div>
    <h2>Kademe sembolleri</h2>
    <div class="tbl-wrap"><table class="tbl">
      <tr><th>Sembol</th><th>Anlamı</th></tr>
      <tr><td>V⎓ · DCV</td><td>Doğru gerilim</td></tr>
      <tr><td>V~ · ACV</td><td>Alternatif gerilim</td></tr>
      <tr><td>A⎓ · A~</td><td>Doğru / alternatif akım</td></tr>
      <tr><td>Ω</td><td>Direnç</td></tr>
      <tr><td>▶|</td><td>Diyot testi</td></tr>
      <tr><td>•)))</td><td>Süreklilik (bip sesi)</td></tr>
    </table></div>
    <h2>Altın kurallar</h2>
    <ul>
      <li><b>Gerilim paralel</b>, <b>akım seri</b> ölçülür.</li>
      <li><b>Direnç ve süreklilik</b> ölçerken devrede enerji olmaz.</li>
      <li>Değeri bilmiyorsan <b>en büyük kademeden</b> başla, sonra küçült (otomatik kademeli cihazlarda gerekmez).</li>
      <li>Ölçüm sırasında kademe anahtarını <b>çevirme</b>.</li>
      <li>Akım ölçtükten sonra kırmızı probu <b>gerilim soketine geri tak</b>.</li>
      <li>İşin bitince cihazı <b>OFF</b> konumuna al; pil boşalmasın.</li>
    </ul>
    <h2>Ekrandaki işaretler</h2>
    <ul>
      <li><b>OL</b> ya da en solda <b>1</b>: Değer seçilen kademeyi aşıyor ya da devre açık.</li>
      <li><b>−</b> işareti: DC ölçümde problar ters bağlı.</li>
      <li><b>Pil simgesi:</b> Multimetrenin pili zayıf, ölçümler hatalı olabilir.</li>
    </ul>
    <div class="warn"><b>Güvenlik: CAT sınıfı</b>Multimetrenin üzerinde CAT II, CAT III gibi sınıflar yazar. Priz için en az <b>CAT II</b>, elektrik panosu için <b>CAT III</b> cihaz gerekir. Probların kılıfı yırtık ya da çatlaksa kullanma.</div>`,
  mount: mountMeter,
};
