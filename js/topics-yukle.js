// 11. sınıf 2.3–2.4 Arduino editörü ve program yükleme
import { $, shuffle } from './util.js';
import { mountTabs, mountMcq } from './topics-b6.js';
import { rows } from './topics-diode.js';
import { pic, t, line, INK, stepper, bindStep } from './topics-solder.js';
import { deckOf, tabs, choose, pick } from './topics-vam.js';
import { example } from './topics-guc.js';
import { code } from './topics-ard.js';
import { board, fig } from './topics-uno.js';

const OR = '#e07b1f', TEAL = '#007c82', TEAL2 = '#0b979e', HOT = '#ff8a78';
const tx = (x, y, s, z, c, a = 'start', m = 0) => `<text x="${x}" y="${y}" font-size="${z}" font-weight="700" fill="${c}" text-anchor="${a}"${m ? ' font-family="Consolas, monospace"' : ''}>${s}</text>`;
// Satır numaralı kod; mark: işaretlenecek satır (1'den başlar)
const codeN = (s, mark = 0, cls = 'hl-bad', src = s.replace(/^\n+/, '')) => code(src).replace(/<code>([\s\S]*)<\/code>/, (_, c) => `<code>${[...c.split('\n'), ...Array(Math.max(0, src.split('\n').length - c.split('\n').length)).fill(' ')].map((l, i) => { const d = /^ */.exec(l)[0].length, x = l.slice(d).replace(/--/g, '<span class="nw">--</span>') || ' '; return `<span class="cl" style="--d:${d}"><i class="ln">${i + 1}</i>${i + 1 === mark ? `<span class="${cls}">${x}</span>` : x}</span>`; }).join('')}</code>`);

/* ===================== Editör ===================== */
const IC = {
  ok: (x) => line(`M${x + 8} 30L${x + 13} 36L${x + 23} 23`, '#fff', 3.5),
  yuk: (x) => line(`M${x + 7} 30H${x + 23}M${x + 17} 23L${x + 24} 30L${x + 17} 37`, '#fff', 3.5),
  yeni: (x) => `<path d="M${x + 9} 20H${x + 18}L${x + 23} 25V40H${x + 9}Z" stroke="#fff" stroke-width="2.5"/>`,
  ac: (x) => line(`M${x + 15} 38V22M${x + 9} 28L${x + 15} 21L${x + 21} 28`, '#fff', 3.5),
  kay: (x) => line(`M${x + 15} 21V37M${x + 9} 31L${x + 15} 38L${x + 21} 31`, '#fff', 3.5),
  seri: (x) => `<circle cx="${x + 13}" cy="28" r="6.500" stroke="#fff" stroke-width="3"/>${line(`M${x + 18} 33L${x + 23} 38`, '#fff', 3.5)}`,
};
const BX = { ok: 10, yuk: 46, yeni: 90, ac: 126, kay: 162, seri: 280 };
const UI = {
  ok: ['Doğrula', 'Kodu denetler, yazım hatalarını bulur. Karta <b>yüklemez</b>.', 'Ctrl + R'],
  yuk: ['Yükle', 'Kodu önce denetler, sonra <b>karta gönderir</b>.', 'Ctrl + U'],
  yeni: ['Yeni', 'Boş bir program sayfası açar.', 'Ctrl + N'],
  ac: ['Aç', 'Kaydettiğin <b>.ino</b> dosyasını açar.', 'Ctrl + O'],
  kay: ['Kaydet', 'Programını bilgisayara kaydeder.', 'Ctrl + S'],
  seri: ['Seri ekran', 'Karttan gelen yazıları gösteren pencereyi açar.', 'Ctrl + Shift + M'],
  kod: ['Kod alanı', 'Program buraya yazılır.', ''],
  msj: ['Mesaj alanı', 'Hata varsa burada yazar. Yükleme bitince de buradan anlarsın.', ''],
};
const ide = (on = '', o = {}) => {
  const L = o.l || ['void setup() {', '  pinMode(13, OUTPUT);', '}', 'void loop() {', '  digitalWrite(13, HIGH);'];
  const R = BX[on] != null ? [BX[on], 14, 32, 32] : on === 'kod' ? [6, 76, 308, 104] : on === 'msj' ? [6, 184, 308, 50] : null;
  return pic(320, 240, `<rect x="4" y="4" width="312" height="232" rx="6" fill="#fff" stroke="${INK}" stroke-width="2"/><path d="M4 50V10Q4 4 10 4H310Q316 4 316 10V50Z" fill="${TEAL}"/>
  ${Object.entries(BX).map(([k, x]) => `<rect x="${x}" y="15" width="30" height="30" rx="5" fill="${k === on ? OR : TEAL2}"/>${IC[k](x)}`).join('')}
  <rect x="4" y="50" width="312" height="24" fill="${TEAL2}"/><path d="M12 74V58Q12 54 16 54H76Q80 54 80 58V74Z" fill="#fff"/>${tx(46, 69, 'Blink', 13, INK, 'middle')}
  ${L.map((s, i) => `<text x="14" y="${94 + i * 19}" font-size="14" font-weight="600" font-family="Consolas, monospace" fill="${INK}" xml:space="preserve">${s}</text>`).join('')}
  <path d="M4 182H316V230Q316 236 310 236H10Q4 236 4 230Z" fill="#1b1f22"/>${(o.m || ['Derleme tamamlandı.']).map((s, i) => tx(14, 204 + i * 20, s, 14, o.err ? HOT : '#e8eef0')).join('')}
  ${R ? `<rect x="${R[0] - 1}" y="${R[1]}" width="${R[2]}" height="${R[3]}" rx="6" stroke="${OR}" stroke-width="4"/>` : ''}`, on && !o.gizli ? `Arduino editörü, ${UI[on][0]} işaretli` : 'Arduino editörü');
};

