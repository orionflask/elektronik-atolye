// Patern çizimi: şemadan bakır yollara, çizim kuralları, ayna görüntüsü
import { $, $$, shuffle } from './util.js';
import { mountTabs, mountMcq } from './topics-b6.js';
import { chips, rows, nb } from './topics-diode.js';
import { pic, t, line, stepper, bindStep, INK, CU } from './topics-solder.js';

const pick = (a) => a[Math.floor(Math.random() * a.length)];
const BOARD = '#dcc892', EDGE = '#8d5216';
const pad = (x, y, r = 9, h = 3.5, sq) => `${sq ? `<rect x="${x - r}" y="${y - r}" width="${r * 2}" height="${r * 2}" fill="${CU}" stroke="${EDGE}" stroke-width="1.200"/>` : `<circle cx="${x}" cy="${y}" r="${r}" fill="${CU}" stroke="${EDGE}" stroke-width="1.200"/>`}<circle cx="${x}" cy="${y}" r="${h}" fill="#fff" stroke="${EDGE}" stroke-width="1"/>`;

/* ---------- Örnek kartlar (320 × 200, üstten görünüş) ---------- */
// R: [ad, x1, x2, y], T: her satır bir bağlantı. LED ve klemens her kartta aynı yerde
const LED = [244, 80, 120];
const END = [[244, 120], [228, 136], [56, 136]];
const CARD = {
  seri: { n: 'Bir direnç ve LED seri', jp: 64, R: [['R1', 104, 184, 64]], T: [[[[56, 64], [104, 64]]], [[[184, 64], [228, 64], [244, 80]]], [END]] },
  iki: { n: 'İki direnç ve LED seri', jp: 64, R: [['R1', 84, 140, 64], ['R2', 166, 218, 64]], T: [[[[56, 64], [84, 64]]], [[[140, 64], [166, 64]]], [[[218, 64], [228, 64], [244, 80]]], [END]] },
  par: { n: 'Paralel iki direnç, LED’e seri', jp: 48, R: [['R1', 104, 184, 48], ['R2', 104, 184, 98]], T: [[[[56, 48], [104, 48]], [[104, 48], [104, 98]]], [[[184, 98], [184, 48], [212, 48], [244, 80]]], [END]] },
};
const NET = ['#c0392b', '#12855a', '#2f5f8f'];
// o: flip LED ters · lit LED yanıyor · m ayna · parts · pads · tracks · soft (yollar alttan görünür) · net (renkli) · fs yazı boyu · grid
function card(k, o = {}) {
  const C = CARD[k], X = (x) => (o.m ? 320 - x : x), fs = o.fs ?? 15;
  const T = o.T || C.T;
  let s = `<rect x="18" y="14" width="284" height="172" rx="6" fill="${o.grid ? '#fff' : BOARD}" stroke="${o.grid ? '#8b9499' : '#8f7740'}" stroke-width="2"/>`;
  if (o.grid) { let g = ''; for (let x = 28; x < 300; x += 10) g += `M${x} 15V185`; for (let y = 24; y < 186; y += 10) g += `M19 ${y}H301`; s += line(g, '#e3b9a0', 0.8); }
  if (o.tracks) s += `<g${o.soft ? ' opacity=".62"' : ''}>${T.map((n, i) => n.map((p) => line(`M${p.map(([x, y]) => `${X(x)} ${y}`).join('L')}`, o.net ? NET[i] : CU, 9)).join('')).join('')}</g>`;
  const P = [[56, C.jp, 1], [56, 136], ...C.R.flatMap(([, a, b, y]) => [[a, y], [b, y]]), [LED[0], LED[1]], [LED[0], LED[2]]];
  if (o.pads) s += P.map(([x, y, sq]) => pad(X(x), y, 9, 3.5, sq)).join('');
  if (o.parts) {
    const f = o.pads ? '.5' : '1';
    s += `<rect x="${Math.min(X(40), X(72))}" y="${C.jp - 18}" width="32" height="${172 - C.jp}" rx="3" fill="#4f9a6a" fill-opacity="${o.pads ? '.25' : '1'}" stroke="#1b5a42" stroke-width="2"/>`;
    if (!o.pads) s += `<circle cx="${X(56)}" cy="${C.jp}" r="9" fill="#d7dcdf" stroke="#59646b" stroke-width="1.500"/><circle cx="${X(56)}" cy="136" r="9" fill="#d7dcdf" stroke="#59646b" stroke-width="1.500"/>`;
    s += C.R.map(([, a, b, y]) => { const c = (a + b) / 2, w = Math.min(44, b - a - 22); return `${line(`M${X(a)} ${y}H${X(b)}`, '#7d8589', 3)}<rect x="${X(c) - w / 2}" y="${y - 9}" width="${w}" height="18" rx="7" fill="#e2c48d" fill-opacity="${f}" stroke="#7a5b24" stroke-width="1.800"/>${o.pads ? '' : line(`M${X(c) - w / 4} ${y - 8}v16`, '#ef6c00', 4) + line(`M${X(c)} ${y - 8}v16`, '#ef6c00', 4) + line(`M${X(c) + w / 4} ${y - 8}v16`, '#6d3b1d', 4)}`; }).join('');
    // LED: düz kenar katot tarafında (altta)
    if (o.lit) s += `<circle cx="${X(244)}" cy="100" r="44" fill="#ff5a3c" fill-opacity=".35"/>`;
    s += `<path${o.flip ? ` transform="rotate(180 ${X(244)} 100)"` : ''} d="M${X(244) - 22} 119A29 29 0 1 1 ${X(244) + 22} 119Z" fill="#e0463a" fill-opacity="${o.pads ? '.22' : '1'}" stroke="#8e1f17" stroke-width="2"/>`;
    if (o.pads) s += pad(X(244), 80) + pad(X(244), 120);
    else s += `<circle cx="${X(244)}" cy="94" r="13" fill="${o.lit ? '#fff3c4' : '#ff8a80'}" fill-opacity="${o.lit ? 1 : 0.7}"/>`;
  }
  if (o.names) s += `${C.R.map(([n, a, b, y]) => t(X((a + b) / 2), y - 17, n, 'middle', fs)).join('')}${t(X(244), 146 + fs * 0.6, 'LED', 'middle', fs)}`;
  if (o.sign ?? o.names) s += `${t(X(30), C.jp + fs * 0.35, '+', 'middle', fs + 4)}${t(X(30), 136 + fs * 0.35, '−', 'middle', fs + 4)}`;
  return s;
}
const at = (x, y, s, b) => `<g transform="translate(${x} ${y}) scale(${s})">${b}</g>`;
const full = (k, o, n) => pic(320, 200, card(k, o), n);

