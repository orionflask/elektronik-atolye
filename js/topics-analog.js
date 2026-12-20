// 11. sınıf 2.9 Analog giriş çıkış: analogRead, gerilim bölücü sensörler, PWM, map
import { $, num } from './util.js';
import { mountTabs, mountMcq } from './topics-b6.js';
import { rows } from './topics-diode.js';
import { pic, t, line, INK } from './topics-solder.js';
import { deckOf, tabs, choose, pick } from './topics-vam.js';
import { example } from './topics-guc.js';
import { codeN } from './topics-yukle.js';
import { mountRun, ledFig, fig, PCB, BLK, tw, LC } from './topics-sim.js';

const RND = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const r2 = (x) => num(Math.round(x * 100) / 100), HOT = '#d0473a', OR = '#e07b1f';
const volt = (n) => (n * 5) / 1023, oku = (v) => Math.round((v * 1023) / 5);
const V2 = (v) => v.toFixed(2).replace('.', ',');

/* ===================== Çizimler ===================== */
// Üst şerit: [x, ad, altındaki değer]
const strip = (L) => `<rect x="6" y="6" width="308" height="62" rx="8" fill="${PCB}" stroke="#075a60" stroke-width="2"/>${L.map(([x, s, v]) => `<rect x="${x - 23}" y="13" width="46" height="26" rx="4" fill="${BLK}"/>${tw(x, 32, s, 15, '#fff')}${v == null ? '' : tw(x, 58, v, 14, '#fff')}`).join('')}`;
// Sağ kolda dirençli LED. f: 0…1 parlaklık
const ledArm = (f) => `${f > 0 ? `<circle cx="262" cy="152" r="25" fill="${LC.k}" opacity="${(f * 0.35).toFixed(2)}"/>` : ''}${line('M262 68V84L254 88L270 95L254 102L270 109L254 116L262 120V206', INK, 2.5)}<path d="M249 140H275L262 164Z" fill="#fff"/><path d="M249 140H275L262 164Z" fill="${f > 0 ? LC.k : '#fff'}" fill-opacity="${f > 0 ? (0.15 + f * 0.85).toFixed(2) : 1}" stroke="${INK}" stroke-width="2.5"/>${line('M249 164H275', INK, 3)}${line('M248 206H276M254 212H270M259 218H265', INK, 3)}${t(278, 107, '220 Ω', 'start', 12)}`;
const ledBox = (led) => (led ? [262, led.p, led.v] : null);
// Potansiyometre önden. n: 0…1023, led: { p, v, f }
export const potFig = (n, led, o = {}) => {
  const a = (-135 + (n / 1023) * 270) * (Math.PI / 180), cx = 100, cy = 190;
  return pic(320, 250, `${strip([[44, 'GND'], [100, 'A3', o.gizli ? null : `${V2(volt(n))} V`], [156, '5V'], ...(led ? [ledBox(led)] : [])])}
    ${line('M44 39V100Q44 116 60 118L78 124V146', BLK, 5)}${line('M100 68V146', OR, 5)}${line('M156 39V100Q156 116 140 118L122 124V146', HOT, 5)}
    ${[78, 100, 122].map((x) => `<rect x="${x - 4}" y="132" width="8" height="22" fill="#c9ced1" stroke="${INK}" stroke-width="1.5"/>`).join('')}
    <circle cx="${cx}" cy="${cy}" r="43" fill="#3f78b5" stroke="${INK}" stroke-width="2.5"/><circle cx="${cx}" cy="${cy}" r="27" fill="#e9ecee" stroke="${INK}" stroke-width="2.5"/>${line(`M${cx} ${cy}L${(cx + Math.sin(a) * 25).toFixed(1)} ${(cy - Math.cos(a) * 25).toFixed(1)}`, HOT, 5)}
    ${led ? ledArm(led.f) : `${t(172, 186, '10 kΩ', 'start', 16)}${t(172, 207, 'potansiyometre', 'start', 15)}`}`, `Potansiyometre A3 pinine bağlı${o.gizli ? '' : `, gerilim ${V2(volt(n))} volt`}`);
};
const zig = (x, y) => `M${x} ${y}L${x - 8} ${y + 4}L${x + 8} ${y + 11}L${x - 8} ${y + 18}L${x + 8} ${y + 25}L${x - 8} ${y + 32}L${x} ${y + 36}`;
// Gerilim bölücü: üstte sensör, altta 10 kΩ. k: ldr | ntc
export const divFig = (k, n, led, o = {}) => pic(320, 262, `${strip([[60, '5V'], [146, 'A0', o.gizli ? null : `${V2(volt(n))} V`], ...(led ? [ledBox(led)] : [])])}
    ${line('M60 39V84', INK, 2.5)}${k === 'ldr' ? `<circle cx="60" cy="104" r="24" fill="#fff" stroke="${INK}" stroke-width="2.5"/>` : ''}${line(`M60 80V86${zig(60, 86).slice(1).replace(/^60 86/, '')}V142`, INK, 2.5)}${k === 'ldr' ? line('M12 78L34 92M27 92L34 92L32 85M18 98L36 106M29 108L36 106L32 100', OR, 3) : line('M42 122L78 88M78 88V98', INK, 2.5)}
    ${line(`M60 142V156${zig(60, 156).slice(1).replace(/^60 156/, '')}V222`, INK, 2.5)}${line('M60 146H146V68', OR, 3.5)}<circle cx="60" cy="146" r="5" fill="${OR}"/>${line('M46 222H74M52 228H68M57 234H63', INK, 3)}
    ${t(90, 112, k === 'ldr' ? 'LDR' : 'NTC', 'start', 16)}${t(74, 180, '10 kΩ', 'start', 15)}${t(84, 234, 'GND', 'start', 14)}${led ? ledArm(led.f) : ''}`, `${k === 'ldr' ? 'LDR' : 'NTC'} ile 10 kiloohm seri bağlı, orta nokta A0 pininde`);
