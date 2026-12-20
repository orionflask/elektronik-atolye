// 11. sınıf 3.3 Nokia 5110 ekran: 84x48 nokta, yazı ve şekil
import { $ } from './util.js';
import { mountTabs, mountMcq } from './topics-b6.js';
import { rows } from './topics-diode.js';
import { pic, t, line, INK } from './topics-solder.js';
import { deckOf, tabs, choose, pick } from './topics-vam.js';
import { example } from './topics-guc.js';
import { codeN } from './topics-yukle.js';
import { mountRun, fig, BLK, tw, codeBox } from './topics-sim.js';
import { W, H, screen, rect, fill, text, dot } from './gfx.js';

const OR = '#e07b1f', BL = '#1f62a8', RED = '#c0392b', GR = '#1c8a4c';
const more = (b, h) => `<details class="st"><summary><span style="flex:1">Ek bilgi: ${b}</span><span class="chev">›</span></summary>${h}</details>`;

/* ===================== Çizimler ===================== */
const Z = 3.4, OX = 17, OY = 16;
const runs = (b) => { let d = ''; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (b[y * W + x]) { const a = x; while (x < W && b[y * W + x]) x += 1; d += `M${(OX + a * Z).toFixed(1)} ${(OY + y * Z).toFixed(1)}h${((x - a) * Z - 0.4).toFixed(1)}v${Z - 0.4}h-${((x - a) * Z - 0.4).toFixed(1)}z`; } return d; };
// b: 84x48 nokta dizisi (yok: boş ekran). hot: [x, y] işaretli nokta. con: karşıtlık
export const nokFig = (b, { hot, con = 50, ad = 'Nokia 5110 ekranı' } = {}) => pic(320, 196, `<rect x="4" y="4" width="312" height="188" rx="8" fill="#b3372c" stroke="#6f1c14" stroke-width="2"/><rect x="${OX - 6}" y="${OY - 6}" width="${W * Z + 12}" height="${H * Z + 12}" rx="5" fill="#c9ced1" stroke="${INK}" stroke-width="2"/><rect x="${OX}" y="${OY}" width="${W * Z}" height="${H * Z}" fill="${con > 70 ? '#4b5a48' : '#bccbb0'}"/>${b ? `<path d="${runs(b)}" fill="#1b2a1e" opacity="${con < 30 ? 0.12 : 1}"/>` : ''}${hot ? `<circle cx="${OX + (hot[0] + 0.5) * Z}" cy="${OY + (hot[1] + 0.5) * Z}" r="7" fill="none" stroke="${RED}" stroke-width="4"/>` : ''}`, ad);
const draw = (f) => { const s = screen(); f(s); return s.b; };
// Yazılı ekran: [yazı, x, y, boy]
export const yaz = (...L) => draw((s) => L.forEach(([a, x, y, z = 1]) => { s.x = x; s.y = y; s.z = z; text(s, a); }));
export const dik = (x, y, w, h, full) => draw((s) => (full ? fill : rect)(s, x, y, w, h, 1));

