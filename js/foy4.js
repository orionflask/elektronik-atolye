// 4. öğrenme birimi föyleri (satır yapısı foy.js içinde anlatılıyor)
import { num } from './util.js';
import { netFig, draw, sw, fuse, L } from './topics-devre.js';
import { vPlace, aPlace, clampPic } from './topics-vam.js';
import { acSrc, heater, fCon, wConn, meter } from './topics-guc.js';

// Lambalar sönük çizilir, sonucu öğrenci gözler
const net = (k, on) => () => netFig(k, { on }, { sig: 1 }).replace(/<circle[^>]*fill="#ffc928"[^>]*>(<\/circle>)?/g, '').replace(/ stroke="#3a2c00"/g, '');
const A = ['S1'], B = ['S1', 'S2'], C = ['S1', 'S2', 'S3'];
const BAD = 'Beklenen bu değil. Bağlantıyı, anahtarları ve lambaları kontrol et.';
const see = (n, s, how, fig, opts, ok = 1) => [n, 'G', ok, s, how, fig, opts, { bad: BAD }];
const HV = ' <b>230 V!</b> Enerjiyi yalnız öğretmenin verir, uçlara dokunma.';
const vf = (p, on, ac) => () => vPlace(p, on, 12, 0, ac ? acSrc('') : undefined, 1);
const HVS = '<b class="in">230 V!</b> Uçlara dokunma. Bağlantıyı değiştirmeden önce <b class="in">enerjiyi kes</b>.';
const WARN = 'Bu uygulamada <b class="in">230 V</b> vardır. Devreyi enerji yokken kur, enerjiyi yalnız öğretmenin verir. Bağlantıyı değiştirmeden önce enerjiyi kes.';
const heatFig = () => draw(`<path d="M34 92V40H270V176H34V124"/>${acSrc()}${fuse(110)}${sw(190, 40, 'S', 0, 1)}${heater(270, 108)}${L(110, 22, 'Sigorta')}${L(248, 114, 'Isıtıcı', 'end')}`, 'Sigorta, anahtar ve ısıtıcıdan oluşan AC devre');
const OKAY = 'Öğretmenim kontrol etti';
const NET = { range: [207, 253], far: 'Voltmetrenin AC olduğunu ve bağlantısını kontrol et.' };

