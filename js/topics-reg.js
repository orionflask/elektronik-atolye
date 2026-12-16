// Ek konular: Regülatörler, Sensörler
import { $, $$, si, num, unitField, readUnit } from './util.js';

const svgOpen = (vb) => `<svg viewBox="${vb}" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">`;
const label = (x, y, t, size = 13, anchor = 'middle') => `<text x="${x}" y="${y}" font-size="${size}" font-weight="700" fill="currentColor" stroke="none" text-anchor="${anchor}">${t}</text>`;
const zigV = (x, y) => `M${x} ${y} l-8 5 l16 10 l-16 10 l16 10 l-16 10 l16 10 l-8 5`;
const ground = (x, y) => `<path d="M${x - 12} ${y}h24M${x - 7} ${y + 5}h14M${x - 3} ${y + 10}h6"/>`;
const dot = (x, y) => `<circle cx="${x}" cy="${y}" r="3.2" fill="currentColor" stroke="none"/>`;
const cap = (x, y) => `<path d="M${x} ${y}v12M${x - 10} ${y + 12}h20M${x - 10} ${y + 18}h20M${x} ${y + 18}v12"/>`;

/* ===================== Çizimler ===================== */
const FIG_7805 = `${svgOpen('0 0 320 150')}
  <rect x="125" y="30" width="70" height="48" rx="4" fill="var(--card)"/>${label(160, 59, '7805', 15)}
  <path d="M20 45H125M195 45H300M160 78V130"/>
  ${dot(70, 45)}${dot(250, 45)}${cap(70, 45)}<path d="M70 75V130"/>${cap(250, 45)}<path d="M250 75V130"/>
  <path d="M20 130H300"/>${ground(160, 130)}
  <circle cx="16" cy="45" r="4"/><circle cx="304" cy="45" r="4"/>
  ${label(16, 32, 'Giriş', 12)}${label(304, 32, '+5 V', 12)}
  ${label(86, 64, '0,33 µF', 10, 'start')}${label(266, 64, '0,1 µF', 10, 'start')}
  ${label(120, 26, '1', 11)}${label(170, 96, '2', 11)}${label(200, 26, '3', 11)}</svg>`;

const FIG_LM317 = `${svgOpen('0 0 320 212')}
  <rect x="110" y="25" width="90" height="48" rx="4" fill="var(--card)"/>${label(155, 54, 'LM317', 14)}
  <path d="M20 40H110M200 40H300"/><circle cx="16" cy="40" r="4"/><circle cx="304" cy="40" r="4"/>
  ${label(16, 27, 'Giriş', 12)}${label(304, 27, 'Çıkış', 12)}
  <path d="M245 40V60"/><path d="${zigV(245, 60)}"/>${label(268, 92, 'R1', 12, 'start')}
  <path d="M245 120H155V73"/>${dot(245, 40)}${dot(245, 120)}
  <path d="M245 120V125"/><path d="${zigV(245, 125)}"/><path d="M245 185V192"/>${ground(245, 192)}${label(268, 158, 'R2', 12, 'start')}
  ${label(140, 100, 'ADJ', 11, 'end')}
  </svg>`;

const FIG_ZENER = `${svgOpen('0 0 300 170')}
  <path d="M20 35H60M120 35H280"/><path d="M60 35l5 -8 10 16 10 -16 10 16 10 -16 5 8"/>${label(90, 20, 'R<tspan font-size="9">s</tspan>', 12)}
  ${dot(170, 35)}<path d="M170 35V72M170 92V140"/><path d="M158 92H182L170 72Z" fill="var(--accent-soft)"/><path d="M153 77L158 72H182L187 67" stroke-width="2.6"/>
  ${dot(240, 35)}<path d="M240 35V60"/><rect x="230" y="60" width="20" height="40" rx="2"/><path d="M240 100V140"/>${label(268, 84, 'Yük', 12, 'start')}
  <path d="M20 140H280"/>${ground(170, 140)}
  <circle cx="16" cy="35" r="4"/>${label(16, 22, 'V<tspan font-size="9">giriş</tspan>', 12)}
  ${label(140, 88, 'Zener', 11, 'end')}${label(284, 30, 'V<tspan font-size="9">z</tspan>', 12, 'start')}
  </svg>`;

