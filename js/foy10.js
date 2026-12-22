// 11. sınıf 1. öğrenme birimi föyleri: lojik kapılar (satır yapısı foy.js içinde anlatılıyor)
import { list, see } from './foy11.js';
import { pic, line, INK } from './topics-solder.js';
import { tw } from './topics-sim.js';
import { KP, IC, chipFig, govde, ucu } from './topics-lojik.js';
import { foyTahta, bbCiz, sayiParca, toplaParca, parcalar, sema, DB } from './topics-lojikbb.js';
import { harita, tabloFig } from './topics-karno.js';
import { FOY14, FOY15, FOY16 } from './foy14.js';
import { tahta13, blok, gosBacFig } from './topics-yedi.js';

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
    malzeme: [`${no === '4077' ? '4077' : `${no} (74LS${no.slice(2)} ya da 74HC${no.slice(2)})`} entegresi`, '5 V güç kaynağı', 'Breadboard', bir ? 'Üç bacaklı sürgülü anahtar' : 'İki tane üç bacaklı sürgülü anahtar', bir ? '2 LED' : '3 LED', `${bir && !o.up ? 2 : 3} tane 330 Ω direnç`, 'Multimetre', 'Bağlantı kabloları'],
    warn: `${WARN}${o.warn ? ` ${o.warn}` : ''}`, start: 'İşe başla', tab: 'Yap', inputs: [], why: o.why || 'Çıkış gerilimi entegrenin ailesine göre değişir. 74HC’de 5 V’a yakın, 74LS’de 3 – 4 V çıkar.',
    rows: () => [
      list('Entegreyi tak', 'Entegre', 'Entegreyi breadboard’un <b>orta oluğunun</b> üstüne, çentiği solda tak. Beslemesini bağla. Üst ve alt besleme hatlarını birer kabloyla birleştir.' + (o.bos || ''), () => foyTahta(no, { i: 1 }), ['Kaynak kapalı', 'Çentik solda', '14. bacak +5 V hattında', '7. bacak GND hattında']),
      list('Girişleri bağla', 'Giriş', `Anahtarın <b>orta ucu</b> girişe gelir. Kenar uçların biri +5 V’a, öbürü GND’ye bağlanır.${bir ? '' : ` A <b>${gi[0]}</b>, B <b>${gi[1]}</b> numaralı bacaktır.`} Kabloyu yandaki boş sütundan geçir, LED için yer kalır.`, () => chipFig(no, { g: 0, l: bir ? { [gi[0]]: ['A', BL], ...BES } : { [gi[0]]: ['A', BL], [gi[1]]: ['B', BL], ...BES } }) + foyTahta(no, { i: 2 }), [`A anahtarının orta ucu ${gi[0]} numaralı bacakta`, ...(bir ? [] : [`B anahtarının orta ucu ${gi[1]} numaralı bacakta`]), 'Kenar uçlar +5 V ve GND’de']),
      list(bir ? 'Giriş LED’ini bağla' : 'Giriş LED’lerini bağla', 'Giriş LED’i', `${bir ? 'Anahtarın' : 'Her anahtarın'} orta ucundan 330 Ω dirence, dirençten LED’in <b>uzun</b> bacağına git. Kısa bacak GND’ye. Giriş <b>1</b> olunca bu LED yanar.`, () => devFig(no) + foyTahta(no, { i: 3 }), bir ? ['Direnç A anahtarının orta ucunda', 'LED’in kısa bacağı GND’de'] : ['A anahtarının LED’i takılı', 'B anahtarının LED’i takılı', 'Kısa bacaklar GND’de']),
      list('Çıkış LED’ini bağla', 'Çıkış LED’i', `<b>${c}</b> numaralı bacaktan 330 Ω dirence, dirençten LED’in <b>uzun</b> bacağına git. Kısa bacak GND’ye.`, () => devFig(no) + foyTahta(no, { i: 4 }), [`Direnç ${c} numaralı bacakta`, 'LED’in kısa bacağı GND’de', OK2]),
      ...(o.up ? [
        see('Dirençsiz dene', 'Pull-up yok', 'Kaynağı aç. A anahtarını <b>+5 V</b>’a al. Giriş LED’i yanar. <b>Çıkış</b> LED’ine bak.', () => devFig(no, [1]), LED, 'Bu devrede LED’in yanmaması gerekir. Bağlantıları ve entegrenin 7407 olduğunu kontrol et.', 2),
        list('Pull-up ekle', 'Pull-up', `Kaynağı kapat. <b>${c}</b> numaralı bacak ile <b>+5 V</b> arasına 330 Ω direnç tak. Kaynağı aç.`, () => devFig(no, [], up) + foyTahta(no, up2), ['Direncin bir ucu +5 V’ta', `Öbür ucu ${c} numaralı bacakta`]),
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

/* ===================== 9. İkilik sayı göstergesi ===================== */
const gnd = (x, y) => line(`M${x - 11} ${y}H${x + 11}M${x - 7} ${y + 5}H${x + 7}M${x - 3} ${y + 10}H${x + 3}`, INK, 2.6);
const ledS = (x, y, ad, yon = 'v') => (yon === 'v' ? `<path d="M${x - 10} ${y}H${x + 10}L${x} ${y + 17}Z" fill="#fff" stroke="${INK}" stroke-width="2.4"/>${line(`M${x - 10} ${y + 17}H${x + 10}`, INK, 2.8)}` : `<path d="M${x} ${y - 10}V${y + 10}L${x + 17} ${y}Z" fill="#fff" stroke="${INK}" stroke-width="2.4"/>${line(`M${x + 17} ${y - 10}V${y + 10}`, INK, 2.8)}`) + (ad ? tw(yon === 'v' ? x + 21 : x + 8, yon === 'v' ? y + 15 : y - 17, ad, 15, BL) : '');
const sayiSema = () => pic(320, 226, `${line('M34 22H308', RED, 3)}${tw(16, 27, '+5 V', 12, RED)}${line('M34 204H308', INK, 3)}${tw(17, 209, 'GND', 12, INK)}${['8', '4', '2', '1'].map((h, i) => { const x = 62 + i * 68; return `${line(`M${x - 12} 22V44M${x + 12} 44H${x + 30}V204M${x} 78V98M${x} 128V142M${x} 159V204`, INK, 2.6)}${dot(x - 12, 46)}${dot(x + 12, 46)}${dot(x, 78)}${line(`M${x} 78L${x + 10} 49`, INK, 3.4)}<rect x="${x - 8}" y="98" width="16" height="30" rx="3" fill="#fff" stroke="${INK}" stroke-width="2.4"/>${ledS(x, 142)}${tw(x - 22, 157, h, 18, BL)}`; }).join('')}${tw(48, 117, '330 Ω', 11, INK, 'end')}`, 'Dört anahtarlı, dört LED’li gösterge şeması');
const S9 = sayiParca(), bit = (n) => n.toString(2).padStart(4, '0'), hx = (n) => n.toString(16).toUpperCase(), sv = (n) => Object.fromEntries(['8', '4', '2', '1'].map((h, i) => [h, +bit(n)[i]]));
const top9 = (n) => ['8', '4', '2', '1'].filter((h) => n & +h).join(' + ');
const yaz9 = (n, x, ek = '') => see(`${n}’${{ 5: 'i', 10: 'u', 13: 'ü' }[n]} ikilik yaz`, `${n} yaz`, `Anahtarlarla <b>${n}</b> sayısını yaz. Hangi değerler toplanınca ${n} eder? Yanan LED’leri soldan sağa oku.${ek}`, () => bbCiz(S9), [bit(n), ...x], `${n} = ${top9(n)}. Bu değerlerin anahtarını 1, öbürlerini 0 yap.`);
const oku9 = (n, x) => see('Göstergeyi oku', `${bit(n)} oku`, 'Anahtarlarını şekildeki gibi ayarla. Yanan LED’lerin değerlerini <b>topla</b>. Onluk sayı kaçtır?', () => bbCiz(S9, { v: sv(n) }), [String(n), ...x], 'Yalnız yanan LED’lerin değerlerini topla. Sönük LED 0 sayılır.');
const karma = (r, k) => { const o = [...r[6]], d = o.shift(); o.splice(k, 0, d); r[6] = o; r[2] = k + 1; return r; };   // doğru şık hep başta olmasın
const FOY9 = {
  title: 'İkilik Sayı Göstergesi', short: '4 anahtar, 4 LED ile sayı yazma ve okuma',
  amac: 'Dört anahtar ve dört LED ile 0’dan 15’e kadar sayıları ikilik olarak yazıp okumak.',
  malzeme: ['5 V güç kaynağı', 'Breadboard', '4 tane üç bacaklı sürgülü anahtar', '4 LED', '4 tane 330 Ω direnç', 'Bağlantı kabloları'],
  warn: 'Devreyi <b class="in">enerji yokken</b> kur. Kaynağı önce <b class="in">5 V’a</b> ayarla, sonra bağla. Anahtarın kenar uçlarından biri +5 V’a, öbürü GND’ye gider. İkisini aynı sütuna takma, kısa devre olur.',
  start: 'İşe başla', tab: 'Yap', inputs: [], why: '',
  rows: () => [
    list('Anahtarları tak', 'Anahtarlar', 'Dört anahtarı yan yana tak. Kenar uçların <b>solunu +5 V</b>’a, <b>sağını GND</b>’ye bağla. Soldan sağa değerleri 8, 4, 2, 1’dir.', () => sayiSema() + bbCiz(S9, { i: 1 }), ['Kaynak kapalı', 'Dört anahtarın sol ucu +5 V’ta', 'Dört anahtarın sağ ucu GND’de', 'Üst ve alt GND hatları birleşik']),
    list('LED’leri bağla', 'LED’ler', 'Her anahtarın orta ucundan 330 Ω dirence, dirençten LED’in <b>uzun</b> bacağına git. Kısa bacak GND’ye.', () => sayiSema() + bbCiz(S9, { i: 2 }), ['4 direnç takılı', 'LED’lerin kısa bacakları GND’de', OK2]),
    karma(see('En büyük sayı', 'Hepsi 1', 'Kaynağı aç. Bütün anahtarları <b>1</b> yap, dört LED de yanar. Değerlerini topla. Kaç eder?', () => bbCiz(S9), ['15', '16', '8'], '8 + 4 + 2 + 1 işlemini yap. Yanmayan LED varsa yönüne bak.'), 1),
    karma(yaz9(5, ['0110', '1010']), 2), karma(yaz9(10, ['0101', '1100']), 0), karma(yaz9(13, ['1011', '1110']), 1),
    karma(oku9(9, ['10', '6']), 0), karma(oku9(6, ['3', '12']), 2),
    karma(see('Onaltılık oku', '1100 oku', 'Anahtarlarını şekildeki gibi ayarla. Bu sayının <b>onaltılık</b> karşılığı nedir?', () => bbCiz(S9, { v: sv(12) }), ['C', 'B', 'D'], '8 + 4 = 12. Onaltılıkta 10 A, 11 B, 12 C diye yazılır.'), 1),
    karma(see('Onaltılık yaz', 'B yaz', 'Anahtarlarla onaltılık <b>B</b> sayısını yaz. LED’leri soldan sağa oku.', () => bbCiz(S9), ['1011', '1101', '1010'], 'B = 11 = 8 + 2 + 1.'), 0),
    karma(see('7’den 8’e geç', '7 → 8', 'Önce <b>7</b>’yi, sonra <b>8</b>’i yaz. Kaç anahtarın yerini değiştirdin?', () => bbCiz(S9, { v: sv(7) }), ['4', '1', '2'], '7 = 0111, 8 = 1000. Bütün basamaklar değişir.'), 2),
  ],
  extra: (m) => (m.slice(2).every((x) => x > 0) ? `<b>Yazdığın ve okuduğun sayılar</b><table class="tbl"><tr><th>8 4 2 1</th><th>Onluk</th><th>Onaltılık</th></tr>${[5, 6, 9, 10, 11, 12, 13, 15].map((n) => `<tr><td>${bit(n)}</td><td>${n}</td><td>${hx(n)}</td></tr>`).join('')}</table>` : ''),
  learn: 'Her LED’in bir <b>basamak değeri</b> vardır: 8, 4, 2, 1. Yananların toplamı onluk sayıyı verir. 4 bit ile 0’dan 15’e kadar 16 sayı yazılır, bu da tek bir onaltılık basamaktır.',
  after: 'Sola beşinci bir anahtar ve LED eklersen değeri kaç olur? Yazabileceğin en büyük sayı kaça çıkar?',
  end: 'Kaynağı kapat, devreyi sök. LED ve dirençleri kutularına koy.',
};

/* ===================== 10. Yarım toplayıcı ===================== */
const kpS = (no, x, y) => `<g transform="translate(${x} ${y}) scale(.8)">${govde(IC[no][0], 3)}</g>${tw(x + 15, y + 32, no, 12, INK)}`;
const gS = (h, y) => `<rect x="6" y="${y - 14}" width="28" height="28" rx="6" fill="#fff" stroke="${INK}" stroke-width="2.2"/>${tw(20, y + 6, h, 16, BL)}`;
const topSema = () => {
  const cik = (x, y, ad, c) => `${line(`M${x} ${y}H206`, c, 3.4)}${line(`M240 ${y}H258M275 ${y}H296V${y + 14}`, INK, 2.6)}<rect x="206" y="${y - 8}" width="34" height="16" rx="3" fill="#fff" stroke="${INK}" stroke-width="2.4"/>${tw(223, y - 13, '330 Ω', 11, INK)}${ledS(258, y, '', 'h')}${tw(272, y - 16, ad, 14, BL)}${gnd(296, y + 14)}`, M = '#1565c0', S = '#c79100';
  return pic(320, 186, `${line('M34 39H134', M, 3.4)}${line('M34 57H134', S, 3.4)}${line('M64 39V123H134', M, 3.4)}${line('M88 57V141H134', S, 3.4)}<circle cx="64" cy="39" r="4.5" fill="${M}"/><circle cx="88" cy="57" r="4.5" fill="${S}"/>${gS('A', 30)}${gS('B', 66)}${cik(164, 48, 'Toplam', '#e0591f')}${cik(162, 132, 'Elde', '#7b1fa2')}${kpS('7486', 131, 48)}${kpS('7408', 131, 132)}${[[116, 34, 1], [116, 71, 2], [173, 42, 3], [116, 118, 1], [116, 155, 2], [173, 126, 3]].map(([x, y, n]) => tw(x, y, n, 12, GR)).join('')}`, 'Yarım toplayıcı şeması, bacak numaralı');
};
const S10 = toplaParca(), IKI = ['İki LED de sönük', 'Yalnız Toplam yanar', 'Yalnız Elde yanar'], D2 = [[0, 0], [0, 1], [1, 0], [1, 1]];
const bas10 = 4;
const FOY10 = {
  title: 'Yarım Toplayıcı', short: '7486 ve 7408 ile iki biti toplama',
  amac: 'ÖZEL VEYA ve VE kapılarıyla iki biti toplayan devreyi kurmak, sonucu ikilik olarak okumak.',
  malzeme: ['7486 entegresi', '7408 entegresi', '5 V güç kaynağı', 'Breadboard', '2 tane üç bacaklı sürgülü anahtar', '2 LED', '2 tane 330 Ω direnç', 'Multimetre', 'Bağlantı kabloları'],
  warn: `${WARN} İki entegrenin de beslemesini bağlamayı unutma.`,
  start: 'İşe başla', tab: 'Yap', inputs: [], why: 'Çıkış gerilimi entegrenin ailesine göre değişir. 74HC’de 5 V’a yakın, 74LS’de 3 – 4 V çıkar.',
  rows: () => [
    list('Entegreleri tak', 'Entegreler', 'Sola <b>7486</b>, sağa <b>7408</b> tak. Çentikler solda olsun. İkisinde de 14. bacak +5 V’a, 7. bacak GND’ye gider.', () => bbCiz(S10, { i0: 0, i: 1 }), ['Kaynak kapalı', 'Çentikler solda', 'İki 14. bacak da +5 V hattında', 'İki 7. bacak da GND hattında']),
    list('Anahtarları bağla', 'Anahtarlar', 'A anahtarının orta ucunu 7486’nın <b>1.</b>, B’ninkini <b>2.</b> bacağına bağla. Kenar uçlar +5 V ve GND’ye gider.', () => topSema() + bbCiz(S10, { i: 2 }), ['A, 7486’nın 1. bacağında', 'B, 7486’nın 2. bacağında', 'Kenar uçlar +5 V ve GND’de']),
    list('Girişleri paylaştır', '7408 girişleri', 'Aynı A ve B, 7408’e de gider. 7486’nın <b>1.</b> bacağından 7408’in <b>1.</b> bacağına, <b>2.</b> bacağından <b>2.</b> bacağına kablo çek.', () => topSema() + bbCiz(S10, { i: 3 }), ['1. bacaklar birbirine bağlı', '2. bacaklar birbirine bağlı']),
    list('Çıkış LED’lerini bağla', 'Çıkışlar', '7486’nın 3. bacağı <b>Toplam</b>, 7408’in 3. bacağı <b>Elde</b> LED’ine gider. Her LED’e bir 330 Ω direnç tak. Kısa bacaklar GND’ye.', () => topSema() + bbCiz(S10, { i: 4 }), ['Toplam LED’i 7486’da', 'Elde LED’i 7408’de', 'Kısa bacaklar GND’de', OK2]),
    ...D2.map(([a, b], i) => see(`${a} + ${b} işlemi`, `${a} + ${b}`, `${i ? '' : 'Kaynağı aç. '}A anahtarını <b>${YER[a]}</b>’${a ? 'a' : 'ye'}, B anahtarını <b>${YER[b]}</b>’${b ? 'a' : 'ye'} al. LED’lere bak.`, topSema, IKI, 'İki entegrenin beslemesini ve A ile B’nin ikisine de gittiğini kontrol et.', [1, 2, 2, 3][i])),
    karma(see('Sonucu oku', '1 + 1 sonucu', 'A = 1, B = 1 iken önce <b>Elde</b>, sonra <b>Toplam</b> LED’ini oku. Yanan 1, sönük 0’dır. Hangi ikilik sayı çıktı?', topSema, ['10', '01', '11'], 'Elde yanıyor (1), Toplam sönük (0). Önce Elde yazılır.'), 2),
    ['Elde gerilimi', 'V', 4, 'Elde = 1', 'A = 1, B = 1 kalsın. <b>7408’in 3. bacağı</b> ile GND arasını ölç. Kademe: <b>DCV, 20 V</b>.', topSema, '', { range: [2.4, 5.2], far: 'Siyah prob GND’de mi? İki anahtarın da +5 V tarafında olduğundan emin ol.' }],
    see('Elde olmasaydı', 'Eldesiz', 'Kaynağı kapat, <b>Elde</b> LED’inin direncini çıkar. Kaynağı aç, 1 + 1 yap. Devre artık kaç gösteriyor?', topSema, ['0 gösterir, sonuç yanlıştır', '2 gösterir, sonuç doğrudur'], 'Toplam LED’i 1 + 1’de sönüktür. Elde olmayınca sonuç 0 gibi görünür.'),
  ],
  extra: (m) => { const r = m.slice(bas10, bas10 + 4); if (!r.every((x) => x > 0)) return ''; const ok = r.every((x, i) => x === [1, 2, 2, 3][i]); return `${ok ? '' : '!'}<b>Senin tablon</b><table class="tbl"><tr><th>İşlem</th><th>Onluk</th><th>Elde</th><th>Toplam</th></tr>${D2.map(([a, b], i) => `<tr><td>${a} + ${b}</td><td>${a + b}</td><td><b class="in">${r[i] === 3 ? 1 : 0}</b></td><td><b class="in">${r[i] === 2 ? 1 : 0}</b></td></tr>`).join('')}</table><span>${ok ? 'Elde VE KAPISI’nın, Toplam ÖZEL VEYA KAPISI’nın tablosudur.' : 'Tablo toplama işlemine uymuyor. Kırmızı satırların bağlantısını yeniden dene.'}</span>`; },
  learn: '1 + 1 = 2’dir, ikilik yazılışı <b>10</b>’dur. ÖZEL VEYA KAPISI sağdaki basamağı, VE KAPISI eldeyi bulur. Hesap makinesi de toplamayı böyle kapılarla yapar.',
  after: 'Üç biti (A, B ve önceki basamağın eldesi) toplamak için iki yarım toplayıcı ve bir VEYA KAPISI gerekir. Buna <b>tam toplayıcı</b> denir. Şemasını defterine çiz.',
  end: 'Kaynağı kapat, devreyi sök. Entegreleri iki ucundan <b class="in">eşit</b> kaldırarak çıkar.',
};

/* ===================== 11. Panik butonlu alarm ===================== */
const DA = DB.alarm, S11 = parcalar(DA), D3 = [0, 1, 2, 3, 4, 5, 6, 7].map((n) => ({ A: n >> 2 & 1, B: n >> 1 & 1, C: n & 1 })), F11 = (v) => (v.A & v.B) | v.C;
const isFig = () => pic(320, 164, `${[['A', 'Kapı', 'açık = 1'], ['B', 'Sistem', 'kurulu = 1'], ['C', 'Panik butonu', 'basılı = 1']].map(([h, a, b], i) => `<rect x="6" y="${10 + i * 50}" width="138" height="42" rx="8" fill="#fff" stroke="${INK}" stroke-width="2.2"/>${tw(22, 37 + i * 50, h, 18, BL)}${tw(38, 28 + i * 50, a, 14, INK, 'start')}${tw(38, 45 + i * 50, b, 12, GR, 'start')}${line(`M144 ${31 + i * 50}H178`, INK, 3)}`).join('')}<rect x="178" y="14" width="56" height="134" rx="8" fill="#fbd3a6" stroke="${INK}" stroke-width="2.5"/>${tw(206, 92, '?', 34, INK)}${line('M234 81H262', INK, 3)}<circle cx="284" cy="81" r="20" fill="${YL}" stroke="${INK}" stroke-width="2.5"/>${tw(284, 87, 'Y', 17, INK)}${tw(284, 122, 'Alarm', 14, BL)}`, 'Kapı, sistem ve panik butonundan alarm');
const kur11 = (i0, i) => () => sema(DA, S11, i, undefined, i0) + bbCiz(S11, { i0, i });
const DUR = (v) => `Kapı <b>${v.A ? 'açık' : 'kapalı'}</b>, sistem <b>${v.B ? 'kurulu' : 'kurulu değil'}</b>, butona <b>${v.C ? 'basıldı' : 'basılmadı'}</b>.`;
const bas11 = 8, sekiz = () => D3.map((v, i) => see(`A = ${v.A}, B = ${v.B}, C = ${v.C}`, `${v.A} – ${v.B} – ${v.C}`, `${i ? '' : 'Kaynağı aç. '}${DUR(v)} Anahtarları buna göre ayarla, LED’e bak.`, () => sema(DA, S11), ['Alarm çalar (LED yanar)', 'Alarm çalmaz (LED sönük)'], 'Önce iki entegrenin beslemesini, sonra 7408’in 3. bacağından 7432’nin 1. bacağına giden kabloyu kontrol et.', F11(v) ? 1 : 2));
const tablo8 = (m) => { const r = m.slice(bas11, bas11 + 8); if (!r.every((x) => x > 0)) return ''; const ok = r.every((x, i) => (x === 1 ? 1 : 0) === F11(D3[i])); return `${ok ? '' : '!'}<b>Senin doğruluk tablon</b><table class="tbl"><tr><th>Kapı</th><th>Sistem</th><th>Buton</th><th>Alarm</th></tr>${D3.map((v, i) => `<tr><td>${v.A}</td><td>${v.B}</td><td>${v.C}</td><td><b class="in">${r[i] === 1 ? 1 : 0}</b></td></tr>`).join('')}</table><span>${ok ? 'Devren isteği karşılıyor: Y = A · B + C.' : 'Tablo isteğe uymuyor. Kırmızı satırların bağlantısını yeniden dene.'}</span>`; };
const FOY11 = {
  title: 'Panik Butonlu Alarm', short: 'Cümleden ifadeye, ifadeden çalışan devreye',
  amac: 'Verilen isteği lojik ifadeye çevirmek, devresini iki entegreyle kurup bütün durumlarda denemek.',
  malzeme: ['7408 entegresi', '7432 entegresi', '5 V güç kaynağı', 'Breadboard', '3 tane üç bacaklı sürgülü anahtar', 'LED', '330 Ω direnç', 'Multimetre', 'Bağlantı kabloları'],
  warn: `${WARN} İki entegrenin de beslemesini bağlamayı unutma.`,
  start: 'İşe başla', tab: 'Yap', inputs: [], why: 'Çıkış gerilimi entegrenin ailesine göre değişir. 74HC’de 5 V’a yakın, 74LS’de 3 – 4 V çıkar.',
  rows: () => [
    karma(see('İfadeyi bul', 'İfade', '<b>İstek:</b> Sistem kuruluyken kapı açılırsa alarm çalsın. Panik butonuna basılınca her durumda çalsın. Hangi ifade doğrudur?', isFig, ['Y = A · B + C', 'Y = (A + B) · C', 'Y = A · B · C'], '“Kapı açık <b>ve</b> sistem kurulu” A · B olur. “<b>Ya da</b> butona basıldı” + C olur.'), 1),
    karma(see('Durumları say', 'Kaç durum', 'Defterine 8 satırlık doğruluk tablosunu çıkar. Alarm kaç durumda çalar?', isFig, ['5', '3', '4'], 'C = 1 olan 4 satırda çalar. A = 1, B = 1, C = 0 satırını da ekle.'), 2),
    karma(see('Entegreleri seç', 'Entegreler', 'Y = A · B + C için hangi iki entegre gerekir?', isFig, ['7408 ve 7432', '7408 ve 7404', '7432 ve 7486'], 'Nokta VE KAPISI’dır (7408). Artı VEYA KAPISI’dır (7432).'), 0),
    list('Entegreleri tak', 'Besleme', 'Sola <b>7408</b>, sağa <b>7432</b> tak, çentikler solda olsun. 14. bacaklar +5 V’a, 7. bacaklar GND’ye gider.', () => bbCiz(S11, { i0: 0, i: 2 }), ['Kaynak kapalı', 'Çentikler solda', 'İki 14. bacak da +5 V hattında', 'İki 7. bacak da GND hattında']),
    list('Kapı ve sistem anahtarı', 'A ve B', '<b>A</b> kapıdaki sensörün, <b>B</b> alarm kurma anahtarının yerine geçer. Orta uçları 7408’in <b>1.</b> ve <b>2.</b> bacağına bağla.', kur11(3, 4), ['A, 7408’in 1. bacağında', 'B, 7408’in 2. bacağında', 'Kenar uçlar +5 V ve GND’de']),
    list('Kapıları birleştir', 'Ara kablo', '7408’in <b>3.</b> bacağı A · B sonucunu verir. Bunu 7432’nin <b>1.</b> bacağına bağla.', kur11(5, 5), ['7408 / 3 ile 7432 / 1 bağlı']),
    list('Panik butonu', 'C', '<b>C</b> anahtarı panik butonunun yerine geçer. Orta ucunu 7432’nin <b>2.</b> bacağına bağla.', kur11(6, 6), ['C, 7432’nin 2. bacağında', 'Kenar uçlar +5 V ve GND’de']),
    list('Alarm LED’i', 'Çıkış', '7432’nin <b>3.</b> bacağından 330 Ω dirence, dirençten LED’in <b>uzun</b> bacağına git. Kısa bacak GND’ye. LED alarmın yerine geçer.', kur11(7, 7), ['Direnç 7432’nin 3. bacağında', 'LED’in kısa bacağı GND’de', OK2]),
    ...sekiz(),
    ['Ara nokta gerilimi', 'V', 4, 'A · B = 1', 'A = 1, B = 1, C = 0 yap. <b>7408’in 3. bacağı</b> ile GND arasını ölç. Kademe: <b>DCV, 20 V</b>.', () => sema(DA, S11), '', { range: [2.4, 5.2], far: 'Siyah prob GND’de mi? A ve B’nin +5 V tarafında olduğundan emin ol.' }],
  ],
  extra: tablo8,
  learn: 'Bir devre dört adımda tasarlanır: <b>istek</b>, <b>ifade</b>, <b>tablo</b>, <b>devre</b>. Tablodaki her satırı denemeden devre bitmiş sayılmaz.',
  after: 'Kaynağı kapat, 7408 ile 7432’nin yerini değiştir. Kablolara dokunma. Devre bu kez (A + B) · C olur. Önce tablosunu tahmin et, sonra dene.',
  end: 'Kaynağı kapat, devreyi sök. Entegreleri iki ucundan <b class="in">eşit</b> kaldırarak çıkar.',
};

/* ===================== 12. Sadeleştir ve kur ===================== */
const ON12 = [1, 3, 5, 6, 7], g4 = { m: 1, v: 1 }, g2 = { m: 6, v: 6, renk: 1 };
const FOY12 = {
  title: 'Sadeleştir ve Kur', short: 'Karnaugh haritasıyla kısalt, iki entegreyle dene',
  amac: 'Doğruluk tablosu verilen devreyi Karnaugh haritasıyla sadeleştirmek, kısa hâlini kurup bütün durumlarda denemek.',
  malzeme: FOY11.malzeme.filter((x) => x !== 'Multimetre'), warn: FOY11.warn,
  start: 'İşe başla', tab: 'Yap', inputs: [], why: '',
  rows: () => [
    karma(see('Terimleri say', 'Terim sayısı', 'Bu tablo bir alarma ait. A kapı, B sistem, C panik butonudur. İfadeyi doğrudan tablodan yazarsan kaç <b>terim</b> olur?', () => tabloFig(3, ON12), ['5', '3', '8'], 'Çıkışı 1 olan her satır bir terim olur. 1’leri say.'), 1),
    karma(see('Haritayı doldur', 'A = 0 satırı', 'Haritayı defterine çiz, tabloyu geçir. <b>A = 0</b> satırına soldan sağa ne yazılır?', () => harita(3, { bos: 1 }) + tabloFig(3, ON12).replace('<svg ', '<svg class="fy-bb" '), ['0 1 1 0', '0 1 0 1', '0 0 1 1'], 'Sütunlar 00, 01, <b>11</b>, <b>10</b> sırasındadır. Tablodaki son iki satır yer değiştirir.'), 0),
    karma(see('Dörtlü grup', '1. grup', 'Mavi grubun içinde hangi harf <b>değişmiyor</b>? Grubun ifadesi nedir?', () => harita(3, { on: ON12, g: [g4] }), ['C', 'A', 'B'], 'A ve B değişiyor, atılır. C hep 1’dir.'), 2),
    karma(see('İkili grup', '2. grup', 'Kırmızı grubun ifadesi nedir?', () => harita(3, { on: ON12, g: [g4, g2] }), ['A · B', 'A · C', 'B · C'], 'C değişiyor, atılır. A ve B hep 1’dir.'), 1),
    karma(see('Sonucu yaz', 'İfade', 'İki grubu birleştir. En kısa ifade hangisidir?', () => harita(3, { on: ON12, g: [g4, g2] }), ['Y = A · B + C', 'Y = A · B · C', 'Y = (A + B) · C'], 'Grupların ifadeleri + ile toplanır.'), 0),
    karma(see('Kapıları say', 'Kapı sayısı', 'Bu ifade <b>iki girişli</b> kapılarla kurulacak. Kaç kapı gerekir?', () => sema(DA, S11), ['2', '5', '7'], 'Bir VE KAPISI ve bir VEYA KAPISI yeter.'), 1),
    list('Entegreleri tak', 'Besleme', 'Sola <b>7408</b>, sağa <b>7432</b> tak, çentikler solda olsun. 14. bacaklar +5 V’a, 7. bacaklar GND’ye gider.', () => bbCiz(S11, { i0: 0, i: 2 }), ['Kaynak kapalı', 'Çentikler solda', 'İki 14. bacak da +5 V hattında', 'İki 7. bacak da GND hattında']),
    list('Girişleri bağla', 'Girişler', '<b>A</b> ve <b>B</b> anahtarını 7408’in 1. ve 2. bacağına bağla. 7408’in <b>3.</b> bacağını 7432’nin <b>1.</b> bacağına, <b>C</b> anahtarını <b>2.</b> bacağına bağla.', kur11(3, 6), ['A ve B, 7408’de', '7408 / 3 ile 7432 / 1 bağlı', 'C, 7432’nin 2. bacağında']),
    list('LED’i bağla', 'Çıkış', '7432’nin <b>3.</b> bacağından 330 Ω dirence, dirençten LED’in <b>uzun</b> bacağına git. Kısa bacak GND’ye.', kur11(7, 7), ['Direnç 7432’nin 3. bacağında', 'LED’in kısa bacağı GND’de', OK2]),
    ...sekiz(),
  ],
  extra: (m) => tablo8(m.slice(1)),
  learn: 'Tablodan yazılan ifade <b>5 terimliydi</b>. Harita onu iki kapıya indirdi, tablo değişmedi. Daha az kapı, daha az kablo ve daha az hata demektir.',
  after: 'Panik butonu yalnız sistem kuruluyken çalışsın. Yeni tabloyu ve haritayı çiz. Hangi ifade çıkıyor? İpucu: aynı iki entegre yeter.',
  end: FOY11.end,
};

/* ===================== 13. Rakam göstergesi ===================== */
const T13 = (i, yan, x = {}) => () => tahta13(i, { yan, ...x });
const FOY13 = {
  title: 'Rakam Göstergesi', short: '7447 ile 0’dan 9’a rakam yazma',
  amac: 'Dört anahtarla verilen ikilik sayıyı 7447 kod çözücüyle göstergede rakam olarak yazdırmak.',
  malzeme: ['7447 entegresi', 'Ortak anotlu 7 parçalı gösterge', '5 V güç kaynağı', 'Breadboard', '4 tane üç bacaklı sürgülü anahtar', '7 tane 330 Ω direnç', 'Multimetre', 'Bağlantı kabloları'],
  warn: 'Devreyi <b class="in">enerji yokken</b> kur. Kaynağı önce <b class="in">5 V’a</b> ayarla, sonra bağla. 7447’nin besleme bacakları <b class="in">16 ve 8</b>’dir, 14 bacaklı entegrelerle karıştırma. Göstergenin bacak sırası farklı olabilir, kataloğuna bak.',
  start: 'İşe başla', tab: 'Yap', inputs: [], why: 'Gösterge LED’inin gerilimi renge ve modele göre 1,8 – 2,2 V arasında değişir. 7447’nin çıkışında da küçük bir gerilim kalır.',
  rows: () => [
    see('Göstergeyi tanı', 'Tür', 'Multimetreyi <b>diyot</b> kademesine al. <b>Kırmızı</b> probu ortadaki uca (3 ya da 8), <b>siyah</b> probu 7. bacağa (a) değdir. Parça yanıyor mu?', () => gosBacFig(), ['Soluk yanar', 'Yanmaz'], 'Probların yerini değiştirince yanıyorsa gösterge ortak katotludur. 7447 ile çalışmaz, ortak anotlusunu al.'),
    list('Parçaları tak', 'Yerleşim', '7447’yi oluğun üstüne, <b>çentik solda</b> tak. Göstergeyi sağına, <b>noktası sağ altta</b> kalacak biçimde tak.', T13(0, 'sag'), ['Kaynak kapalı', 'Çentik solda', 'Göstergenin noktası sağ altta', 'Göstergenin iki bacak sırası oluğun iki yanında']),
    list('Beslemeyi bağla', 'Besleme', '7447’nin <b>16.</b> bacağı +5 V’a, <b>8.</b> bacağı GND’ye gider. Göstergenin <b>ortak ucu</b> da +5 V’a bağlanır.', T13(1, 'sag'), ['16. bacak +5 V hattında', '8. bacak GND hattında', 'Ortak uç +5 V hattında', 'Üst ve alt hatlar birleşik']),
    list('Kontrol bacakları', 'LT ve RBI', '<b>3.</b> bacağı (LT) ve <b>5.</b> bacağı (RBI) +5 V’a bağla. <b>4.</b> bacak boş kalır.', T13(2, 'sag'), ['3. bacak +5 V’ta', '5. bacak +5 V’ta', '4. bacak boş']),
    list('a, b, f, g parçaları', 'Üst dirençler', 'Bu dört çıkış göstergenin <b>üst</b> bacaklarına gider. Her yola bir <b>330 Ω</b> direnç tak. Renkleri şekildeki gibi izle.', T13(3, 'sag'), ['a: 13 → gösterge 7', 'b: 12 → gösterge 6', 'f: 15 → gösterge 9', 'g: 14 → gösterge 10']),
    list('c, d, e parçaları', 'Alt dirençler', 'Bu üç çıkış göstergenin <b>alt</b> bacaklarına gider. Dirençler oluğun üstünden geçer.', T13(4, 'sag'), ['c: 11 → gösterge 4', 'd: 10 → gösterge 2', 'e: 9 → gösterge 1', 'Çıplak direnç bacakları birbirine değmiyor']),
    list('Anahtarları tak', 'Anahtarlar', 'Dört anahtarı sola yan yana tak. Kenar uçların <b>solunu +5 V</b>’a, <b>sağını GND</b>’ye bağla.', T13(5, 'sol'), ['Dört anahtarın sol ucu +5 V’ta', 'Dört anahtarın sağ ucu GND’de']),
    list('Girişleri bağla', 'Girişler', 'Anahtarların orta uçları 7447’nin girişlerine gider. <b>Sıra karışıktır</b>, bacak numarasına bak.', T13(6, 'sol'), ['8 anahtarı 6. bacakta', '4 anahtarı 2. bacakta', '2 anahtarı 1. bacakta', '1 anahtarı 7. bacakta', OK2]),
    karma(see('Lamba testi', 'LT = 0', 'LT kablosunun ucunu +5 V’tan <b>GND</b>’ye al, kaynağı aç. Göstergede ne görüyorsun?', T13(9, 'sag', { lt: 1, i0: 99 }), ['8 (bütün parçalar)', 'Bazı parçalar eksik', 'Hiçbir şey yanmıyor'], 'Eksik parça varsa onun direncini ve kablosunu kontrol et. Hiçbiri yanmıyorsa ortak uca ve beslemeye bak.'), 0),
    list('0’dan 9’a yaz', 'Rakamlar', 'Kaynağı kapat, LT’yi yeniden <b>+5 V</b>’a al, kaynağı aç. Anahtarlarla sayıları sırayla ver. Doğru görünen rakamı işaretle.', () => blok({ no: 1 }), Array.from({ length: 10 }, (_, n) => `${n.toString(2).padStart(4, '0')} → ${n}`)),
    karma(see('6’ya dikkat', '6’nın biçimi', '<b>0110</b> ver. 6 rakamının hangi parçası sönük?', () => blok({ no: 1 }), ['a (üst çizgi)', 'd (alt çizgi)', 'g (orta çizgi)'], '7447, 6’yı üst çizgisiz yazar. Başka parça sönükse bağlantısını kontrol et.'), 1),
    karma(see('9’dan büyük sayı', '1100', '<b>1100</b> (12) ver. Göstergede ne görüyorsun?', () => blok({ no: 1 }), ['Anlamsız bir şekil', '12', '2'], 'Tek gösterge en çok 9 yazar. 8 ve 4 anahtarının 1 olduğundan emin ol.'), 2),
    ['Direnç gerilimi', 'V', 2.8, '8 yazarken', 'Göstergede <b>8</b> yazsın. a parçasının direncinin <b>iki ucunu</b> ölç. Kademe: <b>DCV, 20 V</b>.', () => blok({ no: 1 }), '', { range: [2.2, 3.4], far: 'Probların aynı direncin iki ucunda olduğunu kontrol et.' }],
  ],
  extra: (m) => (m[12] > 0 ? `<span>Bir parçanın akımı: ${String(Math.round(m[12] * 100) / 100).replace('.', ',')} V / 330 Ω ≈ <b>${Math.round((m[12] / 330) * 1000)} mA</b>. 8 yazarken 7 parça yanar, toplam ≈ <b>${Math.round((m[12] / 330) * 7000)} mA</b>.</span>` : ''),
  learn: 'Yalnız <b>4 bit</b> verdin, yedi parçayı 7447 seçti. Çıkışları low aktif olduğu için parçalar 0 ile yandı, ortak uç +5 V’a bağlandı.',
  after: 'RBI bacağını (5) GND’ye al, sonra 0000 ver. Ne oldu? Bu özellik 05 yerine 5 yazdırmak için kullanılır.',
  end: 'Kaynağı kapat, devreyi sök. Entegreyi iki ucundan <b class="in">eşit</b> kaldırarak çıkar.',
};
Object.assign(UYG10, { 9: FOY9, 10: FOY10, 11: FOY11, 12: FOY12, 13: FOY13, 14: FOY14, 15: FOY15, 16: FOY16 });
