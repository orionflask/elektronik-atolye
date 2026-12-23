// Elektrik devresi: elemanlar, açık-kapalı-kısa devre, seri-paralel-karışık bağlantı, alıştırma
import { $, $$, shuffle } from './util.js';
import { svg, label, mountTabs, mountMcq } from './topics-b6.js';
import { chips, rows } from './topics-diode.js';
import { pic, t, line, INK, CU } from './topics-solder.js';

const pick = (a) => a[Math.floor(Math.random() * a.length)];
const RED = 'var(--bad)', BGC = 'var(--card-2)';

/* ---------- Semboller (320 × 200). Üst tel y = 40, alt tel y = 176 ---------- */
const L = (x, y, s, a = 'middle', c) => label(x, y, s, 16, a).replace('currentColor', c || 'currentColor');
const dotAt = (x, y) => `<circle cx="${x}" cy="${y}" r="4" fill="currentColor" stroke="none"/>`;
const src = (n = '') => `<rect x="28" y="102" width="12" height="12" fill="${BGC}" stroke="none"/><path d="M18 102H50"/><path d="M26 114H42" stroke-width="5"/>${L(60, 100, '+', 'middle')}${L(58, 124, '−', 'middle')}${n ? L(8, 148, n, 'start') : ''}`;
// v: 0 sönük … 1 tam parlak. bad: bozuk lamba
const lamp = (x, y, n, v, bad, up) => `${v ? `<circle cx="${x}" cy="${y}" r="${18 + 9 * v}" fill="#ffc928" fill-opacity="${0.2 + 0.3 * v}" stroke="none"/>` : ''}<circle cx="${x}" cy="${y}" r="15" fill="${BGC}"/>${v ? `<circle cx="${x}" cy="${y}" r="14" fill="#ffc928" fill-opacity="${0.35 + 0.65 * v}" stroke="none"/>` : ''}<path d="M${x - 10.6} ${y - 10.6}L${x + 10.6} ${y + 10.6}M${x + 10.6} ${y - 10.6}L${x - 10.6} ${y + 10.6}"${v > 0.4 ? ' stroke="#3a2c00"' : ''}/>${n ? (up ? L(x, y - 26, n) : L(x + 28, y + 6, n, 'start')) : ''}${bad ? (up ? L(x, y + 33, 'bozuk', 'middle', RED) : L(x + 19, y + 23, 'bozuk', 'start', RED).replace('font-size="16"', 'font-size="13"')) : ''}`;
const sw = (x, y, n, on, up) => (up
  ? `<rect x="${x - 15}" y="${y - 4}" width="30" height="8" fill="${BGC}" stroke="none"/><path d="M${x - 15} ${y}L${on ? `${x + 15} ${y}` : `${x + 12} ${y - 16}`}" stroke-width="3"/><circle cx="${x - 15}" cy="${y}" r="3.500" fill="${BGC}"/><circle cx="${x + 15}" cy="${y}" r="3.500" fill="${BGC}"/>${n ? L(x, y - 24, n) : ''}`
  : `<rect x="${x - 4}" y="${y - 15}" width="8" height="30" fill="${BGC}" stroke="none"/><path d="M${x} ${y + 15}L${on ? `${x} ${y - 15}` : `${x - 16} ${y - 12}`}" stroke-width="3"/><circle cx="${x}" cy="${y - 15}" r="3.500" fill="${BGC}"/><circle cx="${x}" cy="${y + 15}" r="3.500" fill="${BGC}"/>${n ? L(x + 12, y + 6, n, 'start') : ''}`);
const fuse = (x, c) => `<g${c ? ` stroke="${c}"` : ''}><rect x="${x - 16}" y="33" width="32" height="14" rx="2" fill="${BGC}"/><path d="M${x - 16} 40H${x + 16}"/></g>`;
// Kaynağın hemen üstünde, dikey telde sigorta (uygulama şemaları)
const sigV = () => `<rect x="27" y="50" width="14" height="30" rx="2" fill="${BGC}"/><path d="M34 50V80"/>${L(48, 71, 'Sigorta', 'start')}`;
// Akım yönü oku
const arrow = (x, y, left) => `<path d="M${x} ${y - 6}l${left ? -11 : 11} 6l${left ? 11 : -11} 6Z" fill="${RED}" stroke="none"/>`;
const draw = (b, n) => svg('0 0 320 200', b, ` role="img" aria-label="${n}"`);

