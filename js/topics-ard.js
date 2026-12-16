// Ek konular: Arduino, Röle
import { $, $$, si, num, parseNum, e12Near, esc } from './util.js';

const svgOpen = (vb) => `<svg viewBox="${vb}" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">`;
const label = (x, y, t, size = 13, anchor = 'middle') => `<text x="${x}" y="${y}" font-size="${size}" font-weight="700" fill="currentColor" stroke="none" text-anchor="${anchor}">${t}</text>`;
const zigH = (x, y) => `M${x} ${y} l5 -8 l10 16 l10 -16 l10 16 l10 -16 l10 16 l5 -8`;
const ground = (x, y) => `<path d="M${x - 12} ${y}h24M${x - 7} ${y + 5}h14M${x - 3} ${y + 10}h6"/>`;
const dot = (x, y) => `<circle cx="${x}" cy="${y}" r="3.2" fill="currentColor" stroke="none"/>`;

/* ===================== Kod bloğu ===================== */
const KW = /\b(void|int|const|if|else|for|while|bool|float|long|unsigned|return|HIGH|LOW|OUTPUT|INPUT|INPUT_PULLUP|true|false)\b/g;
const FN = /\b(pinMode|digitalWrite|digitalRead|analogRead|analogWrite|delay|millis|map|setup|loop|Serial|begin|println|print)\b/g;
export function code(src) {
  const lines = src.trim().split('\n').map((raw) => {
    const line = raw.replace(/\s{2,}\/\//, ' //');
    const i = line.indexOf('//');
    const body = i >= 0 ? line.slice(0, i) : line;
    const com = i >= 0 ? line.slice(i) : '';
    const b = esc(body)
      .replace(KW, '\u0001k$1\u0002')
      .replace(FN, '\u0001f$1\u0002')
      .replace(/\b(\d+)\b/g, '\u0001n$1\u0002')
      .replace(/\u0001([kfn])/g, '<span class="$1">').replace(/\u0002/g, '</span>');
    return b + (com ? `<span class="c">${esc(com)}</span>` : '');
  });
  return `<pre class="code"><code>${lines.join('\n')}</code></pre>`;
}

/* ===================== Arduino denemeleri ===================== */
function mountArduino(el) {
  // Blink
  const bb = $('#blinkDemo', el);
  bb.innerHTML = `
    <div class="led555-row"><div class="led555 green" id="bLed"></div><div class="small muted">13. pindeki LED</div></div>
    <div id="bCode"></div>
    <label class="field"><span class="lbl">Yanık kalma: <b id="onT"></b></span><input id="onS" type="range" min="50" max="2000" step="50" value="1000"></label>
    <label class="field"><span class="lbl">Sönük kalma: <b id="offT"></b></span><input id="offS" type="range" min="50" max="2000" step="50" value="1000"></label>`;
  const drawCode = () => {
    const on = +$('#onS', bb).value, off = +$('#offS', bb).value;
    $('#onT', bb).textContent = on + ' ms';
    $('#offT', bb).textContent = off + ' ms';
    $('#bCode', bb).innerHTML = code(`
void setup() {
  pinMode(13, OUTPUT); // çıkış
}

void loop() {
  digitalWrite(13, HIGH); // yan
  delay(${on});
  digitalWrite(13, LOW); // sön
  delay(${off});
}`);
  };
  bb.addEventListener('input', drawCode);
  drawCode();
  const led = $('#bLed', bb);
  const tick = (now) => {
    if (!led.isConnected) return;
    const on = +$('#onS', bb).value, off = +$('#offS', bb).value;
    led.classList.toggle('on', now % (on + off) < on);
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);

  // PWM
  const pb = $('#pwmDemo', el);
  pb.innerHTML = `
    <div class="led555-row"><div class="led555 green pwm" id="pLed"></div><div class="small" id="pCode"></div></div>
    <div class="figure" id="pWave" style="margin:12px 0"></div>
    <label class="field"><span class="lbl">analogWrite değeri: <b id="pT"></b></span><input id="pS" type="range" min="0" max="255" value="64"></label>
    <div class="result"><div class="kv">
      <div class="calc"><div class="k">Doluluk oranı</div><div class="v" id="pD"></div></div>
      <div class="calc"><div class="k">Ortalama gerilim</div><div class="v" id="pV"></div></div></div></div>`;
  const updP = () => {
    const v = +$('#pS', pb).value;
    const d = v / 255;
    $('#pT', pb).textContent = v;
    $('#pD', pb).textContent = '%' + num(d * 100, 3);
    $('#pV', pb).textContent = si(5 * d, 'V');
    $('#pCode', pb).innerHTML = `<code>analogWrite(9, <b>${v}</b>);</code>`;
    const L = $('#pLed', pb);
    L.style.background = `rgba(46, 230, 120, ${0.12 + d * 0.88})`;
    L.style.boxShadow = `0 0 ${(d * 26).toFixed(0)}px ${(d * 9).toFixed(0)}px rgba(46, 230, 120, ${(d * 0.6).toFixed(2)})`;
    let p = 'M10 70';
    for (let i = 0; i < 4; i++) {
      const x = 10 + i * 68, w = 68 * d;
      p += d === 0 ? `H${x + 68}` : d === 1 ? `V20H${x + 68}` : `V20H${(x + w).toFixed(1)}V70H${x + 68}`;
    }
    $('#pWave', pb).innerHTML = `<svg viewBox="0 0 290 90" fill="none" stroke-linecap="round" stroke-linejoin="round">
      <path d="M10 70H282" stroke="var(--muted)" stroke-width="1"/>
      <path d="M10 ${70 - 50 * d}H282" stroke="var(--copper)" stroke-width="1.4" stroke-dasharray="5 5"/>
      <path d="${p}" stroke="var(--accent)" stroke-width="2.6"/>
      <text x="14" y="14" font-size="10" fill="currentColor">5 V</text></svg>
      <figcaption>9. pindeki PWM sinyali · kesikli çizgi: ortalama gerilim</figcaption>`;
  };
  $('#pS', pb).addEventListener('input', updP);
  updP();
}

export const ARDUINO_TOPIC = {
  id: 'arduino', title: 'Arduino Temelleri', short: 'Pinler, setup/loop, dijital-analog, PWM',
  html: `
    <p><b>Arduino</b>, üzerinde mikrodenetleyici bulunan, bilgisayardan USB ile programlanan bir geliştirme kartıdır. Sensörleri okuyup LED, motor, röle gibi çıkışları kontrol eder. En yaygını <b>Arduino Uno</b>'dur.</p>
    <h2>Arduino Uno'yu tanı</h2>
    <div class="tbl-wrap"><table class="tbl">
      <tr><th>Özellik</th><th>Değer</th></tr>
      <tr><td>Mikrodenetleyici</td><td>ATmega328P, 16 MHz</td></tr>
      <tr><td>Çalışma gerilimi</td><td>5 V</td></tr>
      <tr><td>Besleme</td><td>USB (5 V) ya da jak / V<sub>in</sub> (7–12 V)</td></tr>
      <tr><td>Dijital pinler</td><td>D0 – D13 (14 adet); 3, 5, 6, 9, 10, 11 PWM (~)</td></tr>
      <tr><td>Analog girişler</td><td>A0 – A5 (6 adet), 10 bit: 0 – 1023</td></tr>
      <tr><td>Pin başına akım</td><td>En fazla 20 mA önerilir (mutlak sınır 40 mA)</td></tr>
    </table></div>
    <div class="warn"><b>Pinler zayıftır</b>Bir pin yalnızca LED gibi küçük yükleri sürebilir. Motor, röle, buzzer gibi yükler için <b>transistör</b> ya da sürücü modülü kullan. D0 ve D1 seri haberleşmeye (USB) bağlıdır; programlarken bu pinlere bir şey bağlama.</div>
    <h2>Programın yapısı</h2>
    ${code(`
void setup() {
  // Açılışta bir kez çalışır
  // (pin ayarları burada)
}

void loop() {
  // Sürekli tekrar eder
  // (asıl iş burada)
}`)}
    <h2>Temel komutlar</h2>
    <div class="tbl-wrap"><table class="tbl">
      <tr><th>Komut</th><th>Ne yapar?</th></tr>
      <tr><td><code>pinMode(pin, OUTPUT)</code></td><td>Pini çıkış (ya da INPUT, INPUT_PULLUP) yapar</td></tr>
      <tr><td><code>digitalWrite(pin, HIGH)</code></td><td>Pine 5 V (HIGH) ya da 0 V (LOW) verir</td></tr>
      <tr><td><code>digitalRead(pin)</code></td><td>Pin HIGH mı LOW mu, okur</td></tr>
      <tr><td><code>analogRead(A0)</code></td><td>0–5 V'u 0–1023 arası sayıya çevirir</td></tr>
      <tr><td><code>analogWrite(pin, 0–255)</code></td><td>PWM sinyali verir (yalnız ~ pinler)</td></tr>
      <tr><td><code>delay(ms)</code></td><td>Verilen milisaniye kadar bekler</td></tr>
      <tr><td><code>Serial.println(x)</code></td><td>Bilgisayara (Seri Port Ekranı) yazı gönderir</td></tr>
      <tr><td><code>map(x, 0, 1023, 0, 255)</code></td><td>Bir aralıktaki değeri başka aralığa çevirir</td></tr>
    </table></div>
    <h2>Dene: Blink (yanıp sönen LED)</h2>
    <div class="card" id="blinkDemo"></div>
    <h2>Buton okumak</h2>
    <p><b>INPUT_PULLUP</b> kullanılırsa pin içeriden 5 V'a çekilir; buton pin ile GND arasına bağlanır. Basılınca pin <b>LOW</b> okunur. Dışarıdan direnç gerekmez.</p>
    ${code(`
void setup() {
  // buton: pin 2 ile GND arası
  pinMode(2, INPUT_PULLUP);
  pinMode(13, OUTPUT);
}

void loop() {
  if (digitalRead(2) == LOW) { // basıldı
    digitalWrite(13, HIGH);
  } else {
    digitalWrite(13, LOW);
  }
}`)}
    <h2>Analog okuma</h2>
    <p><code>analogRead</code> 0–5 V arasındaki gerilimi 0–1023 arası bir sayıya çevirir.</p>
    <div class="formula">V = okuma × 5 / 1023</div>
    <div class="example"><b>Örnek</b>Potansiyometreden 512 okunuyorsa gerilim ≈ 512 × 5 / 1023 ≈ <b>2,5 V</b></div>
    ${code(`
void setup() {
  Serial.begin(9600);
}

void loop() {
  // LDR bölücü A0'da
  int deger = analogRead(A0);
  Serial.println(deger);
  if (deger < 300) { // karanlık
    digitalWrite(13, HIGH);
  } else {
    digitalWrite(13, LOW);
  }
  delay(200);
}`)}
    <h2>PWM ile parlaklık</h2>
    <p>Arduino gerçek analog gerilim üretemez. <b>PWM</b>'de pin çok hızlı açılıp kapanır; açık kalma oranı (doluluk) değiştikçe <b>ortalama gerilim</b> değişir. LED parlaklığı ve motor hızı böyle ayarlanır.</p>
    <div class="formula">Doluluk = değer / 255 &nbsp;&nbsp; V<sub>ort</sub> = 5 V × değer / 255</div>
    <h3>Dene: PWM</h3>
    <div class="card" id="pwmDemo"></div>
    <div class="tip"><b>İpucu</b>Bir değeri hem okuyup hem PWM'e vermek için: <code>analogWrite(9, map(analogRead(A0), 0, 1023, 0, 255));</code> Bu tek satır, potansiyometreyle LED parlaklığını ayarlar.</div>`,
  mount: mountArduino,
};

/* ===================== Röle similasyonu ===================== */
function relaySvg(on, diode, spike) {
  const coilFill = on ? 'var(--copper)' : 'var(--card)';
  const arm = on ? 'M210 100L256 132' : 'M210 100L256 68';
  const lampNO = on ? '#3ddc84' : 'var(--card)';
  const lampNC = on ? 'var(--card)' : '#ff5a4e';
  return `${svgOpen('0 0 330 240')}
    <rect x="8" y="160" width="46" height="28" rx="5" fill="var(--accent-soft)" stroke="var(--accent)"/>${label(31, 179, 'Pin 7', 11)}
    <path d="M54 174H64"/><path d="${zigH(64, 174)}"/><path d="M124 174H132"/>${label(94, 197, 'R<tspan font-size="8">B</tspan>', 11)}
    <circle cx="146" cy="174" r="20"/><path d="M134 160v28" stroke-width="3"/><path d="M132 174h2"/>
    <path d="M134 167l18 -12V128M134 181l18 12v25"/>${ground(152, 218)}
    <path d="M152 193l-8 -1M152 193l-3 -7"/>
    <path d="M152 18V58"/>${label(152, 12, '+12 V', 11)}
    <rect x="138" y="58" width="28" height="70" rx="3" fill="${coilFill}"/>${label(172, 76, 'Bobin', 11, 'start')}
    ${diode ? `<path d="M152 40H112V62M112 82V146H152"/><path d="M100 82H124L112 62Z" fill="var(--accent-soft)"/><path d="M100 62H124" stroke-width="3"/>${label(96, 108, 'D', 11, 'end')}` : ''}
    ${dot(152, 40)}${dot(152, 146)}
    <path d="M166 93H205" stroke-dasharray="4 4" stroke="var(--muted)"/>
    <path d="M210 30V100"/>${label(210, 22, 'L (220 V~)', 10)}
    <circle cx="210" cy="100" r="4" fill="currentColor"/>${label(198, 118, 'COM', 10, 'end')}
    <path d="${arm}" stroke-width="3"/>
    <circle cx="258" cy="68" r="3.5"/><circle cx="258" cy="132" r="3.5"/>
    ${label(258, 56, 'NC', 10)}${label(258, 152, 'NO', 10)}
    <path d="M262 68H284M262 132H284"/>
    <circle cx="296" cy="68" r="12" fill="${lampNC}"/><circle cx="296" cy="132" r="12" fill="${lampNO}"/>
    <path d="M308 68H322V200H210M308 132H322"/>${label(266, 214, 'N', 10)}
    ${spike ? `<g><path d="M100 30l10 18h-8l10 18" stroke="var(--bad)" stroke-width="3"/>${label(70, 26, '⚡ Ters gerilim!', 12)}</g>` : ''}
  </svg>`;
}

function mountRelay(el) {
  const box = $('#relayDemo', el);
  const st = { on: false, diode: true, spike: false };
  let t = 0;
  function draw() {
    box.innerHTML = `
      <div class="figure" style="margin-top:0">${relaySvg(st.on, st.diode, st.spike)}</div>
      <div class="btn-row">
        <button class="btn ${st.on ? '' : 'ghost'}" id="rOn">Pin 7: ${st.on ? 'HIGH' : 'LOW'}</button>
        <button class="btn ghost" id="rD">${st.diode ? 'Diyotu çıkar' : 'Diyotu tak'}</button>
      </div>
      <div class="${st.spike ? 'warn' : 'note'} small">${st.spike
        ? '<b>Diyot yok!</b>Bobin akımı aniden kesilince yüzlerce voltluk ters gerilim oluştu. Bu darbe transistörü kısa sürede bozar.'
        : st.on
          ? '<b>Röle çekti</b>Bobinden akım geçiyor, manyetik alan kontağı çekti: COM artık <b>NO</b>\'ya bağlı, yeşil lamba yanıyor.'
          : '<b>Röle bırakmış</b>Bobinde akım yok: COM, <b>NC</b>\'ye bağlı, kırmızı lamba yanıyor.'}</div>`;
    $('#rOn', box).addEventListener('click', () => {
      const wasOn = st.on;
      st.on = !st.on;
      clearTimeout(t);
      st.spike = wasOn && !st.diode;
      if (st.spike) t = setTimeout(() => { st.spike = false; if (box.isConnected) draw(); }, 2200);
      draw();
    });
    $('#rD', box).addEventListener('click', () => { st.diode = !st.diode; st.spike = false; draw(); });
  }
  draw();

  // Bobin sürme hesabı
  const cb = $('#coilCalc', el);
  const f = (id, l, v, u) => `<label class="field"><span class="lbl">${l}</span><span class="ui"><input id="${id}" type="text" inputmode="decimal" value="${v}"><select disabled><option>${u}</option></select></span></label>`;
  cb.innerHTML = `${f('cV', 'Bobin gerilimi', '12', 'V')}${f('cR', 'Bobin direnci', '400', 'Ω')}${f('cB', 'Transistör kazancı (β)', '100', '')}${f('cIn', 'Kontrol gerilimi (pin)', '5', 'V')}<div id="cOut"></div>`;
  const upd = () => {
    const v = parseNum($('#cV', cb).value), r = parseNum($('#cR', cb).value);
    const b = parseNum($('#cB', cb).value), vin = parseNum($('#cIn', cb).value);
    const out = $('#cOut', cb);
    if (!(v > 0 && r > 0 && b > 0 && vin > 0.7)) { out.innerHTML = '<div class="result empty">Değerleri gir</div>'; return; }
    const ic = v / r, ib = (ic / b) * 3, rb = (vin - 0.7) / ib;
    const rbs = e12Near(rb);
    out.innerHTML = `<div class="result"><div class="kv">
        <div class="calc"><div class="k">Bobin akımı</div><div class="v">${si(ic, 'A')}</div></div>
        <div class="calc"><div class="k">Beyz direnci</div><div class="v">${si(rbs, 'Ω')}</div></div></div>
      ${ic > 0.02 ? `<div class="small" style="margin-top:8px">${si(ic, 'A')} bir Arduino pininin güvenle verebileceği 20 mA'den fazla: <b>transistör şart</b>.</div>` : ''}
      <div class="steps">
        <div>I<sub>bobin</sub> = ${num(v)} V / ${num(r)} Ω = ${si(ic, 'A')}</div>
        <div>I<sub>B</sub> = I<sub>bobin</sub> / β × 3 (güvenlik) = ${si(ib, 'A')}</div>
        <div>R<sub>B</sub> = (${num(vin)} − 0,7) / ${si(ib, 'A')} = ${si(rb, 'Ω')} → standart ${si(rbs, 'Ω')}</div></div></div>`;
  };
  cb.addEventListener('input', upd);
  upd();
}

export const RELAY_TOPIC = {
  id: 'role', title: 'Röle', short: 'Bobin, NO/NC kontak, transistörle sürme',
  html: `
    <p><b>Röle</b>, elektrikle kumanda edilen bir anahtardır. Bobinine küçük bir akım verilince oluşan manyetik alan kontakları çeker. Böylece <b>5 V'luk bir kontrol devresi, 220 V'luk bir lambayı</b> açıp kapatabilir. Kontrol ve yük devreleri arasında elektriksel bağlantı yoktur (galvanik yalıtım).</p>
    <h2>Uçları</h2>
    <div class="tbl-wrap"><table class="tbl">
      <tr><th>Uç</th><th>Anlamı</th></tr>
      <tr><td><b>Bobin (A1–A2)</b></td><td>Kumanda gerilimi uygulanan iki uç (5 V, 12 V, 24 V…)</td></tr>
      <tr><td><b>COM</b></td><td>Ortak uç: hareketli kontak</td></tr>
      <tr><td><b>NO</b></td><td>Normalde açık: röle çekince COM'a bağlanır</td></tr>
      <tr><td><b>NC</b></td><td>Normalde kapalı: röle bırakınca COM'a bağlıdır</td></tr>
    </table></div>
    <h2>Dene: Röle nasıl çalışır?</h2>
    <div class="card" id="relayDemo"></div>
    <h2>Neden transistörle sürülür?</h2>
    <p>5 V'luk bir rölenin bobini 70–90 mA çeker. Arduino pini en fazla 20 mA önerir; bu yüzden röle bir <b>NPN transistörle</b> sürülür. Pin, beyz direnci üzerinden transistörü açar; transistör bobin akımını taşır.</p>
    <div class="warn"><b>Serbest geçiş diyotu şart</b>Bobin akımı kesildiği anda bobin, yüzlerce volta çıkabilen <b>ters bir gerilim</b> üretir. Bobine <b>ters yönde paralel</b> bağlanan bir diyot (1N4007, katot + uca) bu enerjiyi söndürür ve transistörü korur.</div>
    <h3>Dene: Bobin ve beyz direnci hesabı</h3>
    <div class="card" id="coilCalc"></div>
    <div class="example"><b>Örnek</b>12 V röle, bobin direnci 400 Ω → I = 12 / 400 = 30 mA. β = 100 ve 3 kat pay ile I<sub>B</sub> = 0,9 mA. R<sub>B</sub> = (5 − 0,7) / 0,0009 ≈ 4,8 kΩ → <b>4,7 kΩ</b></div>
    <h2>Kontak değerleri</h2>
    <p>Rölenin üzerinde kontakların dayanabileceği değerler yazar; örneğin <b>10 A 250 V~ · 10 A 30 V⎓</b>. Yük akımı bu değerleri aşmamalıdır. Motor gibi endüktif yüklerde kontaklar daha çabuk aşınır; değeri büyük seç.</p>
    <h2>Röle modülleri</h2>
    <p>Hazır röle modüllerinde transistör, diyot ve durum LED'i kartın üzerindedir; bazılarında ek yalıtım için optokuplör de bulunur. Üç pini vardır: <b>VCC</b>, <b>GND</b>, <b>IN</b>.</p>
    <div class="tip"><b>Dikkat: aktif düşük modüller</b>Birçok modül <b>IN = LOW</b> olunca çeker. Arduino açılırken rölenin istemeden çekmemesi için kodda önce <code>digitalWrite(pin, HIGH)</code>, sonra <code>pinMode(pin, OUTPUT)</code> yaz.</div>
    <h2>Kontaktör ve katı hal rölesi</h2>
    <ul>
      <li><b>Kontaktör:</b> Büyük güçlü röledir; motorlar ve panolarda kullanılır. Bobin uçları A1–A2'dir. Yardımcı kontağıyla <b>mühürleme</b> yapılarak butona bir kez basınca çalışır durumda kalır.</li>
      <li><b>Katı hal rölesi (SSR):</b> Mekanik parçası yoktur; sessiz ve hızlıdır, aşınmaz. Isınır; soğutucu gerekebilir.</li>
    </ul>
    <div class="warn"><b>220 V ile çalışırken</b>Röle kontaklarına şebeke bağlıysa kartın alt yüzündeki lehimler de tehlikelidir. Enerji varken devreye dokunma; kutulu ve sigortalı kullan.</div>`,
  mount: mountRelay,
};
