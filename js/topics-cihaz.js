// 2.5 Takometre, 2.6 Desibelmetre, 2.7 Termometre
import { $ } from './util.js';
import { mountTabs, mountMcq } from './topics-b6.js';
import { rows } from './topics-diode.js';
import { pic, t, line, stepper, bindStep } from './topics-solder.js';
import { deckOf, tabs, choose, pick } from './topics-vam.js';
import { example } from './topics-guc.js';

const fig = (s) => `<div class="figure ld-fig">${s}</div>`;
const EDGE = '#59646b', DARK = '#2c3033', HOT = '#d0473a', GR = '#1f8a4c', BL = '#1f62a8', OR = '#e07b1f', YE = '#f2b632', STEEL = '#cfd6da';
const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const steps = (box, L, draw) => { const go = (i, f) => { box.innerHTML = stepper(L, i, draw, 'Baştan izle'); bindStep(box, i, L.length, go); if (f) $(f, box).focus({ preventScroll: true }); }; go(0); };
const no = (x, y, r = 10) => line(`M${x - r} ${y - r}L${x + r} ${y + r}M${x + r} ${y - r}L${x - r} ${y + r}`, HOT, 6);
const dash = (d, c, w = 3) => line(d, c, w).replace('/>', ' stroke-dasharray="7 6"/>');
const plain = (s) => s.replace(/<[^>]+>/g, '');
const num = (n) => `${n}`;

/* ---------- Motor ve el cihazı ---------- */
const motor = (x = 20, y = 44) => `<g transform="translate(${x} ${y})"><path d="M24 92L14 106H112L102 92Z" fill="#33566b"/><rect x="4" y="12" width="18" height="76" rx="6" fill="#33566b"/><rect x="20" y="6" width="88" height="88" rx="6" fill="#4f7f9c" stroke="#33566b" stroke-width="2"/>${[20, 32, 44, 56, 68, 80].map((v) => `<path d="M24 ${v}H104" stroke="#33566b" stroke-width="3"/>`).join('')}<rect x="42" y="-10" width="40" height="18" rx="3" fill="#33566b"/><rect x="46" y="38" width="36" height="22" rx="2" fill="#e9edef" stroke="#33566b" stroke-width="2"/><rect x="108" y="18" width="10" height="64" rx="3" fill="#33566b"/><rect x="118" y="42" width="34" height="16" fill="${STEEL}" stroke="${EDGE}" stroke-width="2"/></g>`;
const ground = '<rect y="150" width="320" height="24" fill="#cdbb95"/>';
const hand = (x, y, v, u, top = '') => `${top}<rect x="${x}" y="${y}" width="72" height="112" rx="12" fill="${YE}" stroke="${DARK}" stroke-width="3"/><rect x="${x + 8}" y="${y + 10}" width="56" height="42" rx="4" fill="#dfe8d8" stroke="${DARK}" stroke-width="2"/>${t(x + 36, y + 33, v, 'middle', 19)}${t(x + 36, y + 48, u, 'middle', 12)}<circle cx="${x + 36}" cy="${y + 78}" r="14" fill="${HOT}" stroke="${DARK}" stroke-width="2"/>`;