/* ---------- Devre hesabı: bütün lambalar eşit dirençli ---------- */
// el: ['s', ...] seri, ['p', ...] paralel, 'L1' lamba, 'S1' anahtar. c.on: kapalı anahtarlar, c.bad: bozuk lamba
const ser = (a) => a.reduce((x, y) => x + y, 0);
const res = (e, c) => {
  if (typeof e === 'string') return e[0] === 'L' ? (c.bad === e ? Infinity : 1) : c.on.includes(e) ? 0 : Infinity;
  const r = e.slice(1).map((x) => res(x, c));
  return e[0] === 's' ? ser(r) : r.includes(0) ? 0 : 1 / ser(r.map((x) => 1 / x));
};
function volts(e, c, V = 1, out = {}) {
  const r = res(e, c), v = Number.isFinite(r) && r > 0 ? V : 0;
  if (typeof e === 'string') { if (e[0] === 'L') out[e] = v; } else e.slice(1).forEach((x) => volts(x, c, e[0] === 's' ? (v ? (V * res(x, c)) / r : 0) : v, out));
  return out;
}
const NET = {
  seri: { n: 'Seri', w: 'M34 102V40H296V176H34V114', tree: ['s', 'S1', 'L1', 'L2'], sw: ['S1'], at: { S1: [92, 40, 1], L1: [168, 40, 1], L2: [240, 40, 1] }, dots: [] },
  par: { n: 'Paralel', w: 'M34 102V40H264V176H34V114M172 40V176', tree: ['s', 'S1', ['p', ['s', 'S2', 'L1'], ['s', 'S3', 'L2']]], sw: ['S1', 'S2', 'S3'], at: { S1: [92, 40, 1], S2: [172, 78], L1: [172, 134], S3: [264, 78], L2: [264, 134] }, dots: [[172, 40], [172, 176]] },
  kar: { n: 'Karışık', w: 'M34 102V40H264V176H34V114M186 40V176', tree: ['s', 'S1', 'L1', ['p', ['s', 'S2', 'L2'], ['s', 'S3', 'L3']]], sw: ['S1', 'S2', 'S3'], at: { S1: [78, 40, 1], L1: [136, 40, 1], S2: [186, 78], L2: [186, 134], S3: [264, 78], L3: [264, 134] }, dots: [[186, 40], [186, 176]] },
  kop: { n: 'Köprü', w: 'M34 102V40H264V176H34V114M186 40V176', tree: ['s', 'S1', 'L1', ['p', 'L2', 'S2']], sw: ['S1', 'S2'], at: { S1: [78, 40, 1], L1: [136, 40, 1], L2: [186, 108], S2: [264, 108] }, dots: [[186, 40], [186, 176]] },
};
// hide: anahtar adları ve kol anahtarları çizilmez. blind: bozuk lamba işaretlenmez
function netFig(k, c, { hide, blind, flat, sig } = {}) {
  const N = NET[k], v = volts(N.tree, c), any = Object.values(v).some(Boolean);
  const parts = Object.entries(N.at).map(([n, [x, y, up]]) => {
    if (n[0] === 'L') { const s = hide && !up ? [x, 108] : [x, y]; return lamp(...s, n, flat && v[n] ? 1 : v[n], !blind && c.bad === n, up); }
    return hide ? '' : sw(x, y, n, c.on.includes(n), up);
  }).join('');
  return draw(`<path d="${N.w}"/>${N.dots.map((d) => dotAt(...d)).join('')}${src()}${sig ? sigV() : ''}${any && hide ? arrow(60, 40) + arrow(110, 176, 1) : ''}${parts}`, `${N.n} bağlı lambalar`);
}