/* ===================== Yükleme adımları ===================== */
const menu = (path) => pic(320, 30 + path.length * 40, path.map((s, i) => `<rect x="${12 + i * 26}" y="${14 + i * 40}" width="${206}" height="34" rx="6" fill="${i === path.length - 1 ? OR : '#fff'}" stroke="${INK}" stroke-width="2"/>${tx(26 + i * 26, 37 + i * 40, s, 15, i === path.length - 1 ? '#fff' : INK)}${i < path.length - 1 ? line(`M${200 + i * 26} ${25 + i * 40}L${206 + i * 26} ${31 + i * 40}L${200 + i * 26} ${37 + i * 40}`, INK, 2.5) : ''}`).join(''), `Menü yolu: ${path.join(', ')}`);
const plugFig = () => pic(320, 170, `<rect x="14" y="26" width="108" height="76" rx="6" fill="#3b444a" stroke="${INK}" stroke-width="2"/><rect x="21" y="33" width="94" height="62" fill="#dfeef0"/>${tx(68, 70, 'Editör', 15, INK, 'middle')}<path d="M4 108H132L124 122H12Z" fill="#8b949a" stroke="${INK}" stroke-width="2"/>${line('M130 114C152 114 146 88 168 88', '#2f6fb0', 7)}${board().replace('<svg ', '<svg x="158" y="38" width="156" height="118" ')}${t(236, 28, 'Uno', 'middle', 15)}`, 'Bilgisayara USB kablosuyla bağlı Arduino Uno');
const UP = [
  ['Kabloyu tak', 'Uno’yu <b>USB kablosuyla</b> bilgisayara bağla.', 'Kartın ON LED’i yanmalı.', plugFig],
  ['Örneği aç', '<b>Dosya › Örnekler › 01.Basics › Blink</b> yolunu izle.', 'Blink, karttaki L LED’ini yakıp söndürür. Devre kurman gerekmez.', () => menu(['Dosya', 'Örnekler', '01.Basics', 'Blink'])],
  ['Kartı seç', '<b>Araçlar › Kart</b> menüsünden <b>Arduino Uno</b>’yu seç.', 'Başka kart seçiliyse program yüklenmeyebilir.', () => menu(['Araçlar', 'Kart', 'Arduino Uno'])],
  ['Portu seç', '<b>Araçlar › Port</b> menüsünden kartın portunu seç.', 'Hangisi olduğunu bilmiyorsan kabloyu çıkar, tak. Yeni gelen port senin kartındır.', () => menu(['Araçlar', 'Port', 'COM3 (Arduino Uno)'])],
  ['Yükle', '<b>Yükle</b> düğmesine bas. Kod önce derlenir, sonra gönderilir.', 'Bu sırada kartın TX ve RX LED’leri hızla yanıp söner. Kabloyu çekme.', () => ide('yuk', { m: ['Yükleniyor…'] })],
  ['Sonuca bak', '<b>L</b> LED’i 1 saniye yanar, 1 saniye söner.', '“Yükleme tamamlandı” yazısını da gör.', () => board('led', { blink: 1 })],
];

