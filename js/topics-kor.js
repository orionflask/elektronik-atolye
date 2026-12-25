// 5.3 Koruma elemanları (sigorta, kaçak akım rölesi, topraklama) ve tesisat şeması
import { $, num } from './util.js';
import { svg, mountTabs, mountMcq } from './topics-b6.js';
import { rows } from './topics-diode.js';
import { pic, t, line, INK } from './topics-solder.js';
import { L, dotAt, draw, RED, BGC } from './topics-devre.js';
import { deckOf, tabs, choose, pick } from './topics-vam.js';
import { example } from './topics-guc.js';
import { U, F, sig, cnt, kapali, adiS, lambaPriz, prizler, sema, hot, yazi } from './tesisat.js';
import { bell, ZIL } from './topics-zil.js';

const fig = (s) => `<div class="figure ld-fig">${s}</div>`;
const BR = '#8a5a3a', BL = '#3a7fc4', EDGE = '#59646b', DARK = '#2c3033', HOT = '#d0473a';
const yg = (d) => line(d, '#3f9b4f', 8) + line(d, '#f2d13c', 3);

/* ===================== Sigorta ===================== */
const SIG = {
  nor: ['Normal', [['Geçen akım', '8 A'], ['Sigorta', '16 A'], ['Sonuç', 'Atmaz', 1]], 'Akım sigortanın değerinden küçük. Devre çalışır.'],
  yuk: ['Aşırı yük', [['Geçen akım', '8 + 8 + 8 = 24 A'], ['Sigorta', '16 A'], ['Sonuç', 'Bir süre sonra atar', 1]], 'Aynı hatta çok alet var. Sigortanın içindeki metal <b>ısınıp bükülür</b>, devreyi açar.'],
  kisa: ['Kısa devre', [['Geçen akım', 'Yüzlerce amper'], ['Sigorta', '16 A'], ['Sonuç', 'Hemen atar', 1]], 'Faz ile nötr birbirine değmiş. Sigortanın içindeki <b>bobin</b> devreyi anında açar.'],
};
function sigFig(k) {
  const xs = k === 'yuk' ? [170, 250, 330] : [330], son = xs.at(-1), Y = 128;
  const yol = (x) => `M36 ${F}H${x - 10}V${Y}M36 ${U}H${x + 10}V${Y}`;
  return sema(170, `<path d="${xs.map(yol).join('')}"/>${xs.slice(0, -1).map((x) => dotAt(x - 10, F) + dotAt(x + 10, U)).join('')}${k === 'kisa' ? `${hot(`M36 ${F}H190V${U}H36`)}${dotAt(190, F)}${dotAt(190, U)}${yazi(190, 96, 'Faz nötre', 16, 'middle', RED)}${yazi(190, 115, 'değmiş', 16, 'middle', RED)}` : ''}${xs.map((x) => `<rect x="${x - 26}" y="${Y}" width="52" height="30" rx="3" fill="${BGC}"/>${yazi(x, Y + 21, k === 'kisa' ? 'Alıcı' : '8 A')}`).join('')}`, `Sigortalı devre: ${SIG[k][0]}`, '16 A');
}
const brk = (s = 'B16') => pic(150, 130, `<rect x="46" y="6" width="58" height="118" rx="4" fill="#f4f6f7" stroke="${EDGE}" stroke-width="2.500"/><circle cx="75" cy="17" r="6" fill="#d7dcdf" stroke="${EDGE}" stroke-width="1.500"/><circle cx="75" cy="113" r="6" fill="#d7dcdf" stroke="${EDGE}" stroke-width="1.500"/>${t(75, 46, s, 'middle', 19)}<rect x="60" y="56" width="30" height="42" rx="3" fill="#c3c9cc"/><rect x="64" y="59" width="22" height="21" rx="3" fill="#2f5f8f"/>`, `Üzerinde ${s} yazan otomatik sigorta`);

