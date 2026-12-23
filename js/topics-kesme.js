// 3.1 Ölçme ve Kesme, 3.2 Delme
import { $ } from './util.js';
import { mountTabs, mountMcq } from './topics-b6.js';
import { rows } from './topics-diode.js';
import { pic, t, line, stepper, bindStep } from './topics-solder.js';
import { deckOf, tabs, choose, pick } from './topics-vam.js';
import { example } from './topics-guc.js';

const fig = (s) => `<div class="figure ld-fig">${s}</div>`;
const EDGE = '#59646b', DARK = '#2c3033', HOT = '#d0473a', GR = '#1f8a4c', OR = '#e07b1f', YE = '#f2b632', STEEL = '#cfd6da', WOOD = '#c99b5b', VISE = '#4f7f9c', VD = '#33566b';
const S2 = `stroke="${EDGE}" stroke-width="2"`;
const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const steps = (box, L, draw) => { const go = (i, f) => { box.innerHTML = stepper(L, i, draw, 'Baştan izle'); bindStep(box, i, L.length, go); if (f) $(f, box).focus({ preventScroll: true }); }; go(0); };
const no = (x, y, r = 10) => line(`M${x - r} ${y - r}L${x + r} ${y + r}M${x + r} ${y - r}L${x - r} ${y + r}`, HOT, 6);
const ok = (x, y) => line(`M${x - 11} ${y}L${x - 3} ${y + 9}L${x + 12} ${y - 10}`, GR, 6);
const dash = (d, c, w = 3) => line(d, c, w).replace('/>', ' stroke-dasharray="7 6"/>');
const plain = (s) => s.replace(/<[^>]+>/g, '');

/* ===================== Ölçme ve Kesme ===================== */
// İşaretleme: parça üzerinde gönye ve kalem
const MARK = {
  met: ['Metal', 'Çizecek', STEEL, '<b>Çizecek</b>, sert çelik uçlu kalemdir. Metali ince çizer, çizgi silinmez.'],
  pla: ['Plastik', 'Markalama kalemi', '#e8edf0', 'Kablo kanalı ve boruda <b>ince uçlu markalama kalemi</b> kullanılır.'],
  ahs: ['Ahşap', 'Kurşun kalem', WOOD, '<b>Kurşun kalem</b> yeter. Çizgiyi ince çek, sonra zımparayla silinir.'],
};
const markFig = (k) => pic(320, 168, `<rect x="16" y="64" width="288" height="62" rx="3" fill="${MARK[k][2]}" ${S2}/><path d="M86 22H252V44H110V146H86Z" fill="#aab4ba" ${S2}/>${line('M112 66V124', HOT, 3.5)}<g transform="rotate(28 112 96)"><path d="M112 96L106 78H118Z" fill="${DARK}"/><rect x="106" y="20" width="12" height="58" rx="2" fill="${{ met: '#7b868c', pla: DARK, ahs: YE }[k]}" ${S2}/></g>${t(222, 102, MARK[k][1], 'middle', 15)}${t(212, 38, 'Gönye', 'middle', 13)}`, `${MARK[k][1]} ile gönye kullanarak işaretleme`);

