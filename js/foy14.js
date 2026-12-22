// 11. sınıf 1. birim, Uygulama 14–16: tutucu, ikiye bölme, otomatik sayıcı
import { list, see } from './foy11.js';
import { genis } from './bb-genis.js';
import { TUT, BOL, SAY } from './bb-parca.js';
import { tutSema, bolSema, QD } from './topics-flip.js';
import { zincir90 } from './topics-sayici.js';
import { pic, line, INK } from './topics-solder.js';
import { tw } from './topics-sim.js';

const OK2 = 'Öğretmenim kontrol etti', V5 = '+5\u00a0V';
const karma = (r, k) => { const o = [...r[6]], d = o.shift(); o.splice(k, 0, d); r[6] = o; r[2] = k + 1; return r; };
const uyari = (ek) => `Devreyi <b class="in">enerji yokken</b> kur. Kaynağı önce <b class="in">5\u00a0V’a</b> ayarla, sonra bağla. ${ek}`;
const T = (i, i0 = i, x = {}) => () => genis(TUT, { i, i0, ...x });
const tut = (x = {}) => () => tutSema({ no: 1, ...x });

/* ===================== 14 ===================== */
export const FOY14 = {
  title: 'Bas, Aklında Tutsun', short: '7400 ile SR tutucu, iki buton',
  amac: 'İki VE DEĞİL KAPISI ile bir tutucu kurmak, buton bırakıldıktan sonra bilginin saklandığını görmek.',
  malzeme: ['7400 entegresi', '5 V güç kaynağı', 'Breadboard', '2 tane dört bacaklı buton', '2 tane LED', '2 tane 330 Ω direnç', '2 tane 10 kΩ direnç', 'Multimetre', 'Bağlantı kabloları'],
  warn: uyari('14 ve 7 numaralı bacakları <b class="in">karıştırma</b>, entegre bozulur.'),
  start: 'İşe başla', tab: 'Yap', inputs: [], why: 'Çıkış gerilimi entegrenin ailesine ve LED’in çektiği akıma göre değişir. 74HC’de daha yüksek, 74LS’de daha düşük çıkar.',
  rows: () => [
    list('Entegreyi tak ve besle', 'Besleme', '7400’ü oluğun üstüne, <b>çentik solda</b> tak. <b>14.</b> bacak +5 V’a, <b>7.</b> bacak GND’ye gider.', T(1, 0), ['Kaynak kapalı', 'Çentik solda', '14. bacak +5 V hattında', '7. bacak GND hattında', 'Üst ve alt hatlar birleşik']),
    list('Butonları tak', 'Butonlar', 'İki butonu da <b>oluğun üstüne</b> tak. Sol bacak GND’ye gider. Sağ bacaktan +5 V’a <b>10 kΩ</b> direnç bağla. Direnç, buton boştayken girişi 1’de tutar.', T(2), ['Butonlar oluğun üstünde', 'Sol bacaklar GND’de', '10 kΩ dirençler sağ bacak ile +5 V arasında']),
    list('Butonları kapılara bağla', 'Girişler', '<b>S</b> butonu 7400’ün <b>1.</b> bacağına, <b>R</b> butonu <b>5.</b> bacağına gider.', T(3), ['S, 1. bacakta', 'R, 5. bacakta']),
    list('Çapraz bağı kur', 'Çapraz bağ', 'Bilgiyi saklayan kablolar bunlardır. <b>3.</b> bacağı <b>4.</b> bacağa, <b>6.</b> bacağı <b>2.</b> bacağa bağla.', T(4), ['3 ile 4 bağlı', '6 ile 2 bağlı']),
    list('LED’leri bağla', 'Çıkışlar', `3. bacak <b>Q</b>, 6. bacak <b>${QD}</b> çıkışıdır. İkisine de 330 Ω dirençle LED bağla. Kısa bacaklar GND’ye gider.`, T(5), ['Q LED’i 3. bacaktan', 'Q’nun tersi 6. bacaktan', 'Kısa bacaklar GND’de', OK2]),
    karma(see('S’ye bas ve bırak', 'S’den sonra', 'Kaynağı aç. <b>S</b> butonuna bas, sonra <b>bırak</b>. Q LED’i ne yapıyor?', tut(), ['Yanık kalır', 'Bırakınca söner', 'Hiç yanmaz'], 'Bırakınca sönüyorsa çapraz bağ eksiktir. 3–4 ve 6–2 kablolarına bak.'), 1),
    karma(see('S’ye yeniden bas', 'İkinci basış', 'Q yanıkken <b>S</b>’ye bir daha bas ve bırak. Q değişti mi?', tut(), ['Değişmez', 'Söner'], 'S yalnız kurar. Sönüyorsa R kablosu yanlış yerdedir.'), 1),
    karma(see('R’ye bas ve bırak', 'R’den sonra', '<b>R</b> butonuna bas, sonra bırak. LED’ler nasıl?', tut(), ['Q söner, tersi yanar', 'İkisi de yanar', 'Hiçbir şey değişmez'], 'R’nin 5. bacağa, 10 kΩ direncin +5 V’a gittiğini kontrol et.'), 1),
    karma(see('İkisine birden bas', 'Yasak durum', 'İki butona <b>birden</b> basılı tut. LED’ler nasıl?', tut(), ['İkisi de yanar', 'Yalnız Q yanar', 'İkisi de söner'], 'İki girişe de 0 gelince iki VE DEĞİL KAPISI da 1 verir.'), 2),
    ['Q’nun gerilimi', 'V', 3.4, 'Q = 1', 'S’ye bas ve bırak. <b>7400’ün 3. bacağı</b> ile GND arasını ölç. Kademe: <b>DCV, 20 V</b>.', tut(), '', { range: [2.2, 5.2], far: 'Q LED’inin yandığından ve siyah probun GND’de olduğundan emin ol.' }],
  ],
  learn: 'Kapıların çıkışını birbirinin girişine bağlayınca devre <b>son komutu saklar</b>. Bu, 1 bitlik bellektir.',
  after: 'Kaynağı kapatıp aç. Tutucu hangi durumda başlıyor? Birkaç kez dene. Başlangıç belli olmadığı için devreler açılışta sıfırlanır.',
  end: 'Kaynağı kapat. <b class="in">Devreyi sökme</b>, Uygulama 15’te kullanacaksın.',
};

