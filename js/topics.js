// Konu anlatımları
import { $, $$, si, store } from './util.js';
import { AC_TOPIC, TRAFO_TOPIC, T555_TOPIC } from './topics-extra.js';
import { OPAMP_TOPIC, METER_TOPIC } from './topics-more.js';
import { REG_TOPIC, SENSOR_TOPIC } from './topics-reg.js';
import { ARDUINO_TOPIC, RELAY_TOPIC } from './topics-ard.js';
import { MOTOR_TOPIC } from './topics-motor.js';
import { BREADBOARD_TOPIC, RES_KINDS_TOPIC, COLOR_TOPIC, LCR_TOPIC, MEASURE_TOPIC } from './topics-b6.js';
import { birimById, birimTopics } from './kitap.js';

// ---- Küçük devre çizimleri ----
const zigH = (x, y) => `M${x} ${y} l5 -8 l10 16 l10 -16 l10 16 l10 -16 l10 16 l5 -8`;
const zigV = (x, y) => `M${x} ${y} l-8 5 l16 10 l-16 10 l16 10 l-16 10 l16 10 l-8 5`;
const battery = (x, cy) => `<path d="M${x - 15} ${cy - 5}h30M${x - 8} ${cy + 5}h16" stroke-width="3"/>
  <text x="${x + 20}" y="${cy - 4}" font-size="13" font-weight="700" fill="currentColor" stroke="none">+</text>`;
const svg = (vb, body) => `<svg viewBox="${vb}" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">${body}</svg>`;
const label = (x, y, t, size = 13) => `<text x="${x}" y="${y}" font-size="${size}" font-weight="700" fill="currentColor" stroke="none" text-anchor="middle">${t}</text>`;

const FIG_SERIES = svg('0 0 300 140', `
  <path d="M30 70V20h20M110 20h10M180 20h10M250 20h20v105H30V80"/>${battery(30, 75)}
  <path d="${zigH(50, 20)}"/><path d="${zigH(120, 20)}"/><path d="${zigH(190, 20)}"/>
  ${label(80, 46, 'R1')}${label(150, 46, 'R2')}${label(220, 46, 'R3')}
  <path d="M160 125l8 -5M160 125l8 5" stroke="var(--accent)"/><path d="M190 125h-30" stroke="var(--accent)"/>${label(175, 115, 'I', 12)}`);

const FIG_PARALLEL = svg('0 0 300 160', `
  <path d="M30 70V20h220M30 80v60h220"/>${battery(30, 75)}
  ${[110, 180, 250].map((x, i) => `<path d="M${x} 20v30M${x} 110v30"/><path d="${zigV(x, 50)}"/>${label(x + 24, 85, 'R' + (i + 1))}`).join('')}
  <circle cx="110" cy="20" r="3" fill="currentColor"/><circle cx="180" cy="20" r="3" fill="currentColor"/>
  <circle cx="110" cy="140" r="3" fill="currentColor"/><circle cx="180" cy="140" r="3" fill="currentColor"/>`);

const FIG_DIODE = svg('0 0 260 95', `
  <path d="M20 50h80M140 50h100"/><path d="M100 25l40 25-40 25z" fill="var(--accent-soft)"/><path d="M140 25v50" stroke-width="3"/>
  ${label(60, 80, 'Anot (+)')}${label(200, 80, 'Katot (−)')}
  <path d="M180 92h-15" stroke="none"/>`);

const FIG_LED = svg('0 0 260 110', `
  <path d="M20 55h80M140 55h100"/><path d="M100 30l40 25-40 25z" fill="var(--accent-soft)"/><path d="M140 30v50" stroke-width="3"/>
  <path d="M128 24l14 -14M138 30l14 -14" stroke="var(--copper)"/><path d="M142 10l-1 7 -6 -1M152 16l-1 7 -6 -1" stroke="var(--copper)"/>
  ${label(80, 102, 'Uzun bacak: anot')}${label(185, 102, 'Kısa bacak: katot')}`);

const FIG_TRANSISTOR = svg('0 0 260 200', `
  <circle cx="150" cy="110" r="32"/>
  <path d="M140 90v40" stroke-width="3.5"/>
  <path d="M40 110h20"/><path d="${zigH(60, 110)}"/><path d="M120 110h20"/>
  <path d="M140 100l25 -18V40M140 120l25 18v42"/>
  <path d="M165 138l-10 -1M165 138l-4 -9" stroke-width="2.6"/>
  <rect x="150" y="14" width="30" height="26" rx="4"/>${label(165, 31, 'Yük', 11)}
  <path d="M165 14V4"/>${label(200, 12, '+12 V')}
  <path d="M152 186h26M157 192h16"/>${label(210, 190, '0 V')}
  ${label(40, 100, 'Giriş')}${label(90, 96, 'R')}<text x="92" y="100" font-size="9" fill="currentColor" stroke="none">B</text>
  ${label(128, 100, 'B', 12)}${label(182, 80, 'C', 12)}${label(182, 150, 'E', 12)}`);

