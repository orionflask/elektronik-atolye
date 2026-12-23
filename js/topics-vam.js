// Voltmetre ve ampermetre: bağlama, ölçme, pens ampermetre, alıştırma
import { $, $$, num, shuffle } from './util.js';
import { mountTabs, mountMcq } from './topics-b6.js';
import { chips, rows } from './topics-diode.js';
import { pic, t, line, INK } from './topics-solder.js';
import { L, dotAt, src, lamp, sw, fuse, sigV, arrow, draw, RED, BGC } from './topics-devre.js';

const pick = (a) => a[Math.floor(Math.random() * a.length)];
const un = (x, u) => `${num(+x.toFixed(3))}\u00a0${u}`;
const GRN = 'var(--good)';
// Şemadaki ölçü aleti; val: okunan değer [yazı, x, y, hiza]
const M = (x, y, l, val) => `<circle cx="${x}" cy="${y}" r="17" fill="${BGC}"/>${L(x, y + 6, l)}${val ? L(val[1], val[2], val[0], val[3] || 'middle', val[4] || GRN) : ''}`;
const q1 = (x) => `<p class="q-text">${x}</p>`;
const deckOf = (make) => { let d = []; return () => { if (!d.length) d = shuffle(make()); const [q, right, wrong, exp, f] = d.pop()(); return { html: `${q1(q)}${f ? `<div class="figure ld-fig">${f}</div>` : ''}`, opts: shuffle([right, ...wrong]), right, exp }; }; };
const tabs = (l, id) => `<div class="seg bb-tabs dy-tabs" role="tablist" aria-label="Sayfa bölümleri">${l.map(([k, n]) => `<button role="tab" data-t="${k}">${n}</button>`).join('')}</div>${l.map(([k, , h]) => `<section data-p="${k}">${h || `<div id="${id}${k}"></div>`}</section>`).join('')}`;
// Seçmeli çizim: groups [[ad, [[değer, yazı]...]]], view(seçimler) → html
function choose(box, groups, view) {
  const sel = groups.map(([, o]) => o[0][0]);
  const go = (f) => {
    box.innerHTML = view(sel, (i) => chips(groups[i][0], groups[i][1], sel[i]));
    groups.forEach(([g], i) => $$(`[data-${g}]`, box).forEach((b) => b.addEventListener('click', () => { sel[i] = b.dataset[g]; go(`[data-${g}="${sel[i]}"]`); })));
    if (f) $(f, box).focus({ preventScroll: true });
  };
  go();
}
const symPic = (l, ac) => pic(150, 92, `${line('M14 46H45M105 46H136', INK, 3)}<circle cx="75" cy="46" r="30" fill="#fff" stroke="${INK}" stroke-width="3"/>${t(75, 50, l, 'middle', 24)}${ac ? line('M65 62q5 -8 10 0t10 0', INK, 2.5) : line('M65 60H85', INK, 2.5) + line('M65 66H85', INK, 2.5).replace('/>', ' stroke-dasharray="4 4"/>')}`, `${ac ? 'AC' : 'DC'} ${l === 'V' ? 'voltmetre' : 'ampermetre'} sembolü`);
const syms = (l, n) => `<div class="bj-two ld-tools"><figure>${symPic(l)}<figcaption><b>DC ${n}</b>Pil, akü, güç kaynağı</figcaption></figure><figure>${symPic(l, 1)}<figcaption><b>AC ${n}</b>Şebeke, trafo çıkışı</figcaption></figure></div>`;

