// Mini test. Her sorunun ilk şıkkı doğru cevaptır; şıklar gösterilirken karıştırılır.
import { $, $$, store, shuffle } from './util.js';
import { EN, birimSec, ogeCevir, HAZIR, dilTemizle, turkceKalir } from './dil.js';
import { TOPICS, COURSES, courseOf } from './topics.js';
import { sendResult, student, topicName } from './sinif.js';
import { Q6 } from './topics-b6.js';
import { QF } from './quiz-fig.js';
import { birimById, testTopics } from './kitap.js';

export const Q = [
  // temel
  { t: 'temel', q: 'Akımın birimi nedir?', a: ['Amper (A)', 'Volt (V)', 'Ohm (Ω)', 'Watt (W)'], e: 'Akım amper ile ölçülür; volt gerilimin, ohm direncin, watt gücün birimidir.' },
  { t: 'temel', q: 'Voltmetre devreye nasıl bağlanır?', a: ['Ölçülecek elemana paralel', 'Devreye seri', 'Kaynağa seri', 'Fark etmez'], e: 'Voltmetre iki nokta arasındaki farkı ölçtüğü için elemana paralel bağlanır.' },
  { t: 'temel', q: 'Ampermetre devreye nasıl bağlanır?', a: ['Seri', 'Paralel', 'Kaynağın uçlarına doğrudan', 'Toprağa'], e: 'Akım ölçmek için akımın ampermetrenin içinden geçmesi gerekir: seri bağlanır.' },
  { t: 'temel', q: '4,7 kΩ kaç ohm eder?', a: ['4700 Ω', '470 Ω', '47 000 Ω', '0,0047 Ω'], e: 'Kilo = 1000. 4,7 × 1000 = 4700 Ω.' },
  { t: 'temel', q: '250 mA kaç amperdir?', a: ['0,25 A', '2,5 A', '25 A', '0,025 A'], e: 'Mili = 1/1000. 250 / 1000 = 0,25 A.' },
  { t: 'temel', q: 'Türkiye\'de şebeke geriliminin frekansı kaçtır?', a: ['50 Hz', '60 Hz', '220 Hz', '100 Hz'], e: 'Türkiye\'de şebeke 230 V, 50 Hz\'dir.' },
  // multimetre
  { t: 'multimetre', q: 'Multimetrede siyah prob hangi sokete takılır?', a: ['COM', 'VΩmA', '10A', 'Fark etmez'], e: 'Siyah prob her ölçümde COM (ortak) soketine takılır.' },
  { t: 'multimetre', q: 'Bir pilin gerilimini ölçmek için hangi kademe seçilir?', a: ['DCV (V⎓)', 'ACV (V~)', 'Ω', 'mA'], e: 'Pil doğru gerilim verir; DC gerilim kademesi seçilir.' },
  { t: 'multimetre', q: 'Direnç ölçerken hangisi doğrudur?', a: ['Devrede enerji olmamalıdır', 'Devre çalışırken ölçülmelidir', 'Multimetre seri bağlanır', 'Kırmızı prob 10A soketine takılır'], e: 'Direnç ölçümü multimetrenin kendi pilinin verdiği küçük akımla yapılır; devredeki enerji hem ölçümü bozar hem cihaza zarar verir.' },
  { t: 'multimetre', q: 'Ekranda "OL" yazısı ne anlama gelir?', a: ['Değer kademeyi aşıyor ya da devre açık', 'Pil zayıf', 'Problar ters bağlı', 'Ölçüm doğru'], e: 'OL (over load) değerin seçili kademeyi aştığını ya da probların arasında yol olmadığını gösterir.' },
  { t: 'multimetre', q: 'Akım ölçtükten sonra en sık yapılan tehlikeli hata nedir?', a: ['Kırmızı probu akım soketinde unutup gerilim ölçmek', 'Cihazı OFF konumuna almak', 'Siyah probu COM\'da bırakmak', 'Büyük kademeden başlamak'], e: 'Akım soketi çok düşük dirençlidir; bu soketteyken gerilim kaynağına değdirmek kısa devre yapar, sigorta atar.' },
  { t: 'multimetre', q: 'Diyot testinde silisyum diyot doğru yönde yaklaşık ne gösterir?', a: ['0,5 – 0,7 V', 'OL', '0 V', '5 V'], e: 'Doğru yönde iletim gerilimi (0,5–0,7 V) okunur; ters yönde OL görünür.' },
  // opamp
  { t: 'opamp', q: 'Eviren yükselteçte R<sub>giriş</sub> = 10 kΩ, R<sub>f</sub> = 47 kΩ ise kazanç kaçtır?', a: ['−4,7', '4,7', '5,7', '−0,21'], e: 'A<sub>v</sub> = −R<sub>f</sub> / R<sub>giriş</sub> = −47 / 10 = −4,7.' },
  { t: 'opamp', q: 'Evirmeyen yükselteçte R1 = 10 kΩ, R<sub>f</sub> = 90 kΩ ise kazanç kaçtır?', a: ['10', '9', '−9', '0,9'], e: 'A<sub>v</sub> = 1 + R<sub>f</sub> / R1 = 1 + 9 = 10.' },
  { t: 'opamp', q: 'İdeal op-amp için hangisi doğrudur?', a: ['Girişlerinden akım akmaz', 'Giriş direnci sıfırdır', 'Kazancı 1\'dir', 'Çıkış direnci sonsuzdur'], e: 'İdeal op-amp: sonsuz kazanç, sonsuz giriş direnci (girişten akım akmaz), sıfır çıkış direnci.' },
  { t: 'opamp', q: '±12 V ile beslenen op-amp\'ın girişine kazancı −10 olan devrede 2 V uygulanırsa çıkış ne olur?', a: ['Yaklaşık −10,5 V\'ta doyuma gider', '−20 V', '+20 V', '−2 V'], e: 'Hesap −20 V verir ama çıkış beslemeyi aşamaz; yaklaşık −10,5 V\'ta kırpılır.' },
  { t: 'opamp', q: 'Kazancı 1 olan, gerilimi değiştirmeden kaynağı yükten ayıran devre hangisidir?', a: ['Gerilim izleyici (buffer)', 'Eviren yükselteç', 'Karşılaştırıcı', 'Toplayıcı'], e: 'Çıkış doğrudan − girişe bağlanır: A<sub>v</sub> = 1.' },
  { t: 'opamp', q: 'Geri beslemesiz op-amp\'ta U<sub>+</sub> > U<sub>−</sub> ise çıkış ne olur?', a: ['Pozitif doyum', 'Negatif doyum', '0 V', 'U<sub>+</sub>\'ya eşit'], e: 'Açık çevrimde kazanç çok büyüktür; küçük bir fark bile çıkışı doyuma götürür. Bu karşılaştırıcı çalışmasıdır.' },
  { t: 'opamp', q: '741 entegresinde çıkış hangi bacaktır?', a: ['6', '2', '3', '7'], e: '741: 2 eviren giriş, 3 evirmeyen giriş, 4 −V, 6 çıkış, 7 +V.' },
  // ohm
  { t: 'ohm', q: '12 V kaynağa 600 Ω direnç bağlanırsa akım kaç olur?', a: ['20 mA', '2 mA', '200 mA', '7,2 A'], e: 'I = V / R = 12 / 600 = 0,02 A = 20 mA.' },
  { t: 'ohm', q: 'Bir dirençten 3 mA geçiyor ve uçlarında 6 V var. Direnç kaçtır?', a: ['2 kΩ', '18 Ω', '200 Ω', '0,5 kΩ'], e: 'R = V / I = 6 / 0,003 = 2000 Ω = 2 kΩ.' },
  { t: 'ohm', q: '220 Ω dirençten 0,1 A geçerse uçlarındaki gerilim kaçtır?', a: ['22 V', '2,2 V', '220 V', '2200 V'], e: 'V = I × R = 0,1 × 220 = 22 V.' },
  { t: 'ohm', q: '100 Ω dirençten 0,2 A geçiyor. Harcanan güç kaçtır?', a: ['4 W', '20 W', '2 W', '0,4 W'], e: 'P = I² × R = 0,2² × 100 = 0,04 × 100 = 4 W.' },
  { t: 'ohm', q: 'Gerilim sabitken direnç iki katına çıkarsa akım ne olur?', a: ['Yarıya iner', 'İki katına çıkar', 'Değişmez', 'Dört katına çıkar'], e: 'I = V / R. Direnç ile akım ters orantılıdır.' },
  { t: 'ohm', q: 'Direncin üzerinde 0,2 W harcanıyor. Güç değeri en az 2 katı seçilecek. Hangi direnç uygundur?', a: ['1/2 W', '1/8 W', '1/4 W', 'Fark etmez'], e: 'Güç değeri harcanan gücün en az 2 katı seçilmeli: 0,4 W → 1/2 W.' },
  // seri-paralel
  { t: 'seri-paralel', q: '100 Ω, 220 Ω ve 680 Ω seri bağlanırsa eşdeğer direnç kaçtır?', a: ['1000 Ω', '58 Ω', '680 Ω', '320 Ω'], e: 'Seride dirençler toplanır: 100 + 220 + 680 = 1000 Ω.' },
  { t: 'seri-paralel', q: 'İki adet 10 kΩ direnç paralel bağlanırsa eşdeğer direnç kaçtır?', a: ['5 kΩ', '20 kΩ', '10 kΩ', '1 kΩ'], e: 'n eşit direnç paralelde R / n: 10 / 2 = 5 kΩ.' },
  { t: 'seri-paralel', q: '6 Ω ve 3 Ω paralel bağlanırsa eşdeğer direnç kaçtır?', a: ['2 Ω', '9 Ω', '4,5 Ω', '3 Ω'], e: '(6 × 3) / (6 + 3) = 18 / 9 = 2 Ω.' },
  { t: 'seri-paralel', q: 'Seri bağlı dirençlerde hangisi her dirençte aynıdır?', a: ['Akım', 'Gerilim', 'Güç', 'Hiçbiri'], e: 'Seri devrede tek yol olduğu için akım her yerde aynıdır.' },
  { t: 'seri-paralel', q: 'Paralel bağlı dirençlerde hangisi her dirençte aynıdır?', a: ['Gerilim', 'Akım', 'Güç', 'Direnç'], e: 'Paralel elemanlar aynı iki noktaya bağlı olduğu için gerilimleri aynıdır.' },
  { t: 'seri-paralel', q: 'Paralel bağlı dirençlerin eşdeğeri için hangisi doğrudur?', a: ['En küçük dirençten de küçüktür', 'En büyük dirençten büyüktür', 'Dirençlerin toplamına eşittir', 'Ortalamasına eşittir'], e: 'Paralel bağlamak akıma yeni yollar açar; toplam direnç en küçük dirençten de küçük olur.' },
  // kirchhoff
  { t: 'kirchhoff', q: 'Bir düğüme 8 A giriyor, bir koldan 5 A çıkıyor. Diğer koldan kaç amper çıkar?', a: ['3 A', '13 A', '5 A', '8 A'], e: 'Akımlar Yasası: giren = çıkan. 8 = 5 + x → x = 3 A.' },
  { t: 'kirchhoff', q: '12 V kaynağa seri bağlı iki dirençten birinde 5 V düşüyor. Diğerinde kaç volt düşer?', a: ['7 V', '17 V', '5 V', '12 V'], e: 'Gerilimler Yasası: 12 = 5 + x → x = 7 V.' },
  { t: 'kirchhoff', q: '10 V girişli gerilim bölücüde R1 = R2. Çıkış gerilimi kaçtır?', a: ['5 V', '10 V', '2,5 V', '0 V'], e: 'Eşit dirençler gerilimi ikiye böler: 10 × R / 2R = 5 V.' },
  { t: 'kirchhoff', q: 'Kirchhoff\'un Gerilimler Yasası neyi söyler?', a: ['Kapalı çevrede gerilim düşümlerinin toplamı kaynak gerilimine eşittir', 'Düğüme giren akım çıkan akıma eşittir', 'Akım dirençle doğru orantılıdır', 'Güç gerilimin karesiyle artar'], e: 'Gerilimler Yasası kapalı çevre için, Akımlar Yasası düğüm için geçerlidir.' },
  // kondansator
  { t: 'kondansator', q: 'Üzerinde "104" yazan kondansatörün değeri nedir?', a: ['100 nF', '104 pF', '10 nF', '1 µF'], e: '10 ve 4 sıfır: 100 000 pF = 100 nF.' },
  { t: 'kondansator', q: '"222" kodlu kondansatör kaç nF\'tır?', a: ['2,2 nF', '22 nF', '222 nF', '0,22 nF'], e: '22 ve 2 sıfır: 2200 pF = 2,2 nF.' },
  { t: 'kondansator', q: 'Hangi kondansatör türü kutupludur?', a: ['Elektrolitik', 'Seramik', 'Polyester', 'Mika'], e: 'Elektrolitik kondansatörler kutupludur; ters bağlanırsa zarar görür.' },
  { t: 'kondansator', q: '10 kΩ ve 100 µF ile kurulan RC devresinde τ kaç saniyedir?', a: ['1 s', '10 s', '0,1 s', '5 s'], e: 'τ = R × C = 10 000 × 0,0001 = 1 s. Tam dolma 5τ = 5 s.' },
  { t: 'kondansator', q: 'İki adet 10 µF kondansatör paralel bağlanırsa toplam kapasite kaçtır?', a: ['20 µF', '5 µF', '10 µF', '100 µF'], e: 'Kondansatörlerde paralelde kapasiteler toplanır.' },
  // diyot
  { t: 'diyot', q: 'Silisyum diyodun iletim yönündeki gerilim düşümü yaklaşık kaçtır?', a: ['0,7 V', '0,3 V', '1,5 V', '5 V'], e: 'Silisyumda ~0,7 V, germanyumda ~0,3 V.' },
  { t: 'diyot', q: 'Diyot gövdesindeki şerit hangi ucu gösterir?', a: ['Katot', 'Anot', 'Beyz', 'Gate'], e: 'Şeritli uç katottur.' },
  { t: 'diyot', q: '5 V ile 20 mA\'de çalışan 2 V\'luk kırmızı LED için seri direnç kaç olmalıdır?', a: ['150 Ω', '250 Ω', '100 Ω', '350 Ω'], e: 'R = (5 − 2) / 0,02 = 150 Ω.' },
  { t: 'diyot', q: 'LED\'in uzun bacağı hangi uçtur?', a: ['Anot (+)', 'Katot (−)', 'Toprak', 'Fark etmez'], e: 'Uzun bacak anot (+), kısa bacak katottur (−).' },
  { t: 'diyot', q: 'Gerilimi sabit tutmak için ters yönde kullanılan diyot hangisidir?', a: ['Zener diyot', 'LED', 'Doğrultma diyodu', 'Fotodiyot'], e: 'Zener diyot ters polarmada belirli bir gerilimde iletime geçer ve gerilimi sabitler.' },
  // transistor
  { t: 'transistor', q: 'BJT transistörün uçları hangileridir?', a: ['Beyz, Kollektör, Emiter', 'Anot, Katot, Gate', 'Drain, Source, Gate', 'Faz, Nötr, Toprak'], e: 'BJT: B, C, E. Drain/Source/Gate MOSFET uçlarıdır.' },
  { t: 'transistor', q: 'β = 100 ve I<sub>B</sub> = 2 mA ise I<sub>C</sub> kaçtır (aktif bölge)?', a: ['200 mA', '50 mA', '2 mA', '102 mA'], e: 'I<sub>C</sub> = β × I<sub>B</sub> = 100 × 2 mA = 200 mA.' },
  { t: 'transistor', q: 'Transistör anahtar olarak kullanılırken "kapalı anahtar" gibi tam iletimde olduğu bölge hangisidir?', a: ['Doyum', 'Kesim', 'Aktif', 'Kırılma'], e: 'Doyumda transistör tam iletimdedir; kesimde ise hiç iletmez.' },
  { t: 'transistor', q: 'Transistörle röle sürerken bobine ters paralel bağlanan eleman nedir?', a: ['Diyot', 'Kondansatör', 'LED', 'Sigorta'], e: 'Serbest geçiş diyodu, bobinin ters gerilimini söndürür ve transistörü korur.' },
  { t: 'transistor', q: 'NPN transistör sembolünde emiterdeki ok hangi yöndedir?', a: ['Dışarı doğru', 'İçeri doğru', 'Ok yoktur', 'Beyze doğru'], e: 'NPN\'de ok dışarı, PNP\'de içeri bakar.' },
  // ac
  { t: 'ac', q: 'Şebeke geriliminin etkin değeri 230 V ise tepe değeri yaklaşık kaçtır?', a: ['325 V', '230 V', '163 V', '460 V'], e: 'U<sub>tepe</sub> = U<sub>rms</sub> × √2 = 230 × 1,414 ≈ 325 V.' },
  { t: 'ac', q: 'Frekansı 50 Hz olan bir sinyalin periyodu kaçtır?', a: ['20 ms', '50 ms', '2 ms', '0,5 s'], e: 'T = 1 / f = 1 / 50 = 0,02 s = 20 ms.' },
  { t: 'ac', q: 'Tepe değeri 10 V olan sinüsün tepeden tepeye değeri kaçtır?', a: ['20 V', '10 V', '7,07 V', '14,1 V'], e: 'U<sub>tt</sub> = 2 × U<sub>tepe</sub> = 20 V.' },
  { t: 'ac', q: 'Tepe değeri 100 V olan sinüsün etkin değeri yaklaşık kaçtır?', a: ['70,7 V', '63,7 V', '141 V', '50 V'], e: 'U<sub>rms</sub> = 0,707 × U<sub>tepe</sub> = 70,7 V.' },
  { t: 'ac', q: 'Multimetrenin AC gerilim kademesi hangi değeri gösterir?', a: ['Etkin değer', 'Tepe değeri', 'Tepeden tepeye değer', 'Anlık değer'], e: 'Multimetreler AC\'de etkin (rms) değeri gösterir; osiloskopta ise U<sub>tt</sub> okunur.' },
  { t: 'ac', q: 'Frekans arttıkça kondansatörün kapasitif reaktansı (X<sub>C</sub>) ne olur?', a: ['Azalır', 'Artar', 'Değişmez', 'Sıfır olur'], e: 'X<sub>C</sub> = 1 / (2πfC). Frekans paydada olduğu için artınca X<sub>C</sub> azalır.' },
  // trafo
  { t: 'trafo', q: 'Primeri 1000, sekonderi 50 sarım olan trafoya 220 V uygulanırsa sekonder gerilimi kaçtır?', a: ['11 V', '22 V', '4400 V', '5 V'], e: 'U<sub>s</sub> = 220 × 50 / 1000 = 11 V.' },
  { t: 'trafo', q: 'Trafo neden doğru akımla (DC) çalışmaz?', a: ['DC\'de manyetik alan değişmediği için sekonderde gerilim indüklenmez', 'DC gerilimi çok yüksek olduğu için', 'Nüve DC\'yi iletmediği için', 'Sargılar DC\'de kısa devre olduğu için sekonder yanar'], e: 'İndüksiyon için değişen manyetik alan gerekir. DC\'de alan sabittir; sekonderde gerilim oluşmaz.' },
  { t: 'trafo', q: 'Düşürücü trafoda hangisi doğrudur?', a: ['Primer sarım sayısı sekonderden fazladır', 'Sekonder sarım sayısı primerden fazladır', 'Sarım sayıları eşittir', 'Sekonder akımı primerden küçüktür'], e: 'N<sub>p</sub> > N<sub>s</sub> ise gerilim düşer, akım ise artar.' },
  { t: 'trafo', q: 'Trafo nüvesi neden ince sac plakalardan yapılır?', a: ['Fuko (girdap) akımı kayıplarını azaltmak için', 'Daha hafif olsun diye', 'Sarım sayısını artırmak için', 'Gerilimi yükseltmek için'], e: 'Yalıtılmış ince saclar nüvede dolaşan girdap akımlarını küçültür, ısınmayı ve kaybı azaltır.' },
  { t: 'trafo', q: 'Dönüştürme oranı 10:1 olan ideal trafonun sekonderinden 2 A çekiliyor. Primer akımı kaçtır?', a: ['0,2 A', '20 A', '2 A', '0,02 A'], e: 'Akım sarım oranıyla ters orantılıdır: I<sub>p</sub> = 2 / 10 = 0,2 A.' },
  { t: 'trafo', q: 'Basit DC güç kaynağında trafodan sonra sırasıyla hangi bölümler gelir?', a: ['Doğrultucu → filtre → regülatör', 'Filtre → doğrultucu → regülatör', 'Regülatör → filtre → doğrultucu', 'Doğrultucu → regülatör → trafo'], e: 'Önce AC doğrultulur, sonra kondansatörle filtrelenir, en son regülatör sabit gerilim verir.' },
  // regulator
  { t: 'regulator', q: '7812 regülatörün çıkış gerilimi kaçtır?', a: ['+12 V', '+7,8 V', '−12 V', '+78 V'], e: '78xx serisinde son iki rakam çıkış gerilimidir: 7812 → +12 V.' },
  { t: 'regulator', q: '7805\'in düzgün çalışması için giriş gerilimi en az yaklaşık kaç volt olmalıdır?', a: ['7 V', '5 V', '5,7 V', '12 V'], e: 'Giriş, çıkıştan en az yaklaşık 2 V fazla olmalı: 5 + 2 = 7 V.' },
  { t: 'regulator', q: '7805, 15 V girişle 0,5 A akım veriyor. Regülatörde ısıya dönüşen güç kaçtır?', a: ['5 W', '2,5 W', '7,5 W', '10 W'], e: 'P = (15 − 5) × 0,5 = 5 W. Soğutucu şarttır.' },
  { t: 'regulator', q: 'LM317\'de R1 = 240 Ω, R2 = 1,68 kΩ ise çıkış gerilimi kaçtır?', a: ['10 V', '8,75 V', '12 V', '7 V'], e: 'V = 1,25 × (1 + 1680 / 240) = 1,25 × 8 = 10 V.' },
  { t: 'regulator', q: 'Negatif sabit gerilim veren regülatör serisi hangisidir?', a: ['79xx', '78xx', 'LM317', 'AMS1117'], e: '79xx serisi negatif gerilim verir; örneğin 7905 → −5 V.' },
  { t: 'regulator', q: 'Verimi en yüksek, en az ısınan regülatör türü hangisidir?', a: ['Anahtarlamalı (buck)', 'Zener diyotlu', '78xx lineer', 'LM317 lineer'], e: 'Anahtarlamalı regülatörlerde verim %80–95\'tir; lineer regülatörler fazla gerilimi ısıya çevirir.' },
  // sensorler
  { t: 'sensorler', q: 'LDR\'nin üzerine düşen ışık artarsa direnci ne olur?', a: ['Azalır', 'Artar', 'Değişmez', 'Sonsuz olur'], e: 'LDR ışık arttıkça daha iyi iletir; direnci azalır.' },
  { t: 'sensorler', q: 'Sıcaklık arttıkça direnci azalan termistör hangisidir?', a: ['NTC', 'PTC', 'LDR', 'VDR'], e: 'NTC: negatif sıcaklık katsayısı. PTC\'de ise direnç artar.' },
  { t: 'sensorler', q: 'LM35\'in çıkışında 320 mV ölçülüyor. Sıcaklık kaç °C\'dir?', a: ['32 °C', '3,2 °C', '320 °C', '16 °C'], e: 'LM35: 10 mV/°C. 320 / 10 = 32 °C.' },
  { t: 'sensorler', q: 'İnsan hareketini algılamak için en uygun sensör hangisidir?', a: ['PIR', 'LDR', 'LM35', 'Reed röle'], e: 'PIR, vücudun yaydığı kızılötesi ışınımdaki değişimi algılar.' },
  { t: 'sensorler', q: 'HC-SR04\'te Echo ucu 1160 µs boyunca 1 kaldı. Mesafe yaklaşık kaç cm\'dir?', a: ['20 cm', '40 cm', '10 cm', '116 cm'], e: 'Mesafe = 1160 × 0,0343 / 2 ≈ 20 cm. Ses gidip döndüğü için 2\'ye bölünür.' },
  { t: 'sensorler', q: 'Yalnız metal cisimleri dokunmadan algılayan endüstriyel sensör hangisidir?', a: ['Endüktif yaklaşım sensörü', 'Kapasitif yaklaşım sensörü', 'LDR', 'DHT11'], e: 'Endüktif sensör yalnız metali algılar; kapasitif sensör plastik ve sıvı gibi her maddeyi algılayabilir.' },
  // role
  { t: 'role', q: 'Röle çekmediği (bobinde akım olmadığı) durumda COM ucu hangi uca bağlıdır?', a: ['NC', 'NO', 'Hiçbirine', 'Bobine'], e: 'NC: normalde kapalı. Röle bırakmışken COM–NC bağlıdır; çekince COM–NO bağlanır.' },
  { t: 'role', q: 'Röle bobinine ters paralel diyot neden bağlanır?', a: ['Bobin akımı kesilince oluşan ters gerilimden transistörü korumak için', 'Röleyi daha hızlı çekmek için', 'Kontakların ark yapmasını önlemek için', 'Bobin gerilimini yükseltmek için'], e: 'Bobin akımı kesilince yüksek ters gerilim oluşur; diyot bu enerjiyi söndürür.' },
  { t: 'role', q: 'Bir çıkış en çok 20 mA verebiliyor, 5 V röle bobini ise 80 mA çekiyor. Röle nasıl çalıştırılır?', a: ['Transistörle sürülür', 'Çıkışa doğrudan bağlanır', 'Bobine seri direnç bağlanır', 'Kontakları birleştirilir'], e: 'Çıkışın küçük akımı transistörün beyzine gider. Bobinin 80 mA\'i transistörden geçer.' },
  { t: 'role', q: '12 V röle bobininin direnci 240 Ω ise bobin akımı kaçtır?', a: ['50 mA', '20 mA', '2,88 A', '500 mA'], e: 'I = V / R = 12 / 240 = 0,05 A = 50 mA.' },
  { t: 'role', q: 'Mekanik parçası olmayan, sessiz ve hızlı çalışan röle hangisidir?', a: ['Katı hal rölesi (SSR)', 'Kontaktör', 'Reed röle', 'Zaman rölesi'], e: 'SSR yarı iletkenle anahtarlama yapar; kontak aşınması yoktur.' },
  { t: 'role', q: 'Rölenin en önemli faydalarından biri hangisidir?', a: ['Kontrol devresi ile yük devresini elektriksel olarak ayırması', 'Gerilimi yükseltmesi', 'AC\'yi DC\'ye çevirmesi', 'Akımı sınırlaması'], e: 'Bobin ve kontaklar arasında elektriksel bağlantı yoktur: 5 V\'luk devre 230 V\'luk yükü güvenle anahtarlar.' },
  // motor
  { t: 'dc-motor', q: 'DC motorun dönüş yönünü değiştirmek için kullanılan devre hangisidir?', a: ['H köprüsü', 'Gerilim bölücü', 'Köprü doğrultucu', 'Gerilim izleyici'], e: 'H köprüsü, dört anahtarla motor uçlarındaki gerilimin yönünü çevirir.' },
  { t: 'dc-motor', q: 'H köprüsünde aynı koldaki üst ve alt anahtar birlikte kapanırsa ne olur?', a: ['Kaynak kısa devre olur', 'Motor hızlanır', 'Motor fren yapar', 'Motor geri döner'], e: 'Üst ve alt anahtar birlikte iletirse +V doğrudan toprağa bağlanır; anahtarlar yanar.' },
  { t: 'dc-motor', q: 'L298N\'de IN1 = LOW, IN2 = HIGH ise motor ne yapar?', a: ['Geri döner', 'İleri döner', 'Durur', 'Fren yapar'], e: 'IN1 HIGH, IN2 LOW ileri; tersi geri; ikisi aynıysa durur ya da fren yapar.' },
  { t: 'dc-motor', q: 'DC motorun hızı Arduino ile en kolay nasıl ayarlanır?', a: ['PWM ile (analogWrite)', 'digitalWrite ile', 'Motora seri direnç takarak', 'delay süresini değiştirerek'], e: 'PWM ile ortalama gerilim, dolayısıyla hız değişir. Seri direnç çok ısınır ve torku düşürür.' },
  { t: 'servo-motor', q: 'Servo motor 90°\'ye gitmesi için yaklaşık kaç ms genişliğinde darbe ister?', a: ['1,5 ms', '1 ms', '2 ms', '20 ms'], e: 'Yaklaşık 1 ms → 0°, 1,5 ms → 90°, 2 ms → 180°. Darbeler 20 ms\'de bir tekrarlanır.' },
  { t: 'motor', q: 'Adım açısı 1,8° olan step motor bir turu kaç adımda tamamlar?', a: ['200', '180', '360', '100'], e: '360 / 1,8 = 200 adım.' },
  { t: 'motor', q: 'Hep aynı yöne dönen küçük bir DC fan Arduino ile nasıl sürülür?', a: ['Bir transistörle', 'Doğrudan pinden', 'Kontaktörle', 'Potansiyometreyle'], e: 'Yön değişmeyecekse tek transistör yeter. İki yön gerekiyorsa H köprüsü kullanılır.' },
  { t: 'motor', q: 'Transistörle sürülen DC motora ters paralel bağlanan diyot ne işe yarar?', a: ['Transistörü ters gerilimden korur', 'Motoru hızlandırır', 'Motorun yönünü değiştirir', 'Pinin akımını artırır'], e: 'Motor kapanınca ters gerilim üretir. Bu akım diyottan geçerek söner.' },
  { t: 'motor', q: 'Büyük akım çeken bir motorda neden lojik seviyeli MOSFET kullanılır?', a: ['Daha az ısınır', 'Motoru ters döndürür', 'Diyot gerektirmez', 'Şebekeye doğrudan bağlanır'], e: 'İletimdeki direnci çok küçüktür, üzerinde az güç harcanır.' },
  { t: 'motor', q: 'A4988 sürücüsünde motoru bir adım döndüren sinyal hangi uca verilir?', a: ['STEP', 'DIR', 'GND', 'ENA'], e: 'STEP ucuna gelen her darbe bir adımdır. DIR yönü belirler.' },
  { t: 'motor', q: 'Şebekeyle çalışan bir pompayı Arduino ile açıp kapatmak için hangisi kullanılır?', a: ['Röle', 'L298N', 'ULN2003', 'A4988'], e: 'Röle, şebeke devresini Arduino’dan ayırır. L298N, ULN2003 ve A4988 DC gerilimle çalışan sürücülerdir.' },
  // arduino
  { t: 'analog-giris', q: 'analogRead(A0) 614 değerini okudu. Pindeki gerilim yaklaşık kaçtır?', a: ['3 V', '6,1 V', '2,4 V', '1,2 V'], e: 'V = 614 × 5 / 1023 ≈ 3 V.' },
  // 555
  { t: '555', q: '555 entegresinin çıkış bacağı hangisidir?', a: ['3', '2', '6', '7'], e: '1 GND, 2 Tetikleme, 3 Çıkış, 4 Reset, 5 Kontrol, 6 Eşik, 7 Deşarj, 8 V<sub>cc</sub>.' },
  { t: '555', q: '555\'in 4. bacağı (Reset) kullanılmıyorsa nereye bağlanır?', a: ['V<sub>cc</sub>\'ye', 'Toprağa', 'Çıkışa', 'Boşta bırakılır'], e: 'Reset 0 olursa çıkış 0 olur. Kullanılmıyorsa V<sub>cc</sub>\'ye bağlanır.' },
  { t: '555', q: 'Sürekli kare dalga üreten 555 çalışma biçimi hangisidir?', a: ['Kararsız (astable)', 'Tek kararlı (monostable)', 'Çift kararlı (bistable)', 'Doyum'], e: 'Kararsız çalışmada çıkış kendiliğinden sürekli 1 ve 0 arasında gidip gelir.' },
  { t: '555', q: 'Tek kararlı 555\'te R = 100 kΩ ve C = 10 µF ise çıkış süresi yaklaşık kaçtır?', a: ['1,1 s', '0,69 s', '11 s', '1 s'], e: 't = 1,1 × R × C = 1,1 × 100 000 × 0,00001 = 1,1 s.' },
  { t: '555', q: 'Kararsız 555\'te R1 = 1 kΩ, R2 = 10 kΩ, C = 10 µF ise frekans yaklaşık kaçtır?', a: ['6,9 Hz', '13 Hz', '1,4 Hz', '69 Hz'], e: 'f = 1,44 / ((R1 + 2R2) C) = 1,44 / (21 000 × 0,00001) ≈ 6,9 Hz.' },
  { t: '555', q: '555 içindeki dirençler V<sub>cc</sub>\'yi hangi eşik gerilimlerine böler?', a: ['1/3 ve 2/3 V<sub>cc</sub>', '1/2 ve 1 V<sub>cc</sub>', '1/4 ve 3/4 V<sub>cc</sub>', '0 ve V<sub>cc</sub>'], e: 'Üç eşit 5 kΩ direnç, 1/3 ve 2/3 V<sub>cc</sub> eşiklerini oluşturur. Kondansatör bu iki değer arasında dolup boşalır.' },
  // lojik
  { t: 'lojik', q: 'VE (AND) kapısında A = 1, B = 0 ise çıkış nedir?', a: ['0', '1', 'Belirsiz', 'A\'ya eşit'], e: 'VE kapısı yalnızca tüm girişler 1 iken 1 verir.' },
  { t: 'lojik', q: 'VEYA (OR) kapısında A = 0, B = 1 ise çıkış nedir?', a: ['1', '0', 'Belirsiz', 'B\'nin tersi'], e: 'VEYA kapısında girişlerden biri 1 ise çıkış 1\'dir.' },
  { t: 'ozel-veya', q: 'Girişler birbirinden farklıyken 1 veren kapı hangisidir?', a: ['ÖZEL VEYA KAPISI (XOR)', 'VE KAPISI (AND)', 'VEYA DEĞİL KAPISI (NOR)', 'DEĞİL KAPISI (NOT)'], e: 'XOR: 0-1 ve 1-0 durumlarında çıkış 1.' },
  { t: 've-degil', q: 'Evrensel kapı olarak bilinen kapı hangisidir?', a: ['VE DEĞİL KAPISI (NAND)', 'VE KAPISI (AND)', 'VEYA KAPISI (OR)', 'ÖZEL VEYA KAPISI (XOR)'], e: 'NAND (ve NOR) ile diğer tüm kapılar kurulabilir.' },
  { t: 'lojik', q: '3 girişli bir kapının doğruluk tablosunda kaç satır vardır?', a: ['8', '6', '3', '9'], e: '2³ = 8 satır.' },
  { t: 've-degil', q: '7400 entegresinin içinde hangi kapılar bulunur?', a: ['VE DEĞİL KAPISI (NAND)', 'VE KAPISI (AND)', 'DEĞİL KAPISI (NOT)', 'VEYA KAPISI (OR)'], e: '7400 dört adet 2 girişli NAND kapısı içerir.' },
];

