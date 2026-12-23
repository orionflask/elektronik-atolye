// 5. öğrenme birimi föyleri (satır yapısı foy.js içinde anlatılıyor)
import { pic, t, line } from './topics-solder.js';
import { ekFig, bagFig, plugFig, soyFig, ciftT } from './topics-tes.js';
import { bell, trafoS, ZIL } from './topics-zil.js';
import { front, face, two, home, ALL } from './topics-priz.js';
import { adi, kom, vav, imp } from './topics-lamba.js';
import { fisFig, siraFig, testFig, fisAdim, jackAdim } from './topics-rj45.js';
import { panoS, prizler, anaS, tabloS, vav2S, komS } from './tesisat.js';

const EDGE = '#59646b', DARK = '#2c3033', HOT = '#d0473a', BR = '#8a5a3a';
const OKAY = 'Öğretmenim kontrol etti', OFF = 'Enerji kapalı';
const HV = ' <b>230 V!</b> Enerjiyi yalnız öğretmenin verir, uçlara dokunma.';
const NET = { range: [207, 253], far: 'Multimetrenin AC gerilimde (V~) olduğunu ve uçların oturduğunu kontrol et.' };
const list = (n, s, how, fig, items) => [n, 'K', 1, s, how, fig, items];
const see = (n, s, how, fig, opts, bad, ok = 1) => [n, 'G', ok, s, how, fig, opts, { bad }];
const SES = ['Ses gelir', 'Ses gelmez'];

/* ---------- Çizimler ---------- */
const tapeFig = () => pic(320, 130, `${line('M-6 65H326', EDGE, 31)}${line('M-6 65H326', BR, 28)}<rect x="86" y="44" width="148" height="42" rx="6" fill="${DARK}"/>${line('M104 85L120 45M128 85L144 45M152 85L168 45M176 85L192 45M200 85L216 45', '#6a7176', 2.5)}${t(160, 116, 'Bant, kablonun yalıtkanına da biner', 'middle', 15)}`, 'İzole bantla sarılmış ek');
// Fiş ile priz arasında multimetre. a, b: prob uçları
const PT = { f1: [47, 62], f2: [73, 62], ft: [60, 36], p1: [247, 62], p2: [273, 62], pt: [260, 36] };
const probe = (a, b, v = '•)))') => () => {
  const p = (k, c, x) => `${line(`M${PT[k][0]} ${PT[k][1]}C${PT[k][0]} 130 ${x} 110 ${x} 138`, c, 4)}<circle cx="${PT[k][0]}" cy="${PT[k][1]}" r="7" fill="${c}" stroke="#fff" stroke-width="2"/>`;
  return pic(320, 206, `${a[0] === 'p' ? '' : `<circle cx="60" cy="62" r="33" fill="#e3e8ea" stroke="${EDGE}" stroke-width="2.500"/><circle cx="47" cy="62" r="6.500" fill="#b9c1c5" stroke="${EDGE}" stroke-width="2"/><circle cx="73" cy="62" r="6.500" fill="#b9c1c5" stroke="${EDGE}" stroke-width="2"/><rect x="55" y="29" width="10" height="12" rx="2" fill="#c98b2e"/><rect x="55" y="83" width="10" height="12" rx="2" fill="#c98b2e"/>${t(60, 14, 'Fiş', 'middle', 15)}`}
    ${face(260, 62)}${t(260, 14, 'Priz', 'middle', 15)}${a[0] === 'p' ? '' : line('M94 62H214', EDGE, 8)}<rect x="122" y="132" width="76" height="66" rx="8" fill="#f2b632" stroke="${DARK}" stroke-width="2.500"/><rect x="132" y="141" width="56" height="28" rx="3" fill="#dfe8d8" stroke="${DARK}" stroke-width="1.500"/>${t(160, 161, v, 'middle', 16)}<circle cx="142" cy="184" r="5" fill="${HOT}"/><circle cx="178" cy="184" r="5" fill="${DARK}"/>${p(a, HOT, 148)}${p(b, DARK, 172)}`, 'Multimetre probları fiş ve priz uçlarında');
};
const lampFig = () => pic(320, 180, `<rect x="106" y="66" width="108" height="104" rx="10" fill="#fff" stroke="${EDGE}" stroke-width="2.500"/><circle cx="160" cy="120" r="38" fill="#e3e8ea" stroke="${EDGE}" stroke-width="2"/><rect x="146" y="76" width="28" height="40" rx="5" fill="${DARK}"/><circle cx="160" cy="44" r="32" fill="#f1f4f5" stroke="${EDGE}" stroke-width="2.500"/>${t(226, 48, 'Fişli duy', 'start', 15)}`, 'Prize takılı fişli duy ve lamba');
const KAPI = { n: 'Kapı otomatiği devresi', g: [{ b: [['B1']], l: [['KO', 'ko']] }] };
const z = (k) => () => bell(k ? ZIL[k] : KAPI, '');
const zilBad = 'Beklenen bu değil. Enerjiyi kes; buton, zil ve trafo çıkışındaki bağlantılara bak.';

