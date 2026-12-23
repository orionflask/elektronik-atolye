// 3.4 Zımpara ve Taşlama, Bükme
import { $, shuffle } from './util.js';
import { mountTabs, mountMcq } from './topics-b6.js';
import { rows } from './topics-diode.js';
import { pic, t, line, stepper, bindStep } from './topics-solder.js';
import { deckOf, tabs, choose, pick } from './topics-vam.js';
import { example } from './topics-guc.js';

const fig = (s) => `<div class="figure ld-fig">${s}</div>`;
const EDGE = '#59646b', DARK = '#2c3033', HOT = '#d0473a', GR = '#1f8a4c', BL = '#1f62a8', OR = '#e07b1f', STEEL = '#cfd6da', WOOD = '#c99b5b', VISE = '#4f7f9c', VD = '#33566b', SAND = '#b5693a';
const S2 = `stroke="${EDGE}" stroke-width="2"`;
const steps = (box, L, draw) => { const go = (i, f) => { box.innerHTML = stepper(L, i, draw, 'Baştan izle'); bindStep(box, i, L.length, go); if (f) $(f, box).focus({ preventScroll: true }); }; go(0); };
const no = (x, y, r = 10) => line(`M${x - r} ${y - r}L${x + r} ${y + r}M${x + r} ${y - r}L${x - r} ${y + r}`, HOT, 6);
const ok = (x, y) => line(`M${x - 11} ${y}L${x - 3} ${y + 9}L${x + 12} ${y - 10}`, GR, 6);
const plain = (s) => s.replace(/<[^>]+>/g, '');

