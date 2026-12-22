// Ek konu: Motor sürme
import { $, $$ } from './util.js';
import { code } from './topics-ard.js';

const svgOpen = (vb) => `<svg viewBox="${vb}" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">`;
const label = (x, y, t, size = 13, anchor = 'middle') => `<text x="${x}" y="${y}" font-size="${size}" font-weight="700" fill="currentColor" stroke="none" text-anchor="${anchor}">${t}</text>`;
const zigH = (x, y) => `M${x} ${y} l5 -8 l10 16 l10 -16 l10 16 l10 -16 l10 16 l5 -8`;
const ground = (x, y) => `<path d="M${x - 12} ${y}h24M${x - 7} ${y + 5}h14M${x - 3} ${y + 10}h6"/>`;
const dot = (x, y) => `<circle cx="${x}" cy="${y}" r="3.2" fill="currentColor" stroke="none"/>`;

/* ===================== Çizim: transistörle DC motor ===================== */
const FIG_DC = `${svgOpen('0 0 300 220')}
  <path d="M190 12V40"/>${label(222, 16, '+12 V', 11)}
  ${dot(190, 40)}<path d="M190 40H140V62M190 40V58"/>
  <circle cx="190" cy="80" r="22"/>${label(190, 86, 'M', 16)}
  <path d="M190 102V120H140V102"/>${dot(190, 120)}
  <path d="M128 82H152L140 62Z" fill="var(--accent-soft)"/><path d="M128 62H152" stroke-width="3"/><path d="M140 82V102"/>
  ${label(122, 80, 'D', 11, 'end')}
  <path d="M190 120V138"/>
  <circle cx="190" cy="160" r="20"/><path d="M178 146v28" stroke-width="3"/>
  <path d="M178 153l16 -12V138M178 167l16 12v19"/>${ground(194, 198)}
  <path d="M194 179l-8 -1M194 179l-3 -7"/>
  <rect x="10" y="146" width="56" height="28" rx="5" fill="var(--accent-soft)" stroke="var(--accent)"/>${label(38, 165, 'PWM pin', 10)}
  <path d="M66 160H90"/><path d="${zigH(90, 160)}"/><path d="M150 160H176"/>${label(120, 184, 'R<tspan font-size="8">B</tspan>', 11)}
  </svg>`;

/* ===================== H-köprüsü denemesi ===================== */
function hbridgeSvg(s, state) {
  const sw = (x, y1, y2, on, name) => `
    <g class="hsw" data-s="${name}" style="cursor:pointer">
      <rect x="${x - 26}" y="${y1 - 4}" width="52" height="${y2 - y1 + 8}" fill="transparent" stroke="none"/>
      <circle cx="${x}" cy="${y1}" r="3.5" fill="currentColor"/><circle cx="${x}" cy="${y2}" r="3.5" fill="currentColor"/>
      <path d="${on ? `M${x} ${y2}L${x} ${y1}` : `M${x} ${y2}L${x + 20} ${y1 + 6}`}" stroke="${on ? 'var(--accent)' : 'currentColor'}" stroke-width="3.4"/>
      ${label(x - 18, (y1 + y2) / 2 + 4, name, 12, 'end')}
    </g>`;
  const hot = state === 'short' ? 'var(--bad)' : 'currentColor';
  const mFill = state === 'fwd' || state === 'rev' ? 'var(--accent-soft)' : state === 'short' ? 'var(--bad-soft)' : 'var(--card)';
  return `${svgOpen('0 0 300 250')}
    <path d="M60 22H240M150 22V8" stroke="${hot}"/>${label(176, 12, '+12 V', 11, 'start')}
    <path d="M60 230H240M150 230V236" stroke="${hot}"/>${ground(150, 236)}
    <path d="M60 22V48M60 92V150M60 194V230M240 22V48M240 92V150M240 194V230"/>
    <path d="M60 121H124M176 121H240"/>${dot(60, 121)}${dot(240, 121)}
    ${sw(60, 48, 92, s.S1, 'S1')}${sw(240, 48, 92, s.S2, 'S2')}${sw(60, 150, 194, s.S3, 'S3')}${sw(240, 150, 194, s.S4, 'S4')}
    <circle cx="150" cy="121" r="26" fill="${mFill}"/>
    <g class="rotor ${state === 'fwd' ? 'cw' : state === 'rev' ? 'ccw' : ''}" style="transform-origin:150px 121px">
      <path d="M150 103V139M132 121H168" stroke-width="3"/><circle cx="150" cy="121" r="5" fill="currentColor"/>
    </g>
    ${label(150, 165, state === 'fwd' ? '↻ İleri' : state === 'rev' ? '↺ Geri' : state === 'brake' ? 'Fren' : state === 'short' ? '⚠ KISA DEVRE' : 'Duruyor', 13)}
  </svg>`;
}