/* ---------- Şema ---------- */
const zig = (x, y) => line(`M${x} ${y}l5 -8l10 16l10 -16l10 16l10 -16l10 16l5 -8`, INK, 2.4);
const ledSym = (x, y) => `<path d="M${x} ${y - 12}V${y + 12}L${x + 22} ${y}Z" fill="#fff" stroke="${INK}" stroke-width="2.400"/>${line(`M${x + 22} ${y - 12}V${y + 12}`, INK, 2.4)}${line(`M${x + 8} ${y - 18}l8 -10m-5 1l5 -1l0 5M${x + 18} ${y - 16}l8 -10m-5 1l5 -1l0 5`, INK, 1.8)}`;
const term = (x, y, s, tx) => `<circle cx="${x}" cy="${y}" r="5" fill="#fff" stroke="${INK}" stroke-width="2.400"/>${t(tx, y + 6, s, 'middle', 19)}`;
const SCHEMA = `${line('M49 62H92M152 62H254V66M254 126V152H49', INK, 2.4)}${zig(92, 62)}${line('M254 66V84M254 106V126', INK, 2.4)}<g transform="rotate(90 254 84)">${ledSym(254, 84)}</g>${term(44, 62, '+', 26)}${term(44, 152, '−', 26)}${t(122, 44, 'R1', 'middle', 16)}${t(234, 101, 'LED', 'end', 16)}`;