// Mikrofon modülü
export const micFig = (hit, led) => pic(320, 250, `${strip([[44, 'A0'], [100, 'GND'], [156, '5V'], ...(led ? [ledBox(led)] : [])])}${line('M44 68V126', OR, 5)}${line('M100 39V126', BLK, 5)}${line('M156 39V126', HOT, 5)}
    <rect x="18" y="126" width="176" height="84" rx="8" fill="#b3372c" stroke="#6f1c14" stroke-width="2"/>${[['A0', 44], ['G', 100], ['+', 156]].map(([s, x]) => `<rect x="${x - 8}" y="122" width="16" height="12" fill="#d9b24a"/>${tw(x, 152, s, 15, '#fff')}`).join('')}<circle cx="106" cy="181" r="21" fill="#c9ced1" stroke="${INK}" stroke-width="2.5"/><circle cx="106" cy="181" r="13" fill="#2a3034"/>${hit ? [0, 1, 2].map((i) => line(`M${72 - i * 13} ${168 - i * 5}Q${64 - i * 15} 181 ${72 - i * 13} ${194 + i * 5}`, '#ffd54a', 4)).join('') : ''}${tw(160, 190, 'ses', 15, '#fff')}${led ? ledArm(led.f) : ''}${t(106, 236, 'Mikrofon modülü', 'middle', 15)}`, `Mikrofon modülü A0 pinine bağlı${hit ? ', alkış algılandı' : ''}`);
