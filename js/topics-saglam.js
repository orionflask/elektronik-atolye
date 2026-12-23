// Kondansatör ve bobin: multimetreyle "Sağlam mı?" bölümü, kondansatörü güvenli boşaltma
import { $, $$ } from './util.js';
import { svg } from './topics-b6.js';
import { ECAP } from './topics-sym.js';
import { meter, SOCK } from './topics-meter.js';
import { resAt } from './topics-ohm.js';
import { chips, nb } from './topics-diode.js';

const Z = 0.7, sx = (s) => 4 + SOCK[s] * Z, SY = 4 + 284 * Z, RED = '#d93025', BLK = '#4a5358';
const say = (r) => (r === 'OL' ? 'OL' : `${r.replace('.', ',')} Ω`).replace('k Ω', ' kΩ');
const wire = (d, col, x, y) => `<path d="${d}" stroke="var(--card-2)" stroke-width="9"/><path d="${d}" stroke="${col}" stroke-width="5" stroke-linecap="round"/><circle cx="${x}" cy="${y}" r="5" fill="${col}" stroke="#fff" stroke-width="2"/>`;
// Soketten çıkıp low yüksekliğinden geçen ve (x, y) noktasına alttan değen prob
const lead = (s, x, y, col, low) => wire(`M${sx(s)} ${SY}C${sx(s)} ${low} ${sx(s) + 16} ${low} ${sx(s) + 30} ${low}H${x - 14}Q${x} ${low} ${x} ${low - 14}V${y}`, col, x, y);
const badge = (x, y, ok) => `<circle cx="${x}" cy="${y}" r="15" fill="${ok ? '#12855a' : '#c0392b'}"/><path d="${ok ? `M${x - 7} ${y}l5 6 10-12` : `M${x - 6} ${y - 6}l12 12M${x + 6} ${y - 6}l-12 12`}" stroke="#fff" stroke-width="3.500"/>`;
const txt = (x, y, t) => `<text x="${x}" y="${y}" font-size="14" font-weight="700" text-anchor="middle" fill="currentColor" stroke="none">${t}</text>`;
const box = (m, on, dial) => `<g transform="translate(4 4) scale(${Z})" stroke="none">${meter({ dial: dial ? 'ohm' : 'off', red: 'v', com: true, read: on ? m.replace('k', '') : '', unit: on && m !== 'OL' ? (m.includes('k') ? 'kΩ' : 'Ω') : '', hl: on ? 'disp' : dial ? 'dial' : '' })}</g>`;

