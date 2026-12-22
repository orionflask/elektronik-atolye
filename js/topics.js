// Konu anlatımları
import { $, $$, si, store } from './util.js';
import { AC_TOPIC, TRAFO_TOPIC, T555_TOPIC } from './topics-extra.js';
import { OPAMP_TOPIC } from './topics-more.js';
import { SENSOR_TOPIC } from './topics-reg.js';
import { REG_TOPIC } from './topics-regu.js';
import { UNO_TOPIC } from './topics-uno.js';
import { UPLOAD_TOPIC } from './topics-yukle.js';
import { ALGO_TOPIC } from './topics-algo.js';
import { PROG_TOPIC, LOOP_TOPIC } from './topics-prog.js';
import { OUT_TOPIC } from './topics-cikis.js';
import { IF_TOPIC } from './topics-kosul.js';
import { IN_TOPIC } from './topics-giris.js';
import { ARR_TOPIC } from './topics-dizi.js';
import { TIME_TOPIC } from './topics-zaman.js';
import { SER_TOPIC } from './topics-seri.js';
import { AIN_TOPIC, PWM_TOPIC } from './topics-analog.js';
import { IRQ_TOPIC, EEP_TOPIC } from './topics-irq.js';
import { KUT_TOPIC, PAD_TOPIC, LCD_TOPIC } from './topics-ekran.js';
import { NOK_TOPIC } from './topics-nokia.js';
import { DC_TOPIC, STEP_TOPIC, SERVO_TOPIC } from './topics-mot.js';
import { HAB_TOPIC, BT_TOPIC, IR_TOPIC, RF_TOPIC } from './topics-hab.js';
import { WIFI_TOPIC, ROB_TOPIC } from './topics-wifi.js';
import { KABL_TOPIC, IVME_TOPIC, CIZGI_TOPIC } from './topics-kabl.js';
import { ISI_TOPIC, PIR_TOPIC, MES_TOPIC } from './topics-algi.js';
import { RELAY_TOPIC } from './topics-relay.js';
import { OSC_TOPIC } from './topics-osc.js';
import { RECT_TOPIC } from './topics-rect.js';
import { SOLDER_TOPIC } from './topics-solder.js';
import { PCB_TOPIC } from './topics-pcb.js';
import { ETCH_TOPIC } from './topics-etch.js';
import { ASM_TOPIC } from './topics-asm.js';
import { MOTOR_TOPIC } from './topics-motor.js';
import { BREADBOARD_TOPIC, RES_KINDS_TOPIC, COLOR_TOPIC } from './topics-b6.js';
import { INSTR_TOPIC } from './topics-alet.js';
import { CABLE_TOPIC, SPLICE_TOPIC } from './topics-tes.js';
import { BELL_TOPIC, DOOR_TOPIC } from './topics-zil.js';
import { PROTECT_TOPIC, PLAN_TOPIC } from './topics-kor.js';
import { LIGHT_TOPIC } from './topics-lamba.js';
import { SOCKET_TOPIC, HOME_TOPIC } from './topics-priz.js';
import { FREQ_TOPIC, WATT_TOPIC, KWH_TOPIC } from './topics-guc.js';
import { VOLT_TOPIC, AMP_TOPIC } from './topics-vam.js';
import { RULES_TOPIC, SHOCK_TOPIC } from './topics-isg.js';
import { ACCIDENT_TOPIC, FIRE_TOPIC } from './topics-acil.js';
import { PPE_TOPIC } from './topics-kkd.js';
import { RULER_TOPIC, CALIPER_TOPIC } from './topics-uzun.js';
import { MICROMETER_TOPIC, LUX_TOPIC } from './topics-mikro.js';
import { TACHO_TOPIC, SOUND_TOPIC, THERMO_TOPIC } from './topics-cihaz.js';
import { CUT_TOPIC, DRILL_TOPIC } from './topics-kesme.js';
import { SCREW_TOPIC, FILE_TOPIC } from './topics-vida.js';
import { SAND_TOPIC, BEND_TOPIC } from './topics-zimpara.js';
import { CIRCUIT_TOPIC } from './topics-devre.js';
import { OHM_TOPIC } from './topics-ohm.js';
import { SP_TOPIC } from './topics-sp.js';
import { KIR_TOPIC } from './topics-kir.js';
import { METER_TOPIC } from './topics-meter.js';
import { LCR_TOPIC } from './topics-lcr.js';
import { MEASURE_TOPIC } from './topics-measure.js';
import { DRAW_TOPIC } from './topics-sym.js';
import { CAP_TOPIC } from './topics-cap.js';
import { COIL_TOPIC } from './topics-coil.js';
import { DIODE_TOPIC } from './topics-diode.js';
import { BJT_TOPIC } from './topics-bjt.js';
import { birimById, birimTopics, kitapById } from './kitap.js';

