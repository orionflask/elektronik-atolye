// 11. sınıf 2. öğrenme birimi föyleri (satır yapısı foy.js içinde anlatılıyor)
import { ledFig, wireFig, relayFig } from './topics-sim.js';
import { ide } from './topics-yukle.js';
import { blink, S_TRAFIK, TL, AD } from './topics-cikis.js';
import { S_KARA } from './topics-prog.js';
import { btnFig, reedFig, optoFig, S_UP, S_DOWN } from './topics-giris.js';
import { segFig, segPin, SEG, S_SEG } from './topics-dizi.js';

const OKAY = 'Öğretmenim kontrol etti', USB = 'USB kablosu takılı değil';
const SAFE = 'Devreyi <b class="in">USB kablosu takılı değilken</b> kur. 5 V ile GND birbirine değmesin. Öğretmenin kontrol edince kabloyu tak.';
const list = (n, s, how, fig, items, kod) => [n, 'K', 1, s, how, fig, items, { kod }];
const see = (n, s, how, fig, opts, bad, ok = 1, kod) => [n, 'G', ok, s, how, fig, opts, { bad, kod }];
const load = (kod, x = '') => list('Programı yükle', 'Yükleme', `Programı editöre yaz, <b>Yükle</b> düğmesine bas.${x}`, () => ide('yuk', { m: ['Yükleme tamamlandı.'] }), ['Kart: Arduino Uno', 'Doğru port seçili', 'Hata çıkmadı'], kod);
const LED1 = [[13, 'k']], L8 = [2, 3, 4, 5, 6, 7, 8, 9].map((p) => [p, 'k']);
const one = (v, o) => () => ledFig(LED1, { pins: v == null ? {} : { 13: v } }, o);
const bb = (l) => () => wireFig(l);