/* ===================== Kaçak akım ve topraklama sahnesi ===================== */
// m: norm | kacak | toprakli | topraksiz
const person = (x, c, arm) => `<circle cx="${x}" cy="88" r="11" fill="${c}"/><path d="M${x} 102V136M${x} 136L${x - 9} 170M${x} 136L${x + 9} 170${arm ? `M${x} 110L264 118` : `M${x} 110L${x - 13} 130`}M${x} 110L${x + 12} 130" stroke="${c}" stroke-width="8"/>`;
// Çarpılma animasyonu durmadan sürer. Yalnız Topraksız resminde
const SAR = 'repeatCount="indefinite"';
const bolt = (x, y, s, on) => `<path d="M${x} ${y}l${6 * s} 9h${-5 * s}l${5 * s} 10" stroke="#e08a00" stroke-width="5"/><path d="M${x} ${y}l${6 * s} 9h${-5 * s}l${5 * s} 10" stroke="#ffd83a" stroke-width="2.5"/>`.replace(/^/, `<g opacity="${on}"><animate attributeName="opacity" values="${on};${1 - on}" calcMode="discrete" dur=".8s" ${SAR}/>`) + '</g>';
const carp = (f) => `<g>
  <g><animateTransform attributeName="transform" type="translate" values="0 0;2 0;-1.5 1;1.5 -1;0 0" dur=".18s" ${SAR}/>${line('M288 79L282 70M293 76L291 65M299 76L301 65M304 79L310 70', HOT, 3)}${person(296, HOT, 1)}</g>
  ${bolt(272, 90, 1, 1)}${bolt(312, 84, -1, 0)}${bolt(270, 134, 1, 0)}${bolt(314, 142, -1, 1)}
  ${[0, 0.25, 0.5].map((b) => `<circle r="4" fill="#ffd83a" stroke="#e08a00" stroke-width="1.5"><animateMotion path="M264 118L296 110V136L287 170L284 204" dur=".75s" begin="-${b}s" ${SAR}/></circle>`).join('')}
  ${line('M284 182V206M277 198L284 207L291 198', HOT, 3.5)}${t(268, 204, f, 'end', 15)}</g>`;
