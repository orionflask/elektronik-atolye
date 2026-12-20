// 11. sınıf 2.7.4–2.7.5 Zaman ve ses: delay, millis, tone
import { $, num } from './util.js';
import { mountTabs, mountMcq } from './topics-b6.js';
import { rows } from './topics-diode.js';
import { pic, t, line, INK } from './topics-solder.js';
import { deckOf, tabs, choose, pick } from './topics-vam.js';
import { example } from './topics-guc.js';
import { codeN } from './topics-yukle.js';
import { mountRun, ledFig, fig, beep, tonNow, PCB, BLK, tw } from './topics-sim.js';

const OR = '#e07b1f', BL = '#1f62a8', GR = '#1c8a4c';
const r2 = (x) => num(Math.round(x * 100) / 100);

/* ===================== Çizimler ===================== */
// Zaman çizgisi: önceki andan beri geçen süre
const timeFig = (o, n, s) => {
  const a = o - s * 0.15, b = Math.max(o + s, n) + s * 0.15, x = (v) => 22 + ((v - a) / (b - a)) * 276, ok = n - o >= s, X = x(n), N = Math.min(Math.max(X, 44), 276);
  return pic(320, 172, `${line('M14 92H306', INK, 3)}<rect x="${x(o)}" y="80" width="${X - x(o)}" height="24" fill="${ok ? GR : OR}" opacity=".85"/>${X - x(o) > 70 ? tw((X + x(o)) / 2, 98, n - o, 16, '#fff') : ''}
    ${line(`M${x(o)} 66V108`, INK, 3)}${t(x(o) - 6, 34, 'onceki', 'start', 15)}${t(x(o) - 6, 55, o, 'start', 16)}
    ${line(`M${x(o + s)} 66V108`, BL, 3)}${t(Math.min(x(o + s) + 6, 310), 34, 'süre dolar', 'end', 15)}${t(Math.min(x(o + s) + 6, 310), 55, o + s, 'end', 16)}
    <path d="M${X} 108L${X - 9} 124H${X + 9}Z" fill="${ok ? GR : OR}"/>${t(N, 142, 'millis()', 'middle', 15)}${t(N, 163, n, 'middle', 16)}`, `Önceki an ${o}, şimdi ${n}, beklenen süre ${s} milisaniye`);
};
// Buzzer devresi. f: çalan frekans ya da 0
export const buzFig = (f) => pic(320, 244, `<rect x="6" y="6" width="308" height="62" rx="8" fill="${PCB}" stroke="#075a60" stroke-width="2"/><rect x="95" y="13" width="50" height="26" rx="4" fill="${BLK}"/>${tw(120, 32, 7, 16, '#fff')}${tw(120, 58, f ? `${f} Hz` : 'ses yok', 14, '#fff')}${tw(300, 32, 'UNO', 14, '#cfeef0', 'end')}
  ${line('M120 68V80L112 84L128 91L112 98L128 105L112 112L120 116V134M120 190V210', INK, 2.5)}${t(138, 102, '220 Ω', 'start', 14)}
  <circle cx="120" cy="162" r="29" fill="#2a3034" stroke="${INK}" stroke-width="2.500"/><circle cx="120" cy="162" r="7" fill="#0d1012"/>${tw(106, 149, '+', 17, '#fff')}
  ${f ? [0, 1, 2].map((i) => line(`M${160 + i * 15} ${146 - i * 8}Q${170 + i * 18} 162 ${160 + i * 15} ${178 + i * 8}`, OR, 4)).join('') : ''}${t(f ? 218 : 160, 167, 'Buzzer', 'start', 16)}
  ${line('M106 210H134M112 216H128M117 222H123', INK, 3)}${t(144, 224, 'GND', 'start', 15)}`, `7 numaralı pine bağlı buzzer, ${f ? `${f} hertz çalıyor` : 'susuyor'}`);
// 10 ms’lik kare dalga
const sqFig = (f) => { const n = f / 100, w = 270 / n; let p = 'M30 110'; for (let i = 0; i < n * 2; i++) { const x = 30 + (i * w) / 2, e = Math.min(300, x + w / 2); p += `V${i % 2 ? 110 : 44}H${e.toFixed(1)}`; if (e >= 300) break; } return pic(320, 152, `${line('M30 24V118H306', INK, 2.5)}${line(p, OR, n > 12 ? 2 : 3.5)}${t(24, 49, '5 V', 'end', 12)}${t(24, 115, '0', 'end', 13)}${t(30, 140, '0 ms', 'middle', 14)}${t(296, 140, '10 ms', 'middle', 14)}`, `${f} hertz kare dalga, 10 milisaniye`); };