const toprakFig = () => pic(320, 206, `<rect x="16" y="46" width="88" height="32" rx="4" fill="#c98b2e" stroke="#7a5216" stroke-width="2"/>${[34, 60, 86].map((x) => `<circle cx="${x}" cy="62" r="8" fill="#d7dcdf" stroke="${EDGE}" stroke-width="2"/>`).join('')}${t(60, 30, 'Toprak barası', 'middle', 15)}${line('M104 62H180Q200 62 200 36H255', '#3f9b4f', 7)}${line('M104 62H180Q200 62 200 36H255', '#f2d13c', 2.5)}${face(260, 62)}${t(260, 14, 'Priz', 'middle', 15)}<rect x="122" y="132" width="76" height="66" rx="8" fill="#f2b632" stroke="${DARK}" stroke-width="2.500"/><rect x="132" y="141" width="56" height="28" rx="3" fill="#dfe8d8" stroke="${DARK}" stroke-width="1.500"/>${t(160, 161, '•)))', 'middle', 16)}<circle cx="142" cy="184" r="5" fill="${HOT}"/><circle cx="178" cy="184" r="5" fill="${DARK}"/>${line('M60 62C60 130 148 110 148 138', HOT, 4)}${line('M260 36C260 130 172 110 172 138', DARK, 4)}<circle cx="60" cy="62" r="7" fill="${HOT}" stroke="#fff" stroke-width="2"/><circle cx="260" cy="36" r="7" fill="${DARK}" stroke="#fff" stroke-width="2"/>`, 'Multimetre toprak barası ile prizin toprak yayı arasında');
// Konulardaki devreler, sonucu gizli ve dokunulmaz
const plain = (s) => s.replace(/<rect data-hit[^>]*>(<\/rect>)?/g, '');
const cir = (f, s) => () => plain(f(s, 1));
const priz4 = (R, F1, F2) => () => plain(two({ R, F1, F2 }, 1));
const ev = (s) => () => plain(home(s, '', 1)).replace('>P2<', '>P3, P4<').replace('>P1<', '>P1, P2<').replace('>L1<', '>L1–L4<').replace('>S1<', '>S1–S4<');
const KAPALI = { e1: 0, R: 0 };
// Lamba linyesi: vaviyenli L1–L2 ve komütatörlü L3–L4
const lamS = () => vav2S() + komS({}, 1).replace(/>10\s?A</, '>e2 10 A<').replace('>L1<', '>L3<').replace('>L2<', '>L4<').replace('>S1<', '>S3<').replace('>S2<', '>S4<');
const WARN = 'Bu uygulamada <b class="in">230 V</b> vardır. Devreyi enerji yokken kur, enerjiyi yalnız öğretmenin verir. Bağlantıyı değiştirmeden önce sigortayı indir.';
const CHK = 'Öğretmenin devreyi kontrol edip enerji versin.';
const YAN = ['Lamba yanar', 'Lamba yanmaz'];
const KISA = 'Faz ile nötr birbirine değiyor: kısa devre. Enerji verme, ekleri tek tek ayırıp yerini bul.';
const kisa = (n, s, fig, x = '') => see(n, s, `Enerji <b>kapalı</b>, lambalar <b>sökülü</b>. ${x || 'Anahtarlar kapalı konumda olsun.'} Sigortanın çıkışı ile nötr arasını süreklilikle ölç.`, fig, SES, KISA, 2);
const lamBad = 'Enerjiyi kes. Önce lambayı, sonra anahtarın ve duyun uçlarını kontrol et.';
const vavBad = 'Enerjiyi kes. Ortak uçları ve iki ara teli kontrol et.';

