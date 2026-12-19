// 5. öğrenme birimi föyleri (satır yapısı foy.js içinde anlatılıyor)
import { pic, t, line } from './topics-solder.js';
import { ekFig, bagFig, plugFig, soyFig, ciftT } from './topics-tes.js';
import { bell, ZIL } from './topics-zil.js';
import { front, face } from './topics-priz.js';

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
const KAPI = { n: 'Kapı otomatiği devresi', g: [{ b: [['B1', 190]], l: [['KO', 'ko', 190]] }] };
const z = (k) => () => bell(k ? ZIL[k] : KAPI, '');
const zilBad = 'Beklenen bu değil. Enerjiyi kes; buton, zil ve trafo çıkışındaki bağlantılara bak.';

export const UYG5 = {
  1: {
    title: 'Kablo Soyma ve Ek Yapma', short: 'Düz ek, çift düz ek ve T ek',
    amac: 'Kabloyu soyup üç çeşit ek yapmak, ekleri multimetreyle denemek ve yalıtmak.',
    malzeme: ['NYA kablo 1,5 ya da 2,5 mm²', 'İki damarlı kablo 2 × 1,5 mm²', 'Yan keski', 'Kablo soyucu', 'Pense ve kargaburun', 'İzole bant', 'Multimetre'],
    warn: 'Bu uygulamada <b class="in">enerji yoktur</b>. Keski ve soyucuyu elinden uzağa doğru tut, kesilen uç göze sıçrayabilir.',
    start: 'İşe başla', tab: 'Yap', inputs: [], why: '',
    rows: () => [
      list('Kes ve soy', 'Soyma', 'Kabloyu yarımşar metre iki parça kes. Ek için uçları <b>5 cm</b> kadar soy.', () => soyFig(1).replace('>1 cm<', '>5 cm<'), ['Kablo enerjisiz', 'Uçlar 5 cm kadar açık', 'İletken çizilmedi, çentik yok']),
      list('Düz ek', 'Düz ek', 'Uçları çapraz tut. Her ucu öbür iletkenin üstüne, <b>zıt yönlerde</b> sık sık sar.', () => ekFig('duz'), ['Sarımlar sık, arada boşluk yok', 'Uçtaki fazlalığı kestim', 'Çekince açılmıyor']),
      see('Düz ek: süreklilik', 'Düz: ses', 'Multimetreyi <b>sürekliliğe</b> al. Probları kablonun iki ucuna değdir.', () => ekFig('duz'), SES, 'Ek gevşek ya da iletken kopuk. Eki açıp yeniden sar.'),
      list('Çift düz ek', 'Çift düz', 'İki damarlı kablonun dış kılıfını 10 cm soy. Damarların birini <b>2 cm uzun</b> bırak.', () => ekFig('cift'), ['Aynı renkler birbirine eklendi', 'Ekler yan yana gelmiyor', 'Sarımlar sık']),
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
    malzeme: ['3 × 2,5 mm² TTR kablo', 'Topraklı fiş', 'Topraklı dişi fiş ya da üçlü priz', 'Yüksük ve pensesi', 'Yan keski', 'Tornavida', 'Multimetre', 'Fişli duy ve 230 V lamba'],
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
      see('Pim – priz deliği', 'Pim – delik', 'Bir probu bir pimde tut. Öbürünü prizin <b>iki deliğine</b> sırayla sok.', probe('f1', 'p1'), ['Yalnız birinde ses gelir', 'İkisinde de ses gelir', 'Hiçbirinde ses gelmez'], 'Yalnız birinde gelmeli. İkisinde gelirse kısa devre, hiçbirinde gelmezse kopukluk var.'),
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
    malzeme: ['Plançete', 'Zil trafosu 230 V / 12 V', '6 A otomatik sigorta', '2 adet buton', '2 adet zil', 'Kapı otomatiği', 'Zil teli 0,5 mm²', 'Klemens', 'Multimetre'],
    warn: 'Trafonun girişinde <b class="in">230 V</b> vardır. Girişi öğretmenin bağlar ya da kontrol eder. Devreyi değiştirmeden önce sigortayı indir.',
    start: 'İşe başla', tab: 'Yap',
    inputs: [['E', 'V', 'V', '12', 'Trafonun çıkış gerilimi (etiketten)']], why: 'Yük yokken trafonun çıkışı etiketteki değerden biraz yüksek ölçülür.',
    rows: (v) => [
      list('Elemanları dene', 'Elemanlar', 'Butonu multimetrenin <b>sürekliliğiyle</b> dene. Trafonun giriş ve çıkış uçlarını etiketten bul.', z('bir'), [OFF, 'Butona basınca ses geliyor, bırakınca kesiliyor', 'Trafonun 230 V ve 12 V uçlarını ayırt ettim', OKAY]),
      ['Trafo çıkışı', 'V', v.E, 'Trafo', `Çıkış uçlarını ölç. Kademe: <b>V~</b>.${HV}`, z('bir'), '', { range: [Math.round(v.E * 0.9), Math.round(v.E * 1.4)], far: 'Kademeyi, trafonun çıkış ucunu ve sigortayı kontrol et.' }],
      list('1 buton, 1 zil', '1B 1Z kur', 'Sigortayı indir. Butonu ve zili <b>seri</b> bağla.', z('bir'), [OFF, 'Bağlantı trafonun 12 V çıkışında', 'Ekler klemensle yapıldı', OKAY]),
      see('1 buton, 1 zil: basılı', 'B1 basılı', 'Enerji verilince B1’e <b>basılı tut</b>.', z('bir'), ['Zil çalar', 'Zil çalmaz'], zilBad),
      see('1 buton, 1 zil: bırakıldı', 'B1 bırakıldı', 'Elini <b>çek</b>.', z('bir'), ['Zil susar', 'Zil çalmaya devam eder'], 'Buton takılı kalmış ya da iki ucu birbirine değiyor.'),
      list('1 buton, 2 zil', '1B 2Z kur', 'Sigortayı indir. İkinci zili birincisine <b>paralel</b> bağla.', z('ikizil'), [OFF, 'Ziller paralel', OKAY]),
      see('1 buton, 2 zil: basılı', 'İki zil', 'Enerji verilince B1’e bas.', z('ikizil'), ['İki zil de çalar', 'Yalnız Z1 çalar', 'Hiçbiri çalmaz'], zilBad),
      list('2 buton, 1 zil', '2B 1Z kur', 'Sigortayı indir. İkinci butonu birincisine <b>paralel</b> bağla, tek zil kalsın.', z('ikibut'), [OFF, 'Butonlar paralel', OKAY]),
      see('2 buton, 1 zil: deneme', 'B1, B2', 'Önce B1’e, sonra B2’ye bas.', z('ikibut'), ['İkisi de zili çalar', 'Yalnız B1 çalar', 'İkisine birden basmak gerekir'], 'İkisine birden basmak gerekiyorsa butonlar seri bağlanmış. Paralel yap.'),
      list('Kapı otomatiği', 'Kapı kur', 'Sigortayı indir. Zilin yerine <b>kapı otomatiğini</b> bağla.', z(), [OFF, 'Kapı otomatiği 12 V’luk', OKAY]),
      see('Kapı otomatiği: deneme', 'Kilit', 'B1’e <b>kısa süre</b> bas, sonra bırak. Uzun basma, bobin ısınır.', z(), ['Basınca çeker, bırakınca bırakır', 'Hep çekili kalır', 'Hiç çekmez'], 'Enerjiyi kes. Butonu, bağlantıları ve otomatiğin gerilimini kontrol et.'),
    ],
    extra: () => '',
    learn: 'Alıcılar paralel bağlanınca <b>birlikte</b> çalışır. Butonlar paralel bağlanınca <b>herhangi biri</b> devreyi çalıştırır.',
    after: 'Zil ve kapı otomatiğini aynı trafodan, ayrı butonlarla çalıştır.',
  },
};