/* ---------- Kondansatör ---------- */
// ECAP çiziminde uzun bacak (artı) x=60, kısa bacak (eksi) x=80
const capPic = (x, y, k = 1.7) => `<svg x="${x - 70 * k}" y="${y}" width="${140 * k}" height="${92 * k}" viewBox="0 0 140 92">${ECAP}</svg>`;
// Bacakları dirençle birleştirilmiş kondansatör
const drain = (x, y) => `<path d="M${x - 17} ${y + 146}V${y + 160}H${x - 50}V${y + 190}H${x - 34}M${x + 17} ${y + 132}V${y + 160}H${x + 50}V${y + 190}H${x + 34}" stroke="#c9803c" stroke-width="4"/>${capPic(x, y)}${resAt(1000, x, y + 190, 84)}${txt(x, y + 224, '1 kΩ')}`;
export const bosFig = () => svg('0 0 240 236', `<g stroke="none" fill="none">${drain(120, 4)}</g>${txt(74, 146, '+')}${txt(166, 146, '−')}`, ' role="img" aria-label="Kondansatörün iki bacağı 1 kiloohm dirençle birleştirilmiş, kondansatör boşalıyor"');
export const BOS = '1 kΩ direncin uçlarını kondansatörün iki bacağına değdir, <b class="in">10 saniye</b> bekle.';
const CJOBS = [
  { n: 'Sağlam', m: ['12k', 'OL'], good: true, ok: 'Sağlam', end: 'Değer yükseldi ve <b>OL</b> oldu. Kondansatör doldu, akım kesildi.' },
  { n: 'Kısa devre', m: ['0.3', '0.3'], ok: 'Bozuk: kısa devre', end: 'Değer hep <b>0 Ω’a yakın</b>. Levhalar birbirine değiyor.' },
  { n: 'Kopuk', m: ['OL', 'OL'], ok: 'Bozuk: kopuk', end: 'Baştan beri <b>OL</b>. Kondansatör hiç dolmuyor.' },
  { n: 'Kaçaklı', m: ['12k', '15k'], ok: 'Bozuk: kaçaklı', end: 'Değer <b>15 kΩ’da takıldı</b>. Yalıtkandan akım sızıyor.' },
];
function capScene(J, k) {
  const X = 252, on = k === 3 || k === 4, L = X - 17, R = X + 17;
  const w = on ? lead('com', R, 148, BLK, 256) + lead('v', L, 160, RED, 236) : '';
  return svg('0 0 330 268', `${box(on ? J.m[k - 3] : '', on, k > 1)}<g stroke="none" fill="none">${k === 1 ? drain(X, 14) : capPic(X, 14)}</g>${k === 1 ? '' : txt(X - 34, 158, '+') + txt(X + 36, 146, '−')}${w}${k === 5 ? badge(X, 196, J.good) : ''}`, ` role="img" aria-label="${J.n} kondansatör, ${k}. adım"`);
}
const CT = {
  T: ['Boşalt', 'Kademe', 'İlk anda', 'Biraz sonra', 'Karar'], jobs: CJOBS, fig: capScene,
  rows: (J) => ['1 kΩ dirençle, 10 saniye', 'Direnç (Ω)', nb(say(J.m[0])), nb(say(J.m[1])), `<b>${J.ok}</b>`],
  tip: (J, k) => ['Devreden sök ve <b>boşalt</b>. Dolu kondansatör multimetreyi bozabilir.', 'Siyah prob COM, kırmızı prob VΩmA soketinde.',
    J.m[0] === 'OL' ? 'Kırmızı <b>+</b> uçta. Küçük bir değer görmeliydik!' : J.m[0] === '0.3' ? 'Kırmızı <b>+</b> uçta. Değer neredeyse sıfır.' : 'Kırmızı <b>+</b> uçta. Multimetrenin pili kondansatörü <b>dolduruyor</b>.',
    { OL: J.good ? 'Değer yükseldi, <b>OL</b> oldu.' : 'Değer <b>hiç değişmedi</b>!', '0.3': 'Değer <b>hiç yükselmedi</b>!', '15k': 'Değer yükselmeyi <b>bıraktı</b>, OL olmadı!' }[J.m[1]], J.end][k - 1],
  bad: (J, k) => (k === 3 && J.m[0] !== '12k') || (k === 4 && !J.good),
};
const CSUM = `<h3>Kısaca</h3><div class="tbl-wrap"><table class="tbl"><tr><th>Ekran</th><th>Sonuç</th></tr>
  <tr><td>Yükselir, OL olur</td><td><b>Sağlam</b></td></tr><tr><td>0 Ω’a yakın kalır</td><td>Kısa devre</td></tr><tr><td>Baştan beri OL</td><td>Kopuk</td></tr><tr><td>Bir değerde takılır</td><td>Kaçaklı</td></tr></table></div>
  <div class="tip"><span>Bu yöntem <b>1 µF ve üstü</b> içindir. 100 nF gibi küçük kondansatörler çok çabuk dolar, sağlamken de OL görünür. Onları <b>LCR metreyle</b> ölç.</span></div>
  <h3>Güvenli boşaltma</h3><p>Kondansatör, enerji kesilince de dolu kalabilir.</p>
  <ol><li>Devrenin enerjisini kes.</li><li>${BOS}</li><li>Multimetreyle <b>DCV</b> kademesinde ölç. 0\u00a0V’a yakınsa boşalmıştır.</li></ol>
  <div class="warn"><b>Tornavidayla boşaltma!</b>Uçları doğrudan birleştirirsen kıvılcım çıkar. Bu yöntem düşük gerilimli devreler içindir. Fotoğraf flaşı, mikrodalga fırın ve bilgisayar güç kaynağındaki kondansatörlere <b class="in">dokunma</b>.</div>`;

