// Ek konular: Arduino
import { $, si, num, esc } from './util.js';

/* ===================== Kod bloğu ===================== */
const KW = /\b(void|int|byte|char|double|const|if|else|for|while|do|break|switch|case|default|bool|float|long|unsigned|String|return|HIGH|LOW|OUTPUT|INPUT|INPUT_PULLUP|true|false)\b/g;
const FN = /\b(pinMode|digitalWrite|digitalRead|analogRead|analogWrite|delay|delayMicroseconds|millis|micros|tone|noTone|map|constrain|abs|log|setup|loop|Serial|begin|println|print|available|readString|parseInt|read)\b/g;
export function code(src) {
  const lines = src.trim().split('\n').map((raw) => {
    const line = raw.replace(/\s{2,}\/\//, ' //');
    const i = line.indexOf('//');
    const body = i >= 0 ? line.slice(0, i) : line;
    const com = i >= 0 ? line.slice(i) : '';
    const b = esc(body).replace(/&#39;/g, '\u0003')
      .replace(KW, '\u0001k$1\u0002')
      .replace(FN, '\u0001f$1\u0002')
      .replace(/\b(\d+)\b/g, '\u0001n$1\u0002')
      .replace(/\u0001([kfn])/g, '<span class="$1">').replace(/\u0002/g, '</span>');
    return b.replace(/\u0003/g, '&#39;') + (com ? `<span class="c">${esc(com)}</span>` : '');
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