// ---- Mantık kapıları ----
const GATES = {
  VE: { en: 'AND', ic: '7408', f: (a, b) => a & b, sym: 'Y = A · B', desc: 'Çıkış yalnızca <b>tüm girişler 1</b> iken 1 olur.' },
  VEYA: { en: 'OR', ic: '7432', f: (a, b) => a | b, sym: 'Y = A + B', desc: 'Girişlerden <b>en az biri 1</b> ise çıkış 1 olur.' },
  DEĞİL: { en: 'NOT', ic: '7404', f: (a) => 1 - a, sym: 'Y = A̅', desc: 'Girişin <b>tersini</b> verir. Tek girişlidir.', one: true },
  'VE DEĞİL': { en: 'NAND', ic: '7400', f: (a, b) => 1 - (a & b), sym: 'Y = (A · B)̅', desc: 'VE kapısının tersi. Yalnızca tüm girişler 1 iken çıkış 0 olur.' },
  'VEYA DEĞİL': { en: 'NOR', ic: '7402', f: (a, b) => 1 - (a | b), sym: 'Y = (A + B)̅', desc: 'VEYA kapısının tersi. Yalnızca tüm girişler 0 iken çıkış 1 olur.' },
  'ÖZEL VEYA': { en: 'XOR', ic: '7486', f: (a, b) => a ^ b, sym: 'Y = A ⊕ B', desc: 'Girişler <b>birbirinden farklıysa</b> çıkış 1 olur.' },
};

function gateSvg(name, a, b, y) {
  const on = (v) => (v ? 'var(--accent)' : 'var(--muted)');
  const g = GATES[name];
  const isOr = name.includes('VEYA');
  const bubble = name === 'DEĞİL' || name.includes('DEĞİL');
  let body, outX;
  if (name === 'DEĞİL') { body = '<path d="M50 20L110 50L50 80Z"/>'; outX = 110; }
  else if (isOr) {
    body = '<path d="M40 15Q100 15 125 50Q100 85 40 85Q60 50 40 15Z"/>' + (name === 'ÖZEL VEYA' ? '<path d="M28 15Q48 50 28 85" fill="none"/>' : '');
    outX = 125;
  } else { body = '<path d="M45 15H85A35 35 0 0 1 85 85H45Z"/>'; outX = 120; }
  const ins = g.one
    ? `<path d="M0 50H50" stroke="${on(a)}" stroke-width="4"/>`
    : `<path d="M0 30H${isOr ? 52 : 45}" stroke="${on(a)}" stroke-width="4"/><path d="M0 70H${isOr ? 52 : 45}" stroke="${on(b)}" stroke-width="4"/>`;
  const bx = outX + 6;
  return `<svg viewBox="0 0 170 100" fill="var(--card)" stroke="currentColor" stroke-width="2.6" stroke-linejoin="round">
    ${ins}${body}${bubble ? `<circle cx="${bx}" cy="50" r="6"/>` : ''}
    <path d="M${bubble ? bx + 6 : outX} 50H170" stroke="${on(y)}" stroke-width="4"/></svg>`;
}

function mountGates(el) {
  const box = $('#gates', el);
  const st = { g: 'VE', a: 0, b: 1 };
  function draw() {
    const g = GATES[st.g];
    const y = g.f(st.a, st.b);
    const rows = g.one ? [[0], [1]] : [[0, 0], [0, 1], [1, 0], [1, 1]];
    box.innerHTML = `
      <div class="chips">${Object.keys(GATES).map((k) => `<button class="chip ${k === st.g ? 'on' : ''}" data-g="${k}">${k}</button>`).join('')}</div>
      <p><b>${st.g} (${g.en})</b> · ${g.desc}<br><span class="muted small">Entegre örneği: ${g.ic} · ${g.sym}</span></p>
      <div class="gate-play">
        <div class="ins">
          <button class="toggle ${st.a ? 'on' : ''}" data-in="a" aria-label="A girişi">A=${st.a}</button>
          ${g.one ? '' : `<button class="toggle ${st.b ? 'on' : ''}" data-in="b" aria-label="B girişi">B=${st.b}</button>`}
        </div>
        ${gateSvg(st.g, st.a, st.b, y)}
        <div class="lamp ${y ? 'on' : ''}">${y}</div>
      </div>
      <p class="small muted center" style="margin-top:8px">Girişlere dokun, çıkışı izle.</p>
      <table class="tbl"><tr>${g.one ? '<th>A</th>' : '<th>A</th><th>B</th>'}<th>Y</th></tr>
        ${rows.map((r) => {
          const hl = g.one ? r[0] === st.a : r[0] === st.a && r[1] === st.b;
          return `<tr class="${hl ? 'hl' : ''}">${r.map((v) => `<td>${v}</td>`).join('')}<td>${g.f(r[0], r[1])}</td></tr>`;
        }).join('')}</table>`;
    $$('.chip', box).forEach((c) => c.addEventListener('click', () => { st.g = c.dataset.g; draw(); }));
    $$('.toggle', box).forEach((t) => t.addEventListener('click', () => { st[t.dataset.in] ^= 1; draw(); }));
  }
  draw();
}

