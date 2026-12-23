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
import { ENTEGRE_TOPIC, SEVIYE_TOPIC, KAPI_TOPIC, NAND_TOPIC, XOR_TOPIC, DEVRE_TOPIC } from './topics-lojik.js';
import { LOJIKBB_TOPIC } from './topics-lojikbb.js';
import { SR_TOPIC, FF_TOPIC } from './topics-flip.js';
import { SAYICI_TOPIC, ONLUK_TOPIC } from './topics-sayici.js';
import { YEDI_TOPIC, KOD_TOPIC } from './topics-yedi.js';
import { SADE_TOPIC, KARNO_TOPIC, KARNO4_TOPIC } from './topics-karno.js';
import { SAYI_TOPIC, ISLEM_TOPIC, CEVIR_TOPIC, ONALTI_TOPIC } from './topics-sayi.js';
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
import { RJ45_TOPIC } from './topics-rj45.js';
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
      <p>Gerilim <b>U</b> ya da <b>V</b> harfiyle gösterilir, ikisi aynıdır. Kaynağın gerilimi çoğunlukla <b>E</b> ile yazılır.</p>
      <h2>Akım (I)</h2>
      <p>Bir iletkenden birim zamanda geçen <b>elektrik yükü miktarıdır</b>. Akımın akması için devrenin <b>kapalı</b> olması gerekir.</p>
      <h2>Direnç (R)</h2>
      <p>Bir maddenin akıma karşı gösterdiği <b>zorluktur</b>. Bakır gibi iletkenlerin direnci çok küçük, plastik gibi yalıtkanlarınki çok büyüktür.</p>
      <h2>Güç (P)</h2>
      <p>Bir elemanın birim zamanda harcadığı enerjidir. Birimi watt (W).</p>
      <div class="formula">P = V × I</div>
      <p>Bu formül P = U × I diye de yazılır. AC’de güç katsayısı (cosφ) da çarpılır.</p>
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
  RJ45_TOPIC,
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
  SAYI_TOPIC,
  ISLEM_TOPIC,
  CEVIR_TOPIC,
  ONALTI_TOPIC,
  ENTEGRE_TOPIC,
  SEVIYE_TOPIC,
  KAPI_TOPIC,
  NAND_TOPIC,
  XOR_TOPIC,
  DEVRE_TOPIC,
  LOJIKBB_TOPIC, SADE_TOPIC, KARNO_TOPIC, KARNO4_TOPIC, YEDI_TOPIC, KOD_TOPIC, SR_TOPIC, FF_TOPIC, SAYICI_TOPIC, ONLUK_TOPIC,
  KABL_TOPIC,
  IVME_TOPIC,
  CIZGI_TOPIC,
  T555_TOPIC,
];

// ---- Dersler ----
// Konu listeleri ders kitabından (kitap.js) gelir, sayfaları #/ders/<kitap>. id'ler eski ödevlerde geçtiği için değişmez
export const COURSES = [['temel-atolye', 'tee9'], ['mikro', 'mk11']].map(([id, kitap]) => {
  const k = kitapById(kitap);
  return { id, kitap, title: `${k.sinif} ${k.title}`, short: k.sinif, ids: k.birimler.filter((b) => b.id).flatMap(birimTopics) };
});

const byId = Object.fromEntries(ALL.map((t) => [t.id, t]));
// Ders sırasına göre dizilmiş konular (bir konu iki derste de olabilir)
export const TOPICS = [...new Set(COURSES.flatMap((c) => c.ids))].map((id) => byId[id]);
export const courseOf = (id) => COURSES.find((c) => c.ids.includes(id));

