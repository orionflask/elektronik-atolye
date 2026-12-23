// Ek konu: Op-amp
import { $, $$, si, num, parseNum, unitField, readUnit } from './util.js';
const eksi = (s) => s.replace('-', '−'); // yazıda gerçek eksi işareti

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
        <div class="calc"><div class="k">Kazanç (A<sub>v</sub>)</div><div class="v">${eksi(num(av, 4))}</div></div>
        <div class="calc"><div class="k">Çıkış gerilimi</div><div class="v">${eksi(si(real, 'V'))}</div></div></div>
      <div style="margin:12px 0 4px;position:relative;height:16px;border-radius:99px;background:var(--card);border:1px solid var(--line)">
        <div style="position:absolute;left:50%;top:-3px;bottom:-3px;width:2px;background:var(--muted)"></div>
        <div style="position:absolute;top:1px;bottom:1px;border-radius:99px;background:${clipped ? 'var(--bad)' : 'var(--accent)'};left:${Math.min(50, pct)}%;width:${Math.abs(pct - 50)}%"></div></div>
      <div class="small muted" style="display:flex;justify-content:space-between"><span>−${vcc} V</span><span>0</span><span>+${vcc} V</span></div>
      ${clipped ? `<div style="margin-top:8px"><b>Doyum!</b> Hesaplanan ${eksi(si(ideal, 'V'))} besleme sınırını aşıyor. Çıkış yaklaşık ±${num(sat)} V'ta kırpılır.</div>` : ''}
      <div class="steps">
        <div>A<sub>v</sub> = ${st.mode === 'inv' ? `−R<sub>f</sub> / R<sub>giriş</sub> = −${si(rf, 'Ω')} / ${si(rin, 'Ω')}` : `1 + R<sub>f</sub> / R1 = 1 + ${si(rf, 'Ω')} / ${si(rin, 'Ω')}`} = ${eksi(num(av, 4))}</div>
        <div>U<sub>çıkış</sub> = A<sub>v</sub> × U<sub>giriş</sub> = ${eksi(num(av, 4))} × ${eksi(si(vin, 'V'))} = ${eksi(si(ideal, 'V'))}</div></div></div>`;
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
    <div class="formula">A<sub>v</sub> = −R<sub>f</sub> / R<sub>giriş</sub> &nbsp;&nbsp; U<sub>çıkış</sub> = A<sub>v</sub> × U<sub>giriş</sub></div>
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
      <li>U<sub>+</sub> &gt; U<sub>−</sub> ise çıkış ≈ <b>+U<sub>doyum</sub></b></li>
      <li>U<sub>+</sub> &lt; U<sub>−</sub> ise çıkış ≈ <b>−U<sub>doyum</sub></b></li>
    </ul>
    <div class="example"><b>Örnek: alacakaranlık anahtarı</b>LDR ve dirençle kurulan gerilim bölücü bir girişe, potansiyometreyle ayarlanan referans gerilimi diğer girişe bağlanır. Ortam kararınca çıkış durum değiştirir ve bir transistör üzerinden lambayı yakar.</div>
    <h2>Toplayıcı</h2>
    <p>Eviren girişe birden çok direnç bağlanırsa girişler toplanır (ses mikserlerinde kullanılır):</p>
    <div class="formula">U<sub>çıkış</sub> = −R<sub>f</sub> × (U1/R1 + U2/R2 + …)</div>
    <p><a class="btn ghost block" href="#/hesapla/opamp">Op-amp hesaplayıcısını aç</a></p>`,
  mount: (el) => mountOpampCalc($('#opampCalc', el)),
};