/* ===================== Programlar ===================== */
const HEAD = '  pinMode(13, OUTPUT);\n  pinMode(12, OUTPUT);\n  pinMode(2, INPUT_PULLUP);';
const S_T = { del: `
void setup() {
${HEAD}
}

void loop() {
  digitalWrite(12, !digitalRead(2));
  digitalWrite(13, HIGH);
  delay(1500);
  digitalWrite(13, LOW);
  delay(1500);
}`, mil: `
unsigned long onceki = 0;
int durum = 0;

void setup() {
${HEAD}
}

void loop() {
  digitalWrite(12, !digitalRead(2));
  if (millis() - onceki >= 1500) {
    onceki = millis();
    durum = !durum;
    digitalWrite(13, durum);
  }
}` };
const NOTE = [['do', 262], ['re', 294], ['mi', 330], ['fa', 349], ['sol', 392], ['la', 440], ['si', 494], ['ince do', 523]];
const S_S = { not: `
int nota[8] = {262, 294, 330, 349, 392, 440, 494, 523};

void setup() { }

void loop() {
  for (int i = 0; i < 8; i++) {
    tone(7, nota[i], 300);
    delay(400);
  }
  delay(1000);
}`, iki: `
void setup() { }

void loop() {
  tone(7, 960);
  delay(500);
  tone(7, 770);
  delay(500);
}`, sir: `
void setup() { }

void loop() {
  for (int f = 500; f <= 1500; f += 50) {
    tone(7, f);
    delay(50);
  }
}`, bip: `
void setup() { }

void loop() {
  tone(7, 2000);
  delay(100);
  noTone(7);
  delay(900);
}` };

/* ---------- Örnek ve alıştırma ---------- */
const FR = [100, 200, 250, 400, 440, 500, 800, 1000, 2000];
const mkT = () => { const s = pick([200, 500, 1000, 2000, 3000]), o = pick([1000, 2500, 4000, 7200, 12000]); return { k: 't', s, o, n: o + Math.round(s * pick([0.4, 0.7, 0.9, 1, 1.2, 1.5])) }; };
const mk = () => (Math.random() < 0.6 ? mkT() : { k: 'f', f: pick(FR) });
const ifS = (s) => `if (millis() - onceki >= ${s}) {\n  onceki = millis();\n  durum = !durum;\n}`;
const zNext = deckOf(() => [
  ...[0, 1].map(() => () => { const r = mkT(), ok = r.n - r.o >= r.s; return [`millis() = <b>${r.n}</b>, onceki = <b>${r.o}</b>. Koşul doğru mu?${codeN(ifS(r.s))}`, ok ? 'Doğru, içine girer' : 'Yanlış, atlar', [ok ? 'Yanlış, atlar' : 'Doğru, içine girer'], `${r.n} − ${r.o} = ${r.n - r.o}. ${ok ? 'Süre doldu.' : `Daha ${r.s - r.n + r.o} ms var.`}`]; }),
  () => { const f = pick([100, 200, 250, 500, 1000]), w = [100, 200, 250, 500, 1000].filter((x) => x !== f).slice(0, 3); return [`<code>tone(7, ${f});</code> yazıldı. Bir tam dalga kaç ms sürer?`, `${r2(1000 / f)} ms`, w.map((x) => `${r2(1000 / x)} ms`), `T = 1000 / ${f} = ${r2(1000 / f)} ms.`]; },
  () => { const [a, b] = pick([[262, 523], [440, 880], [500, 2000], [300, 900]]); return ['Hangisi daha <b>ince</b> ses verir?', `<code>tone(7, ${b});</code>`, [`<code>tone(7, ${a});</code>`], 'Frekans büyüdükçe ses inceleşir.']; },
  () => { const s = pick([200, 300, 500]); return ['Ses kaç ms duyulur?' + codeN(`tone(7, 440, ${s});\ndelay(1000);`), `${s} ms`, ['1000 ms', '440 ms', `${1000 + s} ms`], 'Üçüncü sayı sesin süresidir.']; },
  () => ['<code>millis()</code> neyi verir?', 'Programın başından beri geçen ms’yi', ['Saatin kaç olduğunu', 'Beklenecek süreyi', 'Pinin gerilimini'], 'Kartı sıfırlarsan 0’dan başlar.'],
  () => ['<code>delay(5000);</code> çalışırken butona basıp bıraktın. Ne olur?', 'Program fark etmez', ['LED hemen yanar', 'delay yarıda kesilir', 'Kart sıfırlanır'], 'delay boyunca program hiçbir satırı çalıştırmaz.'],
  () => ['<code>tone(7, 1000);</code> ile başlayan sesi ne durdurur?', '<code>noTone(7);</code>', ['<code>delay(0);</code>', '<code>tone(0);</code>', '<code>break;</code>'], 'Süre yazılmadıysa ses noTone gelene kadar sürer.'],
  () => ['millis değerini tutan değişkenin türü ne olmalı?', '<code>unsigned long</code>', ['<code>int</code>', '<code>byte</code>', '<code>bool</code>'], 'int 32 767’de taşar. Bu yalnız 33 saniye eder.'],
  () => ['Pasif buzzera yalnız <code>digitalWrite(7, HIGH);</code> yazarsan ne duyarsın?', 'Bir tık sesi', ['Sürekli ince ses', 'Melodi', 'Siren'], 'Pasif buzzerın ötmesi için gerilim sürekli değişmeli. Bunu tone yapar.', buzFig(0)],
]);