/* ===================== Sorunlar ===================== */
const TRB = {
  prt: ['Port yok', 'Port menüsü boş ya da soluk', ['Kablo yalnız <b>şarj kablosu</b> olabilir, veri kablosu tak.', 'Kabloyu başka USB girişine tak.', 'Kartında <b>CH340</b> çipi varsa sürücüsü kurulmalı. Öğretmenine söyle.']],
  yuk: ['Yüklenmiyor', '“not in sync” hatası', ['Doğru <b>kartı</b> seç.', 'Doğru <b>portu</b> seç.', '<b>0</b> ve <b>1</b> numaralı pinlerdeki kabloları çıkar, yeniden yükle.']],
  der: ['Kırmızı yazı', 'Kod derlenmiyor', ['Mesajdaki <b>satır numarasına</b> git.', 'Noktalı virgülü, parantezi ve büyük harfleri kontrol et.', 'Hata bazen bir <b>üst satırdadır</b>.']],
  led: ['Yüklendi, çalışmıyor', 'Hata yok ama LED yanmıyor', ['Koddaki pin ile kablonun pini <b>aynı mı</b>?', 'LED ters mi?', 'Devrenin eksi ucu <b>GND</b>’ye bağlı mı?']],
};

/* ===================== Hatayı bul ===================== */
// [satırlar, hatalı satır, mesaj, anlamı, doğrusu]
const mkErr = () => {
  const p = pick([4, 7, 8, 12, 13]), d = pick([200, 500, 1000, 2000]), k = pick(['nv', 'kucuk', 'sus', 'high', 'par', 'pm']);
  const L = ['void setup() {', `  pinMode(${p}, OUTPUT);`, '}', 'void loop() {', `  digitalWrite(${p}, HIGH);`, `  delay(${d});`, `  digitalWrite(${p}, LOW);`, `  delay(${d});`, '}'];
  const E = {
    nv: [5, `  digitalWrite(${p}, HIGH)`, 'expected \';\' before \'delay\'', 'delay’den önce ; bekleniyor'],
    kucuk: [7, `  digitalwrite(${p}, LOW);`, '\'digitalwrite\' was not declared in this scope', 'Böyle bir komut yok'],
    sus: [9, '', 'expected \'}\' at end of input', 'Sonda } bekleniyor'],
    high: [5, `  digitalWrite(${p}, high);`, '\'high\' was not declared in this scope', 'high tanınmıyor'],
    par: [6, `  delay(${d};`, 'expected \')\' before \';\' token', '; işaretinden önce ) bekleniyor'],
    pm: [2, `  pinmode(${p}, OUTPUT);`, '\'pinmode\' was not declared in this scope', 'Böyle bir komut yok'],
  }[k];
  const right = L[E[0] - 1].trim(); L[E[0] - 1] = E[1];
  return { k, l: L, n: E[0], m: E[2], a: E[3], d: right };
};
const WHY = { nv: 'Her komut <b>;</b> ile biter.', kucuk: 'Komutun <b>W</b> harfi büyük yazılır.', sus: 'Açılan her <b>{</b> kapanmalı.', high: '<b>HIGH</b> ve <b>LOW</b> büyük harfle yazılır.', par: 'Açılan her <b>(</b> kapanmalı.', pm: 'Komutun <b>M</b> harfi büyük yazılır.' };
const msg = (m) => `<div class="cd-msg" role="note">error: ${m}</div>`;