// İki dalgalık PWM sinyali
export const pwmFig = (n) => {
  const w = 130, d = (n / 255) * w, y = 112 - (n / 255) * 72, p = n === 0 ? 'M42 112H302' : n === 255 ? 'M42 40H302' : `M42 112V40H${42 + d}V112H${42 + w}V40H${42 + w + d}V112H302`;
  return pic(320, 158, `${line('M42 24V118H306', INK, 2.5)}${n > 0 && n < 255 ? `<rect x="42" y="40" width="${d}" height="72" fill="${OR}" opacity=".22"/><rect x="${42 + w}" y="40" width="${d}" height="72" fill="${OR}" opacity=".22"/>` : ''}${line(p, OR, 4)}<path d="M42 ${y}H304" stroke="#1f62a8" stroke-width="3" stroke-dasharray="7 5" fill="none"/>${t(36, 45, '5 V', 'end', 13)}${t(36, 117, '0 V', 'end', 13)}${t(174, 146, `Kesikli çizgi: ortalama ${V2((n * 5) / 255)} V`, 'middle', 15)}`, `PWM ${n}, doluluk yüzde ${Math.round((n / 255) * 100)}`);
};
// map: iki cetvel
const mapFig = (n) => { const x = (f) => 20 + f * 280, f = n / 1023, m = Math.trunc((n * 255) / 1023), lx = (v) => Math.min(Math.max(v, 45), 275); return pic(320, 182, `${t(20, 20, 'analogRead', 'start', 15)}<rect x="20" y="46" width="280" height="20" rx="4" fill="#1f62a8"/>${t(20, 40, 0, 'start', 14)}${t(300, 40, 1023, 'end', 14)}${t(20, 172, 'analogWrite', 'start', 15)}<rect x="20" y="112" width="280" height="20" rx="4" fill="${OR}"/>${t(20, 150, 0, 'start', 14)}${t(300, 150, 255, 'end', 14)}${line(`M${x(f)} 46V132`, INK, 4)}<rect x="${lx(x(f)) - 39}" y="75" width="78" height="28" rx="6" fill="${INK}"/>${tw(lx(x(f)), 95, `${n} → ${m}`, 13, '#fff')}`, `${n} sayısı ${m} olur`); };

/* ===================== Programlar ===================== */
export const S_POT = `
void setup() {
  Serial.begin(9600);
}

void loop() {
  int pot = analogRead(A3);
  Serial.println(pot);
  delay(300);
}`;
export const S_VOLT = `
void setup() {
  Serial.begin(9600);
}

void loop() {
  int pot = analogRead(A3);
  float gerilim = pot * 5.0 / 1023;
  Serial.print(gerilim);
  Serial.println(" V");
  delay(300);
}`;
export const S_SURE = `
void setup() {
  pinMode(13, OUTPUT);
}

void loop() {
  int sure = analogRead(A3);
  digitalWrite(13, HIGH);
  delay(sure);
  digitalWrite(13, LOW);
  delay(sure);
}`;
const sens = (ad, op, e) => `
const int esik = ${e};

void setup() {
  pinMode(13, OUTPUT);
  Serial.begin(9600);
}

void loop() {
  int ${ad} = analogRead(A0);
  Serial.println(${ad});
  if (${ad} ${op} esik) {
    digitalWrite(13, HIGH);
  }
  else {
    digitalWrite(13, LOW);
  }
  delay(300);
}`;
export const S_LDR = sens('isik', '<', 500), S_NTC = sens('isi', '>', 600);
export const S_MIC = `
const int esik = 600;
int durum = 0;

void setup() {
  pinMode(13, OUTPUT);
  Serial.begin(9600);
}

void loop() {
  int ses = analogRead(A0);
  if (ses > esik) {
    durum = !durum;
    digitalWrite(13, durum);
    Serial.println(ses);
    delay(200);
  }
}`;
export const S_FADE = `
void setup() { }

void loop() {
  for (int i = 0; i <= 255; i += 5) {
    analogWrite(9, i);
    delay(30);
  }
  for (int i = 255; i >= 0; i -= 5) {
    analogWrite(9, i);
    delay(30);
  }
}`;
const S_KAD = `
void setup() { }

void loop() {
  analogWrite(9, 20);
  delay(1000);
  analogWrite(9, 100);
  delay(1000);
  analogWrite(9, 255);
  delay(1000);
}`;
export const S_MAP = `
void setup() {
  Serial.begin(9600);
}

void loop() {
  int pot = analogRead(A3);
  int pwm = map(pot, 0, 1023, 0, 255);
  analogWrite(3, pwm);
  Serial.println(pwm);
  delay(100);
}`;
const S_YOK = `
void setup() { }

void loop() {
  int pot = analogRead(A3);
  analogWrite(3, pot);
  delay(100);
}`;