/* ---------- Tanı ---------- */
const VIEW = [
  ['sema', 'Şema', 'Elemanların birbirine <b>nasıl bağlandığını</b> gösterir.', () => pic(320, 200, SCHEMA, 'Devrenin şeması')],
  ['yer', 'Yerleşim', 'Elemanların plaketteki <b>yerini</b> gösterir.', () => full('seri', { parts: 1, names: 1 }, 'Elemanların plaketteki yeri')],
  ['pat', 'Patern', 'Elemanları bağlayan <b>bakır yolları</b> gösterir.', () => full('seri', { pads: 1, tracks: 1, names: 1 }, 'Bakır yollar ve pedler')],
];
const mini = (b, n) => pic(150, 92, `<rect x="8" y="8" width="134" height="76" rx="5" fill="${BOARD}"/>${b}`, n);
const tr = (d, w = 8) => `<path d="${d}" stroke="${CU}" stroke-width="${w}"/>`;
const TERMS = [
  ['Ped (pad)', 'Bacağın lehimlendiği bakır ada.', pad(75, 46, 22, 7)],
  ['Yol', 'Pedleri bağlayan bakır çizgi.', tr('M30 62H70L100 32H122', 10) + pad(30, 62, 11) + pad(122, 32, 11)],
  ['Delik', 'Bacağın geçtiği yer. Pedin ortasında açılır.', `${pad(75, 46, 24, 10)}<circle cx="75" cy="46" r="10" fill="#2c3033"/>`],
  ['Atlama teli', 'Yolun geçemediği yerde, üstten takılan tel.', `${tr('M75 10V82', 10)}${pad(30, 46, 11)}${pad(120, 46, 11)}${line('M30 46Q75 14 120 46', '#1d3d5e', 7)}${line('M30 46Q75 14 120 46', '#4f86bd', 4)}`],
];
const TANI = `<p><b>Baskı devre (PCB)</b>, elemanları bakır yollarla birbirine bağlayan karttır. <b>Patern</b>, devre şemasının bu bakır yollara dönüştürülmüş çizimidir.</p>
  <h3>Aynı devre, üç görünüş</h3><div id="pcV"></div>
  <h3>Dört terim</h3><div class="bj-two ld-tools">${TERMS.map(([n, d, b]) => `<figure>${mini(b, n)}<figcaption><b>${n}</b>${d}</figcaption></figure>`).join('')}</div>`;
function mountView(P) {
  const draw = (k, f) => {
    const v = VIEW.find((x) => x[0] === k);
    P.innerHTML = `${chips('v', VIEW.map((x) => [x[0], x[1]]), k)}<div class="figure ld-fig">${v[3]()}</div><p>${v[2]}</p>`;
    $$('[data-v]', P).forEach((b) => b.addEventListener('click', () => draw(b.dataset.v, 1)));
    if (f) $(`[data-v=${k}]`, P).focus({ preventScroll: true });
  };
  draw('sema');
}

/* ---------- Çiz: adımlar ---------- */
const dot = (x, y, i, r = 11) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${NET[i]}" stroke="#fff" stroke-width="2"/>${t(x, y + 5, i + 1, 'middle', 14).replace(INK, '#fff')}`;
const CHECK = () => `${line('M30 40H96', NET[0], 4)}${line('M156 40H216', NET[1], 4)}${line('M238 40H290', NET[2], 4)}${zig(96, 40)}${ledSym(216, 40)}${t(18, 46, '+', 'middle', 19)}${t(302, 46, '−', 'middle', 19)}${t(126, 24, 'R1')}${dot(62, 40, 0)}${dot(186, 40, 1)}${dot(264, 40, 2)}
  ${at(58, 72, 0.64, card('seri', { pads: 1, tracks: 1, net: 1, sign: 1, fs: 20 }))}${dot(58 + 80 * 0.64, 72 + 40 * 0.64, 0, 10)}${dot(58 + 208 * 0.64, 72 + 40 * 0.64, 1, 10)}${dot(58 + 150 * 0.64, 72 + 160 * 0.64, 2, 10)}`;