/* ---------- Elemanlar ---------- */
const CIRC = draw(`<path d="M34 102V40H280V176H34V114"/>${src()}${fuse(96)}${sw(186, 40, '', 1, 1)}${lamp(280, 108, '', 1)}${L(96, 22, 'Sigorta')}${L(186, 22, 'Anahtar')}${L(252, 113, 'Lamba', 'end')}${L(74, 113, 'Pil', 'start')}${L(158, 166, 'İletken')}${arrow(134, 40)}${arrow(230, 40)}${arrow(110, 176, 1)}`, 'Pil, sigorta, anahtar ve lambadan oluşan kapalı devre');
const PARTS = [
  ['Kaynak', 'Elektrik enerjisini verir. Pil, akü, batarya.', `<rect x="22" y="28" width="98" height="38" rx="6" fill="#2c3033"/><path d="M88 28H114Q120 28 120 34V60Q120 66 114 66H88Z" fill="#c98b2e"/><rect x="120" y="39" width="9" height="16" rx="2" fill="#b9c1c5"/>${t(104, 53, '+', 'middle', 20)}${t(38, 53, '−', 'middle', 20).replace(INK, '#fff')}`],
  ['Sigorta', 'Akım çok büyürse devreyi keser, korur.', `<rect x="50" y="6" width="50" height="80" rx="4" fill="#f4f6f7" stroke="#59646b" stroke-width="2"/><rect x="62" y="30" width="26" height="30" rx="3" fill="#cfd6da" stroke="#59646b" stroke-width="1.500"/><rect x="66" y="32" width="18" height="13" rx="2" fill="#2c3033"/>${t(75, 24, 'B10', 'middle', 13)}<circle cx="75" cy="73" r="6" fill="#8b9499"/>${line('M71 73H79', '#2c3033', 2)}`],
  ['Anahtar', 'Devreyi açar, kapatır.', `<rect x="40" y="8" width="70" height="76" rx="8" fill="#f4f6f7" stroke="#59646b" stroke-width="2"/><rect x="54" y="20" width="42" height="52" rx="4" fill="#e3e8ea" stroke="#59646b" stroke-width="2"/><path d="M56 46H94V70H56Z" fill="#fff"/>${line('M56 46H94', '#59646b', 2)}`],
  ['Alıcı: lamba', 'Elektriği ışığa çevirir.', `<circle cx="75" cy="34" r="30" fill="#ffe48a" stroke="#b58a1c" stroke-width="2"/>${line('M66 58V36L71 42L75 34L79 42L84 36V58', '#8a6a1c', 2)}<path d="M63 60H87V78Q87 86 75 88Q63 86 63 78Z" fill="#b9c1c5" stroke="#59646b" stroke-width="2"/>${line('M63 68H87M63 76H87', '#59646b', 2)}`],
  ['Alıcı: motor', 'Elektriği harekete çevirir.', `<rect x="26" y="24" width="76" height="46" rx="8" fill="#b9c1c5" stroke="#59646b" stroke-width="2"/><rect x="102" y="34" width="10" height="26" fill="#8b9499" stroke="#59646b" stroke-width="1.500"/><rect x="112" y="43" width="28" height="8" rx="2" fill="#dfe5e8" stroke="#59646b" stroke-width="1.500"/>${line('M40 24V70M52 24V70', '#8b9499', 2)}${t(78, 54, 'M', 'middle', 20)}${line('M26 38H10', '#c0392b', 4)}${line('M26 56H10', '#23282b', 4)}`],
  ['İletken', 'Elemanları birleştirir, akımı taşır.', `${line('M10 30H26M124 30H140M10 62H26M124 62H140', CU, 5)}${line('M28 30H122', '#c0392b', 14).replace('/>', ' stroke-linecap="butt"/>')}${line('M28 62H122', '#2f5f8f', 14).replace('/>', ' stroke-linecap="butt"/>')}`],
];
const TANI = `<p>Akımın kaynaktan çıkıp alıcıdan geçerek <b>kaynağa geri döndüğü yola</b> elektrik devresi denir.</p>
  <div class="figure ld-fig">${CIRC}</div>
  <p>Kırmızı oklar akımın yönüdür: <b>artıdan eksiye</b>.</p>
  <h3>Beş temel eleman</h3>
  <div class="bj-two ld-tools">${PARTS.map(([n, d, b]) => `<figure>${pic(150, 92, b, n)}<figcaption><b>${n}</b>${d}</figcaption></figure>`).join('')}</div>
  <p>Alıcıya <b>yük</b> de denir. Isıtıcı elektriği ısıya, zil sese çevirir.</p>`;