const PIN = { sin: ['Sinyal', [['RST', 3, '10 kΩ'], ['CE', 4, '1 kΩ'], ['DC', 5, '10 kΩ'], ['DIN', 6, '10 kΩ'], ['CLK', 7, '10 kΩ']], 0], bes: ['Besleme', [['VCC', '3,3 V', ''], ['BL', '3,3 V', '330 Ω'], ['GND', 'GND', '']], 5] };
export const nokPin = (g) => {
  const [, L, i0] = PIN[g], X = (i) => 41 + i * 34, w = g === 'sin' ? 59 : 84, x0 = 160 - (L.length * (w + 3)) / 2;
  return pic(320, 214, `<rect x="4" y="4" width="312" height="74" rx="6" fill="#b3372c" stroke="#6f1c14" stroke-width="2"/><rect x="50" y="10" width="220" height="34" rx="3" fill="#bccbb0" stroke="${INK}" stroke-width="2"/>${t(160, 33, 'Nokia 5110', 'middle', 17)}${Array.from({ length: 8 }, (_, i) => { const h = i >= i0 && i < i0 + L.length; return `<circle cx="${X(i)}" cy="64" r="${h ? 7 : 5}" fill="${h ? '#ffd54a' : '#d9b24a'}" stroke="#4a3a10" stroke-width="${h ? 2.5 : 1}"/>`; }).join('')}${L.map(([a, b, r], i) => { const x = x0 + i * (w + 3) + w / 2 + 1.5, C = b === 'GND' ? BLK : b === '3,3 V' ? RED : i % 2 ? BL : OR; return `${line(`M${X(i0 + i)} 72V84L${x} 104V120`, C, 5)}<rect x="${x - w / 2}" y="116" width="${w}" height="90" rx="8" fill="${C}"/>${tw(x, 142, a, 17, '#fff')}${tw(x, 168, typeof b === 'number' ? `Pin ${b}` : b, 16, '#fff')}${r ? tw(x, 194, r, 15, '#fff') : ''}`; }).join('')}`, `Nokia 5110 ${PIN[g][0]} uçları: ${L.map(([a, b, r]) => `${a} ${typeof b === 'number' ? `pin ${b}` : b}${r ? `, ${r} üzerinden` : ''}`).join('; ')}`);
};

/* ===================== Programlar ===================== */
const BAS = '#include <Adafruit_PCD8544.h>\n\nAdafruit_PCD8544 ekran(7, 6, 5, 4, 3);\n';
const KUR = `void setup() {
  ekran.begin();
  ekran.setContrast(50);
  ekran.setTextColor(BLACK);`;
export const S_NOK = `${BAS}
${KUR}
  ekran.clearDisplay();
  ekran.setCursor(0, 0);
  ekran.print("Merhaba");
  ekran.setTextSize(2);
  ekran.setCursor(0, 16);
  ekran.print("Atolye");
  ekran.display();
}

void loop() { }`;
const S_SEK = `${BAS}
${KUR}
  ekran.clearDisplay();
  ekran.drawRect(0, 0, 84, 48, BLACK);
  ekran.fillRect(8, 8, 20, 14, BLACK);
  ekran.drawCircle(60, 16, 9, BLACK);
  ekran.drawLine(8, 40, 75, 30, BLACK);
  ekran.display();
}

void loop() { }`;
const S_SAY = `${BAS}
int sayi = 0;

${KUR}
  ekran.setTextSize(3);
}

void loop() {
  ekran.clearDisplay();
  ekran.setCursor(24, 12);
  ekran.print(sayi);
  ekran.display();
  sayi++;
  delay(1000);
}`;
export const S_CUB = `${BAS}
${KUR}
  ekran.setTextSize(2);
}

void loop() {
  int n = analogRead(A0);
  int boy = map(n, 0, 1023, 0, 80);
  ekran.clearDisplay();
  ekran.setCursor(0, 0);
  ekran.print(n);
  ekran.drawRect(0, 24, 84, 16, BLACK);
  ekran.fillRect(2, 26, boy, 12, BLACK);
  ekran.display();
  delay(100);
}`;
const S_TOP = `${BAS}
int x = 10, y = 10;
int dx = 3, dy = 2;

${KUR}
}

void loop() {
  ekran.clearDisplay();
  ekran.drawRect(0, 0, 84, 48, BLACK);
  ekran.fillCircle(x, y, 3, BLACK);
  ekran.display();
  x += dx;
  y += dy;
  if (x < 7 || x > 76) dx = -dx;
  if (y < 6 || y > 41) dy = -dy;
  delay(80);
}`;