// ---- Küçük devre çizimleri ----
const zigH = (x, y) => `M${x} ${y} l5 -8 l10 16 l10 -16 l10 16 l10 -16 l10 16 l5 -8`;
const zigV = (x, y) => `M${x} ${y} l-8 5 l16 10 l-16 10 l16 10 l-16 10 l16 10 l-8 5`;
const battery = (x, cy) => `<path d="M${x - 15} ${cy - 5}h30M${x - 8} ${cy + 5}h16" stroke-width="3"/>
  <text x="${x + 20}" y="${cy - 4}" font-size="13" font-weight="700" fill="currentColor" stroke="none">+</text>`;
const svg = (vb, body) => `<svg viewBox="${vb}" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">${body}</svg>`;
const label = (x, y, t, size = 13) => `<text x="${x}" y="${y}" font-size="${size}" font-weight="700" fill="currentColor" stroke="none" text-anchor="middle">${t}</text>`;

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

// ---- Ohm kanunu deneyi ----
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
      <p><b>Doğru akım (DC)</b> hep aynı yönde akar: pil, akü, adaptör çıkışı. <b>Alternatif akım (AC)</b> yönü ve büyüklüğü sürekli değişir: şebeke elektriği (Türkiye'de 230 V, 50 Hz).</p>`,
  },
  RULES_TOPIC,
  SHOCK_TOPIC,
  ACCIDENT_TOPIC,
  FIRE_TOPIC,
  PPE_TOPIC,
  RULER_TOPIC,
  CALIPER_TOPIC,
  MICROMETER_TOPIC,
  LUX_TOPIC,
  TACHO_TOPIC,
  SOUND_TOPIC,
  THERMO_TOPIC,
  CUT_TOPIC,
  DRILL_TOPIC,
  SCREW_TOPIC,
  FILE_TOPIC,
  SAND_TOPIC,
  BEND_TOPIC,
  CIRCUIT_TOPIC,
  INSTR_TOPIC,
  VOLT_TOPIC,
  AMP_TOPIC,
  FREQ_TOPIC,
  WATT_TOPIC,
  KWH_TOPIC,
  CABLE_TOPIC,
  SPLICE_TOPIC,
  BELL_TOPIC,
  DOOR_TOPIC,
  PROTECT_TOPIC,
  PLAN_TOPIC,
  LIGHT_TOPIC,
  SOCKET_TOPIC,
  HOME_TOPIC,
  METER_TOPIC,
  BREADBOARD_TOPIC,
  RES_KINDS_TOPIC,
  COLOR_TOPIC,
  LCR_TOPIC,
  MEASURE_TOPIC,
  OHM_TOPIC,
  SP_TOPIC,
  KIR_TOPIC,
  DRAW_TOPIC,
  CAP_TOPIC,
  COIL_TOPIC,
  AC_TOPIC,
  TRAFO_TOPIC,
  DIODE_TOPIC,
  REG_TOPIC,
  BJT_TOPIC,
  RELAY_TOPIC,
  OSC_TOPIC,
  RECT_TOPIC,
  SOLDER_TOPIC,
  PCB_TOPIC,
  ETCH_TOPIC,
  ASM_TOPIC,
  MOTOR_TOPIC,
  OPAMP_TOPIC,
  SENSOR_TOPIC,
  UNO_TOPIC,
  UPLOAD_TOPIC,
  ALGO_TOPIC,
  PROG_TOPIC,
  LOOP_TOPIC,
  IF_TOPIC,
  ARR_TOPIC,
  OUT_TOPIC,
  IN_TOPIC,
  TIME_TOPIC,
  SER_TOPIC,
  AIN_TOPIC,
  PWM_TOPIC,
  IRQ_TOPIC,
  EEP_TOPIC,
  KUT_TOPIC,
  PAD_TOPIC,
  LCD_TOPIC,
  NOK_TOPIC,
  ISI_TOPIC,
  PIR_TOPIC,
  MES_TOPIC,
  DC_TOPIC,
  STEP_TOPIC,
  SERVO_TOPIC,
  HAB_TOPIC,
  BT_TOPIC,
  IR_TOPIC,
  RF_TOPIC,
  WIFI_TOPIC,
  ROB_TOPIC,
  KABL_TOPIC,
  IVME_TOPIC,
  CIZGI_TOPIC,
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
      { title: 'İş güvenliği', ids: ['atolye-kurallari', 'elektrik-carpmasi', 'elektrik-kazasi', 'yangin-acil', 'koruyucu-donanim'] },
      { title: 'Fiziksel ölçme', ids: ['metre', 'kumpas', 'mikrometre', 'luksmetre', 'takometre', 'desibelmetre', 'termometre'] },
      { title: 'Mekanik işler', ids: ['olcme-kesme', 'delme', 'vidalama', 'egeleme', 'zimpara-taslama', 'bukme'] },
      { title: 'Temel kavramlar', ids: ['temel', 'elektrik-devresi', 'direnc-turleri', 'renk-kodu', 'ohm', 'seri-paralel', 'kirchhoff'] },
      { title: 'Ölçme ve devre kurma', ids: ['devre-cizimi', 'breadboard', 'olcu-aletleri', 'voltmetre', 'ampermetre', 'frekansmetre', 'wattmetre', 'elektrik-sayaci', 'multimetre', 'lcr', 'devre-olcme'] },
      { title: 'Elektrik tesisatı', ids: ['kablolar', 'ek-baglanti', 'zil-tesisati', 'kapi-otomatigi', 'koruma', 'tesisat-semasi', 'anahtarli-lamba', 'priz-tesisati', 'sayactan-prize'] },
      { title: 'Kondansatör, bobin ve alternatif akım', ids: ['kondansator', 'bobin', 'ac', 'osiloskop', 'trafo', 'dogrultma'] },
      { title: 'Yarı iletkenler', ids: ['diyot', 'regulator', 'transistor'] },
      { title: 'Entegre devreler ve dijital', ids: ['opamp', '555', 'lojik'] },
      { title: 'Lehimleme ve baskı devre', ids: ['lehimleme', 'patern', 'plaket', 'montaj'] },
    ],
  },
  {
    // Konu listesi ders kitabından gelir, sayfası #/ders/mk11
    id: 'mikro', title: '11. Sınıf Mikrodenetleyici ve Kodlama', short: 'Mikrodenetleyici', kitap: 'mk11',
    units: kitapById('mk11').birimler.filter((b) => b.id).map((b) => ({ title: b.title, ids: birimTopics(b) })),
  },
];
COURSES.forEach((c) => { c.ids = c.units.flatMap((u) => u.ids); });