// Mengene önden: parça yatay, çene önde
const viseBody = `<path d="M92 146L80 166H220L208 146Z" fill="${VD}"/><rect x="96" y="58" width="108" height="90" rx="6" fill="${VISE}" stroke="${VD}" stroke-width="2"/><rect x="96" y="58" width="108" height="16" fill="#8d979c" ${S2}/><circle cx="150" cy="114" r="15" fill="${STEEL}" ${S2}/>${line('M112 130L188 98', '#8d979c', 7)}`;
const bar = `<rect x="46" y="42" width="260" height="26" rx="2" fill="#dfe4e7" ${S2}/>`;
// Mengene üstten: iki çene arasında parça
const viseTop = (x) => `<rect x="60" y="34" width="200" height="34" fill="${VISE}" stroke="${VD}" stroke-width="2"/><rect x="60" y="92" width="200" height="30" fill="${VISE}" stroke="${VD}" stroke-width="2"/><rect x="146" y="122" width="28" height="26" fill="#8d979c" ${S2}/>${line('M112 150H208', '#8d979c', 8)}${x}`;
const HOLD = {
  dog: ['Doğru', 'Parça <b>ortada</b>, kesim çizgisi çeneye <b>yakın</b>.', 'Parça titremez, kesim düz çıkar.', () => pic(320, 172, `${bar}${viseBody}${dash('M220 30V84', HOT)}${ok(252, 100)}${t(222, 22, 'Kesim', 'middle', 13)}`, 'Kesim çizgisi mengenenin yanında')],
  uza: ['Uzak', 'Kesim çizgisi çeneden <b>uzakta</b>.', 'Parça yaylanır, ses çıkarır. Testere laması kırılabilir. Parçayı çeneye doğru çek.', () => pic(320, 172, `${bar}${viseBody}${dash('M290 30V84', HOT)}${line('M262 80Q268 88 276 80M262 92Q268 100 276 92', OR, 3)}${no(246, 108)}`, 'Kesim çizgisi mengeneden uzak')],
  tek: ['Tek yan', 'Parça çenenin bir yanında kalıyorsa öbür yana aynı kalınlıkta <b>takoz</b> koy.', 'Takoz yoksa çene çarpılır, parça kayar.', () => pic(320, 166, viseTop(`<rect x="66" y="68" width="44" height="24" fill="#dfe4e7" ${S2}/><rect x="210" y="68" width="44" height="24" fill="${WOOD}" ${S2}/>${t(88, 24, 'Parça', 'middle', 14)}${t(232, 24, 'Takoz', 'middle', 14)}`), 'Mengenenin iki yanında parça ve takoz')],
  cek: ['Çekiç', 'Mengene koluna <b>çekiçle vurulmaz</b>.', 'Vidası bozulur. Mengene yalnız el kuvvetiyle sıkılır.', () => pic(320, 172, `${bar}${viseBody}<g transform="translate(-25 -20) rotate(-24 226 92)"><rect x="202" y="82" width="22" height="32" rx="3" fill="${DARK}"/><rect x="224" y="93" width="72" height="10" rx="4" fill="${WOOD}" ${S2}/></g>${no(266, 136)}`, 'Mengene koluna çekiçle vurulması yanlış')],
};
// El testeresi yandan. y: lamanın yüksekliği, d: diş yönü (1 ileri)
const saw = (y, d = 1, x = 0) => {
  const w = 7, n = Math.floor(214 / w);
  let z = `M${70 + x} ${y + 8}`;
  for (let i = 0; i < n; i++) z += d > 0 ? `l${w} ${w * 0.75}v${-w * 0.75}` : `v${w * 0.75}l${w} ${-w * 0.75}`;
  return `<path d="M${52 + x} ${y + 4}V${y - 42}H${294 + x}V${y + 4}" stroke="#7b868c" stroke-width="8"/><rect x="${62 + x}" y="${y}" width="230" height="8" fill="#e6ebee" ${S2}/><path d="${z}Z" fill="#59646b"/><path d="M${52 + x} ${y - 16}H${20 + x}Q${6 + x} ${y + 10} ${18 + x} ${y + 34}H${40 + x}Q${30 + x} ${y + 12} ${52 + x} ${y + 8}Z" fill="${OR}" stroke="#8a4f17" stroke-width="2"/>`;
};
// Parça kesiti dik durur, testere üstünde. c: kesik derinliği
const cutFig = (c, o = {}) => pic(320, 184, `<rect x="136" y="72" width="58" height="72" fill="#c3cbcf" ${S2}/>${c ? `<rect x="136" y="72" width="58" height="${c}" fill="#f3efe4"/>` : ''}<path d="M84 124H134V184H84Z" fill="${VISE}" stroke="${VD}" stroke-width="2"/><path d="M196 124H246V184H196Z" fill="${VISE}" stroke="${VD}" stroke-width="2"/>${saw(60 + c, 1, o.x || 0)}${o.ar || ''}`, 'El testeresiyle kesme');
const right = (y, c = GR, w = 5) => line(`M190 ${y}H262M250 ${y - 9}L263 ${y}L250 ${y + 9}`, c, w), left = (y, c = '#7b868c', w = 3) => line(`M130 ${y}H66M76 ${y - 7}L65 ${y}L76 ${y + 7}`, c, w);
const CUT = [
  ['Testere lamasını seç', 'İnce sac, boru ve kablo kanalına <b>ince</b> dişli, kalın ve yumuşak parçaya <b>kalın</b> dişli lama tak.', 'İnce parçada en az iki diş aynı anda değmeli. Yoksa diş takılır, kırılır.', () => pic(320, 150, `${[[24, 6, 'İnce parça: ince diş'], [94, 16, 'Kalın, yumuşak parça: kalın diş']].map(([y, w, s]) => { const n = Math.floor(280 / w); let z = `M20 ${y + 16}`; for (let i = 0; i < n; i++) z += `l${w} ${w * 0.8}v${-w * 0.8}`; return `<rect x="20" y="${y}" width="280" height="16" fill="#e6ebee" ${S2}/><path d="${z}Z" fill="#59646b"/>${t(160, y - 7, s, 'middle', 15)}`; }).join('')}`, 'İnce ve kalın dişli lama')],
  ['Dişler ileri', 'Testere lamasını dişleri <b>ileri</b>, saptan öteye bakacak şekilde tak.', 'Testere laması gergin olsun. Gevşekse eğri keser, çok sıkıysa kopar.', () => pic(320, 120, `${saw(64)}${right(100)}${t(120, 106, 'Dişler', 'middle', 15)}`, 'Dişleri ileri bakan testere')],
  ['Hafif başla', 'Çizginin <b>hemen dışından</b> kes. İlk hareketler hafif olsun.', 'Çizginin üstünden kesersen parça kısa kalır. Kalan payı eğe alır.', () => cutFig(6)],
  ['İleri bastır', '<b>İleri</b> iterken bastır, geri çekerken bırak.', 'Testere lamasının bütün boyunu kullan. Dişler yalnız ileri giderken keser.', () => cutFig(22, { ar: right(22) + left(22) })],
  ['Sonunda yavaşla', 'Parça kopmaya yaklaşınca <b>az bastır, yavaşla</b>.', 'Birden koparsa elin parçaya çarpar. Kopacak parçayı altından destekle.', () => cutFig(44)],
];
// Bir lamadan iki parça: testere payı 1 mm
const cEx = () => { const a = rnd(5, 12) * 10, b = rnd(3, 9) * 10, d = pick([0, 0, 5, 10, 2, -5]); return { s: a + b + d, a, b }; };
const cNeed = (r) => r.a + r.b + 1;
const cFig = (r, o) => { const k = 284 / Math.max(r.s, o ? cNeed(r) : r.s), x = 18, w = (n) => n * k, gap = 6; return pic(320, o ? 132 : 92, `<rect x="${x}" y="44" width="${w(r.s)}" height="26" fill="#dfe4e7" ${S2}/>${line(`M${x} 30H${x + w(r.s)}M${x} 24V36M${x + w(r.s)} 24V36`, DARK, 2)}${t(x + w(r.s) / 2, 20, `${r.s} mm`, 'middle', 15)}${o ? `<rect x="${x}" y="88" width="${w(r.a) - gap / 2}" height="26" fill="#bfe0cb" ${S2}/><rect x="${x + w(r.a) - gap / 2}" y="84" width="${gap}" height="34" fill="${HOT}"/><rect x="${x + w(r.a) + gap / 2}" y="88" width="${w(r.b) - gap / 2}" height="26" fill="#bfe0cb" ${S2}/>${t(x + w(r.a) / 2, 106, r.a, 'middle', 15)}${t(x + w(r.a) + w(r.b) / 2, 106, r.b, 'middle', 15)}` : ''}`, 'Metal lama ve çıkacak parçalar'); };
const cSay = (r) => { const n = cNeed(r), y = r.s >= n; return `${rows([['İki parça', `${r.a} + ${r.b} mm`], ['Testere payı', '≈ 1 mm'], ['En az', `${n} mm`, 1]])}<p>${y ? `<b>Çıkar.</b> ${r.s} mm yeter.` : r.s === r.a + r.b ? `<b>Tam çıkmaz.</b> Testerenin yediği 1 mm yüzünden bir parça <b>kısa kalır</b>.` : `<b>Çıkmaz.</b> ${n - r.s} mm eksik.`}</p>`; };
const cNext = deckOf(() => [
  ...[0, 1, 2].map(() => () => { const r = cEx(), y = r.s >= cNeed(r); return [`${r.s} mm’lik lamadan ${r.a} mm ve ${r.b} mm iki parça çıkar mı? Testere payı 1 mm.`, y ? 'Evet' : 'Hayır', [y ? 'Hayır' : 'Evet'], `${r.a} + ${r.b} + 1 = ${cNeed(r)} mm gerekir.`, cFig(r)]; }),
  ...Object.keys(MARK).map((k) => () => [`${MARK[k][0]} parça neyle işaretlenir?`, MARK[k][1], Object.keys(MARK).filter((x) => x !== k).map((x) => MARK[x][1]), plain(MARK[k][3])]),
  () => ['Testere lamasının dişleri nereye bakar?', 'İleri', ['Sapa doğru', 'Yukarı', 'Fark etmez'], 'Dişler ileri iterken keser.'],
  () => ['Metal rayı kesmek için hangi testere laması seçilir?', 'İnce dişli', ['Kalın dişli', 'Dişsiz'], 'Kalın diş ince metale takılır.'],
  () => ['Testere hangi yönde bastırılır?', 'İleri iterken', ['Geri çekerken', 'İki yönde de'], 'Geri çekerken bastırmak dişleri köreltir.'],
  () => ['Bu bağlamada yanlış olan nedir?', 'Kesim çizgisi çeneden uzak', ['Parça çok kısa', 'Mengene açık', 'Testere ters'], 'Parça yaylanır, titrer.', HOLD.uza[3]()],
  () => ['Mengene nasıl sıkılır?', 'El kuvvetiyle', ['Çekiçle vurarak', 'Boru takıp uzatarak', 'Ayakla'], 'Aşırı kuvvet mengeneyi bozar.'],
  () => ['Kesim, çizginin neresinden yapılır?', 'Hemen dışından', ['Tam üstünden', 'Hemen içinden'], 'Kalan pay eğeyle alınır, parça kısa kalmaz.'],
  () => ['Kesme bitmek üzere. Ne yaparsın?', 'Yavaşlar, az bastırırım', ['Hızlanırım', 'Daha çok bastırırım', 'Elimle kırarım'], 'Birden kopan parça eli yaralar.', cutFig(44)],
]);
export const CUT_TOPIC = {
  id: 'olcme-kesme', title: 'Ölçme ve Kesme', short: 'İşaretleme, mengene, el testeresi',
  html: tabs([['isa', 'İşaretle'], ['bag', 'Bağla'], ['kes', 'Kes'], ['orn', 'Örnek'], ['soru', 'Alıştırma']], 'ks'),
  mount: (el) => {
    choose($('#ksisa', el), [['k', Object.entries(MARK).map(([k, v]) => [k, v[0]])]], ([k], c) => `${c(0)}${fig(markFig(k))}<p>${MARK[k][3]}</p>`);
    $('#ksisa', el).insertAdjacentHTML('afterend', '<div class="note"><b>Sıra</b>Ölç, işaretle, <b class="in">yeniden ölç</b>, sonra kes. Kesilen parça geri uzamaz.</div><p class="small"><a href="#/konu/metre?birim=tee9-2">Metre ile Ölçme ›</a> &nbsp; <a href="#/konu/kumpas?birim=tee9-2">Kumpas ›</a></p>');
    choose($('#ksbag', el), [['k', Object.entries(HOLD).map(([k, v]) => [k, v[0]])]], ([k], c) => `${c(0)}${fig(HOLD[k][3]())}<p>${HOLD[k][1]}</p><div class="note"><b>Neden?</b><span>${HOLD[k][2]}</span></div>`);
    steps($('#kskes', el), CUT, (i) => CUT[i][3]());
    $('#kskes', el).insertAdjacentHTML('afterend', '<div class="warn"><b>Güvenlik</b>Gözlüğünü tak. Kesilen kenar <b class="in">keskindir</b>: parçayı eldivenle tut, çıplak elle silme.</div><h3>Başka ne ile kesilir?</h3>' + rows([['Teneke makası', 'İnce sac. Çizginin dışından kes, eldiven tak'], ['Ahşap testeresi', 'Ahşap, sunta. Dişleri iridir']]));
    example($('#ksorn', el), { s: 140, a: 80, b: 60 }, cEx, (r, o) => `<p><b>${r.s} mm</b>’lik lamadan <b>${r.a} mm</b> ve <b>${r.b} mm</b> iki parça çıkar mı?</p>${fig(cFig(r, o))}${o ? cSay(r) : ''}`);
    mountMcq($('#kssoru', el), cNext); mountTabs(el);
  },
};