/* ===================== Örnek ve sorular ===================== */
const WORD = ['Uno', 'Isi', 'Merhaba', 'Robot', 'Nem', 'Motor', 'LED'];
const sig = () => { const z = pick([1, 2, 3]), w = pick(WORD.filter((s) => s.length * 6 * z <= W)); return { z, w }; };
const mkN = () => { const k = pick(['b', 'o', 'r', 'd']); return k === 'r' ? { k, x: pick([0, 10, 20]), y: pick([0, 8, 16]), w: pick([20, 40, 60]), h: pick([10, 20, 30]) } : k === 'd' ? { k, v: pick([0, 1]) } : { k, ...sig() }; };
const nNext = deckOf(() => [
  () => { const L = [[0, 0], [83, 0], [0, 47], [83, 47]], p = pick(L); return ['İşaretli nokta hangisidir?', `(${p.join(', ')})`, L.filter((q) => q !== p).map((q) => `(${q.join(', ')})`), 'Önce x, sonra y yazılır. Sayma 0’dan başlar.', nokFig(null, { hot: p })]; },
  () => ['Program yazıyı yazdı ama ekran boş kaldı. Ne unutulmuş olabilir?', '<code>ekran.display();</code>', ['<code>Serial.begin(9600);</code>', '<code>delay(1000);</code>', '<code>pinMode(7, OUTPUT);</code>'], 'Yazı önce belleğe gider. display ekrana çıkarır.', nokFig(null)],
  () => ['Ekranın VCC ucu nereye bağlanır?', '3,3 V', ['5 V', 'Vin', 'A0'], '5 V ekranı bozabilir.', nokPin('bes')],
  () => ['Sinyal tellerine neden seri direnç takılır?', 'Uno 5 V verir, ekran 3,3 V’luktur', ['Yazı koyulaşsın diye', 'Ekran hızlansın diye', 'Pil uzun gitsin diye'], 'Direnç ekranın girişlerine giden akımı sınırlar.', nokPin('sin')],
  () => { const z = pick([1, 2]); return [`Yazı boyu <b>${z}</b> iken bir satıra en çok kaç harf sığar?`, String(84 / 6 / z), ['14', '7', '8', '16'].filter((q) => q !== String(84 / 6 / z)), `Bir harf ${6 * z} nokta yer tutar: 84 / ${6 * z} = ${14 / z}.`]; },
  () => ['Ekran baştan sona koyu, yazı seçilmiyor. Ne yaparsın?', 'setContrast sayısını azaltırım', ['Yazı boyunu büyütürüm', '5 V’a bağlarım', 'display satırını silerim'], 'Genellikle 40 – 60 arası uygundur.', nokFig(yaz(['Merhaba', 0, 0, 2]), { con: 90 })],
  () => ['16x2 LCD’de olmayan, bu ekranda olan nedir?', 'İstenen noktaya şekil çizme', ['Yazı yazma', 'Sayı gösterme', 'Arka ışık'], 'Ekran 84 x 48 = 4.032 noktadan oluşur.'],
  () => ['<code>clearDisplay</code> yazılmazsa sayaçta ne olur?', 'Rakamlar üst üste biner', ['Sayaç durur', 'Ekran kapanır', 'Sayı küçülür'], 'Eski noktalar bellekte kalır.', nokFig(yaz(['3', 30, 12, 3], ['4', 30, 12, 3]))],
]);