export const TIME_TOPIC = {
  id: 'zaman-ses', title: 'Zaman ve Ses', short: 'delay ile millis farkı, tone ile buzzer',
  html: tabs([['dem', 'Bekleme'], ['mil', 'millis'], ['ses', 'Ses'], ['orn', 'Örnek'], ['soru', 'Alıştırma']], 'zs'),
  mount: (el) => {
    $('#zsdem', el).insertAdjacentHTML('beforebegin', '<p><b>LED 1</b> kendi kendine yanıp söner. <b>LED 2</b> butona basınca yanmalı. <b>Çalıştır</b>’a bas, sonra butonu iki programda da dene.</p>');
    mountRun($('#zsdem', el), { tick: 300, groups: [['k', [['del', 'delay ile'], ['mil', 'millis ile']]]], src: ([k]) => S_T[k], keys: () => [[2, 'Butona bas', 'Butonu bırak', 1]], view: (c) => ledFig([[13, 'k'], [12, 'm']], c, { ad: ['LED 1', 'LED 2'] }), info: (c, [k]) => [['millis()', Math.round(c.ms || 0)], ...(k === 'mil' ? [['onceki', c.vars().onceki ?? 'yok']] : [])] });
    $('#zsdem', el).insertAdjacentHTML('afterend', '<div class="note"><b>Fark nerede?</b><span><b>delay</b> sürerken program durur, buton <b>geç</b> görülür. <b>millis</b> ile program hiç durmaz, yalnız saate bakar. LED 2 hemen yanar.</span></div>');
    const ON = 3000, SR = 1000;
    choose($('#zsmil', el), [['n', [['3400', '3400'], ['3900', '3900'], ['4000', '4000'], ['4300', '4300']]]], ([n], c) => { const d = n - ON, ok = d >= SR; return `<p><b>millis()</b> kronometre gibidir: program başladığından beri kaç <b>milisaniye</b> geçtiğini verir.</p><p class="small muted">millis() şu an:</p>${c(0)}${fig(timeFig(ON, +n, SR))}${codeN(`if (millis() - onceki >= ${SR}) {`)}${rows([['Geçen süre', `${n} − ${ON} = ${d} ms`], ['Koşul', ok ? 'Doğru, süre doldu' : 'Yanlış, bekle', ok]])}`; });
    $('#zsmil', el).insertAdjacentHTML('afterend', `<h3>Üç adım</h3><ol class="al-ol"><li><b>onceki</b>, son işin yapıldığı andır.</li><li><b>millis() − onceki</b>, geçen süredir.</li><li>Süre dolunca işi yap, <b>onceki</b>’yi yenile.</li></ol><div class="warn"><b>int kullanma</b>Sayı hızla büyür. onceki için <b class="in">unsigned long</b> yaz. int 33 saniyede taşar.</div><details class="st"><summary><span style="flex:1">Ek bilgi: Mikrosaniye</span><span class="chev">›</span></summary><p><code>delayMicroseconds(10);</code> 10 mikrosaniye bekletir. <code>micros()</code> geçen süreyi mikrosaniye olarak verir. 1 ms = 1000 µs.</p></details><details class="st"><summary><span style="flex:1">Ek bilgi: millis hep artar mı?</span><span class="chev">›</span></summary><p>Yaklaşık <b>50 gün</b> sonra 0’a döner. Koşulu çıkarma ile yazarsan (<code>millis() - onceki</code>) bu dönüşte de doğru çalışır.</p></details>`);
    $('#zsses', el).insertAdjacentHTML('beforebegin', '<p><b>tone(pin, frekans)</b> buzzera hızla değişen gerilim verir, ses çıkar. <b>noTone(pin)</b> susturur.</p>');
    mountRun($('#zsses', el), { ses: () => 1, groups: [['k', [['not', 'Notalar'], ['iki', 'İki ton'], ['sir', 'Siren'], ['bip', 'Bip']]]], src: ([k]) => S_S[k], view: (c) => buzFig(tonNow(c)), info: (c, [k]) => { const f = tonNow(c), n = NOTE.find((x) => x[1] === f); return k === 'not' ? [['Nota', n ? n[0] : '–']] : []; } });
    $('#zsses', el).insertAdjacentHTML('afterend', '<p class="small muted">Duymak için <b>Sesi aç</b>’a, sonra <b>Çalıştır</b>’a bas.</p><h3>Frekans</h3><div id="zsfrk"></div><div class="note"><b>Hangi buzzer?</b><span><b>Pasif</b> buzzer tone ile farklı sesler çıkarır. <b>Aktif</b> buzzer HIGH olunca kendi tek sesiyle öter, nota çalamaz.</span></div><details class="st"><summary><span style="flex:1">Ek bilgi: Basılma süresi</span><span class="chev">›</span></summary><p><code>pulseIn(2, LOW)</code> pinin kaç <b>mikrosaniye</b> LOW kaldığını ölçer. Ultrasonik mesafe sensörü de böyle okunur.</p></details>');
    choose($('#zsfrk', el), [['f', [['200', '200 Hz'], ['440', '440 Hz'], ['1000', '1000 Hz'], ['2000', '2000 Hz']]]], ([f], c) => `${c(0)}${fig(sqFig(+f))}${rows([['Saniyede', `${f} dalga`], ['Bir dalga', `1000 / ${f} = ${r2(1000 / f)} ms`, 1]])}<button class="btn ghost block sm-key" data-dinle="${f}">Dinle</button>`);
    $('#zsfrk', el).addEventListener('click', (e) => { const b = e.target.closest('[data-dinle]'); if (b) beep(+b.dataset.dinle, 700); });
    example($('#zsorn', el), { k: 't', s: 1000, o: 2500, n: 3200 }, mk, (r, o) => (r.k === 'f' ? `<p><code>tone(7, ${r.f});</code> yazıldı. Saniyede kaç dalga olur, bir dalga kaç ms sürer?</p>${fig(sqFig(r.f))}${o ? rows([['Saniyede', `${r.f} dalga`], ['Bir dalga', `1000 / ${r.f} = ${r2(1000 / r.f)} ms`, 1]]) : ''}` : `<p>millis() = <b>${r.n}</b>, onceki = <b>${r.o}</b>. LED durum değiştirir mi?</p>${codeN(ifS(r.s))}${o ? `${fig(timeFig(r.o, r.n, r.s))}${rows([['Geçen süre', `${r.n} − ${r.o} = ${r.n - r.o} ms`], [`>= ${r.s}`, r.n - r.o >= r.s ? 'Doğru' : 'Yanlış'], ['LED', r.n - r.o >= r.s ? 'Değişir' : `Değişmez, ${r.s - r.n + r.o} ms var`, 1]])}` : ''}`));
    mountMcq($('#zssoru', el), zNext); mountTabs(el);
  },
};
export { timeFig, sqFig };