/* ===================== Delme ===================== */
const flute = (x0, x1, c = '#7b868c') => Array.from({ length: Math.floor((x1 - x0 - 12) / 22) }, (_, i) => `<path d="M${x0 + 8 + i * 22} 88Q${x0 + 22 + i * 22} 78 ${x0 + 22 + i * 22} 62" stroke="${c}" stroke-width="5"/>`).join('');
const body = (x1, c = '#b4bec4') => `<rect x="22" y="66" width="58" height="18" fill="#8d979c" ${S2}/><rect x="80" y="60" width="${x1 - 80}" height="30" fill="${c}" ${S2}/>${flute(80, x1)}`;
const BIT = {
  met: ['Metal', 'Pano sacı, ray, lama', 'Orta', 'Uç <b>düzgün koni</b> biçimindedir. Önce nokta vurulur, yoksa uç kayar.', () => `${body(250)}<path d="M250 60L278 75L250 90Z" fill="#8d979c" ${S2}/>`],
  ahs: ['Ahşap', 'Ahşap, sunta, MDF', 'Yüksek', 'Ortasındaki <b>sivri iğne</b> merkeze saplanır, uç kaymaz.', () => `${body(250, '#c9c2ad')}<path d="M250 60L266 56V66L262 71L292 75L262 79L266 84V94L250 90Z" fill="#8d979c" ${S2}/>`],
  bet: ['Beton', 'Beton, tuğla, taş', 'Düşük, darbeli', 'Ucunda sert <b>karbür plaka</b> vardır, gövdeden biraz geniştir.', () => `${body(250)}<path d="M246 54H262L284 75L262 96H246Z" fill="${YE}" ${S2}/>`],
  cam: ['Cam', 'Cam, fayans, seramik', 'Düşük, darbesiz', '<b>Mızrak</b> biçimlidir. Darbe açık kalırsa fayans çatlar.', () => `<rect x="22" y="66" width="58" height="18" fill="#8d979c" ${S2}/><rect x="80" y="68" width="166" height="14" fill="#b4bec4" ${S2}/><path d="M246 68Q262 54 270 56L296 75L270 94Q262 96 246 82Z" fill="${YE}" ${S2}/>`],
  pan: ['Panç', 'Pano kapağı, asma tavan', 'Düşük', 'Geniş <b>yuvarlak</b> delik açar. Ortadaki kılavuz uç merkezi tutar. Buton ve sinyal lambası yuvası için kullanılır.', () => { let z = ''; for (let i = 0; i < 9; i++) z += `l10 5l-10 5`; return `<rect x="22" y="66" width="90" height="18" fill="#8d979c" ${S2}/><rect x="112" y="30" width="18" height="90" fill="#7b868c" ${S2}/><rect x="130" y="30" width="110" height="90" fill="${OR}" stroke="#8a4f17" stroke-width="2"/><path d="M240 30${z}Z" fill="${STEEL}" ${S2}/><rect x="240" y="69" width="34" height="12" fill="#b4bec4" ${S2}/><path d="M274 69L290 75L274 81Z" fill="#8d979c" ${S2}/>`; }],
};
const bitFig = (k) => pic(320, 150, BIT[k][4](), `${BIT[k][0]} matkap ucu`);