/* ===================== Regülatör hesabı ===================== */
export function mountRegCalc(box) {
  const st = { mode: 'lm317' };
  box.innerHTML = `
    <div class="seg" id="rm"><button data-v="lm317" class="on">LM317 (ayarlı)</button><button data-v="78xx">78xx ısınma</button></div>
    <div id="rF"></div><div id="rOut"></div>`;

  function form() {
    $$('#rm button', box).forEach((b) => b.classList.toggle('on', b.dataset.v === st.mode));
    $('#rF', box).innerHTML = st.mode === 'lm317'
      ? `${unitField('rR1', 'R1 (çıkış ile ADJ arası)', 'R', 'Ω', '240')}
         ${unitField('rR2', 'R2 (ADJ ile toprak arası)', 'R', 'Ω', '720')}
         ${unitField('rVin', 'Giriş gerilimi', 'V', 'V', '12')}
         ${unitField('rI', 'Yük akımı', 'A', 'mA', '500')}`
      : `<label class="field"><span class="lbl">Regülatör</span><select id="rType">
           ${[['7805', 5], ['7809', 9], ['7812', 12], ['7905', -5], ['7912', -12]].map(([n, v]) => `<option value="${v}"${n === '7805' ? ' selected' : ''}>${n} (${v > 0 ? '+' : ''}${v} V)</option>`).join('')}</select></label>
         ${unitField('rVin', 'Giriş gerilimi (mutlak değer)', 'V', 'V', '12')}
         ${unitField('rI', 'Yük akımı', 'A', 'mA', '500')}`;
    upd();
  }

  function upd() {
    const out = $('#rOut', box);
    const vin = readUnit(box, 'rVin'), i = readUnit(box, 'rI');
    let vout, need, steps = [];
    if (st.mode === 'lm317') {
      const r1 = readUnit(box, 'rR1'), r2 = readUnit(box, 'rR2');
      if (!(r1 > 0) || !(r2 >= 0)) { out.innerHTML = '<div class="result empty">Değerleri gir</div>'; return; }
      vout = 1.25 * (1 + r2 / r1);
      need = vout + 3;
      steps.push(`V<sub>çıkış</sub> = 1,25 × (1 + R2 / R1) = 1,25 × (1 + ${si(r2, 'Ω')} / ${si(r1, 'Ω')}) = ${si(vout, 'V')}`);
    } else {
      vout = Math.abs(+$('#rType', box).value);
      need = vout + 2;
    }
    if (!(vin > 0) || !(i >= 0)) { out.innerHTML = '<div class="result empty">Değerleri gir</div>'; return; }
    const p = (vin - vout) * i;
    steps.push(`P = (V<sub>giriş</sub> − V<sub>çıkış</sub>) × I = (${si(vin, 'V')} − ${si(vout, 'V')}) × ${si(i, 'A')} = ${si(Math.max(0, p), 'W')}`);
    const low = vin < need;
    const heat = p > 1 ? `<div class="warn small" style="margin:10px 0 0"><b>Soğutucu şart</b>${si(p, 'W')} ısı açığa çıkıyor. Soğutucusuz TO-220 kılıf yaklaşık 1 W'ı güvenle atabilir; daha fazlasında alüminyum soğutucu kullan ya da giriş gerilimini düşür.</div>`
      : p > 0.5 ? '<div class="tip small" style="margin:10px 0 0"><b>Ilık çalışır</b>Elle dokunulamayacak kadar ısınabilir; küçük bir soğutucu iyi olur.</div>' : '';
    const eff = vin > 0 ? (vout / vin) * 100 : NaN;
    out.innerHTML = `<div class="result ${low ? 'bad' : ''}">
      <div class="lbl">Çıkış gerilimi</div><div class="big">${si(vout, 'V')}</div>
      <div class="kv" style="margin-top:12px">
        <div class="calc"><div class="k">Regülatördeki ısı</div><div class="v">${si(Math.max(0, p), 'W')}</div></div>
        <div class="calc"><div class="k">Verim (yaklaşık)</div><div class="v">%${num(eff, 2)}</div></div></div>
      ${low ? `<div style="margin-top:8px"><b>Giriş yetersiz!</b> Bu regülatörün düzgün çalışması için giriş en az ${si(need, 'V')} olmalı.</div>` : ''}
      ${heat}
      <div class="steps">${steps.map((s) => `<div>${s}</div>`).join('')}</div></div>`;
  }

  $$('#rm button', box).forEach((b) => b.addEventListener('click', () => { st.mode = b.dataset.v; form(); }));
  box.addEventListener('input', upd);
  box.addEventListener('change', upd);
  form();
}