/* ---------- Açık, kapalı, kısa devre ---------- */
const ST = {
  kapali: ['Kapalı devre', 1, [['Akım', 'Lambadan geçer', 1], ['Lamba', 'Yanar'], ['Yol', 'Kesintisiz']], 'Akım bütün yolu dolaşıp kaynağa döner.'],
  acik: ['Açık devre', 0, [['Akım', 'Geçmez'], ['Lamba', 'Yanmaz', 1], ['Yol', 'Kopuk']], 'Yolu kesen anahtar olabilir. <b>Kopuk kablo, atmış sigorta ya da bozuk lamba</b> da devreyi açar.'],
  kisa: ['Kısa devre', 1, [['Akım', 'Çok büyür'], ['Lamba', 'Yanmaz'], ['Sigorta', 'Atar', 1]], 'Akım lambaya uğramadan <b>kısa yoldan</b> döner. Sigorta atınca devre açılır.'],
};
function stateFig(k) {
  const s = k === 'kisa', on = k !== 'acik';
  return draw(`<path d="M34 102V40H280V176H34V114"/>${s ? `<path d="M34 102V40H206V176H34V114" stroke="${RED}" stroke-width="5"/>` : ''}${src()}${fuse(86, s ? RED : '')}${L(86, 22, 'Sigorta')}${sw(146, 40, '', on, 1)}${lamp(280, 108, '', k === 'kapali' ? 1 : 0)}${k === 'kapali' ? arrow(220, 40) + arrow(160, 176, 1) : s ? arrow(176, 40) + arrow(120, 176, 1) : ''}`, 'Pil, sigorta, anahtar ve lambadan oluşan devre');
}
function mountState(P) {
  const go = (k, f) => {
    P.innerHTML = `${chips('k', Object.entries(ST).map(([x, y]) => [x, y[0]]), k)}<div class="figure ld-fig">${stateFig(k)}</div>${rows(ST[k][2])}<p>${ST[k][3]}</p>${k === 'kisa' ? '<div class="warn"><b>Tehlikelidir</b>Kablolar ısınır, yangın çıkabilir. Atan sigortayı, nedeni bulmadan kaldırma.</div>' : ''}`;
    $$('[data-k]', P).forEach((b) => b.addEventListener('click', () => go(b.dataset.k, 1)));
    if (f) $(`[data-k=${k}]`, P).focus({ preventScroll: true });
  };
  go('kapali');
}
const DURUM = '<div id="edA"></div>';

/* ---------- Seri, paralel, karışık ---------- */
const KIND = {
  seri: ['Lambalar <b>uç uca</b> bağlı. Akımın tek yolu var.', 'Gerilim paylaşılır, lambalar sönük yanar', { L1: 'Tek yol koptu, L2 de söner', L2: 'Tek yol koptu, L1 de söner' }],
  par: ['Lambaların girişleri bir noktada, çıkışları bir noktada <b>birleşir</b>.', 'Her lamba tam gerilimde, parlak yanar', { L1: 'Yalnız L1 söner, L2 yanmaya devam eder', L2: 'Yalnız L2 söner, L1 yanmaya devam eder' }],
  kar: ['L1 <b>seri</b>, L2 ile L3 birbirine <b>paralel</b>.', 'Bütün akım L1’den geçer, en parlak odur', { L1: 'L1 ana kolda, hepsi söner', L2: 'L2 söner. L1 ile L3 seri kalır, ikisi eşit yanar', L3: 'L3 söner. L1 ile L2 seri kalır, ikisi eşit yanar' }],
};
function mountKind(P) {
  let k = 'seri', bad = '';
  const go = (f) => {
    const [how, br, br2] = KIND[k];
    P.innerHTML = `${chips('k', Object.keys(KIND).map((x) => [x, NET[x].n]), k)}<p>${how}</p><div class="figure ld-fig">${netFig(k, { on: NET[k].sw, bad }, { hide: 1 })}</div>
      ${chips('b', [['', 'Hepsi sağlam'], ...Object.keys(br2).map((x) => [x, `${x} bozuk`])], bad)}<p aria-live="polite"><b>${bad ? br2[bad] : br}.</b></p>`;
    $$('[data-k]', P).forEach((b) => b.addEventListener('click', () => { k = b.dataset.k; bad = ''; go(`[data-k=${k}]`); }));
    $$('[data-b]', P).forEach((b) => b.addEventListener('click', () => { bad = b.dataset.b; go(`[data-b="${bad}"]`); }));
    if (f) $(f, P).focus({ preventScroll: true });
  };
  go();
}
const BAG = `<div id="edB"></div><div class="note"><b>Evde hangisi var?</b>Evdeki lambalar ve prizler <b class="in">paralel</b> bağlıdır. Biri bozulunca öbürleri çalışır.</div>
  <p class="small muted">Lambalar aynı güçte kabul edildi. Gerilim ve akım hesabı <a href="#/konu/seri-paralel">Seri ve Paralel Devreler</a> konusunda.</p>`;