// Masa matkabı. o: d uç inişi, v mengene, gl gözlük yazısı, x ek çizim
const press = (o = {}) => { const d = o.d || 0, y = 92 + d; return pic(320, 214, `<rect x="60" y="20" width="18" height="178" fill="#8d979c" ${S2}/><rect x="36" y="196" width="190" height="14" rx="3" fill="${VD}"/><path d="M52 12H196Q206 12 206 22V54H52Z" fill="${VISE}" stroke="${VD}" stroke-width="2"/><rect x="134" y="54" width="28" height="${14 + d}" fill="${STEEL}" ${S2}/><path d="M130 ${68 + d}H166L160 ${y - 2}H136Z" fill="${DARK}"/>${o.nobit ? '' : `<rect x="144" y="${y - 2}" width="8" height="28" fill="#b4bec4" ${S2}/><path d="M144 ${y + 26}L148 ${y + 33}L152 ${y + 26}Z" fill="${EDGE}"/>${line(`M144 ${y + 8}l8 -5M144 ${y + 16}l8 -5M144 ${y + 24}l8 -5`, EDGE, 2)}`}${line('M206 34L240 56', '#8d979c', 6)}<circle cx="242" cy="58" r="7" fill="${HOT}"/><rect x="70" y="170" width="140" height="12" fill="#7b868c" ${S2}/>${o.v === 0 ? '' : `<path d="M94 170V138H112V150H184V138H202V170Z" fill="${VD}"/>`}<rect x="112" y="136" width="72" height="14" fill="#dfe4e7" ${S2}/>${o.x || ''}`, 'Masa matkabı'); };
const punch = (hit) => pic(320, 176, `<rect x="30" y="120" width="260" height="28" fill="#dfe4e7" ${S2}/>${line('M160 122V146M136 134H184', HOT, 2.5)}<path d="M152 92H168L160 ${hit ? 122 : 116}Z" fill="${EDGE}"/><rect x="151" y="44" width="18" height="48" rx="2" fill="#8d979c" ${S2}/>${hit ? `<rect x="138" y="10" width="44" height="32" rx="3" fill="${DARK}"/><rect x="182" y="20" width="110" height="12" rx="4" fill="${WOOD}" ${S2}/>` : ''}${t(84, 72, 'Nokta', 'middle', 15)}${hit ? t(78, 30, 'Çekiç', 'middle', 15) : ''}`, 'Nokta ile delik merkezini işaretleme');
const DRILL = [
  ['Merkezi işaretle', 'İki çizgi çiz. <b>Kesiştiği yer</b> deliğin merkezidir.', 'Ölçüyü hep aynı kenardan al.', () => pic(320, 150, `<rect x="30" y="44" width="260" height="62" fill="#dfe4e7" ${S2}/>${line('M112 34V116M60 75H164', HOT, 3)}<circle cx="112" cy="75" r="17" stroke="${GR}" stroke-width="3"/>${t(214, 80, 'Merkez', 'middle', 16)}`, 'Delik merkezinin işaretlenmesi')],
  ['Nokta vur', 'Noktayı merkeze <b>dik</b> tut, çekiçle bir kez vur.', 'Küçük bir çukur oluşur. Matkap ucu artık kaymaz.', () => punch(1)],
  ['Parçayı bağla', 'Parçayı tabladaki <b>mengeneye</b> sık.', 'Elle tutulan parça uçla birlikte döner, eli keser.', () => press({ nobit: 1 })],
  ['Ucu tak', 'Ucu mandrene tak, sık. <b>Anahtarı çıkar.</b>', 'Anahtar mandrende kalırsa makine çalışınca fırlar.', () => press()],
  ['Del', 'Gözlüğünü tak. Kolu <b>yavaşça</b> indir, arada kaldırıp talaşı boşalt.', 'Delik biterken az bastır. Uç birden geçerse parçayı kapar.', () => press({ d: 14, x: line('M122 128l-9 -7M176 128l9 -7M118 136l-12 -1', OR, 3) })],
  ['Çapağı al', 'Makineyi durdur. Talaşı <b>fırçayla</b> temizle, deliğin kenarını eğele.', 'Kesik kenar, içinden geçen kablonun yalıtkanını soyar.', () => pic(320, 150, `<rect x="40" y="50" width="150" height="60" fill="#dfe4e7" ${S2}/><circle cx="115" cy="80" r="18" fill="#f3efe4" ${S2}/><g transform="rotate(-18 220 70)"><rect x="196" y="62" width="76" height="16" rx="7" fill="${WOOD}" ${S2}/><path d="M196 58h-24v24h24z" fill="${DARK}"/></g>${line('M150 66l8 4M146 94l9 -2M160 84l6 5', '#7b868c', 4)}`, 'Talaşın fırçayla temizlenmesi')],
];
const glove = `<g transform="translate(206 92)"><path d="M0 34V14Q0 8 6 8T12 14V4Q12 -2 18 -2T24 4V2Q24 -4 30 -4T36 2V8Q36 3 41 3T47 9V34Q47 48 36 52V66H10V52Q0 48 0 34Z" fill="${YE}" stroke="${DARK}" stroke-width="2.500"/></g>`;
const DANGER = {
  eld: ['Eldiven', 'Matkapta eldiven <b>takılmaz</b>. Dönen uç eldiveni yakalar, eli de çeker. Kol ilikli, saç toplu olsun.', () => press({ x: `${glove}${no(230, 122, 14)}` })],
  elt: ['Elle tutma', 'Parça elle tutulmaz. Uç takılınca parça <b>pervane gibi döner</b>. Mengene ya da işkence kullan.', () => press({ v: 0, d: 8, x: `<rect x="112" y="152" width="72" height="18" fill="${WOOD}" ${S2}/><path d="M184 140H214Q226 140 226 150T214 160H184Z" fill="#e7b58d" stroke="#8a5a36" stroke-width="2"/>${line('M106 128Q148 104 190 126M182 116L191 127L178 130', HOT, 3.5)}${no(258, 130, 12)}` })],
  ana: ['Anahtar', 'Mandren anahtarı takılı unutulursa <b>fırlar</b>. Ucu sıkar sıkmaz anahtarı çıkar.', () => press({ x: `${line('M166 78H196M196 64V92', '#b98a12', 7)}${no(226, 92, 12)}` })],
  bez: ['Bezle silme', 'Dönen uca <b>bez ve üstüpü</b> yaklaştırılmaz, uca dolanır. Makine durunca fırça kullan.', () => press({ x: `<path d="M196 112Q214 96 232 112T262 116Q254 140 236 136T200 138Q206 124 196 112Z" fill="#f3f0e6" stroke="${EDGE}" stroke-width="2"/>${no(229, 122, 13)}` })],
};
// [iş, uç, çap, açıklama]. M: cıvatanın geçeceği delik (ISO 273, orta)
const THRU = { 3: '3,4', 4: '4,5', 5: '5,5', 6: '6,6' };
const n1 = (x) => `${x}`.replace('.', ',');
const JOB = [
  () => { const m = rnd(3, 6), w = pick(['Pano sacından', 'Alüminyum raydan', 'Çelik lamadan']); return [`${w} <b>M${m}</b> cıvata geçecek.`, 'met', THRU[m], `Cıvata rahat geçsin diye delik ${m} mm’den biraz geniş olur.`]; },
  () => { const d = pick([6, 8, 10]); return [`Beton duvara <b>${d} mm</b> dübel takılacak.`, 'bet', n1(d), 'Delik dübelle aynı çapta olur. Darbe açılır.']; },
  () => { const d = pick([6, 8]); return [`Banyo fayansına <b>${d} mm</b> dübel takılacak.`, 'cam', n1(d), 'Fayansı darbesiz del. Arkasındaki betona geçince beton ucu tak.']; },
  () => { const [d, p] = pick([[3.5, 2.5], [4, 3], [5, 3.5]]); return [`Ahşap tabana <b>${n1(d)} mm</b> vida takılacak.`, 'ahs', n1(p), 'Kılavuz delik vidadan ince açılır, dişler ahşaba tutunur.']; },
  () => { const [w, d] = pick([['sinyal lambası', 22], ['buton', 22], ['spot lamba', 68]]); return [`${d === 68 ? 'Asma tavana' : 'Pano kapağına'} <b>${d} mm</b>’lik ${w} yuvası açılacak.`, 'pan', n1(d), `Büyük delik için panç seçilir. Ölçü, ${d === 68 ? 'lambanın' : 'elemanın'} kutusunda yazar.`]; },
];
const jEx = () => { const [w, k, d, e] = pick(JOB)(); return { w, k, d, e }; };
const bitName = (k) => (k === 'pan' ? 'Panç' : k === 'cam' ? 'Cam-seramik ucu' : `${BIT[k][0]} ucu`);
const dNext = deckOf(() => [
  ...JOB.map((f) => () => { const [w, k, , e] = f(); return [`${plain(w)} Hangi uç seçilir?`, bitName(k), Object.keys(BIT).filter((x) => x !== k).sort(() => Math.random() - 0.5).slice(0, 3).map(bitName), e]; }),
  () => { const m = rnd(3, 6); return [`M${m} cıvata lamadan rahat geçecek. Hangi uç uygundur?`, `${THRU[m]} mm`, [`${m} mm`, `${m - 1} mm`, `${m + 3} mm`], `${m} mm’lik delik dar kalır, cıvata zor geçer.`]; },
  () => ['Nokta neden vurulur?', 'Uç kaymasın diye', ['Delik büyüsün diye', 'Talaş çıkmasın diye', 'Parça ısınsın diye'], 'Küçük çukur ucu merkezde tutar.', punch(1)],
  () => ['Matkapta neden eldiven takılmaz?', 'Dönen uca dolanır', ['Eli terletir', 'Ucu köreltir'], 'Eldiven eli de çeker.', DANGER.eld[2]()],
  () => ['Bu resimde yanlış olan nedir?', 'Parça elle tutuluyor', ['Uç takılmamış', 'Tabla eğik'], 'Parça mengeneye bağlanır.', DANGER.elt[2]()],
  () => ['Uç takıldı. Çalıştırmadan önce ne yapılır?', 'Mandren anahtarı çıkarılır', ['Anahtar takılı bırakılır', 'Uç yağlanır', 'Parça gevşetilir'], 'Takılı kalan anahtar fırlar.'],
  () => ['Matkap talaşı nasıl temizlenir?', 'Makine durunca fırçayla', ['Dönerken bezle', 'Elle', 'Üfleyerek'], 'Talaş keskindir, üflersen göze kaçar.'],
  () => ['Delik biterken ne yapılır?', 'Az bastırılır', ['Çok bastırılır', 'Devir artırılır', 'Parça gevşetilir'], 'Uç birden geçerse parçayı kapar.'],
]);
export const DRILL_TOPIC = {
  id: 'delme', title: 'Delme', short: 'Matkap uçları, panç, nokta vurma, güvenlik',
  html: tabs([['uc', 'Uçlar'], ['del', 'Del'], ['teh', 'Tehlike'], ['orn', 'Örnek'], ['soru', 'Alıştırma']], 'dl'),
  mount: (el) => {
    choose($('#dluc', el), [['k', Object.entries(BIT).map(([k, v]) => [k, v[0]])]], ([k], c) => `${c(0)}${fig(bitFig(k))}${rows([['Nerede', BIT[k][1]], ['Hız', BIT[k][2]]])}<p>${BIT[k][3]}</p>`);
    $('#dluc', el).insertAdjacentHTML('afterend', `<h3>Hangi matkap?</h3>${rows([['El matkabı', 'Duvar, yerinde iş'], ['Masa matkabı', 'Küçük parça'], ['Sütunlu matkap', 'Büyük parça, geniş delik']])}<div class="note"><b>Devir</b>Kalın uç <b class="in">yavaş</b>, ince uç <b class="in">hızlı</b> döner. Büyük deliği önce ince uçla aç, sonra genişlet. Çeliği delerken uca kesme yağı damlat: uç ısınıp körelmez.</div>`);
    steps($('#dldel', el), DRILL, (i) => DRILL[i][3]());
    choose($('#dlteh', el), [['k', Object.entries(DANGER).map(([k, v]) => [k, v[0]])]], ([k], c) => `${c(0)}${fig(DANGER[k][2]())}<p>${DANGER[k][1]}</p>`);
    example($('#dlorn', el), { w: 'Çelik lamadan <b>M4</b> cıvata geçecek.', k: 'met', d: '4,5', e: 'Cıvata rahat geçsin diye delik 4 mm’den biraz geniş olur.' }, jEx, (r, o) => `<p>${r.w}</p><p>Hangi uç, kaç mm?</p>${o ? `${fig(bitFig(r.k))}${rows([['Uç', bitName(r.k)], ['Çap', `${r.d} mm`, 1]])}<p>${r.e}</p>` : ''}`);
    mountMcq($('#dlsoru', el), dNext); mountTabs(el);
  },
};

// Test soruları ve föyler de kullanır
export { markFig, HOLD, cutFig, saw, bitFig, press, punch, DANGER };
