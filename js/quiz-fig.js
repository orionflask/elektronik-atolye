// Şemalı ve resimli test sorularının çizimleri (6. öğrenme birimi). İlk şık doğru cevaptır.
import { RES_DEFS, svg, zigH } from './topics-b6.js';
import { resAt } from './topics-ohm.js';
import { figNode, figLoop } from './topics-kir.js';
import { meter } from './topics-meter.js';
import { lcr } from './topics-lcr.js';
import { fig } from './topics-measure.js';
import { sym, schem, RULES } from './topics-sym.js';
import { codeFig, figS, figP } from './topics-cap.js';
import { coilPic, coilS, coilP } from './topics-coil.js';
import { figLamp, figZen, diodeScene, DIODE_JOBS } from './topics-diode.js';
import { figSw, symQ, bjtScene, BJT_JOBS } from './topics-bjt.js';
import { figLamps, figDrive, relayScene, RELAY_JOBS } from './topics-relay.js';
import { screen } from './topics-osc.js';
import { figRect, figFil, outWave, filtered, samples, RECT } from './topics-rect.js';
import { figReg, pinPic } from './topics-regu.js';
import { joint } from './topics-solder.js';
import { rulePic, cardPic } from './topics-pcb.js';
import { phasePic, wayPic } from './topics-etch.js';
import { wrongPic, ledPic } from './topics-asm.js';
import { stateFig, netFig } from './topics-devre.js';
import { gauge, SCALES } from './topics-alet.js';
import { vConn, vPlace, aConn, aPlace, clampPic } from './topics-vam.js';
import { scene, guardFig, symBox, closedFig, openFig } from './topics-kor.js';
import { kom, vav, dim, imp, led } from './topics-lamba.js';
import { front, two, home, ALL, KINDS } from './topics-priz.js';
import { room, sign, body } from './topics-isg.js';
import { aid, water, kacFig } from './topics-acil.js';
import { who } from './topics-kkd.js';
import { ruler, caliper, vernier, ERR } from './topics-uzun.js';
import { micro, scaleM, wire, luxFig, distFig } from './topics-mikro.js';
import { bell, ZIL, BINA, lock, diy } from './topics-zil.js';
import { cable, ekFig, bagFig, plugFig } from './topics-tes.js';
import { sigFig, fCon, wConn, phFig, meter as kwhFig } from './topics-guc.js';

const res = (v) => () => `<svg viewBox="0 0 310 90" role="img" aria-label="Renk bantlı direnç"><defs>${RES_DEFS}</defs><path d="M20 45H290" stroke="#8a9299" stroke-width="6"/>${resAt(v, 155, 45, 190)}</svg>`;
const dev = (body, h, name) => () => `<svg viewBox="0 0 240 ${h}" style="max-width:190px" role="img" aria-label="${name}">${body}</svg>`;

const sy = (k) => () => `<div style="max-width:200px;margin:0 auto">${sym(k, 'Sorulan sembol')}</div>`;