const PAIR = () => `${at(3, 62, 0.48, card('seri', { pads: 1, tracks: 1, names: 1, fs: 26 }))}${at(163, 62, 0.48, card('seri', { pads: 1, tracks: 1, names: 1, fs: 26, m: 1 }))}${line('M160 30V190', '#c0392b', 2.5).replace('/>', ' stroke-dasharray="7 7"/>')}${t(80, 48, 'Üstten')}${t(240, 48, 'Bakır yüz')}${t(160, 208, 'ayna', 'middle', 14)}`;
const mid = (b) => `<g transform="translate(0 7)">${b}</g>`;
const STEPS = [
  ['Şemayı çiz', 'Devrenin şemasını çiz. Her elemana <b>ad ver</b>.', 'Adlar sonra yerleşimde ve kontrolde işine yarar.', () => mid(SCHEMA)],
  ['Elemanları yerleştir', 'Önce <b>plaketin boyutunu</b> belirle. Sonra elemanları <b>üstten bakar gibi</b> diz.', 'Şemadaki sıraya yakın dizersen yollar kısa olur ve kesişmez.', () => mid(card('seri', { parts: 1, names: 1 }))],
  ['Pedleri işaretle', 'Milimetrik kâğıtta her bacağın yerine bir <b>ped</b> çiz.', 'Pedlerin arası, elemanın bacak aralığı kadar olmalı. Elemanı kâğıda koyup ölç.', () => mid(card('seri', { pads: 1, names: 1, grid: 1 }))],
  ['Yolları çiz', 'Şemada bağlı olan pedleri <b>yollarla birleştir</b>.', 'Köşeleri eğik dön. Yollar kesişmesin.', () => mid(card('seri', { pads: 1, tracks: 1, names: 1, grid: 1 }))],
  ['Şemayla karşılaştır', 'Şemadaki her bağlantıyı paternde bul. Burada <b>3 bağlantı</b> var.', 'Fazla yol kısa devre, eksik yol açık devre yapar.', CHECK],
  ['Aynasını al', 'Çizimi <b>sağdan sola çevir</b>. Bakır yüze bu görüntü çizilir.', 'Nedeni ve elle nasıl alındığı “Ayna” bölümünde.', PAIR],
];
function mountDraw(P) {
  const fig = (i) => pic(320, 214, STEPS[i][3](), `${i + 1}. adım: ${STEPS[i][0]}`);
  const go = (i, f) => { P.innerHTML = stepper(STEPS, i, fig, 'Baştan izle'); bindStep(P, i, STEPS.length, go); if (f) $(f, P).focus({ preventScroll: true }); };
  go(0);
}