/* ===================== Voltmetre ===================== */
const V_NODE = `<path d="M34 102V40H180V176H34V114M180 64H250V152H180"/>${dotAt(180, 64)}${dotAt(180, 152)}`;
function vConn(k, U = 12) {
  if (k === 'seri') return draw(`<path d="M34 102V40H250V176H34V114"/>${src()}${M(140, 40, 'V', [`≈ ${U} V`, 140, 80, 'middle', RED])}${lamp(250, 108, '', 0)}`, 'Voltmetre lambaya seri bağlı');
  const r = k === 'ters';
  return draw(`${V_NODE}${src()}${lamp(180, 108, '', 1)}${M(250, 108, 'V', [`${r ? '−' : ''}${U} V`, 272, 114, 'start', r ? RED : GRN])}${L(264, 84, r ? '−' : '+')}${L(264, 144, r ? '+' : '−')}`, 'Voltmetre lambaya paralel bağlı');
}
const VC = {
  par: ['Paralel', [['Bağlantı', 'Doğru', 1], ['Lamba', 'Yanar'], ['Okunan', '12 V']], 'Voltmetre, ölçülecek elemanın <b>iki ucuna</b> bağlanır. Devreyi bozmadan ölçer.'],
  seri: ['Seri', [['Bağlantı', 'Yanlış', 1], ['Lamba', 'Yanmaz'], ['Okunan', 'Yaklaşık 12 V']], 'Voltmetrenin direnci <b>çok büyüktür</b>. Araya girince akımı neredeyse durdurur, lamba söner.'],
  ters: ['Uçlar ters', [['Bağlantı', 'Uçlar ters', 1], ['Lamba', 'Yanar'], ['Okunan', '−12 V']], 'DC’de artı uç <b>artıya</b> bağlanır. Dijital alet eksi yazar, ibreli alette ibre geri gider.'],
};
// Voltmetre nerede: pil | lamba | anahtar. on: anahtar kapalı
const vRead = (p, on) => (p === 'pil' ? 1 : (p === 'lamba') === on ? 1 : 0);
function vPlace(p, on, U = 12, val = 1, kay = src(), sig = 0) {
  const s = val ? `${vRead(p, on) ? U : 0} V` : '?';
  const at = { pil: `<path d="M34 66H108V150H34"/>${dotAt(34, 66)}${dotAt(34, 150)}`, lamba: `<path d="M260 64H196V152H260"/>${dotAt(260, 64)}${dotAt(260, 152)}`, anahtar: `<path d="M112 40V88H188V40"/>${dotAt(112, 40)}${dotAt(188, 40)}` }[p];
  const m = { pil: M(108, 108, 'V', [s, 130, 114, 'start']), lamba: M(196, 108, 'V', [s, 174, 114, 'end']), anahtar: M(150, 88, 'V', [s, 150, 126]) }[p];
  return draw(`<path d="M34 102V40H260V176H34V114"/>${at}${kay}${sig ? fuse(74) + L(74, 22, 'Sigorta') : ''}${sw(150, 40, 'S', on, 1)}${lamp(260, 108, '', on && val ? 1 : 0)}${m}`, `Voltmetre ${{ pil: 'pilin', lamba: 'lambanın', anahtar: 'anahtarın' }[p]} uçlarında, anahtar ${on ? 'kapalı' : 'açık'}`);
}
const VWHY = {
  pil: ['Pil hep 12 V verir. Anahtarın durumu değiştirmez.', 'Lamba yanmasa da pilin uçlarında 12 V vardır.'],
  lamba: ['Devre kapalı, gerilimin hepsi lambanın uçlarında.', 'Devre açık, lambaya gerilim gelmez.'],
  anahtar: ['Kapalı anahtar düz tel gibidir, iki ucu arasında gerilim olmaz.', 'Açık anahtarın bir ucu artıda, öbür ucu lamba üzerinden ekside kalır.'],
};
const V_TANI = `<p><b>Voltmetre</b>, iki nokta arasındaki gerilimi ölçer. Birimi <b>volt (V)</b>.</p>${syms('V', 'voltmetre')}
  <h3>Nasıl bağlanır?</h3><div class="figure ld-fig">${vConn('par')}</div>
  <p>Ölçülecek elemana <b>paralel</b> bağlanır. İç direnci çok büyüktür, üzerinden neredeyse hiç akım geçmez.</p>
  <div class="warn"><b>230 V’ta ölçüm</b>Öğretmenin olmadan ölçme. Aletin AC olduğuna ve ölçme sınırının yettiğine bak. Metal uçlara dokunma.</div>`;
