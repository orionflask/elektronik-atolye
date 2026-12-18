// Ders kitabına göre (MEB 9. sınıf Temel Elektrik-Elektronik) öğrenme birimleri.
// Kitaptan metin alınmaz; yalnızca birim ve bölüm sırası izlenir.

export const KITAP = {
  id: 'tee9',
  sinif: '9. Sınıf',
  title: 'Temel Elektrik-Elektronik',
  alan: 'Elektrik-Elektronik Teknolojisi Alanı',
  birimler: [
    { no: 1, title: 'Atölye ve İş Güvenliği Kuralları' },
    { no: 2, title: 'Fiziksel Ölçme Uygulamaları' },
    { no: 3, title: 'Temel Mekanik Uygulamaları' },
    { no: 4, title: 'Elektriksel Ölçme Uygulamaları' },
    { no: 5, title: 'Elektrik Tesisat Uygulamaları' },
    {
      no: 6, id: 'tee9-6', title: 'Elektronik Devrelerde Temel Ölçmeler',
      hedefler: [
        'Breadboardun yapısını ve iç bağlantılarını açıklamak',
        'Direnç türlerini ve özelliklerini ayırt etmek',
        'Renk kodlarından direnç değerini bulmak',
        'Ohm ve Kirchhoff kanunlarıyla devre kurmak ve hesaplamak',
        'Multimetre ve LCR metrenin yapısını ve kullanımını açıklamak',
        'Dirençli devrelerde direnç, gerilim ve akım ölçmek',
      ],
      bolumler: [
        { no: '6.1', title: 'Breadboardun Yapısı', konular: ['breadboard'] },
        { no: '6.2', title: 'Dirençlerin Özellikleri ve Türleri', konular: ['direnc-turleri'] },
        { no: '6.3', title: 'Renk Kodlarıyla Direnç Hesabı', konular: ['renk-kodu'], araclar: ['renk'] },
        { no: '6.4', title: 'Ohm ve Kirşof (Kirchhoff) Kanunlarıyla Devre Bağlantıları', konular: ['ohm', 'seri-paralel', 'kirchhoff'], araclar: ['ohm', 'seri-paralel', 'bolucu'] },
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
      // bekle: henüz hazırlanan konular. Uygulamalar boşken föy ve birim testi bölümleri görünmez
      bolumler: [
        { no: '7.1', title: 'Elektronik Devre Çizimleri', konular: ['devre-cizimi'] },
        { no: '7.2', title: 'Kondansatörlü Devreler', konular: ['kondansator'], araclar: ['kondansator'] },
        { no: '7.3', title: 'Bobinli Devreler', konular: [], bekle: ['Bobin'] },
        { no: '7.4', title: 'Diyotlu Devreler', konular: ['diyot'], araclar: ['led'] },
        { no: '7.5', title: 'Transistörlü Devreler', konular: ['transistor'] },
        { no: '7.6', title: 'Röleli Devreler', konular: ['role'] },
        { no: '7.7', title: 'Osiloskop ile Sinyal Ölçümleri', konular: [], bekle: ['Osiloskop'] },
        { no: '7.8', title: 'Doğrultma, Filtre ve Regüle Devreleri', konular: ['regulator'], bekle: ['Doğrultma ve Filtre'], araclar: ['regulator'] },
      ],
      uygulamalar: [],
    },
    { no: 8, title: 'Lehimleme ve Baskı Devre Uygulamaları' },
  ],
};

// Hazır olmayan birimlerin id'si yok; id verilmeden arama hiçbir birimle eşleşmemeli
export const birimById = (id) => (id ? KITAP.birimler.find((b) => b.id === id) : undefined);
export const birimTopics = (b) => b.bolumler.flatMap((x) => x.konular);
export const birimName = (b) => `${b.no}. Öğrenme Birimi: ${b.title}`;