// ---- Ohm yasası deneyi ----
function mountOhmDemo(el) {
  const box = $('#ohmDemo', el);
  box.innerHTML = `
    <div class="figure" style="margin-top:0">${svg('0 0 260 150', `
      <path d="M40 70V30h60M160 30h60v29M220 91v29H40V80"/>${battery(40, 75)}
      <path d="${zigH(100, 30)}"/>${label(130, 58, 'R')}
      <circle id="glow" cx="220" cy="75" r="30" fill="#ffd54a" stroke="none" opacity="0"/>
      <circle cx="220" cy="75" r="16" fill="var(--card)"/><path d="M209 64l22 22M231 64l-22 22"/>
      <text id="vLbl" x="70" y="80" font-size="13" font-weight="700" fill="currentColor" stroke="none">9 V</text>`)}</div>
    <div class="seg" id="vSel"><button data-v="5">5 V</button><button data-v="9" class="on">9 V</button><button data-v="12">12 V</button></div>
    <label class="field"><span class="lbl">Direnç: <b id="rVal"></b></span><input id="rS" type="range" min="50" max="2000" step="10" value="450"></label>
    <div class="result"><div class="kv">
      <div class="calc"><div class="k">Akım I = V / R</div><div class="v" id="iVal"></div></div>
      <div class="calc"><div class="k">Güç P = V × I</div><div class="v" id="pVal"></div></div></div></div>
    <p class="small muted" style="margin-top:8px">Direnci büyüttükçe akım azalır, lamba söner. Gerilimi artırınca akım artar.</p>`;
  let V = 9;
  const upd = () => {
    const R = +$('#rS', box).value;
    const I = V / R;
    $('#rVal', box).textContent = si(R, 'Ω');
    $('#iVal', box).textContent = si(I, 'A');
    $('#pVal', box).textContent = si(V * I, 'W');
    $('#vLbl', box).textContent = V + ' V';
    $('#glow', box).setAttribute('opacity', Math.min(1, I / 0.12).toFixed(2));
  };
  $('#rS', box).addEventListener('input', upd);
  $$('#vSel button', box).forEach((b) => b.addEventListener('click', () => {
    V = +b.dataset.v;
    $$('#vSel button', box).forEach((x) => x.classList.toggle('on', x === b));
    upd();
  }));
  upd();
}