/* ---------- Kurallar ---------- */
const res = (x, y, a) => `<g transform="translate(${x} ${y}) rotate(${a})">${line('M-26 0H26', '#7d8589', 3)}<rect x="-15" y="-7" width="30" height="14" rx="5" fill="#e2c48d" stroke="#7a5b24" stroke-width="1.600"/>${pad(-28, 0, 6, 2.2)}${pad(28, 0, 6, 2.2)}</g>`;
const VIDA = (x, y) => `<circle cx="${x}" cy="${y}" r="8" fill="#fff" stroke="${INK}" stroke-width="2"/>${line(`M${x - 4} ${y}H${x + 4}M${x} ${y - 4}V${y + 4}`, INK, 1.8)}`;
const RULE = {
  kes: { n: 'Kesişme', bad: 'Yollar kesişiyor', rule: 'Yollar kesişmez', why: 'Kesişen yollar birleşir, kısa devre olur', more: 'Etrafından dolaş. Olmuyorsa atlama teli kullan',
    d: [`${tr('M34 46H104')}${tr('M70 20V72')}${pad(34, 46)}${pad(104, 46)}${pad(70, 20)}${pad(70, 72)}`, `${tr('M26 46H96')}${tr('M62 20H112L128 34V58L112 72H62')}${pad(26, 46)}${pad(96, 46)}${pad(62, 20)}${pad(62, 72)}`] },
  kose: { n: 'Köşe', bad: 'Köşe dik dönülmüş', rule: 'Köşeler 45° döner', why: 'Dik köşe bakır erirken incelip kopabilir', more: 'Köşeyi eğik ya da yuvarlak çiz',
    d: [`<path d="M28 26H114V68" stroke="${CU}" stroke-width="10" stroke-linejoin="miter"/>${pad(28, 26)}${pad(114, 68)}`, `${tr('M28 26H90L114 48V68', 10)}${pad(28, 26)}${pad(114, 68)}`] },
  ara: { n: 'Aralık', bad: 'Yollar çok yakın', rule: 'Yollar arası en az 0,5 – 1 mm', why: 'Yakın yollar arasında bakır ya da lehim kalabilir', more: 'Yer varsa arayı daha da aç',
    d: [`${tr('M28 22L52 41H98L122 22')}${tr('M28 70L52 51H98L122 70')}${pad(28, 22)}${pad(122, 22)}${pad(28, 70)}${pad(122, 70)}`, `${tr('M28 22H122')}${tr('M28 70H122')}${pad(28, 22)}${pad(122, 22)}${pad(28, 70)}${pad(122, 70)}`] },
  kal: { n: 'Kalınlık', bad: 'Yol çok ince', rule: 'Yol en az 0,3 – 0,5 mm', why: 'İnce yol ısınır ya da erirken kopar', more: 'Besleme ve toprak yollarını kalın ve kısa çiz',
    d: [`${tr('M28 46H122', 2)}${pad(28, 46, 12)}${pad(122, 46, 12)}`, `${tr('M28 46H122', 14)}${pad(28, 46, 12)}${pad(122, 46, 12)}`] },
  ped: { n: 'Ped', bad: 'Ped çok küçük', rule: 'Ped çapı en az 2 mm', why: 'Küçük pede lehim tutmaz, delinirken kopar', more: 'Deliğin çevresinde bolca bakır kalsın',
    d: [`${tr('M28 46H122')}${pad(28, 46, 6, 4.5)}${pad(122, 46, 6, 4.5)}`, `${tr('M28 46H122')}${pad(28, 46, 15, 4.5)}${pad(122, 46, 15, 4.5)}`] },
  duz: { n: 'Düzen', bad: 'Elemanlar dağınık', rule: 'Aynı tür elemanlar paralel durur', why: 'Düzenli kartta takmak ve hata aramak kolaydır', more: 'Direnç ve diyotu yatay tak. Ayarlı elemanları kartın kenarına koy',
    d: [`${res(46, 34, -32)}${res(102, 34, 48)}${res(76, 68, 8)}`, `${res(75, 22, 0)}${res(75, 46, 0)}${res(75, 70, 0)}`] },
  mon: { n: 'Montaj', bad: 'Yol vida deliğinden geçiyor', rule: 'Vida deliklerinin çevresi boş kalır', why: 'Metal vida bakır yola değerse kısa devre yapar', more: 'Trafoyu doğrudan plakete takma, kutuya sabitle',
    d: [`${tr('M34 66V38L50 22H122')}${pad(34, 66)}${pad(122, 22)}${VIDA(50, 22)}${VIDA(122, 68)}`, `${tr('M50 66H72L98 40V24')}${pad(50, 66)}${pad(98, 24)}${VIDA(24, 24)}${VIDA(126, 68)}`] },
};
const rulePic = (k, i = 0) => mini(RULE[k].d[i], i ? 'Doğru çizim' : 'Yanlış çizim');
function mountRule(P) {
  const draw = (k, f) => {
    const r = RULE[k];
    P.innerHTML = `${chips('k', Object.entries(RULE).map(([a, x]) => [a, x.n]), k)}
      <div class="bj-two ld-tools pc-pair"><figure>${rulePic(k)}<figcaption class="no">✗ Yanlış</figcaption></figure><figure>${rulePic(k, 1)}<figcaption class="yes">✓ Doğru</figcaption></figure></div>
      ${rows([['Kural', r.rule, 1], ['Neden', r.why], ['Öneri', r.more]])}`;
    $$('[data-k]', P).forEach((b) => b.addEventListener('click', () => draw(b.dataset.k, 1)));
    if (f) $(`[data-k=${k}]`, P).focus({ preventScroll: true });
  };
  draw('kes');
}