const COUNT = 10;

Q.push(...Q6, ...QF);

export function renderQuiz(el, params) {
  // sel: 'hepsi' | 'ders:<id>' | konu id
  let course = params.konu && courseOf(params.konu) ? courseOf(params.konu).id
    : COURSES.some((c) => c.id === params.ders) ? params.ders : 'hepsi';
  let sel = params.konu && courseOf(params.konu) ? params.konu : course === 'hepsi' ? 'hepsi' : 'ders:' + course;

  // Ödev modu: #/test?odev=<id>&k=<konu>&n=<soru sayısı>
  const hw = params.odev && /^[a-z0-9:-]{1,40}$/.test(params.k || '') ? { id: params.odev, n: Math.min(20, Math.max(5, +params.n || 10)) } : null;
  if (hw) sel = params.k;
  if (!hw && birimById(params.birim)) { sel = 'birim:' + params.birim; course = 'hepsi'; }
  const isBirim = () => sel.startsWith('birim:');
  const count = () => (isBirim() ? Math.max(15, testTopics(birimById(sel.slice(6)) || { bolumler: [] }).length) : COUNT);

  const matches = (q) => {
    if (sel === 'hepsi') return true;
    if (sel.startsWith('ders:')) return COURSES.find((c) => 'ders:' + c.id === sel).ids.includes(q.t);
    if (isBirim()) return testTopics(birimById(sel.slice(6)) || { bolumler: [] }).includes(q.t);
    if (sel === 'arduino') return testTopics(birimById('mk11-2')).includes(q.t); // kaldırılan konuya verilmiş eski ödevler
    return q.t === sel;
  };

  // Birim testinde sorular konulara eşit dağıtılır, böylece hiçbir konu atlanmaz
  const pick = (n) => {
    const all = shuffle(Q.filter(matches));
    if (!isBirim()) return all.slice(0, n);
    const by = shuffle([...new Set(all.map((q) => q.t))]).map((t) => all.filter((q) => q.t === t));
    const out = [];
    for (let k = 0; out.length < n && by.some((a) => a[k]); k++) by.forEach((a) => { if (a[k] && out.length < n) out.push(a[k]); });
    return shuffle(out);
  };

  function start() {
    const qs = pick(hw ? hw.n : count()).map((q) => ({ ...q, opts: shuffle(q.a) }));
    run(qs);
  }

  function menu() {
    dilTemizle(el);
    const best = store.get('quizBest', {});
    if (isBirim()) {
      const b = birimById(sel.slice(6));
      el.innerHTML = `
        <a class="back" href="#/birim/${b.id}">← ${b.no}. Öğrenme Birimi</a>
        <h1 class="page-title">Birim testi</h1>
        <p class="page-sub">${b.no}. Öğrenme Birimi: ${b.title}</p>
        <div class="card">
          <p style="margin-top:0">Her konudan en az bir soru, toplam <b>${Math.min(count(), Q.filter(matches).length)} soru</b>.${best[sel] != null ? ` En iyi sonucun: %${best[sel]}` : ''}</p>
          <button class="btn block" id="go">Teste başla</button>
        </div>`;
      $('#go', el).addEventListener('click', start);
      return;
    }
    const c = COURSES.find((x) => x.id === course);
    el.innerHTML = `
      <h1 class="page-title">Kendini Dene</h1>
      <p class="page-sub">Ders ve konu seç, ${COUNT} soruluk mini testi çöz. Her sorudan sonra açıklamasını gör.</p>
      <div class="seg" id="qc"><button data-c="hepsi" class="${course === 'hepsi' ? 'on' : ''}">Tümü</button>
        ${COURSES.map((x) => `<button data-c="${x.id}" class="${x.id === course ? 'on' : ''}">${x.short}</button>`).join('')}</div>
      <div class="card">
        ${c ? `<div class="lbl" style="font-weight:600;font-size:.9rem;margin-bottom:8px">Konu</div>
        <div class="chips" id="tp">
          <button class="chip ${sel === 'ders:' + c.id ? 'on' : ''}" data-t="ders:${c.id}">Dersin tamamı</button>
          ${c.ids.map((id) => TOPICS.find((t) => t.id === id)).map((t) => `<button class="chip ${t.id === sel ? 'on' : ''}" data-t="${t.id}">${t.title}</button>`).join('')}
        </div>` : '<p class="small muted" style="margin-top:0">Bütün derslerin konularından karışık sorular gelir.</p>'}
        <p class="small muted" id="info"></p>
        <button class="btn block" id="go">Teste başla</button>
      </div>`;
    const info = () => {
      const n = Q.filter(matches).length;
      const b = best[sel];
      $('#info', el).textContent = `${Math.min(n, COUNT)} soru` + (b != null ? ` · En iyi sonucun: %${b}` : '');
    };
    $$('#qc button', el).forEach((btn) => btn.addEventListener('click', () => {
      course = btn.dataset.c;
      sel = course === 'hepsi' ? 'hepsi' : 'ders:' + course;
      menu();
    }));
    $$('#tp .chip', el).forEach((ch) => ch.addEventListener('click', () => {
      sel = ch.dataset.t;
      $$('#tp .chip', el).forEach((x) => x.classList.toggle('on', x === ch));
      info();
    }));
    $('#go', el).addEventListener('click', start);
    info();
  }

  function run(qs) {
    let i = 0, score = 0;
    const wrong = [];
    function show() {
      const q = qs[i];
      const topic = TOPICS.find((t) => t.id === q.t);
      birimSec(HAZIR.get(q.t));
      el.innerHTML = `
        <div class="q-meta"><span>Soru ${i + 1} / ${qs.length}</span><span>${topic.title}</span></div>
        <div class="progress"><i style="width:${(i / qs.length) * 100}%"></i></div>
        <div class="card fade-in">
          <div class="q-text">${q.q}</div>${q.f ? `<div class="figure q-fig">${q.f()}</div>` : ''}
          <div class="opts">${q.opts.map((o, k) => `<button class="opt" data-k="${k}"><span class="l">${'ABCD'[k]}</span><span>${o}</span></button>`).join('')}</div>
          <div id="exp"></div>
        </div>`;
      dilTemizle(el);
      if (!HAZIR.has(q.t)) $$('.q-text, .q-fig, .opts', el).forEach((x) => turkceKalir(x));
      $$('.opt', el).forEach((b) => b.addEventListener('click', () => answer(+b.dataset.k)));
    }
    function answer(k) {
      const q = qs[i];
      const right = q.opts[k] === q.a[0];
      if (right) score++; else wrong.push(q);
      $$('.opt', el).forEach((b, j) => {
        b.disabled = true;
        if (q.opts[j] === q.a[0]) b.classList.add('right');
        else if (j === k) b.classList.add('wrong');
      });
      if (navigator.vibrate && !right) navigator.vibrate(60);
      $('#exp', el).innerHTML = `
        <div class="explain ${right ? 'note' : 'warn'}"><b>${right ? 'Doğru!' : 'Yanlış'}</b><span${HAZIR.has(q.t) ? '' : ' data-tr'}>${q.e}</span></div>
        <button class="btn block" id="nx">${i + 1 < qs.length ? 'Sonraki soru' : 'Sonucu gör'}</button>`;
      $('#nx', el).addEventListener('click', () => { i++; i < qs.length ? show() : finish(); });
      $('#nx', el).scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
    function finish() {
      const pct = Math.round((score / qs.length) * 100);
      const best = store.get('quizBest', {});
      const isBest = best[sel] == null || pct > best[sel];
      if (isBest) { best[sel] = pct; store.set('quizBest', best); }
      store.set('quizLast', { score, total: qs.length, topic: sel, date: Date.now() });
      const sending = student() ? sendResult({ konu: sel, dogru: score, toplam: qs.length, odev: hw?.id }) : null;
      const msg = pct === 100 ? 'Mükemmel! Hepsi doğru. 🏆' : pct >= 80 ? 'Çok iyi! Konuya hâkimsin.' : pct >= 50 ? 'Fena değil. Yanlışlarına bir göz at.' : 'Konuyu bir kez daha okumanı öneririm.';
      const r = 58, c = 2 * Math.PI * r;
      el.innerHTML = `
        <div class="card center fade-in">
          <svg class="score-ring" viewBox="0 0 140 140"><circle cx="70" cy="70" r="${r}" fill="none" stroke="var(--card-2)" stroke-width="14"/>
            <circle cx="70" cy="70" r="${r}" fill="none" stroke="var(--accent)" stroke-width="14" stroke-linecap="round" stroke-dasharray="${(c * pct) / 100} ${c}" transform="rotate(-90 70 70)"/>
            <text x="70" y="78" text-anchor="middle" font-size="28" font-weight="800" fill="currentColor">${score}/${qs.length}</text></svg>
          <h2 style="margin-top:0">${msg}</h2>
          <p class="muted">%${pct} başarı${isBest ? ' · Yeni rekor!' : ''}</p>
          ${hw ? `<p class="small muted" style="margin-top:-6px">Ödev: ${topicName(sel)}</p>` : ''}
          <div id="sent" class="small"></div>
          <div class="btn-row">${hw ? '<a class="btn" href="#/sinif">Ödevlerime dön</a><button class="btn ghost" id="again">Tekrar çöz</button>'
            : '<button class="btn" id="again">Yeni test</button><button class="btn ghost" id="menu">Konu değiştir</button>'}</div>
        </div>
        ${isBirim() ? `<h2>Konu konu durumun</h2><div class="list">${testTopics(birimById(sel.slice(6))).map((id) => {
          const n = qs.filter((q) => q.t === id).length, ok = n - wrong.filter((q) => q.t === id).length;
          return n ? `<a class="row-link" href="#/konu/${id}?birim=${sel.slice(6)}"><div><b>${TOPICS.find((t) => t.id === id).title}</b><small>${n} sorudan ${ok} doğru</small></div>
            <span class="badge ${ok === n ? '' : 'bad'}">${ok === n ? 'Tamam' : 'Tekrar et'}</span></a>` : '';
        }).join('')}</div>` : ''}
        ${wrong.length ? `<h2>Yanlış yaptıkların</h2>${wrong.map((q) => `<div class="card q-son"><b>${q.q}</b>${q.f ? `<div class="figure q-fig">${q.f()}</div>` : ''}<p style="margin:.4em 0 0">Doğru cevap: <b style="color:var(--good)">${q.a[0]}</b></p><p class="small muted" style="margin:.3em 0 0">${q.e}</p></div>`).join('')}` : ''}`;
      dilTemizle(el);
      $$('.q-son', el).forEach((x, k) => { if (!HAZIR.has(wrong[k].t)) turkceKalir(x); else if (EN) { birimSec(HAZIR.get(wrong[k].t)); ogeCevir(x); } });
      birimSec(null);
      $('#again', el).addEventListener('click', start);
      $('#menu', el)?.addEventListener('click', menu);
      if (sending) {
        $('#sent', el).innerHTML = '<p class="muted">Sonucun öğretmenine gönderiliyor…</p>';
        sending.then((r) => {
          const box = $('#sent', el);
          if (!box || !r) return;
          box.innerHTML = r.ok ? '<p style="color:var(--good);font-weight:600">✓ Sonucun öğretmenine gönderildi</p>'
            : `<div class="warn">${r.msg}</div>`;
        });
      }
    }
    show();
  }

  if (hw) start(); else menu();
}