// ---- Konular ----
const ALL = [
  {
    id: 'temel', title: 'Akım, Gerilim, Direnç', short: 'Elektriğin üç temel büyüklüğü',
    html: `
      <p>Elektrik devrelerini anlamak için üç kavramı iyi bilmek gerekir. Bunları bir su tesisatına benzetebiliriz.</p>
      <div class="tbl-wrap"><table class="tbl">
        <tr><th>Büyüklük</th><th>Sembol</th><th>Birim</th><th>Su benzetmesi</th></tr>
        <tr><td>Gerilim</td><td>V (U)</td><td>volt (V)</td><td>Su basıncı</td></tr>
        <tr><td>Akım</td><td>I</td><td>amper (A)</td><td>Akan su miktarı</td></tr>
        <tr><td>Direnç</td><td>R</td><td>ohm (Ω)</td><td>Borunun darlığı</td></tr>
      </table></div>
      <h2>Gerilim (V)</h2>
      <p>İki nokta arasındaki <b>potansiyel farkıdır</b>. Elektronları devrede hareket ettiren "itme kuvveti" gibi düşünebilirsin. Pil, akü ve adaptör gerilim kaynağıdır.</p>
      <h2>Akım (I)</h2>
      <p>Bir iletkenden birim zamanda geçen <b>elektrik yükü miktarıdır</b>. Akımın akması için devrenin <b>kapalı</b> olması gerekir.</p>
      <h2>Direnç (R)</h2>
      <p>Bir maddenin akıma karşı gösterdiği <b>zorluktur</b>. Bakır gibi iletkenlerin direnci çok küçük, plastik gibi yalıtkanlarınki çok büyüktür.</p>
      <h2>Güç (P)</h2>
      <p>Bir elemanın birim zamanda harcadığı enerjidir. Birimi watt (W).</p>
      <div class="formula">P = V × I</div>
      <h2>Ölçü birimlerinin katları</h2>
      <div class="tbl-wrap"><table class="tbl">
        <tr><th>Önek</th><th>Değer</th><th>Örnek</th></tr>
        <tr><td>M (mega)</td><td>× 1 000 000</td><td>1 MΩ = 1 000 000 Ω</td></tr>
        <tr><td>k (kilo)</td><td>× 1 000</td><td>4,7 kΩ = 4700 Ω</td></tr>
        <tr><td>m (mili)</td><td>÷ 1 000</td><td>20 mA = 0,02 A</td></tr>
        <tr><td>µ (mikro)</td><td>÷ 1 000 000</td><td>100 µF = 0,0001 F</td></tr>
        <tr><td>n (nano)</td><td>÷ 10⁹</td><td>100 nF = 0,1 µF</td></tr>
        <tr><td>p (piko)</td><td>÷ 10¹²</td><td>22 pF</td></tr>
      </table></div>
      <h2>Ölçme</h2>
      <ul>
        <li><b>Voltmetre</b> ölçülecek elemana <b>paralel</b> bağlanır.</li>
        <li><b>Ampermetre</b> devreye <b>seri</b> bağlanır (devre açılıp araya girilir).</li>
        <li><b>Ohmmetre</b> ile ölçüm yaparken devrede <b>enerji olmamalıdır</b>.</li>
      </ul>
      <div class="warn"><b>Dikkat</b>Ampermetreyi asla doğrudan bir kaynağın uçlarına bağlama. İç direnci çok küçük olduğu için kısa devre olur, sigorta atar ya da cihaz bozulur.</div>
      <h2>DC ve AC</h2>
      <p><b>Doğru akım (DC)</b> hep aynı yönde akar: pil, akü, adaptör çıkışı. <b>Alternatif akım (AC)</b> yönü ve büyüklüğü sürekli değişir: şebeke elektriği (Türkiye'de 220 V, 50 Hz).</p>`,
  },
  METER_TOPIC,
  BREADBOARD_TOPIC,
  RES_KINDS_TOPIC,
  COLOR_TOPIC,
  LCR_TOPIC,
  MEASURE_TOPIC,
  {
    id: 'ohm', title: 'Ohm Yasası', short: 'V = I × R ve güç hesapları',
    html: `
      <p>Bir dirençten geçen akım, uçlarındaki gerilimle doğru, direnciyle ters orantılıdır.</p>
      <div class="formula">V = I × R &nbsp;&nbsp; I = V / R &nbsp;&nbsp; R = V / I</div>
      <h2>Dene: Direnç ve akım</h2>
      <div id="ohmDemo"></div>
      <div class="example"><b>Örnek</b>9 V'luk bir pile 450 Ω direnç bağlanıyor. Akım kaç mA olur?<br>
        I = V / R = 9 / 450 = 0,02 A = <b>20 mA</b></div>
      <div class="example"><b>Örnek</b>Bir dirençten 2 mA akım geçiyor, uçlarında 4 V ölçülüyor. Direnç kaç?<br>
        R = V / I = 4 / 0,002 = 2000 Ω = <b>2 kΩ</b></div>
      <h2>Güç</h2>
      <p>Ohm yasası güç formülüne yerleştirilince üç farklı biçim çıkar:</p>
      <div class="formula">P = V × I = I² × R = V² / R</div>
      <p>Dirençler belirli bir güce dayanacak şekilde üretilir: 1/8 W, 1/4 W, 1/2 W, 1 W… Seçilecek direncin güç değeri, üzerinde harcanan gücün <b>en az iki katı</b> olmalıdır. Yoksa ısınır ve yanar.</p>
      <div class="example"><b>Örnek</b>100 Ω dirençten 50 mA geçiyor. P = I² × R = 0,05² × 100 = <b>0,25 W</b>. Bu durumda 1/4 W direnç yetmez; <b>1/2 W</b> seçilmelidir.</div>
      <p><a class="btn ghost block" href="#/hesapla/ohm">Ohm yasası hesaplayıcısını aç</a></p>`,
    mount: mountOhmDemo,
  },
  {
    id: 'seri-paralel', title: 'Seri ve Paralel Devreler', short: 'Eşdeğer direnç, akım ve gerilim dağılımı',
    html: `
      <h2>Seri bağlantı</h2>
      <p>Elemanlar uç uca, <b>tek bir yol</b> oluşturacak şekilde bağlanır.</p>
      <figure class="figure">${FIG_SERIES}<figcaption>Seri bağlı üç direnç</figcaption></figure>
      <div class="formula">R<sub>T</sub> = R1 + R2 + R3</div>
      <ul>
        <li>Tüm dirençlerden <b>aynı akım</b> geçer.</li>
        <li>Kaynak gerilimi dirençler arasında <b>paylaşılır</b>: büyük dirençte büyük gerilim düşer.</li>
        <li>Bir eleman koparsa <b>tüm devre</b> durur (eski tip yılbaşı ampulleri gibi).</li>
      </ul>
      <div class="example"><b>Örnek</b>1 kΩ, 2,2 kΩ ve 4,7 kΩ seri bağlanırsa: R<sub>T</sub> = 1 + 2,2 + 4,7 = <b>7,9 kΩ</b></div>
      <h2>Paralel bağlantı</h2>
      <p>Elemanların uçları <b>aynı iki noktaya</b> bağlanır; akım kollara ayrılır.</p>
      <figure class="figure">${FIG_PARALLEL}<figcaption>Paralel bağlı üç direnç</figcaption></figure>
      <div class="formula">1 / R<sub>T</sub> = 1/R1 + 1/R2 + 1/R3</div>
      <ul>
        <li>Tüm dirençlerin uçlarında <b>aynı gerilim</b> vardır.</li>
        <li>Akım kollara <b>paylaşılır</b>: küçük dirençten büyük akım geçer.</li>
        <li>Bir kol koparsa diğerleri çalışmaya devam eder (evdeki prizler gibi).</li>
      </ul>
      <div class="tip"><b>Kısa yollar</b>İki direnç için: R<sub>T</sub> = (R1 × R2) / (R1 + R2)<br>n tane eşit direnç için: R<sub>T</sub> = R / n</div>
      <div class="example"><b>Örnek</b>6 Ω ve 3 Ω paralel: (6 × 3) / (6 + 3) = 18 / 9 = <b>2 Ω</b><br>Dikkat: sonuç en küçük direnç olan 3 Ω'dan da küçük.</div>
      <p><a class="btn ghost block" href="#/hesapla/seri-paralel">Seri / paralel hesaplayıcısını aç</a></p>`,
  },
  {
    id: 'kirchhoff', title: 'Kirchhoff Yasaları', short: 'Düğüm akımları ve çevre gerilimleri',
    html: `
      <h2>Kirchhoff'un Akımlar Yasası (KAY)</h2>
      <p>Bir düğüm noktasına <b>giren akımların toplamı, çıkan akımların toplamına eşittir</b>. Yük kaybolmaz.</p>
      <div class="formula">ΣI<sub>giren</sub> = ΣI<sub>çıkan</sub></div>
      <div class="example"><b>Örnek</b>Bir düğüme 5 A giriyor, bir koldan 2 A çıkıyor. Diğer koldan çıkan akım: 5 − 2 = <b>3 A</b></div>
      <h2>Kirchhoff'un Gerilimler Yasası (KGY)</h2>
      <p>Kapalı bir çevrede, <b>kaynak gerilimi, dirençler üzerinde düşen gerilimlerin toplamına eşittir</b>.</p>
      <div class="formula">V<sub>kaynak</sub> = V1 + V2 + V3 + …</div>
      <div class="example"><b>Örnek</b>12 V kaynağa 1 kΩ ve 2 kΩ seri bağlı.<br>
        R<sub>T</sub> = 3 kΩ → I = 12 / 3000 = 4 mA<br>
        V1 = 4 mA × 1 kΩ = 4 V, V2 = 4 mA × 2 kΩ = 8 V<br>
        Kontrol: 4 + 8 = <b>12 V</b> ✔</div>
      <p>Bu örnek aslında bir <b>gerilim bölücüdür</b>: seri dirençler, kaynak gerilimini dirençleri oranında böler.</p>
      <div class="formula">V2 = V<sub>kaynak</sub> × R2 / (R1 + R2)</div>
      <p><a class="btn ghost block" href="#/hesapla/bolucu">Gerilim bölücü hesaplayıcısını aç</a></p>`,
  },
  {
    id: 'kondansator', title: 'Kondansatör', short: 'Yük depolama, kodlar, RC zaman sabiti',
    html: `
      <p>Kondansatör, iki iletken levha ve aralarındaki yalıtkandan (dielektrik) oluşur. <b>Elektrik yükü depolar</b>. Birimi farad (F); pratikte pF, nF ve µF kullanılır.</p>
      <div class="formula">Q = C × V</div>
      <h2>Türleri</h2>
      <ul>
        <li><b>Seramik:</b> küçük değerli (pF–nF), kutupsuz. Üzerinde 104 gibi kod yazar.</li>
        <li><b>Polyester / film:</b> kutupsuz, orta değerler.</li>
        <li><b>Elektrolitik:</b> büyük değerli (µF), <b>kutuplu</b>. Değeri ve dayanma gerilimi doğrudan yazar.</li>
      </ul>
      <div class="warn"><b>Dikkat</b>Elektrolitik kondansatör ters bağlanırsa ya da üzerindeki gerilim değeri aşılırsa ısınır, şişer ve <b>patlayabilir</b>. Kısa bacak ve şeritli taraf eksidir (−).</div>
      <h2>Kod okuma</h2>
      <p>İlk iki rakam sayı, üçüncü rakam sıfır sayısıdır. Sonuç <b>pF</b> cinsindendir.</p>
      <div class="example"><b>Örnek</b>473 → 47 ve 3 sıfır → 47 000 pF = <b>47 nF</b></div>
      <h2>Seri ve paralel bağlama</h2>
      <p>Kondansatörlerde kurallar dirençlerin <b>tersidir</b>:</p>
      <ul>
        <li>Paralelde kapasiteler <b>toplanır</b>: C<sub>T</sub> = C1 + C2</li>
        <li>Seride: 1/C<sub>T</sub> = 1/C1 + 1/C2 (sonuç küçülür)</li>
      </ul>
      <h2>RC zaman sabiti (τ)</h2>
      <p>Bir direnç üzerinden dolan kondansatör, <b>1τ sürede yaklaşık %63</b> dolar; <b>5τ sonra tam dolmuş</b> kabul edilir.</p>
      <div class="formula">τ = R × C</div>
      <div class="example"><b>Örnek</b>10 kΩ ve 100 µF: τ = 10 000 × 0,0001 = 1 s → tam dolma süresi ≈ <b>5 saniye</b></div>
      <p><a class="btn ghost block" href="#/hesapla/kondansator">Kondansatör kodu çözücüyü aç</a></p>`,
  },
  AC_TOPIC,
  TRAFO_TOPIC,
  {
    id: 'diyot', title: 'Diyot ve LED', short: 'Tek yönlü akım, doğrultma, LED bağlantısı',
    html: `
      <p>Diyot akımı <b>yalnızca bir yönde</b> geçiren yarı iletken elemandır. Anottan katoda akım geçirir.</p>
      <figure class="figure">${FIG_DIODE}<figcaption>Diyot sembolü: ok, akımın geçtiği yönü gösterir</figcaption></figure>
      <ul>
        <li><b>Doğru polarma:</b> Anot +, katot −. Diyot iletir. Silisyum diyotta üzerinde yaklaşık <b>0,7 V</b> düşer (germanyumda 0,3 V).</li>
        <li><b>Ters polarma:</b> Anot −, katot +. Diyot akım geçirmez (çok küçük sızıntı akımı hariç).</li>
      </ul>
      <div class="tip"><b>Bacakları tanı</b>Diyot gövdesindeki <b>şerit katodu</b> gösterir.</div>
      <h2>Nerede kullanılır?</h2>
      <ul>
        <li><b>Doğrultma:</b> AC'yi DC'ye çevirmek (yarım dalga, tam dalga, köprü doğrultucu). Örnek: 1N4007.</li>
        <li><b>Ters bağlanma koruması:</b> Pil ters takılırsa devreyi korur.</li>
        <li><b>Serbest geçiş diyotu:</b> Röle ve motor bobinlerinin oluşturduğu ters gerilimi söndürür.</li>
      </ul>
      <h2>Zener diyot</h2>
      <p>Ters yönde bağlanır ve belirli bir gerilimde (örneğin 5,1 V) iletime geçerek uçlarındaki gerilimi <b>sabit tutar</b>. Basit gerilim regülatörlerinde kullanılır.</p>
      <h2>LED (Işık Yayan Diyot)</h2>
      <figure class="figure">${FIG_LED}<figcaption>LED sembolü</figcaption></figure>
      <p>LED de bir diyottur ama iletimde ışık yayar. İleri gerilimi renge göre değişir:</p>
      <div class="tbl-wrap"><table class="tbl">
        <tr><th>Renk</th><th>Yaklaşık V<sub>f</sub></th></tr>
        <tr><td>Kırmızı / Turuncu</td><td>1,8 – 2,1 V</td></tr>
        <tr><td>Sarı / Yeşil</td><td>2,0 – 2,4 V</td></tr>
        <tr><td>Mavi / Beyaz</td><td>3,0 – 3,4 V</td></tr>
      </table></div>
      <div class="warn"><b>Unutma</b>LED'i asla doğrudan kaynağa bağlama. Akımı sınırlayan bir <b>seri direnç</b> şarttır, yoksa LED anında yanar.</div>
      <div class="formula">R = (V<sub>kaynak</sub> − V<sub>f</sub>) / I<sub>LED</sub></div>
      <div class="example"><b>Örnek</b>5 V ile kırmızı LED (2 V, 20 mA): R = (5 − 2) / 0,02 = 150 Ω → standart <b>150 Ω</b></div>
      <p><a class="btn ghost block" href="#/hesapla/led">LED direnci hesaplayıcısını aç</a></p>`,
  },
  REG_TOPIC,
  {
    id: 'transistor', title: 'Transistör', short: 'NPN/PNP, anahtar olarak kullanım',
    html: `
      <p>Transistör, <b>küçük bir akımla büyük bir akımı kontrol eden</b> yarı iletken elemandır. İki temel görevi vardır: <b>anahtarlama</b> ve <b>yükseltme</b>.</p>
      <h2>Bipolar transistör (BJT)</h2>
      <p>Üç ucu vardır: <b>Beyz (B)</b>, <b>Kollektör (C)</b>, <b>Emiter (E)</b>. İki tipi vardır: <b>NPN</b> ve <b>PNP</b>. Sembolde emiterdeki ok, NPN'de dışarı (Not Pointing iN), PNP'de içeri doğrudur.</p>
      <div class="formula">I<sub>C</sub> = β × I<sub>B</sub> &nbsp;&nbsp; I<sub>E</sub> = I<sub>B</sub> + I<sub>C</sub></div>
      <p>β (ya da h<sub>FE</sub>) akım kazancıdır, genelde 50 ile 300 arasındadır. Yani beyze 1 mA verirsen kollektörden 100 mA akabilir.</p>
      <h2>Çalışma bölgeleri</h2>
      <ul>
        <li><b>Kesim:</b> Beyz akımı yok → transistör <b>açık anahtar</b> gibi, akım geçmez.</li>
        <li><b>Aktif:</b> I<sub>C</sub> = β × I<sub>B</sub> → <b>yükselteç</b> olarak çalışır.</li>
        <li><b>Doyum:</b> Beyz akımı yeterince büyük → <b>kapalı anahtar</b> gibi, tam iletimde.</li>
      </ul>
      <h2>Anahtar olarak NPN</h2>
      <figure class="figure">${FIG_TRANSISTOR}<figcaption>NPN transistörle bir yükü (LED, röle, motor) anahtarlama</figcaption></figure>
      <p>Arduino gibi bir kartın çıkışı yalnızca 20–40 mA verebilir. Daha büyük bir yükü sürmek için çıkış, bir R<sub>B</sub> direnciyle transistörün beyzine bağlanır.</p>
      <div class="example"><b>Örnek: beyz direnci</b>Yük akımı I<sub>C</sub> = 100 mA, β = 100, giriş 5 V.<br>
        Gereken I<sub>B</sub> = 100 / 100 = 1 mA. Kesin doyum için 2 katını al: 2 mA.<br>
        R<sub>B</sub> = (5 − 0,7) / 0,002 = 2150 Ω → standart <b>2,2 kΩ</b></div>
      <div class="warn"><b>Röle sürerken</b>Röle bobinine ters yönde paralel bir diyot (örn. 1N4007) bağla. Transistör kapanınca bobinin oluşturduğu yüksek gerilim transistörü bozabilir.</div>
      <div class="tip"><b>Sık kullanılanlar</b>BC547 / BC337 (küçük NPN), BC557 (PNP), 2N2222, TIP120 (yüksek akımlı Darlington). Bacak sırası modele göre değişir; datasheet'e bak.</div>`,
  },
  RELAY_TOPIC,
  MOTOR_TOPIC,
  OPAMP_TOPIC,
  SENSOR_TOPIC,
  ARDUINO_TOPIC,
  T555_TOPIC,
  {
    id: 'lojik', title: 'Lojik Kapılar', short: 'VE, VEYA, DEĞİL ve doğruluk tabloları',
    html: `
      <p>Dijital elektronikte yalnızca iki durum vardır: <b>0</b> (düşük, yaklaşık 0 V) ve <b>1</b> (yüksek, TTL'de 5 V). Lojik kapılar bu değerlerle işlem yapar.</p>
      <h2>Dene: Kapı oyun alanı</h2>
      <div class="card" id="gates"></div>
      <h2>Bilmen gerekenler</h2>
      <ul>
        <li><b>Doğruluk tablosu:</b> Bir kapının tüm giriş durumları için çıkışını gösterir. n girişli kapıda 2ⁿ satır olur.</li>
        <li><b>VE DEĞİL (NAND)</b> ve <b>VEYA DEĞİL (NOR)</b> <b>evrensel kapılardır</b>: diğer tüm kapılar yalnızca bunlarla kurulabilir.</li>
        <li>74xx serisi TTL entegrelerde besleme genelde <b>14. bacak (+5 V)</b> ve <b>7. bacak (GND)</b>'dir.</li>
        <li>Kullanılmayan girişleri boşta bırakma; uygun şekilde 0 ya da 1'e bağla.</li>
      </ul>
      <div class="example"><b>Örnek</b>Bir alarm, kapı açıksa (A = 1) <b>ve</b> sistem kuruluysa (B = 1) çalsın: bu bir <b>VE</b> kapısıdır.</div>`,
    mount: mountGates,
  },
];

