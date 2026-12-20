// 11. sınıf 3. öğrenme birimi föyleri (satır yapısı foy.js içinde anlatılıyor)
import { list, see, load, SAFE, OKAY, USB } from './foy11.js';
import { linkFig } from './topics-seri.js';
import { mgr, padFig, padWire, lcdFig, lcdPin, L2, S_KEY, S_KEYX, S_SIFRE, S_LCD, S_GERI, S_GERI2, S_KALP } from './topics-ekran.js';

const lcd = (a, b, o) => () => lcdFig(L2(a, b), o);

export const UYG12 = {
  1: {
    title: 'Tuş Takımı', short: 'Basılan tuşu okuma, şifreli kapı',
    amac: 'Tuş takımını bağlayıp basılan tuşu ekrana yazdırmak, şifreyle LED yakmak.',
    malzeme: ['Arduino Uno ve USB kablosu', '4x4 membran tuş takımı', '8 erkek erkek kablo', 'Multimetre'],
    warn: SAFE, start: 'İşe başla', tab: 'Yap', inputs: [], why: 'Tuş takımlarında uçların sırası modele göre değişebilir.',
    rows: () => [
      see('Tuş takımını ölç', 'Ölçme', 'Kademe: <b>buzzer</b>. Probları soldan <b>2.</b> ve <b>6.</b> uca değdir. Sonra <b>5</b> tuşuna bas.', () => padFig([1, 1]), ['Yalnız basınca öter', 'Hep öter', 'Hiç ötmez'], 'Uçları önden, soldan say. Hiç ötmüyorsa 5’e basılıyken öten iki ucu ara.'),
      list('Devreyi kur', 'Kurulum', 'Uçları soldan sağa sırayla <b>9, 8, 7, 6, 5, 4, 3, 2</b> numaralı pinlere tak.', padWire, [USB, 'Soldaki uç 9 numaralı pinde', 'Sağdaki uç 2 numaralı pinde', OKAY]),
      list('Kütüphaneyi kur', 'Kütüphane', '<b>Taslak › Library Ekle › Kütüphaneleri Yönet</b>. Arama kutusuna <b>keypad</b> yaz.', () => mgr('keypad', 'Keypad', 'Mark Stanley, Alexander Brevig', 2), ['Doğru kütüphaneyi seçtim', 'Kuruldu yazısını gördüm']),
      load(S_KEY),
      see('Bütün tuşları dene', 'Tuşlar', 'Seri ekranı aç, 16 tuşa sırayla bas.', () => linkFig('tx'), ['Hepsi doğru yazıyor', 'Satırlar karışık', 'Bazıları hiç yazmıyor'], 'Satır karışıksa R tellerinin sırasını, yazmayan varsa o satırın ya da sütunun telini kontrol et.'),
      see('Basılı tut', 'Uzun basış', '<b>5</b> tuşuna bas, <b>3 saniye</b> bırakma.', () => padFig([1, 1]), ['Bir kez yazar', 'Sürekli yazar', 'Hiç yazmaz'], 'getKey her basışta bir kez değer verir. Kopyaladığın programı kontrol et.'),
      see('Tabloyu değiştir', 'Tablo', 'Bu programda tuş tablosunun 1. ve 3. satırları farklı. Yükle, <b>1</b> tuşuna bas.', () => padFig([0, 0]), ['7 yazar', '1 yazar', '3 yazar'], 'Bu programı yüklediğinden emin ol.', 1, S_KEYX),
      see('Şifreli kapı', 'Şifre', 'Yükle. Seri ekran açıkken <b>2 5 8 0 #</b> tuşlarına bas. Karttaki <b>L</b> LED’ine bak.', () => padFig(), ['2 saniye yanar', 'Hiç yanmaz', 'Hep yanar'], 'Rakamlardan sonra # tuşuna bastın mı?', 1, S_SIFRE),
      see('Yanlış şifre', 'Yanlış', '<b>1 2 3 4 #</b> tuşlarına bas.', () => padFig(), ['Yanlış yazar, LED yanmaz', 'LED yanar', 'Program durur'], 'Seri ekranı kontrol et. Yeniden denemeden önce # ile girişi bitir.'),
    ],
    learn: 'Her tuş bir satırla bir sütunu birleştirir. Ekrana yazılan karakter <b>programdaki tablodan</b> gelir, tuşun üstündeki yazıdan değil.',
    after: '<b>*</b> tuşu yazılan rakamları silsin.',
  },
  2: {
    title: 'LCD Ekran', short: 'Yazı, sayaç ve kendi karakterin',
    amac: '16x2 LCD ekranı bağlayıp yazı ve sayı göstermek.',
    malzeme: ['Arduino Uno ve USB kablosu', '16x2 LCD ekran', 'Breadboard', '10 kΩ potansiyometre', '220 Ω direnç', 'Bağlantı kabloları', 'Multimetre'],
    warn: `${SAFE} Ekranında I²C modülü varsa yalnız 4 tel bağlanır, program da farklıdır. LCD konusuna bak.`, start: 'İşe başla', tab: 'Yap', inputs: [], why: 'En okunaklı gerilim ekrandan ekrana biraz değişir.',
    rows: () => [
      list('Beslemeyi bağla', 'Besleme', 'Potansiyometrenin kenar uçlarını <b>5 V</b> ve <b>GND</b>’ye, orta ucunu <b>V0</b>’a bağla.', () => lcdPin('bes'), [USB, '1. pin GND’de', '2. pin 5 V’ta', 'V0 potansiyometrenin orta ucunda']),
      list('Işığı bağla', 'Işık', '<b>A</b> ucunu 220 Ω dirençle 5 V’a, <b>K</b> ucunu GND’ye bağla.', () => lcdPin('isi'), ['Direnç takılı', '16. pin GND’de']),
      list('Kontrol uçları', 'Kontrol', 'RS, RW ve E uçlarını bağla.', () => lcdPin('kon'), ['RS 12 numaralı pinde', 'RW GND’de', 'E 11 numaralı pinde']),
      list('Veri uçları', 'Veri', 'D4, D5, D6, D7 uçlarını sırayla <b>5, 4, 3, 2</b> numaralı pinlere bağla.', () => lcdPin('ver'), ['D0 – D3 boş', 'D4, 5 numaralı pinde', 'D7, 2 numaralı pinde', OKAY]),
      load(S_LCD, ' Ekranda yazı yoksa potansiyometreyi yavaşça çevir.'),
      see('Ekrana bak', 'Ekran', 'Üst satırda ne yazıyor, alt satırda ne oluyor?', lcd('Merhaba!', '12'), ['Merhaba, altta saniye sayıyor', 'Üstte dolu kutular', 'Boş'], 'Boşsa potansiyometreyi çevir. Dolu kutu varsa RS, E ve veri tellerini kontrol et.'),
      ['V0 gerilimi', 'V', 0.8, 'V0', 'Yazıyı en okunaklı yap. <b>V0 ile GND</b> arasını ölç. Kademe: <b>DCV</b>.', () => lcdPin('bes'), '', { range: [0, 1.8], far: 'Potansiyometrenin orta ucu V0’da mı? Kademeyi de kontrol et.' }],
      see('Geri sayım', 'Eski rakam', 'Bu programı yükle. <b>10</b>’dan sonra alt satırda ne görünüyor?', lcd('Geri sayim', '10'), ['90', '9', '109'], '10’dan sonraki ilk sayıya dikkat et.', 1, S_GERI),
      see('Düzelt', 'Düzeltme', 'Bu programda sayıdan sonra bir <b>boşluk</b> yazılıyor. Yükle, yine bak.', lcd('Geri sayim', '10'), ['9', '90', 'Boş'], 'Yeni programı yüklediğinden emin ol.', 1, S_GERI2),
      see('Kendi karakterin', 'Karakter', 'Bu programı yükle. Sol üst kutuda ne var?', lcd(), ['Kalp', 'K harfi', 'Dolu kutu'], 'Şekli LCD konusunun Çiz bölümünden kopyalayabilirsin.', 1, S_KALP),
    ],
    learn: 'Ekran, yeni yazıyı eskisinin <b>üstüne</b> yazar, kalanı silmez. Yazı görünmüyorsa önce <b>potansiyometreye</b> bakılır.',
    after: 'Üst satıra adını <b>ortalayarak</b> yaz, alt satırda saniye saysın.',
  },
};