/* ---------- Ayna ---------- */
// Transistör yandan: üstte bacak adları, altta kartta o yere düşen yolun adı
const LC = { E: '#2f5f8f', C: '#12855a', B: '#c0392b' };
const trans = (P) => mini(`<rect x="38" y="4" width="74" height="26" rx="4" fill="#2c3033"/>${['E', 'C', 'B'].map((l, i) => { const x = 51 + i * 24; return `${line(`M${x} 30V58`, '#8b9499', 5)}${t(x, 24, l, 'middle', 15).replace(INK, '#fff')}<rect x="${x - 10}" y="58" width="20" height="20" rx="4" fill="${LC[P[i]]}"/>${t(x, 73.5, P[i], 'middle', 15).replace(INK, '#fff')}`; }).join('')}`, `Bacaklar E, C, B; kartta ${P.split('').join(', ')}`);
const SIDE = {
  ust: ['Üstten', 'Elemanların durduğu yüz. Yollar altta kalır, bakır bu yüzde yoktur.', { pads: 1, tracks: 1, soft: 1, parts: 1, names: 1 }],
  alt: ['Bakır yüzden', 'Kartı çevirince sağ ile sol <b>yer değiştirir</b>. Yolları bu yüze, böyle çizersin.', { pads: 1, tracks: 1, names: 1, m: 1 }],
};
function mountSide(P) {
  const draw = (k, f) => {
    P.innerHTML = `${chips('s', Object.entries(SIDE).map(([a, x]) => [a, x[0]]), k)}<div class="figure ld-fig">${full('seri', SIDE[k][2], `Kart, ${SIDE[k][0].toLocaleLowerCase('tr')} görünüş`)}</div><p class="pc-say">${SIDE[k][1]}</p>`;
    $$('[data-s]', P).forEach((b) => b.addEventListener('click', () => draw(b.dataset.s, 1)));
    if (f) $(`[data-s=${k}]`, P).focus({ preventScroll: true });
  };
  draw('ust');
}
// Elle ayna: kâğıt, m ters çevrilmiş, n kalemle geçilen yol sayısı
const paper = (x, y, m, n = 0) => at(x, y, 0.4, `<rect x="18" y="14" width="284" height="172" fill="#fff" stroke="#8b9499" stroke-width="3"/>${CARD.seri.T.map((T, i) => T.map((p) => line(`M${p.map(([a, b]) => `${m ? 320 - a : a} ${b}`).join('L')}`, !m || i < n ? INK : '#b4bdc2', 9)).join('')).join('')}`);
const HAND = pic(320, 178, `${paper(6, 54)}${t(70, 40, '1. Üstten çizim')}${line('M138 94H166m-9 -8l9 8l-9 8', '#c0392b', 4)}<rect x="176" y="22" width="138" height="130" rx="4" fill="#d6ecf7" stroke="#8d5216" stroke-width="6"/>${line('M245 25V149', '#8d5216', 4)}${paper(181, 54, 1, 2)}<g transform="translate(243 70) rotate(-50)"><path d="M0 0l9 -4v8z" fill="#2c3033"/><rect x="9" y="-4" width="40" height="8" rx="2" fill="#e9b93a" stroke="#8a6a1c" stroke-width="1.500"/></g>${t(245, 171, '2. Camda, arkadan')}`, 'Çizim ters çevrilip cama dayanır, görünen yolların üstünden geçilir');
const AYNA = `<p>Elemanlar plaketin bir yüzünde, bakır yollar <b>öbür yüzündedir</b>. Düğmelerle kartı çevir, LED'in yerine bak.</p><div id="pcS"></div>
  <h3>Aynasını elle nasıl alırsın?</h3>
  <div class="figure ld-fig">${HAND}</div>
  <ol class="ld-ul"><li>Kâğıdı <b>ters çevir</b>, aydınlık bir pencere camına daya.</li><li>Çizim arkadan görünür. Yolların ve pedlerin üstünden kalemle geç.</li><li>Bu yüzdeki çizim aynadır. Karbon kâğıdıyla bakıra bunu geçir.</li></ol>
  <h3>Aynasını almazsan</h3>
  <div class="bj-two ld-tools pc-pair"><figure>${trans('ECB')}<figcaption class="yes">✓ Ayna alındı</figcaption></figure><figure>${trans('BCE')}<figcaption class="no">✗ Ayna alınmadı</figcaption></figure></div>
  <p>Üstte transistörün bacakları, altta kartın yolları var. Ayna alınmazsa <b>E ile B yer değiştirir</b>, devre çalışmaz.</p>
  <details class="fold"><summary>Ek bilgi: ütüleme yöntemi</summary><p>Ütülemede kâğıt, plaketin üstüne <b>ters kapanır</b>. Bu yüzden görüntü kendiliğinden döner.</p><ul class="ld-ul"><li>Çizim <b>üstten</b> yapıldıysa: olduğu gibi basılır.</li><li>Çizim <b>bakır yüzden</b> yapıldıysa: aynası alınıp basılır.</li></ul><p>Her yöntemde son kontrol aynıdır: <b>bakır yüzdeki yollar, üstten çizimin aynası olmalı</b>.</p></details>`;