/* ---------- Alıştırma ---------- */
const FIX = [
  ['Devreyi açıp kapatan eleman hangisidir?', 'Anahtar', ['Sigorta', 'Lamba', 'Pil'], 'Anahtar akımın yolunu keser ya da tamamlar.'],
  ['Akım çok büyüyünce devreyi kesen eleman hangisidir?', 'Sigorta', ['Anahtar', 'Lamba', 'İletken'], 'Sigorta devreyi ve kabloları korur.'],
  ['Motor hangi gruptandır?', 'Alıcı', ['Kaynak', 'İletken', 'Anahtar'], 'Motor elektriği harekete çevirir.'],
  ['Evdeki lambalar neden paralel bağlanır?', 'Biri bozulunca öbürleri yansın diye', ['Daha az kablo gitsin diye', 'Sönük yansınlar diye'], 'Paralelde her lamba kendi kolundan çalışır.'],
  ['Kablosu kopuk lamba devresi nasıl bir devredir?', 'Açık devre', ['Kısa devre', 'Kapalı devre'], 'Yol kesildiği için akım geçmez.'],
];
const names = (l, n) => (!l.length ? 'Hiçbiri' : l.length === n ? (n === 2 ? 'İkisi de' : 'Hepsi') : l.length === 1 ? `Yalnız ${l[0]}` : l.join(' ve '));
function why(k, c, v) {
  const { on, bad } = c, all = Object.keys(v);
  if (!on.includes('S1')) return 'S1 açık. Akımın yolu yok.';
  if (k === 'seri') return bad ? `${bad} bozuk. Tek yol koptu.` : 'Yol kapalı. Aynı akım iki lambadan da geçer.';
  if (k !== 'par' && bad === 'L1') return 'L1 ana kolda ve bozuk. Akım hiçbir yere geçemez.';
  if (k === 'kop') return on.includes('S2') ? 'S2 kapalı. Akım kolay yoldan geçer, L2’ye uğramaz.' : bad ? 'L2 bozuk, S2 açık. Yol koptu.' : 'S2 açık. Akım iki lambadan da geçer.';
  const branch = k === 'par' ? { L1: 'S2', L2: 'S3' } : { L2: 'S2', L3: 'S3' };
  const dead = Object.entries(branch).map(([l, s]) => (!on.includes(s) ? `${s} açık` : bad === l ? `${l} bozuk` : '')).filter(Boolean);
  if (!dead.length) return 'Bütün kollar kapalı, hepsinden akım geçer.';
  return `${dead.join(', ')}. ${all.some((l) => v[l]) ? k === 'kar' ? 'L1 ile öbür kol çalışır.' : 'Öbür kol çalışır.' : k === 'kar' ? 'İki kol da kopuk, L1’den de akım geçmez.' : 'İki kol da kopuk.'}`;
}
function litQ() {
  const k = pick(['seri', 'par', 'par', 'kar', 'kar', 'kop', 'kop']), N = NET[k], L0 = Object.keys(volts(N.tree, { on: N.sw })), n = L0.length;
  const c = { on: N.sw.filter((s) => Math.random() < (s === 'S1' ? 0.88 : 0.65)), bad: Math.random() < (k === 'seri' ? 0.6 : 0.35) ? pick(L0) : '' };
  const v = volts(N.tree, c), right = names(L0.filter((l) => v[l]), n);
  const pool = n === 2 ? ['Hiçbiri', 'İkisi de', 'Yalnız L1', 'Yalnız L2'] : ['Hiçbiri', 'Hepsi', 'L1 ve L2', 'L1 ve L3', 'L2 ve L3', 'Yalnız L1'];
  // Cevap belli olmasın diye lambalar sönük çizilir
  return ['Hangi lamba yanar?', right, shuffle(pool.filter((x) => x !== right)).slice(0, 3), why(k, c, v), netFig(k, c).replace(/<circle[^>]*fill="#ffc928"[^>]*>(<\/circle>)?/g, '').replace(/ stroke="#3a2c00"/g, '')];
}
const stateQ = (k) => () => ['Bu hangi devredir?', ST[k][0], Object.keys(ST).filter((x) => x !== k).map((x) => ST[x][0]), { kapali: 'Yol kesintisiz, akım lambadan geçer.', acik: 'Anahtar açık, yol kesik.', kisa: 'Kırmızı tel lambanın iki ucunu birleştirmiş.' }[k], stateFig(k)];
const kindQ = (k) => () => ['Lambalar nasıl bağlı?', NET[k].n, Object.keys(KIND).filter((x) => x !== k).map((x) => NET[x].n), { seri: 'Tek yol var, lambalar uç uca.', par: 'Her lambanın kendi kolu var.', kar: 'L1 seri, L2 ile L3 paralel.' }[k], netFig(k, { on: NET[k].sw }, { hide: 1 })];
function faultQ() {
  const k = pick(['par', 'kar']), bad = k === 'par' ? pick(['L1', 'L2']) : pick(['L2', 'L3']);
  return ['Bütün anahtarlar kapalı. Arıza nerede?', `${bad} bozuk`, shuffle(['Sigorta atmış', 'Pil bitmiş', `${bad === 'L2' ? (k === 'par' ? 'L1' : 'L3') : 'L2'} bozuk`]), `${k === 'par' ? 'Öbür lamba' : 'Öbür lambalar'} yandığına göre kaynak ve ana kol sağlam. Sorun ${bad} kolunda.`, netFig(k, { on: NET[k].sw, bad }, { blind: 1, flat: 1 })];
}
function needQ() {
  const par = Math.random() < 0.5, i = pick([2, 3]), o = 5 - i;
  return [par ? `Yalnız L${i - 1} yansın. Hangi anahtarlar kapanmalı?` : `L1 ile L${i} yansın, L${o} yanmasın. Hangi anahtarlar kapanmalı?`, `S1 ve S${i}`, ['Yalnız S1', `S1 ve S${o}`, 'S2 ve S3'], `S1 ana kolu, S${i} o lambanın kolunu kapatır.`, netFig(par ? 'par' : 'kar', { on: [] })];
}
let deck = [];
function nextQ() {
  if (!deck.length) deck = shuffle([...FIX.map((x) => () => x), ...Array(9).fill(litQ), faultQ, faultQ, needQ, needQ, ...Object.keys(ST).map(stateQ), ...Object.keys(KIND).map(kindQ)]);
  const [q, right, wrong, exp, f] = deck.pop()();
  return { html: `<p class="q-text">${q}</p>${f ? `<div class="figure ld-fig">${f}</div>` : ''}`, opts: shuffle([right, ...wrong]), right, exp };
}

export const CIRCUIT_TOPIC = {
  id: 'elektrik-devresi', title: 'Elektrik Devresi', short: 'Elemanlar, açık ve kısa devre, seri ve paralel',
  html: `
    <div class="seg bb-tabs dy-tabs" role="tablist" aria-label="Sayfa bölümleri">
      <button role="tab" data-t="tani">Tanı</button><button role="tab" data-t="durum">Durum</button><button role="tab" data-t="bag">Bağlantı</button><button role="tab" data-t="soru">Alıştırma</button>
    </div>
    <section data-p="tani">${TANI}</section>
    <section data-p="durum">${DURUM}</section>
    <section data-p="bag">${BAG}</section>
    <section data-p="soru"><div id="edQ"></div></section>`,
  mount: (el) => { mountState($('#edA', el)); mountKind($('#edB', el)); mountMcq($('#edQ', el), nextQ); mountTabs(el); },
};

// Test soruları da kullanır
export { stateFig, netFig, NET, volts };
// Voltmetre ve ampermetre sayfaları da kullanır
export { sigV, L, dotAt, src, lamp, sw, fuse, arrow, draw, RED, BGC };