/* ===================== Alıştırma ===================== */
const UK = ['ok', 'yuk', 'yeni', 'ac', 'kay', 'seri'];
const FIX = { nv: ['Noktalı virgül yok'], kucuk: ['Harf küçük yazılmış'], sus: ['Süslü parantez kapanmamış'], high: ['HIGH küçük yazılmış'], par: ['Parantez kapanmamış'], pm: ['Harf küçük yazılmış'] };
const ALLF = ['Noktalı virgül yok', 'Süslü parantez kapanmamış', 'Pin numarası yok', 'Harf küçük yazılmış'];
const yNext = deckOf(() => [
  ...shuffle(UK).slice(0, 3).map((k) => () => ['İşaretli düğme ne işe yarar?', { ok: 'Kodu denetler', yuk: 'Kodu karta gönderir', yeni: 'Boş sayfa açar', ac: 'Kayıtlı dosyayı açar', kay: 'Programı kaydeder', seri: 'Seri ekranı açar' }[k], shuffle(['Kodu denetler', 'Kodu karta gönderir', 'Boş sayfa açar', 'Programı kaydeder', 'Seri ekranı açar'].filter((x) => x !== { ok: 'Kodu denetler', yuk: 'Kodu karta gönderir', yeni: 'Boş sayfa açar', kay: 'Programı kaydeder', seri: 'Seri ekranı açar' }[k])).slice(0, 3), `Bu düğmenin adı <b>${UI[k][0]}</b>.`, ide(k, { gizli: 1 })]),
  ...[0, 1, 2, 3].map(() => () => { const r = mkErr(), a = FIX[r.k][0]; return [`Bu programda hata nerede?${codeN(r.l.join('\n'))}`, `${r.n}. satırda`, shuffle([1, 2, 4, 5, 6, 7, 8, 9].filter((x) => Math.abs(x - r.n) > 0)).slice(0, 3).map((x) => `${x}. satırda`), `${a}. ${WHY[r.k]}`]; }),
  () => ['Program yüklenirken hangi pinler boş olmalı?', '0 ve 1', ['2 ve 3', '12 ve 13', 'A0 ve A1'], 'Yükleme bu pinlerden yapılır.'],
  () => ['Port menüsü boş. İlk neye bakarsın?', 'Kabloya', ['Koda', 'LED’e', 'Dirence'], 'Şarj kablosu veri taşımaz, kart görünmez.'],
  () => ['Program yüklemeden önce hangi ikisi seçilir?', 'Kart ve port', ['Kart ve renk', 'Port ve yazı boyu', 'Dosya ve dil'], 'İkisi de Araçlar menüsündedir.'],
  () => ['Blink programı ne yapar?', 'L LED’ini yakıp söndürür', ['Ses çıkarır', 'Sıcaklık ölçer', 'Yazı yazar'], 'Kartın sağlam olduğunu denemek için de kullanılır.'],
  () => ['Derleyici hangi hatayı bulamaz?', 'Yanlış pin numarasını', ['Eksik noktalı virgülü', 'Eksik parantezi', 'Yanlış yazılmış komutu'], 'Yazım doğruysa derlenir. Pinin doğru olduğunu sen kontrol edersin.'],
]);

export const UPLOAD_TOPIC = {
  id: 'program-yukleme', title: 'Program Yükleme', short: 'Arduino editörü, yükleme adımları, hata bulma',
  html: tabs([['ide', 'Editör'], ['yuk', 'Yükle'], ['sor', 'Sorun'], ['orn', 'Örnek'], ['soru', 'Alıştırma']], 'py'),
  mount: (el) => {
    choose($('#pyide', el), [['k', Object.entries(UI).map(([k, v]) => [k, v[0]])]], ([k], c) => `${fig(ide(k))}${c(0)}<p>${UI[k][1]}</p>${UI[k][2] ? rows([['Kısayol', UI[k][2]]]) : ''}`);
    $('#pyide', el).insertAdjacentHTML('afterend', '<div class="note"><b>Arduino IDE</b>Programın adı budur. <b class="in">arduino.cc</b> sitesinin Software sayfasından ücretsiz indirilir.</div><details class="st"><summary><span style="flex:1">Ek bilgi: Sürüm 2’de fark</span><span class="chev">›</span></summary><p>Çizim 1.8 sürümüne göredir. <b>Sürüm 2</b>’de Doğrula ve Yükle aynı yerdedir. Kart ve port, üstteki <b>tek kutudan</b> seçilir. Seri ekran düğmesi yine sağ üsttedir.</p></details>');
    const go = (i, f) => { const P = $('#pyyuk', el); P.innerHTML = stepper(UP, i, (n) => UP[n][3](), 'Baştan izle'); bindStep(P, i, UP.length, go); if (f) $(f, P).focus({ preventScroll: true }); };
    go(0);
    choose($('#pysor', el), [['k', Object.entries(TRB).map(([k, v]) => [k, v[0]])]], ([k], c) => `${c(0)}${rows([['Belirti', TRB[k][1], 1]])}<h3>Sırayla dene</h3><ol class="al-ol">${TRB[k][2].map((x) => `<li>${x}</li>`).join('')}</ol>`);
    example($('#pyorn', el), { k: 'nv', l: ['void setup() {', '  pinMode(13, OUTPUT);', '}', 'void loop() {', '  digitalWrite(13, HIGH)', '  delay(500);', '  digitalWrite(13, LOW);', '  delay(500);', '}'], n: 5, m: 'expected \';\' before \'delay\'', a: 'delay’den önce ; bekleniyor', d: 'digitalWrite(13, HIGH);' }, mkErr, (r, o) => `<p>Program derlenmedi. Hata hangi satırda?</p>${codeN(r.l.join('\n'), o ? r.n : 0)}${msg(r.m)}${o ? `${rows([['Anlamı', r.a], ['Hatalı satır', `${r.n}. satır`, 1]])}<p>Doğrusu: <code>${r.d}</code></p><p>${WHY[r.k]}</p>` : ''}`);
    mountMcq($('#pysoru', el), yNext); mountTabs(el);
  },
};
export { ide, codeN, menu };
