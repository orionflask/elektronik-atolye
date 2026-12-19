// 5.3 Anahtarlı lamba devreleri: adi, komütatör, vaviyen, dimmer, impuls röle, LED armatür
import { $, $$ } from './util.js';
import { svg, mountTabs, mountMcq } from './topics-b6.js';
import { chips, rows } from './topics-diode.js';
import { L, dotAt, sw, fuse, lamp, RED, BGC } from './topics-devre.js';
import { deckOf, tabs, pick } from './topics-vam.js';
import { example } from './topics-guc.js';
import { btn } from './topics-zil.js';

const YEL = '#ffc928';
const hot = (d) => `<path d="${d}" stroke="${RED}" stroke-width="4.500"/>`;
// Dokunulan bölge
const hit = (n, x, y, w, h) => `<rect data-hit="${n}" x="${x}" y="${y}" width="${w}" height="${h}" rx="6" fill="transparent" stroke="none" style="cursor:pointer;pointer-events:all"/>`;
const frame = (b, n, f = 1) => svg('0 0 320 214', `${b}${f ? fuse(58) + L(58, 22, '10 A') : ''}${L(4, 46, 'L', 'start')}${L(4, 202, 'N', 'start')}`, ` role="img" aria-label="${n}"`);
const knob = (x, y) => `<circle cx="${x}" cy="${y}" r="3.500" fill="${BGC}"/>`;

/* ---------- Devreler ---------- */
// fig(s, b): s anahtar durumları, b ise sonuç gösterilmez (soru)
const single = (mid, v, b, n) => frame(`<path d="M22 40H190V196H22"/>${v && !b ? hot('M22 40H190V196H22') : ''}${mid}${lamp(190, 148, 'L1', b ? 0 : v)}`, n);
const adi = (s, b) => single(sw(190, 90, 'S1', s.S1) + hit('S1', 160, 64, 64, 52), s.S1 ? 1 : 0, b, 'Adi anahtarlı lamba devresi');
function kom(s, b) {
  const one = (n, x, l) => (s[n] && !b ? hot(`M22 40H194V68H${x}V196H22`) : '') + '';
  return frame(`<path d="M22 40H194V68M144 196V68H248V196H22"/>${one('S1', 144)}${one('S2', 248)}${dotAt(194, 68)}${dotAt(144, 196)}<rect x="116" y="58" width="178" height="62" rx="6" stroke-dasharray="6 5" stroke-width="1.800"/>${L(204, 52, 'Komütatör', 'start')}${sw(144, 94, 'S1', s.S1)}${sw(248, 94, 'S2', s.S2)}${lamp(144, 154, 'L1', s.S1 && !b ? 1 : 0)}${lamp(248, 154, 'L2', s.S2 && !b ? 1 : 0)}${hit('S1', 118, 66, 70, 54)}${hit('S2', 222, 66, 70, 54)}`, 'Komütatörlü iki lamba devresi');
}
const vavOn = (s) => !!s.S1 === !!s.S2;
function vav(s, b) {
  const y = (v) => (v ? 108 : 72), on = vavOn(s) && !b;
  const way = `M22 40H92V90L130 ${y(s.S1)}H206L244 ${y(s.S1)}M236 90H272V196H22`;
  return frame(`<path d="M22 40H92V90H100M130 72H206M130 108H206M236 90H272V196H22"/>${on ? hot(way.replace('V90L', 'V90H100L').replace(/L244 \d+/, 'L236 90')) : ''}
    <path d="M100 90L130 ${y(s.S1)}M236 90L206 ${y(s.S2)}" stroke-width="3.500"${on ? ` stroke="${RED}"` : ''}/>${[[100, 90], [130, 72], [130, 108], [206, 72], [206, 108], [236, 90]].map((p) => knob(...p)).join('')}
    ${L(115, 136, 'S1')}${L(221, 136, 'S2')}${L(168, 62, 'Ara teller')}${lamp(272, 150, 'L1', on ? 1 : 0)}${hit('S1', 92, 64, 48, 78)}${hit('S2', 196, 64, 48, 78)}`, 'Vaviyen anahtarlı lamba devresi');
}
const DIM = { 0: ['Kapalı', 'Sönük'], 0.2: ['Az', 'Loş'], 0.5: ['Orta', 'Yarım parlak'], 1: ['Tam', 'Parlak'] };
const dim = (s, b) => single(`<rect x="168" y="68" width="44" height="44" rx="4" fill="${BGC}"/><path d="M176 104L203 77M203 77l-10 1M203 77l-1 10M180 78h8"/>${L(222, 96, 'Dimmer', 'start')}`, +s.d, b, 'Dimmerli lamba devresi');
// p: basılı buton, on: röle kontağı
function imp(s, b) {
  const x = { B1: 104, B2: 166 }[s.p], on = s.on && !b;
  return frame(`<path d="M22 40H262V196H22M104 40V110H166V40M135 110V196"/>${on ? hot('M22 40H262V196H22') : ''}${s.p && !b ? hot(`M22 40H${x}V110H135V196H22`) : ''}${[[104, 40], [166, 40], [135, 110], [135, 196]].map((p) => dotAt(...p)).join('')}
    <path d="M166 151H214V90H246" stroke-dasharray="5 5" stroke-width="1.800"/>${btn(104, 'B1', s.p === 'B1')}${btn(166, 'B2', s.p === 'B2')}<rect x="104" y="138" width="62" height="26" rx="2" fill="${s.p && !b ? YEL : BGC}"/><text x="135" y="157" font-size="16" font-weight="700" text-anchor="middle" fill="${s.p && !b ? '#3a2c00' : 'currentColor'}" stroke="none">Bobin</text>
    ${sw(262, 90, '', s.on)}${L(274, 96, 'K', 'start')}${lamp(262, 150, 'L1', on ? 1 : 0)}${hit('B1', 84, 52, 48, 50)}${hit('B2', 146, 52, 48, 50)}`, 'İmpuls röleli lamba devresi');
}
function led(s, b) {
  const on = s.S1 && !b;
  return frame(`<path d="M22 40H176V84M176 152V196H22M210 98H268V138H210"/>${on ? hot('M22 40H176V84M176 152V196H22M210 98H268V138H210') : ''}${sw(118, 40, 'S1', s.S1, 1)}
    <rect x="142" y="80" width="68" height="76" rx="5" fill="${BGC}"/>${L(176, 114, 'LED')}${L(176, 134, 'sürücü')}${L(222, 92, '+')}${L(222, 158, '−')}${on ? `<circle cx="268" cy="118" r="30" fill="${YEL}" fill-opacity=".45" stroke="none"/>` : ''}<path d="M257 109H279L268 126Z" fill="${on ? YEL : BGC}"/><path d="M257 127H279M284 108l10 -7M286 118l10 -7"/>${L(262, 80, '24 V DC')}${L(262, 172, 'Armatür')}${hit('S1', 90, 10, 56, 50)}`, 'LED sürücülü armatür devresi');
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