// ---- Dersler ve üniteler ----
export const COURSES = [
  {
    id: 'temel-atolye', title: 'Temel Elektrik Elektronik Atölyesi', short: 'Temel Atölye',
    desc: 'Devre temelleri, ölçme, devre elemanları ve entegreler',
    units: [
      { title: 'Temel kavramlar', ids: ['temel', 'direnc-turleri', 'renk-kodu', 'ohm', 'seri-paralel', 'kirchhoff'] },
      { title: 'Ölçme ve devre kurma', ids: ['breadboard', 'multimetre', 'lcr', 'devre-olcme'] },
      { title: 'Kondansatör ve alternatif akım', ids: ['kondansator', 'ac', 'trafo'] },
      { title: 'Yarı iletkenler', ids: ['diyot', 'regulator', 'transistor'] },
      { title: 'Entegre devreler ve dijital', ids: ['opamp', '555', 'lojik'] },
    ],
  },
  {
    id: 'mikro', title: 'Mikrodenetleyiciler', short: 'Mikrodenetleyiciler',
    desc: 'Arduino ile programlama, sensörler, röle ve motorlar',
    units: [
      { title: 'Arduino ile programlama', ids: ['arduino'] },
      { title: 'Giriş ve çıkış birimleri', ids: ['sensorler', 'role', 'motor'] },
    ],
  },
];
COURSES.forEach((c) => { c.ids = c.units.flatMap((u) => u.ids); });

