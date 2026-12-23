// Ders kitabına göre (MEB 9. sınıf Temel Elektrik-Elektronik) öğrenme birimleri.
// Kitaptan metin alınmaz; yalnızca birim ve bölüm sırası izlenir.

export const KITAP = {
  id: 'tee9',
  sinif: '9. Sınıf',
  title: 'Temel Elektrik-Elektronik',
  alan: 'Elektrik-Elektronik Teknolojisi Alanı',
  birimler: [
    {
      no: 1, id: 'tee9-1', title: 'Atölye ve İş Güvenliği Kuralları',
      hedefler: [
        'Atölye kurallarını ve güvenlik levhalarını bilmek',
        'Elektrik akımının vücuda etkisini açıklamak',
        'Elektrik kazasında yapılacakları sıralamak',
        'Yangın tüpünü, ilk yardım dolabını ve acil çıkışı tanımak',
        'İşe uygun koruyucu donanımı seçmek',
      ],
      bolumler: [
        { no: '1.1', title: 'Çevresel Koruyucu Önlemler', konular: ['atolye-kurallari', 'elektrik-carpmasi', 'elektrik-kazasi', 'yangin-acil'] },
        { no: '1.2', title: 'Kişisel Koruyucu Donanımlar (KKD)', konular: ['koruyucu-donanim'] },
      ],
      uygulamalar: [1],
    },
    {
      no: 2, id: 'tee9-2', title: 'Fiziksel Ölçme Uygulamaları',
      hedefler: [
        'Cetvel, şerit metre ve lazer metreyle uzunluk ölçmek',
        'Kumpas ve mikrometreyi okumak',
        'Aydınlık düzeyini lüksmetreyle ölçmek',
        'Motorun devrini, sesini ve sıcaklığını ölçmek',
        'Ölçme hatalarını tanımak ve önlemek',
      ],
      bolumler: [
        { no: '2.1', title: 'Metre Ölçümleri', konular: ['metre'] },
        { no: '2.2', title: 'Kumpasla Ölçümler', konular: ['kumpas'] },
        { no: '2.3', title: 'Mikrometre Ölçümleri', konular: ['mikrometre'] },
        { no: '2.4', title: 'Lüksmetre Ölçümleri', konular: ['luksmetre'] },
        { no: '2.5', title: 'Takometre Ölçümleri', konular: ['takometre'] },
        { no: '2.6', title: 'Desibelmetre Ölçümleri', konular: ['desibelmetre'] },
        { no: '2.7', title: 'Termometre Ölçümleri', konular: ['termometre'] },
      ],
      uygulamalar: [1, 2, 3, 4, 5],
    },
    {
      no: 3, id: 'tee9-3', title: 'Temel Mekanik Uygulamaları',
      hedefler: [
        'Parçayı ölçüp işaretlemek, el testeresiyle kesmek',
        'İşe uygun matkap ucunu seçip güvenle delmek',
        'Vidaya uygun aleti seçmek',
        'Eğe ve zımparayla çapakları almak',
        'Metal parçayı ölçüsünde bükmek',
      ],
      bolumler: [
        { no: '3.1', title: 'Ölçme ve Kesme İşlemleri', konular: ['olcme-kesme'] },
        { no: '3.2', title: 'Delme ve Vidalama İşlemleri', konular: ['delme', 'vidalama'] },
        { no: '3.3', title: 'Eğeleme İşlemleri', konular: ['egeleme'] },
        { no: '3.4', title: 'Zımparalama ve Şekil Verme İşlemleri', konular: ['zimpara-taslama', 'bukme'] },
      ],
      uygulamalar: [1, 2, 3],
    },
    {
      no: 4, id: 'tee9-4', title: 'Elektriksel Ölçme Uygulamaları',
      hedefler: [
        'Temel elektrik devresini kurmak ve devre çeşitlerini ayırt etmek',
        'Elektriksel ölçü aletlerini tanımak ve doğru aleti seçmek',
        'Voltmetreyle gerilim, ampermetreyle akım ölçmek',
        'Frekans, güç ve güç katsayısı ölçmek',
        'Elektrik sayacını okumak ve harcanan enerjiyi hesaplamak',
      ],
      // bekle: henüz hazırlanan konular. Uygulamalar boşken föy ve birim testi bölümleri görünmez
      bolumler: [
        { no: '4.1', title: 'Temel Elektrik Devresi', konular: ['elektrik-devresi'] },
        { no: '4.2', title: 'Elektriksel Ölçü Aletleri ve Türleri', konular: ['olcu-aletleri'] },
        { no: '4.3', title: 'Voltmetreyle Gerilim Ölçümleri', konular: ['voltmetre'] },
        { no: '4.4', title: 'Ampermetreyle Akım Ölçümleri', konular: ['ampermetre'] },
        { no: '4.5', title: 'Frekansmetreyle Frekans Ölçümü', konular: ['frekansmetre'] },
        { no: '4.6', title: 'Wattmetre ve Kosinüsfimetreyle Güç Ölçümleri', konular: ['wattmetre'] },
        { no: '4.7', title: 'Elektrik Sayacıyla Enerji Ölçümleri', konular: ['elektrik-sayaci'] },
        { no: 'Genel', title: 'Ek Konular', konular: ['temel'], ek: true }, // kitapta yok, birim testine girmez
      ],
      uygulamalar: [1, 2, 3, 4, 5, 6],
    },
    {
      no: 5, id: 'tee9-5', title: 'Elektrik Tesisat Uygulamaları',
      hedefler: [
        'Kabloları tanımak, yerine göre kablo ve kesit seçmek',
        'Kablo soymak, ek yapmak, klemens ve fiş bağlamak',
        'Ağ kablosuna RJ45 fiş ve jack bağlamak, kabloyu denemek',
        'Zil, kapı otomatiği ve diyafon tesisatını tanımak',
        'Anahtarlı lamba ve priz devrelerini okumak ve kurmak',
        'Sigorta, kaçak akım rölesi ve topraklamanın görevini açıklamak',
      ],
      bolumler: [
        { no: '5.1', title: 'İletken ve Kablo Bağlantıları', konular: ['kablolar', 'ek-baglanti', 'rj45'] },
        { no: '5.2', title: 'Zil ve Diyafon Tesisat Devreleri', konular: ['zil-tesisati', 'kapi-otomatigi'] },
        { no: '5.3', title: 'Aydınlatma ve Priz Tesisat Devreleri', konular: ['koruma', 'tesisat-semasi', 'anahtarli-lamba', 'priz-tesisati'] },
        { no: '5.4', title: 'Sayaçlı Elektrik Tesisat Devreleri', konular: ['sayactan-prize'] },
      ],
      uygulamalar: [1, 2, 3, 4, 5, 6, 7, 8, 9],
    },
    {
      no: 6, id: 'tee9-6', title: 'Elektronik Devrelerde Temel Ölçmeler',
      hedefler: [
        'Breadboardun yapısını ve iç bağlantılarını açıklamak',
        'Direnç türlerini ve özelliklerini ayırt etmek',
        'Renk kodlarından direnç değerini bulmak',
        'Ohm Kanunu ve Kirchhoff Yasalarıyla devre kurmak ve hesaplamak',
        'Multimetre ve LCR metrenin yapısını ve kullanımını açıklamak',
        'Dirençli devrelerde direnç, gerilim ve akım ölçmek',
      ],
      bolumler: [
        { no: '6.1', title: 'Breadboardun Yapısı', konular: ['breadboard'] },
        { no: '6.2', title: 'Dirençlerin Özellikleri ve Türleri', konular: ['direnc-turleri'] },
        { no: '6.3', title: 'Renk Kodlarıyla Direnç Hesabı', konular: ['renk-kodu'], araclar: ['renk'] },
        { no: '6.4', title: 'Ohm Kanunu ve Kirchhoff Yasalarıyla Devre Bağlantıları', konular: ['ohm', 'seri-paralel', 'kirchhoff'], araclar: ['ohm', 'seri-paralel', 'bolucu'] },
        { no: '6.5', title: 'Multimetre ve LCR Metrelerin Yapısı ve Çalışması', konular: ['multimetre', 'lcr'] },
        { no: '6.6', title: 'Multimetre ve LCR Metreyle Devre Ölçümleri', konular: ['devre-olcme'] },
      ],
      uygulamalar: [1, 2, 3],
    },
    {
      no: 7, id: 'tee9-7', title: 'Elektronik Devre Uygulamaları',
      hedefler: [
        'Elektronik devre şemasını kurallarına uygun çizmek',
        'Kondansatör ve bobinleri tanımak, bağlamak ve ölçmek',
        'Diyot, transistör ve röleli devreler kurmak',
        'Osiloskopla sinyal ölçmek',
        'Doğrultma, filtre ve regüle devrelerini kurmak',
      ],
      bolumler: [
        { no: '7.1', title: 'Elektronik Devre Çizimleri', konular: ['devre-cizimi'] },
        { no: '7.2', title: 'Kondansatörlü Devreler', konular: ['kondansator'], araclar: ['kondansator'] },
        { no: '7.3', title: 'Bobinli Devreler', konular: ['bobin'] },
        { no: '7.4', title: 'Diyotlu Devreler', konular: ['diyot'], araclar: ['led'] },
        { no: '7.5', title: 'Transistörlü Devreler', konular: ['transistor'] },
        { no: '7.6', title: 'Röleli Devreler', konular: ['role'] },
        { no: '7.7', title: 'Osiloskop ile Sinyal Ölçümleri', konular: ['osiloskop'] },
        { no: '7.8', title: 'Doğrultma, Filtre ve Regüle Devreleri', konular: ['dogrultma', 'regulator'], araclar: ['regulator'] },
        { no: 'Genel', title: 'Ek Konular', konular: ['ac', 'trafo', 'opamp', '555'], araclar: ['opamp', '555'], ek: true },
      ],
      uygulamalar: [1, 2, 3, 4, 5, 6, 7, 8, 9],
    },
    {
      no: 8, id: 'tee9-8', title: 'Lehimleme ve Baskı Devre Uygulamaları',
      hedefler: [
        'Lehimleme araçlarını tanımak ve güvenli kullanmak',
        'Lehim yapmak, lehim hatalarını ayırt etmek ve lehim sökmek',
        'Şemadan baskı devre paterni çizmek',
        'Baskı devre plaketi çıkarmak, elemanları takmak ve kartı test etmek',
      ],
      bolumler: [
        { no: '8.1', title: 'Lehimleme Uygulamaları', konular: ['lehimleme'] },
        { no: '8.2', title: 'Baskı Devre Paterni Oluşturma', konular: ['patern'] },
        { no: '8.3', title: 'Baskı Devre Plaketi Çıkarma', konular: ['plaket'] },
        { no: '8.4', title: 'Baskı Devre Uygulamaları', konular: ['montaj'] },
      ],
      uygulamalar: [1, 2, 3, 4],
    },
  ],
};