function mountHBridge(el) {
  const box = $('#hbDemo', el);
  const s = { S1: false, S2: false, S3: false, S4: false };
  const PRESETS = { ileri: ['S1', 'S4'], geri: ['S2', 'S3'], fren: ['S3', 'S4'], bos: [] };
  function state() {
    if ((s.S1 && s.S3) || (s.S2 && s.S4)) return 'short';
    if (s.S1 && s.S4) return 'fwd';
    if (s.S2 && s.S3) return 'rev';
    if ((s.S3 && s.S4) || (s.S1 && s.S2)) return 'brake';
    return 'off';
  }
  const MSG = {
    fwd: '<b>İleri</b>Akım +12 V → S1 → motor (soldan sağa) → S4 → toprak yolunu izliyor.',
    rev: '<b>Geri</b>Akım bu kez S2 → motor (sağdan sola) → S3 yolundan geçiyor: motorun yönü ters döndü.',
    brake: '<b>Fren</b>Motorun iki ucu aynı noktaya bağlandı. Dönen motor kendi ürettiği gerilimle kısa devre olur ve hızla durur.',
    off: '<b>Boşta</b>Anahtarlara dokunarak aç/kapat ya da aşağıdaki hazır düğmeleri kullan.',
    short: '<b>Kısa devre!</b>Aynı koldaki üst ve alt anahtar birlikte kapandı: +12 V doğrudan toprağa bağlandı. Gerçek devrede transistörler anında yanar. Sürücü entegreleri bu duruma izin vermez.',
  };
  function draw() {
    const st = state();
    box.innerHTML = `
      <div class="figure" style="margin-top:0">${hbridgeSvg(s, st)}</div>
      <div class="chips">
        <button class="chip" data-p="ileri">İleri (S1 + S4)</button>
        <button class="chip" data-p="geri">Geri (S2 + S3)</button>
        <button class="chip" data-p="fren">Fren (S3 + S4)</button>
        <button class="chip" data-p="bos">Hepsini aç</button>
      </div>
      <div class="${st === 'short' ? 'warn' : 'note'} small">${MSG[st]}</div>`;
    $$('.hsw', box).forEach((g) => g.addEventListener('click', () => { s[g.dataset.s] = !s[g.dataset.s]; draw(); }));
    $$('.chip', box).forEach((c) => c.addEventListener('click', () => {
      Object.keys(s).forEach((k) => { s[k] = PRESETS[c.dataset.p].includes(k); });
      draw();
    }));
  }
  draw();
}

/* ===================== Servo denemesi ===================== */
function mountServo(el) {
  const box = $('#servoDemo', el);
  box.innerHTML = `
    <div class="servo-row">
      <div class="figure" style="margin:0;flex:1" id="svFig"></div>
    </div>
    <label class="field"><span class="lbl">Açı: <b id="svT"></b></span><input id="svS" type="range" min="0" max="180" value="90"></label>
    <div class="figure" id="svWave" style="margin:8px 0"></div>
    <div id="svCode"></div>`;
  const upd = () => {
    const a = +$('#svS', box).value;
    const ms = 1 + a / 180;
    $('#svT', box).textContent = a + '°';
    // Kol: 0° solda, 180° sağda
    const rad = Math.PI - (a / 180) * Math.PI;
    const x = 150 + 70 * Math.cos(rad), y = 110 - 70 * Math.sin(rad);
    $('#svFig', box).innerHTML = `${svgOpen('0 0 300 130')}
      ${a ? `<path d="M150 110H80A70 70 0 0 1 ${x.toFixed(1)} ${y.toFixed(1)}Z" fill="#f28c1e" opacity=".22" stroke="none"/>` : ''}
      <path d="M80 110A70 70 0 0 1 220 110" stroke="var(--line)" stroke-width="2" stroke-dasharray="4 5"/>
      ${label(76, 124, '0°', 11, 'end')}${label(150, 30, '90°', 11)}${label(224, 124, '180°', 11, 'start')}
      <rect x="110" y="92" width="80" height="34" rx="6" fill="#2f6fb3" stroke="#1d4f86"/>
      <path d="M150 101L90 106.500L80 110L90 113.500L150 119Z" transform="rotate(${a} 150 110)" fill="#f26a1b" stroke="#7a2c00" stroke-width="2"/>
      <circle cx="150" cy="110" r="11" fill="#f26a1b" stroke="#7a2c00" stroke-width="2"/><circle cx="150" cy="110" r="4" fill="#fff" stroke="#7a2c00" stroke-width="1.500"/></svg>`;
    const w = 260 * (ms / 20) * 4; // darbe genişliği 4 kat büyütülmüş
    $('#svWave', box).innerHTML = `<svg viewBox="0 0 290 80" fill="none" stroke-linecap="round" stroke-linejoin="round">
        <path d="M14 60H282" stroke="var(--muted)" stroke-width="1"/>
        <path d="M14 60V20H${(14 + w).toFixed(1)}V60H274V20H282" stroke="var(--accent)" stroke-width="2.6"/>
        <text x="${(14 + w / 2).toFixed(1)}" y="14" font-size="11" text-anchor="middle" fill="currentColor">${ms.toFixed(2).replace('.', ',')} ms</text>
        <text x="144" y="76" font-size="10" text-anchor="middle" fill="currentColor">periyot 20 ms (50 Hz)</text></svg>`;
    $('#svCode', box).innerHTML = code(`
#include <Servo.h>
Servo kol;

void setup() {
  kol.attach(9);    // sinyal: pin 9
}

void loop() {
  kol.write(${a});
}`);
  };
  $('#svS', box).addEventListener('input', upd);
  upd();
}