/* ===================== Takometre ===================== */
const disc = (n) => `<rect x="166" y="54" width="14" height="80" rx="3" fill="${STEEL}" stroke="${EDGE}" stroke-width="2"/>${n > 0 ? '<rect x="178" y="62" width="6" height="18" fill="#fff" stroke="#59646b" stroke-width="1.500"/>' : ''}${n > 1 ? '<rect x="178" y="108" width="6" height="18" fill="#fff" stroke="#59646b" stroke-width="1.500"/>' : ''}`;
const spin = line('M196 46Q212 94 196 140M190 131L196 141L206 134', BL, 3);
// v: ekran, n: bant sayısı, o: { spin, beam, x }
const tacho = (v, n = 1, o = {}) => pic(320, 174, `${ground}${motor()}${disc(n)}${o.spin ? spin : ''}${o.beam === 0 ? '' : dash(o.beam || 'M240 71H186', HOT)}${hand(242, 44, v, 'd/dk', '<rect x="234" y="62" width="10" height="18" rx="3" fill="#2c3033"/>')}${o.x || ''}`, 'Takometre ve motor');
const touch = (v) => pic(320, 174, `${ground}${motor()}<path d="M172 86L194 91V97L172 102Z" fill="${DARK}"/><rect x="192" y="90" width="50" height="8" fill="#8d979c" stroke="${EDGE}" stroke-width="1.500"/>${hand(242, 44, v, 'd/dk')}`, 'Temaslı takometre motor milinin ucunda');
const TT = {
  laz: ['Lazerli', () => tacho('1420', 1, { spin: 1 }), [['Temas', 'Yok'], ['Gerekli', 'Yansıtıcı bant']], 'Bant her turda ışığı <b>bir kez</b> geri gönderir. Cihaz bunları sayar.'],
  tem: ['Temaslı', () => touch('1420'), [['Temas', 'Milin ucuna değer'], ['Gerekli', 'Lastik uç']], 'Lastik uç milin <b>tam ortasına</b> tutulur. Çok bastırma, mili yavaşlatır. Dönen mile değdiği için yalnız <b>öğretmeninle</b> yapılır.'],
};
const TDO = [
  ['Motoru durdur', 'Enerjiyi kes, milin durmasını <b>bekle</b>.', 'Dönen mile asla bant yapıştırılmaz.', () => tacho('0', 0, { beam: 0 })],
  ['Bandı yapıştır', 'Diske <b>tek</b> yansıtıcı bant yapıştır.', 'Yüzey temiz olsun, bant dönerken fırlamasın.', () => tacho('0', 1, { beam: 0 })],
  ['Uzak dur', 'Motoru öğretmenin çalıştırır. Devrin <b>sabitlenmesini</b> bekle.', 'Saçını topla, kolunu ilikle. Dönen parçaya yaklaşma.', () => tacho('0', 1, { beam: 0, spin: 1 })],
  ['Lazeri banda tut', 'Işığı banda <b>dik</b> tut, tuşa bas.', 'Lazeri göze tutma. Uzaklık kılavuzda yazar, çoğunda 5–50 cm’dir.', () => tacho('1418', 1, { spin: 1 })],
  ['Oku', 'Sayı durulunca oku: <b>1420 d/dk</b>.', 'd/dk ile RPM aynıdır: dakikadaki devir.', () => tacho('1420', 1, { spin: 1 })],
];
const TERR = {
  iki: ['İki bant', () => tacho('2840', 2, { spin: 1 }), 'Cihaz her turda <b>iki</b> ışık sayar. Ekranda 2840 yazar, gerçek devir yarısıdır: 1420 d/dk.'],
  yok: ['Bant yok', () => tacho('---', 0, { spin: 1, x: no(206, 71, 8) }), 'Işık geri dönmez, cihaz <b>ölçemez</b>.'],
  egi: ['Eğik ışık', () => tacho('---', 1, { spin: 1, beam: 'M240 71L184 98', x: no(212, 120, 8) }), 'Işık bandı <b>kaçırır</b>. Sayı gidip gelir. Dik tut.'],
};
const RATED = [[2, 2850], [4, 1420], [6, 930]];
const tEx = () => { const [, r] = pick(RATED), bad = Math.random() < 0.45; return { r, m: Math.round((r * (bad ? 0.72 + Math.random() * 0.14 : 0.985 + Math.random() * 0.035)) / 5) * 5, bad }; };
const tSay = (e) => { const p = Math.round((Math.abs(e.m - e.r) / e.r) * 100); return `${rows([['Fark', `${Math.abs(e.m - e.r)} d/dk`], ['Yüzde', p < 1 ? '%1’den az' : `%${p}`, 1]])}<p>${e.bad ? '<b>Çok yavaş.</b> Motor zorlanıyor olabilir. Durdur, öğretmenine söyle.' : '<b>Normal.</b> Birkaç yüzde fark yükten ileri gelir.'}</p>`; };
const tNext = deckOf(() => [
  ...[0, 1].map(() => () => { const v = rnd(90, 290) * 10; return ['Diskte iki bant var. Gerçek devir kaçtır?', `${v / 2} d/dk`, [`${v} d/dk`, `${v * 2} d/dk`, `${v / 10} d/dk`], `Her turda iki ışık sayılır: ${v} / 2 = ${v / 2}.`, tacho(num(v), 2, { spin: 1 })]; }),
  ...[0, 1].map(() => () => { const e = tEx(); return [`Motorun etiketinde ${e.r} d/dk yazıyor. Ölçülen devir normal mi?`, e.bad ? 'Hayır, çok yavaş' : 'Evet, normal', [e.bad ? 'Evet, normal' : 'Hayır, çok yavaş'], `Fark ${Math.abs(e.m - e.r)} d/dk.`, tacho(num(e.m), 1, { spin: 1 })]; }),
  () => ['Takometre neyi ölçer?', 'Dakikadaki devri', ['Motorun gücünü', 'Motorun sıcaklığını', 'Motorun akımını'], 'Birimi d/dk, yani RPM’dir.'],
  () => ['Yansıtıcı bant ne zaman yapıştırılır?', 'Motor dururken', ['Motor dönerken', 'Motor yavaşlarken', 'Ölçümden sonra'], 'Önce enerji kesilir, milin durması beklenir.'],
  () => ['Temaslı takometre mile çok bastırılırsa ne olur?', 'Mil yavaşlar, devir az okunur', ['Devir çok okunur', 'Hiçbir şey olmaz', 'Cihaz sıcaklık ölçer'], 'Hafifçe değdirmek yeter.', touch('1390')],
  () => ['Lazerli takometre bandı nasıl kullanır?', 'Her turda dönen ışığı sayar', ['Bandın sıcaklığını ölçer', 'Bandın uzunluğunu ölçer'], 'Bir turda bir ışık gelir.', tacho('1420', 1, { spin: 1 })],
  () => ['Devir ölçerken neden eldiven ve bol kol olmaz?', 'Dönen mile dolanır', ['Lazeri keser', 'Ekranı kirletir'], 'Dönen parçadan uzak durulur.'],
  () => ['RPM ne demektir?', 'Dakikadaki devir', ['Saniyedeki devir', 'Saatteki devir', 'Motorun gücü'], 'Türkçesi d/dk.'],
  () => ['Ekrandaki sayı sürekli gidip geliyor. Ne yaparsın?', 'Işığı banda dik tutarım', ['Motora yaklaşırım', 'İkinci bant yapıştırırım', 'Mile bastırırım'], 'Eğik ışık bandı kaçırır.'],
]);
export const TACHO_TOPIC = {
  id: 'takometre', title: 'Takometre', short: 'Motor devri, yansıtıcı bant, ölçme hataları',
  html: tabs([['tur', 'Türler'], ['olc', 'Ölç'], ['hat', 'Hata'], ['orn', 'Örnek'], ['soru', 'Alıştırma']], 'ta'),
  mount: (el) => {
    choose($('#tatur', el), [['k', Object.entries(TT).map(([k, v]) => [k, v[0]])]], ([k], c) => `<p>Motor <b>dakikada kaç kez</b> dönüyor? Takometre bunu ölçer.</p>${c(0)}${fig(TT[k][1]())}${rows(TT[k][2])}<p>${TT[k][3]}</p>`);
    steps($('#taolc', el), TDO, (i) => TDO[i][3]());
    choose($('#tahat', el), [['k', Object.entries(TERR).map(([k, v]) => [k, v[0]])]], ([k], c) => `${c(0)}${fig(TERR[k][1]())}<p>${TERR[k][2]}</p>`);
    example($('#taorn', el), { r: 1420, m: 1435, bad: false }, tEx, (e, o) => `<p>Motorun etiketinde <b>${e.r} d/dk</b> yazıyor. Ölçülen devir normal mi?</p>${fig(tacho(num(e.m), 1, { spin: 1 }))}${o ? tSay(e) : ''}`);
    mountMcq($('#tasoru', el), tNext); mountTabs(el);
  },
};

