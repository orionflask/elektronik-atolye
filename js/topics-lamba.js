// 5.3 Anahtarlı lamba devreleri: adi, komütatör, vaviyen, dimmer, impuls röle, LED armatür
import { $, $$ } from './util.js';
import { mountTabs, mountMcq } from './topics-b6.js';
import { chips, rows } from './topics-diode.js';
import { L, dotAt, RED, BGC } from './topics-devre.js';
import { deckOf, tabs, pick } from './topics-vam.js';
import { example } from './topics-guc.js';
import { pushB } from './topics-zil.js';
import { U, F, yazi, uc, hot, buat, anahtar, lamba, sema, tekLamba, adiS, komS, vavS } from './tesisat.js';

const YEL = '#ffc928';
// Dokunulan bölge
const hit = (n, x, y, w, h) => `<rect data-hit="${n}" x="${x}" y="${y}" width="${w}" height="${h}" rx="6" fill="transparent" stroke="none" style="cursor:pointer;pointer-events:all"/>`;
/* ---------- Devreler ---------- */
// fig(s, b): s anahtar durumları, b ise sonuç gösterilmez (soru)
const ekle = (s, h) => s.replace('</svg>', `${h}</svg>`);
const adi = (s, b) => ekle(adiS(s.S1, b), hit('S1', 146, 130, 68, 82));
const kom = (s, b) => ekle(komS(s, b), hit('S1', 84, 126, 65, 86) + hit('S2', 151, 126, 65, 86));
const vavOn = (s) => !!s.S1 === !!s.S2;
const vav = (s, b) => ekle(vavS(s, b, vavOn(s)), hit('S1', 106, 128, 72, 90) + hit('S2', 220, 128, 72, 90));
const DIM = { 0: ['Kapalı', 'Sönük'], 0.2: ['Az', 'Loş'], 0.5: ['Orta', 'Yarım parlak'], 1: ['Tam', 'Parlak'] };
const dim = (s, b) => tekLamba('Dimmerli lamba devresinin açık şeması', `<circle cx="180" cy="164" r="24" stroke-width="1.800"/>${uc(170, 164)}${uc(190, 164)}<path d="M170 178L190 150M190 150l-9 2M190 150l-1 9"/>${yazi(180, 208, 'Dimmer', 18)}`, +s.d, b);
// p: basılı buton, on: röle kontağı
function imp(s, b) {
  const x = { B1: 120, B2: 184 }[s.p], on = s.on && !b, p = s.p && !b, Y = 150;
  const bob = `M244 ${Y - 8}V98M266 ${Y - 8}V${U}`, lam = `V${F}H334V164H356`, m = `M36 ${U}H378V164H356`;
  return sema(222, `<path d="M36 ${F}H284V${Y}M110 ${F}V${Y}M174 ${F}V${Y}M130 ${Y}V98H244M194 ${Y}V98${bob}M304 ${Y}${lam}${m}"/>${on ? hot(`M36 ${F}H284V${Y}H304${lam}${m}`) : ''}${p ? hot(`M36 ${F}H${x - 10}V${Y}M${x + 10} ${Y}V98H244V${Y - 8}M266 ${Y - 8}V${U}H36`) : ''}
    ${[[110, F], [174, F], [194, 98], [266, U]].map((q) => dotAt(...q)).join('')}${pushB(120, Y, 'B1', s.p === 'B1')}${pushB(184, Y, 'B2', s.p === 'B2')}
    <rect x="224" y="120" width="92" height="70" rx="4" stroke-dasharray="6 5" stroke-width="1.800"/><rect x="236" y="${Y - 8}" width="38" height="22" fill="${p ? YEL : BGC}"/>${yazi(254, 184, 'Bobin', 14)}
    <path d="M284 ${Y}${s.on ? 'H304' : 'l17 11'}" stroke-width="3.500"${on ? ` stroke="${RED}"` : ''}/>${uc(284, Y)}${uc(304, Y)}${yazi(296, 184, 'K', 14)}${yazi(270, 210, 'İmpuls röle', 16)}${lamba(356, 164, 'L1', on ? 1 : 0)}${hit('B1', 92, 124, 56, 80)}${hit('B2', 156, 124, 56, 80)}`, 'İmpuls röleli lamba devresinin açık şeması');
}
function led(s, b) {
  const on = s.S1 && !b, a = `M36 ${F}H130V164`, c = `M150 164V${F}H232V112`, d = `M36 ${U}H266V112`, e = 'M290 126H352V134M352 152V160H290';
  return sema(214, `<path d="${a}${c}${d}${e}"/>${on ? hot(`${a}H150${c}${d}${e}`) : ''}${buat(140)}${anahtar(140, 164, 'S1', s.S1)}
    <rect x="208" y="112" width="82" height="62" rx="4" fill="${BGC}"/>${yazi(249, 138, 'LED')}${yazi(249, 158, 'sürücü')}${yazi(302, 118, '+')}${yazi(302, 178, '−')}${on ? `<circle cx="352" cy="143" r="28" fill="${YEL}" fill-opacity=".45" stroke="none"/>` : ''}<path d="M341 134H363L352 151Z" fill="${on ? YEL : BGC}"/><path d="M341 152H363M369 134l10 -7M371 144l10 -7"/>${yazi(352, 104, '24 V DC')}${yazi(352, 194, 'Armatür', 18)}${hit('S1', 106, 130, 68, 82)}`, 'LED sürücülü armatür devresinin açık şeması');
}
const yan = (v) => (v ? 'Yanar' : 'Yanmaz');
const CIR = {
  adi: { n: 'Adi', f: adi, s: { S1: 0 }, r: (s) => [['S1', s.S1 ? 'Kapalı, akım geçer' : 'Açık'], ['Lamba', yan(s.S1), 1]], x: 'Tek lamba, tek yer. Anahtar <b>fazı</b> keser, nötr doğrudan lambaya gider.', w: 'Oda, kiler' },
  kom: { n: 'Komütatör', f: kom, s: { S1: 1, S2: 0 }, r: (s) => [['L1', yan(s.S1), 1], ['L2', yan(s.S2), 1]], x: 'Bir kutuda iki anahtar. Faz ortaktır, her lambaya <b>ayrı dönüş teli</b> gider.', w: 'Avize, salon' },
  vav: { n: 'Vaviyen', f: vav, s: { S1: 0, S2: 1 }, r: (s) => [['Anahtarlar', vavOn(s) ? 'Aynı ara telde' : 'Farklı ara telde'], ['Lamba', yan(vavOn(s)), 1]], x: 'Bir lamba, iki yer. İkisi aynı ara teldeyse lamba yanar. <b>Hangisine bassan</b> durum değişir.', w: 'Merdiven, koridor, yatak odası' },
};
const OTH = {
  imp: { n: 'İmpuls röle', f: imp, s: { on: 0, p: '' }, r: (s) => [['Bobin', s.p ? 'Akım geçiyor' : 'Akım geçmiyor'], ['K kontağı', s.on ? 'Kapalı' : 'Açık'], ['Lamba', yan(s.on), 1]], x: 'Butona <b>kısa bir basış</b> rölenin kontağını değiştirir. Bir basış yakar, sonraki basış söndürür. İstediğin kadar buton paralel eklenir.', w: 'Apartman merdiveni, uzun koridor' },
  dim: { n: 'Dimmer', f: dim, s: { d: '0.5' }, r: (s) => [['Ayar', DIM[s.d][0]], ['Lamba', DIM[s.d][1], 1]], x: 'Lambanın <b>parlaklığını ayarlar</b>. Anahtar gibi faza seri bağlanır.', w: 'Yatak odası, salon', note: '<div class="warn"><b>Her LED lamba olmaz</b>Kutusunda “dimlenebilir” yazmalı. Yoksa titrer ya da bozulur.</div>' },
  led: { n: 'LED armatür', f: led, s: { S1: 1 }, r: (s) => [['Sürücü girişi', s.S1 ? '230 V AC' : '0 V'], ['Sürücü çıkışı', s.S1 ? '24 V DC' : '0 V'], ['Armatür', yan(s.S1), 1]], x: 'LED sürücü, 230 V AC’yi LED’e uygun <b>DC’ye</b> çevirir. Çıkışta <b>+ ve −</b> ucu vardır, ters bağlanırsa LED yanmaz.', w: 'Ofis, sınıf, mağaza', note: '<div class="note"><b>Sürücünün etiketine bak</b>Çıkış değeri armatürünkine uymalı. 24 V yalnız bir örnektir. Metal gövdeli armatüre toprak da bağlanır.</div>' },
};
// Devre seç, anahtara dokun
function play(box, S) {
  let k = Object.keys(S)[0], s = { ...S[k].s }, timer;
  const press = (n) => {
    clearTimeout(timer);
    if (k === 'imp') { s = { on: s.on ? 0 : 1, p: n }; timer = setTimeout(() => { if (box.isConnected) { s.p = ''; go(); } }, 900); } else if (n[0] === 'd') s = { d: n.slice(1) }; else s[n] = s[n] ? 0 : 1;
    go(n);
  };
  const go = () => {
    const C = S[k], foc = box.contains(document.activeElement) && document.activeElement.dataset, fk = foc && (foc.k ? `[data-k="${foc.k}"]` : foc.s ? `[data-s="${foc.s}"]` : '');
    const b = k === 'dim' ? Object.entries(DIM).sort((x, y) => x[0] - y[0]).map(([v, d]) => ['d' + v, d[0]]) : k === 'imp' ? [['B1', 'B1’e bas'], ['B2', 'B2’ye bas']] : Object.keys(C.s).map((n) => [n, `${n}’${n === 'S1' ? 'e' : 'ye'} bas`]);
    box.innerHTML = `${chips('k', Object.entries(S).map(([a, v]) => [a, v.n]), k)}<div class="figure ld-fig">${C.f(s)}</div>
      <p class="small muted">R faz, Mp nötr ucudur.${k === 'imp' ? '' : ' Büyük daire buatı gösterir.'}</p>
      <p style="margin-bottom:6px"><b>${k === 'dim' ? 'Dimmeri çevir:' : 'Anahtara dokun:'.replace('Anahtara', k === 'imp' ? 'Butona' : 'Anahtara')}</b></p>${chips('s', b, k === 'dim' ? 'd' + s.d : k === 'imp' ? s.p : '')}
      ${rows(C.r(s))}<p>${C.x}</p>${rows([['Nerede', C.w]])}${C.note || ''}`;
    $$('[data-k]', box).forEach((e) => e.addEventListener('click', () => { clearTimeout(timer); k = e.dataset.k; s = { ...S[k].s }; go(); }));
    $$('[data-s]', box).forEach((e) => e.addEventListener('click', () => press(e.dataset.s)));
    $$('[data-hit]', box).forEach((e) => e.addEventListener('click', () => press(e.dataset.hit)));
    if (fk) $(fk, box)?.focus({ preventScroll: true });
  };
  go();
}