const byId = Object.fromEntries(ALL.map((t) => [t.id, t]));
// Ders sırasına göre dizilmiş konular
export const TOPICS = COURSES.flatMap((c) => c.ids.map((id) => byId[id]));
export const courseOf = (id) => COURSES.find((c) => c.ids.includes(id));
const unitOf = (c, id) => c.units.find((u) => u.ids.includes(id));

function currentCourse(params) {
  const c = COURSES.find((x) => x.id === params?.ders) || COURSES.find((x) => x.id === store.get('course', '') && !x.kitap) || COURSES[0];
  store.set('course', c.id);
  return c;
}

export function renderTopicList(el, params = {}) {
  const kt = COURSES.find((x) => x.id === params.ders)?.kitap;
  if (kt) { location.replace(`#/ders/${kt}`); return; } // bu dersin konuları kitap sayfasında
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
    const kt = COURSES.find((x) => x.id === b.dataset.c).kitap;
    if (kt) { location.hash = `#/ders/${kt}`; return; }
    store.set('course', b.dataset.c);
    renderTopicList(el, { ders: b.dataset.c });
  }));
}

export function renderTopic(el, id, params = {}) {
  const t = byId[id];
  if (id === 'arduino') { location.replace('#/birim/mk11-2'); return; } // kaldırılan eski sayfa
  if (!t) { renderTopicList(el); return; }
  const c = courseOf(id);
  const u = unitOf(c, id);
  const b = birimById(params.birim) || (c.kitap && kitapById(c.kitap).birimler.find((x) => x.id && birimTopics(x).includes(id)));
  const seq = b && birimTopics(b).includes(id) ? birimTopics(b) : null;
  const k = (seq || c.ids).indexOf(id);
  const q = seq ? `?birim=${b.id}` : '';
  const secOf = (x) => seq && b.bolumler.find((s) => s.konular.includes(x)), sec = secOf(id);
  let next = byId[(seq || c.ids)[k + 1]];
  if (next && !sec?.ek && secOf(next.id)?.ek) next = null; // kitap konuları bitince uygulamalara geçilir
  if (!seq) store.set('course', c.id);
  el.innerHTML = `
    ${seq ? `<a class="back" href="#/birim/${b.id}">← ${b.no}. Öğrenme Birimi</a>` : `<a class="back" href="#/konular?ders=${c.id}">← ${c.short}</a>`}
    <article class="card fade-in">
      <div class="eyebrow">${seq ? `${b.no}. Öğrenme Birimi · ${sec.ek ? '' : `${sec.no} `}${sec.title}` : `${c.short} · ${c.units.indexOf(u) + 1}. Ünite · Konu ${k + 1} / ${c.ids.length}`}</div>
      <h1>${t.title}</h1>
      ${t.html}
    </article>
    <div class="btn-row">
      <a class="btn" href="#/test?konu=${t.id}">Bu konudan test çöz</a>
      ${next ? `<a class="btn ghost" href="#/konu/${next.id}${q}">Sonraki: ${next.title} ›</a>`
        : seq ? `<a class="btn ghost" href="#/birim/${b.id}">${b.uygulamalar.length ? (b.testYok ? 'Uygulamalar' : 'Uygulamalar ve birim testi') : 'Birime dön'} ›</a>` : `<a class="btn ghost" href="#/test?ders=${c.id}">Dersin tamamından test ›</a>`}
    </div>`;
  if (t.mount) t.mount(el);
  const read = store.get('readTopics', []);
  if (!read.includes(t.id)) { read.push(t.id); store.set('readTopics', read); }
}