export const UYG5 = {
  1: {
    title: 'Kablo Soyma ve Ek Yapma', short: 'Düz, çift düz, T ve çift T ek',
    amac: 'Kabloyu soyup dört çeşit ek yapmak, ekleri multimetreyle denemek ve yalıtmak.',
    malzeme: ['NYA kablo 1,5 ya da 2,5 mm²', 'İki damarlı kablo 2 × 1,5 mm²', 'Yan keski', 'Kablo soyucu', 'Pense ve kargaburun', 'İzole bant', 'Multimetre'],
    warn: 'Bu uygulamada <b class="in">enerji yoktur</b>. Keski ve soyucuyu elinden uzağa doğru tut, kesilen uç göze sıçrayabilir.',
    start: 'İşe başla', tab: 'Yap', inputs: [], why: '',
    rows: () => [
      list('Kes ve soy', 'Soyma', 'Kabloyu yarımşar metre iki parça kes. Ek için uçları <b>5 cm</b> kadar soy.', () => soyFig(1).replace('>1 cm<', '>5 cm<'), ['Kablo enerjisiz', 'Uçlar 5 cm kadar açık', 'İletken çizilmedi, çentik yok']),
      list('Düz ek', 'Düz ek', 'Uçları çapraz tut. Her ucu öbür iletkenin üstüne, <b>zıt yönlerde</b> sık sık sar.', () => ekFig('duz'), ['Sarımlar sık, arada boşluk yok', 'Uçtaki fazlalığı kestim', 'Çekince açılmıyor']),
      see('Düz ek: süreklilik', 'Düz: ses', 'Multimetreyi <b>sürekliliğe</b> al. Probları kablonun iki ucuna değdir.', () => ekFig('duz'), SES, 'Ek gevşek ya da iletken kopuk. Eki açıp yeniden sar.'),
      list('Çift düz ek', 'Çift düz', 'İki parça iki damarlı kablonun dış kılıfını 10 cm soy. Birinde <b>kahverengiyi</b>, öbüründe <b>maviyi</b> birkaç santim kısa kes. Böylece ekler yan yana gelmez.', () => ekFig('cift'), ['Bir kabloda kahverengi, öbüründe mavi kısa', 'Aynı renkler birbirine eklendi', 'Ekler yan yana gelmiyor', 'Sarımlar sık']),
      see('Çift düz ek: damarlar arası', 'Damar arası', 'Bir probu kahverengi, öbürünü mavi damara değdir. Kablonun öbür ucu <b>boşta</b> olsun.', () => ekFig('cift'), SES, 'İki damar birbirine değiyor: bu kısa devredir. Ekleri ayır, yeniden yap.', 2),
      list('T ek', 'T ek', 'Ana kablonun ortasından <b>2 cm</b> yalıtkan çıkar, iletkeni kesme. Kol kablosunu dik tut ve sar.', () => ekFig('te'), ['Ana iletken kesilmedi', 'Sarımlar aynı yönde ve sık', 'Uçtaki fazlalığı kestim']),
      see('T ek: süreklilik', 'T: ses', 'Bir probu kolun ucuna, öbürünü ana hattın ucuna değdir.', () => ekFig('te'), SES, 'Kol ana hatta değmiyor. Sarımı sıkılaştır.'),
      list('Çift T ek', 'Çift T', 'Aynı işi <b>iki damarda</b> yap. Ekleri kaydır, birbirine değmesinler.', ciftT, ['Faz faza, nötr nötre bağlı', 'Ekler kaydırıldı', 'Damarlar arasında ses gelmiyor']),
      list('Yalıtım', 'Yalıtım', 'Ekleri öğretmenine göster. Sonra <b>izole bantla</b> sar.', tapeFig, [OKAY, 'Açıkta bakır yok', 'Bant iki yandaki yalıtkana da biniyor']),
    ],
    extra: () => '',
    learn: 'İyi bir ek <b>sıkı ve yalıtılmış</b> olur. Gevşek ek ısınır. İki damar birbirine değerse kısa devre olur.',
    after: 'Aynı eki yaylı klemensle yap. Hangisi daha kısa sürdü?',
  },
  2: {
    title: 'Yüksük, Klemens ve Kablo Pabucu', short: 'Kablo uçlarını hazırlama ve bağlama',
    amac: 'Çok telli kablonun ucuna yüksük ve pabuç takmak, klemense bağlamak.',
    malzeme: ['NYAF kablo 1,5 mm²', 'NYA kablo 1,5 mm²', '4 adet yüksük', '4 adet kablo pabucu', 'Vidalı klemens', 'Ray klemens ve ray', 'Yüksük ve pabuç pensesi', 'Tornavida', 'Multimetre'],
    warn: 'Bu uygulamada <b class="in">enerji yoktur</b>. Klemensi elinde tutarken vidalama, tornavida kayabilir. Masaya koy.',
    start: 'İşe başla', tab: 'Yap', inputs: [], why: '',
    rows: () => [
      list('Yüksük tak', 'Yüksük', 'Çok telli kablonun ucunu yüksüğün boyu kadar soy. Telleri topla, yüksüğü geçir, <b>sık</b>.', () => bagFig('yuksuk'), ['Bütün teller yüksüğün içinde', 'Yüksük kablonun kesitine uygun', 'Pensede uygun yuvayı kullandım']),
      see('Yüksük: çekme denemesi', 'Çekme', 'Kabloyu tut, yüksüğü <b>hafifçe çek</b>.', () => bagFig('yuksuk'), ['Çıkmaz', 'Çıkar'], 'Yüksük büyük ya da az sıkılmış. Ucu kes, yeniden tak.'),
      list('Vidalı klemens', 'Vidalı', 'Vidaları gevşet. İki kabloyu <b>karşılıklı</b> tak, vidaları sık.', () => bagFig('vidali'), ['Vida yalıtkanı değil, metali sıkıyor', 'Dışarıda açık tel yok', 'Çekince çıkmıyor']),
      see('Vidalı klemens: süreklilik', 'Süreklilik', 'Multimetreyi <b>sürekliliğe</b> al. Probları iki kablonun boştaki uçlarına değdir.', () => bagFig('vidali'), SES, 'Vida gevşek ya da yalıtkanın üstüne basıyor.'),
      list('Ray klemens', 'Ray', 'Klemensleri raya oturt. Yüksüklü kabloları <b>sırayla</b> tak, vidaları sık.', () => bagFig('ray'), ['Klemensler raya oturdu', 'Renk sırası iki yanda aynı', 'Çekince çıkmıyor']),
      see('Ray klemens: komşular arası', 'Komşu', 'Probları <b>yan yana iki</b> klemense değdir.', () => bagFig('ray'), SES, 'Komşu klemensler birbirine değiyor. Açıkta kalan teli bul.', 2),
      list('Kablo pabucu', 'Pabuç', 'Ucu soy, pabucu geçir, <b>pensesiyle</b> sık.', () => bagFig('pabuc'), ['Pabuç kablonun kesitine uygun', 'İletken pabucun içinde sonuna kadar', 'Çekince çıkmıyor']),
      see('Kablo pabucu: süreklilik', 'Pabuç: ses', 'Bir probu pabuca, öbürünü kablonun boştaki ucuna değdir.', () => bagFig('pabuc'), SES, 'Pabuç yalıtkanı sıkmış olabilir. Ucu kes, yeniden tak.'),
    ],
    extra: () => '',
    learn: 'Yüksük ince telleri toplar, vida hepsini birden sıkar. Pabuç, kabloyu <b>cıvataya</b> bağlamak içindir. Her kesitin yüksüğü ve pabucu ayrıdır.',
  },
  3: {
    title: 'Uzatma Kablosu Yapma', short: 'Fiş ve priz bağlama, enerji vermeden kontrol',
    amac: 'Topraklı uzatma kablosu yapmak. Önce enerjisiz, sonra enerjili kontrol etmek.',
    malzeme: ['3 × 2,5 mm² TTR kablo', 'Topraklı fiş', 'Topraklı dişi fiş ya da üçlü priz', 'Yüksük ve pensesi', 'Yan keski', 'Kablo soyucu', 'Tornavida', 'Multimetre', 'Fişli duy ve 230 V lamba'],
    warn: 'Son bölümde <b class="in">230 V</b> vardır. Bütün kontroller tamamlanmadan fişi prize takma. Fişi yalnız öğretmeninin yanında tak.',
    start: 'İşe başla', tab: 'Yap',
    inputs: [], why: 'Şebeke gerilimi 207 ile 253 V arasında değişebilir.',
    rows: () => [
      list('Kabloyu hazırla', 'Kablo', 'Dış kılıfı iki uçtan soy. Damarları yaklaşık <b>5 mm</b> aç, yüksük tak.', () => plugFig(1), ['Fiş prizde değil', 'Damarların yalıtkanı kesilmedi', 'Toprak damarı biraz uzun', 'Kapakları kabloya geçirdim']),
      list('Fişi bağla', 'Fiş', 'Sarı-yeşili ortaya, kahverengi ile maviyi <b>iki pime</b> bağla.', () => plugFig(3), ['Sarı-yeşil toprak ucunda', 'Vidalar sıkı', 'Dışarıda açık tel yok']),
      list('Kelepçeyi sık', 'Kelepçe', 'Kelepçe <b>dış kılıfı</b> tutmalı. Sonra kapağı kapat.', () => plugFig(4), ['Kelepçe kılıfı sıkıyor', 'Kabloyu çekince damarlar oynamıyor', 'Kapak vidalandı']),
      list('Prizi bağla', 'Priz', 'Öbür uçta da <b>sarı-yeşili ortadaki uca</b> bağla. Kelepçeyi sık, kapağı kapat.', () => front(), ['Sarı-yeşil toprak ucunda', 'Kahverengi ile mavi yan uçlarda', 'Kelepçe ve kapak vidalandı']),
      see('Pim – pim', 'Pim – pim', 'Fiş <b>prizde değil</b>. Multimetreyi sürekliliğe al. Probları iki pime değdir.', probe('f1', 'f2'), SES, 'Kısa devre var! Fişi prize takma. Kapağı aç, birbirine değen telleri bul.', 2),
      see('Pim – toprak', 'Pim – toprak', 'Bir probu toprak yayına koy. Öbürünü <b>sırayla iki pime</b> değdir.', probe('f1', 'ft'), ['İkisinde de ses gelmez', 'Birinde ses gelir'], 'Toprak bir pime değiyor. Fişi prize takma, bağlantıyı düzelt.'),
      see('Pim – priz deliği', 'Pim – delik', 'Bir probu bir pimde tut. Öbürünü prizin <b>iki deliğine</b> sırayla sok. Sonra <b>öbür pimle</b> yinele.', probe('f1', 'p1'), ['Her pim yalnız bir delikte ses verir', 'Bir pim iki delikte de ses verir', 'Bir pim hiçbir delikte ses vermez'], 'Her pim yalnız bir delikte ses vermeli. İkisinde gelirse kısa devre, hiçbirinde gelmezse kopukluk var.'),
      see('Toprak – toprak', 'Toprak', 'Bir probu fişin, öbürünü prizin <b>toprak yayına</b> değdir.', probe('ft', 'pt'), SES, 'Toprak kopuk. Kablo çalışır ama korumaz. Bağlantıyı düzelt.'),
      list('Enerjiden önce', 'Son kontrol', 'Dört ölçümü de öğretmenine göster.', probe('f1', 'f2'), ['Dört ölçüm de beklenen gibi', 'Kapaklar kapalı', OKAY]),
      ['Faz – nötr', 'V', 230, 'Faz – nötr', `Multimetreyi <b>V~</b> yap. Probları prizin iki deliğine sok.${HV}`, probe('p1', 'p2', 'V~'), '', NET],
      ['Faz – toprak', 'V', 230, 'Faz – toprak', `Bir probu toprak yayında tut, öbürünü iki deliğe sırayla sok. <b>Büyük değeri</b> yaz.${HV}`, probe('p1', 'pt', 'V~'), '', { ...NET, far: 'Toprak bağlı olmayabilir. Fişi çek, toprak damarını kontrol et.' }],
      see('Lambayla deneme', 'Lamba', `Fişli duyu prize tak.${HV}`, lampFig, ['Lamba yanar', 'Lamba yanmaz'], 'Önce lambayı sağlam prizde dene. Sonra fişi çek, bağlantıları kontrol et.'),
    ],
    extra: () => '',
    learn: 'Kısa devre ve kopukluk <b>enerji vermeden</b> bulunur. Toprağı kopuk kablo da lambayı yakar, bu yüzden toprak ayrıca ölçülür.',
    after: 'Üçlü prizde aynı ölçümleri her priz için yinele.',
  },
  4: {
    title: 'Zil ve Kapı Otomatiği', short: 'Dört devreyi kur, butona basıp dene',
    amac: 'Zil trafosuyla üç zil devresi ve bir kapı otomatiği devresi kurmak.',
    malzeme: ['Plançete', 'Zil trafosu 230 V / 12 V', '6 A otomatik sigorta', '2 adet buton', '2 adet zil', 'Kapı otomatiği', 'Trafo girişi için NYA kablo 1,5 mm²', 'Zil teli 0,5 mm²', 'Klemens', 'Yan keski', 'Kablo soyucu', 'Tornavida', 'Multimetre'],
    warn: 'Trafonun girişinde <b class="in">230 V</b> vardır. Girişi öğretmenin bağlar ya da kontrol eder. Devreyi değiştirmeden önce sigortayı indir.',
    start: 'İşe başla', tab: 'Yap',
    inputs: [['E', 'V', 'V', '12', 'Trafonun çıkış gerilimi (etiketten)']], why: 'Yük yokken trafonun çıkışı etiketteki değerden biraz yüksek ölçülür.',
    rows: (v) => [
      list('Elemanları dene', 'Elemanlar', 'Butonu multimetrenin <b>sürekliliğiyle</b> dene. Trafonun giriş ve çıkış uçlarını etiketten bul.', () => trafoS(0), [OFF, 'Butona basınca ses geliyor, bırakınca kesiliyor', 'Trafonun 230 V ve 12 V uçlarını ayırt ettim', OKAY]),
      list('Trafonun girişini bağla', 'Trafo kur', 'Fazı sigortadan geçirip trafonun <b>230 V girişine</b> götür. Nötrü öbür giriş ucuna bağla. Burada <b>NYA kablo</b> kullan, zil teli kullanma.', () => trafoS(0), [OFF, 'Sigorta faz üzerinde', 'Kablolar trafonun 230 V uçlarında', 'Çıkış uçları boşta, birbirine değmiyor', OKAY]),
      ['Trafo çıkışı', 'V', v.E, 'Trafo', `Çıkış uçlarını ölç. Kademe: <b>V~</b>.${HV}`, () => trafoS(1), '', { range: [Math.round(v.E * 0.9), Math.round(v.E * 1.4)], far: 'Kademeyi, trafonun çıkış ucunu ve sigortayı kontrol et.' }],
      list('1 buton, 1 zil', '1B 1Z kur', 'Sigortayı indir. Butonu ve zili <b>seri</b> bağla.', z('bir'), [OFF, 'Bağlantı trafonun 12 V çıkışında', 'Ekler klemensle yapıldı', OKAY]),
      see('1 buton, 1 zil: basılı', 'B1 basılı', 'Enerji verilince <b>B1 butonuna bas</b>, basılı tut.', z('bir'), ['Zil çalar', 'Zil çalmaz'], zilBad),
      see('1 buton, 1 zil: bırakıldı', 'B1 bırakıldı', 'Elini <b>çek</b>.', z('bir'), ['Zil susar', 'Zil çalmaya devam eder'], 'Buton takılı kalmış ya da iki ucu birbirine değiyor.'),
      list('1 buton, 2 zil', '1B 2Z kur', 'Sigortayı indir. İkinci zili birincisine <b>paralel</b> bağla.', z('ikizil'), [OFF, 'Ziller paralel', OKAY]),
      see('1 buton, 2 zil: basılı', 'İki zil', 'Enerji verilince B1 butonuna bas.', z('ikizil'), ['İki zil de çalar', 'Yalnız Z1 çalar', 'Hiçbiri çalmaz'], zilBad),
      list('2 buton, 1 zil', '2B 1Z kur', 'Sigortayı indir. İkinci butonu birincisine <b>paralel</b> bağla, tek zil kalsın.', z('ikibut'), [OFF, 'Butonlar paralel', OKAY]),
      see('2 buton, 1 zil: deneme', 'B1, B2', 'Önce B1 butonuna, sonra B2 butonuna bas.', z('ikibut'), ['İkisi de zili çalar', 'Yalnız B1 çalar', 'İkisine birden basmak gerekir'], 'İkisine birden basmak gerekiyorsa butonlar seri bağlanmış. Paralel yap.'),
      list('Kapı otomatiği', 'Kapı kur', 'Sigortayı indir. Zilin yerine <b>kapı otomatiğini</b> (KO) bağla.', z(), [OFF, 'Kapı otomatiği 12 V’luk', OKAY]),
      see('Kapı otomatiği: deneme', 'Kilit', 'Kurma pimini içeri itip tut. B1 butonuna <b>kısa süre</b> bas. Uzun basma, bobin ısınır.', z(), ['Basınca dil içeri girer', 'Dil basmadan da içeride', 'Vızıldar ama dil girmez', 'Hiç ses yok'], 'Enerjiyi kes. Pimin tam itildiğine bak. Butonu, bağlantıları ve otomatiğin gerilimini kontrol et.'),
    ],
    extra: () => '',
    learn: 'Alıcılar paralel bağlanınca <b>birlikte</b> çalışır. Butonlar paralel bağlanınca <b>herhangi biri</b> devreyi çalıştırır.',
    after: 'Zil ve kapı otomatiğini aynı trafodan, ayrı butonlarla çalıştır.',
  },
  5: {
    title: 'Adi Anahtar ve Komütatör', short: 'Bir lamba, sonra iki lambayı ayrı yakma',
    amac: 'Adi anahtarlı ve komütatörlü lamba devrelerini kurup denemek.',
    malzeme: ['Plançete', 'Adi anahtar', 'Komütatör', '2 adet E27 duy', '2 adet lamba', '2 adet buat', '10 A otomatik sigorta', 'NYA kablo 1,5 mm²', 'Klemens ya da izole bant', 'Multimetre'],
    warn: WARN, start: 'İşe başla', tab: 'Yap', inputs: [], why: '',
    rows: () => [
      list('Elemanları dene', 'Elemanlar', 'Multimetreyi <b>sürekliliğe</b> al. Anahtarı ve sigortayı tek tek dene.', cir(adi, { S1: 0 }), [OFF, 'Anahtar kapalıyken ses geliyor, açıkken gelmiyor', 'Sigorta kaldırılınca ses geliyor']),
      list('Adi anahtarı kur', 'Adi kur', 'Fazı sigortadan <b>anahtara</b>, anahtardan lambaya götür. Nötrü doğrudan lambaya bağla.', cir(adi, { S1: 0 }), [OFF, 'Anahtar fazı kesiyor', 'Dönüş teli duyun ortasındaki uçta', 'Ekler buatta ve yalıtılmış']),
      kisa('Adi: kısa devre', 'Adi: ses', cir(adi, { S1: 1 })),
      see('Adi: S1 kapalı', 'S1 kapalı', `${CHK} S1’i <b>kapat</b>.${HV}`, cir(adi, { S1: 1 }), YAN, lamBad),
      see('Adi: S1 açık', 'S1 açık', 'S1’i <b>aç</b>.', cir(adi, { S1: 0 }), YAN, 'Anahtar devreyi kesmiyor. Enerjiyi kes, anahtarın uçlarına bak.', 2),
      list('Komütatörü kur', 'Komütatör kur', 'Sigortayı indir. Fazı komütatörün <b>ortak ucuna</b> bağla. İki çıkıştan iki lambaya ayrı dönüş teli götür.', cir(kom, { S1: 0, S2: 0 }), [OFF, 'Faz ortak uçta', 'Her lambanın dönüş teli ayrı', 'İki lambanın nötrü ortak']),
      kisa('Komütatör: kısa devre', 'Kom.: ses', cir(kom, { S1: 1, S2: 1 })),
      see('Yalnız S1 kapalı', 'S1', `${CHK} Yalnız <b>S1’i</b> kapat.${HV}`, cir(kom, { S1: 1, S2: 0 }), ['Yalnız L1 yanar', 'Yalnız L2 yanar', 'İkisi de yanar'], 'İkisi de yanıyorsa dönüş telleri birbirine değiyor. Yalnız L2 yanıyorsa çıkışlar yer değiştirmiş.'),
      see('Yalnız S2 kapalı', 'S2', 'S1’i aç, <b>S2’yi</b> kapat.', cir(kom, { S1: 0, S2: 1 }), ['Yalnız L2 yanar', 'Yalnız L1 yanar', 'İkisi de yanar'], 'Komütatörün çıkış uçlarını kontrol et.'),
      see('İkisi de kapalı', 'S1 ve S2', 'İki düğmeyi de <b>kapat</b>.', cir(kom, { S1: 1, S2: 1 }), ['İkisi de yanar', 'Yalnız biri yanar', 'Hiçbiri yanmaz'], lamBad),
    ],
    extra: () => '',
    learn: 'Anahtar <b>fazı</b> keser. Komütatör bir kutudaki iki adi anahtardır: faz ortaktır, her lambanın dönüş teli ayrıdır.',
    after: 'Enerjiyi kes, L1’e paralel bir lamba daha ekle. S1 artık iki lambayı birden yakar.',
  },
  6: {
    title: 'Vaviyen ve İmpuls Röle', short: 'Bir lambayı birden çok yerden yakma',
    amac: 'Bir lambayı önce iki vaviyenle, sonra impuls röle ve butonlarla yakmak.',
    malzeme: ['Plançete', '2 adet vaviyen anahtar', 'İmpuls röle (230 V bobinli)', '2 adet 230 V buton', 'E27 duy ve lamba', '2 adet buat', '10 A otomatik sigorta', 'NYA kablo 1,5 mm²', 'Klemens ya da izole bant', 'Multimetre'],
    warn: WARN, start: 'İşe başla', tab: 'Yap', inputs: [], why: '',
    rows: () => [
      list('Ortak ucu bul', 'Ortak uç', 'Vaviyenin üç ucu vardır. Multimetreyi <b>sürekliliğe</b> al, anahtarın iki konumunda da dene.', cir(vav, { S1: 0, S2: 1 }), [OFF, 'Her konumda bir öbür uçla ses veren ucu buldum', 'Bu ucu “ortak” diye işaretledim']),
      list('Vaviyeni kur', 'Vaviyen kur', 'Fazı S1’in <b>ortak ucuna</b> bağla. İki ara teli iki anahtar arasına çek. S2’nin ortak ucundan lambaya git.', cir(vav, { S1: 0, S2: 1 }), [OFF, 'Faz S1’in ortak ucunda', 'Lamba S2’nin ortak ucunda', 'Nötr doğrudan lambada', 'Ekler yalıtılmış']),
      kisa('Vaviyen: kısa devre', 'Vav.: ses', cir(vav, { S1: 0, S2: 1 }), 'Ölçümü S1’in iki konumunda da yap.'),
      see('S1’e basıldı', 'S1', `${CHK} Lambaya bak, sonra <b>S1’e</b> bas. Ne oldu?${HV}`, cir(vav, { S1: 0, S2: 1 }), ['Lambanın durumu değişti', 'Değişmedi'], vavBad),
      see('S2’ye basıldı', 'S2', 'Şimdi <b>S2’ye</b> bas. Ne oldu?', cir(vav, { S1: 1, S2: 1 }), ['Lambanın durumu yine değişti', 'Değişmedi'], vavBad),
      see('Her konumda', 'Dört konum', 'S1 ve S2’yi <b>sırayla</b> birkaç kez değiştir.', cir(vav, { S1: 1, S2: 0 }), ['Her basışta değişiyor', 'Bazen değişmiyor'], 'Bazen değişmiyorsa ara tellerden biri kopuk ya da ortak uç yanlış. Enerjiyi kes, kontrol et.'),
      list('İmpuls röleyi kur', 'Röle kur', 'Sigortayı indir. Butonları <b>paralel</b> bağla, bobine götür. Lambayı rölenin kontağından besle.', cir(imp, { on: 0, p: '' }), [OFF, 'Bobin ve kontak uçlarını rölenin şemasından buldum', 'Bobinin gerilimi 230 V', 'Butonlar birbirine paralel']),
      kisa('Röle: kısa devre', 'Röle: ses', cir(imp, { on: 0, p: '' }), 'Ölçerken bir butona bas; bobinin direnci yüksektir.'),
      see('B1’e basıldı', 'B1', `${CHK} Lamba sönükken B1’e <b>kısa</b> bas, bırak.${HV}`, cir(imp, { on: 0, p: '' }), ['Yanar, bırakınca da yanık kalır', 'Yalnız basılıyken yanar', 'Yanmaz'], 'Yalnız basılıyken yanıyorsa lamba butona bağlanmış. Yanmıyorsa bobin ve kontak uçlarına bak.'),
      see('B2’ye basıldı', 'B2', 'Lamba yanarken <b>B2’ye</b> kısa bas.', cir(imp, { on: 1, p: '' }), ['Lamba söner', 'Yanmaya devam eder'], 'B2 çalışmıyor. B2’nin B1’e paralel bağlandığına bak.'),
    ],
    extra: () => '',
    learn: 'Vaviyenle <b>iki yerden</b> kumanda edilir. Yer sayısı artınca impuls röle kullanılır, çünkü yalnız paralel bir buton eklemek yeter.',
    after: 'Enerjiyi kes, üçüncü bir butonu paralel ekle ve dene.',
  },
  7: {
    title: 'İki Linyeli Priz Tesisatı', short: 'Röle, iki sigorta, dört priz',
    amac: 'Kaçak akım röleli, iki linyeli priz tesisatı kurmak ve ölçerek kontrol etmek.',
    malzeme: ['Plançete', '30 mA kaçak akım rölesi', '2 adet B16 sigorta', 'Topraklı prizler (tekli, ikili, etanj)', '2 adet buat', 'NYA kablo 2,5 mm²', 'Klemens', 'Multimetre', 'Fişli duy ve 230 V lamba'],
    warn: WARN, start: 'İşe başla', tab: 'Yap', inputs: [], why: 'Şebeke gerilimi 207 ile 253 V arasında değişebilir.',
    rows: () => [
      list('Röleyi ve sigortaları bağla', 'Pano', 'Önce röleyi, arkasına <b>F1 ile F2’yi</b> bağla. Faz ve nötr, ikisi de röleden geçer. Şemada <b>R faz, Mp nötr, PE topraktır</b>.', panoS, [OFF, 'Faz ve nötr röleden geçiyor', 'Toprak röleye girmiyor', 'Sigortalar faza bağlı']),
      list('Birinci linye', 'F1 linyesi', 'F1’den P1 ve P2’ye <b>üç tel</b> çek. Prizleri paralel bağla. Büyük daire buatı, nokta eki gösterir.', () => prizler('P1', 'P2', 'F1 16 A'), ['Kablo 2,5 mm²', 'Sarı-yeşil ortadaki uçta', 'Vidalar sıkı, açık tel yok']),
      list('İkinci linye', 'F2 linyesi', 'Aynısını F2’den P3 ve P4’e yap. İki linyenin nötrü de <b>röleden sonra</b> alınır.', () => prizler('P3', 'P4', 'F2 16 A'), ['Kablo 2,5 mm²', 'Sarı-yeşil ortadaki uçta', 'Nötr röleden sonra alındı']),
      see('Faz – nötr: kısa devre', 'Faz – nötr: ses', 'Enerji <b>kapalı</b>, prizler boş. Sürekliliği her prizin iki deliği arasında ölç.', probe('p1', 'p2'), SES, KISA, 2),
      see('Delik – toprak', 'Delik – toprak', 'Toprak yayı ile iki deliği <b>sırayla</b> ölç.', probe('p1', 'pt'), ['İkisinde de ses gelmez', 'Birinde ses gelir'], 'Toprak, faza ya da nötre değiyor. Enerji verme, düzelt.'),
      see('Toprak hattı', 'Toprak hattı', 'Bir probu panonun toprak ucuna, öbürünü <b>her prizin</b> toprak yayına değdir.', toprakFig, ['Her prizde ses gelir', 'Bazılarında gelmez'], 'Ses gelmeyen prizin toprak ucu bağlı değil.'),
      list('Enerjiden önce', 'Son kontrol', 'Üç ölçümü öğretmenine göster.', priz4(0, 0, 0), ['Ölçümler beklenen gibi', 'Priz kapakları takılı', OKAY]),
      see('T düğmesi', 'T düğmesi', `Enerji verilince rölenin <b>T düğmesine</b> bas.${HV}`, priz4(1, 1, 1), ['Röle atar', 'Röle atmaz'], 'Röle bozuk ya da ters bağlı. Enerjiyi kestir, kullanma.'),
      ['Faz – nötr gerilimi', 'V', 230, 'Faz – nötr', `Röleyi kaldır. Multimetreyi <b>V~</b> yap, prizin iki deliğini ölç.${HV}`, probe('p1', 'p2', 'V~'), '', NET],
      ['Faz – toprak gerilimi', 'V', 230, 'Faz – toprak', `Bir probu toprak yayında tut, iki deliği sırayla ölç. <b>Büyük değeri</b> yaz.${HV}`, probe('p1', 'pt', 'V~'), '', { ...NET, far: 'Toprak bağlı olmayabilir. Enerjiyi kestir, toprak hattına bak.' }],
      see('F1 indirildi', 'F1 inik', 'Yalnız <b>F1’i indir</b>. Fişli duyu dört prizde sırayla dene.', priz4(1, 0, 1), ['P3 ve P4’te yanar', 'P1 ve P2’de yanar', 'Hepsinde yanar', 'Hiçbirinde yanmaz'], 'Linyeler karışmış. Hangi prizin hangi sigortaya bağlı olduğunu bul.'),
    ],
    extra: () => '',
    learn: 'Sigorta <b>yalnız kendi linyesini</b>, röle bütün prizleri keser. Toprak, lambanın yanmasına karışmaz; bu yüzden ölçülmeden bilinmez.',
    after: 'USB priziniz varsa P1’in yerine tak ve bir telefonla dene.',
  },
  8: {
    title: 'Sayaçlı Aydınlatma ve Priz Tesisatı', short: 'Bir evin tesisatını baştan sona kurma',
    amac: 'Sigorta, röle, sayaç ve dağıtım tablosuyla lamba ve priz linyelerini beslemek.',
    malzeme: ['Plançete', '1 fazlı elektrik sayacı', '25 A ana sigorta', '30 mA kaçak akım rölesi', '10 A ve 2 adet 16 A sigorta', '2 vaviyen, 1 komütatör', '4 duy ve lamba', '4 topraklı priz', '7 buat', 'NYA kablo 1,5 ve 2,5 mm²', 'Klemens', 'Multimetre', 'Fişli duy ve 230 V lamba'],
    warn: WARN, start: 'İşe başla', tab: 'Yap', inputs: [], why: '',
    rows: () => [
      list('Ana hat', 'Ana hat', 'Sırayla bağla: <b>e1, röle, sayaç</b>. Sayacın uçlarını kapağındaki şemadan bul. Şemada <b>R faz, Mp nötr, PE topraktır</b>.', anaS, [OFF, 'Sayacın giriş ve çıkış uçları doğru', 'Faz ve nötr röleden geçiyor', 'Toprak röleye girmiyor']),
      list('Dağıtım tablosu', 'Tablo', 'Sayacın çıkışını tabloya götür. Fazı <b>e2, e3, e4</b> sigortalarına böl. Nötrü ve toprağı kendi barasına bağla.', tabloS, ['e2 10 A, e3 ve e4 16 A', 'Nötr ve toprak kendi barasında', 'Sigortaların hepsi inik']),
      list('Lamba linyesi', 'Lambalar', 'e2’den iki devre besle. Üstteki şemada L1 ve L2 <b>vaviyenle</b>, alttakinde L3 ve L4 <b>komütatörle</b> yanar.', lamS, ['Linye 2,5 mm², sortiler 1,5 mm²', 'Anahtarlar fazı kesiyor', 'Ekler buatta ve yalıtılmış']),
      list('Priz linyeleri', 'Prizler', 'e3’ten P1 ve P2’ye <b>üç tel</b> çek. Aynısını e4’ten P3 ve P4’e yap.', () => prizler('P1', 'P2', 'e3 16 A'), ['Kablo 2,5 mm²', 'Sarı-yeşil ortadaki uçta', 'Vidalar sıkı, açık tel yok']),
      see('Tablo: kısa devre', 'Tablo: ses', 'Enerji kapalı, <b>lambalar sökülü, prizler boş</b>. e2, e3 ve e4’ün çıkışı ile nötr barası arasını ölç. Bunu yaparken anahtarlara da bas.', ev(KAPALI), ['Hiçbirinde ses gelmez', 'Birinde ses gelir'], KISA),
      see('Toprak hattı', 'Toprak hattı', 'Toprak barası ile <b>her prizin</b> toprak yayı arasını ölç.', toprakFig, ['Her prizde ses gelir', 'Bazılarında gelmez'], 'Ses gelmeyen prizin toprak ucu bağlı değil.'),
      list('Enerjiden önce', 'Son kontrol', 'Devreyi öğretmenine göster. Lambaları tak.', ev(KAPALI), ['Ölçümler beklenen gibi', 'Kapaklar takılı, açık uç yok', OKAY]),
      see('T düğmesi', 'T düğmesi', `Enerji verilince rölenin <b>T düğmesine</b> bas.${HV}`, ev(ALL), ['Röle atar', 'Röle atmaz'], 'Röle bozuk ya da ters bağlı. Enerjiyi kestir, kullanma.'),
      see('Sayaç', 'Sayaç', 'Röleyi ve sigortaları kaldır. Lambaları yak, bir prize de yük tak. Sayacın <b>ışığına</b> bir süre bak.', ev(ALL), ['Yanıp söner', 'Hiç yanıp sönmez'], 'Yük küçükse ışık çok seyrek yanar, bekle. Yine yanmıyorsa sayacın giriş ve çıkışına bak.'),
      see('e2 indirildi', 'e2 inik', 'Yalnız <b>e2’yi indir</b>. Ne çalışır?', ev({ ...ALL, e2: 0 }), ['Yalnız prizler', 'Yalnız lambalar', 'Hiçbiri'], 'Linyeler karışmış. Sigortaların çıkışlarını izle.'),
      see('e1 indirildi', 'e1 inik', 'e2’yi kaldır, <b>e1’i indir</b>. Ne çalışır?', ev({ ...ALL, e1: 0 }), ['Hiçbiri', 'Yalnız prizler', 'Yalnız lambalar'], 'Çalışan hat ana sigortanın önünden alınmış. Çok tehlikeli, enerjiyi kestir.'),
    ],
    extra: () => '',
    learn: 'Enerji sırayla geçer. Baştaki sigorta inince <b>arkasındaki her yer</b> kesilir. Tablodaki sigorta inince yalnız kendi hattı kesilir.',
    after: 'P1’e gücünü bildiğin bir alet tak. Sayacın ışığı bir dakikada kaç kez yanıyor, say.',
  },
  9: {
    title: 'Ağ Kablosu Yapma ve Test Etme', short: 'RJ45 fiş ve jack bağlama',
    amac: 'Ağ kablosunun bir ucuna RJ45 fiş, öbür ucuna jack bağlamak ve sekiz teli denemek.',
    malzeme: ['1 m UTP kablo (CAT5e ya da CAT6)', '2 adet RJ45 fiş (biri yedek)', 'RJ45 jack ve kasası', 'Hazır bir ağ kablosu', 'Kablo soyucu', 'Yan keski', 'RJ45 pensesi', 'Çakma aleti', 'Kablo test cihazı', 'Multimetre'],
    warn: 'Bu uygulamada <b class="in">enerji yoktur</b>. Kabloyu bitirip denemeden modeme ya da bilgisayara takma. Çakma aletinin ucu keskindir, jackı elinde değil masada tut.',
    start: 'İşe başla', tab: 'Yap', inputs: [], why: '',
    rows: () => [
      list('Kabloyu soy', 'Soyma', 'Kablonun bir ucundan <b>3 cm</b> kılıf soy. Çiftlerin bükümünü aç, telleri düzelt.', () => fisAdim(0), ['Kablo hiçbir yere takılı değil', 'Damarlar çizilmedi', 'Sekiz tel de düz']),
      list('Fiş: telleri sırala', 'Sıra', 'Telleri <b>T568B</b> sırasına diz. Ucunu, kılıftan 1,3 cm kalacak şekilde düz kes.', () => siraFig('B'), ['1 turuncu-beyaz, 8 kahverengi', '4 mavi, 5 mavi-beyaz, 6 yeşil', 'Uçlar aynı hizada, soyulmadı']),
      list('Fiş: tak ve sık', 'Fiş', 'Altın uçlar sana dönükken telleri <b>sonuna kadar</b> it. Sırayı bir daha oku, sonra penseyle sık.', () => fisAdim(4), ['Sekiz telin ucu fişin önünden görünüyor', 'Kılıf fişin içinde', 'Çekince çıkmıyor']),
      list('Jack: telleri yerleştir', 'Jack', 'Öbür ucu da 3 cm soy. Telleri jackın etiketindeki <b>B sırasına</b> göre yuvalara koy.', () => jackAdim(2), ['Etiketin B satırına baktım', 'Büküm yuvaya kadar duruyor', 'Her tel kendi renginde']),
      list('Jack: bastır', 'Bastırma', 'Çakma aletiyle her teli bastır. Kesen ağız <b>dışa</b> baksın.', () => jackAdim(3), ['Sekiz tel de yuvanın dibinde', 'Fazla uçlar kesildi', 'Kapak takıldı', OKAY]),
      see('Test cihazı', 'Test', 'Fişi cihazın bir parçasına tak. Jackı hazır ağ kablosuyla öbür parçaya bağla. Işıklar nasıl yanıyor?', () => testFig(), ['1’den 8’e aynı sırayla', 'Bir numara yanmıyor', 'Sıra karışık'], 'Bir numara yanmıyorsa o tel iyi bastırılmamıştır. Sıra karışıksa bir uçta iki tel yer değiştirmiştir. Hatalı ucu yeniden yap.'),
      see('Aynı numaralar', 'Süreklilik', 'Multimetreyi <b>sürekliliğe</b> al. Bir probu fişin 1. ucuna, öbürünü jackta aynı renkteki yuvanın metaline değdir. Sekiz teli de dene.', () => testFig(), ['Sekizinde de ses gelir', 'Bazılarında gelmez'], 'Ses gelmeyen tel kopuk ya da iyi bastırılmamış.'),
      see('Komşu uçlar', 'Komşu uç', 'Şimdi fişin <b>yan yana iki ucunu</b> ölç: 1 – 2, 2 – 3 … 7 – 8. Kablonun jack ucu boşta olsun.', () => fisFig('B'), ['Hiçbirinde ses gelmez', 'Birinde ses gelir'], 'İki tel birbirine değiyor. Fişi kes, yenisini tak.'),
      see('Ağda dene', 'Ağ', 'Öğretmenin izin verince kabloyu modem ile bilgisayar arasında kullan. Bilgisayarın <b>bağlantı ışığına</b> bak.', () => jackAdim(4), ['Işık yanar', 'Işık yanmaz'], 'Önce aynı yeri hazır kabloyla dene. O çalışıyorsa sorun senin kablondadır, testi yeniden yap.'),
    ],
    extra: () => '',
    learn: 'İki ucun <b>aynı sırada</b> olması gerekir. Tellerin ucu soyulmaz; fişte bıçaklar, jackta yuvalar yalıtkanı deler.',
    after: 'Öbür fişle, iki ucu da fiş olan bir düz kablo yap.',
  },
};