const byId = Object.fromEntries(ALL.map((t) => [t.id, t]));
// Ders sırasına göre dizilmiş konular
export const TOPICS = COURSES.flatMap((c) => c.ids.map((id) => byId[id]));
export const courseOf = (id) => COURSES.find((c) => c.ids.includes(id));
const unitOf = (c, id) => c.units.find((u) => u.ids.includes(id));

function currentCourse(params) {
  const c = COURSES.find((x) => x.id === params?.ders) || COURSES.find((x) => x.id === store.get('course', '')) || COURSES[0];
  store.set('course', c.id);
  return c;
}

export function renderTopicList(el, params = {}) {
  const read = store.get('readTopics', []);
  const c = currentCourse(params);
  const done = c.ids.filter((id) => read.includes(id)).length;
  let n = 0;
  el.innerHTML = `
    <h1 class="page-title">Konular</h1>
    <p class="page-sub">Dersini seç; konular ünitelere göre sıralı.</p>
    <div class="seg" id="cs">${COURSES.map((x) => `<button data-c="${x.id}" class="${x.id === c.id ? 'on' : ''}">${x.short}</button>`).join('')}</div>
    <div class="card course-head">
      <b>${c.title}</b>
      <div class="small muted">${c.desc}</div>
      <div class="progress" style="margin:10px 0 4px"><i style="width:${(done / c.ids.length) * 100}%"></i></div>
      <div class="small muted">${done} / ${c.ids.length} konu okundu</div>
    </div>
    ${c.units.map((u, ui) => `
      <h2 class="unit-title"><span>${ui + 1}. Ünite</span>${u.title}</h2>
      <div class="list">
        ${u.ids.map((id) => {
          const t = byId[id];
          n++;
          return `<a class="row-link" href="#/konu/${t.id}">
            <span class="num">${n}</span>
            <div><b>${t.title}</b><small>${t.short}</small></div>
            ${read.includes(t.id) ? '<span class="badge">Okundu</span>' : '<span class="chev">›</span>'}
          </a>`;
        }).join('')}
      </div>`).join('')}
    <p style="margin-top:16px"><a class="btn ghost block" href="#/test?ders=${c.id}">${c.short}: tüm dersten test çöz</a></p>`;
  $$('#cs button', el).forEach((b) => b.addEventListener('click', () => {
    store.set('course', b.dataset.c);
    renderTopicList(el, { ders: b.dataset.c });
  }));
}