function serLamps() { const U = pick([6, 12, 24]); return [`İki lamba aynı. Pil ${U} V. Voltmetre kaç gösterir?`, un(U / 2, 'V'), [un(U, 'V'), un(0, 'V'), un(U * 2, 'V')], `Seri devrede gerilim paylaşılır: ${U} / 2 = ${num(U / 2)} V.`, draw(`<path d="M34 102V40H280V176H34V114M108 40V96H184V40"/>${dotAt(108, 40)}${dotAt(184, 40)}${src()}${lamp(146, 40, 'L1', 0, 0, 1)}${lamp(236, 40, 'L2', 0, 0, 1)}${M(146, 96, 'V', ['?', 146, 134])}`, 'Seri iki lamba, voltmetre birinin uçlarında')]; }
function vReadQ() {
  const p = pick(['pil', 'lamba', 'anahtar']), on = Math.random() < 0.5, U = pick([9, 12, 24]), v = vRead(p, on) ? U : 0;
  return [`Pil ${U} V. Voltmetre kaç gösterir?`, un(v, 'V'), [U, 0, U / 2, U * 2].filter((x) => x !== v).slice(0, 3).map((x) => un(x, 'V')), VWHY[p][on ? 0 : 1].replace('12 V', `${U} V`), vPlace(p, on, U, 0)];
}
const vNext = deckOf(() => [
  ...Array(8).fill(vReadQ), serLamps, serLamps,
  () => ['Voltmetre doğru bağlanmış mı?', 'Hayır, seri bağlanmış', ['Evet, doğru', 'Hayır, uçları ters'], 'Voltmetre lambaya paralel bağlanmalı.', vConn('seri').replace('≈ 12 V', '')],
  () => ['Voltmetre doğru bağlanmış mı?', 'Evet, doğru', ['Hayır, seri bağlanmış', 'Hayır, uçları ters'], 'Lambanın iki ucuna paralel bağlı, artısı artıda.', vConn('par')],
  () => ['Alet neden −12 V gösteriyor?', 'Uçları ters bağlanmış', ['Pil bitmiş', 'Lamba bozuk', 'Seri bağlanmış'], 'Voltmetrenin artı ucu devrenin eksisinde.', vConn('ters')],
  () => ['Voltmetrenin iç direnci nasıldır?', 'Çok büyük', ['Sıfıra yakın', 'Lambayla aynı'], 'Bu yüzden devreden neredeyse hiç akım çekmez.'],
  () => ['Prizdeki gerilim hangi aletle ölçülür?', 'AC voltmetre', ['DC voltmetre', 'AC ampermetre', 'Ohmmetre'], 'Şebeke alternatif akımdır, 230 V’tur.'],
]);
export const VOLT_TOPIC = {
  id: 'voltmetre', title: 'Voltmetre', short: 'Paralel bağlama, gerilim ölçme',
  html: tabs([['tani', 'Tanı', V_TANI], ['bagla', 'Bağla'], ['olc', 'Ölç'], ['soru', 'Alıştırma']], 'vo'),
  mount: (el) => {
    choose($('#vobagla', el), [['k', Object.entries(VC).map(([k, v]) => [k, v[0]])]], ([k], c) => `${c(0)}<div class="figure ld-fig">${vConn(k)}</div>${rows(VC[k][1])}<p>${VC[k][2]}</p>`);
    choose($('#voolc', el), [['p', [['pil', 'Pilde'], ['lamba', 'Lambada'], ['anahtar', 'Anahtarda']]], ['s', [['1', 'S kapalı'], ['0', 'S açık']]]], ([p, s], c) => `<p>Voltmetre nerede?</p>${c(0)}<div class="figure ld-fig">${vPlace(p, s === '1')}</div>${c(1)}${rows([['Lamba', s === '1' ? 'Yanar' : 'Yanmaz'], ['Okunan', `${vRead(p, s === '1') * 12} V`, 1]])}<p>${VWHY[p][s === '1' ? 0 : 1]}</p>`);
    mountMcq($('#vosoru', el), vNext); mountTabs(el);
  },
};

