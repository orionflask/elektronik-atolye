// 4. öğrenme birimi föyleri (satır yapısı foy.js içinde anlatılıyor). Yapılacak: 3 akım, 4 frekans, 5 güç ve cosφ, 6 sayaç
import { netFig } from './topics-devre.js';
import { vPlace } from './topics-vam.js';
import { acSrc } from './topics-guc.js';

// Lambalar sönük çizilir, sonucu öğrenci gözler
const net = (k, on) => () => netFig(k, { on }).replace(/<circle[^>]*fill="#ffc928"[^>]*>(<\/circle>)?/g, '').replace(/ stroke="#3a2c00"/g, '');
const A = ['S1'], B = ['S1', 'S2'], C = ['S1', 'S2', 'S3'];
const BAD = 'Beklenen bu değil. Bağlantıyı, anahtarları ve lambaları kontrol et.';
const see = (n, s, how, fig, opts, ok = 1) => [n, 'G', ok, s, how, fig, opts, { bad: BAD }];
const HV = ' <b>230 V!</b> Enerjiyi yalnız öğretmenin verir, uçlara dokunma.';
const vf = (p, on, ac) => () => vPlace(p, on, 12, 0, ac ? acSrc('') : undefined);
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
      ['Paralel devre', 'K', 1, 'Paralel kur', 'Enerjiyi kes. Her lambayı <b>kendi anahtarıyla</b> ayrı kola bağla.', net('par', []), ['Enerji kapalı', 'S1 ana yolda', 'S2 ile L1 bir kolda', 'S3 ile L2 öbür kolda']],
      see('Paralel: S1 ve S2 kapalı', 'S1, S2', 'S1 ile S2’yi kapat, S3 <b>açık</b> kalsın.', net('par', B), ['Yalnız L1 yanar', 'Yalnız L2 yanar', 'İkisi de yanar']),
      see('Paralel: hepsi kapalı', 'Parlaklık', 'Üç anahtarı da kapat. Lambalar seri devreye göre nasıl?', net('par', C), ['Daha parlak', 'Aynı', 'Daha sönük']),
      ['Karışık devre', 'K', 1, 'Karışık kur', 'Enerjiyi kes. L1’i ana yola, L2 ile L3’ü <b>paralel</b> kollara bağla.', net('kar', []), ['Enerji kapalı', 'S1 ve L1 ana yolda', 'L2 ve L3 ayrı kollarda']],
      see('Karışık: S3 açık', 'S3 açık', 'S1 ile S2’yi kapat, S3 <b>açık</b> kalsın.', net('kar', B), ['L1 ve L2 yanar', 'Yalnız L2 yanar', 'Hepsi yanar']),
      see('Karışık: S1 açık', 'S1 açık', 'S2 ile S3’ü kapat, S1’i <b>aç</b>.', net('kar', ['S2', 'S3']), ['Hiçbiri yanmaz', 'L2 ve L3 yanar', 'Yalnız L1 yanar']),
    ],
    extra: () => '',
    learn: 'Seri devrede tek yol vardır, yol kopunca hepsi söner. Paralel devrede her kol ayrı çalışır. Ana yoldaki anahtar <b>bütün devreyi</b> açar, kapatır.',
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
  },
};