/* ===================== Analog giriş ===================== */
// Sensör dirençleri (kΩ). LDR: ışık %0…100, NTC: β = 3950
const rL = (p) => 100 * 0.01 ** (p / 100), rN = (c) => 10 * Math.exp(3950 * (1 / (c + 273.15) - 1 / 298.15)), bol = (R) => (1023 * 10) / (10 + R);
const L13 = (c) => ({ p: 13, v: c.pins[13] == null ? '–' : c.pins[13] ? '5 V' : '0 V', f: c.pins[13] ? 1 : 0 });
const SN = {
  ldr: { d: ['Işık', 0, 100, 70, (x) => `%${x}`, (x) => bol(rL(x))], src: S_LDR, say: '<b>LDR</b>’nin direnci ışık artınca <b>azalır</b>, A0’daki gerilim yükselir. Karanlıkta sayı küçülür, LED yanar.' },
  ntc: { d: ['Sıcaklık', 0, 80, 25, (x) => `${x} °C`, (x) => bol(rN(x))], src: S_NTC, say: '<b>NTC</b>’nin direnci ısınınca <b>azalır</b>, A0’daki gerilim yükselir. Sayı eşiği geçince uyarı LED’i yanar.' },
  mic: { src: S_MIC, say: 'Mikrofon modülünün sayısı <b>alkış anında sıçrar</b>. Sıçrama eşiği geçerse LED durum değiştirir. <b>delay(200)</b> bir alkışın iki kez sayılmasını önler.' },
};
const mkA = () => { const k = pick(['v', 'n', 'b']); return k === 'v' ? { k, n: pick([100, 205, 256, 307, 400, 512, 614, 767, 820, 1000]) } : k === 'n' ? { k, v: pick([0.5, 1, 1.5, 2, 2.5, 3, 3.5, 4, 4.5]) } : { k, R: pick([1, 2.2, 4.7, 10, 15, 22, 40]) }; };
const wr = (c, a) => [...new Set(a.map(String))].filter((x) => x !== String(c)).slice(0, 3);
const aNext = deckOf(() => [
  ...[0, 1].map(() => () => { const n = pick([205, 409, 614, 818, 1023]), v = volt(n); return [`analogRead(A3) = <b>${n}</b>. Pindeki gerilim kaç volt?`, `${r2(v)} V`, wr(`${r2(v)} V`, [1, 2, 3, 4, 5].map((x) => `${x} V`).sort(() => Math.random() - 0.5)), `${n} × 5 / 1023 = ${r2(v)} V.`, potFig(n, null, { gizli: 1 })]; }),
  () => { const v = pick([1, 2, 3, 4]); return [`Pinde <b>${v} V</b> var. analogRead yaklaşık kaç verir?`, `${oku(v)}`, wr(oku(v), [1, 2, 3, 4, 5].map(oku).sort(() => Math.random() - 0.5)), `${v} × 1023 / 5 ≈ ${oku(v)}.`]; },
  () => { const e = pick([400, 500, 700]), n = e + pick([-120, -60, 60, 120]); return [`isik = <b>${n}</b>. LED ne yapar?${codeN(`if (isik < ${e}) digitalWrite(13, HIGH);\nelse digitalWrite(13, LOW);`)}`, n < e ? 'Yanar' : 'Söner', [n < e ? 'Söner' : 'Yanar'], `${n} < ${e} ${n < e ? 'doğru' : 'yanlış'}.`]; },
  () => ['Bu devrede LDR’nin üzerini elinle kapattın. Okunan sayı ne olur?', 'Azalır', ['Artar', 'Değişmez', 'Hep 1023 olur'], 'Karanlıkta LDR’nin direnci büyür, A0’daki gerilim düşer.', divFig('ldr', 0, null, { gizli: 1 })],
  () => ['Bu devrede NTC’yi ısıttın. Okunan sayı ne olur?', 'Artar', ['Azalır', 'Değişmez', 'Hep 0 olur'], 'NTC’nin direnci azalır, A0’daki gerilim yükselir.', divFig('ntc', 0, null, { gizli: 1 })],
  () => ['Uno’da analog girişler hangileridir?', 'A0 – A5', ['0 – 13', '3, 5, 6, 9, 10, 11', 'GND ve 5V'], 'Altı tane analog giriş vardır.'],
  () => ['analogRead hangi aralıkta sayı verir?', '0 – 1023', ['0 – 255', '0 – 5', '0 – 100'], '10 bitle 1024 farklı değer yazılır.'],
  () => ['analogRead sonucu neden <b>byte</b> değişkene konmaz?', 'byte en çok 255 alır', ['byte yavaştır', 'byte harf içindir', 'byte eksi alır'], 'Sonuç 1023’e kadar çıkar, int kullanılır.'],
  () => ['Analog pine 12 V verilirse ne olur?', 'Pin bozulur', ['1023’ten büyük okunur', '12 okunur', 'Hiçbir şey olmaz'], 'En çok 5 V verilir. Büyük gerilim dirençlerle bölünerek ölçülür.'],
]);
export const AIN_TOPIC = {
  id: 'analog-giris', title: 'Analog Giriş', short: 'analogRead, potansiyometre, LDR, NTC, mikrofon',
  html: tabs([['oku', 'Oku'], ['cal', 'Çalıştır'], ['sen', 'Sensör'], ['orn', 'Örnek'], ['soru', 'Alıştırma']], 'an'),
  mount: (el) => {
    $('#anoku', el).innerHTML = `<p>Dijital pin yalnız <b>var – yok</b> der. Analog pin gerilimin <b>kaç volt</b> olduğunu söyler: 0 – 5 V arası, <b>0 – 1023</b> arası bir sayı olur.</p><div data-x></div><label class="sm-dial"><span>Potu çevir</span><b></b><input type="range" min="0" max="1023" value="512"></label><div data-y></div>`;
    const box = $('#anoku', el), inp = $('input', box), go = () => { const n = +inp.value, v = volt(n); $('[data-x]', box).innerHTML = fig(potFig(n)); $('.sm-dial b', box).textContent = `${V2(v)} V`; $('[data-y]', box).innerHTML = `${codeN('int x = analogRead(A3);')}${rows([['x', n, 1], ['Gerilim', `${n} × 5 / 1023 = ${V2(v)} V`]])}`; };
    inp.addEventListener('input', go); go();
    box.insertAdjacentHTML('afterend', '<div class="warn"><b>En çok 5 V</b>Analog pine <b class="in">5 V’tan büyük</b> gerilim verme, pin bozulur.</div><div class="note"><b>pinMode gerekmez</b><span>Uno’da A0 – A5 arası 6 analog giriş vardır. Okumak için pinMode yazılmaz.</span></div><details class="st"><summary><span style="flex:1">Ek bilgi: Neden 1023?</span><span class="chev">›</span></summary><p>Çevirici <b>10 bittir</b>: 2¹⁰ = 1024 farklı değer, 0’dan 1023’e kadar. Bir adım yaklaşık <b>4,9 mV</b>’tur. Bazı kaynaklar 1023 yerine 1024’e böler, fark 5 mV’u geçmez.</p></details>');
    $('#ancal', el).insertAdjacentHTML('beforebegin', '<p><b>Çalıştır</b>’a bas, potu çevir.</p>');
    const C = { pot: S_POT, vol: S_VOLT, sur: S_SURE };
    mountRun($('#ancal', el), { groups: [['k', [['pot', 'Sayı'], ['vol', 'Voltmetre'], ['sur', 'LED hızı']]]], src: ([k]) => C[k], mon: ([k]) => k !== 'sur', dials: () => [[17, 'Pot', 0, 1023, 512, (x) => `${V2(volt(x))} V`]], view: (c, [k]) => potFig(c.in(17), k === 'sur' ? L13(c) : null) });
    $('#ancal', el).insertAdjacentHTML('afterend', '<div class="note"><b>5.0 neden noktalı?</b><span>Noktalı yazınca işlem ondalıklı yapılır. Yalnız <b>5</b> yazarsan virgülden sonrası gider, 2,50 V yerine 2 V görürsün.</span></div>');
    $('#ansen', el).insertAdjacentHTML('beforebegin', '<p>Sensör tek başına gerilim vermez. <b>10 kΩ ile seri</b> bağlanır, orta noktadaki gerilim okunur.</p>');
    mountRun($('#ansen', el), {
      groups: [['k', [['ldr', 'LDR'], ['ntc', 'NTC'], ['mic', 'Mikrofon']]]], src: ([k]) => SN[k].src, mon: () => 1,
      dials: ([k]) => (SN[k].d ? [[14, ...SN[k].d]] : []), tap: ([k]) => (k === 'mic' ? [14, 'Alkışla', 840, 520] : null),
      view: (c, [k]) => { if (k === 'mic') return micFig(c.vur || (c.wait && c.ln), L13(c)); return divFig(k, c.in(14), L13(c)); },
      info: (c, [k]) => { if (k === 'mic') return []; const x = c.dial(SN[k].d[0]), R = k === 'ldr' ? rL(x) : rN(x); return [[k === 'ldr' ? 'LDR direnci' : 'NTC direnci', `${num(+R.toPrecision(2))} kΩ`], ['Okunan', c.in(14), 1]]; },
    });
    $('#ansen', el).insertAdjacentHTML('afterend', '<div id="ansay"></div><div class="tip"><b>Eşiği nasıl seçerim?</b><span>Önce seri ekrandan iki durumu da oku: aydınlık ve karanlık gibi. Eşik <b>ikisinin ortası</b> olsun.</span></div>');
    const ac = () => { const k = $('#ansen [data-k].on', el)?.dataset.k || 'ldr', b = $('#ansay', el); if (b.dataset.a !== k) { b.dataset.a = k; b.innerHTML = `<p>${SN[k].say}</p>`; } };
    ac(); $('#ansen', el).addEventListener('click', ac);
    example($('#anorn', el), { k: 'v', n: 614 }, mkA, (r, o) => {
      if (r.k === 'v') return `<p>analogRead(A3) = <b>${r.n}</b>. Pinde kaç volt var?</p>${fig(potFig(r.n, null, { gizli: !o }))}${o ? rows([['Gerilim', `${r.n} × 5 / 1023`], ['', `${V2(volt(r.n))} V`, 1]]) : ''}`;
      if (r.k === 'n') return `<p>Pinde <b>${num(r.v)} V</b> var. analogRead kaç verir?</p>${fig(potFig(oku(r.v)))}${o ? rows([['Sayı', `${num(r.v)} × 1023 / 5`], ['', `≈ ${oku(r.v)}`, 1]]) : ''}`;
      const v = 50 / (10 + r.R); return `<p>LDR’nin direnci <b>${num(r.R)} kΩ</b>. analogRead(A0) kaç verir?</p>${fig(divFig('ldr', oku(v), null, { gizli: !o }))}${o ? rows([['A0 gerilimi', `5 × 10 / (10 + ${num(r.R)}) = ${V2(v)} V`], ['Sayı', `10 / (10 + ${num(r.R)}) × 1023 ≈ ${oku(v)}`, 1]]) : ''}`;
    });
    mountMcq($('#ansoru', el), aNext); mountTabs(el);
  },
};