/* ---------- Alıştırma ---------- */
const FIX = [
  ['Patern nedir?', 'Bakır yolların çizimi', ['Elemanların listesi', 'Lehim çeşidi', 'Plaketin kutusu'], 'Şemadaki bağlantılar paternde bakır yol olur.'],
  ['Yollar kesişmeden çizilemiyor. Ne yaparsın?', 'Atlama teli kullanırım', ['Yolları üst üste çizerim', 'Yollardan birini silerim'], 'Tel, öbür yolun üstünden geçer.'],
  ['Hangi yollar daha kalın çizilir?', 'Besleme ve toprak', ['Sinyal yolları', 'En kısa yollar'], 'Bu yollardan daha çok akım geçer.'],
  ['Paternde bir yol eksik. Devrede ne olur?', 'Açık devre', ['Kısa devre', 'Hiçbir şey'], 'Akım o bağlantıdan geçemez.'],
  ['Ped çapı en az ne kadar olmalı?', '2 mm', ['0,2 mm', '0,5 mm', '20 mm'], 'Delinince çevresinde lehim için bakır kalır.'],
  ['Direnç ve diyot karta genellikle nasıl takılır?', 'Yatay', ['Dikey', 'Bakır yüze'], 'Transistör ve kondansatör ise dikey takılır.'],
  ['Kart kutuya vidalanacak. Paternde ne yaparsın?', 'Vida delikleri için boş yer bırakırım', ['Yolları deliklerin üstünden geçiririm', 'Pedleri küçültürüm'], 'Vida bakır yola değmemelidir.'],
  ['Paternde köşeler nasıl dönülür?', '45° eğik ya da kavisli', ['90° dik', 'Yol kesilerek'], 'Dik köşe bakır erirken incelip kopabilir.'],
  ['Paternin aynası neden alınır?', 'Yollar elemanların karşı yüzündedir', ['Yollar kısalır', 'Bakır daha çabuk erir', 'Lehim daha iyi tutar'], 'Kart çevrilince sağ ile sol yer değiştirir.'],
  ['Trimpot kartın neresine konur?', 'Kenarına', ['Ortasına', 'Bakır yüzüne'], 'Ayar yaparken kolay ulaşılır.'],
];
// Ayna sorusu: aynası, aynısı ve 180° dönmüşü
function mirrorQ() {
  const k = pick(Object.keys(CARD)), b = card(k, { pads: 1, tracks: 1 });
  const V = shuffle(['ayna', 'ayni', 'don']), s = 0.47, pos = [[165, 22], [5, 142], [165, 142]];
  const one = (v, [x, y]) => `<g transform="translate(${x} ${y}) scale(${s})"><g transform="${{ ayna: 'translate(320 0) scale(-1 1)', ayni: '', don: 'rotate(180 160 100)' }[v]}">${b}</g></g>`;
  const f = pic(320, 240, `${one('ayni', [5, 22])}${t(80, 19, 'Üstten çizim')}${V.map((v, i) => `${one(v, pos[i])}${t(pos[i][0] + 75, pos[i][1] - 3, `${i + 1}`, 'middle', 17)}`).join('')}`, 'Üstten çizim ve üç seçenek');
  const i = V.indexOf('ayna') + 1;
  return ['Bakır yüze hangisi çizilir?', `${i}. çizim`, [1, 2, 3].filter((x) => x !== i).map((x) => `${x}. çizim`), 'Aynada sağ ile sol yer değiştirir, üst ile alt değişmez. Kare pede bak.', f];
}
const BROKEN = [
  ['Bir yol eksik', [CARD.seri.T[0], [], CARD.seri.T[2]], 'R1 ile LED arasındaki yol yok.'],
  ['Artı ile eksi birleşmiş', [[...CARD.seri.T[0], [[56, 64], [56, 136]]], CARD.seri.T[1], CARD.seri.T[2]], 'Bu bir kısa devredir.'],
  ['R1 kısa devre edilmiş', [[...CARD.seri.T[0], [[104, 64], [116, 88], [172, 88], [184, 64]]], CARD.seri.T[1], CARD.seri.T[2]], 'Akım dirençten geçmez, LED bozulur.'],
  ['Hata yok', null, 'Üç bağlantının üçü de doğru.'],
];
const brokenQ = (b) => ['R1 ve LED seri bağlanacaktı. Paterndeki hata ne?', b[0], BROKEN.filter((x) => x !== b).map((x) => x[0]), b[2], full('seri', { pads: 1, tracks: 1, names: 1, T: b[1] }, 'Sorulan patern')];
let deck = [];
function nextQ() {
  if (!deck.length) deck = shuffle([...FIX.map((x) => () => x), mirrorQ, mirrorQ, mirrorQ, ...BROKEN.map((b) => () => brokenQ(b)),
    ...Object.keys(CARD).map((k) => () => ['Bu patern hangi devrenin?', CARD[k].n, Object.keys(CARD).filter((x) => x !== k).map((x) => CARD[x].n), 'Yolları artıdan eksiye doğru izle.', full(k, { pads: 1, tracks: 1, parts: 1, names: 1, soft: 1 }, 'Sorulan patern')]),
    ...Object.keys(RULE).map((k) => () => ['Bu çizimdeki hata ne?', RULE[k].bad, shuffle(Object.keys(RULE).filter((x) => x !== k)).slice(0, 3).map((x) => RULE[x].bad), `${RULE[k].rule}.`, rulePic(k)])]);
  const [q, right, wrong, exp, f] = deck.pop()();
  return { html: `<p class="q-text">${q}</p>${f ? `<div class="figure ld-fig">${f}</div>` : ''}`, opts: shuffle([right, ...wrong]), right, exp };
}