export const UYG11 = {
  1: {
    title: 'LED ile Dijital Çıkış', short: 'LED yakıp söndürme, gerilim ölçme',
    amac: '13 numaralı pindeki LED’i programla yakıp söndürmek, gerilimleri ölçmek.',
    malzeme: ['Arduino Uno ve USB kablosu', 'Breadboard', 'Kırmızı LED', '220 Ω direnç', 'Bağlantı kabloları', 'Multimetre', 'Saat'],
    warn: SAFE, start: 'İşe başla', tab: 'Yap',
    inputs: [['R', 'R', 'Ω', '220', 'Seri direnç', 'Ω']], why: 'Saniyeyi elle saymak ve LED’in kendi gerilimi sonucu biraz değiştirir.',
    rows: (v, g) => [
      list('Devreyi kur', 'Kurulum', 'LED’i ve direnci <b>seri</b> bağla.', bb(LED1), [USB, 'LED’in uzun bacağı direnç tarafında', 'LED’in kısa bacağı GND’de', OKAY]),
      load(blink(13, 1000, 1000)),
      ['30 saniyede kaç kez yandı?', 'N', 15, '30 saniye', 'LED’in <b>30 saniyede</b> kaç kez yandığını say.', one(), '30 / 2', { tol: [10, 15], exp: 'Beklenen', lbl: 'Saydığın', ph: 'Sayıyı yaz', bad: 'delay değerlerini kontrol et.' }],
      ['30 saniyede, süreler 500', 'N', 30, 'delay 500', 'İki <b>delay</b> değerini de 500 yap, yeniden yükle. 30 saniyede kaç kez yanar?', one(), '30 / 1', { tol: [10, 15], exp: 'Beklenen', lbl: 'Saydığın', ph: 'Sayıyı yaz', bad: 'İki delay’i de değiştirdin mi?' }],
      ['Pin gerilimi', 'V', 5, 'Pin', 'LED sürekli yansın diye bu programı yükle. <b>13 ile GND</b> arasını ölç. Kademe: <b>DCV</b>.', one(1), '', { range: [4.4, 5.2], far: 'Kademeyi ve probların yerini kontrol et.', kod: 'void setup() {\n  pinMode(13, OUTPUT);\n  digitalWrite(13, HIGH);\n}\n\nvoid loop() { }' }],
      ['LED gerilimi', 'V', 2, 'LED', 'Probları LED’in <b>iki bacağına</b> değdir.', one(1), '', { range: [1.6, 2.4], far: 'LED kırmızı mı, doğru bağlı mı? Mavi ve beyaz LED’de 3 V kadar ölçülür.' }],
      ['Direnç gerilimi', 'V', g(4) - g(5), 'Direnç', 'Probları direncin <b>iki ucuna</b> değdir.', one(1), 'Pin − LED'],
      see('Çok kısa süre', 'delay 10', 'İlk programı yeniden yükle ama iki <b>delay</b> değerini de <b>10</b> yap.', one(), ['Sürekli yanık görünür', 'Yavaşça yanıp söner', 'Hiç yanmaz'], 'delay değerlerini 10 yaptığını kontrol et.', 1, blink(13, 10, 10)),
      see('LED’i 5 V’a bağla', 'Ters bağlama', 'USB’yi çıkar. LED’i ters çevir: uzun bacak <b>5 V</b> tarafına, kısa bacak dirençle <b>pine</b>. Pini <b>LOW</b> yap.', one(0, { low: 1 }), ['LED yanar', 'LED yanmaz'], 'LED’in yönünü ve 5 V bağlantısını kontrol et.', 1, 'void setup() {\n  pinMode(13, OUTPUT);\n  digitalWrite(13, LOW);\n}\n\nvoid loop() { }'),
    ],
    extra: (m, v) => (m[6] > 0 ? `<span>LED akımı: ${String(Math.round(m[6] * 100) / 100).replace('.', ',')} V / ${v.R} Ω ≈ <b>${Math.round((m[6] / v.R) * 1000)} mA</b>. Pinin sınırı olan 20 mA’in ${m[6] / v.R <= 0.02 ? 'altında' : 'üstünde, direnci büyüt'}.</span>` : ''),
    learn: 'LED GND’ye bağlıysa <b>HIGH</b>, 5 V’a bağlıysa <b>LOW</b> yakar. Çok hızlı yanıp sönen LED’i göz sürekli yanık görür.',
    after: '12 numaralı pine ikinci bir LED bağla. İki LED <b>sırayla</b> yansın.',
  },
  2: {
    title: 'Röle ile Lamba Kumandası', short: 'Röle modülüyle 12 V lamba yakma',
    amac: 'Röle modülünü 8 numaralı pinle çalıştırıp 12 V’luk lambayı açıp kapatmak.',
    malzeme: ['Arduino Uno ve USB kablosu', '5 V’luk 1 kanallı röle modülü', '12 V lamba ve duy', '12 V DC kaynak', 'Bağlantı kabloları', 'Multimetre'],
    warn: 'Bu uygulamada <b class="in">12 V</b> kullanılır. 230 V bağlama. Devreyi USB ve 12 V kapalıyken kur. 12 V’u Uno’nun pinlerine değdirme.',
    start: 'İşe başla', tab: 'Yap', inputs: [['E', 'V', 'V', '12', 'Lambanın kaynak gerilimi']], why: 'Kaynağın çıkışı ve kabloların direnci sonucu biraz değiştirir.',
    rows: (v) => [
      list('Modülü bağla', 'Modül', '<b>VCC</b> ucunu 5V’a, <b>GND</b> ucunu GND’ye, <b>IN</b> ucunu 8 numaralı pine bağla.', () => relayFig(8, 0), [USB, 'VCC, GND ve IN doğru yerde']),
      list('Lambayı bağla', 'Lamba', 'Kaynağın bir ucunu <b>COM</b>’a bağla. <b>NO</b> ucundan lambaya, lambadan kaynağa dön.', () => relayFig(8, 0), ['12 V kaynağı kapalı', 'Lamba COM ve NO üzerinden bağlı', '12 V ile Uno arasında bağlantı yok', OKAY]),
      load(blink('role', 2000, 2000).replace('\nvoid setup', '\nconst byte role = 8;\n\nvoid setup')),
      see('Röleyi dinle', 'Tık sesi', '12 V kaynağı <b>kapalı</b> kalsın. Röleyi dinle.', () => relayFig(8, 0), ['2 saniyede bir tık sesi gelir', 'Ses gelmez'], 'VCC, GND ve IN uçlarını, programdaki pin numarasını kontrol et.'),
      see('Pin HIGH iken lamba', 'HIGH', 'Pin hep <b>HIGH</b> kalsın diye bu programı yükle. 12 V’u aç, lambaya bak.', () => relayFig(8, 0), ['Yanar', 'Söner'], 'Modülün <b>LOW ile çalışan</b> türden olabilir. Bozuk değildir, programda HIGH ile LOW’un yerini değiştir.', 1, 'const byte role = 8;\n\nvoid setup() {\n  pinMode(role, OUTPUT);\n  digitalWrite(role, HIGH);\n}\n\nvoid loop() { }'),
      ['Lamba gerilimi', 'V', v.E, 'Lamba', 'Lamba yanarken uçlarını ölç. Kademe: <b>DCV</b>.', () => relayFig(8, 1), 'Kaynak gerilimi', { tol: [10, 15], exp: 'Beklenen', bad: 'Kaynağın ayarını ve NO, COM vidalarını kontrol et.' }],
      ['1 dakikada kaç kez yandı?', 'N', 15, '1 dakika', '<b>İlk programı</b> yeniden yükle. Lambanın 1 dakikada kaç kez yandığını say.', () => relayFig(8, 0), '60 / 4', { tol: [10, 15], exp: 'Beklenen', lbl: 'Saydığın', ph: 'Sayıyı yaz', bad: 'delay değerlerini kontrol et.' }],
      see('NC ucunu dene', 'NC', 'Enerjiyi kes. NO’daki kabloyu <b>NC</b>’ye al, yeniden çalıştır. Röle <b>çekilince</b> lamba ne yapar?', () => relayFig(8, 0, { nc: 1 }), ['Söner', 'Yanar'], 'Kablo NO’da kalmış olabilir. Röle çekilince NC açılır.'),
    ],
    extra: () => '',
    learn: 'Pin yalnız röleye işaret verir. Lambanın akımı <b>rölenin kontağından</b> geçer, Uno’dan geçmez.',
    after: 'Programın başına <code>int sure = 2000;</code> yaz, iki delay’de de <code>sure</code> kullan. Süreyi tek yerden değiştir.',
  },
  3: {
    title: 'Trafik Lambası', short: 'Üç LED’i sırayla yakma',
    amac: 'Kırmızı, sarı ve yeşil LED’i gerçek trafik lambası sırasıyla yakmak.',
    malzeme: ['Arduino Uno ve USB kablosu', 'Breadboard', 'Kırmızı, sarı, yeşil LED', '3 adet 220 Ω direnç', 'Bağlantı kabloları', 'Saat'],
    warn: SAFE, start: 'İşe başla', tab: 'Yap', inputs: [], why: 'Saati elle başlatıp durdurmak küçük farklar yapar.',
    rows: () => [
      list('Devreyi kur', 'Kurulum', 'Kırmızıyı <b>13</b>’e, sarıyı <b>12</b>’ye, yeşili <b>11</b>’e bağla. Her LED’in kendi direnci olsun.', bb(TL), [USB, 'Her LED’de ayrı 220 Ω var', 'Üç kısa bacak da GND hattında', 'GND hattı Uno’ya bağlı', OKAY]),
      load(S_TRAFIK),
      see('Yanma sırası', 'Sıra', 'LED’leri baştan sona izle.', () => ledFig(TL, { pins: {} }, { ad: AD }), ['Kırmızı, kırmızı ve sarı, yeşil, sarı', 'Kırmızı, yeşil, sarı, kırmızı', 'Üçü birden'], 'Pin numaralarını ve LED’lerin yerini kontrol et.'),
      see('Araçlar ne zaman geçer?', 'Geçiş', 'Hangi LED yanarken araçlar geçer?', () => ledFig(TL, { pins: {} }, { ad: AD }), ['Yeşil', 'Kırmızı', 'Kırmızı ve sarı'], 'Kırmızı ve sarı birlikteyken araç hazırlanır, henüz geçmez.'),
      ['Bir turun süresi', 'T', 8, 'Bir tur', 'Kırmızının yanmasından <b>yeniden kırmızının</b> yanmasına kadar geçen süreyi ölç.', () => ledFig(TL, { pins: { 13: 1 } }, { ad: AD }), '3 + 1 + 3 + 1', { du: 's', tol: [8, 15], exp: 'Beklenen', ph: 'Saniye', bad: 'Programdaki dört delay değerini kontrol et.' }],
      ['Yeşil 6 saniye', 'T', 11, 'Yeşil 6 s', 'Yeşilin süresini <b>6000</b> yap, yükle. Bir turu yeniden ölç.', () => ledFig(TL, { pins: { 11: 1 } }, { ad: AD }), '3 + 1 + 6 + 1', { du: 's', tol: [8, 15], exp: 'Beklenen', ph: 'Saniye', bad: 'Yalnız yeşilden sonraki delay 6000 olmalı.' }],
      see('Bir satırı sil', 'Satır silme', 'İlk <code>digitalWrite(sari, LOW);</code> satırını sil, yükle. Yeşil yanarken ne görürsün?', () => ledFig(TL, { pins: { 11: 1 } }, { ad: AD }), ['Sarı da yanık kalır', 'Sarı söner', 'Hiçbiri yanmaz'], 'Yeşilden hemen önceki satırı sildiğini kontrol et.'),
    ],
    extra: () => '',
    learn: 'Pin, yeni bir komut gelene kadar <b>son hâlinde</b> kalır. Bu yüzden yanan LED’i söndüren satır da yazılır.',
    after: 'Yayalar için iki LED daha ekle. Araçlara kırmızı yanınca yayalara yeşil yansın.',
  },
  4: {
    title: 'Kara Şimşek', short: '8 LED’i for döngüsüyle sırayla yakma',
    amac: 'Sekiz LED’i döngüyle sırayla yakıp ışığı ileri geri yürütmek.',
    malzeme: ['Arduino Uno ve USB kablosu', 'Breadboard', '8 adet LED', '8 adet 220 Ω direnç', 'Bağlantı kabloları', 'Saat'],
    warn: SAFE, start: 'İşe başla', tab: 'Yap', inputs: [], why: 'Saati elle başlatıp durdurmak küçük farklar yapar.',
    rows: () => [
      list('Devreyi kur', 'Kurulum', '<b>2’den 9’a</b> kadar her pine bir direnç ve bir LED bağla. 0 ve 1’i boş bırak.', () => ledFig(L8, { pins: {} }), [USB, 'LED’ler pin sırasına göre dizili', 'Her LED’in kendi direnci var', 'Kısa bacaklar ortak GND hattında', OKAY]),
      load(S_KARA),
      see('Işığın hareketi', 'Hareket', 'LED’leri izle.', () => ledFig(L8, { pins: { 5: 1 } }), ['Gidip geri döner', 'Hep aynı yöne gider', 'Hepsi birden yanar'], 'İkinci for döngüsünü kontrol et: <code>i = 8; i &gt;= 3; i--</code>'),
      ['10 gidiş dönüş', 'T', 14, '10 tur', '2 numaradaki LED’in yanmasından başla. <b>10 gidiş dönüşün</b> süresini ölç.', () => ledFig(L8, { pins: { 2: 1 } }), '14 × 0,1 × 10', { du: 's', tol: [8, 15], exp: 'Beklenen', ph: 'Saniye', bad: 'sure değişkeni 100 mü? Turları doğru saydın mı?' }],
      ['sure = 50 iken', 'T', 7, 'sure 50', '<b>sure</b> değişkenini 50 yap, yükle. Yine 10 gidiş dönüşü ölç.', () => ledFig(L8, { pins: { 2: 1 } }), '14 × 0,05 × 10', { du: 's', tol: [10, 18], exp: 'Beklenen', ph: 'Saniye', bad: 'Yalnız en üstteki sure satırını değiştir.' }],
      see('Koşulu değiştir', 'i < 9', '<code>loop</code> içindeki <b>ilk</b> for’da <code>i &lt;= 9</code> yerine <code>i &lt; 9</code> yaz, yükle. Ne değişti?', () => ledFig(L8, { pins: { 8: 1 } }), ['9 numaradaki LED yanmaz', '2 numaradaki LED yanmaz', 'Hiçbir şey değişmez'], 'setup içindeki for değil, loop içindeki ilk for değişmeli.'),
    ],
    extra: (m) => (m[3] > 0 && m[4] > 0 ? `<span>Süre <b>${String(Math.round((m[3] / m[4]) * 10) / 10).replace('.', ',')}</b> kat kısaldı. <b>sure</b> yarıya inince yaklaşık 2 kat olmalı.</span>` : ''),
    learn: 'Işık bir turda <b>14 adım</b> atar: 8 ileri, 6 geri. Uçtaki LED’ler dönüşte ikinci kez yakılmaz.',
    after: 'LED’ler uçlardan ortaya doğru ikişer ikişer yansın. İpucu: <code>i</code> ile birlikte <code>11 - i</code> pinini de yak.',
  },
  5: {
    title: 'Yedi Segment Gösterge', short: '0’dan 9’a sayan gösterge',
    amac: 'Ortak katotlu yedi segment göstergeyi bağlayıp 0’dan 9’a saydırmak.',
    malzeme: ['Arduino Uno ve USB kablosu', 'Breadboard', 'Ortak katotlu 7 segment gösterge', '7 adet 330 Ω direnç', 'Bağlantı kabloları', 'Multimetre', 'Saat'],
    warn: SAFE, start: 'İşe başla', tab: 'Yap', inputs: [['R', 'R', 'Ω', '330', 'Segment dirençleri', 'Ω']], why: 'Saati elle başlatmak ve segmentlerin kendi gerilimi sonucu biraz değiştirir.',
    rows: () => [
      see('Göstergeyi tanı', 'Tür', 'Multimetreyi <b>diyot</b> kademesine al. Siyah probu ortadaki uca, kırmızı probu <b>a</b> ucuna değdir. Segment yanıyor mu?', () => segPin(), ['Soluk yanar', 'Yanmaz'], 'Probların yerini değiştir. O zaman yanıyorsa gösterge ortak anotludur, bu devreye uymaz.'),
      list('Devreyi kur', 'Kurulum', '<b>a</b>’yı 2’ye, <b>b</b>’yi 3’e … <b>g</b>’yi 8’e, her birini kendi direnciyle bağla. Ortak ucu GND’ye bağla.', () => segFig(null), [USB, 'Her segmentin ayrı direnci var', 'a–g sırası 2–8 sırasıyla aynı', 'Ortak uç GND’de', OKAY]),
      load(S_SEG),
      see('Rakamlar', 'Sayma', 'Göstergeyi izle.', () => segFig(SEG[3]), ['0’dan 9’a sayar', 'Bazı rakamlar bozuk', 'Hiç yanmaz'], 'Hiç yanmıyorsa ortak uca bak. Rakamlar bozuksa iki segment yer değiştirmiştir, a’dan g’ye tek tek kontrol et.'),
      ['0’dan yeniden 0’a', 'T', 10, 'Bir tur', '0 görününce saati başlat, <b>yeniden 0</b> görününce durdur.', () => segFig(SEG[0]), '10 × 1', { du: 's', tol: [6, 12], exp: 'Beklenen', ph: 'Saniye', bad: 'delay değerleri 1000 olmalı.' }],
      see('Hangi segment kapalı?', '8 ve 9', '8 ile 9’u karşılaştır. 9’da sönük olan segment hangisi?', () => segPin(), ['e', 'b', 'g'], '9 görünürken alt sol segmente bak.'),
      ['Direnç gerilimi', 'V', 3, 'Direnç', '<code>loop</code> içini silip yalnız <code>goster(1, 1, 1, 1, 1, 1, 1);</code> yaz, yükle. Bir direncin <b>iki ucunu</b> ölç. Kademe: <b>DCV</b>.', () => segFig(SEG[8]), '', { range: [2.4, 3.6], far: 'Probların direncin iki ucunda olduğunu kontrol et.' }],
    ],
    extra: (m, v) => (m[6] > 0 ? `<span>Bir segmentin akımı: ${String(Math.round(m[6] * 100) / 100).replace('.', ',')} V / ${v.R} Ω ≈ <b>${Math.round((m[6] / v.R) * 1000)} mA</b>. 8 yazınca 7 segment yanar, toplam ≈ <b>${Math.round((m[6] / v.R) * 7000)} mA</b>.</span>` : ''),
    learn: 'Rakam, hangi segmentlerin yandığıyla oluşur. <b>goster</b> fonksiyonu sayesinde her rakam tek satırda yazılır.',
    after: 'Sayacı 9’dan 0’a <b>geri</b> saydır.',
  },
  6: {
    title: 'Buton ile Dijital Giriş', short: 'Pull-up ve pull-down bağlantı',
    amac: 'Butonu iki ayrı yolla bağlayıp LED’i butonla yakmak.',
    malzeme: ['Arduino Uno ve USB kablosu', 'Breadboard', 'Buton', 'LED ve 220 Ω direnç', '10 kΩ direnç', 'Bağlantı kabloları', 'Multimetre'],
    warn: SAFE, start: 'İşe başla', tab: 'Yap', inputs: [], why: 'USB’nin gerilimi 5 V’tan biraz farklı olabilir.',
    rows: () => [
      list('Pull-up: kur', 'Kurulum 1', 'Butonu <b>2 ile GND</b> arasına bağla. Direnç gerekmez, kartın içindeki kullanılır.', () => btnFig('up', 0, undefined), [USB, 'Butonun çapraz iki bacağı kullanıldı', 'LED 13’e 220 Ω ile bağlı', OKAY]),
      load(S_UP),
      see('Butona bas', 'Basılı', 'Butona <b>basılı tut</b>.', () => btnFig('up', 1, null, { gizli: 1 }), ['LED yanar', 'LED sönük'], 'Butonun bacaklarını ve GND’yi kontrol et. Hiç değişmiyorsa çapraz bacakları kullan.'),
      see('Butonu bırak', 'Bırakıldı', 'Elini çek.', () => btnFig('up', 0, null, { gizli: 1 }), ['LED söner', 'LED yanık kalır'], 'LED hep yanıyorsa butonun karşılıklı (hep bağlı) iki bacağını kullanmış olabilirsin.'),
      ['Pin gerilimi, bırakılmış', 'V', 5, 'Bırakılmış', '<b>2 ile GND</b> arasını ölç, butona basma. Kademe: <b>DCV</b>.', () => btnFig('up', 0, null, { gizli: 1 }), '', { range: [4.5, 5.25], far: 'Programda INPUT_PULLUP yazıyor mu?' }],
      see('Pin gerilimi, basılı', 'Basılı V', 'Probları çekme, butona bas. Kaç volt görüyorsun?', () => btnFig('up', 1, null, { gizli: 1 }), ['0 V’a yakın', '5 V’a yakın'], 'Basınca pin GND’ye bağlanmalı. Butonun GND ucunu kontrol et.'),
      list('Pull-down: kur', 'Kurulum 2', 'USB’yi çıkar. Butonu <b>2 ile 5 V</b> arasına al. <b>2 ile GND</b> arasına 10 kΩ bağla.', () => btnFig('down', 0, undefined), [USB, 'Buton 5 V ile 2 arasında', '10 kΩ, 2 ile GND arasında', OKAY]),
      load(S_DOWN),
      see('Butona bas', 'Pull-down', 'Butona bas, sonra bırak.', () => btnFig('down', 1, null, { gizli: 1 }), ['Basınca yanar, bırakınca söner', 'Basınca söner, bırakınca yanar'], 'Yeni programı yüklediğini kontrol et: koşulda HIGH yazmalı.'),
      see('Tek satırlık program', 'Tek satır', 'loop içini silip bu satırı yaz, yükle. Sonuç değişti mi?', () => btnFig('down', 1, null, { gizli: 1 }), ['Aynı işi yapar', 'Çalışmaz'], 'Satırı ve noktalı virgülü kontrol et.', 1, 'void setup() {\n  pinMode(2, INPUT);\n  pinMode(13, OUTPUT);\n}\n\nvoid loop() {\n  digitalWrite(13, digitalRead(2));\n}'),
    ],
    extra: () => '',
    learn: 'Pull-up bağlantıda basılı buton <b>LOW</b>, pull-down bağlantıda <b>HIGH</b> okunur. Direnç, buton bırakılınca pini boşta bırakmamak içindir.',
    after: 'Butona her basışta LED durum değiştirsin: bas yak, bas söndür.',
  },
  7: {
    title: 'Reed Röle ile Kapı Kontrolü', short: 'Mıknatıs yaklaşınca LED yakma',
    amac: 'Reed röle modülüyle mıknatısın yaklaştığını algılamak.',
    malzeme: ['Arduino Uno ve USB kablosu', 'Reed röle modülü', 'Mıknatıs', 'LED ve 220 Ω direnç', 'Bağlantı kabloları', 'Cetvel'],
    warn: SAFE + ' Mıknatısı telefon, kart ve saatten uzak tut.', start: 'İşe başla', tab: 'Yap', inputs: [], why: 'Algılama uzaklığı mıknatısın gücüne ve duruşuna bağlıdır.',
    rows: () => [
      list('Devreyi kur', 'Kurulum', 'Modülün <b>VCC</b> ucunu 5V’a, <b>GND</b> ucunu GND’ye, <b>D0</b> ucunu 2 numaralı pine bağla. LED 13’te kalsın.', () => reedFig(0, { yaz: 0 }), [USB, 'VCC, GND ve D0 doğru yerde', 'LED 13’e 220 Ω ile bağlı', OKAY]),
      load('const byte reed = 2;\nconst byte led = 13;\n\nvoid setup() {\n  pinMode(reed, INPUT);\n  pinMode(led, OUTPUT);\n}\n\nvoid loop() {\n  int durum = digitalRead(reed);\n  digitalWrite(led, durum);\n}'),
      see('Mıknatıs uzak', 'Uzak', 'Mıknatısı <b>20 cm</b> uzağa koy.', () => reedFig(0), ['LED sönük', 'LED yanık'], 'Modülün tersine çalışıyor olabilir, bozuk değildir. Programda <code>digitalWrite(led, !durum);</code> yaz ve sürdür.'),
      see('Mıknatıs yakın', 'Yakın', 'Mıknatısı cam tüpe yaklaştır.', () => reedFig(1), ['LED yanar', 'LED sönük kalır'], 'Mıknatısı tüpün boyuna çevir, biraz daha yaklaştır. Modülde ayar vidası varsa yavaşça çevir.'),
      ['Algılama uzaklığı', 'Z', 15, 'Uzaklık', 'Mıknatısı yavaşça yaklaştır. LED <b>yandığı anda</b> aradaki uzaklığı ölç.', () => reedFig(1, { yaz: 0 }), '', { free: 1, lbl: 'Uzaklık', ph: 'mm' }],
      see('Kapı açık uyarısı', 'Uyarı', 'Kapı kapalıyken mıknatıs yakındır. Kapı <b>açılınca</b> LED yansın istiyoruz. Programda ne değişir?', () => reedFig(0), ['durum değil !durum yazılır', 'pinMode OUTPUT yapılır', 'delay eklenir'], '! işareti doğruyu yanlış, yanlışı doğru yapar.'),
      see('Değişikliği dene', 'Deneme', 'Satırı değiştir, yükle. Mıknatısı <b>uzaklaştır</b>.', () => reedFig(0), ['LED yanar', 'LED söner'], 'Programın yüklendiğini kontrol et. Daha önce ! eklediysen bu kez kaldırman gerekir.'),
    ],
    extra: (m) => (m[4] > 0 ? `<span>Mıknatısı yaklaşık <b>${Math.round(m[4])} mm</b> uzakta algıladı. Kapıya takarken aralık bundan küçük olmalı.</span>` : ''),
    learn: 'Reed röle <b>dokunmadan</b> algılar. Çıkışın HIGH mı LOW mu verdiği modüle göre değişir, önce denenir.',
    after: 'LED yerine <b>buzzer</b> bağla, kapı açılınca ses versin.',
  },
  8: {
    title: 'Optokuplör ile Yalıtılmış Giriş', short: 'Ayrı kaynaklı devreden bilgi alma',
    amac: '9 V’luk ayrı bir devredeki butonu, Uno’ya elektriksel bağlantı kurmadan okumak.',
    malzeme: ['Arduino Uno ve USB kablosu', 'Breadboard', 'PC817 optokuplör', '9 V pil', 'Buton', '1 kΩ direnç', 'LED ve 220 Ω direnç', 'Bağlantı kabloları', 'Multimetre'],
    warn: SAFE + ' Pilin hiçbir ucunu Uno’ya bağlama. Bu devreye <b class="in">230 V bağlanmaz</b>.', start: 'İşe başla', tab: 'Yap',
    inputs: [['E', 'V', 'V', '9', 'Pil gerilimi (ölç)'], ['R', 'R', 'kΩ', '1', 'Seri direnç']], why: 'Pil kullandıkça gerilimi düşer.',
    rows: (v, g) => [
      list('Pil tarafını kur', 'Pil tarafı', 'Pilin artısını buton ve 1 kΩ üzerinden <b>1</b> numaralı uca, eksisini <b>2</b> numaralı uca bağla.', () => optoFig(0, { gizli: 1 }), [USB, 'Üstündeki nokta 1 numaralı ucu gösteriyor', '1 kΩ seri bağlı']),
      list('Uno tarafını kur', 'Uno tarafı', '<b>4</b> numaralı ucu 2 numaralı pine, <b>3</b> numaralı ucu GND’ye bağla. LED 13’te kalsın.', () => optoFig(0, { gizli: 1 }), ['4 numaralı uç pin 2’de', '3 numaralı uç GND’de', 'Pilin eksisi Uno’nun GND’sine bağlı değil', OKAY]),
      see('Yalıtımı ölç', 'Yalıtım', 'USB takılı değilken multimetreyi <b>sürekliliğe</b> al. Pilin eksisi ile Uno’nun GND’si arasına bak.', () => optoFig(0, { gizli: 1 }), ['Ses gelmez', 'Ses gelir'], 'İki devre birbirine bağlanmış. Ortak kabloyu bul, çıkar.'),
      load(S_UP),
      see('Butona bas', 'Basılı', 'Pil tarafındaki butona bas.', () => optoFig(1, { gizli: 1 }), ['LED yanar', 'LED sönük'], 'Optokuplörün yönünü, pilin artı ve eksisini kontrol et.'),
      see('Butonu bırak', 'Bırakıldı', 'Elini çek.', () => optoFig(0, { gizli: 1 }), ['LED söner', 'LED yanık kalır'], '3 ve 4 numaralı uçlar birbirine değiyor olabilir.'),
      ['Optokuplörün LED gerilimi', 'V', 1.2, '1 – 2 arası', 'Butona basılı tut. <b>1 ile 2</b> arasını ölç. Kademe: <b>DCV</b>.', () => optoFig(1, { gizli: 1 }), '', { range: [1, 1.4], far: '9 V ölçüyorsan uçlar ters ya da kopuktur.' }],
      ['Direnç gerilimi', 'V', v.E - g(6), '1 kΩ', 'Butona basılı tut. 1 kΩ’un <b>iki ucunu</b> ölç.', () => optoFig(1, { gizli: 1 }), 'Pil − 1,2', { tol: [8, 15] }],
    ],
    extra: (m, v) => (m[7] > 0 ? `<span>Optokuplörün LED’inden geçen akım: ${String(Math.round(m[7] * 100) / 100).replace('.', ',')} V / ${v.R / 1000} kΩ ≈ <b>${Math.round((m[7] / v.R) * 1000)} mA</b>.</span>` : ''),
    learn: 'Buton ile Uno arasında <b>kablo yok</b>, işareti ışık taşıyor. Buton tarafında yüksek gerilim oluşsa bile Uno korunur.',
    after: 'Pil yerine 12 V kaynak kullan. Akım aynı kalsın diye direnç kaç Ω olmalı?',
  },
};