/* ===================== Ampermetre ===================== */
function aConn(k) {
  if (k === 'par') return draw(`<path d="M34 102V40H190V176H34V114M190 64H256V152H190"/><path d="M34 102V40H190V64H256V152H190V176H34V114" stroke="${RED}" stroke-width="5"/>${src()}${fuse(96, RED)}${L(96, 22, 'Sigorta')}${lamp(190, 108, '', 0)}${M(256, 108, 'A')}${arrow(150, 40)}`, 'Ampermetre lambaya paralel bağlı, kısa devre');
  const on = k === 'seri';
  return draw(`<path d="M34 102V40H260V176H34V114"/>${src()}${M(100, 40, 'A', [on ? '0,5 A' : '0 A', 100, 78])}${sw(186, 40, '', on, 1)}${lamp(260, 108, '', on ? 1 : 0)}${on ? arrow(142, 40) + arrow(140, 176, 1) : ''}`, 'Ampermetre lambaya seri bağlı');
}
const AC = {
  seri: ['Seri', [['Bağlantı', 'Doğru', 1], ['Lamba', 'Yanar'], ['Okunan', '0,5 A']], 'Devre bir yerden açılır, ampermetre <b>araya girer</b>. Lambanın akımı aletin içinden geçer.'],
  acik: ['Anahtar açık', [['Bağlantı', 'Doğru'], ['Lamba', 'Yanmaz'], ['Okunan', '0 A', 1]], 'Akım yalnız <b>kapalı devrede</b> geçer. Devre açıkken ampermetre sıfır gösterir.'],
  par: ['Paralel', [['Bağlantı', 'Yanlış', 1], ['Lamba', 'Yanmaz'], ['Sonuç', 'Kısa devre']], 'Ampermetrenin direnci <b>sıfıra yakındır</b>. Paralel bağlanırsa kısa devre olur. Sigorta atar, alet bozulabilir.'],
};
// p: 'ana' | 'kol', two: L2 de açık. i: bir lambanın akımı
function aPlace(p, two, val = 1, i = 0.5, sig = 0) {
  const s = val ? `${num(p === 'ana' && two ? i * 2 : i)} A` : '?';
  return draw(`<path d="M34 102V40H264V176H34V114M172 40V176"/>${dotAt(172, 40)}${dotAt(172, 176)}${src()}${sig ? sigV() : ''}${p === 'ana' ? M(98, 40, 'A', [s, 98, sig ? 16 : 78]) : M(172, 78, 'A', [s, 148, 84, 'end'])}${sw(264, 78, 'S', two)}${lamp(172, 134, 'L1', val ? 1 : 0)}${lamp(264, 134, 'L2', two && val ? 1 : 0)}`, `Ampermetre ${p === 'ana' ? 'ana kolda' : 'L1 kolunda'}`);
}
const AWHY = { ana1: 'Yalnız L1 çalışıyor, ana koldan onun akımı geçer.', ana2: 'Ana koldan iki lambanın akımı geçer: 0,5 + 0,5 = 1 A.', kol1: 'Alet L1’in kolunda, yalnız L1’in akımını görür.', kol2: 'L2 de yandı ama alet yalnız L1’in akımını görür. Değer değişmez.' };