/* ---------- Arıza ---------- */
// [devre, belirti, arıza, neden]
const FAULT = [
  ['Adi anahtar', 'Lamba sönük ama duyda hâlâ faz var.', 'Nötr anahtara bağlanmış', 'Anahtar nötrü kesiyor. Lamba söner ama duy elektrikli kalır. Anahtara faz bağlanmalı.'],
  ['Adi anahtar', 'Anahtara basar basmaz sigorta atıyor.', 'Dönüş teli nötre değiyor', 'Anahtar kapanınca faz, lambadan geçmeden nötre ulaşıyor: kısa devre.'],
  ['Komütatör', 'Hangi tuşa basılsa iki lamba birden yanıyor.', 'İki dönüş teli birbirine değiyor', 'Faz bir tuştan geçip iki dönüş teline de gidiyor.'],
  ['Vaviyen', 'S2, yalnız S1 bir konumdayken çalışıyor.', 'Ara tellerden biri kopuk', 'S1 kopuk teldeyken S2 ne yapsa lamba yanmaz.'],
  ['İmpuls röle', 'B1 lambayı yakıyor, B2 hiçbir şey yapmıyor.', 'B2 butonu ya da kablosu', 'B1 çalıştığına göre röle ve lamba sağlam.'],
  ['İmpuls röle', 'Butona basınca röle “tık” ediyor, lamba hiç yanmıyor.', 'Lamba ya da kontak hattı', 'Röle çekiyor, yani buton ve bobin sağlam.'],
  ['Dimmer', 'Işık kısılınca LED lamba titriyor.', 'Lamba dimmere uygun değil', 'Üzerinde “dimlenebilir” yazan lamba takılmalı.'],
  ['LED armatür', 'Armatür yanmıyor. Sürücünün girişi 230 V, çıkışı 0 V.', 'LED sürücü bozuk', 'Girişe gerilim geliyor ama çıkıştan bir şey çıkmıyor.'],
];
const faultQ = (i) => () => { const [c, b, a, w] = FAULT[i]; return [`${c}: ${b} Arıza nedir?`, a, FAULT.filter((_, k) => k !== i).map((x) => x[2]).sort(() => Math.random() - 0.5).slice(0, 3), w]; };
// Hangi anahtar
const USE = [['Merdivenin lambası hem alttan hem üstten yanacak.', 'Vaviyen', 'İki yerden kumanda: vaviyen.'], ['Avizedeki iki lamba grubu ayrı ayrı yanacak.', 'Komütatör', 'Bir yerden iki lamba grubu: komütatör.'], ['Kilerdeki tek lamba kapının yanından yanacak.', 'Adi anahtar', 'Bir lamba, bir yer: adi anahtar.'], ['Beş katlı binanın merdiven ışığı her kattan yanacak.', 'İmpuls röle', 'İkiden çok yer var. Her kata bir buton konur.'], ['Yatak odasında ışık kısılacak.', 'Dimmer', 'Parlaklığı dimmer ayarlar.']];
const useQ = (i) => () => [`${USE[i][0]} Hangisi kullanılır?`, USE[i][1], USE.filter((_, k) => k !== i).map((x) => x[1]).sort(() => Math.random() - 0.5).slice(0, 3), USE[i][2]];
const vavQ = () => { const s = { S1: pick([0, 1]), S2: pick([0, 1]) }, o = vavOn(s); return ['Bu durumda lamba yanar mı?', yan(o), [yan(!o)], o ? 'İki anahtar aynı ara telde, yol tamam.' : 'Anahtarlar farklı ara telde, yol kesik.', vav(s, 1)]; };
const komQ = () => { const s = pick([[1, 0], [0, 1], [1, 1], [0, 0]]), n = ([a, b]) => (a && b ? 'İkisi de' : a ? 'Yalnız L1' : b ? 'Yalnız L2' : 'Hiçbiri'); return ['Hangi lamba yanar?', n(s), ['İkisi de', 'Yalnız L1', 'Yalnız L2', 'Hiçbiri'].filter((x) => x !== n(s)), 'S1, L1’i; S2, L2’yi yakar.', kom({ S1: s[0], S2: s[1] }, 1)]; };
const impQ = () => { const n = pick([2, 3, 4, 5, 6]), o = n % 2 === 1; return [`Lamba sönük. Butonlara toplam ${n} kez basıldı. Lamba yanar mı?`, yan(o), [yan(!o)], `Her basış durumu değiştirir. ${n} ${o ? 'tek' : 'çift'} sayı, lamba ${o ? 'yanar' : 'yine sönüktür'}.`, imp({ on: 0, p: '' }, 1)]; };
const nNext = deckOf(() => [
  vavQ, vavQ, vavQ, komQ, komQ, impQ, impQ, ...USE.map((_, i) => useQ(i)), ...FAULT.map((_, i) => faultQ(i)),
  () => ['Lamba yanıyor. S2’ye basılırsa ne olur?', 'Söner', ['Yanmaya devam eder', 'Daha parlak yanar'], 'S2 öbür ara tele geçer, yol kesilir.', vav({ S1: 1, S2: 1 })],
  () => ['LED sürücü ne yapar?', 'AC’yi LED’e uygun DC’ye çevirir', ['DC’yi AC’ye çevirir', 'Lambayı iki yerden yakar', 'Akımı toprağa verir'], 'LED, doğru akımla çalışır.', led({ S1: 0 }, 1)],
  () => ['İmpuls röleye üçüncü buton nasıl eklenir?', 'Öbür butonlara paralel', ['Öbür butonlara seri', 'Lambaya paralel', 'Lambaya seri'], 'Hangi butona basılsa bobine akım gitmelidir.', imp({ on: 0, p: '' }, 1)],
]);
export const LIGHT_TOPIC = {
  id: 'anahtarli-lamba', title: 'Anahtarlı Lamba Devreleri', short: 'Adi, komütatör, vaviyen, impuls röle, dimmer, LED',
  html: tabs([['ana', 'Anahtar'], ['dig', 'Diğer'], ['ari', 'Arıza'], ['soru', 'Alıştırma']], 'al'),
  mount: (el) => {
    play($('#alana', el), CIR);
    $('#alana', el).insertAdjacentHTML('afterend', '<div class="warn"><b>Bağlamadan önce</b>Sigortayı indir, kontrol kalemiyle gerilim olmadığına bak.</div>');
    play($('#aldig', el), OTH);
    example($('#alari', el), FAULT[3], () => pick(FAULT), ([c, b, a, w], o) => `<p><b>${c}</b></p><p class="q-text">${b}</p><p>Arıza ne olabilir?</p>${o ? `${rows([['Arıza', a, 1]])}<p>${w}</p>` : ''}`);
    mountMcq($('#alsoru', el), nNext); mountTabs(el);
  },
};

// Test soruları da kullanır
export { adi, kom, vav, dim, imp, led };