export const REG_TOPIC = {
  id: 'regulator', title: 'Gerilim Regülatörleri', short: 'Zener, 7805, LM317, ısı hesabı',
  html: `
    <p><b>Regülatör</b>, girişteki gerilim ya da çekilen akım değişse bile çıkışta <b>sabit bir gerilim</b> tutan devredir. Güç kaynaklarının son halkasıdır: trafo → doğrultucu → filtre → <b>regülatör</b>.</p>
    <h2>Zener diyotlu regülatör</h2>
    <figure class="figure">${FIG_ZENER}<figcaption>Seri direnç ve ters bağlı zener diyot</figcaption></figure>
    <p>En basit regülatördür. Zener diyot ters yönde bağlanır ve uçlarındaki gerilimi V<sub>z</sub>'de tutar. Seri direnç (R<sub>s</sub>) fazla gerilimi üzerine alır.</p>
    <div class="formula">R<sub>s</sub> = (V<sub>giriş</sub> − V<sub>z</sub>) / (I<sub>z</sub> + I<sub>yük</sub>)</div>
    <div class="example"><b>Örnek</b>12 V'tan 5,1 V'luk zenerle 20 mA'lik yük beslenecek, zenerden 10 mA geçsin:<br>
      R<sub>s</sub> = (12 − 5,1) / 0,03 = 230 Ω → standart <b>220 Ω</b></div>
    <p>Yalnızca küçük akımlar için uygundur; verimi düşüktür.</p>
    <h2>78xx ve 79xx sabit regülatörler</h2>
    <p>Üç bacaklı entegre regülatörlerdir. Son iki rakam çıkış gerilimini söyler: <b>7805</b> → +5 V, <b>7812</b> → +12 V. <b>79xx</b> serisi negatif gerilim verir (7905 → −5 V).</p>
    <figure class="figure">${FIG_7805}<figcaption>7805 bağlantısı: girişte 0,33 µF, çıkışta 0,1 µF kondansatör</figcaption></figure>
    <div class="tbl-wrap"><table class="tbl">
      <tr><th>Bacak (önden, soldan)</th><th>78xx</th><th>79xx</th><th>LM317</th></tr>
      <tr><td>1</td><td>Giriş</td><td>GND</td><td>ADJ</td></tr>
      <tr><td>2</td><td>GND</td><td>Giriş</td><td>Çıkış</td></tr>
      <tr><td>3</td><td>Çıkış</td><td>Çıkış</td><td>Giriş</td></tr>
    </table></div>
    <div class="warn"><b>79xx'in bacakları farklı!</b>78xx ile aynı sanıp takılırsa regülatör yanar. Bacak sırasını her zaman datasheet'ten kontrol et.</div>
    <ul>
      <li>Giriş, çıkıştan <b>en az 2 V fazla</b> olmalı (7805 için en az 7 V).</li>
      <li>Çıkış akımı en fazla yaklaşık <b>1 A</b>'dir (soğutucuyla 1,5 A).</li>
      <li>Kısa devre ve aşırı ısı korumaları içindedir.</li>
    </ul>
    <h2>Isınma: güç kaybı</h2>
    <p>Doğrusal (lineer) regülatör fazla gerilimi <b>ısıya</b> çevirir:</p>
    <div class="formula">P = (V<sub>giriş</sub> − V<sub>çıkış</sub>) × I</div>
    <div class="example"><b>Örnek</b>7805, 12 V girişle 500 mA veriyor: P = (12 − 5) × 0,5 = <b>3,5 W</b>. Bu kadar ısı için soğutucu şarttır.</div>
    <h2>LM317 ayarlı regülatör</h2>
    <figure class="figure">${FIG_LM317}<figcaption>LM317: çıkış gerilimi iki dirençle ayarlanır</figcaption></figure>
    <div class="formula">V<sub>çıkış</sub> = 1,25 × (1 + R2 / R1)</div>
    <p>R1 genelde 240 Ω seçilir. R2 yerine potansiyometre takılırsa <b>1,25 V – 37 V</b> arası ayarlı güç kaynağı olur.</p>
    <div class="example"><b>Örnek</b>R1 = 240 Ω, R2 = 720 Ω → 1,25 × (1 + 3) = <b>5 V</b></div>
    <h2>Dene: Regülatör hesabı</h2>
    <div class="card" id="regCalc"></div>
    <h2>Diğer türler</h2>
    <div class="tbl-wrap"><table class="tbl">
      <tr><th>Tür</th><th>Özellik</th><th>Örnek</th></tr>
      <tr><td>LDO (düşük düşümlü)</td><td>Girişin çıkıştan yalnızca ~1 V fazla olması yeter</td><td>AMS1117-3.3</td></tr>
      <tr><td>Anahtarlamalı (buck)</td><td>Verim %80–95, çok az ısınır</td><td>LM2596 modülü</td></tr>
      <tr><td>Yükseltici (boost)</td><td>Gerilimi yükseltir (örn. 3,7 V → 5 V)</td><td>MT3608 modülü</td></tr>
    </table></div>
    <div class="tip"><b>Hangisini seçeyim?</b>Az akım ve az gerilim farkı varsa lineer regülatör basit ve sessizdir. Akım büyük ya da gerilim farkı fazlaysa anahtarlamalı regülatör kullan.</div>
    <p><a class="btn ghost block" href="#/hesapla/regulator">Regülatör hesaplayıcısını aç</a></p>`,
  mount: (el) => mountRegCalc($('#regCalc', el)),
};