/* ===================== 15 ===================== */
const B = BOL(0), BH = BOL(1), b15 = (i, i0 = i, x = {}) => () => genis(B, { i, i0, kay: 1, soluk: 4, ...x });
const sem15 = () => bolSema(undefined, { no: 1 });
export const FOY15 = {
  title: 'Her Basışta Değişsin', short: '7474 ile ikiye bölme, buton sıçraması',
  amac: 'D flip-flop ile her basışta yanan ya da sönen LED yapmak, buton sıçramasının etkisini görmek.',
  malzeme: ['Uygulama 14’ün devresi', '7474 entegresi', 'LED', '330 Ω direnç', 'Bağlantı kabloları'],
  warn: uyari('7474’ün <b class="in">1.</b> ve <b class="in">4.</b> bacağını boş bırakma, +5\u00a0V’a bağla.'),
  start: 'İşe başla', tab: 'Yap', inputs: [], why: '',
  rows: () => [
    list('Tutucuyu hazırla', 'Tutucu', 'Uygulama 14’ün devresi kurulu kalsın. Yer açmak için <b>iki LED’i</b> ve dirençlerini çıkar.', () => genis(B, { i: 4, i0: 99, kay: 1 }), ['Kaynak kapalı', 'Butonlar ve 7400 yerinde', 'LED’ler çıkarıldı', 'Çapraz bağ yerinde']),
    list('7474’ü tak ve besle', 'Besleme', '7474’ü 7400’ün sağına tak. <b>14.</b> bacak +5 V’a, <b>7.</b> bacak GND’ye gider. <b>1.</b> ve <b>4.</b> bacağı da +5 V’a bağla.', b15(5, 5, { win: [8, 31] }), ['14. bacak +5 V’ta', '7. bacak GND’de', '1. bacak (CLR) +5 V’ta', '4. bacak (PR) +5 V’ta']),
    list('D ve saat', 'D ve CLK', `<b>6.</b> bacağı (${QD}) <b>2.</b> bacağa (D) bağla. Tutucunun çıkışını, yani 7400’ün <b>3.</b> bacağını 7474’ün <b>3.</b> bacağına (CLK) götür.`, b15(6, 6, { win: [8, 31] }), ['7474: 6 ile 2 bağlı', '7400 / 3 ile 7474 / 3 bağlı']),
    list('LED’i bağla', 'Q', '7474’ün <b>5.</b> bacağından 330 Ω dirence, dirençten LED’in uzun bacağına git. Kısa bacak GND’ye.', b15(7, 7, { win: [8, 31] }), ['Direnç 5. bacakta', 'LED’in kısa bacağı GND’de', OK2]),
    karma(see('İlk basış', '1. darbe', 'Kaynağı aç. Önce <b>R</b>’ye bas ve bırak, LED’in durumuna bak. Sonra <b>S</b>’ye bas ve bırak. LED ne yaptı?', sem15, ['Değişti', 'Değişmedi'], '1. ve 4. bacak +5 V’ta mı? 6 ile 2 bağlı mı? R’ye basmadan yeni darbe oluşmaz.'), 1),
    karma(see('İkinci basış', '2. darbe', 'Yeniden <b>R</b>, sonra <b>S</b>. LED ne yaptı?', sem15, ['Eski durumuna döndü', 'Aynı kaldı'], 'D ile Q’nun tersi arasındaki kabloyu kontrol et.'), 0),
    karma(see('Say', '6 darbe', 'R ve S’ye sırayla basarak <b>6 darbe</b> ver. LED kaç kez <b>yandı</b>?', sem15, ['3', '6', '2'], 'Flip-flop ikiye böler: 6 / 2 = 3. Farklı çıktıysa her S’den önce R’ye bastığından emin ol.'), 2),
    list('Tutucuyu devreden çıkar', 'Doğrudan buton', 'Kaynağı kapat. Saat kablosunun 7400’deki ucunu <b>3.</b> bacaktan <b>1.</b> bacağa al. Artık S butonu saate doğrudan bağlı.', () => genis(BH, { i: 7, i0: 99, kay: 1, win: [1, 24] }), ['Kablo 7400’ün 1. bacağında', 'Öbür uç 7474’ün 3. bacağında']),
    see('Sıçramayı gör', '10 basış', 'Kaynağı aç. Yalnız <b>S</b>’ye 10 kez bas ve bırak. LED her seferinde değişti mi?', sem15, ['Bazen değişmedi', 'Her seferinde değişti'], 'Butonun iyi olabilir, bu da doğru bir sonuçtur. Daha hızlı ve hafif basarak yeniden dene.'),
    list('Eski hâline getir', 'Tutucu geri', 'Kaynağı kapat. Kabloyu yeniden 7400’ün <b>3.</b> bacağına tak.', b15(7, 99), ['Kablo yeniden 3. bacakta', OK2]),
  ],
  learn: 'D’ye kendi tersi bağlanan flip-flop <b>ikiye böler</b>. Tutucu, butonun titremesini temizler ve her basışta <b>tek darbe</b> verir.',
  after: '7474’ün ikinci flip-flop’unu da kur: 8 ile 12’yi bağla, 5. bacağı 11’e götür, 10 ve 13’ü +5 V’a bağla. 9. bacaktaki LED kaç darbede bir yanar?',
  end: 'Kaynağı kapat, devreyi sök. Entegreleri iki ucundan <b class="in">eşit</b> kaldırarak çıkar.',
};

