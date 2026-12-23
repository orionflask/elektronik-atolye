// Arıza bulma köşesi verisi.
// k: [ne kontrol edilir, nasıl, sorun varsa çözümü, konu, konunun bölümü]
const GND = 'Uno ile ayrı pil ya da adaptör kullanıyorsan ikisinin eksisi birbirine bağlı olmalı.';
export const BELIRTI = [
  {
    id: 'led', g: 'dev', ad: 'LED yanmıyor', alt: 'Breadboardda ya da kartta', ek: 'ışık vermiyor sönük', k: [
      ['Besleme geliyor mu?', 'Multimetreyi DC gerilim (DCV) kademesine al. Devrenin artı ve eksi hattı arasını ölç.', 'Pil bitmiş, adaptör takılmamış ya da besleme kablosu çıkmış olabilir. Önce bunu düzelt.', 'voltmetre', 'olc'],
      ['LED doğru yönde mi?', 'Uzun bacak (anot) artı tarafta olmalı.', 'Enerjiyi kes, LED’in bacaklarının yerini değiştir.', 'diyot', 'led'],
      ['Bacaklar doğru delikte mi?', 'Birbirine bağlanacak bacaklar aynı numaralı sütunda ve ortadaki boşluğun aynı tarafında olmalı.', 'Yanlış delikteki bacağı doğru sütuna tak. Bir elemanın iki bacağı aynı sütundaysa akım elemandan geçmez.', 'breadboard', 'hata'],
      ['Direncin değeri doğru mu?', 'Renklerini oku. 5 V ile çalışan LED için 220 Ω ya da 330 Ω yeter.', 'Değeri çok büyük direnç takılmışsa LED çok sönük yanar. Doğru direnci tak.', 'renk-kodu', 'oku'],
      ['LED sağlam mı?', 'Enerjiyi kes, LED’i sök, diyot testi kademesinde ölç.', 'İki yönde de OL okunuyorsa ve LED hiç ışımıyorsa LED bozuktur, yenisini tak.', 'diyot', 'test'],
    ], son: 'Kabloları tek tek buzzerla ölç. İçinden kopan kablo dışarıdan görünmez.',
  },
  {
    id: 'guc', g: 'dev', ad: 'Güç kaynağı çıkış vermiyor', alt: 'Trafolu, 7805’li kaynak', ek: 'adaptör regülatör düşük gerilim', u: 'Trafonun giriş tarafında 230 V vardır. Oraya dokunma, yalnız çıkış tarafını ölç.', k: [
      ['Trafonun çıkışında gerilim var mı?', 'Multimetreyi AC gerilim (ACV) kademesine al. Trafonun çıkış uçları arasını ölç. 12 V’luk trafoda 12 V civarı okunur.', '0 V okunuyorsa öğretmenine söyle. Fişi, anahtarı ve sigortayı o kontrol eder.', 'trafo', ''],
      ['Filtre kondansatöründe gerilim var mı?', 'DCV kademesine geç. Büyük kondansatörün iki ucunu ölç. 12 V’luk trafoda yaklaşık 15 V okunur.', '0 V ise köprü diyota bak: bozuk ya da yanlış bağlıdır. 9 – 10 V ise kondansatörün bir ucu kopuktur.', 'dogrultma', 'fil'],
      ['7805’in bacakları doğru mu?', 'Yazılı yüzü sana bakarken soldan sağa: giriş, GND, çıkış.', 'Enerjiyi kes, bacakları doğru yerlere bağla. Ters bağlanan 7805 bozulmuş olabilir.', 'regulator', 'tani'],
      ['Yükü ayırınca çıkış geliyor mu?', 'Enerjiyi kes, çıkışa bağlı devreyi ayır. Enerjiyi verip çıkışı yeniden ölç.', '5 V geri geldiyse kaynak sağlamdır. Arıza, ayırdığın devrededir: orada kısa devre ara.', 'regulator', 'run'],
    ], son: '7805’in girişinde gerilim var, çıkışında yoksa ve yük ayrıkken de gelmiyorsa 7805 bozuktur. Değiştir.',
  },
  {
    id: 'tran', g: 'dev', ad: 'Transistör yükü çalıştırmıyor', alt: 'Lamba, röle ya da motor sürerken', ek: 'npn bc547 sürücü anahtar', k: [
      ['Yükün beslemesi var mı?', 'DCV kademesinde yükün artıya bağlı ucunu GND’ye göre ölç.', 'Besleme kablosunu ve pili kontrol et.', 'voltmetre', 'olc'],
      ['GND ortak mı?', `Emiter GND’ye bağlı olmalı. ${GND}`, 'İki eksiyi bir kabloyla birleştir.', 'transistor', 'calis'],
      ['Bacaklar doğru mu?', 'BC547’nin yazılı yüzü sana bakarken soldan sağa: kollektör, beyz, emiter.', 'Enerjiyi kes, transistörü doğru yönde tak. Başka transistörlerde sıra değişebilir.', 'transistor', 'uc'],
      ['Beyzde 0,7 V var mı?', 'Giriş 1 iken beyz ile emiter arasını ölç. Yaklaşık 0,7 V okunur.', '0 V ise sinyal gelmiyordur ya da beyz direnci kopuktur. 1 V’tan çoksa transistör bozuktur.', 'transistor', 'calis'],
      ['Kollektör gerilimi düşüyor mu?', 'Giriş 1 iken kollektör ile emiter arasını ölç. Anahtar olarak çalışan transistörde 0,2 V civarı okunur.', 'Beyz doğru ama kollektörde besleme gerilimi okunuyorsa transistör iletime geçmiyordur. Sök, ölç, gerekirse değiştir.', 'transistor', 'uc'],
    ], son: 'Transistör iletimde ama yük çalışmıyorsa arıza yüktedir. Yükü sök, tek başına dene.',
  },
  {
    id: 'role', g: 'dev', ad: 'Röle çekmiyor', alt: '“Tık” sesi yok ya da yük çalışmıyor', ek: 'kontak bobin modül', u: 'Kontaklarda 230 V varsa ölçümü yalnız öğretmenin yapar.', k: [
      ['Bobine doğru gerilim geliyor mu?', 'Röle çekili olması gerekirken A1 – A2 arasını ölç. Rölenin üzerinde yazan gerilim okunmalı: 5 V ya da 12 V.', 'Gerilim yoksa arıza rölede değil, onu süren devrededir. Transistörü kontrol et.', 'transistor', 'calis'],
      ['Koruma diyotu doğru yönde mi?', 'Bobine ters bağlanır: şeritli ucu (katot) artı tarafta olmalı.', 'Diyot düz bağlanmışsa bobini kısa devre eder. Enerjiyi kes, diyotu çevir.', 'role', 'dev'],
      ['Bobin sağlam mı?', 'Röleyi sök, A1 – A2 arasını direnç kademesinde ölç.', 'OL okunuyorsa bobin kopuktur. Röleyi değiştir.', 'role', 'test'],
      ['Doğru kontak kullanıldı mı?', 'Röle çekince çalışacak yük COM ile NO arasına bağlanır.', 'Yük COM – NC’ye bağlanmışsa ters çalışır. Kabloyu NO’ya al.', 'role', 'calis'],
      ['Modül 0 ile mi çalışıyor?', 'Hazır röle modüllerinin çoğu low aktiftir: girişine 0 gelince çeker.', 'Programda HIGH ile LOW’un yerini değiştir.', 'lojik-seviye', 'akt'],
    ], son: 'Röle “tık” diyor ama yük çalışmıyorsa kontak yanmış olabilir. Röleyi sök, kontakları buzzerla dene.',
  },
  {
    id: 'isi', g: 'dev', ad: 'Eleman ısınıyor', alt: 'Koku, duman ya da atan sigorta', ek: 'yanıyor kısa devre duman sıcak koku', u: 'Önce enerjiyi kes. Isınan elemana soğumadan dokunma.', k: [
      ['Ters takılan eleman var mı?', 'Entegrenin çentiğine, elektrolitik kondansatörün eksi şeridine, diyotun şeridine bak.', 'Doğru yönde tak. Ters çalışan eleman bozulmuş olabilir, yenisini kullan.', 'montaj', 'test'],
      ['Besleme ile GND arası kısa devre mi?', 'Enerji kesikken artı ile eksi hattı arasını buzzerla ölç.', 'Buzzer sürekli ötüyorsa kısa devre vardır. Lehim köprüsü, değen çıplak uç ya da yanlış delik ara.', 'elektrik-devresi', 'durum'],
      ['Direncin gücü yetiyor mu?', 'P = V × I ile harcadığı gücü bul. Direncin gücü bunun en az iki katı olmalı.', 'Daha güçlü direnç tak ya da daha büyük değerli direnç kullan.', 'ohm', 'guc'],
      ['Regülatör mü ısınıyor?', 'Harcanan güç, giriş ile çıkış geriliminin farkı çarpı akımdır.', 'Soğutucu tak ya da giriş gerilimini düşür.', 'regulator', 'hes'],
    ], son: 'Yük beklediğinden çok akım çekiyor olabilir. Devreye seri ampermetre bağla, çekilen akımı ölç.',
  },
  {
    id: 'bazen', g: 'dev', ad: 'Bazen çalışıyor', alt: 'Dokununca ya da oynatınca düzeliyor', ek: 'temassız kesik kesik kararsız temassızlık', k: [
      ['Gevşek kablo var mı?', 'Devre çalışırken kabloları tek tek, hafifçe oynat. Hangisinde değişiyorsa sorun oradadır.', 'Kabloyu değiştir ya da ucunu yeniden soyup tak.', 'breadboard', 'tani'],
      ['Soğuk lehim var mı?', 'Mat, pürüzlü ya da bacağın çevresinde çatlak görünen lehime bak.', 'Lehimi yeniden ısıt, az miktarda taze lehim ver.', 'lehimleme', 'hata'],
      ['Boşta kalan giriş var mı?', 'Entegrenin ya da Uno’nun bir girişi hiçbir yere bağlı değilse kendi kendine 0 ve 1 okur.', 'Girişe pull-up ya da pull-down direnci bağla.', 'dijital-giris', 'but'],
      ['Yük çalışınca besleme düşüyor mu?', 'Beslemeyi, motor ya da röle çalışırken ölç.', 'Gerilim belirgin düşüyorsa pil zayıftır ya da kaynak yetmiyordur. Daha güçlü kaynak kullan.', 'voltmetre', 'olc'],
    ], son: 'Arıza elemanlar ısınınca çıkıyor olabilir. Devreyi soğut, yeniden dene, ne kadar sonra bozulduğuna bak.',
  },
  {
    id: 'yukle', g: 'ard', ad: 'Program yüklenmiyor', alt: 'Port yok ya da kırmızı yazı', ek: 'arduino uno port avrdude upload hata usb', k: [
      ['Kartın ON LED’i yanıyor mu?', 'Uno’yu USB kablosuyla bilgisayara bağla, yeşil ON LED’ine bak.', 'Yanmıyorsa kabloyu ve USB girişini değiştir. Yine yanmıyorsa üzerindeki devreyi sök: kısa devre olabilir.', 'program-yukleme', 'yuk'],
      ['Port seçili mi?', 'Araçlar › Port menüsüne bak. Kabloyu çıkarıp takınca gelen port senin kartındır.', 'Port hiç görünmüyorsa kablo yalnız şarj kablosu olabilir. Veri kablosu tak.', 'program-yukleme', 'sor'],
      ['Doğru kart seçili mi?', 'Araçlar › Kart menüsünde Arduino Uno seçili olmalı.', 'Doğru kartı seç, yeniden yükle.', 'program-yukleme', 'yuk'],
      ['Pin 0 ve 1 boş mu?', 'Yükleme bu iki pinden yapılır.', 'Pin 0 ve 1’e bağlı kabloları çıkar, yükle, sonra geri tak.', 'haberlesme', 'tur'],
      ['Kodda hata mı var?', 'Editör, hatalı satırı renkli gösterir. Noktalı virgülü, parantezi ve büyük küçük harfi kontrol et.', 'Önce en üstteki hatayı düzelt. Alttakiler çoğu zaman onunla birlikte gider.', 'program-yukleme', 'sor'],
    ], son: 'Boş bir Uno’ya Blink örneğini yükle. Yükleniyorsa sorun kartta değil, devrende ya da kodundadır.',
  },
  {
    id: 'kod', g: 'ard', ad: 'Yüklendi ama çalışmıyor', alt: 'Hata yok, devre tepki vermiyor', ek: 'arduino uno program kod buton', k: [
      ['Pin numaraları aynı mı?', 'Koddaki numara ile kablonun takılı olduğu pini karşılaştır.', 'Kodu ya da kabloyu değiştir, ikisi aynı olsun.', 'dijital-cikis', 'dev'],
      ['pinMode yazıldı mı?', 'LED ve röle için OUTPUT, buton için INPUT_PULLUP yazılır.', 'Eksik pinMode satırını setup içine ekle.', 'dijital-cikis', 'kom'],
      ['GND bağlı mı?', `Devrenin eksisi Uno’nun GND pinine gitmeli. ${GND}`, 'GND kablosunu tak.', 'arduino-uno', 'pin'],
      ['Buton ters mi okunuyor?', 'INPUT_PULLUP kullanılınca basılı buton 0, bırakılmış buton 1 okunur.', 'Koşulu LOW’a göre yaz.', 'dijital-giris', 'but'],
      ['Program nereye kadar geliyor?', 'Serial.println ile okuduğun değerleri seri port ekranına yazdır.', 'Yazının kesildiği ya da değerin yanlış çıktığı satıra bak. Hata oradadır.', 'seri-port', 'yaz'],
    ], son: 'Pini boşa çıkar, yalnız bir LED ve dirençle dene. LED yanıyorsa kod ve pin sağlamdır, arıza devrededir.',
  },
  {
    id: 'motor', g: 'ard', ad: 'Motor dönmüyor', alt: 'L298N ile sürülen DC motor', ek: 'robot l298n sürücü h köprüsü', k: [
      ['Motor sağlam mı?', 'Motoru sürücüden ayır, kendi gerilimine uygun pile doğrudan bağla.', 'Dönmüyorsa motor bozuktur ya da sıkışmıştır.', 'motor', ''],
      ['Sürücünün beslemesi var mı?', 'L298N’nin motor besleme ucu ile GND arasını ölç.', 'Pili ve kablosunu kontrol et. Motoru Uno’nun 5 V’undan besleme.', 'dc-motor', 'bag'],
      ['GND ortak mı?', 'Uno’nun GND’si, sürücünün GND’si ve pilin eksisi birleşik olmalı.', 'Eksileri birleştir. Bağlı değilse motor dönmez ya da rastgele döner.', 'dc-motor', 'bag'],
      ['IN1 ile IN2 farklı mı?', 'İkisi de 0 ise motor durur, ikisi de 1 ise frenler.', 'Birini HIGH, öbürünü LOW yap.', 'dc-motor', 'ned'],
      ['Hız sayısı yeterli mi?', 'ENA’ya giden analogWrite sayısına bak. Küçük sayılarda motor kalkamaz.', 'Önce 255 ile dene, sonra düşür.', 'dc-motor', 'cal'],
    ], son: 'IN1, IN2 ve sürücünün motor çıkışını ölç. Girişler doğru, çıkış 0 V ise sürücü bozuktur.',
  },
  {
    id: 'lcd', g: 'ard', ad: 'LCD’de yazı yok', alt: 'Işığı yanıyor ama ekran boş', ek: 'ekran karşıtlık kontrast', k: [
      ['Karşıtlık ayarlı mı?', 'V0 pinine bağlı potansiyometreyi yavaşça çevir.', 'Yazı bir noktada görünür. Potun orta ucu V0’a, kenar uçları 5 V ve GND’ye bağlı olmalı.', 'lcd', 'bag'],
      ['Ekranın beslemesi doğru mu?', '1. pin (VSS) GND’ye, 2. pin (VDD) 5 V’a bağlı olmalı.', 'Kabloları doğru pine tak.', 'lcd', 'bag'],
      ['Üst satırda dolu kutular mı var?', 'Kutular, ekranın beslendiğini ama başlatılmadığını gösterir.', 'lcd.begin(16, 2) satırına bak. Sonra RS, E ve veri tellerini kodla karşılaştır.', 'lcd', 'bag'],
      ['Yazı ekranın dışında mı?', 'setCursor içinde önce sütun, sonra satır yazılır. İkisi de 0’dan başlar.', 'İlk satır için lcd.setCursor(0, 0) yaz.', 'lcd', 'ned'],
    ], son: 'Ekranı sağlam bir ekranla değiştir. O da yazmıyorsa hata kablolarda ya da koddadır.',
  },
  {
    id: 'lojik', g: 'loj', ad: 'Lojik entegre yanlış çalışıyor', alt: 'Çıkış, doğruluk tablosuna uymuyor', ek: '7408 7400 kapı entegre 74', k: [
      ['Çentik doğru yönde mi?', 'Çentik sola bakarken 1. bacak sol alttadır.', 'Enerjiyi kes, entegreyi çevir. Ters beslenen entegre bozulmuş olabilir.', 'lojik-entegre', 'bac'],
      ['Entegrenin beslemesi var mı?', '14 bacaklı kapı entegrelerinde 14. bacakta 5 V, 7. bacakta 0 V olmalı. Bacağın kendisinden ölç.', 'Besleme kablosunu düzelt. Breadboardun besleme hattı ortadan kesik olabilir.', 'lojik-bb', 'tak'],
      ['Girişler değişiyor mu?', 'Anahtarı değiştirirken giriş bacağını ölç: 0 V ve 5 V görmelisin.', 'Değişmiyorsa anahtarın bağlantısına ve pull-down direncine bak. Giriş boşta kalmasın.', 'lojik-seviye', 'sev'],
      ['Çıkış tabloya uyuyor mu?', 'Çıkış bacağını ölç, doğruluk tablosuyla karşılaştır.', 'Aynı entegredeki başka bir kapıyı dene. O doğruysa ilk kapı bozuktur.', 'lojik', 'den'],
    ], son: 'Entegre doğru çalışıyorsa hata, çıkışa bağlı direnç ya da LED tarafındadır.',
  },
  {
    id: 'ev', g: 'loj', ad: 'Tesisatta lamba yanmıyor', alt: 'Atölyedeki uygulama panosu', ek: 'elektrik sigorta anahtar 230', u: '230 V öldürür. Ölçümü öğretmenin yapar. Sen yalnız enerji kesikken bak ve düzelt.', k: [
      ['Sigorta ya da kaçak akım rölesi atık mı?', 'Kolunun yerine bak. Aşağıdaysa atmıştır.', 'Hemen kaldırma. Önce neden attığını öğretmeninle bul: kısa devre ya da kaçak olabilir.', 'koruma', 'han'],
      ['Ampul sağlam mı?', 'Enerji kesikken ampulü çıkar, sağlam olduğunu bildiğin bir ampulle değiştir.', 'Yeni ampul yanıyorsa eskisi bozuktur.', 'elektrik-devresi', 'tani'],
      ['Klemens vidaları sıkı mı?', 'Enerji kesikken kabloları hafifçe çek. Bakırın plastiğin altında değil, vidanın altında kaldığına bak.', 'Gevşeyen vidayı sık. Kablo kısa soyulmuşsa yeniden soy.', 'ek-baglanti', 'bag'],
      ['Teller doğru yere mi gidiyor?', 'Faz anahtara, dönüş teli anahtardan lambaya, nötr doğrudan lambaya gider.', 'Şemayla karşılaştır, yanlış teli düzelt.', 'tesisat-semasi', 'iki'],
      ['Anahtar sağlam mı?', 'Enerji kesikken anahtarı devreden ayır, uçlarını buzzerla ölç. Kapalıyken ötmeli.', 'Ötmüyorsa anahtar bozuktur, değiştir.', 'anahtarli-lamba', 'ana'],
    ], son: 'Kabloyu iki ucundan ayır, buzzerla ölç. Ötmüyorsa kablo kopuktur.',
  },
];
export const GRUPLAR = [['dev', 'Devreler'], ['ard', 'Arduino'], ['loj', 'Lojik ve tesisat']];