/* ---------- Bobin ---------- */
const BJOBS = [
  { n: 'Sağlam', m: ['12', 'OL'], good: true, ok: 'Sağlam', end: 'Telin direnci katalogdaki gibi, gövdeye kaçak yok.' },
  { n: 'Kopuk', m: ['OL', 'OL'], ok: 'Bozuk: kopuk', end: 'Tel kopmuş. Bobinden <b>akım geçmez</b>.' },
  { n: 'Kısa devre', m: ['0.4', 'OL'], ok: 'Bozuk: kısa devre', end: 'Direnç çok düşük. Yalıtım erimiş, sarımlar <b>birbirine değiyor</b>.' },
  { n: 'Gövdeye kaçak', m: ['12', '35'], ok: 'Bozuk: gövdeye kaçak', end: 'Telin yalıtımı bozulmuş, tel <b>nüveye değiyor</b>.' },
];
const mountT = (cfg, sum) => (P) => {
  P.innerHTML = '<div data-t1></div>' + sum;
  const B = $('[data-t1]', P), N = cfg.T.length, jobs = cfg.jobs;
  let j = 0, k = 1;
  const draw = (f) => {
    const J = jobs[j], nj = (j + 1) % jobs.length, last = k === N, R = cfg.rows(J), bad = cfg.bad(J, k) || (last && !J.good);
    B.innerHTML = `<p>${cfg.p || 'Bir örnek seç, adımları izle.'}</p>${chips('j', jobs.map((x, i) => [String(i), x.n]), String(j))}
      <div class="figure mt-fig">${cfg.fig(J, k)}</div>
      <button class="btn block" data-go>${last ? `Sıradaki: ${jobs[nj].n}` : 'Sonraki adım'}</button>
      <div class="${bad ? 'warn' : 'tip'} mt-tip dy-tip"><span>${cfg.tip(J, k)}</span></div>
      <ol class="kr-rows mt-rows lc-rows" aria-live="polite">${cfg.T.map((t, i) => `<li class="${i < k ? (i === k - 1 ? 'now' : 'ok') : ''}"><span>${t}</span><span>${i < k ? R[i] : ''}</span></li>`).join('')}</ol>`;
    $('[data-go]', B).addEventListener('click', () => { if (last) { j = nj; k = 1; } else k++; draw('[data-go]'); });
    $$('[data-j]', B).forEach((b) => b.addEventListener('click', () => { j = +b.dataset.j; k = 1; draw(`[data-j="${j}"]`); }));
    if (f) $(f, B).focus({ preventScroll: true });
  };
  draw();
};
export const mountCapTest = mountT(CT, CSUM);

const BSUM = `<h3>Kısaca</h3><div class="tbl-wrap"><table class="tbl"><tr><th>İki uç</th><th>Uç–nüve</th><th>Sonuç</th></tr>
  <tr><td>Küçük bir direnç</td><td>OL</td><td><b>Sağlam</b></td></tr><tr><td>OL</td><td>OL</td><td>Kopuk</td></tr><tr><td>Katalogdan çok düşük</td><td>OL</td><td>Kısa devre</td></tr><tr><td>Küçük bir direnç</td><td>Bir değer</td><td>Gövdeye kaçak</td></tr></table></div>
  <div class="tip"><span>Kalın telli bobinin direnci sağlamken de <b class="in">1\u00a0Ω’dan küçük</b> olabilir. Birkaç sarımın kısa devresi dirençte görünmez, endüktansı <b>LCR metreyle</b> ölç.</span></div>`;