/* ===================== 16 ===================== */
const Y = SAY(), s16 = (i, i0, win, x = {}) => () => genis(Y, { i, i0, win, kay: 1, ...x }), Z = () => zincir90(undefined, { no: 1 });
const sem555 = () => {
  const n = (x, y, t, a) => tw(x, y, t, 12, '#1c8a4c', a), R = (x, y, t) => `<rect x="${x - 8}" y="${y}" width="16" height="32" rx="3" fill="#fff" stroke="${INK}" stroke-width="2.4"/>${tw(x + 13, y + 21, t, 14, INK, 'start')}`;
  return pic(320, 232, `${line('M40 14H262M60 14V30M60 62V96M60 128V176M60 80H146M60 152H146M104 152V122H146M60 200V216M40 216H262M176 14V44M206 14V44M190 172V216M230 108H262', INK, 2.8)}${tw(34, 19, '+5 V', 13, '#d32f2f', 'end')}${tw(34, 221, 'GND', 13, INK, 'end')}${R(60, 30, '10 kΩ')}${R(60, 96, '68 kΩ')}${line('M46 176H74M46 184H74', INK, 3.4)}${line('M60 184V200', INK, 2.8)}${tw(80, 188, '10 µF', 14, INK, 'start')}${tw(42, 172, '+', 15, INK)}<rect x="146" y="44" width="84" height="128" rx="5" fill="#fff" stroke="${INK}" stroke-width="2.8"/>${tw(188, 114, '555', 17, INK)}${n(141, 75, 7, 'end')}${n(141, 117, 6, 'end')}${n(141, 147, 2, 'end')}${n(171, 39, 8, 'end')}${n(211, 39, 4, 'start')}${n(196, 186, 1, 'start')}${n(235, 102, 3, 'start')}${tw(268, 113, 'Darbe', 14, '#1f62a8', 'start')}<circle cx="60" cy="80" r="3.6" fill="${INK}"/><circle cx="60" cy="152" r="3.6" fill="${INK}"/><circle cx="104" cy="152" r="3.6" fill="${INK}"/>`, '555 darbe üreteci şeması');
};
export const FOY16 = {
  title: 'Otomatik Sayıcı', short: '555, 7490 ve 7447 ile 0’dan 9’a sayma',
  amac: '555’in ürettiği darbeleri 7490 ile saymak ve sonucu göstergede okumak.',
  malzeme: ['Uygulama 13’ün devresi (7447 ve gösterge)', '7490 entegresi', '555 entegresi', '5 V güç kaynağı', '10 kΩ ve 68 kΩ direnç', '10 µF kondansatör', 'LED ve 330 Ω direnç', 'Süreölçer (telefon olur)', 'Bağlantı kabloları'],
  warn: uyari('7490’ın besleme bacakları <b class="in">5 ve 10</b>’dur. 555’inki <b class="in">8 ve 1</b>, 7447’ninki <b class="in">16 ve 8</b>’dir. Her entegreyi ayrı kontrol et.'),
  start: 'İşe başla', tab: 'Yap', inputs: [], why: 'Elektrolitik kondansatörün gerçek değeri etiketinden %20 kadar farklı olabilir. Süre de bu oranda değişir.',
  rows: () => [
    list('Göstergeyi hazırla', 'Başlangıç', 'Uygulama 13’ün devresinden <b>dört anahtarı</b> ve giriş kablolarını sök. 7447 ile gösterge kalsın. 7447’nin solunda en az <b>24 sütun</b> boş olsun.', s16(0, 99, [22, 41]), ['Kaynak kapalı', 'Anahtarlar söküldü', '3. ve 5. bacak +5 V’ta', '7447 besleniyor']),
    list('7490’ı tak ve besle', '7490 besleme', '7490’ı 7447’nin soluna tak. <b>5.</b> bacak +5 V’a, <b>10.</b> bacak GND’ye gider. <b>2, 3, 6</b> ve <b>7.</b> bacaklar da GND’ye bağlanır.', s16(1, 1, [9, 30]), ['5. bacak +5 V’ta', '10. bacak GND’de', '2 ve 3 GND’de', '6 ve 7 GND’de']),
    list('Çıkışları 7447’ye bağla', 'Dört kablo', '7490’ın çıkışları, anahtarların yerine 7447’nin girişlerine gider.', s16(2, 2, [9, 32]), ['12 → 7447 / 7 (1)', '9 → 7447 / 1 (2)', '8 → 7447 / 2 (4)', '11 → 7447 / 6 (8)']),
    list('Ara kabloyu tak', '12 ile 1', '7490’ın <b>12.</b> bacağını <b>1.</b> bacağına bağla. Bu kablo olmazsa sayıcı 0’dan 9’a saymaz.', s16(3, 3, [9, 30]), ['12 ile 1 bağlı']),
    list('555’i kur', 'Darbe üreteci', '555’i en sola tak. Kablo ve parçaları şekildeki gibi yerleştir. Kondansatörün <b>+</b> bacağı 2. ve 6. bacakla aynı hatta olsun.', s16(4, 4, [1, 19]), ['8 ve 4 +5 V’ta', '1 GND’de', '10 kΩ: 7 ile +5 V arası', '68 kΩ: 7 ile 6 arası', '2 ile 6 bağlı', 'Kondansatörün − bacağı GND’de']),
    list('Darbeyi bağla', 'Saat', '555’in <b>3.</b> bacağını LED’e ve 7490’ın <b>14.</b> bacağına götür. LED her darbede yanıp söner.', s16(5, 5, [1, 19]), ['3. bacak LED direncinde', '3. bacak 7490 / 14’te', 'LED’in kısa bacağı GND’de', OK2]),
    karma(see('Darbe LED’i', '555', 'Kaynağı aç. 555’in LED’i ne yapıyor?', sem555, ['Yanıp sönüyor', 'Sürekli yanıyor', 'Hiç yanmıyor'], '2 ile 6 bağlı mı? 4. bacak +5 V’ta mı? Kondansatörün yönüne bak.'), 1),
    karma(see('Sayma', '9’dan sonra', 'Göstergeyi izle. <b>9</b>’dan sonra ne geliyor?', Z, ['0', '10', 'Gösterge söner'], 'Saymıyorsa 2, 3, 6 ve 7’nin GND’de, 12 ile 1’in bağlı olduğuna bak. Sıra karışıksa çıkış kablolarını kontrol et.'), 1),
    karma(see('Hangi kenar?', 'Kenar', 'Rakam, 555’in LED’i <b>yanınca</b> mı, <b>sönünce</b> mi değişiyor?', Z, ['Sönünce', 'Yanınca'], '7490 düşen kenarda çalışır. LED sönerken 555’in çıkışı 1’den 0’a düşer.'), 1),
    ['10 darbenin süresi', 'T', 10.1, '0’dan 0’a', 'Gösterge <b>0</b> olunca süreölçeri başlat, yeniden <b>0</b> olunca durdur.', Z, '', { du: 's', range: [7.5, 13.5], far: 'Dirençlerin 10 kΩ ve 68 kΩ, kondansatörün 10 µF olduğunu kontrol et.' }],
    karma(see('Sıfırla', 'R0 = 1', '7490’ın <b>2.</b> ve <b>3.</b> bacağını GND’ye götüren kabloyu <b>+5 V</b>’a al. Gösterge ne yapıyor?', () => genis(SAY({ sifir: 1 }), { i: 5, i0: 99, win: [9, 32], kay: 1 }), ['0’da bekliyor', 'Saymaya devam ediyor', '9’da bekliyor'], '9’da bekliyorsa 6 ve 7’nin kablosunu taşımışsındır.'), 0),
  ],
  extra: (m) => (m[9] > 0 ? `<span>Bir darbe: ${String(Math.round(m[9] * 10) / 10).replace('.', ',')} s / 10 ≈ <b>${String(Math.round(m[9] * 10) / 100).replace('.', ',')} s</b>. Hesaplanan süre: 0,69 × (10 kΩ + 2 × 68 kΩ) × 10 µF ≈ <b>1 s</b>.</span>` : ''),
  learn: 'Üç entegrenin üç ayrı işi var: <b>555 darbe üretir</b>, <b>7490 sayar</b>, <b>7447 rakama çevirir</b>.',
  after: 'Kaynağı kapat, 68 kΩ yerine 10 kΩ tak. Sayma ne kadar hızlandı? Süreyi yeniden ölç.',
  end: 'Kaynağı kapat, devreyi sök. Entegreleri iki ucundan <b class="in">eşit</b> kaldırarak çıkar.',
};