// Konuların içindeki arıza çalışmaları: [ad, açıklama, konu, bölüm]
export const CALISMA = [
  ['Breadboardda hatayı bul', '6 devre, her birinde tek hata', 'breadboard', 'hata'],
  ['Lojik devrede hatayı bul', 'Aynı VE KAPISI devresinde 6 arıza', 'lojik-bb', 'hat'],
  ['Kopuk ve kısa devre direnç', 'Arıza değişince ölçülen değerler', 'devre-olcme', 'ariza'],
  ['Baskı devre kartında arıza', 'Neden, bul, düzelt', 'montaj', 'ariza'],
  ['Vaviyen ve impuls röle arızası', 'Belirtiden nedeni bul', 'anahtarli-lamba', 'ari'],
  ['Zil çalmıyor', 'Trafodan zile ölçerek git', 'zil-tesisati', 'ariza'],
];

// Ölçerek bul. nok: [harf, neresi, olması gereken]; f: [arıza, belirti, ölçülenler, açıklama]
export const DEVRE = [
  {
    ad: 'LED devresi', giris: 'Anahtar kapalı, LED yanmalı.', nok: [['A', 'Pilin artısı', '9 V'], ['B', 'Anahtarın çıkışı', '9 V'], ['C', 'LED’in anodu', '2 V']],
    f: [
      ['Pil bitmiş', 'LED yanmıyor.', ['1,2 V', '1,2 V', '1,2 V'], 'Gerilim daha <b>A</b> noktasında düşük. Kaynak kötüyse sonrasına bakmaya gerek kalmaz.'],
      ['Anahtar temas etmiyor', 'LED yanmıyor.', ['9 V', '0 V', '0 V'], 'Gerilim A’da var, B’de yok. Arıza ikisinin <b>arasındadır</b>: anahtar.'],
      ['Direnç kopuk', 'LED yanmıyor.', ['9 V', '9 V', '0 V'], 'Gerilim B’ye geliyor, C’ye geçmiyor. LED kısa devre olsaydı da C’de 0 V okurdun. Enerjiyi kes, direnci ölç: OL ise kopuktur.'],
      ['LED ters ya da kopuk', 'LED yanmıyor.', ['9 V', '9 V', '9 V'], 'C’de 2 V yerine 9 V var. Akım geçmediği için dirençte gerilim düşmüyor. Yol LED’de kesilmiş.'],
    ],
  },
  {
    ad: 'Güç kaynağı', giris: '12 V’luk trafo, köprü diyot, filtre ve 7805.', nok: [['A', 'Trafonun iki çıkış ucu', '12 V~'], ['B', 'Filtre kondansatörü', '15 V'], ['C', '7805’in çıkışı', '5 V']],
    f: [
      ['Trafoya enerji gelmiyor', 'Çıkışa bağlı devre çalışmıyor.', ['0 V~', '0 V', '0 V'], 'Trafonun çıkışında bile gerilim yok. Fişe, anahtara ve sigortaya <b>öğretmenin</b> bakar.'],
      ['Köprü diyot kopuk', 'Çıkışa bağlı devre çalışmıyor.', ['12 V~', '0 V', '0 V'], 'Trafo sağlam, doğrultulmuş gerilim yok. Arıza A ile B <b>arasındadır</b>: köprü diyot.'],
      ['Filtre kondansatörü kopuk', 'Çıkıştaki hoparlörden uğultu geliyor.', ['12 V~', '9,5 V', '4 V'], 'B’de 0 değil ama <b>düşük</b> gerilim var. Köprü çalışıyor, gerilim düzelmiyor. Uğultu dalgalanmadan gelir.'],
      ['7805 bozuk', 'Çıkışa bağlı devre çalışmıyor.', ['12 V~', '15,5 V', '0 V'], '7805’in girişinde gerilim var, çıkışında yok. Çıkış kısa devre olsaydı da 0 V okurdun. Önce yükü ayır, yine 0 V ise 7805’i değiştir.'],
    ],
  },
  {
    ad: 'Transistörlü lamba', giris: 'A’ya 5 V gelince transistör lambayı yakar.', nok: [['A', 'Giriş sinyali', '5 V'], ['B', 'Beyz', '0,7 V'], ['C', 'Kollektör', '0,1 V']],
    f: [
      ['Giriş sinyali gelmiyor', 'Lamba yanmıyor.', ['0 V', '0 V', '12 V'], 'A’da sinyal yok. Transistör ve lamba sağlam olabilir, önce sinyali veren yere bak.'],
      ['Beyz direnci kopuk', 'Lamba yanmıyor.', ['5 V', '0 V', '12 V'], 'Sinyal A’da var, beyze ulaşmıyor. Arıza A ile B <b>arasındadır</b>. Emin olmak için enerjiyi kes, direnci ölç.'],
      ['Beyz-emiter arası kopuk', 'Lamba yanmıyor.', ['5 V', '5 V', '12 V'], 'Beyzde 0,7 V yerine 5 V var. Beyz akımı geçmiyor, transistör <b>bozuk</b>.'],
      ['Lamba patlak', 'Lamba yanmıyor.', ['5 V', '0,7 V', '0 V'], 'Beyz doğru, transistör iletimde. C’de de gerilim yok: 12 V lambadan geçemiyor.'],
      ['Kollektör-emiter kısa devre', 'Lamba, giriş 0 V iken de yanıyor.', ['0 V', '0 V', '0 V'], 'Giriş 0 V iken C’de 12 V olmalıydı. 0 V olması, transistörün hep <b>iletimde</b> kaldığını gösterir. Transistörü değiştir.', ['0 V', '0 V', '12 V']],
    ],
  },
];