/* Pens ampermetre: çenenin sağ yarısı kablonun önünde, sol yarısı arkasında */
const ringArc = (s) => `M160 22A44 44 0 0 ${s} 160 110`;
const jaw = (s) => line(ringArc(s), '#7a2b22', 20).replace('round', 'butt') + line(ringArc(s), '#d0473a', 16);
const cab = (y, c, d = 0) => line(`M0 ${y + 26}L320 ${y - 26 + d}`, '#23282b', 14) + line(`M0 ${y + 26}L320 ${y - 26 + d}`, c, 10);
const FAZ = '#8a5a3a', NOTR = '#3a7fc4';
function clampPic(k, v) {
  const two = k === 'iki';
  return pic(320, 250, `${two ? '' : `${cab(154, NOTR)}${t(10, 206, 'Nötr', 'start', 15)}`}${jaw(0)}${two ? cab(76, NOTR) + cab(56, FAZ) : cab(66, FAZ)}${jaw(1)}
    <path d="M122 108Q160 92 198 108L206 130V228Q206 242 192 242H128Q114 242 114 228V130Z" fill="#d0473a" stroke="#7a2b22" stroke-width="2"/><rect x="126" y="128" width="68" height="104" rx="8" fill="#2c3033"/><rect x="132" y="134" width="56" height="32" rx="4" fill="#e3ecdc"/>${t(160, 156, v, 'middle', 16)}<circle cx="160" cy="200" r="22" fill="#59646b"/>${line('M160 200V184', '#fff', 4)}${t(160, 182, '', 'middle', 12)}
    ${t(10, two ? 66 : 76, 'Faz', 'start', 15)}${two ? t(10, 126, 'Nötr', 'start', 15) : ''}`, two ? 'Pens ampermetrenin çenesinde iki kablo' : 'Pens ampermetrenin çenesinde tek kablo');
}
const PC = {
  tek: ['Tek kablo', [['Çenede', 'Yalnız faz', 1], ['Okunan', '4,3 A']], 'Akım geçen kablonun çevresinde <b>manyetik alan</b> oluşur. Alet bu alanı ölçer. Devreyi açmaya gerek yoktur.'],
  iki: ['İki kablo birlikte', [['Çenede', 'Faz ve nötr'], ['Okunan', '0 A', 1]], 'Giden ve dönen akım eşit, yönleri ters. Alanları <b>birbirini götürür</b>, alet sıfır gösterir.'],
};
const A_TANI = `<p><b>Ampermetre</b>, devreden geçen akımı ölçer. Birimi <b>amper (A)</b>.</p>${syms('A', 'ampermetre')}
  <h3>Nasıl bağlanır?</h3><div class="figure ld-fig">${aConn('seri')}</div>
  <p>Devreye <b>seri</b> bağlanır. İç direnci çok küçüktür, devreyi etkilemez.</p>
  <div class="warn"><b>Paralel bağlama</b>Ampermetreyi pilin, prizin ya da lambanın iki ucuna bağlama. Kısa devre olur.</div>
  <details class="fold"><summary>Ek bilgi: akımın özellikleri</summary><ul class="ld-ul"><li>Doğru akım, kaynağın <b>artı</b> ucundan çıkar, devreyi dolaşır ve <b>eksi</b> ucuna geri döner.</li><li>Akımın geçmesi için devrenin <b>kapalı</b> olması gerekir. Devre bir yerinden açılırsa akım durur.</li><li>Paralel devrede akım <b>kollara ayrılır</b>. Kollardaki akımların toplamı, ana koldan geçen akıma eşittir.</li><li>Akım, geçtiği kabloyu <b>ısıtır</b>. Akım büyüdükçe kablo daha çok ısınır. Bu yüzden büyük akımlarda daha kalın kablo kullanılır.</li><li>Akım geçen kablonun çevresinde <b>manyetik alan</b> oluşur. Pens ampermetre, akımı bu alan sayesinde ölçer.</li></ul></details>`;