const oynar = () => !matchMedia('(prefers-reduced-motion: reduce)').matches;
// soru: kaçak var ama röle henüz atmamış, adı da gizli
function scene(m, a = '5 A', b = '5 A', f = '', can = 0, soru = 0) {
  const leak = m !== 'norm', rcd = m === 'norm' || m === 'kacak', shock = m === 'kacak' || m === 'topraksiz';
  return pic(320, 226, `<rect x="0" y="172" width="320" height="54" fill="#c8ac6a"/>${line('M0 172H320', '#8a744a', 3)}
    ${line('M-4 92H198', BR, 6)}${line('M-4 132H198', BL, 6)}
    ${rcd ? `<rect x="60" y="58" width="58" height="104" rx="5" fill="#f4f6f7" stroke="${EDGE}" stroke-width="2.500"/><rect x="76" y="72" width="26" height="34" rx="3" fill="#c3c9cc"/><rect x="79" y="${m === 'kacak' && !soru ? 88 : 75}" width="20" height="16" rx="3" fill="${m === 'kacak' && !soru ? HOT : '#2f5f8f'}"></rect><circle cx="89" cy="122" r="8" fill="#f2d13c" stroke="${EDGE}" stroke-width="2"/>${t(89, 127, 'T', 'middle', 13)}${t(89, 151, '30 mA', 'middle', 14)}${t(89, 44, soru ? '?' : 'Kaçak akım', 'middle', soru ? 20 : 14)}${t(156, 82, `${a} →`)}${t(156, 154, `← ${b}`)}` : `${t(60, 82, 'Faz')}${t(60, 154, 'Nötr')}`}
    <rect x="196" y="72" width="68" height="100" rx="5" fill="${m === 'topraksiz' ? '#f3c9c4' : '#f4f6f7'}" stroke="${leak ? HOT : EDGE}" stroke-width="${leak ? 4 : 2.5}"></rect><circle cx="230" cy="126" r="23" fill="#cfe3f2" stroke="${EDGE}" stroke-width="3"/><path d="M206 84H220" stroke="${EDGE}" stroke-width="4"/><circle cx="250" cy="84" r="4" fill="${EDGE}"/>
    ${m === 'toprakli' ? `${yg('M196 156H150V196')}${line('M150 176V218', '#7d8589', 8)}${line('M182 144H136V162M129 154L136 163L143 154', HOT, 3)}${t(140, 214, 'Toprak', 'end')}` : ''}
    ${can ? carp(f || 'Akım') : person(296, shock ? HOT : DARK, leak)}${shock && !can ? `${line('M284 182V206M277 198L284 207L291 198', HOT, 3.5)}${t(272, 204, f || 'Akım', 'end', 15)}` : ''}${m === 'topraksiz' ? t(230, 60, '230 V', 'middle', 16).replace(INK, HOT) : ''}${m === 'toprakli' ? t(230, 60, '0 V’a yakın', 'middle', 14) : ''}`, { norm: 'Giden ve dönen akım eşit, röle devrede', kacak: `Akımın bir bölümü insandan toprağa geçiyor${soru ? '' : ', röle atmış'}`, toprakli: 'Topraklı makinede kaçak akım toprak hattından geçiyor', topraksiz: 'Topraksız makinenin gövdesinde 230 V var, dokunan çarpılıyor' }[m]);
}
// [giden A, fark mA]
const LEAK = [[5, 30], [5, 5], [8, 40], [2, 0], [10, 50], [3, 8], [6, 100], [4, 35]];
const back = ([a, d]) => num(+(a - d / 1000).toFixed(3), 5);
const trips = ([, d]) => d >= 30;
const leakQ = () => { const r = pick(LEAK); return [`Fazdan ${r[0]} A gidiyor, nötrden ${back(r)} A dönüyor. 30 mA’lik kaçak akım rölesi ne yapar?`, trips(r) ? 'Atar' : 'Atmaz', [trips(r) ? 'Atmaz' : 'Atar'], `Fark ${num(r[1] / 1000)} A = ${r[1]} mA. ${trips(r) ? '30 mA’e ulaştı.' : '30 mA’den çok küçük.'}`]; };
// [olay, koruyan, neden]
const EV = [
  ['Aynı prize ısıtıcı, ütü ve su ısıtıcı takıldı.', 'Sigorta', 'Akım hattın değerini aşar, sigorta atar.'],
  ['Kablonun yalıtkanı ezildi, faz nötre değdi.', 'Sigorta', 'Kısa devrede akım çok büyür, sigorta hemen atar.'],
  ['Biri faza dokundu, akım vücudundan toprağa geçiyor.', 'Kaçak akım rölesi', 'Dönen akım azalır, röle farkı görüp devreyi keser. Sigorta bu küçük akımı fark etmez.'],
  ['Duvarda nemlenen kablodan toprağa az akım sızıyor.', 'Kaçak akım rölesi', 'Sigorta için çok küçük bir akımdır. Röle aradaki farkı görür.'],
  ['Çamaşır makinesinin metal gövdesine faz değdi.', 'Topraklama ve röle', 'Akım toprak hattından geçer, gövdede tehlikeli gerilim kalmaz. Röle de devreyi keser.'],
  ['Biri faz ile nötrü aynı anda tuttu.', 'Hiçbiri', 'Giden ve dönen akım eşittir, röle fark göremez. Akım sigorta için de küçüktür. Bu yüzden <b>önce enerjiyi kes</b>.'],
];
const evQ = (i) => () => { const [o, w, x] = EV[i]; return [`${o} Hangisi korur?`, w, ['Sigorta', 'Kaçak akım rölesi', 'Topraklama ve röle', 'Hiçbiri'].filter((y) => y !== w), x.replace(/<[^>]+>/g, '')]; };
const pNext = deckOf(() => [
  ...Array(4).fill(leakQ), ...EV.map((_, i) => evQ(i)),
  () => ['Bu sigortanın değeri kaç amperdir?', '16 A', ['1,6 A', '160 A', '230 A'], 'Sayı, sürekli taşıyabileceği akımı gösterir.', brk('B16')],
  () => ['Motor hattında hangi sigorta kullanılır?', 'C16', ['B16'], 'C tipi, motorun kalkış akımında hemen atmaz.'],
  () => ['Devreye ne olmuş?', 'Kısa devre', ['Aşırı yük', 'Normal çalışma'], 'Faz ile nötr arada alıcı olmadan birleşmiş.', sigFig('kisa').replace('Faz nötre', '').replace('değmiş', '')],
  () => ['İnsanı korumak için kaç mA’lik röle seçilir?', '30 mA', ['300 mA', '3 A', '16 A'], '300 mA’lik röle yangına karşı korur.'],
  () => ['Rölenin üzerindeki T düğmesi ne işe yarar?', 'Rölenin çalıştığını denetler', ['Akımı ayarlar', 'Toprağı bağlar', 'Sigortayı sıfırlar'], 'Basınca röle atmalıdır. Atmıyorsa bozuktur.', scene('norm')],
  () => ['Toprak hattının rengi nedir?', 'Sarı-yeşil', ['Mavi', 'Kahverengi', 'Siyah'], 'Sarı-yeşil başka iş için kullanılmaz.'],
  () => ['Röle sürekli atıyor. Ne yapılır?', 'Kaçak yapan alet ya da hat bulunur', ['Röle iptal edilir', 'Daha büyük sigorta takılır'], 'Aletleri prizden çek, tek tek tak. Hangisinde atıyorsa kaçak ondadır.'],
]);
export const PROTECT_TOPIC = {
  id: 'koruma', title: 'Sigorta, Kaçak Akım ve Topraklama', short: 'Hangisi neyi korur?',
  html: tabs([['sig', 'Sigorta'], ['kac', 'Kaçak'], ['top', 'Toprak'], ['han', 'Seç'], ['soru', 'Alıştırma']], 'kr'),
  mount: (el) => {
    choose($('#krsig', el), [['k', Object.entries(SIG).map(([k, v]) => [k, v[0]])]], ([k], c) => `<p><b>Sigorta</b>, akım çok büyüyünce devreyi açar. Faza <b>seri</b> bağlanır.</p>${c(0)}${fig(sigFig(k))}<p class="small muted">R faz, Mp nötr ucudur. Kutular alıcılardır.</p>${rows(SIG[k][1])}<p>${SIG[k][2]}</p>`);
    $('#krsig', el).insertAdjacentHTML('afterend', `<h3>Üzerindeki yazı</h3><div class="bj-two ld-tools"><figure>${brk('B16')}<figcaption><b>B tipi</b>Lamba ve priz hattı</figcaption></figure><figure>${brk('C16')}<figcaption><b>C tipi</b>Motorlu aletler. Kalkışta hemen atmaz</figcaption></figure></div>${rows([['Aydınlatma hattı', '10 A'], ['Priz hattı', '16 A'], ['Ana sigorta', '25 A ve üstü']])}<div class="warn"><b>Sigorta seni çarpılmaktan korumaz</b>İnsan için 0,03 A bile tehlikelidir. Sigorta 16 A’e kadar atmaz.</div>`);
    choose($('#krkac', el), [['k', [['norm', 'Kaçak yok'], ['kacak', 'Kaçak var']]]], ([k], c) => { const l = k === 'kacak'; return `<p><b>Kaçak akım rölesi</b>, giden akımla dönen akımı karşılaştırır. Fark varsa devreyi keser.</p>${c(0)}${fig(scene(k, '5 A', l ? '4,97 A' : '5 A', '30 mA'))}${rows([['Giden', '5 A'], ['Dönen', l ? '4,97 A' : '5 A'], ['Fark', l ? '0,03 A = 30 mA' : '0'], ['Röle', l ? 'Atar' : 'Atmaz', 1]])}<p>${l ? 'Eksik akım <b>insandan toprağa</b> geçiyor. Röle saniyenin çok küçük bir bölümünde devreyi keser.' : 'Giden akımın hepsi nötrden dönüyor.'}</p>`; });
    $('#krkac', el).insertAdjacentHTML('afterend', `${rows([['30 mA', 'İnsanı korur'], ['300 mA', 'Yangına karşı korur']])}<div class="note"><b>T düğmesi</b>Ayda bir bas. Röle atmalıdır. Atmıyorsa bozuktur, değiştirilir.</div><h3>Hesapla</h3><div id="krhes"></div>`);
    example($('#krhes', el), LEAK[2], () => pick(LEAK), (r, o) => `<p>Röle 30 mA. Atar mı?</p>${rows([['Giden', `${r[0]} A`], ['Dönen', `${back(r)} A`], ...(o ? [['Fark', `${num(r[1] / 1000)} A = ${r[1]} mA`], ['Röle', trips(r) ? 'Atar' : 'Atmaz', 1]] : [])])}`);
    choose($('#krtop', el), [['k', [['toprakli', 'Topraklı'], ['topraksiz', 'Topraksız']]]], ([k], c) => { const g = k === 'toprakli'; return `<p>Makinenin içinde bir kablo soyulmuş, faz <b>metal gövdeye</b> değiyor.</p>${c(0)}${fig(scene(k, '', '', '', !g && oynar()))}${rows([['Gövdede', g ? '0 V’a yakın' : '230 V'], ['Akımın yolu', g ? 'Toprak hattı' : 'Dokunan insan'], ['Sonuç', g ? 'Korur' : 'Çarpar', 1]])}<p>${g ? 'Akım kolay yoldan, <b>toprak hattından</b> geçer. Sigorta ya da kaçak akım rölesi devreyi keser.' : 'Makine çalışmaya devam edebilir. Tehlike <b>dokununca</b> anlaşılır. Kaçak akım rölesi de yoksa akım <b>kesilmez</b>, çarpılma sürer.'}</p>`; });
    $('#krtop', el).insertAdjacentHTML('afterend', `<h3>Topraklama nedir?</h3><p>Aletin metal gövdesi <b>sarı-yeşil</b> kabloyla topraktaki metal çubuğa bağlanır.</p><div class="warn"><b>Toprak ucunu nötre bağlama</b>Nötr koparsa bütün metal gövdelere 230 V gelebilir.</div>`);
    example($('#krhan', el), EV[2], () => pick(EV), ([o, w, x], s) => `<p class="q-text">${o}</p><p>Hangisi korur: sigorta, kaçak akım rölesi, topraklama?</p>${s ? `${rows([['Koruyan', w, 1]])}<p>${x}</p>` : ''}`);
    mountMcq($('#krsoru', el), pNext); mountTabs(el);
  },
};