export const PCB_TOPIC = {
  id: 'patern', title: 'Patern Çizimi', short: 'Şemadan bakır yollara, çizim kuralları, ayna görüntüsü',
  html: `
    <div class="seg bb-tabs dy-tabs rc-tabs" role="tablist" aria-label="Sayfa bölümleri">
      <button role="tab" data-t="tani">Tanı</button><button role="tab" data-t="ciz">Çiz</button><button role="tab" data-t="kural">Kurallar</button><button role="tab" data-t="ayna">Ayna</button><button role="tab" data-t="soru">Alıştırma</button>
    </div>
    <section data-p="tani">${TANI}</section>
    <section data-p="ciz"><div id="pcA"></div></section>
    <section data-p="kural"><div id="pcB"></div><h3>Ölçüler</h3>${rows([['Ped çapı', `en az ${nb('2 mm')}`], ['Delik', nb('0,8 – 1 mm')], ['Klemens deliği', `yaklaşık ${nb('1,3 mm')}`], ['Yol genişliği', `en az ${nb('0,3 – 0,5 mm')}`], ['Yollar arası', `en az ${nb('0,5 – 1 mm')}`]])}</section>
    <section data-p="ayna">${AYNA}</section>
    <section data-p="soru"><div id="pcQ"></div></section>`,
  mount: (el) => { mountView($('#pcV', el)); mountDraw($('#pcA', el)); mountRule($('#pcB', el)); mountSide($('#pcS', el)); mountMcq($('#pcQ', el), nextQ); mountTabs(el); },
};

// Test soruları, plaket ve montaj sayfaları da kullanır
export { rulePic, full as cardPic, card, at, CARD, BOARD };