function aReadQ() {
  const p = pick(['ana', 'kol']), two = Math.random() < 0.6, i = pick([0.2, 0.4, 0.5, 2]), v = p === 'ana' && two ? i * 2 : i;
  return [`Her lamba ${num(i)} A çekiyor. Ampermetre kaç gösterir?`, un(v, 'A'), [i, i * 2, 0, i / 2].filter((x) => x !== v).slice(0, 3).map((x) => un(x, 'A')), !two ? 'S açık, yalnız L1 çalışıyor.' : p === 'ana' ? `Ana koldan iki akım birden geçer: ${num(i)} + ${num(i)} = ${num(i * 2)} A.` : 'Alet L1 kolunda, yalnız L1’in akımını görür.', aPlace(p, two, 0, i)];
}
function splitQ() { const [m, a] = pick([[1.5, 0.5], [3, 1], [2, 0.8], [5, 2]]); return [`Ana koldan ${num(m)} A, L1’den ${num(a)} A geçiyor. Paralel bağlı L2’den kaç amper geçer?`, un(m - a, 'A'), [un(m, 'A'), un(a, 'A'), un(m + a, 'A')], `${num(m)} − ${num(a)} = ${num(+(m - a).toFixed(2))} A.`]; }
const clampQ = (k) => () => { const v = pick([2.1, 4.3, 6.5, 8.7]); return [`Isıtıcı ${num(v)} A çekiyor. Pens ampermetre kaç gösterir?`, k === 'tek' ? un(v, 'A') : un(0, 'A'), [k === 'tek' ? un(0, 'A') : un(v, 'A'), un(v * 2, 'A'), un(230, 'A')], k === 'tek' ? 'Çenede tek kablo var, akımı doğru ölçer.' : 'Faz ve nötrün alanları birbirini götürür.', clampPic(k, '?')]; };
const aNext = deckOf(() => [
  ...Array(6).fill(aReadQ), splitQ, splitQ, clampQ('tek'), clampQ('iki'), clampQ('iki'),
  () => ['Bu bağlantıda ne olur?', 'Kısa devre, sigorta atar', ['Lamba parlak yanar', 'Alet 0 A gösterir', 'Hiçbir şey olmaz'], 'Ampermetrenin direnci sıfıra yakındır, paralel bağlanmaz.', aConn('par').replace(new RegExp(`stroke="${RED.replace(/[()]/g, '\\$&')}"( stroke-width="5")?`, 'g'), '')],
  () => ['Ampermetre kaç gösterir?', un(0, 'A'), [un(0.5, 'A'), un(1, 'A'), un(12, 'A')], 'Anahtar açık, akım geçmez.', aConn('acik').replace('>0 A<', '>?<')],
  () => ['Ampermetre devreye nasıl bağlanır?', 'Seri', ['Paralel', 'Pilin iki ucuna'], 'Ölçülecek akım aletin içinden geçmelidir.'],
  () => ['Devreyi açmadan akım ölçen alet hangisidir?', 'Pens ampermetre', ['Voltmetre', 'Ohmmetre', 'Wattmetre'], 'Kablonun çevresindeki manyetik alanı ölçer.'],
  () => ['Ampermetrenin iç direnci nasıldır?', 'Sıfıra yakın', ['Çok büyük', 'Lambayla aynı'], 'Bu yüzden seri bağlanınca devreyi etkilemez.'],
]);
export const AMP_TOPIC = {
  id: 'ampermetre', title: 'Ampermetre', short: 'Seri bağlama, akım ölçme, pens ampermetre',
  html: tabs([['tani', 'Tanı', A_TANI], ['bagla', 'Bağla'], ['olc', 'Ölç'], ['pens', 'Pens'], ['soru', 'Alıştırma']], 'am'),
  mount: (el) => {
    choose($('#ambagla', el), [['k', Object.entries(AC).map(([k, v]) => [k, v[0]])]], ([k], c) => `${c(0)}<div class="figure ld-fig">${aConn(k)}</div>${rows(AC[k][1])}<p>${AC[k][2]}</p>`);
    choose($('#amolc', el), [['p', [['ana', 'Ana kolda'], ['kol', 'L1 kolunda']]], ['s', [['1', 'Yalnız L1'], ['2', 'L1 ve L2']]]], ([p, s], c) => `<p>Her lamba <b>0,5 A</b> çekiyor. Ampermetre nerede?</p>${c(0)}<div class="figure ld-fig">${aPlace(p, s === '2')}</div>${c(1)}${rows([['Okunan', `${p === 'ana' && s === '2' ? '1' : '0,5'} A`, 1]])}<p>${AWHY[p + s]}</p>`);
    choose($('#ampens', el), [['k', Object.entries(PC).map(([k, v]) => [k, v[0]])]], ([k], c) => `<p>Pens ampermetre, akımı <b>devreyi açmadan</b> ölçer. Örnek: 1000 W ısıtıcı.</p>${c(0)}<div class="figure ld-fig">${clampPic(k, k === 'tek' ? '4,3 A' : '0,0 A')}</div>${rows(PC[k][1])}<p>${PC[k][2]}</p><div class="note"><b>Kural</b>Çeneye hep <b class="in">tek kablo</b> al, çeneyi tam kapat. Sıradan pens yalnız AC ölçer. DC için DC ölçebilen pens gerekir.</div>`);
    mountMcq($('#amsoru', el), aNext); mountTabs(el);
  },
};

// Test soruları da kullanır
export { vConn, vPlace, aConn, aPlace, clampPic };
// Frekans, güç ve sayaç sayfaları da kullanır
export { M, deckOf, tabs, choose, un, GRN, pick };