/* ===================== Sensör denemeleri ===================== */
function mountSensors(el) {
  // LDR
  const lb = $('#ldrDemo', el);
  lb.innerHTML = `
    <div class="ldr-row">
      <div class="sun" id="sun"></div>
      <div class="figure" style="margin:0;flex:1">${svgOpen('0 0 200 190')}
        <path d="M100 10V35"/>${label(124, 20, '+5 V', 12, 'start')}
        <rect x="88" y="35" width="24" height="44" rx="4" fill="var(--copper-soft)" stroke="var(--copper)"/>
        <path d="M80 42l-14 -12M80 52l-14 -12" stroke="var(--copper)"/>${label(124, 62, 'LDR', 12, 'start')}
        <path d="M100 79V95M100 95H150"/>${dot(100, 95)}<circle cx="155" cy="95" r="4"/>${label(158, 116, 'V<tspan font-size="9">çıkış</tspan>', 12)}
        <path d="M100 95V108"/><path d="${zigV(100, 108)}"/><path d="M100 168V172"/>${label(124, 142, '10 kΩ', 12, 'start')}
        ${ground(100, 172)}</svg></div>
    </div>
    <label class="field"><span class="lbl">Ortam ışığı: <b id="lxT"></b></span><input id="lx" type="range" min="0" max="100" value="60"></label>
    <div class="result"><div class="kv">
      <div class="calc"><div class="k">LDR direnci</div><div class="v" id="ldrR"></div></div>
      <div class="calc"><div class="k">Çıkış gerilimi</div><div class="v" id="ldrV"></div></div></div>
      <div style="margin-top:10px;display:flex;align-items:center;gap:10px"><div class="lamp" id="ldrLamp">💡</div><div class="small" id="ldrMsg"></div></div></div>`;
  const updLdr = () => {
    const x = +$('#lx', lb).value / 100;
    const r = 1e6 * Math.pow(1e3 / 1e6, x); // karanlık 1 MΩ → aydınlık 1 kΩ
    const v = (5 * 10e3) / (r + 10e3);
    $('#lxT', lb).textContent = x < 0.2 ? 'Karanlık' : x < 0.5 ? 'Loş' : x < 0.8 ? 'Aydınlık' : 'Çok aydınlık';
    $('#ldrR', lb).textContent = si(r, 'Ω');
    $('#ldrV', lb).textContent = si(v, 'V');
    const sun = $('#sun', lb);
    sun.style.opacity = (0.08 + x * 0.92).toFixed(2);
    sun.style.filter = `grayscale(${(1 - x).toFixed(2)})`;
    sun.style.boxShadow = `0 0 ${(x * 40).toFixed(0)}px ${(x * 14).toFixed(0)}px rgba(255,200,40,.55)`;
    const dark = v < 2.5;
    $('#ldrLamp', lb).classList.toggle('on', dark);
    $('#ldrMsg', lb).innerHTML = dark ? 'V<sub>çıkış</sub> &lt; 2,5 V → karanlık algılandı, <b>sokak lambası yanar</b>.' : 'V<sub>çıkış</sub> &gt; 2,5 V → ortam aydınlık, lamba söner.';
  };
  $('#lx', lb).addEventListener('input', updLdr);
  updLdr();

  // LM35
  const tb = $('#lm35Demo', el);
  tb.innerHTML = `
    <label class="field"><span class="lbl">Sıcaklık: <b id="tT"></b></span><input id="tS" type="range" min="2" max="100" value="25"></label>
    <div class="therm"><i id="tBar"></i></div>
    <div class="result" style="margin-top:12px"><div class="kv">
      <div class="calc"><div class="k">LM35 çıkışı</div><div class="v" id="tV"></div></div>
      <div class="calc"><div class="k">Arduino okuması (0–1023)</div><div class="v" id="tA"></div></div></div>
      <div class="steps"><div id="tStep"></div></div></div>`;
  const updT = () => {
    const t = +$('#tS', tb).value;
    const mv = t * 10;
    $('#tT', tb).textContent = t + ' °C';
    $('#tV', tb).textContent = num(mv) + ' mV';
    $('#tA', tb).textContent = Math.round((mv / 5000) * 1023);
    $('#tBar', tb).style.width = t + '%';
    $('#tStep', tb).textContent = `V = ${t} °C × 10 mV/°C = ${num(mv)} mV`;
  };
  $('#tS', tb).addEventListener('input', updT);
  updT();
}