export const QF = [
  { t: 'direnc-turleri', q: 'Bu sembol hangi elemanındır?', f: () => svg('0 0 200 96', `<path d="M20 58H70M130 58H180"/><path d="${zigH(70, 58)}"/><circle cx="100" cy="58" r="34"/><path d="M50 6L70 24M70 13V24H59M72 2L90 18M90 7V18H79"/>`, ' style="max-width:230px" role="img" aria-label="Daire içinde direnç, dışarıdan gelen iki ok"'), a: ['LDR', 'Potansiyometre', 'Sabit direnç', 'Trimpot'], e: 'Dışarıdan gelen oklar ışığı gösterir. LDR ışığa duyarlı dirençtir.' },
  { t: 'renk-kodu', q: 'Bu direncin değeri nedir?', f: res(2200), a: ['2,2 kΩ', '220 Ω', '22 kΩ', '222 Ω'], e: 'Kırmızı 2, kırmızı 2, kırmızı × 100 → 22 × 100 = 2200 Ω = 2,2 kΩ.' },
  { t: 'renk-kodu', q: 'Bu direncin değeri nedir?', f: res(470), a: ['470 Ω', '47 Ω', '4,7 kΩ', '471 Ω'], e: 'Sarı 4, mor 7, kahverengi × 10 → 47 × 10 = 470 Ω.' },
  { t: 'seri-paralel', q: 'Kaynağın gördüğü eşdeğer direnç kaçtır?', f: () => fig({ kind: 'seri', E: 12, r: [1, 3] }), a: ['4 kΩ', '3 kΩ', '2 kΩ', '750 Ω'], e: 'Seri bağlı: 1 + 3 = 4 kΩ.' },
  { t: 'seri-paralel', q: 'Kaynağın gördüğü eşdeğer direnç kaçtır?', f: () => fig({ kind: 'par', E: 12, r: [6, 3], at: 'I' }), a: ['2 kΩ', '9 kΩ', '3 kΩ', '4,5 kΩ'], e: 'Paralel bağlı: (6 × 3) / (6 + 3) = 2 kΩ.' },
  { t: 'ohm', q: 'R1 üzerindeki gerilim 6 V ölçüldü. Devreden geçen akım kaçtır?', f: () => fig({ kind: 'seri', E: 9, r: [2, 1] }), a: ['3 mA', '12 mA', '6 mA', '1,5 mA'], e: 'I = V / R = 6 V / 2 kΩ = 3 mA. Seri devrede akım her yerde aynıdır.' },
  { t: 'kirchhoff', q: 'Soru işareti olan akım kaçtır?', f: () => figNode({ in: [7], out: [3, null], u: 'A' }), a: ['4 A', '10 A', '3 A', '7 A'], e: 'Akımlar Yasası: giren = çıkan. 7 − 3 = 4 A.' },
  { t: 'kirchhoff', q: 'Soru işareti olan gerilim kaçtır?', f: () => figLoop({ V: 12, v: [7, null] }), a: ['5 V', '19 V', '7 V', '12 V'], e: 'Gerilimler Yasası: 12 − 7 = 5 V.' },
  { t: 'multimetre', q: 'Multimetre bu konumda. Ne ölçülür?', f: dev(meter({ dial: 'ohm', com: true, red: 'v' }), 318, 'Multimetre, seçici Ω konumunda'), a: ['Direnç', 'Doğru gerilim', 'Akım', 'Alternatif gerilim'], e: 'Ω kademesi direnç ölçer. Devrenin enerjisi kesik olmalıdır.' },
  { t: 'multimetre', q: 'Pilin gerilimi ölçülecek. Buradaki hata nedir?', f: dev(meter({ dial: 'dcv', com: true, red: 'a10' }), 318, 'Multimetre, seçici DCV konumunda, kırmızı prob 10A soketinde'), a: ['Kırmızı prob 10A soketinde', 'Kademe yanlış', 'Siyah prob yanlış sokette', 'Hata yok'], e: 'Kırmızı prob VΩmA soketinde olmalı. 10A soketindeyken pile değerse kısa devre olur.' },
  { t: 'lcr', q: 'LCR metrenin soketine hangi eleman takılı?', f: dev(lcr({ mode: 'C', read: '97.8', unit: 'nF' }), 290, 'LCR metre, C seçili, 97,8 nF gösteriyor'), a: ['Kondansatör', 'Bobin', 'Direnç', 'Diyot'], e: 'C seçili ve birim nF. Farad, kapasitenin birimidir.' },
  { t: 'devre-olcme', q: 'Multimetre burada neyi ölçer?', f: () => fig({ kind: 'seri', E: 9, r: [1, 2], at: 'I', open: true, meter: true }), a: ['Devre akımını', 'R2\'nin gerilimini', 'R1\'in direncini', 'Kaynağın gerilimini'], e: 'Multimetre devreye seri girmiş. Bütün akım içinden geçer.' },
  { t: 'devre-olcme', q: 'Ölçülen değerler şemada. Arıza nerede?', f: () => fig({ kind: 'seri', E: 9, r: [1, 2], vals: { E: 9, v: [0, 9], i: 0 } }), a: ['R2 kopuk', 'R1 kısa devre', 'Arıza yok', 'Kaynak gerilim vermiyor'], e: 'Akım 0 ve bütün gerilim R2\'nin uçlarında. R1 kısa devre olsaydı akım geçerdi.' },
  // 7.1 Devre çizimi
  { t: 'devre-cizimi', q: 'Bu sembol hangi elemanındır?', f: sy('zener'), a: ['Zener diyot', 'LED', 'Diyot', 'Transistör'], e: 'Katot çizgisinin uçları kıvrıktır. Bu, zener diyodu gösterir.' },
  { t: 'devre-cizimi', q: 'Bu sembol hangi elemanındır?', f: sy('npn'), a: ['NPN transistör', 'PNP transistör', 'Röle', 'LED'], e: 'Emiter oku dışarı bakıyor: NPN.' },
  { t: 'devre-cizimi', q: 'Bu sembol hangi elemanındır?', f: sy('bobin'), a: ['Bobin', 'Direnç', 'Kondansatör', 'Sigorta'], e: 'Yan yana yarım daireler sarılmış teli gösterir.' },
  { t: 'devre-cizimi', q: 'Bu sembol hangi elemanındır?', f: sy('trafo'), a: ['Trafo', 'Röle', 'Motor', 'Bobin'], e: 'İki sargı ve aralarında nüve vardır.' },
  { t: 'devre-cizimi', q: 'Bu şemadaki çizim hatası nedir?', f: () => schem('ad'), a: ['İki elemana aynı ad verilmiş', 'Eğik hat çizilmiş', 'Birleşim noktaları eksik', 'Değerler yazılmamış'], e: 'İki direnç de R1 olmuş. Biri R2 olmalı.' },
  { t: 'devre-cizimi', q: 'Bu şemadaki çizim hatası nedir?', f: () => schem('nokta'), a: ['Birleşim noktaları eksik', 'Değerler yazılmamış', 'İki elemana aynı ad verilmiş', 'Hata yok'], e: 'Hatların birleştiği yere nokta konur.' },
  { t: 'devre-cizimi', q: 'Şekildeki iki hat için ne söylenir?', f: () => svg('0 0 130 96', RULES[2][3], ' style="max-width:190px" role="img" aria-label="Noktasız kesişen iki hat"'), a: ['Kesişir ama birbirine bağlı değildir', 'Birbirine bağlıdır', 'Kısa devre olmuştur', 'Hatlardan biri kopuktur'], e: 'Kesişme yerinde nokta yoksa hatlar bağlı değildir.' },
  { t: 'devre-cizimi', q: 'Devrede üç direnç var. Şemada nasıl adlandırılır?', a: ['R1, R2, R3', 'R, R, R', 'R1, R1, R1', 'D1, D2, D3'], e: 'Aynı tür elemanlar aynı harfle, sırayla numaralanır.' },
  // 7.2 Kondansatör
  { t: 'kondansator', q: 'Bu kondansatörün değeri nedir?', f: () => codeFig('103'), a: ['10 nF', '100 nF', '103 pF', '1 nF'], e: '10 ve 3 sıfır: 10 000 pF = 10 nF.' },
  { t: 'kondansator', q: 'Bu kondansatörün değeri nedir?', f: () => codeFig('473'), a: ['47 nF', '473 nF', '4,7 nF', '470 nF'], e: '47 ve 3 sıfır: 47 000 pF = 47 nF.' },
  { t: 'kondansator', q: 'A ile B arasındaki toplam kapasite kaçtır?', f: () => figS(100, 100), a: ['50 µF', '200 µF', '100 µF', '10 µF'], e: 'Seri bağlı: (100 × 100) / 200 = 50 µF. Seride kapasite azalır.' },
  { t: 'kondansator', q: 'A ile B arasındaki toplam kapasite kaçtır?', f: () => figP(47, 10), a: ['57 µF', '37 µF', '8,25 µF', '470 µF'], e: 'Paralel bağlı: 47 + 10 = 57 µF.' },
  { t: 'kondansator', q: 'Bu sembol hangi kondansatörü gösterir?', f: sy('elko'), a: ['Elektrolitik (kutuplu)', 'Seramik', 'Film (polyester)', 'Ayarlı'], e: '+ işareti kutuplu olduğunu gösterir.' },
  // 7.3 Bobin
  { t: 'bobin', q: 'Bu sembol hangi bobini gösterir?', f: sy('ldemir'), a: ['Demir nüveli', 'Hava nüveli', 'Ferrit nüveli', 'Ayarlı'], e: 'Düz çizgiler demir nüveyi, kesikli çizgiler ferrit nüveyi gösterir.' },
  { t: 'bobin', q: 'Resimdeki eleman hangisidir?', f: () => `<div class="rk-pic" style="max-width:230px;margin:0 auto">${coilPic('ferrit')}</div>`, a: ['Ferrit nüveli bobin', 'Direnç', 'Sigorta', 'Elektrolitik kondansatör'], e: 'Koyu gri çubuğun üzerine bakır tel sarılmış.' },
  { t: 'bobin', q: 'A ile B arasındaki toplam endüktans kaçtır?', f: () => coilS(10, 10), a: ['20 mH', '5 mH', '10 mH', '100 mH'], e: 'Seri bağlı: 10 + 10 = 20 mH.' },
  { t: 'bobin', q: 'A ile B arasındaki toplam endüktans kaçtır?', f: () => coilP(10, 10), a: ['5 mH', '20 mH', '10 mH', '1 mH'], e: 'Paralel bağlı: (10 × 10) / 20 = 5 mH.' },
  { t: 'bobin', q: 'Endüktansın birimi nedir?', a: ['Henri (H)', 'Farad (F)', 'Ohm (Ω)', 'Hertz (Hz)'], e: 'Bobinin değeri endüktanstır; mH ve µH sık kullanılır.' },
  { t: 'bobin', q: 'Hangisi bobinin endüktansını artırır?', a: ['Sarım sayısını artırmak', 'Sarım sayısını azaltmak', 'Nüveyi çıkarmak', 'Uçlarını ters bağlamak'], e: 'Sarım arttıkça manyetik alan güçlenir, endüktans artar.' },
  // 7.4 Diyot
  { t: 'diyot', q: 'Bu devrede lamba yanar mı?', f: () => figLamp(false, true), a: ['Yanmaz, diyot ters bağlı', 'Yanar, diyot doğru bağlı', 'Yanar, diyot kısa devre', 'Yanmaz, direnç yok'], e: 'Diyodun anodu eksi tarafa bakıyor. Akım geçmez.' },
  { t: 'diyot', q: 'Voltmetre kaç volt gösterir?', f: () => figZen('5', true), a: ['5,1 V', '12 V', '6,9 V', '0,7 V'], e: '5V1 zener, uçlarındaki gerilimi 5,1 V\'ta tutar.' },
  { t: 'diyot', q: 'Diyot iki yönde de böyle ölçülüyor. Durumu nedir?', f: () => diodeScene(DIODE_JOBS[1], 3), a: ['Kısa devre', 'Sağlam', 'Kopuk', 'Ters bağlı'], e: 'İki yönde de 0 V: akım her yöne geçiyor.' },
  { t: 'diyot', q: 'Diyot düz yönde böyle ölçüldü, ters yönde OL okundu. Durumu nedir?', f: () => diodeScene(DIODE_JOBS[0], 3), a: ['Sağlam', 'Kısa devre', 'Kopuk', 'Zener bozuk'], e: 'Bir yönde yaklaşık 0,6 V, öbür yönde OL görülürse diyot sağlamdır.' },
  { t: 'diyot', q: 'Bu sembol hangi elemanındır?', f: sy('led'), a: ['LED', 'Kristal diyot', 'Zener diyot', 'LDR'], e: 'Dışarı çıkan oklar ışık verdiğini gösterir.' },
  { t: 'diyot', q: 'Üzerinde 5V1 yazan zenerin gerilimi kaçtır?', a: ['5,1 V', '51 V', '5 V', '1,5 V'], e: 'V harfi virgülün yerini tutar.' },
  // 7.5 Transistör
  { t: 'transistor', q: 'Bu transistörün tipi ve okun bulunduğu uç nedir?', f: () => symQ(true, false), a: ['PNP, emiter', 'NPN, emiter', 'PNP, kollektör', 'NPN, beyz'], e: 'Ok emiterdedir ve içeri bakıyor: PNP.' },
  { t: 'transistor', q: 'S anahtarı açık. Lamba yanar mı?', f: () => figSw(false, false, true), a: ['Yanmaz, beyz akımı yok', 'Yanar, kollektör artıya bağlı', 'Yanar, emiter eksiye bağlı', 'Yanmaz, transistör PNP'], e: 'Beyzden akım geçmeyince transistör kesimdedir.' },
  { t: 'transistor', q: 'S anahtarı kapalı. Transistör hangi durumdadır?', f: () => figSw(false, true, true), a: ['İletimde, lamba yanar', 'Kesimde, lamba yanmaz', 'Kısa devre, lamba yanmaz', 'Kopuk, lamba yanar'], e: 'Beyzden küçük akım geçer, transistör iletir.' },
  { t: 'transistor', q: 'Kırmızı prob 2\'de sabitken 1 ve 3 ile değer okundu. 2 numaralı uç ve tip nedir?', f: () => bjtScene(BJT_JOBS[0], 3), a: ['Beyz, NPN', 'Beyz, PNP', 'Emiter, NPN', 'Kollektör, PNP'], e: 'İki uçla da değer veren uç beyzdir. Sabit prob kırmızıysa tip NPN\'dir.' },
  { t: 'transistor', q: 'C (1) ile E (3) arası iki yönde de böyle ölçülüyor. Transistörün durumu nedir?', f: () => bjtScene(BJT_JOBS[2], 4), a: ['Kısa devre', 'Sağlam', 'Kopuk', 'Kesimde'], e: 'Sağlam transistörde C-E arası iki yönde de OL olur.' },
  { t: 'transistor', q: 'Beyzden 0,64 V ve 0,66 V okundu. 0,66 V veren uç hangisidir?', a: ['Emiter', 'Kollektör', 'Beyz', 'Anot'], e: 'Büyük değer emiteri, küçük değer kollektörü gösterir.' },
  // 7.6 Röle
  { t: 'role', q: 'S anahtarı kapalı. Hangi lamba yanar?', f: () => figLamps(true, true), a: ['H2', 'H1', 'İkisi de', 'Hiçbiri'], e: 'Röle çeker, COM ucu NO\'ya bağlanır. H2 yanar.' },
  { t: 'role', q: 'Soru işareti yerine hangi eleman, niçin bağlanır?', f: () => figDrive(0, false, true), a: ['Diyot, transistörü korumak için', 'LED, röleyi göstermek için', 'Direnç, bobini ısıtmak için', 'Sigorta, kaynağı korumak için'], e: 'Bobin akımı kesilince oluşan ters gerilimi diyot söndürür.' },
  { t: 'role', q: 'Rölenin A1–A2 uçları böyle ölçülüyor. Durumu nedir?', f: () => relayScene(RELAY_JOBS[1], 2), a: ['Bobin kopuk', 'Bobin sağlam', 'Bobin kısa devre', 'Kontak yapışmış'], e: 'Sağlam bobinin belirli bir direnci olur. OL, kopuk demektir.' },
  { t: 'role', q: 'Röle enerjisiz. COM–NO arası böyle ölçülüyor. Ne anlarsın?', f: () => relayScene(RELAY_JOBS[2], 4), a: ['Kontak yapışmış', 'Kontak sağlam', 'Bobin kopuk', 'Multimetre bozuk'], e: 'Enerji yokken COM–NO açık olmalı, yani OL görülmelidir.' },
  { t: 'role', q: 'Rölenin üstünde "10 A 250 V AC" yazıyor. Bu neyi anlatır?', a: ['Kontağın dayandığı en yüksek değeri', 'Bobine verilecek gerilimi', 'Bobinin çektiği akımı', 'Rölenin ürettiği gerilimi'], e: 'Yükün akımı ve gerilimi bu değeri aşmamalıdır.' },
  // 7.7 Osiloskop
  { t: 'osiloskop', q: 'Sinyalin tepeden tepeye gerilimi kaçtır?', f: () => screen({ k: 'sin', a: 6, T: 4, vd: 2, td: 1, x0: 1 }), a: ['12 V', '6 V', '24 V', '3 V'], e: 'Dikey 6 kare × 2 V = 12 V.' },
  { t: 'osiloskop', q: 'Sinyalin U<sub>max</sub> değeri kaçtır?', f: () => screen({ k: 'sin', a: 10, T: 5, vd: 5, td: 1, x0: 1 }), a: ['10 V', '20 V', '5 V', '4 V'], e: 'U<sub>tt</sub> = 4 × 5 V = 20 V. Yarısı 10 V.' },
  { t: 'osiloskop', q: 'Ekrandaki DC gerilim kaç volttur?', f: () => screen({ k: 'dc', a: 5, T: 4, vd: 2, td: 1 }), a: ['5 V', '2,5 V', '10 V', '2 V'], e: 'Orta çizgiden 2,5 kare × 2 V = 5 V.' },
  { t: 'osiloskop', q: 'Sinyalin periyodu kaçtır?', f: () => screen({ k: 'kare', a: 2, T: 2, vd: 1, td: 0.5, x0: 1 }), a: ['2 ms', '4 ms', '0,5 ms', '1 ms'], e: 'Bir periyot 4 kare × 0,5 ms = 2 ms.' },
  { t: 'osiloskop', q: 'Sinyalin frekansı kaçtır?', f: () => screen({ k: 'sin', a: 3, T: 20, vd: 1, td: 5, x0: 1 }), a: ['50 Hz', '20 Hz', '100 Hz', '200 Hz'], e: 'T = 4 × 5 ms = 20 ms. f = 1 / 0,02 = 50 Hz.' },
  { t: 'osiloskop', q: 'Ekrandaki sinyalin şekli nedir?', f: () => screen({ k: 'ucgen', a: 2, T: 4, vd: 1, td: 1, x0: 1 }), a: ['Üçgen dalga', 'Kare dalga', 'Sinüs dalga', 'DC gerilim'], e: 'Gerilim düz çizgilerle artıp azalıyor.' },
  { t: 'osiloskop', q: 'Dalga ekranda çok küçük. Hangi ayar onu büyütür?', f: () => screen({ k: 'sin', a: 1, T: 4, vd: 2, td: 1 }), a: ['V/div değerini küçültmek', 'V/div değerini büyütmek', 'Time/div değerini büyütmek', 'Y-POS düğmesini çevirmek'], e: 'V/div küçüldükçe dalga dikeyde büyür.' },
  { t: 'osiloskop', q: 'Osiloskop devreye nasıl bağlanır?', a: ['Paralel', 'Seri', 'Yalnız kaynağa seri', 'Devre açılarak araya'], e: 'Voltmetre gibi ölçülecek iki noktaya paralel bağlanır.' },
  { t: 'osiloskop', q: 'Aynı AC gerilimde U<sub>max</sub> 17 V iken voltmetre 12 V gösteriyor. Neden?', a: ['Voltmetre etkin değeri gösterir', 'Voltmetre bozuktur', 'Osiloskop gerilimi yükseltir', 'Prob ters bağlıdır'], e: 'Etkin değer = 17 × 0,707 ≈ 12 V.' },
  { t: 'osiloskop', q: 'Osiloskop probu neden doğrudan prize bağlanmaz?', a: ['Siyah kıskaç topraklıdır, kısa devre olabilir', 'Ekran AC sinyali gösteremez', 'Prizde frekans yoktur', 'Gerilim çok küçüktür'], e: 'Topraklı kıskaç faza değerse kısa devre olur.' },
  // 7.8 Doğrultma ve filtre
  { t: 'dogrultma', q: 'Şemadaki devrenin adı nedir?', f: () => figRect('kopru'), a: ['Köprü tipi tam dalga doğrultma', 'Yarım dalga doğrultma', 'Orta uçlu trafolu tam dalga doğrultma', 'Pi filtre'], e: 'Dört diyot kare biçiminde bağlanmış: köprü.' },
  { t: 'dogrultma', q: 'Trafo uçları şekildeki gibiyken hangi diyotlar iletir?', f: () => figRect('kopru', '+', true), a: ['D1 ve D2', 'D3 ve D4', 'D1 ve D3', 'D2 ve D4'], e: 'Akım D1 ile yüke gider, D2 ile trafoya döner.' },
  { t: 'dogrultma', q: 'Trafo uçları şekildeki gibiyken yükte ne olur?', f: () => figRect('yarim', '−', true), a: ['Gerilim olmaz, diyot geçirmez', 'Tepe gerilim oluşur', 'Akım ters yönde akar', 'Gerilim iki katına çıkar'], e: 'Diyodun anodu eksiye bağlı: ters polarma.' },
  { t: 'dogrultma', q: 'Bu çıkış hangi devreye aittir?', f: () => outWave(samples(RECT.yarim), false, 'Çıkış: aralıklı tepeler'), a: ['Yarım dalga doğrultma', 'Tam dalga doğrultma', 'Kondansatörlü filtre', 'Regüle'], e: 'Tepelerin arası boş: dalganın yarısı geçmemiş.' },
  { t: 'dogrultma', q: 'Bu çıkış hangi devreye aittir?', f: () => outWave(filtered(100, 180), false, 'Çıkış: sıfıra inmeyen dalga'), a: ['Tam dalga doğrultma + kondansatör', 'Filtresiz tam dalga doğrultma', 'Filtresiz yarım dalga doğrultma', 'Yalnız trafo'], e: 'Kondansatör gerilimin sıfıra inmesini önler.' },
  { t: 'dogrultma', q: 'Şemada kondansatörün görevi nedir?', f: () => figFil(470, '1 kΩ'), a: ['Dalgalanmayı azaltmak', 'AC\'yi tek yöne çevirmek', 'Gerilimi iki katına çıkarmak', 'Yükün akımını kesmek'], e: 'Tepede dolar, gerilim düşerken boşalıp yükü besler.' },
  { t: 'dogrultma', q: 'Trafo 12 V, çıkışta filtre kondansatörü var. Çıkış yaklaşık kaç volttur?', f: () => figRect('kopru'), a: ['15,6 V', '12 V', '10,6 V', '24 V'], e: '12 × 1,414 = 17 V. İki diyotta 1,4 V düşer: 15,6 V.' },
  { t: 'dogrultma', q: 'Güç kaynağında doğru sıra hangisidir?', a: ['Trafo → doğrultma → filtre → regüle', 'Trafo → filtre → doğrultma → regüle', 'Doğrultma → trafo → regüle → filtre', 'Regüle → trafo → doğrultma → filtre'], e: 'Önce gerilim düşürülür, sonra tek yöne çevrilir, düzeltilir ve sabitlenir.' },
  { t: 'dogrultma', q: 'Aynı kondansatörde yük daha çok akım çekerse ne olur?', a: ['Dalgalanma artar', 'Dalgalanma azalır', 'Dalgalanma değişmez', 'Çıkış AC olur'], e: 'Kondansatör daha çabuk boşalır.' },
  { t: 'dogrultma', q: 'Köprü diyotun ~ işaretli bacaklarına ne bağlanır?', a: ['Trafonun AC uçları', 'Yükün iki ucu', 'Kondansatörün uçları', 'Şase'], e: 'AC ~ bacaklardan girer, DC + ve − bacaklardan çıkar.' },
  // 7.8 Regüle
  { t: 'regulator', q: 'Çıkış kaç volttur?', f: () => figReg.seri({ in: '16 V', out: '?' }), a: ['11,3 V', '12 V', '12,7 V', '16 V'], e: 'Zener 12 V, baz-emiter 0,7 V: 12 − 0,7 = 11,3 V.' },
  { t: 'regulator', q: 'Şemadaki devrenin adı nedir?', f: () => figReg.seri({ in: '16 V', out: '11,3 V' }), a: ['Transistörlü seri regüle', 'Köprü doğrultma', 'Pi filtre', 'Transistörlü yükselteç'], e: 'Transistör yüke seri, zener bazı sabit tutuyor.' },
  { t: 'regulator', q: 'Voltmetre kaç volt gösterir?', f: () => figReg.xx({ name: '7905', in: '−12 V', out: '?', ask: true }), a: ['−5 V', '+5 V', '−12 V', '−7 V'], e: '79 eksi, 05 ise 5 volt demektir.' },
  { t: 'regulator', q: '7805\'in 1 numaralı bacağı nedir?', f: () => pinPic('7805', true), a: ['Giriş', 'GND', 'Çıkış', 'ADJ'], e: '7805: 1 Giriş, 2 GND, 3 Çıkış.' },
  { t: 'regulator', q: 'Çıkış kaç volttur?', f: () => figReg.lm({ name: 'LM317', in: '12 V', out: '?', pot: '240 Ω' }), a: ['2,5 V', '1,25 V', '5 V', '12 V'], e: '1,25 × (1 + 240 / 240) = 2,5 V.' },
  { t: 'regulator', q: 'Potansiyometrenin değeri artırılırsa ne olur?', f: () => figReg.lm({ name: 'LM317', in: '12 V', out: '5 V', pot: '720 Ω' }), a: ['Çıkış gerilimi artar', 'Çıkış gerilimi azalır', 'Çıkış değişmez', 'Giriş gerilimi azalır'], e: 'R2 büyüdükçe 1 + R2 / R1 büyür.' },
  { t: 'regulator', q: 'Giriş gerilimi 14 V olursa voltmetre kaç volt gösterir?', f: () => figReg.zener({ in: '12 V', out: '5,1 V' }), a: ['5,1 V', '7,1 V', '14 V', '8,9 V'], e: 'Zener çıkışı 5,1 V\'ta tutar, fazlasını direnç alır.' },

  // Lehimleme
  { t: 'lehimleme', q: 'Lehimlemede ısıyı hangi araç sağlar?', a: ['Havya', 'Lehim pompası', 'Emme fitili', 'Multimetre'], e: 'Havya, birleşim yerini ısıtır ve lehimi eritir.' },
  { t: 'lehimleme', q: 'Lehim teli nereye değdirilmelidir?', a: ['Isınan ped ve bacağa', 'Havyanın ucuna', 'Elemanın gövdesine', 'Plaketin altına'], e: 'Lehim sıcak yüzeye kendisi yayılır.' },
  { t: 'lehimleme', q: 'Bu lehim noktası nasıldır?', f: () => joint('iyi', 1), a: ['İyi lehim', 'Soğuk lehim', 'Az lehim', 'Fazla lehim'], e: 'Koni biçiminde ve parlak, pedin tamamını kaplıyor.' },
  { t: 'lehimleme', q: 'Bu lehim hatasının adı nedir?', f: () => joint('soguk', 1), a: ['Soğuk lehim', 'Lehim köprüsü', 'Çatlak lehim', 'Az lehim'], e: 'Mat ve pütürlü yüzey, ısının yetmediğini gösterir.' },
  { t: 'lehimleme', q: 'Bu hata devrede neye yol açar?', f: () => joint('kopru', 1), a: ['Kısa devreye', 'Açık devreye', 'Direncin artmasına', 'Hiçbir şeye'], e: 'Lehim köprüsü, ayrı kalması gereken iki pedi birleştirir.' },
  { t: 'lehimleme', q: 'Bu hata neden oluşur?', f: () => joint('catlak', 1), a: ['Lehim donarken eleman kıpırdadığı için', 'Çok lehim verildiği için', 'Pasta sürüldüğü için', 'Bacak uzun olduğu için'], e: 'Donana kadar eleman kıpırdatılmaz.' },
  { t: 'lehimleme', q: 'Bu lehim hatasının adı nedir?', f: () => joint('az', 1), a: ['Az lehim', 'Fazla lehim', 'Sivri lehim', 'Lehim köprüsü'], e: 'Pedin çoğu açıkta kalmış. Bağlantı zayıftır.' },
  { t: 'lehimleme', q: 'Lehim pastasının (flux) görevi nedir?', a: ['Yüzeyi temizleyip lehimin yayılmasını sağlamak', 'Lehimi hızlı soğutmak', 'Erimiş lehimi çekmek', 'Plaketi delmek'], e: 'Oksiti temizler, lehim pede daha iyi yapışır.' },
  { t: 'lehimleme', q: 'Lehim pompasının düğmesine ne zaman basılır?', a: ['Lehim tamamen eriyince', 'Havya değmeden önce', 'Lehim donunca', 'Eleman çıkarıldıktan sonra'], e: 'Pompa yalnız sıvı lehimi çekebilir.' },
  { t: 'lehimleme', q: 'Emme fitilinin çalışması hangisidir?', a: ['Isınınca erimiş lehimi emer', 'Vakumla lehimi çeker', 'Sıcak hava üfler', 'Lehimi keser'], e: 'Örgülü bakır, sıvı lehimi sünger gibi emer.' },

  // Patern çizimi
  { t: 'patern', q: 'Patern neyi gösterir?', a: ['Bakır yolları ve pedleri', 'Elemanların fiyatını', 'Yalnız elemanların değerini', 'Lehimin sıcaklığını'], e: 'Şemadaki bağlantılar paternde bakır yola dönüşür.' },
  { t: 'patern', q: 'Bu çizimdeki hata nedir?', f: () => rulePic('kes'), a: ['Yollar kesişiyor', 'Yol çok ince', 'Ped çok küçük', 'Yollar çok uzak'], e: 'Kesişen iki yol birleşir ve kısa devre olur.' },
  { t: 'patern', q: 'Bu yolun köşesi nasıl çizilmeliydi?', f: () => rulePic('kose'), a: ['45° eğik', '90° dik', 'Daha ince', 'Yolu keserek'], e: 'Eğik ya da yuvarlak köşe, bakır erirken kopmaz.' },
  { t: 'patern', q: 'Bu çizimde hangi tehlike vardır?', f: () => rulePic('ara'), a: ['Yollar arasında kısa devre', 'Pedin kopması', 'Elemanın ters takılması', 'Yolun çok uzun olması'], e: 'Yollar arası en az 0,5 – 1 mm olmalıdır.' },
  { t: 'patern', q: 'Bu paternde R1 ile LED nasıl bağlıdır?', f: () => cardPic('seri', { pads: 1, tracks: 1, names: 1 }, 'Sorulan patern'), a: ['Seri', 'Paralel', 'Bağlı değil', 'Kısa devre'], e: 'Artıdan çıkan yol önce R1’e, sonra LED’e gider. Tek yol vardır.' },
  { t: 'patern', q: 'Bakır yüze neden ayna görüntüsü çizilir?', a: ['Elemanlar öbür yüzde durduğu için', 'Bakır daha çabuk erisin diye', 'Yollar kısalsın diye', 'Lehim parlak olsun diye'], e: 'Kart çevrilince sağ ile sol yer değiştirir.' },
  { t: 'patern', q: 'Bir yol, başka bir yolun üstünden geçmek zorunda. Ne kullanılır?', a: ['Atlama teli', 'Daha büyük ped', 'Emme fitili', 'Daha ince yol'], e: 'Atlama teli üstten takılır, yollar birbirine değmez.' },
  { t: 'patern', q: 'Hangi yollar daha kalın çizilmelidir?', a: ['Çok akım geçen yollar', 'En kısa yollar', 'LED’in yanındaki yollar', 'Plaketin kenarındaki yollar'], e: 'İnce yol yüksek akımda ısınır.' },

  // Plaket çıkarma
  { t: 'plaket', q: 'Plaketin yapısı nasıldır?', a: ['Yalıtkan levha üstünde ince bakır', 'Bakır üstünde kalın demir', 'Baştan sona bakır', 'Baştan sona plastik'], e: 'Fazla bakır kaldırılınca geriye yollar kalır.' },
  { t: 'plaket', q: 'Boyanın eritme sırasındaki görevi nedir?', a: ['Altındaki bakırı korumak', 'Bakırı eritmek', 'Plaketi sertleştirmek', 'Lehimi tutmak'], e: 'Boyalı yer korunur, açık yer erir.' },
  { t: 'plaket', q: 'Bu plaket hangi aşamadadır?', f: () => phasePic(1), a: ['Eritilmiş, boya silinmemiş', 'Henüz çizilmemiş', 'Çizilmiş, eritilmemiş', 'Bitmiş, boya silinmiş'], e: 'Açık bakır erimiş, yolların üstünde siyah boya duruyor.' },
  { t: 'plaket', q: 'Bu aktarma yönteminin adı nedir?', f: () => wayPic('cnc', 1), a: ['CNC kazıma', 'Ütüleme', 'Kalemle çizim', 'Fotografik yöntem'], e: 'Makine, yolların çevresindeki bakırı kazır. Asit gerekmez.' },
  { t: 'plaket', q: 'Ütüleme yönteminde ısı az gelirse ne olur?', a: ['Yollar kopuk çıkar', 'Bakır erir', 'Plaket kırılır', 'Yollar kalınlaşır'], e: 'Toner bakıra tam yapışmaz.' },
  { t: 'plaket', q: 'Asit banyosunda çalışırken hangisi doğrudur?', a: ['Gözlük ve eldiven takılır, ortam havalandırılır', 'Plaket elle tutulur', 'Pencere kapatılır', 'Artık asit lavaboya dökülür'], e: 'Karışımı da yalnız öğretmen hazırlar.' },
  { t: 'plaket', q: 'Plaket banyoda gereğinden uzun kalırsa ne olur?', a: ['Yollar incelir ve kopabilir', 'Bakır kalınlaşır', 'Delikler açılır', 'Boya sertleşir'], e: 'Asit, boyanın kenarından da bakıra ulaşır.' },
  // Montaj ve test
  { t: 'montaj', q: 'Bu kartta hangi hata vardır?', f: () => wrongPic('gap'), a: ['Yol kopuk', 'Lehim köprüsü', 'Ped lehimlenmemiş', 'Hata yok'], e: 'Alttaki yol ortadan kopmuş. O bağlantıdan akım geçmez.' },
  { t: 'montaj', q: 'Bu kartta hangi hata vardır?', f: () => wrongPic('kop'), a: ['İki ped lehimle birleşmiş', 'Yol kopuk', 'Ped lehimlenmemiş', 'Hata yok'], e: 'LED’in iki bacağı kısa devre olmuş.' },
  { t: 'montaj', q: 'Bu kartta LED nasıl takılmıştır?', f: () => ledPic(1), a: ['Ters', 'Doğru', 'Bakır yüze', 'Yan yatık'], e: 'LED’in düz kenarı eksi yola bakmalıydı.' },
  { t: 'montaj', q: 'Elemanlar takılmadan önce boş kartta ne yapılır?', a: ['Yollar buzzerla ölçülür', 'Enerji verilir', 'Boya sürülür', 'Bacaklar kesilir'], e: 'Kopuk ya da birleşmiş yollar baştan bulunur.' },
  { t: 'montaj', q: 'Enerji vermeden önce artı ile eksi giriş arasında buzzer ötüyor. Anlamı nedir?', a: ['Kısa devre var', 'Kart sağlam', 'LED yanacak', 'Pil bitmiş'], e: 'Kısa devre bulunmadan enerji verilmez.' },
  { t: 'montaj', q: 'Elektrolitik kondansatörün şeritli tarafı nereye gelir?', a: ['Eksi tarafa', 'Artı tarafa', 'Fark etmez', 'Kartın kenarına'], e: 'Ters takılan elektrolitik kondansatör ısınır ve patlayabilir.' },
  { t: 'montaj', q: 'Kart oynatılınca LED bir yanıp bir sönüyor. En olası neden?', a: ['Soğuk ya da çatlak lehim', 'Direncin ters takılması', 'Yolların kalın olması', 'Pedlerin büyük olması'], e: 'Temas bir var bir yoktur. Ped yeniden lehimlenir.' },
  { t: 'elektrik-devresi', q: 'Bu hangi devredir?', f: () => stateFig('kisa'), a: ['Kısa devre', 'Açık devre', 'Kapalı devre', 'Seri devre'], e: 'Akım lambaya uğramadan kısa yoldan kaynağa döner. Sigorta atar.' },
  { t: 'elektrik-devresi', q: 'Bu devrede lamba neden yanmıyor?', f: () => stateFig('acik'), a: ['Anahtar açık', 'Kısa devre var', 'Pil ters takılmış', 'Lamba çok büyük'], e: 'Anahtar açıkken akımın yolu kesiktir.' },
  { t: 'elektrik-devresi', q: 'Bu lambalar nasıl bağlanmıştır?', f: () => netFig('kar', { on: ['S1', 'S2', 'S3'] }, { hide: 1 }), a: ['Karışık', 'Seri', 'Paralel', 'Kısa devre'], e: 'L1 seri, L2 ile L3 birbirine paralel.' },
  { t: 'elektrik-devresi', q: 'Bu devrede L1 bozulursa L2 ne olur?', f: () => netFig('seri', { on: ['S1'] }, { hide: 1 }), a: ['Söner', 'Daha parlak yanar', 'Aynı yanar', 'Patlar'], e: 'Seri devrede tek yol vardır. Yol kopunca hepsi söner.' },
  { t: 'elektrik-devresi', q: 'Bu devrede L1 bozulursa L2 ne olur?', f: () => netFig('par', { on: ['S1', 'S2', 'S3'] }, { hide: 1 }), a: ['Yanmaya devam eder', 'Söner', 'Sigorta atar', 'Patlar'], e: 'Paralel devrede L2 kendi kolundan çalışır.' },
  { t: 'elektrik-devresi', q: 'Yalnız L2’nin yanması için hangi anahtarlar kapatılmalıdır?', f: () => netFig('par', { on: [] }), a: ['S1 ve S3', 'S1 ve S2', 'Yalnız S3', 'Yalnız S1'], e: 'S1 ana yolu, S3 ise L2’nin kolunu kapatır.' },
  { t: 'elektrik-devresi', q: 'S2 anahtarı da kapatılırsa ne olur?', f: () => netFig('kop', { on: ['S1'] }), a: ['L2 söner, L1 yanar', 'İkisi de söner', 'L1 söner, L2 yanar', 'Hiçbir şey değişmez'], e: 'Akım S2’den geçer, L2’ye uğramaz. L1 hâlâ yol üstündedir.' },
  { t: 'elektrik-devresi', q: 'Sigortanın görevi nedir?', a: ['Akım çok büyüyünce devreyi kesmek', 'Gerilimi yükseltmek', 'Lambayı parlatmak', 'Akımın yönünü değiştirmek'], e: 'Sigorta kısa devrede ve aşırı akımda atar.' },
  { t: 'elektrik-devresi', q: 'Elektrik enerjisini başka bir enerjiye çeviren elemana ne denir?', a: ['Alıcı (yük)', 'Kaynak', 'İletken', 'Sigorta'], e: 'Lamba ışığa, motor harekete, ısıtıcı ısıya çevirir.' },
  { t: 'olcu-aletleri', q: 'Voltmetre kaç gösteriyor?', f: () => gauge(SCALES[1], 230), a: ['230 V', '203 V', '215 V', '260 V'], e: 'İki sayı arası 50 V, 5 bölme var. Bir çizgi 10 V. 200 + 3 × 10 = 230 V.' },
  { t: 'olcu-aletleri', q: 'Ampermetre kaç gösteriyor?', f: () => gauge(SCALES[4], 2.4), a: ['2,4 A', '2,2 A', '4 A', '24 A'], e: 'Bir çizgi 1 / 5 = 0,2 A. 2 + 2 × 0,2 = 2,4 A.' },
  { t: 'olcu-aletleri', q: 'Bu aletin ölçme sınırı kaçtır?', f: () => gauge(SCALES[3], 220), a: ['500 V', '220 V', '100 V', '1,5 V'], e: 'Ölçme sınırı skalanın son sayısıdır.' },
  { t: 'olcu-aletleri', q: 'Köşedeki 1,5 sayısı neyi gösterir?', f: () => gauge(SCALES[0], 18, 'dogru'), a: ['Doğruluk sınıfını', 'Ölçülen değeri', 'Ölçme sınırını', 'Aletin ağırlığını'], e: 'Alet, sınır değerinin en çok %1,5’i kadar yanılır.' },
  { t: 'olcu-aletleri', q: '12 V’luk aküyü ölçmek için hangi voltmetre en uygundur?', a: ['15 V sınırlı DC', '10 V sınırlı DC', '300 V sınırlı DC', '15 V sınırlı AC'], e: 'Akü DC verir. Sınır 12 V’un hemen üstünde olmalıdır.' },
  { t: 'olcu-aletleri', q: 'Elektriksel güç hangi aletle ölçülür?', a: ['Wattmetre', 'Voltmetre', 'Ampermetre', 'Frekansmetre'], e: 'Gücün birimi watt, aleti wattmetredir.' },
  { t: 'olcu-aletleri', q: 'Harcanan elektrik enerjisini hangi alet ölçer?', a: ['Elektrik sayacı', 'Wattmetre', 'Ohmmetre', 'Voltmetre'], e: 'Sayaç enerjiyi kWh olarak gösterir.' },
  { t: 'olcu-aletleri', q: 'Ölçme sınırı ölçülecek değerden küçük olursa ne olur?', a: ['İbre sona vurur, alet bozulabilir', 'Daha doğru ölçer', 'Değer ikiye katlanır', 'Hiçbir şey olmaz'], e: 'Sınır her zaman ölçülecek değerden büyük seçilir.' },
  { t: 'olcu-aletleri', q: 'Dijital aletin analog alete göre üstünlüğü nedir?', a: ['Değeri rakamla yazar, okuması kolaydır', 'Pilsiz çalışır', 'Her akımı ölçer', 'Hiç yanılmaz'], e: 'Dijital aletin de yanılma payı vardır ama okuma hatası azalır.' },
  { t: 'voltmetre', q: 'Voltmetre devreye nasıl bağlanır?', a: ['Ölçülecek elemana paralel', 'Devreye seri', 'Yalnız artı uca', 'Anahtarın yerine'], e: 'Voltmetre iki nokta arasındaki gerilimi ölçer.' },
  { t: 'voltmetre', q: 'Bu bağlantıda lamba neden yanmıyor?', f: () => vConn('seri'), a: ['Voltmetre seri bağlanmış', 'Pil ters bağlanmış', 'Anahtar açık', 'Sigorta atmış'], e: 'Voltmetrenin direnci çok büyüktür, akımı neredeyse durdurur.' },
  { t: 'voltmetre', q: 'Pil 12 V, anahtar açık. Voltmetre kaç gösterir?', f: () => vPlace('pil', false, 12, 0), a: ['12 V', '0 V', '6 V', '24 V'], e: 'Voltmetre pilin uçlarında. Lamba yanmasa da pil 12 V verir.' },
  { t: 'voltmetre', q: 'Pil 12 V, anahtar açık. Voltmetre kaç gösterir?', f: () => vPlace('lamba', false, 12, 0), a: ['0 V', '12 V', '6 V', '24 V'], e: 'Devre açık, lambaya gerilim gelmez.' },
  { t: 'voltmetre', q: 'Pil 12 V, anahtar açık. Voltmetre kaç gösterir?', f: () => vPlace('anahtar', false, 12, 0), a: ['12 V', '0 V', '6 V', '24 V'], e: 'Açık anahtarın iki ucu arasında kaynağın gerilimi görülür.' },
  { t: 'voltmetre', q: 'Dijital DC voltmetre −12 V gösteriyor. Neden?', f: () => vConn('ters'), a: ['Uçları ters bağlanmış', 'Pil bitmiş', 'Devre kısa devre', 'Lamba bozuk'], e: 'Artı uç devrenin artısına bağlanmalıdır.' },
  { t: 'voltmetre', q: 'Voltmetrenin iç direnci neden çok büyüktür?', a: ['Devreden akım çekmesin diye', 'Lambayı parlatsın diye', 'Sigortayı attırsın diye', 'Ucuz olsun diye'], e: 'Az akım çektiği için ölçtüğü devreyi değiştirmez.' },
  { t: 'ampermetre', q: 'Ampermetre devreye nasıl bağlanır?', a: ['Seri', 'Paralel', 'Pilin iki ucuna', 'Prizin iki ucuna'], e: 'Ölçülecek akım aletin içinden geçmelidir.' },
  { t: 'ampermetre', q: 'Ampermetre böyle bağlanırsa ne olur?', f: () => aConn('par'), a: ['Kısa devre olur, sigorta atar', 'Doğru ölçer', 'Lamba daha parlak yanar', 'Alet 0 A gösterir'], e: 'Ampermetrenin iç direnci sıfıra yakındır.' },
  { t: 'ampermetre', q: 'Her lamba 0,5 A çekiyor. Ampermetre kaç gösterir?', f: () => aPlace('ana', true, 0), a: ['1 A', '0,5 A', '0,25 A', '0 A'], e: 'Ana yoldan iki akım birden geçer: 0,5 + 0,5 = 1 A.' },
  { t: 'ampermetre', q: 'Her lamba 0,5 A çekiyor. Ampermetre kaç gösterir?', f: () => aPlace('kol', true, 0), a: ['0,5 A', '1 A', '0,25 A', '0 A'], e: 'Alet L1 kolunda, yalnız L1’in akımını görür.' },
  { t: 'ampermetre', q: 'Isıtıcı çalışıyor. Pens ampermetre kaç gösterir?', f: () => clampPic('iki', '?'), a: ['0 A', 'Isıtıcının akımını', 'Akımın iki katını', '230 A'], e: 'Faz ve nötr birlikte tutulmuş, manyetik alanları birbirini götürür.' },
  { t: 'ampermetre', q: 'Pens ampermetrenin üstünlüğü nedir?', a: ['Devreyi açmadan ölçer', 'Gerilimi artırır', 'Pilsiz çalışır', 'İki kabloyu birden ölçer'], e: 'Kablonun çevresindeki manyetik alanı ölçer.' },
  { t: 'ampermetre', q: 'Anahtar açıkken seri bağlı ampermetre kaç gösterir?', a: ['0 A', 'En büyük değeri', 'Pilin gerilimini', 'Lambanın gücünü'], e: 'Akım yalnız kapalı devrede geçer.' },
  { t: 'frekansmetre', q: 'Bu sinyalin frekansı kaçtır?', f: () => sigFig(5, 0.1), a: ['50 Hz', '5 Hz', '10 Hz', '500 Hz'], e: 'Bir saykıl 0,1 / 5 = 0,02 s sürer. f = 1 / 0,02 = 50 Hz.' },
  { t: 'frekansmetre', q: 'Bu sinyalin periyodu kaçtır?', f: () => sigFig(4, 1), a: ['0,25 s', '4 s', '1 s', '0,5 s'], e: 'Bir saniyede 4 saykıl var. T = 1 / 4 = 0,25 s.' },
  { t: 'frekansmetre', q: 'Frekans nedir?', a: ['1 saniyedeki saykıl sayısı', 'Bir saykılın süresi', 'Gerilimin en büyük değeri', 'Akımın yönü'], e: 'Bir saykılın süresi periyottur.' },
  { t: 'frekansmetre', q: 'Anahtar açık, lamba sönük. Frekansmetre kaç gösterir?', f: () => fCon('ac', 0, 0), a: ['50 Hz', '0 Hz', '25 Hz', '230 Hz'], e: 'Şebeke frekansı lambaya bağlı değildir.' },
  { t: 'frekansmetre', q: 'DC’nin frekansı neden yoktur?', a: ['Zamanla değişmez, saykılı yoktur', 'Gerilimi küçüktür', 'Pilden gelir', 'Akımı çok büyüktür'], e: 'Frekans saykıl sayısıdır. DC’de saykıl olmaz.' },
  { t: 'frekansmetre', q: 'Frekansmetre devreye nasıl bağlanır?', a: ['Paralel', 'Seri', 'Anahtarın yerine', 'Lambanın yerine'], e: 'Voltmetre gibi iki hat arasına bağlanır.' },
  { t: 'frekansmetre', q: 'Frekans artarsa periyot nasıl değişir?', a: ['Azalır', 'Artar', 'Değişmez', 'Sıfır olur'], e: 'f = 1 / T. Saykıl sayısı artınca her biri daha kısa sürer.' },
  { t: 'wattmetre', q: 'Motor 230 V’ta 2 A çekiyor, cosφ 0,8. Gücü kaçtır?', a: ['368 W', '460 W', '575 W', '184 W'], e: 'P = 230 × 2 × 0,8 = 368 W.' },
  { t: 'wattmetre', q: '12 V DC ile çalışan lamba 1,5 A çekiyor. Gücü kaçtır?', a: ['18 W', '8 W', '13,5 W', '180 W'], e: 'DC’de P = U × I = 12 × 1,5 = 18 W.' },
  { t: 'wattmetre', q: 'Voltmetre 230 V, ampermetre 3 A, wattmetre 552 W gösteriyor. cosφ kaçtır?', f: () => wConn('hep', 0), a: ['0,8', '0,5', '0,6', '1'], e: '552 / (230 × 3) = 552 / 690 = 0,8.' },
  { t: 'wattmetre', q: 'cosφ 0,8 olan motor için hangisi doğrudur?', a: ['U × I’nın %80’i gerçek güçtür', 'Motor %80 hızla döner', 'Motor 0,8 A çeker', 'Gerilim %80’e düşer'], e: 'Kalan bölüm güce dönüşmez, kaynağa gidip gelir.' },
  { t: 'wattmetre', q: 'Wattmetre devreye nasıl bağlanır?', f: () => wConn('w', 0), a: ['Akım uçları seri, gerilim uçları paralel', 'Bütün uçları seri', 'Bütün uçları paralel', 'Yalnız nötre'], e: 'Güç için hem akım hem gerilim ölçülür.' },
  { t: 'wattmetre', q: 'Grafikteki alıcının güç katsayısı nasıldır?', f: () => phFig(0.5, 'Alıcı'), a: ['1’den küçük', 'Tam 1', '1’den büyük', 'Eksi'], e: 'Akım gerilimden geride kalıyor. Bu yüzden cosφ 1’den küçüktür.' },
  { t: 'wattmetre', q: 'Güç katsayısı en düşük olan hangisidir?', a: ['Balastlı floresan', 'Ütü', 'Su ısıtıcı', 'Elektrikli soba'], e: 'Isıtan alıcılarda cosφ 1’dir. Balast bobindir, cosφ’yi düşürür.' },
  { t: 'elektrik-sayaci', q: 'Geçen ay 4576 okundu. Bu ay kaç kWh harcandı?', f: () => kwhFig(4826), a: ['250 kWh', '4826 kWh', '350 kWh', '9402 kWh'], e: '4826 − 4576 = 250 kWh.' },
  { t: 'elektrik-sayaci', q: '2000 W’lık ısıtıcı 3 saat çalıştı. Kaç kWh harcadı?', a: ['6 kWh', '6000 kWh', '0,6 kWh', '1,5 kWh'], e: '2 kW × 3 saat = 6 kWh.' },
  { t: 'elektrik-sayaci', q: '10 W’lık lamba 100 saat yandı. Kaç kWh harcadı?', a: ['1 kWh', '10 kWh', '1000 kWh', '0,1 kWh'], e: '0,01 kW × 100 saat = 1 kWh.' },
  { t: 'elektrik-sayaci', q: '1000 W’lık ütü 30 dakika çalıştı. Kaç kWh harcadı?', a: ['0,5 kWh', '30 kWh', '2 kWh', '5 kWh'], e: '30 dakika 0,5 saattir. 1 kW × 0,5 saat = 0,5 kWh.' },
  { t: 'elektrik-sayaci', q: 'Elektrik sayacı neyi ölçer?', a: ['Harcanan enerjiyi', 'Gücü', 'Gerilimi', 'Frekansı'], e: 'Gücü wattmetre ölçer.' },
  { t: 'elektrik-sayaci', q: 'Bu sayaçta 3 numaralı uç nedir?', f: () => kwhFig(4826, 1), a: ['Faz çıkışı', 'Faz girişi', 'Nötr girişi', 'Nötr çıkışı'], e: 'Faz 1’den girer, 3’ten çıkıp eve gider.' },
  { t: 'elektrik-sayaci', q: 'Evdeki sayacın mührünü kim açabilir?', a: ['Elektrik dağıtım şirketi', 'Ev sahibi', 'Her elektrikçi', 'Apartman yöneticisi'], e: 'Sayaç mühürlüdür, yetkisiz açılması yasaktır.' },
  // 5.1 Kablolar, ek ve bağlantı
  { t: 'kablolar', q: 'Bu hangi kablodur?', f: () => cable('nym', 1), a: ['NYM (antigron)', 'NYA', 'Koaksiyel', 'Zil teli'], e: 'Dış kılıfı ve tek telli üç damarı var.' },
  { t: 'kablolar', q: 'Bu hangi kablodur?', f: () => cable('koaks', 1), a: ['Koaksiyel', 'CAT6', 'NYAF', 'TTR'], e: 'Ortada tek iletken, çevresinde örgü ekran var.' },
  { t: 'kablolar', q: 'Sarı-yeşil damar hangi iletkendir?', a: ['Toprak', 'Faz', 'Nötr', 'Anahtar dönüşü'], e: 'Sarı-yeşil yalnız toprak için kullanılır.' },
  { t: 'kablolar', q: 'Mavi damar hangi iletkendir?', a: ['Nötr', 'Faz', 'Toprak', 'Zil hattı'], e: 'Faz kahverengi, siyah ya da gri; toprak sarı-yeşildir.' },
  { t: 'kablolar', q: 'Priz hattında en az kaç mm² bakır kablo kullanılır?', a: ['2,5 mm²', '0,75 mm²', '1,5 mm²', '0,5 mm²'], e: 'Aydınlatma hattında ise en az 1,5 mm² kullanılır.' },
  { t: 'kablolar', q: '16 A’lik priz hattında 2000 W su ısıtıcı ile 2400 W ütü birlikte çalışıyor. Ne olur?', a: ['Sigorta atar', 'Sorun olmaz', 'Gerilim iki katına çıkar', 'Aletler daha hızlı ısınır'], e: '4400 / 230 = 19,1 A. 16 A aşılır.' },
  { t: 'kablolar', q: 'Sigortanın daha büyüğüyle değiştirilmesi neden tehlikelidir?', a: ['Kablo yanarken atmayabilir', 'Gerilimi yükseltir', 'Sayacı bozar', 'Lambayı söndürür'], e: 'Sigorta, kablonun taşıyabileceği akıma göre seçilir.' },
  { t: 'ek-baglanti', q: 'Bu hangi ektir?', f: () => ekFig('te', 1), a: ['T ek', 'Düz ek', 'Çift düz ek', 'Düğümlü T ek'], e: 'Ana hatta dik yönde bir kol bağlanmış.' },
  { t: 'ek-baglanti', q: 'Çift düz ekte ekler neden kaydırılarak yapılır?', f: () => ekFig('cift', 1), a: ['Faz ile nötr birbirine değmesin diye', 'Kablo uzasın diye', 'Daha az bant gitsin diye', 'Akım artsın diye'], e: 'Ekler yan yana gelirse kısa devre olabilir.' },
  { t: 'ek-baglanti', q: 'Bu bağlantı elemanının adı nedir?', f: () => bagFig('pabuc', 1), a: ['Kablo pabucu', 'Yüksük', 'Yaylı klemens', 'Ray klemens'], e: 'Deliğinden cıvata geçer.' },
  { t: 'ek-baglanti', q: 'Yüksük ne işe yarar?', f: () => bagFig('yuksuk', 1), a: ['İnce telleri bir arada tutar', 'Kabloyu yalıtır', 'Akımı azaltır', 'İki kabloyu ekler'], e: 'Çok telli kablonun ucuna takılıp sıkılır.' },
  { t: 'ek-baglanti', q: 'Gevşek ek neden tehlikelidir?', a: ['Isınır ve yangın çıkarabilir', 'Sayacı hızlandırır', 'Gerilimi artırır', 'Frekansı değiştirir'], e: 'Gevşek yerin direnci büyüktür, akım geçince ısınır.' },
  { t: 'ek-baglanti', q: 'Topraklı fişte toprak damarı nasıl bırakılır?', f: () => plugFig(3), a: ['Öbürlerinden biraz uzun', 'Öbürlerinden kısa', 'Bağlanmadan', 'Nötre sarılı'], e: 'Kablo çekilirse en son toprak kopar.' },
  { t: 'ek-baglanti', q: 'Tesisatta ek nerede yapılır?', a: ['Buat içinde', 'Boru içinde', 'Sıva altında', 'Kapı arkasında'], e: 'Ek yeri açılıp kontrol edilebilmelidir.' },
  // 5.2 Zil tesisatı, kapı otomatiği ve diyafon
  { t: 'zil-tesisati', q: 'B1’e basılınca ne olur?', f: () => bell(ZIL.ikizil, ''), a: ['Z1 ve Z2 çalar', 'Yalnız Z1 çalar', 'Yalnız Z2 çalar', 'Hiçbiri çalmaz'], e: 'Ziller paralel bağlı, ikisine de 12 V gelir.' },
  { t: 'zil-tesisati', q: 'B2’ye basılınca ne olur?', f: () => bell(ZIL.ikibut, ''), a: ['Z1 çalar', 'Hiçbir şey olmaz', 'Sigorta atar', 'Z1 yarım sesle çalar'], e: 'Butonlar paralel bağlı. Biri basılınca yol tamamlanır.' },
  { t: 'zil-tesisati', q: 'Zil trafosu neden kullanılır?', a: ['Zile ve butona küçük gerilim vermek için', 'Zilin sesini artırmak için', 'AC’yi DC’ye çevirmek için', 'Harcanan enerjiyi ölçmek için'], e: '230 V’u 8 ya da 12 V’a düşürür.' },
  { t: 'zil-tesisati', q: 'Trafo çıkışı 12 V. Butona basınca zilin uçlarında 12 V var ama zil çalmıyor. Arıza nerede?', a: ['Zil bozuk', 'Trafo bozuk', 'Buton bozuk', 'Sigorta atmış'], e: 'Gerilim zile kadar geliyor.' },
  { t: 'zil-tesisati', q: 'Zil hiç susmuyor. Nedeni hangisi olabilir?', a: ['Butonun iki teli birbirine değiyor', 'Trafonun çıkışı kopuk', 'Sigorta atmış', 'Zilin kablosu kopuk'], e: 'Yol sürekli kapalı kalınca akım kesilmez.' },
  { t: 'zil-tesisati', q: 'Zil tesisatı hangi tesisat türüne girer?', a: ['Zayıf akım', 'Kuvvetli akım', 'Topraklama', 'Yüksek gerilim'], e: 'Küçük gerilimle çalışır, haber vermek için kullanılır.' },
  { t: 'kapi-otomatigi', q: 'A2’ye basılınca ne olur?', f: () => bell(BINA.hep, ''), a: ['Kapı açılır', 'Z1 çalar', 'Z2 çalar', 'Z1 ve Z2 çalar'], e: 'A2, kapı otomatiğine (KO) bağlıdır.' },
  { t: 'kapi-otomatigi', q: 'K1’e basılınca ne olur?', f: () => bell(BINA.zil, ''), a: ['Z1 çalar', 'Z2 çalar', 'Z1 ve Z2 çalar', 'Hiçbiri çalmaz'], e: 'B1 ve K1 birbirine paralel, ikisi de Z1’i çalar.' },
  { t: 'kapi-otomatigi', q: 'Kapı otomatiği bu durumda nasıldır?', f: () => lock(1), a: ['Bobinden akım geçiyor, dil çekilmiş', 'Bobinden akım geçmiyor, dil yuvada', 'Bobin kopuk', 'Dil kırılmış'], e: 'Akım geçen bobin mıknatıs olur ve dili çeker.' },
  { t: 'kapi-otomatigi', q: 'Kapı butonuna neden uzun süre basılmaz?', a: ['Bobin ısınıp yanabilir', 'Zil bozulur', 'Kapı ters açılır', 'Sayaç durur'], e: 'Kapı otomatiği kısa süre çalışmak için yapılmıştır.' },
  { t: 'kapi-otomatigi', q: 'Binada 6 daire var. Girişteki zil butonlarına toplam kaç tel gelir?', a: ['7', '6', '12', '8'], e: 'Her zile bir tel, bir de ortak tel: 6 + 1 = 7.' },
  { t: 'kapi-otomatigi', q: 'Anahtar resimli butona basılınca ne olur?', f: () => diy(1), a: ['Kapı otomatiği çalışır', 'Görüntü kapanır', 'Komşunun zili çalar', 'Konuşma başlar'], e: 'Mikrofon resimli buton konuşma, anahtar resimli buton kapı içindir.' },
  // 5.3 Koruma ve tesisat şeması
  { t: 'koruma', q: 'Devreye ne olmuş?', f: () => guardFig('yuk'), a: ['Aşırı yük: üç alıcı birlikte çok akım çekiyor', 'Kısa devre: faz nötre değmiş', 'Toprak kaçağı var', 'Devre açık, akım geçmiyor'], e: 'Üç alıcı paralel. Akımları toplanır, sigortanın değerini aşar.' },
  { t: 'koruma', q: 'Biri faza dokundu, akım vücudundan toprağa geçiyor. Devreyi hangisi keser?', f: () => scene('norm'), a: ['Kaçak akım rölesi', 'Sigorta', 'Sayaç', 'Buat'], e: 'Röle, giden ve dönen akım arasındaki farkı görür.' },
  { t: 'koruma', q: 'Fazdan 5 A gidiyor, nötrden 4,95 A dönüyor. Kaçak kaç mA’dir?', a: ['50 mA', '5 mA', '495 mA', '30 mA'], e: '5 − 4,95 = 0,05 A = 50 mA.' },
  { t: 'koruma', q: 'İnsanı korumak için hangi röle seçilir?', a: ['30 mA', '300 mA', '16 A', '25 A'], e: '300 mA’lik röle yangına karşı kullanılır.' },
  { t: 'koruma', q: 'Topraksız makinenin gövdesine faz değerse ne olur?', f: () => scene('topraksiz'), a: ['Dokunanı çarpar', 'Makine hızlanır', 'Sayaç durur', 'Hiçbir şey olmaz'], e: 'Gövdede 230 V kalır, akım dokunan insandan geçer.' },
  { t: 'koruma', q: 'Aydınlatma hattında genellikle kaç amperlik sigorta kullanılır?', a: ['10 A', '25 A', '40 A', '63 A'], e: 'Priz hattında genellikle 16 A kullanılır.' },
  { t: 'koruma', q: 'Sigorta devreye nasıl bağlanır?', a: ['Faza seri', 'Faz ile nötr arasına', 'Toprağa seri', 'Lambaya paralel'], e: 'Bütün akım içinden geçmelidir.' },
  { t: 'tesisat-semasi', q: 'Bu sembol hangi elemanındır?', f: () => symBox('top'), a: ['Topraklı priz', 'Priz', 'Zil', 'Buat'], e: 'Yarım dairenin üstündeki çizgi toprağı gösterir.' },
  { t: 'tesisat-semasi', q: 'Bu sembol hangi elemanındır?', f: () => symBox('kom'), a: ['Komütatör', 'Adi anahtar', 'Vaviyen', 'Buton'], e: 'Aynı yönde iki kol var: iki lambayı ayrı yakar.' },
  { t: 'tesisat-semasi', q: 'Bu hangi devrenin şemasıdır?', f: () => closedFig('priz').replace(/Priz [12]/g, ''), a: ['İki prizin kapalı şeması', 'İki prizin açık şeması', 'İki lambanın kapalı şeması', 'Zil devresinin açık şeması'], e: 'Teller tek çizgi, yanında 3 yazıyor. Uçlarda topraklı priz sembolü var.' },
  { t: 'tesisat-semasi', q: 'Buat ile adi anahtar arasında kaç tel bulunur?', a: ['2', '1', '3', '4'], e: 'Faz gider, anahtardan geçip geri döner. Nötr anahtara gitmez.' },
  { t: 'tesisat-semasi', q: 'Açık şemada ne gösterilir?', f: () => openFig('lamba'), a: ['Her tel ayrı ayrı', 'Teller tek çizgi olarak', 'Yalnız kablo renkleri', 'Yalnız boruların yeri'], e: 'Bağlantı açık şemaya bakılarak yapılır.' },
  { t: 'tesisat-semasi', q: 'Anahtar neden fazı keser?', a: ['Lamba sönükken duyda faz kalmasın diye', 'Daha az kablo gitsin diye', 'Lamba parlak yansın diye', 'Sayaç yavaş dönsün diye'], e: 'Nötr kesilirse lamba söner ama duy elektrikli kalır.' },
  // 5.3 Anahtarlı lamba devreleri
  { t: 'anahtarli-lamba', q: 'Bu durumda lamba yanar mı?', f: () => vav({ S1: 1, S2: 0 }, 1), a: ['Yanmaz, anahtarlar farklı ara telde', 'Yanar, iki anahtar aynı ara telde', 'Yanar, faz hep lambada', 'Yanmaz, nötr kesik'], e: 'S1 alttaki, S2 üstteki ara telde. Yol kesik.' },
  { t: 'anahtarli-lamba', q: 'Vaviyen devrede lamba yanıyor. S1’e basılırsa ne olur?', f: () => vav({ S1: 0, S2: 0 }), a: ['Lamba söner', 'Lamba yanmaya devam eder', 'Sigorta atar', 'Lamba yarım parlak yanar'], e: 'S1 öbür ara tele geçer, yol kesilir.' },
  { t: 'anahtarli-lamba', q: 'Hangi lamba yanar?', f: () => kom({ S1: 0, S2: 1 }, 1), a: ['Yalnız L2', 'Yalnız L1', 'İkisi de', 'Hiçbiri'], e: 'S2 kapalı, yalnız L2’ye akım gider.' },
  { t: 'anahtarli-lamba', q: 'Beş katlı binanın merdiven ışığı her kattan yakılacak. Hangisi uygundur?', a: ['İmpuls röle ve butonlar', 'Tek adi anahtar', 'Komütatör', 'Dimmer'], e: 'İkiden çok yerden kumanda için her kata bir buton konur.' },
  { t: 'anahtarli-lamba', q: 'İmpuls röleli devrede lamba sönük. Butonlara toplam üç kez basıldı. Ne olur?', f: () => imp({ on: 0, p: '' }, 1), a: ['Lamba yanar', 'Lamba sönüktür', 'Lamba yarım yanar', 'Sigorta atar'], e: 'Yanar, söner, yanar. Tek sayıda basışta durum değişir.' },
  { t: 'anahtarli-lamba', q: 'Dimmerli devreye hangi LED lamba takılır?', f: () => dim({ d: '0.5' }, 1), a: ['Üzerinde “dimlenebilir” yazan', 'Her LED lamba', 'Yalnız 12 V’luk LED', 'Dimmere LED takılmaz'], e: 'Uygun olmayan LED lamba titrer ya da bozulur.' },
  { t: 'anahtarli-lamba', q: 'LED sürücünün görevi nedir?', f: () => led({ S1: 0 }, 1), a: ['230 V AC’yi LED’e uygun DC’ye çevirmek', 'Lambayı iki yerden yakmak', 'Kaçak akımı kesmek', 'DC’yi AC’ye çevirmek'], e: 'LED armatür doğru akımla çalışır.' },
  // 5.3 Priz tesisatı, 5.4 Sayaçtan prize
  { t: 'priz-tesisati', q: 'Prizin ortadaki ucuna hangi tel bağlanır?', f: () => front(1), a: ['Toprak', 'Faz', 'Nötr', 'Dönüş teli'], e: 'Sarı-yeşil toprak teli ortadaki uca bağlanır.' },
  { t: 'priz-tesisati', q: 'Hangi prizlerde enerji var?', f: () => two({ R: 1, F1: 0, F2: 1 }, 1), a: ['P3 ve P4', 'P1 ve P2', 'Hepsi', 'Hiçbiri'], e: 'F1 inik, P1 ve P2 kesik. F2 kapalı, P3 ve P4 çalışır.' },
  { t: 'priz-tesisati', q: 'Prizde faz-nötr 230 V, faz-toprak 0 V ölçüldü. Sonuç nedir?', a: ['Toprak bağlı değil', 'Nötr kopuk', 'Faz gelmiyor', 'Priz sağlam'], e: 'Sağlam prizde faz ile toprak arasında da 230 V ölçülür.' },
  { t: 'priz-tesisati', q: 'Prizde faz-nötr 0 V, faz-toprak 230 V ölçüldü. Sonuç nedir?', a: ['Nötr kopuk', 'Toprak bağlı değil', 'Sigorta inik', 'Priz sağlam'], e: 'Faz geliyor ama dönüş yolu yok.' },
  { t: 'priz-tesisati', q: 'Bu priz nerede kullanılır?', f: () => KINDS[2][0], a: ['Banyo ve bahçe gibi nemli yerlerde', 'Yalnız telefon şarjında', 'Dağıtım tablosunun içinde', 'Zil tesisatında'], e: 'Etanj prizin kapağı suya ve toza karşı korur.' },
  { t: 'priz-tesisati', q: 'Priz linyesinde genellikle hangi sigorta ve kablo kullanılır?', a: ['16 A ve 2,5 mm²', '10 A ve 1,5 mm²', '25 A ve 1,5 mm²', '16 A ve 0,75 mm²'], e: 'Prize çok akım çeken aletler takılır.' },
  { t: 'sayactan-prize', q: 'Kırmızı hattın adı nedir?', f: () => home(ALL, 'kolon'), a: ['Kolon hattı', 'Ana kolon', 'Linye hattı', 'Sorti hattı'], e: 'Sayaçtan dağıtım tablosuna giden hattır.' },
  { t: 'sayactan-prize', q: 'Hangisi çalışır?', f: () => home({ ...ALL, R: 0 }, '', 1), a: ['Hiçbiri', 'Yalnız lamba', 'Yalnız prizler', 'Hepsi'], e: 'Röle inik, arkasındaki bütün hatlar kesik.' },
  { t: 'sayactan-prize', q: 'Lambalar yanmıyor, prizler çalışıyor. Önce nereye bakılır?', f: () => home(ALL, '', 1), a: ['e3 sigortasına', 'e1 sigortasına', 'Sayaca', 'Kaçak akım rölesine'], e: 'Lamba linyesini e3 korur. Prizler çalıştığına göre öncesi sağlam.' },
  { t: 'sayactan-prize', q: 'Dağıtım tablosundan odalara giden hatta ne denir?', a: ['Linye hattı', 'Ana kolon', 'Kolon hattı', 'Sorti hattı'], e: 'Sorti, linyeden ayrılıp alıcıya giden son parçadır.' },
  { t: 'sayactan-prize', q: 'Hiçbir alet takılı değilken priz sigortası kaldırılır kaldırılmaz atıyor. Neden?', a: ['Linyede kısa devre var', 'Aşırı yük var', 'Toprak bağlı değil', 'Sayaç bozuk'], e: 'Yük yokken çok akım geçiyorsa faz ile nötr birbirine değiyordur.' },
  { t: 'sayactan-prize', q: 'Ana sigorta indirildi. Hangi hatta hâlâ 230 V vardır?', f: () => home({ ...ALL, e1: 0 }, '', 1), a: ['Ana kolonda', 'Kolon hattında', 'Linyelerde', 'Hiçbirinde'], e: 'Ana kolon sigortadan öncedir, enerjisi kesilmez.' },
  // 1.1 Atölye kuralları ve elektrik çarpması
  { t: 'atolye-kurallari', q: 'Bu atölyede hata nedir?', f: () => room(['cikis']), a: ['Acil çıkışın önü kapalı', 'Yangın tüpü yerinde yok', 'Panonun kapağı açık', 'Yer ıslak'], e: 'Çıkışın önüne hiçbir şey konmaz.' },
  { t: 'atolye-kurallari', q: 'Bu atölyede hata nedir?', f: () => room(['kablo']), a: ['Kablonun yalıtkanı soyulmuş', 'Masada su var', 'Acil çıkışın önü kapalı', 'Yangın tüpü yerinde yok'], e: 'Hasarlı kablo kullanılmaz, öğretmene verilir.' },
  { t: 'atolye-kurallari', q: 'Bu levha ne diyor?', f: () => sign('elk'), a: ['Elektrik tehlikesi var', 'Elektrik kesik', 'Prize dokunmak serbest', 'Eldiven tak'], e: 'Sarı üçgen, tehlikeyi bildirir.' },
  { t: 'atolye-kurallari', q: 'Bu levha ne diyor?', f: () => sign('goz'), a: ['Gözlük kullan', 'Gözlük yasak', 'Göz duşu burada', 'Işığı kapat'], e: 'Mavi daire, yapılması zorunlu işi gösterir.' },
  { t: 'atolye-kurallari', q: 'Yeşil dikdörtgen levhalar neyi gösterir?', a: ['Acil çıkışı ve ilk yardımı', 'Tehlikeyi', 'Yasakları', 'Yangın tüpünü'], e: 'Yangın söndürme araçlarının levhası kırmızı dikdörtgendir.' },
  { t: 'atolye-kurallari', q: 'İş bitince ilk yapılacak nedir?', a: ['Enerjiyi kesmek', 'Masayı silmek', 'Önlüğü çıkarmak', 'Kabloları toplamak'], e: 'Enerji kesilmeden toplama ve temizlik yapılmaz.' },
  { t: 'elektrik-carpmasi', q: 'Kaçak akım rölesi bu insanı neden korumaz?', f: () => body('el'), a: ['Giden ve dönen akım eşit', 'Akım çok küçük', 'Gerilim düşük', 'Röle yalnız DC’de çalışır'], e: 'Akım toprağa kaçmıyor, röle fark göremez.' },
  { t: 'elektrik-carpmasi', q: 'Akım vücutta hangi yoldan geçer?', f: () => body('ayak', 1), a: ['Elden ayağa, oradan yere', 'Elden öbür ele', 'Hiç geçmez', 'Yalnız koldan'], e: 'Yere basan insandan akım yere geçer.' },
  { t: 'elektrik-carpmasi', q: 'Yaklaşık hangi akımda kaslar kilitlenir, tel bırakılamaz?', a: ['10 mA', '0,1 mA', '10 A', '16 A'], e: 'Temas uzadıkça zarar büyür.' },
  { t: 'elektrik-carpmasi', q: '230 V’ta vücut direnci 1000 Ω olursa kaç mA geçer?', a: ['230 mA', '23 mA', '2,3 mA', '1000 mA'], e: '230 / 1000 = 0,23 A = 230 mA.' },
  { t: 'elektrik-carpmasi', q: 'Aynı akımda hangisi daha tehlikelidir?', a: ['50 Hz AC', 'DC', 'İkisi de zararsız', 'Pil akımı'], e: 'AC kasları kilitler, kalbin ritmini daha kolay bozar.' },
  { t: 'elektrik-carpmasi', q: 'Panoda çalışmadan önce ne yapılır?', a: ['Enerji kesilir, gerilim olmadığı ölçülür', 'Yalnız eldiven takılır', 'Yalnız lamba söndürülür', 'Paspas serilir, hemen başlanır'], e: 'Yanlış sigorta inmiş olabilir. Ölçmeden dokunulmaz.' },
  // 1.1 Elektrik kazası, yangın ve acil durum
  { t: 'elektrik-kazasi', q: 'Arkadaşını elektrik çarpıyor. İlk ne yaparsın?', f: () => aid(0), a: ['Dokunmadan enerjiyi keserim', 'Elinden tutup çekerim', 'Üzerine su dökerim', 'Kalp masajı yaparım'], e: 'Enerji kesilmeden dokunursan sen de çarpılırsın.' },
  { t: 'elektrik-kazasi', q: 'Şalter indirilemiyor. Tel ne ile uzaklaştırılır?', a: ['Kuru tahta sopayla', 'Metal boruyla', 'Islak bezle', 'Çıplak elle'], e: 'Kuru tahta yalıtkandır.' },
  { t: 'elektrik-kazasi', q: 'Havya yanığında ne yapılır?', a: ['Akan suda en az 20 dakika tutulur', 'Diş macunu sürülür', 'Kabarcık patlatılır', 'Hemen sıkıca sarılır'], e: 'Krem ya da diş macunu yarayı kirletir.' },
  { t: 'elektrik-kazasi', q: 'Elektrik yanığında hangisi yanlıştır?', a: ['Yanığa su dökmek', 'Enerjiyi kesmek', 'Üzerini temiz bezle örtmek', '112’yi aramak'], e: 'Havya yanığı suda tutulur, elektrik yanığına su dökülmez.' },
  { t: 'elektrik-kazasi', q: '112 ile konuşurken telefon ne zaman kapatılır?', a: ['Görevli kapat deyince', 'Adres söylenince', 'Bir dakika dolunca', 'Yaralı uyanınca'], e: 'Görevlinin başka sorusu olabilir.' },
  { t: 'elektrik-kazasi', q: 'Elektrik çarpan kişi “iyiyim” diyor. Ne yapılır?', a: ['Yine de doktor görür', 'Derse devam eder', 'Eve yalnız gönderilir', 'Su içip dinlenir'], e: 'Kalbin ritmi sonradan da bozulabilir.' },
  { t: 'yangin-acil', q: 'Yangın tüpü nereye doğrultulur?', a: ['Alevin dibine', 'Alevin ucuna', 'Dumana', 'Tavana'], e: 'Yanan şey dipte.' },
  { t: 'yangin-acil', q: 'Bu yangına neden su sıkılmaz?', f: () => water('elk', 1), a: ['Su elektriği iletir, çarpar', 'Su alevi renklendirir', 'Su çok soğuktur', 'Su dumanı artırır'], e: 'Enerji kesilir, CO₂ tüpü kullanılır.' },
  { t: 'yangin-acil', q: 'Yangın tüpünü kullanmadan önce ne çekilir?', a: ['Pim', 'Hortum', 'Etiket', 'Manometre'], e: 'Pim tetiği kilitler.' },
  { t: 'yangin-acil', q: 'Dumanlı yerde nasıl ilerlenir?', f: () => kacFig('duman'), a: ['Eğilerek', 'Koşarak', 'Parmak ucunda', 'Zıplayarak'], e: 'Duman yukarıda toplanır.' },
  { t: 'yangin-acil', q: 'Depremde sarsıntı sürerken ne yapılır?', a: ['Çök, kapan, tutun', 'Merdivene koş', 'Asansöre bin', 'Pencereyi aç'], e: 'Dışarı sarsıntı bitince çıkılır.' },
  { t: 'yangin-acil', q: 'Giysin tutuştu. Ne yaparsın?', a: ['Durur, yatar, yuvarlanırım', 'Kapıya koşarım', 'Giysimi sallarım', 'Pencereyi açarım'], e: 'Koşmak alevi büyütür.' },
  // 1.2 Koruyucu donanımlar
  { t: 'koruyucu-donanim', q: 'Lehim yaparken hangisi takılmaz?', a: ['Eldiven', 'Gözlük', 'Önlük', 'Maske'], e: 'Eldiven sıcakta erir, ele yapışır.' },
  { t: 'koruyucu-donanim', q: 'Matkapla delerken eldiven neden takılmaz?', a: ['Dönen uç eldiveni kapar', 'Eldiven akımı iletir', 'Eldiven gürültü yapar', 'Eldiven matkabı soğutur'], e: 'Eldivenle birlikte eli de çeker.' },
  { t: 'koruyucu-donanim', q: 'Bu çalışan hangi iki donanımı takmış?', f: () => who(['goz', 'kulak'], 'İki donanım takmış çalışan', 1), a: ['Gözlük ve kulaklık', 'Baret ve maske', 'Maske ve kulaklık', 'Baret ve gözlük'], e: 'Gürültülü yerde, parça sıçrayan işte böyle çalışılır.' },
  { t: 'koruyucu-donanim', q: 'Toz maskesi hangisini tutmaz?', a: ['Asit buharını', 'Duvar tozunu', 'Zımpara tozunu', 'Tahta tozunu'], e: 'Buhar için gaz maskesi gerekir.' },
  { t: 'koruyucu-donanim', q: 'Yalıtkan eldiven takmadan önce nasıl denenir?', a: ['Şişirilir, hava kaçırıyor mu bakılır', 'Suya sokulur', 'Prize değdirilir', 'Ateşe tutulur'], e: 'Küçük bir delik bile akımı geçirir.' },
  { t: 'koruyucu-donanim', q: 'Kablo bacağı keserken gözlük neden takılır?', a: ['Kesilen parça fırlar', 'Işık gözü alır', 'Koku yakar', 'Kablo ısınır'], e: 'Küçük tel parçası göze gelebilir.' },
  // 2.1 Metre, 2.2 Kumpas
  { t: 'metre', q: 'Parçanın boyu kaç mm’dir?', f: () => ruler(43), a: ['43 mm', '40 mm', '34 mm', '53 mm'], e: '4 cm ve 3 küçük çizgi: 43 mm.' },
  { t: 'metre', q: 'Parçanın gerçek boyu kaç mm’dir?', f: () => ruler(25, 10), a: ['25 mm', '35 mm', '45 mm', '10 mm'], e: 'Parça sıfırdan değil 10 mm’den başlıyor: 35 − 10 = 25.' },
  { t: 'metre', q: 'Şerit metre sarkarsa ölçü nasıl çıkar?', a: ['Olduğundan büyük', 'Olduğundan küçük', 'Doğru', 'Sıfır'], e: 'Sarkan şerit daha uzundur.' },
  { t: 'metre', q: 'Buradaki hata nedir?', f: () => ERR.goz[3](), a: ['Ölçüye yandan bakmak', 'Sıfırdan başlamamak', 'Şeridi sarkıtmak', 'Yanlış birim seçmek'], e: 'Göz, okunan çizginin tam karşısında olmalı.' },
  { t: 'metre', q: 'Lazer metre kullanırken hangisi yapılmaz?', a: ['Işını göze tutmak', 'Cihazı duvara dayamak', 'Referans seçmek', 'Işını duvara dik tutmak'], e: 'Lazer göze zarar verir.' },
  { t: 'metre', q: 'Bir çizginin dik olup olmadığı neyle kontrol edilir?', a: ['Gönye', 'Şerit metre', 'Lazer metre', 'Kumpas'], e: 'Gönyenin köşesi 90°’dir.' },
  { t: 'kumpas', q: 'Kumpas 0,05 mm hassasiyetli. Ölçü kaç mm’dir?', f: () => vernier({ p: 0.05, a: 8, k: 13, o: 1 }), a: ['8,65 mm', '8,13 mm', '9,65 mm', '8,75 mm'], e: '8 + 13 × 0,05 = 8,65 mm.' },
  { t: 'kumpas', q: 'Kumpas 0,02 mm hassasiyetli. Ölçü kaç mm’dir?', f: () => vernier({ p: 0.02, a: 15, k: 21, o: 2 }), a: ['15,42 mm', '15,21 mm', '16,42 mm', '15,46 mm'], e: '15 + 21 × 0,02 = 15,42 mm.' },
  { t: 'kumpas', q: 'Burada ne ölçülüyor?', f: () => caliper(44, '', 'ic'), a: ['İç çap', 'Dış çap', 'Derinlik', 'Açı'], e: 'Üstteki çeneler deliğin içinde açılır.' },
  { t: 'kumpas', q: 'Deliğin derinliği kumpasın hangi parçasıyla ölçülür?', a: ['Kılıç', 'Dış çeneler', 'İç çeneler', 'Sabitleme vidası'], e: 'Kılıç, kumpas açıldıkça arkadan çıkar.' },
  { t: 'kumpas', q: 'Turuncu parça ne işe yarar?', f: () => caliper(44, 'vid'), a: ['Ölçünün kaymasını önler', 'Küsuratı gösterir', 'Derinliği ölçer', 'Çeneyi keskinleştirir'], e: 'Sabitleme vidası çeneyi yerinde tutar.' },
  { t: 'kumpas', q: 'Verniyerin sıfırı 21 ile 22 arasında. Tam milimetre kaçtır?', a: ['21', '22', '21,5', '43'], e: 'Her zaman solda kalan çizgi okunur.' },
  // 2.3 Mikrometre, 2.4 Lüksmetre
  { t: 'mikrometre', q: 'Mikrometre kaç mm gösteriyor?', f: () => scaleM({ h: 15, k: 32 }), a: ['7,82 mm', '7,32 mm', '8,32 mm', '7,28 mm'], e: '7 + 0,50 + 0,32 = 7,82 mm. Alttaki yarım çizgi görünüyor.' },
  { t: 'mikrometre', q: 'Mikrometre kaç mm gösteriyor?', f: () => scaleM({ h: 8, k: 17 }), a: ['4,17 mm', '4,67 mm', '5,17 mm', '4,71 mm'], e: 'Altta yarım çizgi yok: 4 + 0,17 = 4,17 mm.' },
  { t: 'mikrometre', q: 'Turuncu parça ne işe yarar?', f: () => micro(26, 'cir'), a: ['Parçayı hep aynı güçle sıkar', 'Ölçüyü kilitler', 'Yarım milimetreyi gösterir', 'Parçayı keser'], e: 'Cırcırdan ses gelince durulur.' },
  { t: 'mikrometre', q: 'Tamburun bir çizgisi kaç mm’dir?', a: ['0,01 mm', '0,1 mm', '0,5 mm', '1 mm'], e: '0,5 mm’lik tur 50 çizgiye bölünmüştür.' },
  { t: 'mikrometre', q: 'Yarım milimetre çizgisi unutulursa ölçü nasıl çıkar?', a: ['0,5 mm küçük', '0,5 mm büyük', '0,05 mm küçük', 'Doğru'], e: 'Kovanın altındaki çizgiye her zaman bakılır.' },
  { t: 'mikrometre', q: 'Bobin telinde bakırın çapını bulmak için önce ne yapılır?', f: () => wire, a: ['Emaye kazınır', 'Tel ısıtılır', 'Tel bükülür', 'Tel ikiye katlanır'], e: 'Emaye yalıtkandır, bakırın çapına katılmaz.' },
  { t: 'luksmetre', q: 'Aydınlık düzeyi kaç lükstür?', f: () => luxFig('36', 'x10'), a: ['360 lx', '36 lx', '3600 lx', '46 lx'], e: '36 × 10 = 360 lx.' },
  { t: 'luksmetre', q: 'Uzaklık iki katına çıkarsa aydınlık ne olur?', f: () => distFig(2), a: ['Dörtte bire iner', 'Yarıya iner', 'Değişmez', 'İki katına çıkar'], e: 'Işık dört kat geniş bir yüzeye yayılır.' },
  { t: 'luksmetre', q: 'Lüksmetrenin sensörü nereye konur?', a: ['Çalışılan yüzeye, beyaz yüzü ışığa', 'Lambanın arkasına', 'Cebe', 'Yere ters çevrilerek'], e: 'Çalıştığın yere düşen ışık önemlidir.' },
  { t: 'luksmetre', q: 'Sınıf için en az kaç lüks gerekir?', a: ['300 lx', '30 lx', '50 lx', '3000 lx'], e: 'Uygulama atölyesinde 500 lx gerekir.' },
  { t: 'luksmetre', q: 'HOLD tuşu ne yapar?', a: ['Değeri ekranda tutar', 'Cihazı kapatır', 'Lambayı söndürür', 'Birimi değiştirir'], e: 'Yeni ölçümden önce bir daha basılır.' },
  { t: 'luksmetre', q: 'Ölçerken hangisi sonucu küçültür?', a: ['Gölgenin sensöre düşmesi', 'Sensörü silmek', 'Biraz beklemek', 'Ekran ışığını yakmak'], e: 'Gölge, sensöre gelen ışığı azaltır.' },
];