export const UYG4 = {
  1: {
    title: 'Lambalı Devre Kurma', short: 'Seri, paralel ve karışık bağlantı',
    amac: 'Lambaları seri, paralel ve karışık bağlayıp anahtarların etkisini görmek.',
    malzeme: ['12 V DC güç kaynağı', '3 adet aynı 12 V akkor lamba', '3 adet anahtar', 'Sigorta', 'Bağlantı kabloları'],
    start: 'İşe başla', tab: 'Yap', inputs: [], why: '',
    rows: () => [
      ['Seri devre', 'K', 1, 'Seri kur', 'İki lambayı <b>uç uca</b> bağla. Devreyi enerji yokken kur.', net('seri', []), ['Enerji kapalı', 'Sigortayı kaynağın artısına bağladım', 'S1 ve iki lamba uç uca bağlı', 'Öğretmenim kontrol etti']],
      see('Seri: S1 kapalı', 'Seri', 'Enerjiyi ver, S1’i <b>kapat</b>. LED lamba kullanırsan hiç yanmayabilir, akkor lamba kullan.', net('seri', A), ['İki lamba da yanar', 'Yalnız L1 yanar', 'Hiçbiri yanmaz']),
      see('Seri: L2 çıkarıldı', 'L2 yok', 'Enerjiyi kes, <b>L2’yi duyundan çıkar</b>. Enerjiyi yeniden ver. L1 ne yapıyor?', net('seri', A), ['L1 de söner', 'L1 yanmaya devam eder']),
      ['Paralel devre', 'K', 1, 'Paralel kur', 'Enerjiyi kes. Her lambayı <b>kendi anahtarıyla</b> ayrı kola bağla.', net('par', []), ['Enerji kapalı', 'S1 ana kolda', 'S2 ile L1 bir kolda', 'S3 ile L2 öbür kolda', OKAY]],
      see('Paralel: S1 ve S2 kapalı', 'S1, S2', 'Enerjiyi ver. S1 ile S2’yi kapat, S3 <b>açık</b> kalsın.', net('par', B), ['Yalnız L1 yanar', 'Yalnız L2 yanar', 'İkisi de yanar']),
      see('Paralel: hepsi kapalı', 'Parlaklık', 'Üç anahtarı da kapat. Lambalar seri devreye göre nasıl?', net('par', C), ['Daha parlak', 'Aynı', 'Daha sönük']),
      ['Karışık devre', 'K', 1, 'Karışık kur', 'Enerjiyi kes. L1’i ana kola, L2 ile L3’ü <b>paralel</b> kollara bağla.', net('kar', []), ['Enerji kapalı', 'S1 ve L1 ana kolda', 'L2 ve L3 ayrı kollarda', OKAY]],
      see('Karışık: S3 açık', 'S3 açık', 'Enerjiyi ver. S1 ile S2’yi kapat, S3 <b>açık</b> kalsın.', net('kar', B), ['L1 ve L2 yanar', 'Yalnız L2 yanar', 'Hepsi yanar']),
      see('Karışık: S1 açık', 'S1 açık', 'S2 ile S3’ü kapat, S1’i <b>aç</b>.', net('kar', ['S2', 'S3']), ['Hiçbiri yanmaz', 'L2 ve L3 yanar', 'Yalnız L1 yanar']),
    ],
    extra: () => '',
    learn: 'Seri devrede tek yol vardır, yol kopunca hepsi söner. Paralel devrede her kol ayrı çalışır. Ana koldaki anahtar <b>bütün devreyi</b> açar, kapatır.',
    after: 'Karışık devrede enerjiyi kes, L2’yi duyundan çıkar. Enerjiyi verip S1 ile S3’ü kapat. L1 ile L3 aynı parlaklıkta mı yanıyor?',
  },
  2: {
    title: 'Voltmetreyle Gerilim Ölçme', short: 'DC ve AC devrede, anahtar açık ve kapalıyken',
    amac: 'DC ve AC devrede kaynağın, lambanın ve anahtarın gerilimini ölçmek.',
    malzeme: ['12 V DC güç kaynağı', '230 V AC deney seti', 'DC voltmetre (15 V ya da üstü)', 'AC voltmetre (300 V ya da üstü)', '12 V akkor lamba', '230 V akkor lamba', 'Anahtar', 'Sigorta', 'Fişli kablolar'],
    warn: 'AC bölümünde <b class="in">230 V</b> vardır. Devreyi enerji yokken kur, enerjiyi yalnız öğretmenin verir. Bağlantıyı değiştirmeden önce enerjiyi kes.',
    inputs: [['E', 'V', 'V', '12']],
    rows: (v) => [
      ['DC devre', 'K', 1, 'DC kur', 'Lambayı ve anahtarı bağla. Voltmetreyi <b>kaynağa paralel</b> bağla.', vf('pil', false), ['Enerji kapalı', 'Voltmetre DC tipi', 'Voltmetrenin artısı kaynağın artısında', 'S açık', 'Öğretmenim kontrol etti']],
      ['DC: kaynak, S açık', 'V', v.E, 'DC kaynak', 'Enerjiyi ver. Anahtar <b>açıkken</b> kaynağı ölç.', vf('pil', false), 'Kaynak gerilimi'],
      ['DC: lamba, S kapalı', 'V', v.E, 'DC lamba', 'Enerjiyi kes, voltmetreyi <b>lambaya</b> bağla. Enerjiyi ver, S’yi kapat.', vf('lamba', true), 'Kaynak gerilimi'],
      see('DC: lamba, S açık', 'DC, S açık', 'S’yi <b>aç</b>. Voltmetre ne gösteriyor?', vf('lamba', false), ['0 V’a yakın', 'Kaynak gerilimi', 'Yarısı']),
      ['DC: anahtar, S açık', 'V', v.E, 'DC anahtar', 'Enerjiyi kes, voltmetreyi <b>anahtarın</b> iki ucuna bağla. Enerjiyi ver, S açık kalsın.', vf('anahtar', false), 'Kaynak gerilimi'],
      ['AC devre', 'K', 1, 'AC kur', `Aynı devreyi 230 V lambayla kur.${HV}`, vf('pil', false, 1), ['Enerji kapalı', 'Voltmetre AC tipi, sınırı en az 300 V', 'Lamba 230 V’luk', 'Açıkta metal uç yok', 'Öğretmenim kontrol etti']],
      ['AC: kaynak, S açık', 'V', 230, 'AC kaynak', `Anahtar <b>açıkken</b> kaynağı ölç.${HV}`, vf('pil', false, 1), '', NET],
      ['AC: lamba, S kapalı', 'V', 230, 'AC lamba', `Enerjiyi kes, voltmetreyi <b>lambaya</b> bağla. Enerji verilince S’yi kapat.${HV}`, vf('lamba', true, 1), '', NET],
      see('AC: lamba, S açık', 'AC, S açık', `S’yi <b>aç</b>. Voltmetre ne gösteriyor?${HV}`, vf('lamba', false, 1), ['0 V’a yakın', '230 V’a yakın', 'Yarısı']),
    ],
    extra: () => '',
    why: 'Kaynağın ayarından, voltmetrenin doğruluk sınıfından ve kablolardan. Şebeke gerilimi 207 ile 253 V arasında değişebilir.',
    learn: 'Lamba yanmasa da kaynakta gerilim vardır. Anahtar açıkken kaynağın gerilimi <b>anahtarın uçlarında</b> kalır. Lamba sönük diye devreye dokunma.',
    after: 'DC devrede iki aynı lambayı seri bağla, her birinin gerilimini ölç. İki değerin toplamı kaynağın gerilimine eşit mi?',
  },
  3: {
    title: 'Ampermetreyle Akım Ölçme', short: 'Ana kol, kol akımı ve pens ampermetre',
    amac: 'Paralel lambaların akımını ampermetreyle, ısıtıcının akımını pens ampermetreyle ölçmek.',
    malzeme: ['12 V DC güç kaynağı', '2 adet aynı 12 V akkor lamba', 'DC ampermetre', '230 V AC deney seti', 'Isıtıcı', 'Pens ampermetre', '2 adet anahtar', 'Sigorta', 'Tek damarlı kablolar'],
    warn: 'Ampermetre <b class="in">seri</b> bağlanır. Kaynağa paralel bağlarsan kısa devre olur. Isıtıcı bölümünde <b class="in">230 V</b> vardır, enerjiyi yalnız öğretmenin verir.',
    inputs: [['E', 'V', 'V', '12'], ['P', 'W', 'W', '10', 'Bir lambanın gücü'], ['H', 'W', 'W', '1000', 'Isıtıcının gücü']],
    rows: (v) => {
      const i = v.P / v.E, o = { du: 'A', tol: [10, 20] };
      return [
        ['Lambalı devre', 'K', 1, 'DC kur', 'İki lambayı paralel bağla. Ampermetreyi <b>ana kola</b>, seri bağla.', () => aPlace('ana', false, 0, 0.5, 1), ['Enerji kapalı', 'Ampermetre DC tipi', 'Sınırı iki lambanın akımından büyük', 'Ampermetre ana kolda, seri', OKAY]],
        ['Ana kol: yalnız L1', 'A', i, 'Ana, L1', 'Enerjiyi ver, S <b>açık</b> kalsın. Yalnız L1 yanar.', () => aPlace('ana', false, 0, 0.5, 1), 'I = P / E', o],
        ['Ana kol: L1 ve L2', 'A', 2 * i, 'Ana, L1+L2', 'S’yi <b>kapat</b>, iki lamba da yansın.', () => aPlace('ana', true, 0, 0.5, 1), 'I = 2 × P / E', o],
        ['L1 kolu: ikisi de yanıyor', 'A', i, 'L1 kolu', 'Enerjiyi kes, ampermetreyi <b>L1’in koluna</b> seri bağla. Enerjiyi ver, S kapalı kalsın.', () => aPlace('kol', true, 0, 0.5, 1), 'I1 = P / E', o],
        see('L1 kolu: S açılınca', 'S açılınca', 'S’yi <b>aç</b>, L2 sönsün. L1 kolundaki akım ne oldu?', () => aPlace('kol', false, 0, 0.5, 1), ['Değişmedi', 'Yarıya indi', 'Sıfır oldu']),
        ['Isıtıcı devresi', 'K', 1, 'AC kur', `Isıtıcıyı sigorta ve anahtarla bağla.${HV}`, heatFig, ['Enerji kapalı', 'Isıtıcının metal gövdesi toprağa bağlı', 'Faz ve nötr ayrı kablolarda', 'Açıkta metal uç yok', 'Pens ampermetre AC akım kademesinde', OKAY]],
        ['Pens: tek kablo', 'A', v.H / 230, 'Pens, tek', `Isıtıcı çalışırken çeneye <b>yalnız faz</b> kablosunu al.${HV}`, () => clampPic('tek', '?'), 'I = P / 230', o],
        see('Pens: iki kablo', 'Pens, iki', `Faz ve nötrü <b>birlikte</b> çeneye al.${HV}`, () => clampPic('iki', '?'), ['0 A’ya yakın', 'Aynı değer', 'İki katı']),
      ];
    },
    extra: (m) => (m[2] > 0 && m[3] > 0 ? `<b>Kol akımları</b><span>L1 kolu <b>${num(m[3])} A</b>, ana kol <b>${num(m[2])} A</b>. ${m[2] > m[3] ? `L2’den kalan <b>${num(+(m[2] - m[3]).toFixed(4))} A</b> geçer.` : 'Ana kol daha büyük çıkmalıydı. Bağlantıları kontrol et.'}</span>` : ''),
    why: 'Lambanın ve ısıtıcının gerçek gücü etiketten farklı olabilir. Kaynak ve şebeke gerilimi de değişir. %20’ye kadar fark kabul edilir.',
    learn: 'Ana koldan <b>bütün kolların</b> akımı geçer. Pens, tek kabloda akımı gösterir. İki kablonun manyetik alanı birbirini götürür.',
    after: 'Lambalı devrede ampermetreyi L2’nin koluna bağla. L1 ile L2’nin akımlarını topla. Sonuç ana koldaki akıma eşit mi?',
  },
  4: {
    title: 'Frekansmetreyle Frekans Ölçme', short: 'Lamba yanarken ve sönükken',
    amac: 'Şebekenin frekansını ölçmek ve lambanın frekansı etkileyip etkilemediğini görmek.',
    malzeme: ['230 V AC deney seti', 'Frekansmetre (pano tipi)', '230 V lamba', 'Anahtar', 'Sigorta', 'Fişli kablolar'],
    warn: WARN, hv: HVS, inputs: [],
    rows: () => {
      const o = { range: [49, 51], far: 'Frekansmetrenin bağlantısını kontrol et.' };
      return [
        ['Devre', 'K', 1, 'Kur', 'Frekansmetreyi kaynağa <b>paralel</b>, lambayı anahtarla bağla.', () => fCon('ac', 0, 0, 1), ['Enerji kapalı', 'Frekansmetre paralel bağlı', 'Anahtar lambanın yolunda', 'Açıkta metal uç yok', OKAY]],
        ['Lamba yanıyor', 'H', 50, 'Yanarken', 'Enerji verilince S’yi <b>kapat</b>. Frekansı oku.', () => fCon('ac', 1, 0, 1), '', o],
        ['Lamba sönük', 'H', 50, 'Sönükken', 'S’yi <b>aç</b>, lamba sönsün. Frekansı yeniden oku.', () => fCon('ac', 0, 0, 1), '', o],
        see('Karşılaştırma', 'Değişim', 'Lamba sönünce frekans nasıl değişti?', () => fCon('ac', 0, 0, 1), ['Değişmedi', 'Yarıya indi', 'Sıfır oldu']),
      ];
    },
    extra: (m) => (m[1] > 0 ? `<b>Periyot</b><span class="oh-f">T = 1 / f = 1 / ${num(m[1], 4)} = <b>${num(1 / m[1], 3)} s</b></span>` : ''),
    why: 'Şebeke frekansı 50 Hz’in çevresinde çok az oynar. 0,1 Hz’lik fark normaldir.',
    learn: 'Frekansı <b>santral</b> belirler. Lambayı yakıp söndürmek onu değiştirmez.',
    after: 'Multimetrenin Hz kademesiyle 12 V’luk zil trafosunun çıkışını ölç. Trafo gerilimi değiştirdi, frekansı da değiştirdi mi?',
  },
  5: {
    title: 'Güç ve Güç Katsayısı Ölçme', short: 'Motorda A, V, W ve cosφ',
    amac: 'Bir fazlı motorun gücünü ve güç katsayısını ölçmek, hesapla karşılaştırmak.',
    malzeme: ['230 V AC deney seti', 'Bir fazlı AC motor', 'AC voltmetre', 'AC ampermetre', 'Wattmetre', 'Kosinüsfimetre', 'Pens ampermetre', 'Isıtıcı', 'Anahtar', 'Sigorta', 'Fişli kablolar'],
    warn: `${WARN} Motorun dönen miline yaklaşma.`, hv: HVS, inputs: [],
    rows: (v, g) => {
      const U = g(1), I = g(2, 'A', 'A'), P = g(3, 'W'), hep = () => wConn('hep', 0, 0, 2);
      return [
        ['Ölçme devresi', 'K', 1, 'Kur', 'Ampermetreyi ve wattmetrenin akım uçlarını <b>seri</b>, voltmetreyi ve gerilim uçlarını <b>paralel</b> bağla. Anahtarı motorun önüne koy.', () => wConn('hep', 0, 0, 1), ['Enerji kapalı', 'Motorun gövdesi toprağa bağlı', 'Anahtar açık', 'Aletler AC tipi', 'Sınırlar motorun akımına yetiyor', 'Motor sabitlenmiş, mili boşta', OKAY]],
        ['Gerilim', 'V', 230, 'U', 'Enerji verilince S’yi <b>kapat</b>, motor çalışsın. <b>Voltmetreyi</b> oku.', hep, '', NET],
        ['Akım', 'A', 0, 'I', 'Motor çalışırken <b>ampermetreyi</b> oku.', hep, '', { free: 1, du: 'A' }],
        ['Güç', 'W', 0, 'P', 'Motor çalışırken <b>wattmetreyi</b> oku.', hep, '', { free: 1 }],
        ['Pens ampermetreyle akım', 'A', I, 'Pens', 'Çeneye <b>tek kabloyu</b> al. Ampermetreyle aynı mı?', () => clampPic('tek', '?'), 'Ampermetrede okunan', { du: 'A', tol: [5, 10] }],
        ['Kosinüsfimetre', 'K', 1, 'cosφ kur', 'S’yi aç, enerjiyi kes. Wattmetrenin yerine <b>kosinüsfimetreyi</b> aynı biçimde bağla.', () => wConn('c', 0, 0, 1), ['Enerji kapalı', 'Akım uçları seri', 'Gerilim uçları paralel', OKAY]],
        ['Güç katsayısı', 'X', P / (U * I), 'cosφ', 'Enerji verilince S’yi kapat. Motor çalışırken <b>kosinüsfimetreyi</b> oku.', () => wConn('c', 0, 0, 2), 'P / (U × I)', { tol: [5, 10] }],
        see('Isıtıcıda cosφ', 'Isıtıcı', 'Enerjiyi kes, motorun yerine <b>ısıtıcıyı</b> bağla. Gövdesi toprağa bağlı olsun. Öğretmenin kontrol edip enerji verince S’yi kapat. cosφ kaç oldu?', () => wConn('c', 0, 1, 2), ['1’e yakın', '0,5 civarı', '0’a yakın']),
      ];
    },
    extra: (m) => {
      const [, U, I, P, , , c] = m, s = U * I;
      if (!(s > 0 && P > 0)) return '';
      if (P > s * 1.03) return '<b>Bir değer hatalı</b><span>Güç, U × I’dan büyük olamaz. Ölçümleri ve birimleri kontrol et.</span>';
      return `<b>Hesap</b><span class="oh-f">Görünür güç = ${num(U)} × ${num(I)} = <b>${num(s)} VA</b></span><span class="oh-f">cosφ = ${num(P)} / (${num(U)} × ${num(I)}) = <b>${num(P / s, 2)}</b></span>${c > 0 ? `<span class="oh-f">P = ${num(U)} × ${num(I)} × ${num(c, 2)} = <b>${num(s * c)} W</b></span>` : ''}`;
    },
    why: 'Her aletin yanılma payı vardır. Motorun yükü ölçümler arasında değişmiş olabilir.',
    learn: 'Motorda akım gerilimden geride kalır, cosφ 1’den küçüktür. Boşta çalışan motorda <b>çok daha küçük</b> çıkması normaldir. Isıtıcıda 1’e yakındır.',
    after: 'Motorun etiketindeki güç ve cosφ değerlerini bul. Ölçtüklerinle karşılaştır. Etiketteki değerler motorun tam yükte çalıştığı durum içindir.',
  },
  6: {
    title: 'Elektrik Sayacıyla Enerji Ölçme', short: 'İlk ve son endeks, ışık sayma',
    amac: 'Isıtıcının harcadığı enerjiyi sayaçla ölçüp hesapla karşılaştırmak.',
    malzeme: ['230 V AC deney seti', 'Bir fazlı dijital sayaç', 'Isıtıcı', 'Anahtar', 'Sigorta', 'Saat ya da kronometre', 'Fişli kablolar'],
    warn: `${WARN} Isıtıcı çok ısınır, dokunma.`, hv: HVS,
    inputs: [['P', 'W', 'W', '1000', 'Isıtıcının gücü'], ['t', 'D', 'dk', '10', 'Çalışma süresi'], ['k', 'J', 'imp/kWh', '1000', 'Sayaç sabiti (üstünde yazar)']],
    rows: (v) => {
      const figS = (s) => () => meter('------', 1, 'Isıtıcı', s), fig = figS(1), t = { tol: [10, 20] };
      return [
        ['Devre', 'K', 1, 'Kur', 'Sayacı kendi <b>bağlantı şemasına</b> göre bağla. Çıkışına anahtarı ve ısıtıcıyı bağla.', fig, ['Enerji kapalı', 'Isıtıcının metal gövdesi toprağa bağlı', 'Faz ve nötr girişleri doğru', 'Isıtıcı sayacın çıkışında', 'Anahtar açık', OKAY]],
        ['İlk endeks', 'E', 0, 'İlk', 'Enerji verilsin, anahtar <b>açık</b> kalsın. 1.8.0 satırını virgülden sonrasıyla yaz.', fig, '', { free: 1 }],
        ['Işığı say', 'N', (v.P / 1000) * (v.k / 60), '1 dk ışık', 'Anahtarı kapat, süreyi başlat. Kırmızı ışığın <b>1 dakikada</b> kaç kez yandığını say.', figS(2), 'P (kW) × sabit / 60', t],
        ['Son endeks', 'E', 0, 'Son', 'Süre dolunca anahtarı <b>aç</b>. 1.8.0 satırını yeniden yaz.', fig, '', { free: 1 }],
        ['Harcanan enerji', 'E', (v.P / 1000) * (v.t / 3600), 'Enerji', 'Son endeksten ilk endeksi <b>çıkar</b>, sonucu yaz.', fig, 'P (kW) × t (saat)', t],
      ];
    },
    extra: (m, v) => {
      const out = [], d = +(m[3] - m[1]).toFixed(4);
      if (m[1] > 0 && m[3] > 0) out.push(d > 0 ? `<b>Endeks farkı</b><span class="oh-f">${num(m[3], 9)} − ${num(m[1], 9)} = <b>${num(d, 5)} kWh</b></span>${m[4] > 0 && Math.abs(m[4] - d) > 0.0006 ? '<span>Yazdığın sonuç bundan farklı, çıkarma işlemini kontrol et.</span>' : ''}` : '<b>Endeksler hatalı</b><span>Son endeks ilk endeksten büyük olmalı.</span>');
      if (m[2] > 0) out.push(`<b>Işıktan güç</b><span class="oh-f">${num(m[2], 4)} × 60 / ${num(v.k, 5)} = <b>${num((m[2] * 60) / v.k)} kW</b></span>`);
      return out.join('<br>');
    },
    why: 'Isıtıcının gücü şebeke gerilimiyle değişir. Sayacın son hanesi kısa sürede az ilerler, süre uzadıkça sonuç yaklaşır.',
    learn: 'Harcanan enerji <b>güce ve süreye</b> bağlıdır. Gücü iki katı olan alıcı, aynı sürede iki kat enerji harcar.',
    after: 'Isıtıcıyı iki kat süre çalıştırıp yeniden ölç. Harcanan enerji de iki katına çıktı mı?',
  },
};