// pic: demir nüveli bobin çizimi (140x92); bacaklar x=58 ve 82, nüvenin sağ kenarı x=110
export const mountCoilTest = (P, pic) => mountT({
  T: ['Kademe', 'İki uç', 'Uç–nüve', 'Karar'], jobs: BJOBS, p: 'Bu bobinin kataloğunda <b>12 Ω</b> yazıyor. Bir örnek seç, adımları izle.',
  fig: (J, k) => {
    const K = 1.1, X = 176, Y = 56, a = X + 58 * K, b = X + 82 * K, y = Y + 90 * K, on = k === 2 || k === 3, e = X + 106 * K, ey = Y + 66 * K;
    const w = !on ? '' : lead('com', a, y, BLK, 256) + (k === 2 ? lead('v', b, y, RED, 236) : lead('v', e, ey, RED, 236));
    return svg('0 0 330 268', `${box(on ? J.m[k - 2] : '', on, true)}<g stroke="none" fill="none"><svg x="${X}" y="${Y}" width="${140 * K}" height="${92 * K}" viewBox="0 0 140 92">${pic}</svg></g>${k === 3 ? txt(X + 77, 46, 'nüve') : ''}${w}${k === 4 ? badge(X + 77, 30, J.good) : ''}`, ` role="img" aria-label="${J.n} bobin, ${k}. adım"`);
  },
  rows: (J) => ['Direnç (Ω)', nb(say(J.m[0])), nb(say(J.m[1])), `<b>${J.ok}</b>`],
  tip: (J, k) => ['Bobini devreden sök. Enerji varken direnç ölçülmez.', { 12: 'Telin <b>küçük bir direnci</b> vardır.', OL: '12 Ω görmeliydik! Akım geçmiyor.', 0.4: '12 Ω görmeliydik! Değer çok <b>düşük</b>.' }[J.m[0]],
    J.m[1] === 'OL' ? 'Bir prob nüvede. <b>OL</b>: tel nüveden yalıtılmış.' : 'Bir prob nüvede. <b>OL</b> görmeliydik!', J.end][k - 1],
  bad: (J, k) => (k === 2 && J.m[0] !== '12') || (k === 3 && J.m[1] !== 'OL'),
}, BSUM)(P);

/* ---------- Alıştırma soruları ---------- */
export const CAPQ = [
  ['Kondansatörü ölçmeden önce ilk ne yapılır?', 'Boşaltılır', ['Isıtılır', 'Pile bağlanır', 'Ters çevrilir'], 'Dolu kondansatör multimetreyi bozabilir.'],
  ['100 µF kondansatör <b>Ω</b> kademesinde ölçülüyor. Değer yükselip <b>OL</b> oldu. Durumu ne?', 'Sağlam', ['Kısa devre', 'Kopuk', 'Kaçaklı'], 'Multimetrenin pili kondansatörü doldurur, dolunca akım kesilir.'],
  ['100 µF kondansatörde ekran hep <b>0,3 Ω</b> gösteriyor. Durumu ne?', 'Kısa devre', ['Sağlam', 'Kopuk', 'Boş'], 'Sağlam kondansatörde değer yükselir.'],
  ['Dolu bir kondansatör nasıl <b>güvenle</b> boşaltılır?', 'Uçları dirençle birleştirilerek', ['Uçları tornavidayla birleştirilerek', 'Pile bağlanarak', 'Elle tutularak'], 'Direnç akımı sınırlar, kıvılcım çıkmaz.'],
];
export const COILQ = [
  ['Bobinin iki ucu arasında <b>OL</b> okundu. Durumu ne?', 'Kopuk', ['Sağlam', 'Kısa devre', 'Gövdeye kaçak'], 'Sağlam bobinde telin küçük direnci okunur.'],
  ['Bobinin ucu ile <b>nüvesi</b> arasında ne okunmalıdır?', 'OL', ['0 Ω', '12 Ω', '1 kΩ'], 'Tel nüveden yalıtılmıştır.'],
  ['Kataloğunda <b>12 Ω</b> yazan bobinde <b>0,4 Ω</b> okundu. Durumu ne?', 'Kısa devre', ['Sağlam', 'Kopuk', 'Boş'], 'Yalıtımı eriyen sarımlar birbirine değer, direnç düşer.'],
];