export const SENSOR_TOPIC = {
  id: 'sensorler', title: 'Sensörler', short: 'LDR, NTC, LM35, PIR, ultrasonik ve diğerleri',
  html: `
    <p><b>Sensör</b>, ışık, sıcaklık, hareket, mesafe gibi fiziksel bir büyüklüğü <b>elektriksel bir sinyale</b> çeviren elemandır.</p>
    <ul>
      <li><b>Analog çıkışlı:</b> Değere göre sürekli değişen gerilim ya da direnç verir (LDR, NTC, LM35).</li>
      <li><b>Dijital çıkışlı:</b> Yalnızca 0 ya da 1 verir ya da veriyi dijital olarak gönderir (PIR, DHT11).</li>
    </ul>
    <h2>LDR (ışığa duyarlı direnç)</h2>
    <p>Işık arttıkça direnci <b>azalır</b>. Karanlıkta yaklaşık 1 MΩ, güçlü ışıkta 1 kΩ'un altına iner. Direnç değişimi bir <b>gerilim bölücüyle</b> gerilime çevrilir.</p>
    <h3>Dene: Alacakaranlık anahtarı</h3>
    <div class="card" id="ldrDemo"></div>
    <p class="small muted">Gerçek devrede çıkış bir op-amp karşılaştırıcıya ya da Arduino'nun analog girişine bağlanır; lambayı transistör ya da röle yakar.</p>
    <h2>Termistör: NTC ve PTC</h2>
    <ul>
      <li><b>NTC:</b> Sıcaklık arttıkça direnci <b>azalır</b>. Yaygın değer: 25 °C'de 10 kΩ. Termometre ve fan kontrolünde kullanılır.</li>
      <li><b>PTC:</b> Sıcaklık arttıkça direnci <b>artar</b>. Kendiliğinden sıfırlanan sigorta olarak kullanılır.</li>
    </ul>
    <h2>LM35 sıcaklık sensörü</h2>
    <p>Üç bacaklıdır: <b>+V<sub>s</sub></b>, <b>Çıkış</b>, <b>GND</b>. Çıkışı doğrudan santigrat dereceyle orantılıdır:</p>
    <div class="formula">V<sub>çıkış</sub> = 10 mV × T (°C)</div>
    <div class="example"><b>Örnek</b>Çıkışta 250 mV ölçülüyorsa sıcaklık 250 / 10 = <b>25 °C</b></div>
    <h3>Dene: LM35</h3>
    <div class="card" id="lm35Demo"></div>
    <h2>PIR hareket sensörü</h2>
    <p>İnsan ve hayvan vücudunun yaydığı <b>kızılötesi ışınımdaki değişimi</b> algılar. Hareket olunca çıkışı belirli bir süre 1 olur. Üzerindeki iki potansiyometreyle <b>hassasiyet</b> ve <b>süre</b> ayarlanır. Merdiven otomatiği ve alarm devrelerinde kullanılır.</p>
    <h2>Ultrasonik mesafe sensörü (HC-SR04)</h2>
    <p>Duyulamayan yüksek frekanslı (40 kHz) ses gönderir ve yankının dönüş süresini ölçer. <b>Trig</b> ucuna 10 µs'lik darbe verilir; <b>Echo</b> ucu, yankı süresince 1 olur.</p>
    <div class="formula">Mesafe (cm) = süre (µs) × 0,0343 / 2</div>
    <div class="example"><b>Örnek</b>Echo 580 µs boyunca 1 kaldı: 580 × 0,0343 / 2 ≈ <b>10 cm</b>. 2'ye bölmemizin sebebi sesin gidip geri dönmesidir.</div>
    <h2>Diğer yaygın sensörler</h2>
    <div class="tbl-wrap"><table class="tbl">
      <tr><th>Sensör</th><th>Algıladığı</th><th>Çıkış</th></tr>
      <tr><td>DHT11 / DHT22</td><td>Sıcaklık ve nem</td><td>Dijital (tek hat)</td></tr>
      <tr><td>IR engel sensörü</td><td>Yakındaki cisim</td><td>Dijital</td></tr>
      <tr><td>Reed röle</td><td>Mıknatıs (kapı açık/kapalı)</td><td>Kontak</td></tr>
      <tr><td>Toprak nem sensörü</td><td>Topraktaki nem</td><td>Analog</td></tr>
      <tr><td>MQ-2</td><td>Gaz ve duman</td><td>Analog / dijital</td></tr>
      <tr><td>Endüktif yaklaşım</td><td>Metal cisim (temassız)</td><td>NPN / PNP</td></tr>
      <tr><td>Kapasitif yaklaşım</td><td>Her tür madde (sıvı, plastik)</td><td>NPN / PNP</td></tr>
    </table></div>
    <div class="note"><b>Endüstride NPN / PNP çıkış</b>PNP çıkışlı sensör algılayınca çıkışına <b>+24 V</b> verir (PLC girişine akım "kaynaklar"). NPN çıkışlı sensör algılayınca çıkışını <b>0 V</b>'a çeker. PLC girişinin türüne uygun sensör seçilmelidir.</div>`,
  mount: mountSensors,
};