/* ===================== Desibelmetre ===================== */
const mic = (x) => `<rect x="${x + 28}" y="32" width="16" height="14" fill="#8d979c"/><circle cx="${x + 36}" cy="22" r="16" fill="${DARK}"/>`;
const waves = line('M184 74Q196 94 184 114M198 64Q216 94 198 124M212 54Q236 94 212 134', OR, 3.500);
const sound = (v, x = '') => pic(320, 174, `${ground}${motor()}${waves}${hand(242, 44, v, 'dB(A)', mic(242))}${x}`, 'Desibelmetre motorun sesini ölçüyor');
const X = (v) => 16 + (v - 30) * 3.6;
const bar = (v) => pic(320, 106, `<rect x="${X(30)}" y="44" width="${X(80) - X(30)}" height="24" fill="#7cb668"/><rect x="${X(80)}" y="44" width="${X(85) - X(80)}" height="24" fill="#f5c518"/><rect x="${X(85)}" y="44" width="${X(110) - X(85)}" height="24" fill="${HOT}"/>${[30, 60, 85, 110].map((m) => `<path d="M${X(m)} 68v7" stroke="${DARK}" stroke-width="2"/>${t(X(m) + (m === 30 ? 4 : m === 110 ? -8 : 0), 92, m, 'middle', 15)}`).join('')}<path d="M${X(v)} 42l-9 -13h18z" fill="${DARK}"/>${t(Math.min(Math.max(X(v), 40), 280), 22, `${v} dB(A)`, 'middle', 17)}`, `Ses ölçeğinde ${v} desibel`);
const zone = (v) => (v >= 85 ? 2 : v >= 80 ? 1 : 0);
const ZONE = [['Takmak zorunlu değil', 'Ses sınırın altında. Yine de rahatsız ediyorsa takabilirsin.'], ['Kulaklık hazır olmalı', '80 dB(A) ve üstünde isteyen herkese kulaklık <b>verilir</b>.'], ['Kulaklık tak', '85 dB(A) ve üstünde kulaklık <b>zorunludur</b>.']];
const SND = { fis: ['Fısıltı', 30], kon: ['Konuşma', 60], sup: ['Süpürge', 75], mat: ['Matkap', 95] };
const DDO = [
  ['Aç, dBA seç', 'Cihazı aç, <b>A</b> ayarını seç.', 'dB(A) insan kulağının duyduğuna en yakın ölçüdür.', () => sound('0')],
  ['Yerini al', 'Motordan <b>1 metre</b> uzakta, aynı yükseklikte tut.', 'Arada engel olmasın.', () => sound('---', line('M176 160H240M184 154L176 160L184 166M232 154L240 160L232 166', DARK, 2.5) + t(208, 147, '1 m', 'middle', 15))],
  ['Çevreyi sustur', 'Konuşmayı kes, öbür makineleri <b>kapat</b>.', 'Cihaz bütün sesleri birlikte ölçer.', () => sound('---')],
  ['Mikrofonu çevir', 'Mikrofon sese <b>baksın</b>, cihazı oynatma.', 'Rüzgâr ve parmak sesi sayıyı büyütür.', () => sound('71')],
  ['Oku', 'Sayı oynuyorsa <b>SLOW</b> seç, sonra oku: 72 dB(A).', 'En yüksek sesi görmek için MAX tuşuna bas.', () => sound('72')],
];
const dEx = () => pick([rnd(48, 78), rnd(80, 84), rnd(86, 104)]);
const dNext = deckOf(() => [
  ...[0, 1, 2].map(() => () => { const v = dEx(), z = zone(v); return ['Bütün gün bu seste çalışılacak. Ne gerekir?', ZONE[z][0], ZONE.filter((_, i) => i !== z).map((q) => q[0]), plain(ZONE[z][1]), sound(num(v))]; }),
  () => ['Desibelmetre neyi ölçer?', 'Sesin düzeyini', ['Işığı', 'Devri', 'Sıcaklığı'], 'Birimi dB, yani desibeldir.'],
  () => { const v = rnd(70, 92); return [`Bir makine ${v} dB. Yanına aynısı konursa kaç dB olur?`, `${v + 3} dB`, [`${v * 2} dB`, `${v} dB`, `${v + 30} dB`], 'Desibel toplanmaz. İki eşit ses 3 dB artırır.']; },
  () => ['Kulaklık kaç desibelde zorunlu olur?', '85 dB(A)', ['60 dB(A)', '40 dB(A)', '120 dB(A)'], '80 dB(A) düzeyinde hazır bulundurulur, 85 dB(A) düzeyinde takılır.', bar(85)],
  () => ['Ölçerken neden öbür makineler kapatılır?', 'Cihaz bütün sesleri birlikte ölçer', ['Elektrik kesilmesin diye', 'Pil bitmesin diye'], 'Yalnız motorun sesi istenir.'],
  () => ['SLOW ayarı ne işe yarar?', 'Oynayan sayıyı yavaşlatır', ['Motoru yavaşlatır', 'Sesi azaltır', 'En yüksek sesi gösterir'], 'En yüksek ses için MAX kullanılır.'],
  () => ['Sesten uzaklaşınca ölçü nasıl değişir?', 'Azalır', ['Artar', 'Değişmez'], 'Açık alanda uzaklık iki katına çıkınca ses yaklaşık 6 dB azalır.'],
  () => ['Hangi ses en yüksektir?', 'Matkap', ['Konuşma', 'Fısıltı', 'Süpürge'], 'Matkap yaklaşık 95 dB(A) düzeyindedir.'],
  () => ['İşitme kaybı nasıldır?', 'Yavaş gelir, geri dönmez', ['Uyuyunca geçer', 'Yalnız yaşlılarda olur'], 'Bu yüzden kulaklık baştan takılır.'],
]);
export const SOUND_TOPIC = {
  id: 'desibelmetre', title: 'Desibelmetre', short: 'Ses ölçme, dB, kulaklık ne zaman takılır',
  html: tabs([['ses', 'Ses'], ['olc', 'Ölç'], ['iki', '+3 dB'], ['orn', 'Örnek'], ['soru', 'Alıştırma']], 'de'),
  mount: (el) => {
    choose($('#deses', el), [['k', Object.entries(SND).map(([k, v]) => [k, v[0]])]], ([k], c) => `<p>Ses <b>desibel</b> (dB) ile ölçülür. Kulağın duyuşuna göre ayarlanmış ölçü <b>dB(A)</b> diye yazılır.</p>${c(0)}${fig(bar(SND[k][1]))}${rows([[SND[k][0], `≈ ${SND[k][1]} dB(A)`, 1]])}<p>${ZONE[zone(SND[k][1])][1]}</p>`);
    $('#deses', el).insertAdjacentHTML('afterend', '<p class="small muted">Ses değerleri yaklaşıktır. 80 ve 85 dB(A) sınırları, 8 saatlik çalışma içindir.</p><p class="small"><a href="#/konu/koruyucu-donanim?birim=tee9-1">Koruyucu Donanımlar ›</a></p>');
    steps($('#deolc', el), DDO, (i) => DDO[i][3]());
    $('#deiki', el).innerHTML = `<p>Bir matkap 90 dB. Yanında <b>bir matkap daha</b> çalışırsa kaç dB olur?</p>${fig(pic(320, 120, `${[[16, '90'], [124, '90'], [232, '93']].map(([x, v], i) => `<rect x="${x}" y="26" width="72" height="64" rx="10" fill="${i === 2 ? HOT : YE}" stroke="${DARK}" stroke-width="2.500"/>${t(x + 36, 56, v, 'middle', 26)}${t(x + 36, 78, 'dB', 'middle', 15)}`).join('')}${t(106, 68, '+', 'middle', 28)}${t(214, 68, '=', 'middle', 28)}`, '90 dB ile 90 dB birlikte 93 dB eder'))}${rows([['İki eşit ses', '+3 dB', 1], ['On eşit ses', '+10 dB']])}<div class="warn"><b>Küçük görünür, küçük değildir</b>Desibel <b class="in">toplanmaz</b>. 3 dB artış, kulağa gelen ses enerjisinin iki katı demektir.</div><h3>Uzaklaşınca</h3><p>Açık alanda uzaklık <b>iki katına</b> çıkınca ses yaklaşık <b>6 dB</b> azalır.</p>${rows([['1 metrede', '72 dB(A)'], ['2 metrede', '≈ 66 dB(A)', 1]])}<p>Kapalı atölyede ses duvarlardan yansır, bu yüzden daha az azalır.</p>`;
    example($('#deorn', el), 88, dEx, (v, o) => `<p>Bütün gün bu seste çalışacaksın. Kulaklık gerekir mi?</p>${fig(sound(num(v)))}${o ? `${fig(bar(v))}<div class="note"><b>${ZONE[zone(v)][0]}</b><span>${ZONE[zone(v)][1]}</span></div>` : ''}`);
    mountMcq($('#desoru', el), dNext); mountTabs(el);
  },
};