/* ===================== Tesisat Şeması ===================== */
// Kapalı şema sembolleri; bağlantı (x, y) noktasına yukarıdan gelir
// Anahtar: daire ve ucu kırık kol. a: sağ 1, sol -1; b: yukarı -1, aşağı 1
const arm = (x, y, a, b) => `M${x + 7 * a} ${y + 10 + 7 * b}l${10 * a} ${13 * b}l${8 * a} ${-8 * b}`;
const ball = (x, y) => `<circle cx="${x}" cy="${y + 10}" r="10" fill="${BGC}"/>`;
const SY = {
  adi: ['Adi anahtar', 'Bir lambayı yakar', (x, y) => `<path d="${arm(x, y, 1, -1)}"/>${ball(x, y)}`],
  kom: ['Komütatör', 'İki lambayı ayrı yakar', (x, y) => `<path d="${arm(x, y, 1, -1)}${arm(x, y, -1, -1)}"/>${ball(x, y)}`],
  vav: ['Vaviyen', 'İki yerden yakar', (x, y) => `<path d="${arm(x, y, 1, -1)}${arm(x, y, -1, 1)}"/>${ball(x, y)}`],
  lam: ['Lamba', 'Işık verir', (x, y) => `<path d="M${x} ${y}V${y + 12}M${x - 10} ${y + 2}l20 20M${x + 10} ${y + 2}l-20 20" stroke-width="3.500"/>`],
  pri: ['Priz', 'Topraksız', (x, y) => `<path d="M${x - 14} ${y + 14}a14 14 0 0 1 28 0"/>`],
  top: ['Topraklı priz', 'Üstünde çizgi var', (x, y) => `<path d="M${x - 14} ${y + 14}a14 14 0 0 1 28 0M${x - 13} ${y}H${x + 13}"/>`],
  but: ['Buton', 'Zil ya da kapı için', (x, y) => `<circle cx="${x}" cy="${y + 10}" r="10" fill="${BGC}"/><circle cx="${x}" cy="${y + 10}" r="3.500" fill="currentColor"/>`],
  zil: ['Zil', 'Yarım daire', (x, y) => `<path d="M${x - 14} ${y + 14}a14 14 0 0 1 28 0Z" fill="${BGC}"/>`],
  bua: ['Buat', 'Ekler burada yapılır', (x, y) => `<circle cx="${x}" cy="${y}" r="5" fill="currentColor" stroke="none"/>`],
  sig: ['Sigorta', 'Hattı korur', (x, y) => sig(x, y)],
};
const symBox = (k) => svg('0 0 120 80', k === 'bua' || k === 'sig' ? `<path d="M14 40H106"/>${SY[k][2](60, 40)}` : `<path d="M60 4V34"/>${SY[k][2](60, 34)}`, ` style="max-width:130px" role="img" aria-label="Sembol"`);
const symGrid = `<div class="bj-two">${Object.keys(SY).map((k) => `<figure>${symBox(k)}<figcaption><b>${SY[k][0]}</b><small>${SY[k][1]}</small></figcaption></figure>`).join('')}</div>`;
const CIR = {
  lamba: { n: 'Lamba', r: [['Buat – anahtar', '2 tel: faz, dönüş'], ['Buat – lamba', '2 tel: dönüş, nötr']], x: 'Faz anahtardan geçer. <b>Nötr anahtara gitmez</b>, doğrudan lambaya gider.' },
  priz: { n: 'Priz', r: [['Her hat', '3 tel: faz, nötr, toprak']], x: 'Prizler birbirine <b>paralel</b> bağlanır. Birinin fişi çekilince öbürü çalışır.' },
  ikisi: { n: 'Lamba ve priz', r: [['Buat – anahtar', '2 tel: faz, dönüş'], ['Buat – buat', '3 tel: faz, nötr, dönüş'], ['Buat – priz', '2 tel: faz, nötr'], ['Buat – lamba', '2 tel: dönüş, nötr']], x: 'Priz fazı <b>anahtardan önce</b> alır, lamba sönükken de çalışır. Topraklı prize bir de toprak teli gider.' },
  zil: { n: 'Zil', r: [['Buat – buton', '2 tel'], ['Buat – zil', '2 tel']], x: 'Zayıf akım hattı kapalı şemada <b>kesik çizgiyle</b> çizilir.' },
};
const openFig = (k) => (k === 'priz' ? prizler() : k === 'ikisi' ? lambaPriz() : k === 'zil' ? bell(ZIL.bir, '') : adiS(0, 1));
// [x, sembol, ad, inen hattın kesiti, tel sayısı]; hat: yatay parçaların [kesiti, tel sayısı]
const KAP = {
  lamba: ['10 A', [[205, 'adi', 'S1', '1,5', 2], [356, 'lam', 'L1', '', 2]], { hat: [['2,5', 2], ['1,5', 2]] }],
  priz: ['16 A', [[205, 'top', 'Priz 1', '2,5', 3], [356, 'top', 'Priz 2', '', 3]], { hat: [['2,5', 3], ['2,5', 3]] }],
  ikisi: ['6 A', [[172, 'adi', 'S1', '1,5', 2], [274, 'pri', 'Priz', '2,5', 2], [376, 'lam', 'L1', '', 2]], { hat: [['2,5', 2], ['2,5', 3], ['1,5', 2]] }],
  zil: ['', [[205, 'but', 'B1', '', 2], [356, 'zil', 'Z1', '', 2]], { hat: [['', 2], ['', 2]], kesik: 1, trafo: 1 }],
};
const closedFig = (k) => kapali(`${CIR[k].n} devresinin kapalı şeması`, KAP[k][0], KAP[k][1], SY, KAP[k][2]);
// Buat ile eleman arasında kaç tel var: [sembol, ad, sayı, teller]
const WIRE = [['adi', 'Adi anahtar', 2, 'Faz ve dönüş'], ['lam', 'Lamba', 2, 'Dönüş ve nötr'], ['top', 'Topraklı priz', 3, 'Faz, nötr ve toprak'], ['kom', 'Komütatör', 3, 'Faz ve iki dönüş'], ['vav', 'Vaviyen', 3, 'Bir ortak, iki ara tel'], ['but', 'Zil butonu', 2, 'Gidiş ve dönüş'], ['zil', 'Zil', 2, 'Gidiş ve dönüş']];
const wireFig = ([k, n], c) => draw(`<path d="M40 60H160V128"${k === 'but' || k === 'zil' ? ' stroke-dasharray="12 5 2 5"' : ''}/>${SY.bua[2](160, 60)}${SY[k][2](160, 128)}${c ? cnt(160, 98, c, 1) : L(176, 102, '?', 'start', RED)}${L(160, 36, 'Buat')}`, `Buat ile ${n.toLocaleLowerCase('tr')} arasındaki hat`);
const wireQ = (i) => () => { const w = WIRE[i]; return ['Soru işaretli hattan kaç tel geçer?', `${w[2]}`, [1, 2, 3, 4].filter((x) => x !== w[2]).map(String), `${w[1]}: ${w[3].toLocaleLowerCase('tr')}.`, wireFig(w)]; };
const symQ = (k, o) => () => ['Bu sembol hangi elemanındır?', SY[k][0], o.map((x) => SY[x][0]), { adi: 'Dairenin bir yanında tek kol var.', kom: 'Aynı yönde iki kol var: iki lamba.', vav: 'Kollar karşılıklı: iki ayrı yer.', lam: 'Kalın çarpı işareti.', pri: 'Yarım daire, üstünde çizgi yok.', top: 'Yarım dairenin üstündeki çizgi toprağı gösterir.', bua: 'Hattın üzerinde dolu nokta.', but: 'Daire içinde nokta.' }[k], symBox(k)];
const sNext = deckOf(() => [
  ...WIRE.map((_, i) => wireQ(i)), symQ('adi', ['kom', 'vav', 'but']), symQ('kom', ['adi', 'vav', 'top']), symQ('vav', ['adi', 'kom', 'bua']), symQ('top', ['pri', 'zil', 'lam']), symQ('pri', ['top', 'lam', 'but']), symQ('lam', ['bua', 'but', 'sig']), symQ('bua', ['lam', 'but', 'sig']), symQ('but', ['bua', 'lam', 'adi']),
  () => ['Bu hangi şemadır?', 'Kapalı şema', ['Açık şema'], 'Teller tek çizgiyle gösterilmiş, sayısı üzerine işaretlenmiş.', closedFig('lamba')],
  () => ['Bu hangi şemadır?', 'Açık şema', ['Kapalı şema'], 'Her tel ayrı çizilmiş.', openFig('lamba')],
  () => ['Anahtar hangi teli keser?', 'Fazı', ['Nötrü', 'Toprağı'], 'Nötr kesilirse lamba söner ama duyda faz kalır.'],
  () => ['Kapalı şemada kesik çizgi neyi gösterir?', 'Zayıf akım hattını', ['Kopuk kabloyu', 'Toprak hattını', 'Priz hattını'], 'Zil ve diyafon hatları böyle çizilir.', closedFig('zil')],
]);
export const PLAN_TOPIC = {
  id: 'tesisat-semasi', title: 'Tesisat Şeması', short: 'Semboller, açık ve kapalı şema',
  html: tabs([['sem', 'Sembol', `<p>Kapalı şemada kullanılan semboller:</p>${symGrid}`], ['iki', 'Şema'], ['say', 'Tel say'], ['soru', 'Alıştırma']], 'ts'),
  mount: (el) => {
    choose($('#tsiki', el), [['k', Object.entries(CIR).map(([k, v]) => [k, v.n])]], ([k], c) => `${c(0)}<h3>Açık şema</h3><p>Her tel ayrı çizilir. Bağlantıyı buna bakarak yaparsın.</p>${fig(openFig(k))}<p class="small muted">R faz, Mp nötr${k === 'priz' ? ', PE toprak' : ''} ucudur.${k === 'zil' ? '' : ' Büyük daire buatı, nokta eki gösterir.'}</p><h3>Kapalı şema</h3><p>Tellerin hepsi <b>tek çizgidir</b>. Kablonun geçtiği yolu gösterir.</p>${fig(closedFig(k))}${rows([...CIR[k].r, ...(k === 'zil' ? [] : [...(k === 'priz' ? [] : ['1,5']), '2,5'].map((m) => [`${m} NV(NYA)`, `${m} mm² tek damarlı bakır tel`]).concat([['14 PVC', '14 mm’lik plastik boru']]))])}<p>${CIR[k].x}</p>${k === 'ikisi' ? '<div class="note"><b>Bu küçük bir örnektir</b>Bu yüzden sigortası 6 A. Evde lamba ile priz ayrı linyelere bağlanır: lamba linyesinin sigortası 10 A, priz linyesininki 16 A’dir.</div>' : ''}`);
    $('#tsiki', el).insertAdjacentHTML('afterend', '<div class="note"><b>Tel sayısı</b>Hattın üzerindeki her eğik çizgi bir teli gösterir. Üç çizgi varsa o borudan üç tel geçer.</div>');
    example($('#tssay', el), WIRE[0], () => pick(WIRE), (w, o) => `<p>Buat ile ${w[1].toLocaleLowerCase('tr')} arasında kaç tel var?</p>${fig(wireFig(w, o ? w[2] : 0))}${o ? rows([['Tel sayısı', `${w[2]}`, 1], ['Teller', w[3]]]) : ''}`);
    $('#tssay', el).insertAdjacentHTML('afterend', '<p class="small muted" style="margin-top:12px">Metal gövdeli armatüre bir de toprak teli gider.</p>');
    mountMcq($('#tssoru', el), sNext); mountTabs(el);
  },
};

// Test soruları da kullanır
export { scene, sigFig as guardFig, brk, SY, symBox, closedFig, openFig };
