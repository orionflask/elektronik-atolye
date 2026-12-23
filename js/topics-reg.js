// Regülatör hesaplayıcısı (konu sayfası topics-regu.js) ve Sensörler
import { $, $$, si, num, unitField, readUnit } from './util.js';

const svgOpen = (vb) => `<svg viewBox="${vb}" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">`;
const label = (x, y, t, size = 13, anchor = 'middle') => `<text x="${x}" y="${y}" font-size="${size}" font-weight="700" fill="currentColor" stroke="none" text-anchor="${anchor}">${t}</text>`;
const zigV = (x, y) => `M${x} ${y} l-8 5 l16 10 l-16 10 l16 10 l-16 10 l16 10 l-8 5`;
const ground = (x, y) => `<path d="M${x - 12} ${y}h24M${x - 7} ${y + 5}h14M${x - 3} ${y + 10}h6"/>`;
const dot = (x, y) => `<circle cx="${x}" cy="${y}" r="3.2" fill="currentColor" stroke="none"/>`;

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
      steps.push(`U<sub>çıkış</sub> = 1,25 × (1 + R2 / R1) = 1,25 × (1 + ${si(r2, 'Ω')} / ${si(r1, 'Ω')}) = ${si(vout, 'V')}`);
    } else {
      vout = Math.abs(+$('#rType', box).value);
      need = vout + 2;
    }
    if (!(vin > 0) || !(i >= 0)) { out.innerHTML = '<div class="result empty">Değerleri gir</div>'; return; }
    const p = (vin - vout) * i;
    steps.push(`P = (U<sub>giriş</sub> − U<sub>çıkış</sub>) × I = (${si(vin, 'V')} − ${si(vout, 'V')}) × ${si(i, 'A')} = ${si(Math.max(0, p), 'W')}`);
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