/* ===================== Termometre ===================== */
const gun = (x, y, v) => `<path d="M${x} ${y}H${x + 92}Q${x + 100} ${y} ${x + 100} ${y + 10}V${y + 34}H${x + 84}L${x + 94} ${y + 92}H${x + 62}L${x + 50} ${y + 38}H${x}Z" fill="${YE}" stroke="${DARK}" stroke-width="3"/><rect x="${x - 8}" y="${y + 8}" width="10" height="22" rx="3" fill="${DARK}"/><path d="M${x + 50} ${y + 40}Q${x + 38} ${y + 50} ${x + 46} ${y + 62}" stroke="${DARK}" stroke-width="5"/><rect x="${x + 20}" y="${y + 6}" width="66" height="26" rx="3" fill="#dfe8d8" stroke="${DARK}" stroke-width="2"/>${t(x + 53, y + 25, `${v} °C`, 'middle', 14)}`;
const therm = (v, x = '') => pic(320, 174, `${ground}${motor()}<path d="M206 74L122 58V94Z" fill="${HOT}" opacity=".22"/>${dash('M206 74H122', HOT, 2)}<circle cx="120" cy="75" r="5" fill="${HOT}"/>${gun(214, 54, v)}${x}`, 'Kızılötesi termometre motorun gövdesini ölçüyor');
// Leke: o = uzaklık/leke oranı 12
const spotFig = (d, size, s) => { const r = Math.max(6, (d / 12) * 8), h = size * 8; return pic(320, 170, `<rect x="30" y="${80 - h / 2}" width="20" height="${h}" fill="#b5562f" stroke="#6d2f15" stroke-width="2"/>${t(40, 160, `${size} cm`, 'middle', 15)}<path d="M206 80L54 ${80 - r / 2}V${80 + r / 2}Z" fill="${HOT}" opacity=".28"/><path d="M54 ${80 - r / 2}V${80 + r / 2}" stroke="${HOT}" stroke-width="5"/>${line('M60 138H204M68 132L60 138L68 144M196 132L204 138L196 144', DARK, 2)}${t(132, 160, `${d} cm`, 'middle', 15)}${gun(214, 60, s)}`, `Termometre ${d} santimetre uzakta`); };
const TH = {
  kiz: ['Kızılötesi', () => therm('58'), [['Temas', 'Yok'], ['Ölçtüğü', 'Yüzeyin sıcaklığı'], ['Nerede', 'Motor, sigorta, pano']], 'Her sıcak cisim görünmeyen bir ışık yayar. Cihaz bunu ölçer. Lazer yalnız <b>nişan</b> içindir.'],
  pro: ['Problu', () => pic(320, 160, `<rect x="30" y="112" width="120" height="16" fill="#b5562f" stroke="#6d2f15" stroke-width="2"/>${line('M92 110L112 64', '#8d979c', 6)}${line('M112 64Q140 10 190 40T244 70', DARK, 4)}${hand(236, 30, '210', '°C')}`, 'Problu termometre'), [['Temas', 'Uç parçaya değer'], ['Nerede', 'Havya ucu, sıvı, hava']], 'Ucun ısınması için <b>biraz bekle</b>. Parlak metalde kızılötesinden daha doğru ölçer.'],
  civ: ['Sıvılı', () => pic(320, 160, `<rect x="150" y="14" width="20" height="112" rx="10" fill="#fff" stroke="${EDGE}" stroke-width="2.500"/><circle cx="160" cy="132" r="17" fill="${HOT}" stroke="${EDGE}" stroke-width="2.500"/><rect x="156" y="62" width="8" height="66" fill="${HOT}"/>${[0, 10, 20, 30, 40].map((v, i) => `<path d="M172 ${110 - i * 22}h9" stroke="${DARK}" stroke-width="2"/>${t(200, 115 - i * 22, v, 'middle', 14)}`).join('')}`, 'Sıvılı termometre'), [['Temas', 'Ortamın içinde durur'], ['Nerede', 'Oda sıcaklığı']], 'Sıvı ısınınca genleşir, <b>yükselir</b>. Elektrikli parçada kullanılmaz, kırılır.'],
};
const HDO = [
  ['Aç, °C seç', 'Cihazı aç, birimi <b>°C</b> yap.', '°F başka birimdir: 58 °C, 136 °F’tır.', () => therm('--')],
  ['Uzaklığı ayarla', 'Yaklaşık <b>30 cm</b> uzakta dur. Uzaklaştıkça ölçtüğün yer büyür.', 'Cihazda <b>12:1</b> yazıyorsa 12 cm uzaktan 1 cm’lik, 30 cm uzaktan 2,5 cm’lik yeri ölçer.', () => therm('--')],
  ['Nişan al', 'Lazeri ölçeceğin <b>noktaya</b> tut.', 'Lazeri göze ve parlak yüzeye tutma.', () => therm('--')],
  ['Tetiğe bas', 'Basılı tut, sayı durulunca bırak: <b>58 °C</b>.', 'Boyalı, mat bir yer seç. Parlak metal yanıltır.', () => therm('58')],
  ['Yorumla', 'Birkaç noktayı ölç, <b>en sıcak</b> yeri bul.', 'Motora elinle dokunup deneme. 60 °C’lik metal eli yakar.', () => therm('63')],
];
const HERR = {
  par: ['Parlak yüzey', 'Parlak metal az ışık yayar, çevreyi de yansıtır. Sıcaklık genellikle <b>düşük</b> görünür. Üzerine mat bant yapıştır, bandı ölç.'],
  cam: ['Cam', 'Cihaz camın <b>arkasını göremez</b>, camın kendi sıcaklığını ölçer. Pano camının arkasındaki parça ölçülmez.'],
  uza: ['Uzak', 'Uzaklaşınca leke büyür, parçanın <b>çevresini de</b> ölçer. Küçük parçaya yaklaş.'],
};
const errFig = { par: () => pic(320, 160, `<rect x="30" y="40" width="26" height="84" fill="#e9eef1" stroke="${EDGE}" stroke-width="2"/>${line('M36 50V92M44 46V76', '#fff', 4)}<rect x="30" y="100" width="26" height="20" fill="${DARK}"/>${dash('M206 72H58', HOT, 2)}${line('M58 72L100 24M90 26L101 23L102 34', OR, 3)}${t(66, 116, 'Mat bant', 'start', 14)}${gun(214, 50, '34')}`, 'Parlak yüzeyden yansıyan ışık'), cam: () => pic(320, 160, `<rect x="26" y="48" width="34" height="60" rx="4" fill="#b5562f"/>${t(43, 128, '90 °C', 'middle', 14)}<rect x="104" y="20" width="10" height="112" fill="#a9d4ea" stroke="#5c93ad" stroke-width="2"/>${t(109, 150, 'Cam', 'middle', 14)}${dash('M206 72H116', HOT, 2)}${no(84, 76, 9)}${gun(214, 50, '27')}`, 'Cam arkasındaki parça ölçülemez'), uza: () => spotFig(96, 4, '41') };
const hEx = () => { const d = pick([12, 24, 36, 48, 60, 96]), sz = pick([2, 4, 6, 8]); return d / 12 === sz ? { d, s: sz + 2 > 10 ? 10 : sz + 2 } : { d, s: sz }; };
const hok = (e) => e.d / 12 < e.s;
const hNext = deckOf(() => [
  ...[0, 1].map(() => () => { const d = pick([24, 36, 48, 60, 96]); return [`Cihazda 12:1 yazıyor. ${d} cm uzaktan ölçülen lekenin çapı kaç cm’dir?`, `${d / 12} cm`, [`${d / 6} cm`, `${d} cm`, '12 cm'], `${d} / 12 = ${d / 12} cm.`]; }),
  ...[0, 1].map(() => () => { const e = hEx(), y = hok(e); return [`Leke ${e.d / 12} cm, parça ${e.s} cm. Ölçü güvenilir mi?`, y ? 'Evet' : 'Hayır, yaklaşmalı', [y ? 'Hayır, yaklaşmalı' : 'Evet'], y ? 'Leke parçanın içinde kalıyor.' : 'Leke parçadan büyük, çevreyi de ölçüyor.', spotFig(e.d, e.s, '--')]; }),
  () => ['Termometredeki lazer ne işe yarar?', 'Nişan almaya', ['Sıcaklığı ölçmeye', 'Parçayı ısıtmaya', 'Uzaklığı ölçmeye'], 'Sıcaklığı öndeki algılayıcı ölçer.', therm('58')],
  () => ['Parlak metal gövde nasıl ölçülür?', 'Mat bant yapıştırılır, bant ölçülür', ['Uzaktan ölçülür', 'Camın arkasından ölçülür', 'Islatılır'], 'Parlak yüzey az ışık yayar, çevreyi yansıtır.'],
  () => ['Pano camının arkasındaki sigorta kızılötesiyle ölçülür mü?', 'Hayır, camı ölçer', ['Evet, lazer camdan geçer', 'Evet, yakınsa'], 'Lazer geçse de cihaz camın sıcaklığını okur.', errFig.cam()],
  () => ['Motorun ısındığı nasıl anlaşılır?', 'Termometreyle ölçülür', ['Elle dokunulur', 'Su dökülür', 'Koklanır'], '60 °C’lik metal eli yakar.'],
  () => ['Havya ucunun sıcaklığı hangisiyle daha doğru ölçülür?', 'Problu termometre', ['Sıvılı termometre', 'Takometre', 'Lüksmetre'], 'Havya ucu küçük ve parlaktır.'],
  () => ['Motorun devrini hangi alet ölçer?', 'Takometre', ['Termometre', 'Desibelmetre', 'Lüksmetre'], 'Termometre sıcaklığı, desibelmetre sesi ölçer.'],
  () => ['Motorun sesini hangi alet ölçer?', 'Desibelmetre', ['Termometre', 'Takometre', 'Lüksmetre'], 'Birimi dB’dir.'],
]);
export const THERMO_TOPIC = {
  id: 'termometre', title: 'Termometre', short: 'Kızılötesi ölçme, leke büyüklüğü, parlak yüzey',
  html: tabs([['tur', 'Türler'], ['olc', 'Ölç'], ['hat', 'Hata'], ['orn', 'Örnek'], ['soru', 'Alıştırma']], 'te'),
  mount: (el) => {
    choose($('#tetur', el), [['k', Object.entries(TH).map(([k, v]) => [k, v[0]])]], ([k], c) => `${c(0)}${fig(TH[k][1]())}${rows(TH[k][2])}<p>${TH[k][3]}</p>`);
    steps($('#teolc', el), HDO, (i) => HDO[i][3]());
    $('#teolc', el).insertAdjacentHTML('afterend', '<div class="note"><b>Emisivite ayarı</b>Emisivite, yüzeyin ısı ışımasını ne kadar iyi yaydığını gösterir. Boyalı, mat yüzeylerde genellikle <b class="in">0,95</b> seçilir. Parlak metalde bu değer çok daha küçüktür.</div>');
    choose($('#tehat', el), [['k', Object.entries(HERR).map(([k, v]) => [k, v[0]])]], ([k], c) => `${c(0)}${fig(errFig[k]())}<p>${HERR[k][1]}</p>`);
    example($('#teorn', el), { d: 60, s: 4 }, hEx, (e, o) => `<p>Cihazda <b>12:1</b> yazıyor. 12 cm uzakta 1 cm’lik yeri ölçer. Bu ölçü güvenilir mi?</p>${fig(spotFig(e.d, e.s, '--'))}${o ? `${rows([['Leke', `${e.d / 12} cm`], ['Parça', `${e.s} cm`]])}<p>${hok(e) ? '<b>Güvenilir.</b> Leke parçanın içinde kalıyor.' : `<b>Yaklaş.</b> Leke parçadan büyük. En çok ${e.s * 12} cm uzakta dur.`}</p>` : ''}`);
    mountMcq($('#tesoru', el), hNext); mountTabs(el);
  },
};

// Test soruları ve föyler de kullanır
export { motor, tacho, sound, therm, bar, spotFig };