export const NOK_TOPIC = {
  id: 'nokia-5110', title: 'Nokia 5110 Ekran', short: '84x48 nokta, yazı, şekil, 3,3 V bağlantı',
  html: tabs([['ned', 'Nedir?'], ['bag', 'Bağla'], ['cal', 'Çalıştır'], ['orn', 'Örnek'], ['soru', 'Alıştırma']], 'nk'),
  mount: (el) => {
    choose($('#nkned', el), [['p', [['0,0', '0, 0'], ['83,0', '83, 0'], ['42,24', '42, 24'], ['83,47', '83, 47']]]], ([p], g) => { const [x, y] = p.split(',').map(Number); return `<p>Ekran <b>84 x 48</b> noktadır. Yazı da şekil de noktayla çizilir. Yer <b>(x, y)</b> diye yazılır, sol üst köşe <b>(0, 0)</b>’dır.</p>${g(0)}${fig(nokFig(draw((s) => dot(s, x, y, 1)), { hot: [x, y] }))}${rows([['x', `${x}, soldan sağa`], ['y', `${y}, yukarıdan aşağıya`]])}`; });
    $('#nkned', el).insertAdjacentHTML('afterend', `<h3>Yazı boyu</h3><div id="nkboy"></div><h3>Önce bellek, sonra ekran</h3><div id="nkdis"></div><h3>Komutlar</h3>${rows([['clearDisplay()', 'Belleği siler'], ['setTextSize(n)', 'Yazı boyu'], ['setCursor(x, y)', 'Yazının sol üst köşesi'], ['print(x)', 'Belleğe yazar'], ['drawRect, fillRect', 'Çerçeve, dolu dikdörtgen'], ['drawCircle', 'Çember'], ['drawLine', 'Çizgi'], ['display()', 'Belleği ekrana çıkarır', 1]])}`);
    choose($('#nkboy', el), [['z', [['1', 'Boy 1'], ['2', 'Boy 2'], ['3', 'Boy 3']]]], ([z], g) => `${g(0)}${fig(nokFig(yaz(['Uno', 0, 0, +z])))}${rows([['Bir harf', `${6 * z} x ${8 * z} nokta`], ['Bir satırda', `${Math.floor(14 / z)} harf`], ['Satır sayısı', Math.floor(6 / z)]])}`);
    choose($('#nkdis', el), [['d', [['0', 'print’ten sonra'], ['1', 'display’den sonra']]]], ([d], g) => `${g(0)}${fig(nokFig(+d ? yaz(['Merhaba', 0, 0, 2]) : null))}<p>${+d ? '<b>display()</b> bellekteki her şeyi bir kerede ekrana çıkarır.' : 'Yazı yalnız <b>belleğe</b> yazıldı. Ekranda henüz bir şey yok.'}</p>`);
    $('#nkbag', el).innerHTML = '<div id="nkpin"></div>';
    choose($('#nkpin', el), [['g', Object.entries(PIN).map(([k, v]) => [k, v[0]])]], ([k], g) => `${g(0)}${fig(nokPin(k))}<p>${k === 'sin' ? 'Her telin arasına yazan değerde <b>seri direnç</b> takılır. Uno 5 V verir, ekran 3,3 V’luktur.' : 'Ekran <b>3,3 V</b> ile çalışır. <b>BL</b> arka ışıktır.'}</p>`);
    $('#nkpin', el).insertAdjacentHTML('afterend', `<div class="warn"><b>5 V verme</b>VCC ucunu Uno’nun <b class="in">3.3V</b> pinine tak. 5 V ekranı bozabilir.</div><div class="note"><b>Yazılara bak</b><span>Uçların sırası modülden modüle değişir. Kartın üstündeki yazıya göre bağla. Bazı modüllerde <b>BL</b> yerine <b>LIGHT</b> yazar, ışık GND’ye bağlanınca yanar.</span></div><h3>Kütüphane</h3><p>Kütüphane yöneticisinden <b>Adafruit PCD8544 Nokia 5110 LCD</b> kurulur. Yanında istediği <b>Adafruit GFX</b> kütüphanesini de kur.</p>${codeN(BAS.trim())}<p>Sayıların sırası: <b>CLK, DIN, DC, CE, RST</b>.</p>${more('Yazı görünmüyor', '<p>Ekran boşsa <b>setContrast</b> sayısını 5’er artır, baştan sona koyuysa azalt. Genellikle 40 – 60 arası uygundur.</p><p>Açılışta kütüphanenin logosu çıkabilir. <b>clearDisplay</b> onu siler.</p><p>Türkçe <b>ş, ğ, ı, İ, ç, ö, ü</b> harfleri düzgün çıkmaz.</p>')}`);
    const C = { yaz: S_NOK, sek: S_SEK, say: S_SAY, cub: S_CUB, top: S_TOP };
    mountRun($('#nkcal', el), { groups: [['k', [['yaz', 'Yazı'], ['sek', 'Şekil'], ['say', 'Sayaç'], ['cub', 'Çubuk'], ['top', 'Top']]]], src: ([k]) => C[k], dials: ([k]) => (k === 'cub' ? [[14, 'Potansiyometre', 0, 1023, 400, (x) => String(x)]] : []), view: (c) => nokFig(c.nok?.scr, { con: c.nok?.con }), info: (c) => (c.nok && c.nok.g.b.some((x, i) => x !== c.nok.scr[i]) ? [['Bellek', 'Ekrana çıkmayan değişiklik var']] : []) });
    $('#nkcal', el).insertAdjacentHTML('beforebegin', '<p>Şeklin adım adım oluştuğunu görmek için <b>Sonraki satır</b>’a bas.</p>');
    $('#nkcal', el).insertAdjacentHTML('afterend', more('Kendi ekranında dene', `<p>Yazı programı:</p>${codeBox(S_NOK)}<p>Çubuk programı, potun orta ucu A0’da:</p>${codeBox(S_CUB)}`));
    example($('#nkorn', el), { k: 'b', z: 2, w: 'Robot' }, mkN, (r, o) => {
      if (r.k === 'b') { const n = r.w.length; return `<p><b>${r.w}</b> yazısı <b>boy ${r.z}</b> ile kaç nokta yer tutar?</p>${fig(nokFig(yaz([r.w, 0, 0, r.z])))}${o ? rows([['Bir harf', `6 × ${r.z} = ${6 * r.z} nokta`], ['Yazı', `${n} × ${6 * r.z} = ${n * 6 * r.z} nokta`, 1]]) : ''}`; }
      if (r.k === 'o') { const q = r.w.length * 6 * r.z, x = Math.floor((W - q) / 2); return `<p><b>${r.w}</b> yazısı (boy ${r.z}) ortada dursun. x kaç olmalı?</p>${o ? `${fig(nokFig(yaz([r.w, x, 16, r.z])))}${rows([['Yazı', `${r.w.length} × ${6 * r.z} = ${q} nokta`], ['Boş kalan', `84 − ${q} = ${W - q}`], ['x', `${W - q} / 2 = ${x}`, 1]])}${codeN(`ekran.setCursor(${x}, 16);`)}` : ''}`; }
      if (r.k === 'r') return `<p>Bu çerçevenin <b>sağ alt köşesi</b> hangi noktadadır?</p>${codeN(`ekran.drawRect(${r.x}, ${r.y}, ${r.w}, ${r.h}, BLACK);`)}${o ? `${fig(nokFig(dik(r.x, r.y, r.w, r.h), { hot: [r.x + r.w - 1, r.y + r.h - 1] }))}${rows([['x', `${r.x} + ${r.w} − 1 = ${r.x + r.w - 1}`], ['y', `${r.y} + ${r.h} − 1 = ${r.y + r.h - 1}`], ['Köşe', `(${r.x + r.w - 1}, ${r.y + r.h - 1})`, 1]])}` : ''}`;
      return `<p>Program bitince ekranda ne görünür?</p>${codeN(r.v ? 'ekran.clearDisplay();\nekran.print("A");\nekran.display();\nekran.print("B");' : 'ekran.clearDisplay();\nekran.print("A");\nekran.print("B");\nekran.display();')}${o ? `${fig(nokFig(yaz([r.v ? 'A' : 'AB', 0, 0])))}${rows([['Görünen', r.v ? 'A' : 'AB', 1]])}<p>${r.v ? 'B yalnız belleğe yazıldı, ardından display gelmedi.' : 'İkisi de display’den önce yazıldı.'}</p>` : ''}`;
    });
    mountMcq($('#nksoru', el), nNext); mountTabs(el);
  },
};