// MEB 11. sınıf Mikrodenetleyici ve Kodlama
export const KITAP11 = {
  id: 'mk11',
  sinif: '11. Sınıf',
  title: 'Mikrodenetleyici ve Kodlama',
  alan: 'Elektrik-Elektronik Teknolojisi Alanı',
  birimler: [
    {
      no: 1, id: 'mk11-1', title: 'Sayı Sistemleri ve Lojik Kapılar',
      hedefler: [
        'Onluk, ikilik ve onaltılık sayıları tanımak',
        'İkilik sayılarla toplama ve çıkarma yapmak',
        'Sayıları bir sistemden öbürüne çevirmek',
        'Lojik entegreleri tanımak, bacaklarını bulmak',
        'Lojik kapıların doğruluk tablosunu çıkarmak',
        'Lojik ifadeden devre, devreden ifade elde etmek',
        'Kapıları entegreyle kurup denemek',
        'Lojik ifadeyi Karnaugh haritasıyla sadeleştirmek',
        'Kod çözücü entegreyle göstergede rakam yazmak',
        'Flip-flop ile bilgi saklamak',
        'Sayıcı entegreyle darbe saymak',
      ],
      bolumler: [
        { no: '1.1', title: 'Sayı Sistemleri', konular: ['sayi-sistemleri', 'ikilik-islem'] },
        { no: '1.2', title: 'Sayı Sistemlerinin Dönüşümü', konular: ['onluk-ikilik', 'onaltilik'] },
        { no: '1.3', title: 'Lojik Entegreler', konular: ['lojik-entegre', 'lojik-seviye'] },
        { no: '1.4', title: 'Lojik Kapılar', konular: ['lojik', 've-degil', 'ozel-veya'] },
        { no: '1.5', title: 'Lojik Devreler', konular: ['lojik-devre', 'lojik-bb'] },
        { no: '1.6', title: 'Karnaugh Haritaları', konular: ['sadelestirme', 'karno', 'karno-4'] },
        { no: '1.7', title: '7 Parçalı Gösterge', konular: ['yedi-parca', 'kod-cozucu'] },
        { no: '1.8', title: 'Flip-Floplar', konular: ['sr-tutucu', 'd-jk-t'] },
        { no: '1.9', title: 'Sayıcılar', konular: ['sayici', 'onluk-sayici'] },
      ],
      uygulamalar: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16],
    },
    {
      no: 2, id: 'mk11-2', title: 'Mikrodenetleyici ve Programlama',
      hedefler: [
        'Mikrodenetleyiciyi ve Arduino Uno kartını tanımak',
        'Arduino programını kullanmak ve karta program yüklemek',
        'Bir işin algoritmasını yazmak, akış diyagramını çizmek',
        'Değişken, koşul ve döngü kullanarak program yazmak',
        'Dijital ve analog giriş çıkış uygulamaları yapmak',
        'Seri port, kesme ve EEPROM kullanmak',
      ],
      bolumler: [
        { no: '2.1–2.2', title: 'Mikrodenetleyici ve Arduino Uno', konular: ['arduino-uno'] },
        { no: '2.3–2.4', title: 'Editör ve Program Yükleme', konular: ['program-yukleme'] },
        { no: '2.5', title: 'Algoritma Hazırlama', konular: ['algoritma'] },
        { no: '2.6', title: 'Temel Programlama', konular: ['program-yapisi', 'donguler', 'kosullar', 'dizi-fonksiyon'] },
        { no: '2.7', title: 'Dijital Giriş Çıkış', konular: ['dijital-cikis', 'dijital-giris', 'zaman-ses'] },
        { no: '2.8', title: 'Seri Port', konular: ['seri-port'] },
        { no: '2.9', title: 'Analog Giriş Çıkış', konular: ['analog-giris', 'pwm-cikis'] },
        { no: '2.10', title: 'Kesme', konular: ['dis-kesme'] },
        { no: '2.11', title: 'EEPROM', konular: ['eeprom'] },
      ],
      uygulamalar: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17],
    },
    {
      no: 3, id: 'mk11-3', title: 'Mikrodenetleyici Uygulamaları',
      hedefler: [
        'Kütüphane kurup programda kullanmak',
        'Tuş takımı ve LCD ekran bağlamak',
        'Sensörlerle sıcaklık, ışık, hareket ve mesafe ölçmek',
        'DC, step ve servo motor sürmek',
        'Bluetooth, kızılötesi, RFID, Wi-Fi ve nRF24 ile haberleşmek',
        'Robot araç yapmak ve programlamak',
      ],
      bolumler: [
        { no: '3.1', title: 'Kütüphane Dosyası Yükleme', konular: ['kutuphane'] },
        { no: '3.2', title: 'Keypad Uygulamaları', konular: ['tus-takimi'] },
        { no: '3.3', title: 'LCD Ekran Uygulamaları', konular: ['lcd', 'nokia-5110'] },
        { no: '3.4', title: 'Sensör Uygulamaları', konular: ['sicaklik-nem', 'isik-hareket', 'mesafe'] },
        { no: '3.5', title: 'Elektrik Motor Uygulamaları', konular: ['dc-motor', 'step-motor', 'servo-motor'] },
        { no: '3.6', title: 'Haberleşme Uygulamaları', konular: ['haberlesme', 'bluetooth', 'kizilotesi', 'rfid', 'wifi', 'robot-arac', 'kablosuz', 'ivme', 'cizgi-izleyen'] },
        { no: 'Genel', title: 'Ek Konular', konular: ['sensorler', 'role', 'motor'], ek: true }, // kitapta yok, birim testine girmez
      ],
      uygulamalar: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20],
    },
  ],
};
export const KITAPLAR = [KITAP, KITAP11];
export const kitapById = (id) => KITAPLAR.find((k) => k.id === id) || KITAP;
export const kitapOf = (b) => KITAPLAR.find((k) => k.birimler.includes(b));
const BIRIMLER = KITAPLAR.flatMap((k) => k.birimler);

// Hazır olmayan birimlerin id'si yok; id verilmeden arama hiçbir birimle eşleşmemeli
export const birimById = (id) => (id ? BIRIMLER.find((b) => b.id === id) : undefined);
export const birimTopics = (b) => b.bolumler.flatMap((x) => x.konular);
// Birim testine giren konular: ek konular dışındakiler
export const testTopics = (b) => b.bolumler.filter((x) => !x.ek).flatMap((x) => x.konular);
export const birimName = (b) => `${b.no}. Öğrenme Birimi: ${b.title}`;