/* ===================== PWM ===================== */
const PV = [0, 51, 127, 191, 255], yz = (n) => Math.round((n / 255) * 100);
const mkP = () => { const k = pick(['p', 'y', 'm']); return k === 'p' ? { k, n: pick([51, 64, 102, 127, 153, 178, 191, 204, 230]) } : k === 'y' ? { k, y: pick([10, 20, 25, 40, 50, 60, 75, 80, 90]) } : { k, n: pick([100, 200, 256, 400, 512, 600, 700, 800, 900]) }; };
const pNext = deckOf(() => [
  ...[0, 1].map(() => () => { const n = pick([51, 102, 153, 204]), v = (n * 5) / 255; return [`<code>analogWrite(9, ${n});</code> Ortalama gerilim kaç volt?`, `${v} V`, wr(`${v} V`, [1, 2, 3, 4, 5].map((x) => `${x} V`).sort(() => Math.random() - 0.5)), `${n} / 255 × 5 = ${v} V.`]; }),
  () => { const n = pick([51, 127, 191]); return ['Bu sinyalde doluluk yaklaşık yüzde kaç?', `%${yz(n)}`, [20, 50, 75, 90].filter((x) => x !== yz(n)).map((x) => `%${x}`).slice(0, 3), 'Doluluk, sinyalin 5 V’ta kaldığı sürenin oranıdır.', pwmFig(n).replace(/ortalama [\d,]+ V/, 'ortalama gerilim')]; },
  () => { const n = pick([200, 400, 600, 800, 1000]), m = Math.trunc((n * 255) / 1023); return [`<code>map(${n}, 0, 1023, 0, 255)</code> kaç verir?`, String(m), wr(m, [n, 1023 - n, Math.round(n / 2), m + 30]), `${n} × 255 / 1023 = ${m}. Yaklaşık dörtte biri.`]; },
  () => { const a = pick([30, 60, 90]), b = a + 120; return ['Hangisi LED’i daha <b>parlak</b> yakar?', `<code>analogWrite(9, ${b});</code>`, [`<code>analogWrite(9, ${a});</code>`], 'Sayı büyüdükçe doluluk ve parlaklık artar.']; },
  () => ['Uno’da hangi pin PWM verebilir?', '9', ['2', '8', '13'], 'Yanında ~ işareti olanlar: 3, 5, 6, 9, 10, 11.'],
  () => ['analogWrite hangi aralıkta sayı alır?', '0 – 255', ['0 – 1023', '0 – 5', '0 – 100'], '8 bitle 256 değer yazılır.'],
  () => ['PWM sinyalinde pindeki gerilim aslında nasıldır?', 'Ya 0 V ya 5 V', ['Hep 2,5 V', 'Yavaşça artar', 'Eksiye iner'], 'Çok hızlı açılıp kapanır. Göz ve ölçü aleti ortalamasını görür.'],
  () => ['LED <b>3</b> numaralı pinde. Pottan gelen sayı map olmadan analogWrite’a verilirse ne olur?', 'Pot bir tam dönünce LED 4 kez baştan parlar', ['LED hiç yanmaz', 'LED hep tam yanar', 'Program derlenmez'], '255’ten sonra sayı başa döner. 1024 değerde 4 kez olur.'],
  () => ['LED’i yarı parlaklığa en yakın yakan hangisidir?', '<code>analogWrite(9, 127);</code>', ['<code>digitalWrite(9, HIGH);</code>', '<code>analogWrite(9, 50);</code>', '<code>analogWrite(9, 1023);</code>'], '255’in yarısı 127’dir, doluluk %50 olur.'],
]);
export const PWM_TOPIC = {
  id: 'pwm-cikis', title: 'PWM ile Analog Çıkış', short: 'analogWrite, doluluk oranı, map',
  html: tabs([['sin', 'Sinyal'], ['cal', 'Çalıştır'], ['map', 'map'], ['orn', 'Örnek'], ['soru', 'Alıştırma']], 'pw'),
  mount: (el) => {
    choose($('#pwsin', el), [['n', PV.map((n) => [String(n), String(n)])]], ([n], c) => `<p>Uno yarım gerilim veremez. Pini <b>çok hızlı açıp kapatır</b>. Açık kalma süresi uzadıkça LED parlaklaşır.</p>${c(0)}${codeN(`analogWrite(9, ${n});`)}${fig(pwmFig(+n))}${rows([['Doluluk', `${n} / 255 ≈ %${yz(+n)}`], ['Ortalama', `${V2((n * 5) / 255)} V`, 1]])}${fig(ledFig([[9, 'k']], { pins: {}, pwm: { 9: +n } }))}`);
    $('#pwsin', el).insertAdjacentHTML('afterend', '<div class="note"><b>Yalnız ~ işaretli pinler</b><span>Uno’da <b>3, 5, 6, 9, 10, 11</b>. Öbür pinlerde analogWrite ara değer vermez, yalnız açar ya da kapatır.</span></div><details class="st"><summary><span style="flex:1">Ek bilgi: Ne kadar hızlı?</span><span class="chev">›</span></summary><p>Pin saniyede yaklaşık <b>490 kez</b> açılıp kapanır, 5 ve 6 numaralı pinlerde <b>980 kez</b>. Göz bunu seçemez. Motorun hızı da böyle ayarlanır.</p></details>');
    mountRun($('#pwcal', el), { groups: [['k', [['fad', 'Yavaşça yan, sön'], ['kad', 'Üç kademe']]]], src: ([k]) => (k === 'fad' ? S_FADE : S_KAD), view: (c) => ledFig([[9, 'k']], c), info: (c) => [['Doluluk', `%${yz(c.pwm?.[9] || 0)}`]] });
    choose($('#pwmap', el), [['n', [0, 256, 512, 768, 1023].map((n) => [String(n), String(n)])]], ([n], c) => `<p>analogRead 0 – 1023 verir, analogWrite 0 – 255 ister. <b>map</b> bir aralığı öbürüne çevirir.</p>${c(0)}${fig(mapFig(+n))}${codeN(`map(${n}, 0, 1023, 0, 255)`)}${rows([['Sonuç', Math.trunc((n * 255) / 1023), 1]])}`);
    $('#pwmap', el).insertAdjacentHTML('afterend', '<h3>Potla parlaklık</h3><div id="pwpot"></div><p><b>map’siz</b> programda potu yavaşça çevir: sayı 255’i geçince LED söner, yeniden parlamaya başlar.</p><p class="small muted">9 ve 10 numaralı pinler farklıdır: 255’ten büyük sayıda LED tam parlak kalır.</p>');
    mountRun($('#pwpot', el), { groups: [['k', [['var', 'map ile'], ['yok', 'map’siz']]]], src: ([m]) => (m === 'var' ? S_MAP : S_YOK), mon: ([m]) => m === 'var', dials: () => [[17, 'Pot', 0, 1023, 300, (x) => x]], view: (c) => { const n = c.pwm?.[3]; return potFig(c.in(17), { p: 3, v: n == null ? '–' : `PWM ${n}`, f: (n || 0) / 255 }); } });
    example($('#pworn', el), { k: 'p', n: 127 }, mkP, (r, o) => {
      if (r.k === 'p') return `<p><code>analogWrite(9, ${r.n});</code> Doluluk ve ortalama gerilim kaç?</p>${o ? `${fig(pwmFig(r.n))}${rows([['Doluluk', `${r.n} / 255 × 100 ≈ %${yz(r.n)}`], ['Ortalama', `${r.n} / 255 × 5 = ${V2((r.n * 5) / 255)} V`, 1]])}` : ''}`;
      if (r.k === 'y') { const n = Math.round(2.55 * r.y); return `<p>LED <b>%${r.y}</b> doluluk oranıyla yansın. analogWrite’a kaç yazılır?</p>${o ? `${fig(pwmFig(n))}${rows([['Sayı', `255 × ${r.y} / 100 ≈ ${n}`], ['Komut', `analogWrite(9, ${n});`, 1]])}` : ''}`; }
      return `<p>Pottan <b>${r.n}</b> okundu. <code>map(${r.n}, 0, 1023, 0, 255)</code> kaç verir?</p>${o ? `${fig(mapFig(r.n))}${rows([['Hesap', `${r.n} × 255 / 1023 = ${V2((r.n * 255) / 1023)}`], ['Sonuç', `${Math.trunc((r.n * 255) / 1023)} (tam sayı)`, 1]])}` : ''}`;
    });
    mountMcq($('#pwsoru', el), pNext); mountTabs(el);
  },
};
export { RND };
export { strip, ledArm, zig };