export function renderTopic(el, id, params = {}) {
  const t = byId[id];
  if (!t) { renderTopicList(el); return; }
  const c = courseOf(id);
  const u = unitOf(c, id);
  const b = birimById(params.birim);
  const seq = b && birimTopics(b).includes(id) ? birimTopics(b) : null;
  const k = (seq || c.ids).indexOf(id);
  const next = byId[(seq || c.ids)[k + 1]];
  const q = seq ? `?birim=${b.id}` : '';
  const sec = seq && b.bolumler.find((s) => s.konular.includes(id));
  if (!seq) store.set('course', c.id);
  el.innerHTML = `
    ${seq ? `<a class="back" href="#/birim/${b.id}">← ${b.no}. Öğrenme Birimi</a>` : `<a class="back" href="#/konular?ders=${c.id}">← ${c.short}</a>`}
    <article class="card fade-in">
      <div class="eyebrow">${seq ? `${b.no}. Öğrenme Birimi · ${sec.no} ${sec.title}` : `${c.short} · ${c.units.indexOf(u) + 1}. Ünite · Konu ${k + 1} / ${c.ids.length}`}</div>
      <h1>${t.title}</h1>
      ${t.html}
    </article>
    <div class="btn-row">
      <a class="btn" href="#/test?konu=${t.id}">Bu konudan test çöz</a>
      ${next ? `<a class="btn ghost" href="#/konu/${next.id}${q}">Sonraki: ${next.title} ›</a>`
        : seq ? `<a class="btn ghost" href="#/birim/${b.id}">Uygulamalar ve birim testi ›</a>` : `<a class="btn ghost" href="#/test?ders=${c.id}">Dersin tamamından test ›</a>`}
    </div>`;
  if (t.mount) t.mount(el);
  const read = store.get('readTopics', []);
  if (!read.includes(t.id)) { read.push(t.id); store.set('readTopics', read); }
}