/* ===================== Zımpara ve Taşlama ===================== */
// [numara, ad, tane yarıçapı, ahşapta, metalde, açıklama]
const GRIT = {
  a: ['40–60', 'Çok kalın', 7, 'Eski boyayı sökmek', 'Pas sökmek', 'Çok talaş kaldırır, <b>derin çizik</b> bırakır. Yalnız ilk işte kullanılır.'],
  b: ['80–120', 'Orta', 4.5, 'Yüzeyi düzeltmek', 'Pürüzü almak', 'Atölyede en çok kullanılan numaralardır.'],
  c: ['150–180', 'İnce', 2.8, 'Boyadan önce', 'Son düzeltme', 'Kalın zımparanın <b>çiziklerini siler</b>.'],
  d: ['220–240', 'Çok ince', 1.7, 'Vernikten önce', 'Pürüzsüz yüzey', 'Elle fark edilmeyecek kadar ince çizer.'],
};
const gritFig = (k) => {
  const r = GRIT[k][2], st = r * 2.3, g = [];
  for (let y = 40 + r, j = 0; y < 118; y += st, j++) for (let x = 22 + r + (j % 2) * st * 0.5; x < 146; x += st) g.push(`M${x.toFixed(1)} ${(y - r).toFixed(1)}l${r} ${r}l${-r} ${r}l${-r} ${-r}Z`);
  const n = Math.round(60 / r), s = Array.from({ length: n }, (_, i) => `M${178 + ((i * 37) % 30)} ${46 + i * (70 / n)}H${300 - ((i * 23) % 34)}`).join('');
  return pic(320, 146, `<rect x="18" y="36" width="134" height="88" rx="3" fill="${SAND}" stroke="#7c4321" stroke-width="2"/><path d="${g.join('')}" fill="#e7b58d" stroke="#7c4321" stroke-width="${r > 3 ? 1 : 0.5}"/><rect x="172" y="36" width="134" height="88" rx="3" fill="#dfe4e7" ${S2}/><path d="${s}" stroke="#6d777d" stroke-width="${(r * 0.62).toFixed(1)}"/>${t(85, 24, 'Taneler', 'middle', 15)}${t(239, 24, 'Bıraktığı çizik', 'middle', 15)}`, `${GRIT[k][0]} numara zımparanın taneleri ve bıraktığı çizikler`);
};
const block = (x, y) => `<rect x="${x}" y="${y}" width="84" height="26" rx="4" fill="${WOOD}" stroke="#7d5a2b" stroke-width="2"/><rect x="${x}" y="${y + 26}" width="84" height="5" fill="${SAND}"/>`;
const sandFig = (x = '', b = 1, rough = 0) => pic(320, 160, `<path d="M40 84${rough ? Array.from({ length: 24 }, (_, i) => `L${45 + i * 10} ${i % 2 ? 78 : 86}`).join('') : 'H280'}V118H40Z" fill="${WOOD}" stroke="#7d5a2b" stroke-width="2"/><rect x="20" y="118" width="280" height="14" fill="#8d979c" ${S2}/>${b ? block(118, rough ? 47 : 52) : ''}${x}`, 'Takozla zımparalama');
const SAND_DO = [
  ['Yüzeye bak', 'Pürüz nerede, ne kadar <b>derin</b>?', 'Elini gezdirmeden önce kıymık ve çapak ara.', () => sandFig(`<circle cx="160" cy="74" r="34" stroke="${BL}" stroke-width="5"/>${line('M184 98L212 126', BL, 8)}`, 0, 1)],
  ['Numarayı seç', 'Çok pürüzlüyse <b>küçük</b> numarayla başla.', 'Numara küçüldükçe tane büyür.', () => gritFig('b')],
  ['Sabitle, takoza sar', 'Parçayı sabitle, zımparayı düz bir <b>takoza</b> sar.', 'Yalnız parmakla bastırırsan yüzeyde çukur olur.', () => sandFig('', 1, 1)],
  ['Düzgün sür', 'Ahşapta <b>damar yönünde</b> ileri geri sür. Çok bastırma.', 'Damara ters sürersen çizik kalır. Maskeni tak, toz ciğere gider.', () => sandFig(line('M96 66H60M70 57L59 66L70 75M224 66H260M250 57L261 66L250 75', GR, 5))],
  ['İncelt', 'Yüzey düzelince <b>daha büyük</b> numaraya geç.', 'Sırayla git: 80, 120, 180. Atlarsan kalın çizikler kalır.', () => pic(320, 130, `${['80', '120', '180'].map((n, i) => `<rect x="${18 + i * 104}" y="34" width="76" height="62" rx="4" fill="${SAND}" stroke="#7c4321" stroke-width="2"/>${t(56 + i * 104, 73, n, 'middle', 24).replace(/fill="[^"]*"/, 'fill="#fff"')}`).join('')}${line('M98 65H118M111 58L119 65L111 72M202 65H222M215 58L223 65L215 72', DARK, 4)}`, 'Kalından inceye zımpara sırası')],
  ['Temizle, kontrol et', 'Tozu <b>fırçayla</b> al, ışığa tutup bak.', 'Üfleme, toz göze ve ciğere kaçar.', () => sandFig(ok(160, 50), 0)],
];
// Tezgâh taşı yandan. g: dayama açıklığı, o: { parca, kirik, siper, don }
const grind = (o = {}) => { const g = o.g ?? 5, rx = 154 + g; return pic(320, 190, `<path d="M60 186V150Q60 132 78 132H132V186Z" fill="${VD}"/><rect x="36" y="180" width="200" height="8" rx="3" fill="${VD}"/><circle cx="96" cy="92" r="58" fill="#b9b3a5" stroke="#7b766a" stroke-width="3"/><circle cx="96" cy="92" r="16" fill="#8d979c" ${S2}/><path d="M96 22A70 70 0 1 0 136 150L130 140A58 58 0 1 1 96 34Z" fill="${VISE}" stroke="${VD}" stroke-width="2"/>${o.kirik ? line('M104 40L112 58L102 66L114 78', HOT, 4) : ''}${o.siper === 0 ? '' : `<path d="M92 21H118V33H92Z" fill="${VD}"/><path d="M112 22L176 44L172 52L110 32Z" fill="#a9d4ea" stroke="#5c93ad" stroke-width="2"/>`}<path d="M${rx} 98H${rx + 62}V108H${rx + 22}V186H${rx + 10}V108H${rx}Z" fill="#8d979c" ${S2}/>${o.parca ? `<rect x="${rx - g + 1}" y="84" width="104" height="13" fill="#dfe4e7" ${S2}/>${line('M154 100l-5 16M150 100l-10 12M158 102l-1 16', OR, 3)}` : ''}${o.don ? line('M58 92A38 38 0 0 1 134 88M127 78L134 89L144 81', BL, 4) : ''}${o.x || ''}`, 'Tezgâh taşlama makinesi'); };
const GRIND = [
  ['Hazırlan', '<b>Gözlüğünü</b> tak. Siperlik ve kapak yerinde olsun.', 'Eldiven takma, kolunu ilikle, saçını topla. Dönen taşa dolanır.', () => grind()],
  ['Taşa bak', 'Taşta <b>çatlak, kırık</b> var mı?', 'Çatlak taş dönerken parçalanır. Fişi takılı makinede taşa dokunma, öğretmenine söyle.', () => grind({ kirik: 1, x: no(214, 60, 12) })],
  ['Dayamayı ayarla', 'Dayama ile taş arası <b>en çok 3 mm</b>.', 'Açıklık genişse parça araya sıkışır, taş kırılır. Ayar makine dururken yapılır.', () => grind({ g: 8, x: `${line('M154 92V126M162 110V126M138 120H153M147 114L153 120L147 126M178 120H163M169 114L163 120L169 126', HOT, 3)}${t(192, 134, '≤ 3 mm', 'start', 16)}` })],
  ['Boşta çalıştır', 'Makineyi çalıştır, <b>yanda</b> dur, bir süre bekle.', 'Taş yalpalıyor ya da ses yapıyorsa hemen kapat.', () => grind({ don: 1 })],
  ['Taşla', 'Parçayı dayamaya yasla, <b>hafif</b> bastır, sağa sola gezdir.', 'Küçük parçayı ayarlı penseyle tut. Hep aynı yere basarsan taş oyulur.', () => grind({ parca: 1 })],
  ['Dur, temizle', 'Kapat, taşın <b>tamamen durmasını</b> bekle, fırçayla temizle.', 'Parça çok ısınmıştır, hemen dokunma.', () => grind({ x: ok(226, 60) })],
];
const JOBS = [
  ['Ahşap tabanın kesilen kenarı çok pürüzlü.', ['80', '120', '180'], 'Önce pürüz gider, sonra çizikler incelir.'],
  ['Paslı bir demir lama boyanacak.', ['60', '120', '180'], 'Pas kalın taneyle sökülür, boya düzgün yüzeye tutunur.'],
  ['Sacın eğelenen kenarında hafif çizik kalmış.', ['120', '180'], 'Eğe işin çoğunu yapmış. Orta numara yeter.'],
  ['Ahşap kutunun eski boyası sökülecek, yeniden verniklenecek.', ['40', '80', '120', '180', '220'], 'Vernik her çiziği gösterir, 220’ye kadar çık.'],
  ['Yüzey düzgün, verniğe hazır olsun isteniyor.', ['180', '220'], 'Kalın numara düzgün yüzeyi bozar.'],
];
const seqFig = (a) => { const w = a.length > 4 ? 42 : 60, gap = (296 - a.length * w) / Math.max(a.length - 1, 1), G = a.length < 3 ? 60 : gap, x0 = (320 - (a.length * w + (a.length - 1) * G)) / 2; return pic(320, 92, a.map((n, i) => { const x = x0 + i * (w + G); return `<rect x="${x}" y="20" width="${w}" height="52" rx="4" fill="${SAND}" stroke="#7c4321" stroke-width="2"/>${t(x + w / 2, w < 60 ? 52 : 53, n, 'middle', w < 60 ? 17 : 22).replace(/fill="[^"]*"/, 'fill="#fff"')}${i ? line(`M${x - G + 4} 46H${x - 5}M${x - 11} 40L${x - 4} 46L${x - 11} 52`, DARK, 3) : ''}`; }).join(''), `Zımpara sırası ${a.join(', ')}`); };
const zNext = deckOf(() => [
  ...JOBS.slice(0, 4).map(([w, a]) => () => [`${w} Hangi numarayla başlanır?`, a[0], shuffle(['40', '60', '80', '120', '220', '320'].filter((x) => Math.abs(Math.log(x / a[0])) > 0.6)).slice(0, 3), `Sıra: ${a.join(', ')}.`]),
  () => { const [x, y] = shuffle(['40', '60', '80', '120', '180', '240']).slice(0, 2).sort((p, q) => p - q); return [`${x} ve ${y} numara zımparadan hangisi daha kalın çizer?`, `${x}`, [`${y}`, 'İkisi aynı'], 'Numara küçüldükçe tane büyür.']; },
  () => ['Zımpara hangi sırayla kullanılır?', '80, 120, 180', ['180, 120, 80', '80, 180, 120', 'Hep 80'], 'Kalından inceye gidilir.'],
  () => ['Zımpara neden takoza sarılır?', 'Yüzey düz çıksın diye', ['Zımpara ıslanmasın diye', 'Toz çıkmasın diye', 'Daha çok ses çıksın diye'], 'Parmakla bastırınca çukur oluşur.', sandFig('', 1, 1)],
  () => ['Dayama ile taş arası en çok kaç mm olur?', '3 mm', ['10 mm', '15 mm', '30 mm'], 'Geniş açıklığa parça sıkışır, taş kırılır.', grind({ g: 8 })],
  () => ['Taşta çatlak gördün. Ne yaparsın?', 'Kullanmam, öğretmenime söylerim', ['Yavaş çalışırım', 'Bantlarım', 'Öbür yüzünü kullanırım'], 'Çatlak taş dönerken parçalanır.', grind({ kirik: 1 })],
  () => ['Taşlamada hangisi takılmaz?', 'Eldiven', ['Gözlük', 'Kulaklık', 'Önlük'], 'Dönen taş eldiveni kapar.'],
  () => ['Küçük parça nasıl taşlanır?', 'Ayarlı penseyle tutularak', ['Parmak ucuyla', 'Eldivenle', 'Bezle sararak'], 'Parmak taşa değebilir.', grind({ parca: 1 })],
  () => ['Zımpara yaparken neden maske takılır?', 'Toz ciğere gitmesin diye', ['Ses azalsın diye', 'Parça ısınmasın diye'], 'Ahşap ve metal tozu zararlıdır.'],
]);
export const SAND_TOPIC = {
  id: 'zimpara-taslama', title: 'Zımpara ve Taşlama', short: 'Zımpara numarası, taşlama tezgâhı, güvenlik',
  html: tabs([['num', 'Numara'], ['zim', 'Sür'], ['tas', 'Taşla'], ['orn', 'Örnek'], ['soru', 'Alıştırma']], 'zt'),
  mount: (el) => {
    choose($('#ztnum', el), [['k', Object.entries(GRIT).map(([k, v]) => [k, v[0]])]], ([k], c) => `${c(0)}${fig(gritFig(k))}${rows([['Adı', GRIT[k][1]], ['Ahşapta', GRIT[k][3]], ['Metalde', GRIT[k][4]]])}<p>${GRIT[k][5]}</p>`);
    $('#ztnum', el).insertAdjacentHTML('afterend', `<div class="note"><b>Kural</b>Numara <b class="in">küçüldükçe</b> zımpara kalınlaşır.</div><h3>Hangi tür?</h3>${rows([['Kâğıt', 'Ahşap, genel iş'], ['Bez', 'Kıvrımlı yüzey'], ['Su zımparası', 'Islatılır, az çizer'], ['Disk', 'Makineye takılır']])}`);
    steps($('#ztzim', el), SAND_DO, (i) => SAND_DO[i][3]());
    steps($('#zttas', el), GRIND, (i) => GRIND[i][3]());
    $('#zttas', el).insertAdjacentHTML('afterend', '<div class="warn"><b>Yalnız öğretmeninle</b>Taş çok hızlı döner. Taşlama makinesini <b class="in">tek başına</b> çalıştırma. Alüminyum gibi yumuşak metali bu taşta taşlama, taşın gözeneklerini doldurur.</div>');
    example($('#ztorn', el), { j: JOBS[0] }, () => ({ j: pick(JOBS) }), (r, o) => `<p>${r.j[0]}</p><p>Hangi numaralar, hangi sırayla?</p>${o ? `${fig(seqFig(r.j[1]))}<p>${r.j[2]}</p>` : ''}`);
    mountMcq($('#ztsoru', el), zNext); mountTabs(el);
  },
};

/* ===================== Bükme ===================== */
const hammer = (x, y, a = 0, c = DARK) => `<g transform="translate(${x} ${y}) rotate(${a})"><rect x="-14" y="-40" width="28" height="44" rx="5" fill="${c}" stroke="#8a4f17" stroke-width="2"/><rect x="14" y="-24" width="84" height="10" rx="4" fill="${WOOD}" stroke="#7d5a2b" stroke-width="2"/></g>`;
// Mengene kesiti: parça dik bağlı, a: büküm açısı, l: üstte kalan boy, r: iç yarıçap gösterimi
const bend = (a, o = {}) => { const l = o.l || 60; return pic(320, 186, `<path d="M84 94H148V176H84Z" fill="${VISE}" stroke="${VD}" stroke-width="2"/><path d="M158 94H222V176H158Z" fill="${VISE}" stroke="${VD}" stroke-width="2"/>${o.gap ? `<path d="M148 ${94 - o.gap}H158V170H148Z" fill="${STEEL}" ${S2}/>` : `<rect x="148" y="94" width="10" height="66" fill="${STEEL}" ${S2}/>`}<g transform="rotate(${a} 158 ${94 - (o.gap || 0)})"><rect x="148" y="${94 - (o.gap || 0) - l}" width="10" height="${l}" fill="${STEEL}" ${S2}/></g>${o.mark ? line('M138 94H168', HOT, 4) : ''}${o.x || ''}`, 'Mengenede bükülen lama'); };
const BDO = [
  ['İşaretle', 'Büküm çizgisini <b>çizecekle</b> çiz.', 'Gönye kullan. Eğik çizgiden eğik bükülür.', () => pic(320, 130, `<rect x="30" y="48" width="260" height="38" fill="${STEEL}" ${S2}/>${line('M190 48V86', HOT, 4)}${line('M30 104H190M30 98V110M190 98V110', BL, 2.5)}${t(110, 124, 'Ölçü', 'middle', 15)}${t(190, 36, 'Büküm çizgisi', 'middle', 15)}`, 'Büküm çizgisinin işaretlenmesi')],
  ['Bağla', 'Çizgi çenenin <b>üst kenarıyla aynı hizada</b> olsun.', 'Parçayı dik bağla, mengeneyi iyi sık.', () => bend(0, { mark: 1 })],
  ['Dibinden vur', 'Çekici <b>çeneye yakın</b> yerden vur, yavaş yavaş bük.', 'Uçtan vurursan parça yay gibi kavislenir, köşe oluşmaz.', () => bend(34, { x: hammer(158, 60, -20) })],
  ['90°’ye getir', 'Parça çeneye yatana kadar <b>küçük vuruşlarla</b> sürdür.', 'Aynı yeri açıp yeniden bükme. Metal yorulur, kırılır.', () => bend(90, { x: hammer(196, 78, 0) })],
  ['Kontrol et', '<b>Gönye</b> ile açıya, cetvelle ölçüye bak.', 'Açı biraz açık kaldıysa mengenede hafifçe düzelt.', () => pic(320, 164, `<path d="M96 24H108V126H232V138H96Z" fill="${STEEL}" ${S2}/><path d="M112 30H136V98H206V122H112Z" fill="#aab4ba" ${S2}/>${t(172, 115, 'Gönye', 'middle', 13)}${ok(262, 80)}`, 'Bükülen parçanın gönyeyle kontrolü')],
];
const BT = {
  cek: ['Çekiç', 'Kalın lama', 'Mengenede bükerken kullanılır. Yüzeyde <b>iz bırakır</b>.', () => hammer(150, 92, 0, DARK)],
  tok: ['Tokmak', 'İnce sac, alüminyum', 'Plastik başı yüzeyi <b>ezmez</b>, iz bırakmaz.', () => hammer(150, 92, 0, OR)],
  pen: ['Pense', 'İnce sac, tel', 'Küçük parçayı tutup büker. Dişli çenesi iz yapabilir.', () => `<path d="M30 60H86Q104 60 112 70Q104 80 86 80H30Z" fill="#9aa5ab" ${S2}/>${line('M30 70H92', EDGE, 2)}<circle cx="116" cy="70" r="11" fill="#7b868c" ${S2}/>${line('M124 64Q160 34 290 40M124 76Q160 106 290 100', OR, 15)}`],
  kar: ['Kargaburnu', 'Tel ucu, halka', 'Ucu ince ve yuvarlaktır. Vidaya takılacak <b>tel halkasını</b> yapar.', () => `<path d="M26 66L92 58Q106 60 112 70Q106 80 92 82L26 74Z" fill="#9aa5ab" ${S2}/>${line('M30 70H92', EDGE, 2)}<circle cx="116" cy="70" r="11" fill="#7b868c" ${S2}/>${line('M124 64Q160 34 290 40M124 76Q160 106 290 100', BL, 15)}<circle cx="26" cy="104" r="14" stroke="#d98a3a" stroke-width="6"/>${line('M38 112H96', '#d98a3a', 6)}`],
};
const btFig = (k) => pic(320, 132, BT[k][3](), BT[k][0]);
const BERR = {
  ust: ['Çizgi yukarıda', 'Büküm çizgisi çeneden <b>yukarıda</b> kalmış. Parça çizgiden değil çenenin kenarından bükülür, ölçü kayar.', () => bend(0, { x: `${line('M138 74H168', HOT, 4)}${t(214, 79, 'Çizgi', 'middle', 15)}${no(262, 74)}` })],
  uc: ['Uçtan vurma', 'Çekiç <b>uca</b> vurulmuş. Köşe oluşmaz, parça kavislenir.', () => pic(320, 226, `<g transform="translate(0 40)"><path d="M84 94H148V176H84Z" fill="${VISE}" stroke="${VD}" stroke-width="2"/><path d="M158 94H222V176H158Z" fill="${VISE}" stroke="${VD}" stroke-width="2"/><path d="M148 160V94Q148 38 212 26L215 35Q158 48 158 94V160Z" fill="${STEEL}" ${S2}/>${hammer(204, 22, -14)}${no(60, 60)}</g>`, 'Uçtan vurulan lama kavislenir')],
  cat: ['Çatlama', 'Sert ya da kalın parça <b>keskin köşeye</b> bükülmüş, dışı çatlamış. Köşe biraz yuvarlak olmalı.', () => pic(320, 160, `<path d="M96 20H118V112H240V134H96Z" fill="${STEEL}" ${S2}/>${line('M96 134L104 124L100 118L112 110M92 120L104 116M108 138L108 126', HOT, 3.5)}${t(60, 150, 'Çatlak', 'middle', 15)}${no(276, 60)}`, 'Dış köşesi çatlamış parça')],
  tek: ['Tekrar bükme', 'Parça aynı yerden <b>açılıp yeniden</b> bükülmüş. Metal yorulur, koparak kırılır. Yanlış olduysa yeni parça hazırla.', () => bend(-38, { x: `${line('M112 40Q154 4 204 42M194 34L205 43L208 29M122 30L111 41L108 27', HOT, 4)}${no(262, 70)}` })],
};
// L parça: dış ölçüler a, b; kalınlık s. Kesme boyu ≈ iç ölçüler + her köşe için kalınlığın yarısı
const tr = (x) => `${x}`.replace('.', ',');
const lEx = () => ({ a: pick([25, 30, 35, 40, 50, 60]), b: pick([20, 25, 30, 40]), s: pick([2, 3, 4]) });
const lLen = (r) => r.a - r.s + r.b - r.s + r.s / 2;
const lFig = (r, o) => { const k = 2.6, w = r.a * k, h = r.b * k, s = Math.max(r.s * k, 5), x = (320 - w) / 2 + 12, y = 24; return pic(320, h + 66, `<path d="M${x} ${y}h${s}v${h - s}h${w - s}v${s}h${-w}Z" fill="${STEEL}" ${S2}/>${line(`M${x} ${y + h + 14}h${w}m0 -5v10M${x} ${y + h + 9}v10M${x - 14} ${y}v${h}m-5 0h10M${x - 19} ${y}h10`, HOT, 2.5)}${t(x + w / 2, y + h + 32, r.a, 'middle', 16)}${t(x - 34, y + h / 2 + 5, r.b, 'middle', 16)}${o ? `${line(`M${x + s} ${y + h - s - 9}h${w - s}m0 -4v8M${x + s + 9} ${y}v${h - s}m-4 0h8`, GR, 2.5)}${t(x + s + (w - s) / 2 + 8, y + h - s - 16, r.a - r.s, 'middle', 15)}${t(x + s + 28, y + (h - s) / 2 - 2, r.b - r.s, 'middle', 15)}` : ''}`, 'L biçimli parça ve dış ölçüleri'); };
const lSay = (r) => rows([['Kalınlık', `${r.s} mm`], ['Yatay iç', `${r.a} − ${r.s} = ${r.a - r.s}`], ['Dikey iç', `${r.b} − ${r.s} = ${r.b - r.s}`], ['Köşe payı', `${r.s} ÷ 2 = ${tr(r.s / 2)}`], ['Kesme boyu', `≈ ${tr(lLen(r))} mm`, 1]]);
const bNext = deckOf(() => [
  ...[0, 1, 2].map(() => () => { const r = lEx(), n = lLen(r); return [`Dış ölçüleri ${r.a} ve ${r.b} mm, kalınlığı ${r.s} mm. Kesme boyu yaklaşık kaç mm?`, `${tr(n)} mm`, [`${r.a + r.b + 2 * r.s} mm`, `${r.a + r.b} mm`, `${tr(n - 10)} mm`], `İç ölçüler ve köşe payı: ${r.a - r.s} + ${r.b - r.s} + ${tr(r.s / 2)} = ${tr(n)} mm.`, lFig(r)]; }),
  () => ['Büküm çizgisi nereye gelir?', 'Çenenin üst kenarına', ['Çenenin ortasına', 'Çenenin çok üstüne'], 'Parça çenenin kenarından bükülür.', bend(0, { mark: 1 })],
  () => ['Çekiç nereye vurulur?', 'Çeneye yakın yere', ['Parçanın ucuna', 'Mengeneye'], 'Uçtan vurulursa parça kavislenir.'],
  () => ['Bu parçada yanlış olan nedir?', 'Uçtan vurulmuş', ['Çizgi çizilmemiş', 'Parça çok kalın'], 'Köşe oluşmamış, parça kavislenmiş.', BERR.uc[2]()],
  () => ['İnce sac iz kalmadan neyle bükülür?', 'Plastik tokmakla', ['Çelik çekiçle', 'Noktayla', 'Eğeyle'], 'Tokmağın başı yüzeyi ezmez.'],
  () => ['Vidaya takılacak tel halkası neyle yapılır?', 'Kargaburnuyla', ['Tokmakla', 'Çekiçle', 'Testereyle'], 'Ucu ince ve yuvarlaktır.', btFig('kar')],
  () => ['Parça yanlış yerden büküldü. Ne yaparsın?', 'Yeni parça hazırlarım', ['Açıp aynı yerden bükerim', 'Birkaç kez ileri geri bükerim'], 'Aynı yerden tekrar bükülen metal kırılır.'],
  () => ['90° neyle kontrol edilir?', 'Gönyeyle', ['Kumpasla', 'Mikrometreyle', 'Gözle'], 'Gönye köşeye konur, ışığa tutulur.'],
]);
export const BEND_TOPIC = {
  id: 'bukme', title: 'Bükme', short: 'Mengenede bükme, kesme boyu, sık hatalar',
  html: tabs([['ale', 'Alet'], ['buk', 'Bük'], ['hat', 'Hata'], ['orn', 'Örnek'], ['soru', 'Alıştırma']], 'bk'),
  mount: (el) => {
    choose($('#bkale', el), [['k', Object.entries(BT).map(([k, v]) => [k, v[0]])]], ([k], c) => `${c(0)}${fig(btFig(k))}${rows([['Nerede', BT[k][1]]])}<p>${BT[k][2]}</p>`);
    steps($('#bkbuk', el), BDO, (i) => BDO[i][3]());
    $('#bkbuk', el).insertAdjacentHTML('afterend', '<div class="warn"><b>Güvenlik</b>Parmağını çene ile çekiç arasına koyma. <b class="in">Gözlük tak.</b> Keskin sacı eldivenle tut.</div>');
    choose($('#bkhat', el), [['k', Object.entries(BERR).map(([k, v]) => [k, v[0]])]], ([k], c) => `${c(0)}${fig(BERR[k][2]())}<p>${BERR[k][1]}</p>`);
    example($('#bkorn', el), { a: 40, b: 25, s: 3 }, lEx, (r, o) => `<p>Dış ölçüleri <b>${r.a}</b> ve <b>${r.b} mm</b>, kalınlığı <b>${r.s} mm</b> olan L parça bükülecek. Lama kaç mm kesilmeli?</p>${fig(lFig(r, o))}${o ? `${lSay(r)}<p>Önce <b>iç ölçüler</b> toplanır. Köşenin kendisi de biraz boy ister, bu yüzden <b>her köşe için kalınlığın yarısı</b> eklenir. Sonuç yaklaşıktır, önce bir deneme parçası bük.</p>` : ''}`);
    mountMcq($('#bksoru', el), bNext); mountTabs(el);
  },
};

// Test soruları ve föyler de kullanır
export { gritFig, sandFig, seqFig, grind, bend, btFig, BERR, BDO, lFig };