// Konular sayfası: dersler ve öğrenme birimleri
export function renderTopicList(el, params = {}) {
  const kt = COURSES.find((x) => x.id === params.ders)?.kitap;
  if (kt) { location.replace(`#/ders/${kt}`); return; } // eski bağlantılar
  const read = store.get('readTopics', []);
  el.innerHTML = `
    <h1 class="page-title">Konular</h1>
    <p class="page-sub">Dersini bul, öğrenme birimini seç.</p>
    ${COURSES.map((c) => `
      <h2 class="unit-title"><span>${c.short}</span>${kitapById(c.kitap).title}</h2>
      <div class="list">
        ${kitapById(c.kitap).birimler.filter((b) => b.id).map((b) => {
          const ids = birimTopics(b), done = ids.filter((id) => read.includes(id)).length;
          return `<a class="row-link" href="#/birim/${b.id}"><span class="num">${b.no}</span>
            <div><b>${b.title}</b><small>${ids.length} konu · ${done} okundu</small></div><span class="chev">›</span></a>`;
        }).join('')}
      </div>`).join('')}
    <h2 class="unit-title">Yardımcı</h2>
    <div class="list"><a class="row-link" href="#/proje"><span class="num copper">P</span><div><b>Proje Ödevleri</b><small>12 proje: istenenler, malzeme, iş planı</small></div><span class="chev">›</span></a><a class="row-link" href="#/ariza"><span class="num copper">?</span><div><b>Arıza Bulma</b><small>Belirtiyi seç, sırayla kontrol et</small></div><span class="chev">›</span></a><a class="row-link" href="#/sozluk"><span class="num copper">A–Z</span><div><b>Terimler Sözlüğü</b><small>Kısa tanımlar ve İngilizceleri</small></div><span class="chev">›</span></a></div>`;
}

export function renderTopic(el, id, params = {}) {
  const t = byId[id];
  if (id === 'arduino') { location.replace('#/birim/mk11-2'); return; } // kaldırılan eski sayfa
  if (!t) { renderTopicList(el); return; }
  // Birim verilmemişse konunun geçtiği ilk birim
  const has = (x) => x?.id && birimTopics(x).includes(id), p = birimById(params.birim);
  const b = has(p) ? p : kitapById(courseOf(id).kitap).birimler.find(has);
  const seq = birimTopics(b), secOf = (x) => b.bolumler.find((s) => s.konular.includes(x)), sec = secOf(id);
  let next = byId[seq[seq.indexOf(id) + 1]];
  if (next && !sec.ek && secOf(next.id).ek) next = null; // kitap konuları bitince uygulamalara geçilir
  el.innerHTML = `
    <a class="back" href="#/birim/${b.id}">← ${b.no}. Öğrenme Birimi</a>
    <article class="card fade-in">
      <div class="eyebrow">${b.no}. Öğrenme Birimi · ${sec.ek ? '' : `${sec.no} `}${sec.title}</div>
      <h1>${t.title}</h1>
      ${t.html}
    </article>
    <div class="btn-row">
      <a class="btn" href="#/test?konu=${t.id}">Bu konudan test çöz</a>
      ${next ? `<a class="btn ghost" href="#/konu/${next.id}?birim=${b.id}">Sonraki: ${next.title} ›</a>`
        : `<a class="btn ghost" href="#/birim/${b.id}">${b.uygulamalar.length ? (b.testYok ? 'Uygulamalar' : 'Uygulamalar ve birim testi') : 'Birime dön'} ›</a>`}
    </div>`;
  if (t.mount) t.mount(el);
  // Ana sayfadaki "Kaldığın yer" için konu ve açık sekme
  const kal = () => store.set('sonKonu', { id: t.id, birim: b.id, bolum: $('.bb-tabs [data-t].on', el)?.dataset.t || '' });
  kal(); $('article', el).addEventListener('click', kal); $('.bb-next', el)?.addEventListener('click', kal);
  if (params.bolum) [...el.querySelectorAll('.bb-tabs [data-t]')].find((x) => x.dataset.t === params.bolum)?.click(); // aramadan gelen bölüm
  const read = store.get('readTopics', []);
  if (!read.includes(t.id)) { read.push(t.id); store.set('readTopics', read); }
}
