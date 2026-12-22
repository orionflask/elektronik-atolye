// 11. sınıf 1. öğrenme birimi föyleri: lojik kapılar (satır yapısı foy.js içinde anlatılıyor)
import { list, see } from './foy11.js';
import { pic, line, INK } from './topics-solder.js';
import { tw } from './topics-sim.js';
import { KP, IC, chipFig, govde, ucu } from './topics-lojik.js';
import { foyTahta } from './topics-lojikbb.js';

const BL = '#1f62a8', RED = '#c0392b', OR = '#e07b1f', YL = '#ffc928', GR = '#1c8a4c';
const w = (d, on) => line(d, on ? OR : INK, 3);
const res = (x, y, dik) => (dik ? `<rect x="${x - 9}" y="${y}" width="18" height="32" rx="3" fill="#fff" stroke="${INK}" stroke-width="2.5"/>` : `<rect x="${x}" y="${y - 9}" width="34" height="18" rx="3" fill="#fff" stroke="${INK}" stroke-width="2.5"/>`);
const dot = (x, y) => `<circle cx="${x}" cy="${y}" r="4" fill="${INK}"/>`;
// Şema: anahtar(lar), giriş LED'leri, kapı, direnç, çıkış LED'i. v: girişler (yoksa anahtar ortada), o.up: pull-up, o.bir: girişler birleşik
export const devFig = (no, v = [], o = {}) => {
  const [k, G] = IC[no], K = KP[k], [gi, c] = G[0], [a, b] = v, tek = K.bir || o.bir, ya = tek ? (o.up ? 86 : 48) : 40, yb = 172, y = tek ? ya : 106, xo = 162 + ucu(k), H = tek ? ya + 104 : 276;
  const led = (x, cy, on, ad, sag) => `${on ? `<circle cx="${x}" cy="${cy + 9}" r="19" fill="${YL}" opacity=".45"/>` : ''}<path d="M${x - 12} ${cy}H${x + 12}L${x} ${cy + 20}Z" fill="${on ? YL : '#fff'}" stroke="${INK}" stroke-width="2.5"/>${line(`M${x - 12} ${cy + 20}H${x + 12}`, INK, 3)}${ad ? tw(x + sag, cy - 4, ad, 16, BL) : ''}`;
  const gnd = (x, cy) => line(`M${x - 14} ${cy}H${x + 14}M${x - 9} ${cy + 6}H${x + 9}M${x - 4} ${cy + 12}H${x + 4}`, INK, 3);
  const spdt = (cy, ad, d) => { const h = d === undefined ? cy : d ? cy - 16 : cy + 16; return `${w(`M104 ${cy}V${cy + 14}M104 ${cy + 44}V${cy + 52}M104 ${cy + 72}V${cy + 82}`, d)}${dot(104, cy)}<rect x="95" y="${cy + 14}" width="18" height="30" rx="3" fill="#fff" stroke="${INK}" stroke-width="2.5"/>${tw(90, cy + 40, '330 Ω', 13, INK, 'end')}${led(104, cy + 52, d)}${gnd(104, cy + 82)}${tw(38, cy - 11, '+5 V', 14, RED, 'end')}${tw(38, cy + 22, 'GND', 14, INK, 'end')}${w(`M42 ${cy - 16}H52M42 ${cy + 16}H52`)}${dot(52, cy - 16)}${dot(52, cy + 16)}${line(`M86 ${cy}L${d === undefined ? 58 : 53} ${h}`, d ? OR : INK, 4)}${dot(86, cy)}${tw(86, cy - 12, ad, 17, BL)}`; };
  const giris = tek ? (o.bir ? `${w(`M86 ${y}H132M132 ${y - 12}V${y + 12}M132 ${y - 12}H164M132 ${y + 12}H164`, a)}${dot(132, y)}${tw(148, y - 18, gi[0], 13, GR)}${tw(148, y + 28, gi[1], 13, GR)}` : `${w(`M86 ${y}H162`, a)}${tw(146, y - 8, gi[0], 13, GR)}`) : `${w(`M86 ${ya}H128V${y - 11}H164`, a)}${w(`M86 ${yb}H128V${y + 11}H164`, b)}${tw(139, y - 17, gi[0], 13, GR)}${tw(139, y + 27, gi[1], 13, GR)}`;
  return pic(320, H, `${giris}${spdt(ya, 'A', a)}${tek ? '' : spdt(yb, 'B', b)}${w(`M${xo} ${y}H234M268 ${y}H291V${y + 18}M291 ${y + 38}V${y + 62}`)}${gnd(291, y + 62)}${res(234, y)}${tw(251, y + 27, '330 Ω', 13, INK)}${o.up ? `${w(`M222 ${y}V68M222 36V28`)}${dot(222, y)}${res(222, 36, 1)}${tw(222, 20, '+5 V', 14, RED)}${tw(236, 57, '330 Ω', 13, INK, 'start')}` : ''}${led(291, y + 18, 0, 'Y', 17)}<g transform="translate(162 ${y})">${govde(k)}</g>${tw(o.up ? xo + 6 : xo + 5, y - 7, c, 13, GR, 'start')}`, `${no} deney şeması${a === undefined ? '' : `, A ${a}${b === undefined ? '' : `, B ${b}`}`}`);
};
const BES = { 14: ['+5 V', RED], 7: ['GND', INK] };
const OK2 = 'Öğretmenim kontrol etti';
const WARN = 'Devreyi <b class="in">enerji yokken</b> kur. Kaynağı önce <b class="in">5 V’a</b> ayarla, sonra bağla. 14 ve 7 numaralı bacakları karıştırma, entegre bozulur.';
const YER = ['GND', '+5 V'];
const LED = ['LED yanar', 'LED yanmaz'];
const ogret = (k) => (KP[k].bir ? [[0], [1]] : [[0, 0], [0, 1], [1, 0], [1, 1]]);
// Tablo gözlemlerden kurulur. i0: ilk tablo satırının sırası
const tablo = (no, m, i0) => { const k = IC[no][0], r = ogret(k); if (!r.every((_, i) => m[i0 + i] > 0)) return ''; const bir = KP[k].bir, dog = r.every((x, i) => (m[i0 + i] === 1 ? 1 : 0) === KP[k].f(...x)); return `${dog ? '' : '!'}<b>Senin doğruluk tablon</b><table class="tbl"><tr><th>A</th>${bir ? '' : '<th>B</th>'}<th>Y</th></tr>${r.map((x, i) => `<tr>${x.map((z) => `<td>${z}</td>`).join('')}<td><b class="in">${m[i0 + i] === 1 ? 1 : 0}</b></td></tr>`).join('')}</table><span>${dog ? `${KP[k].ad} kapısının tablosuyla aynı.` : `${KP[k].ad} kapısının tablosuna uymuyor. Kırmızı satırların bağlantısını yeniden dene.`}</span>`; };
const gun = (no, x, o, ek = '') => { const k = IC[no][0], y = KP[k].f(...x), bir = x.length < 2; return see(bir ? `A = ${x[0]}` : `A = ${x[0]}, B = ${x[1]}`, bir ? `A=${x[0]}` : `${x[0]} – ${x[1]}`, `${bir ? `A anahtarını <b>${YER[x[0]]}</b>’${x[0] ? 'a' : 'ye'} al.` : `A anahtarını <b>${YER[x[0]]}</b>’${x[0] ? 'a' : 'ye'}, B anahtarını <b>${YER[x[1]]}</b>’${x[1] ? 'a' : 'ye'} al.`} <b>Çıkış</b> LED’ine bak.${ek}`, () => devFig(no, x, o), LED, 'Giriş LED’leri yazılan değerlere uyuyor mu? Sonra 14 ve 7. bacağı, LED’in yönünü kontrol et.', y ? 1 : 2); };
function foy(no, o) {
  const [k, G] = IC[no], K = KP[k], [gi, c] = G[0], bir = K.bir, up = o.up ? { up: 1 } : {}, up2 = o.up ? { pu: 1 } : {}, D = ogret(k), bas = o.up ? 7 : 5;
  const ilk1 = D.find((x) => K.f(...x)), gv = (x) => (x.length < 2 ? `A = ${x[0]}` : `A = ${x[0]}, B = ${x[1]}`), y2 = G[1];
  return {
    ver: 2,
    title: `${no} ile ${K.ad} Kapısı`, short: `Doğruluk tablosunu devreyle çıkarma`,
    amac: `${no} entegresiyle ${K.ad} kapısını kurup doğruluk tablosunu çıkarmak.`,
    malzeme: [`${no === '4077' ? '4077' : `${no} (74LS${no.slice(2)} ya da 74HC${no.slice(2)})`} entegresi`, '5 V güç kaynağı', 'Breadboard', bir ? 'Üç bacaklı sürgülü anahtar' : 'İki tane üç bacaklı sürgülü anahtar', bir ? '2 LED' : '3 LED', `${bir && !o.up ? 2 : 3} tane 330 Ω direnç`, 'Multimetre', 'Bağlantı kabloları'],
    warn: `${WARN}${o.warn ? ` ${o.warn}` : ''}`, start: 'İşe başla', tab: 'Yap', inputs: [], why: o.why || 'Çıkış gerilimi entegrenin ailesine göre değişir. 74HC’de 5 V’a yakın, 74LS’de 3 – 4 V çıkar.',
    rows: () => [
      list('Entegreyi tak', 'Entegre', 'Entegreyi breadboard’un <b>orta oluğunun</b> üstüne, çentiği solda tak. Beslemesini bağla. Üst ve alt besleme hatlarını birer kabloyla birleştir.' + (o.bos || ''), () => foyTahta(no, { i: 1 }), ['Kaynak kapalı', 'Çentik solda', '14. bacak +5 V hattında', '7. bacak GND hattında']),
      list('Girişleri bağla', 'Giriş', `Anahtarın <b>orta ucu</b> girişe gelir. Kenar uçların biri +5 V’a, öbürü GND’ye bağlanır.${bir ? '' : ` A <b>${gi[0]}</b>, B <b>${gi[1]}</b> numaralı bacaktır.`} Kabloyu yandaki boş sütundan geçir, LED için yer kalır.`, () => chipFig(no, { g: 0, l: bir ? { [gi[0]]: ['A', BL], ...BES } : { [gi[0]]: ['A', BL], [gi[1]]: ['B', BL], ...BES } }) + foyTahta(no, { i: 2 }), [`A anahtarının orta ucu ${gi[0]} numaralı bacakta`, ...(bir ? [] : [`B anahtarının orta ucu ${gi[1]} numaralı bacakta`]), 'Kenar uçlar +5 V ve GND’de']),
      list(bir ? 'Giriş LED’ini bağla' : 'Giriş LED’lerini bağla', 'Giriş LED’i', `${bir ? 'Anahtarın' : 'Her anahtarın'} orta ucundan 330 Ω dirence, dirençten LED’in <b>uzun</b> bacağına git. Kısa bacak GND’ye. Giriş <b>1</b> olunca bu LED yanar.`, () => devFig(no) + foyTahta(no, { i: 3 }), bir ? ['Direnç A anahtarının orta ucunda', 'LED’in kısa bacağı GND’de'] : ['A anahtarının LED’i takılı', 'B anahtarının LED’i takılı', 'Kısa bacaklar GND’de']),
      list('Çıkış LED’ini bağla', 'Çıkış LED’i', `<b>${c}</b> numaralı bacaktan 330 Ω dirence, dirençten LED’in <b>uzun</b> bacağına git. Kısa bacak GND’ye.`, () => devFig(no) + foyTahta(no, { i: 4 }), [`Direnç ${c} numaralı bacakta`, 'LED’in kısa bacağı GND’de', OK2]),
      ...(o.up ? [
        see('Dirençsiz dene', 'Pull-up yok', 'Kaynağı aç. A anahtarını <b>+5 V</b>’a al. Giriş LED’i yanar. <b>Çıkış</b> LED’ine bak.', () => devFig(no, [1]), LED, 'Bu devrede LED’in yanmaması gerekir. Bağlantıları ve entegrenin 7407 olduğunu kontrol et.', 2),
        list('Pull-up ekle', 'Pull-up', `Kaynağı kapat. <b>${c}</b> numaralı bacak ile <b>+5 V</b> arasına 330 Ω direnç tak. Kaynağı aç.`, () => devFig(no, [], up) + foyTahta(no, up2), ['Direncin bir ucu +5 V’ta', `Öbür ucu ${c} numaralı bacakta`]),
      ] : []),
      ...D.map((x, i) => gun(no, x, up, i || o.up ? '' : ' Önce kaynağı aç.')),
      ['Çıkış gerilimi', 'V', o.v || 4, 'Y = 1', `<b>${gv(ilk1)}</b> yap. ${c} numaralı bacak ile GND arasını ölç. Kademe: <b>DCV, 20 V</b>.`, () => devFig(no, ilk1, up), '', { range: o.r || [2.4, 5.2], far: 'Siyah prob GND’de mi? Çıkışın 1 olduğundan ve beslemenin 5 V olduğundan emin ol.' }],
      ...o.ek(no, up),
      see('Öbür kapıyı dene', 'Başka kapı', `Kaynağı kapat. ${o.geri || ''}Telleri <b>2. kapıya</b> taşı: ${bir ? `giriş ${y2[0][0]}` : `girişler ${y2[0].join(' ve ')}`}, çıkış ${y2[1]}.${o.up ? ' Pull-up direnci çıkış kablosunun öbür ucundaysa yerinde kalır.' : ''} Kaynağı aç, aynı durumları yeniden dene.`, () => chipFig(no, { g: 1, l: { [y2[0][0]]: ['A', BL], ...(bir ? {} : { [y2[0][1]]: ['B', BL] }), [y2[1]]: ['Y', OR], ...BES } }) + foyTahta(no, { g: 1, ...up2 }), ['Aynı tablo çıkar', 'Farklı tablo çıkar'], 'Entegrenin bütün kapıları aynıdır. Bacak numaralarını kontrol et.'),
    ],
    extra: (m) => tablo(no, m, bas - 1),
    learn: o.learn, after: o.after,
    end: 'Kaynağı kapat, devreyi sök. Entegreyi iki ucundan <b class="in">eşit</b> kaldırarak çıkar, bacakları eğilmesin.',
  };
}
const birles = (no, a, ok, bad) => see(`Birleşik giriş, A = ${a}`, `Birleşik ${a}`, `${a ? '' : 'Kaynağı kapat. B anahtarını LED’iyle birlikte çıkar, iki giriş bacağını <b>birbirine</b> bağla. Kaynağı aç. '}A anahtarını <b>${YER[a]}</b>’${a ? 'a' : 'ye'} al. <b>Çıkış</b> LED’ine bak.`, () => devFig(no, [a], { bir: 1 }) + (a ? '' : foyTahta(no, { bir: 1 })), LED, bad, ok);
const TERS = 'Birleşik girişli kapı DEĞİL gibi çalışmalı. İki giriş bacağının birbirine bağlı olduğunu kontrol et.';
export const UYG10 = {
  1: foy('7404', { geri: '2 – 3 telini çıkar. ', ek: (no) => [
    see('İki DEĞİL arka arkaya', 'Çift DEĞİL', 'Kaynağı kapat. <b>2</b> ile <b>3</b> numaralı bacağı birleştir. Çıkış LED’inin direncini <b>4</b> numaraya al. Kaynağı aç, A = 1 yap, <b>çıkış</b> LED’ine bak.', () => chipFig(no, { g: 1, l: { 1: ['A', BL], 2: ['', '#8b949a'], 3: ['', '#8b949a'], 4: ['Y', OR], ...BES } }) + foyTahta(no, { cift: 1 }), LED, 'İki kez terslenen 1 yine 1’dir. 2 – 3 bağlantısını kontrol et.'),
  ], learn: 'DEĞİL kapısı girişin <b>tersini</b> verir. İki kez terslenen değer ilk hâline döner.', after: 'Üç DEĞİL kapısını arka arkaya bağla. Çıkış, girişin aynısı mı, tersi mi olur?' }),
  2: foy('7408', { ek: () => [], learn: 'VE kapısında çıkış LED’i yalnız <b>iki giriş de 1</b> iken yanar.', after: 'Birinci kapının çıkışını (3) ikinci kapının girişine (4) bağla. Üç girişli VE kapısı elde edersin. Tablosunda kaç satır olur?' }),
  3: foy('7432', { ek: () => [], learn: 'VEYA kapısında <b>bir girişin 1</b> olması yeter. Çıkış LED’i yalnız 0 – 0 iken söner.', after: 'Kaynağı kapat, 7432’nin yerine 7408 tak, telleri değiştirme. Bacaklar aynı olduğu için devre bu kez VE olarak çalışır.' }),
  4: foy('7400', { geri: 'Birleşik girişleri ayır, B anahtarını yeniden tak. ', ek: (no) => [birles(no, 0, 1, TERS), birles(no, 1, 2, TERS)], learn: 'VE DEĞİL kapısı, VE’nin tersidir. İki girişi birleştirilince <b>DEĞİL</b> kapısı olur. Bu yüzden evrensel kapıdır.', after: 'İki VE DEĞİL kapısıyla VE kapısı kur. Birincinin çıkışını, girişleri birleşik ikinciye ver.' }),
  5: foy('7402', { geri: 'Birleşik girişleri ayır, B anahtarını yeniden tak. ', warn: '7402’nin bacakları <b class="in">farklıdır</b>: çıkış 1, girişler 2 ve 3.', ek: (no) => [birles(no, 0, 1, TERS), birles(no, 1, 2, TERS)], learn: 'VEYA DEĞİL kapısında çıkış LED’i yalnız <b>iki giriş de 0</b> iken yanar. Girişleri birleştirilince DEĞİL kapısı olur.', after: 'İki VEYA DEĞİL kapısıyla VEYA kapısı kur. Birincinin çıkışını, girişleri birleşik ikinciye ver.' }),
  6: foy('7486', { ek: (no) => [0, 1].map((a) => see(`B hep 1, A = ${a}`, `B=1, A=${a}`, `${a ? '' : 'B anahtarını <b>+5 V</b>’ta bırak. '}A anahtarını <b>${YER[a]}</b>’${a ? 'a' : 'ye'} al. Çıkış A’nın tersi mi?`, () => devFig(no, [a, 1]), ['Tersi', 'Aynısı'], 'B’nin +5 V’ta olduğundan emin ol. A’nın LED’i ile çıkış LED’ini karşılaştır.')), learn: 'ÖZEL VEYA, girişler <b>farklıysa</b> 1 verir. Bir girişi 1’de tutulursa öbürünü tersler.', after: 'B’yi GND’de tut, A’yı değiştir. Çıkış A’nın aynısı mı, tersi mi?' }),
  7: foy('4077', { bos: ' Kullanmadığın girişleri kısa kablolarla GND’ye bağla.', geri: '5 ve 6 numaralı bacakların GND telini çıkar, 1 ve 2’yi GND’ye bağla. ', warn: '4077 CMOS’tur. Bacaklarına dokunma, kullanmadığın girişleri (5, 6, 8, 9, 12, 13) <b class="in">GND’ye</b> bağla.', r: [1.8, 5.2], v: 3, why: '4077’nin çıkışı az akım verir. Çıkış LED’i soluk yanar, çıkış gerilimi de 5 V’un altına düşer.', ek: () => [], learn: 'ÖZEL VEYA DEĞİL, girişler <b>aynıysa</b> 1 verir. İki biti karşılaştırmada kullanılır.', after: '4077 yoksa 74266 kullan. Bacakları aynıdır ama çıkış ile +5 V arasına 330 Ω pull-up direnci ister.' }),
  8: foy('7407', { up: 1, r: [2.8, 4.4], v: 3.5, why: 'Pull-up direnci ile LED’in direnci gerilimi paylaşır. LED’in rengine göre sonuç biraz değişir.', ek: () => [], learn: 'TAMPON girişi <b>aynen</b> verir. 7407’nin çıkışı yalnız GND’ye bağlanabilir ya da boşta kalır. 1’i <b>pull-up</b> direnci sağlar.', after: 'Pull-up direncini 10 kΩ yap. Çıkış LED’i neden sönük yanar? İpucu: akım bu dirençten geçer.' }),
};