/* ===================== Konu ===================== */
export const MOTOR_TOPIC = {
  id: 'motor', title: 'Motor Sürme', short: 'DC motor, H-köprüsü, step ve servo motor',
  html: `
    <p>Motorlar çok akım çeker ve bobinli oldukları için anahtarlarken ters gerilim üretir. Bu yüzden bir Arduino pinine <b>asla doğrudan bağlanmaz</b>; arada bir <b>sürücü</b> (transistör, MOSFET ya da sürücü entegresi) bulunur.</p>
    <div class="tbl-wrap"><table class="tbl">
      <tr><th>Motor</th><th>Özellik</th><th>Nasıl sürülür?</th></tr>
      <tr><td>DC motor</td><td>Hızlı döner, gerilimle hızı değişir</td><td>Transistör/MOSFET; yön için H-köprüsü</td></tr>
      <tr><td>Step motor</td><td>Adım adım, hassas konum</td><td>ULN2003, A4988 sürücü</td></tr>
      <tr><td>Servo motor</td><td>Belirli açıya gider (0–180°)</td><td>Doğrudan PWM sinyali</td></tr>
      <tr><td>AC motor</td><td>Şebekeyle çalışır, büyük güç</td><td>Röle, kontaktör, SSR</td></tr>
    </table></div>
    <h2>DC motoru tek yönde sürmek</h2>
    <figure class="figure">${FIG_DC}<figcaption>NPN transistör (ya da MOSFET) ile DC motor; motora ters paralel diyot</figcaption></figure>
    <ul>
      <li>Transistör anahtar gibi çalışır: pin HIGH olunca motor döner.</li>
      <li>Motora ters paralel bağlanan <b>diyot</b> (1N4007), motor durduğunda oluşan ters gerilimi söndürür.</li>
      <li>Pin <b>PWM</b> verirse (<code>analogWrite</code>) motorun <b>hızı</b> ayarlanır.</li>
      <li>Akım büyükse BJT yerine <b>lojik seviyeli MOSFET</b> (IRLZ44N gibi) kullan: daha az ısınır.</li>
    </ul>
    <div class="tip"><b>Parazit önleme</b>DC motorun uçlarına 100 nF seramik kondansatör lehimlemek, fırçaların ürettiği elektriksel gürültüyü azaltır. Motoru Arduino'nun 5 V'undan değil, <b>ayrı bir kaynaktan</b> besle; topraklar (GND) ortak bağlanır.</div>
    <h2>Yön değiştirmek: H-köprüsü</h2>
    <p>Bir DC motorun yönü, uçlarındaki gerilimin <b>yönü değiştirilerek</b> çevrilir. Bunu dört anahtarla yapan devreye <b>H-köprüsü</b> denir (şekli H harfine benzer).</p>
    <h3>Dene: H-köprüsü</h3>
    <div class="card" id="hbDemo"></div>
    <h2>Hazır sürücüler: L298N ve L293D</h2>
    <p>Bu entegrelerin içinde iki H-köprüsü vardır; iki DC motoru ayrı ayrı sürebilirler. Kısa devre olacak anahtar birleşimlerine izin vermezler.</p>
    <div class="tbl-wrap"><table class="tbl">
      <tr><th>L298N modül ucu</th><th>Görevi</th></tr>
      <tr><td>IN1, IN2</td><td>Motor A'nın yönü (biri HIGH, biri LOW)</td></tr>
      <tr><td>ENA</td><td>Motor A'nın hızı (PWM). Jumper takılıysa tam hız</td></tr>
      <tr><td>OUT1, OUT2</td><td>Motor A'nın bağlandığı uçlar</td></tr>
      <tr><td>12V, GND, 5V</td><td>Motor beslemesi, ortak toprak, kart beslemesi</td></tr>
    </table></div>
    <div class="tbl-wrap"><table class="tbl">
      <tr><th>IN1</th><th>IN2</th><th>Motor</th></tr>
      <tr><td>HIGH</td><td>LOW</td><td>İleri</td></tr>
      <tr><td>LOW</td><td>HIGH</td><td>Geri</td></tr>
      <tr><td>LOW</td><td>LOW</td><td>Durur</td></tr>
      <tr><td>HIGH</td><td>HIGH</td><td>Fren</td></tr>
    </table></div>
    ${code(`
const int IN1 = 7, IN2 = 8, ENA = 9;

void setup() {
  pinMode(IN1, OUTPUT);
  pinMode(IN2, OUTPUT);
  pinMode(ENA, OUTPUT);
}

void loop() {
  digitalWrite(IN1, HIGH); // ileri
  digitalWrite(IN2, LOW);
  analogWrite(ENA, 180);   // %70 hız
  delay(2000);
  digitalWrite(IN1, LOW);  // geri
  digitalWrite(IN2, HIGH);
  delay(2000);
}`)}
    <div class="note"><b>Gerilim kaybı</b>L298N üzerinde yaklaşık 2 V düşer: 12 V verirsen motora yaklaşık 10 V ulaşır. Daha verimli modern sürücüler: TB6612FNG, DRV8833.</div>
    <h2>Step (adım) motor</h2>
    <p>Mili, her darbede küçük ve sabit bir açı kadar döner. Örneğin 1,8°'lik bir step motor bir turu <b>200 adımda</b> tamamlar. Sayılan adım kadar döndüğü için konumu bilinir: 3D yazıcı, CNC, kamera kaydırıcı.</p>
    <ul>
      <li><b>28BYJ-48 + ULN2003:</b> 5 V, ucuz, dişli kutulu (tur başına yaklaşık 2048 adım), yavaş. Okul projeleri için ideal.</li>
      <li><b>NEMA 17 + A4988 / DRV8825:</b> Güçlü; yalnızca STEP ve DIR pinleriyle sürülür. STEP'e her darbe bir adım, DIR yön.</li>
    </ul>
    <div class="formula">Adım sayısı = 360° / adım açısı</div>
    <h2>Servo motor</h2>
    <p>Servo, içinde motor, dişli, potansiyometre ve kontrol devresi barındırır. İstenen açıya gider ve orada kalır. Üç kablosu vardır: <b>kahverengi/siyah GND</b>, <b>kırmızı +5 V</b>, <b>turuncu/sarı sinyal</b>.</p>
    <p>Açı, <b>20 ms'de bir</b> (50 Hz) gönderilen darbenin <b>genişliğiyle</b> belirlenir: yaklaşık 1 ms → 0°, 1,5 ms → 90°, 2 ms → 180°.</p>
    <h3>Dene: Servo</h3>
    <div class="card" id="servoDemo"></div>
    <div class="tip"><b>Besleme</b>Küçük bir SG90 tek başına Arduino'nun 5 V'uyla çalışabilir. Birden fazla ya da büyük servo (MG996R) için ayrı 5–6 V kaynak kullan; yoksa Arduino kendini sıfırlar.</div>
    <h2>AC motorlar</h2>
    <p>Fan, pompa, matkap gibi şebekeyle çalışan motorlar <b>röle</b>, <b>kontaktör</b> ya da <b>SSR</b> ile açılıp kapatılır. Endüstride üç fazlı asenkron motorların hızı <b>frekans çevirici (sürücü / inverter)</b> ile ayarlanır.</p>
    <p><a class="btn ghost block" href="#/konu/role">Röle konusuna git</a></p>`,
  mount: (el) => { mountHBridge(el); mountServo(el); },
};
