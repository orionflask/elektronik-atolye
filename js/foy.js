// Uygulama föyleri: Hazırlık, adım adım Ölç ve Sonuç sekmeleri
import { $, $$, store, si, num, esc, parseNum, UNITS } from './util.js';
import { birimById } from './kitap.js';
import { svg, label, zigH } from './topics-b6.js';
import { dmm, lead, dot, RED } from './topics-measure.js';
import { UYG4 } from './foy4.js';
import { UYG1 } from './foy1.js';
import { UYG2 } from './foy2.js';
import { UYG3 } from './foy3.js';
import { UYG5 } from './foy5.js';
import { UYG7 } from './foy7.js';
import { UYG8 } from './foy8.js';
import { UYG11 } from './foy11.js';
import { UYG12 } from './foy12.js';
import { codeBox } from './topics-sim.js';

/* ---------- Şemalar ---------- */
const bat = (x) => `<path d="M${x - 16} 108h32" stroke-width="3"/><path d="M${x - 8} 118h16" stroke-width="3"/>${label(x - 20, 101, '+', 15)}`;
const BLK = 'currentColor';
// Seri: at = 'I' | 'uc' (kaynak yok, iki uç arası) | direnç sırası
function serial(names, at, E) {
  const xs = names.length === 1 ? [140] : [80, 154, 228], src = E !== undefined, B = 178, mid = at === 'I' || at === 'uc';
  let d = 'M30 108V46';
  xs.forEach((x) => { d += `H${x}M${x + 60} 46`; });
  d += `H308V${B}${mid ? 'H232M106 178' : ''}H30V118`;
  if (!src) d += 'M30 106V120';
  let s = `<path d="${d}"/>${xs.map((x, i) => `<path d="${zigH(x, 46)}"/>${label(x + 30, 26, names[i], 15)}`).join('')}${src ? bat(30) + label(42, 162, E, 15, 'start') : ''}`;
  if (mid) s += lead(`M232 ${B}H208`, RED) + lead(`M106 ${B}H130`, BLK) + dot(232, B, RED) + dot(106, B) + dmm(169, B, '');
  else { const a = xs[at] - 7, b = xs[at] + 67; s += lead(`M${a} 46V84`, RED) + lead(`M${b} 46V84`, BLK) + dot(a, 46, RED) + dot(b, 46) + dmm(xs[at] + 30, 112, ''); }
  return svg('2 6 318 208', s, ` role="img" aria-label="Seri devre ${names.join(', ')}; multimetre ${at === 'I' ? 'devreye seri' : at === 'uc' ? 'iki uca' : `${names[at]} uçlarına`} bağlı"`);
}
// Tek direnç, devrede değil
const single = (n) => svg('14 6 306 150', `<path d="M92 46H136M196 46H240"/><path d="${zigH(136, 46)}"/>${label(166, 26, n, 15)}${lead('M100 46V116H126', RED)}${lead('M232 46V116H206', BLK)}${dot(100, 46, RED)}${dot(232, 46)}${dmm(166, 112, '')}`, ` role="img" aria-label="${n} direnci multimetreye bağlı"`);
// Paralel ve karışık: at = 'I' (ana kol) | 'uc' | kol sırası; mix: R1 ana kolda
function parallel(at, E, mix) {
  const src = E !== undefined, X0 = src ? 28 : 56, B = src ? 212 : 196, X = mix ? [206, 284] : [160, 226, 292], T = 46;
  const names = mix ? ['R2', 'R3'] : ['R1', 'R2', 'R3'], last = X.at(-1), y = 66, gap = at === 'I';
  let s = `<path d="M${X0} ${src ? 108 : 96}V${T}${gap ? 'H36M148 46' : ''}${mix ? 'H92M152 46' : ''}H${last}M${X0} ${src ? 118 : 158}V${B}H${last}"/>${mix ? `<path d="${zigH(92, T)}"/>${label(122, 26, 'R1', 15)}` : ''}`;
  X.forEach((x, i) => {
    const on = at === i;
    s += `<path d="M${x} ${T}V${y}M${x} ${y + 60}V${on ? y + 66 : B}"/><g transform="rotate(90 ${x} ${y + 30})"><path d="${zigH(x - 30, y + 30)}"/></g>${label(x - 13, y + 35, names[i], 14, 'end')}`;
    if (on) s += lead(`M${x} 128V140`, RED) + dmm(x, 168, '') + lead(`M${x} 199V${B}`, BLK);
    if (i < X.length - 1) s += dot(x, T) + dot(x, B);
  });
  if (src) s += bat(X0) + label(40, 140, E, 15, 'start');
  if (gap) s += lead('M36 46H52', RED) + lead('M148 46H132', BLK) + dot(36, T, RED) + dot(148, T) + dmm(92, T, '');
  if (at === 'uc') s += lead(`M${X0} 80V98`, RED) + lead(`M${X0} 154V172`, BLK) + dmm(X0, 127, '');
  return svg(`0 6 ${src ? 340 : 310} ${B + 8}`, s, ` role="img" aria-label="${mix ? 'R1 seri, R2 ile R3 paralel' : 'Üç direnç paralel'}; multimetre ${at === 'I' ? 'ana kola seri' : at === 'uc' ? 'iki uca' : `${names[at]} koluna seri`} bağlı"`);
}

/* ---------- Föyler ---------- */
// rows: [ad, tür, hesaplanan, kısa ad, yönerge, şema, formül, ek]; sıra kayıtlı değerlerle eşleşir, değiştirme
// ek: { tol: [uyumlu %, kabul %] } ya da { range: [en az, en çok], far: uyarı }
// ek.exp, ek.bad, ek.lbl, ek.ph: "Hesaplanan", büyük fark uyarısı, kutu başlığı ve ipucu yerine geçer. ek.dig: aralığın basamak sayısı
// ek.du: kutuda seçili gelen birim
// ek.kod: yönergenin altında kopyalanabilen program
// ek.free: beklenen değeri yok, yalnız yazılır
// ek.neg: eksi gerilim. Ölçülen değer eksisiz de yazılabilir, tabloda eksi gösterilir
// rows(v, g): g(i, tür, ek.du) önceki adımda ölçülen değer, tür yazılmazsa gerilim. hv: ölçüm adımlarında görünen 230 V uyarısı
// Tür 'G' gözlem: hesaplanan = doğru şıkkın sırası (1'den), formül = şıklar, ek.bad = uyarı
// inH, inP: değer kutularının başlığı ve açıklaması
// draw: çizim föyü, adımlara "Çizim" denir
// Tür 'K' kontrol listesi: formül = maddeler. Hepsi işaretlenince tamam sayılır
const R3 = ['R1', 'R2', 'R3'];
const volt = (v) => si(v.E, 'V');
const UYG = {
  1: {
    title: 'Dirençli Devrelerde Eşdeğer Direnç Ölçümü', short: 'Seri, paralel ve karışık bağlantıda eşdeğer direnç',
    amac: 'Üç direnci seri, paralel ve karışık bağlayıp eşdeğer direnci ölçmek.',
    malzeme: ['Breadboard', '3 farklı direnç', 'Multimetre', 'Bağlantı kabloları'],
    warn: 'Bu uygulamada <b>kaynak bağlanmaz</b>. Direnç enerjisiz ölçülür.',
    inputs: [['R1', 'R', 'kΩ', '1'], ['R2', 'R', 'kΩ', '2,2'], ['R3', 'R', 'kΩ', '4,7']],
    rows: (v) => [
      ...R3.map((r, i) => [`${r} direnci`, 'R', v[r], r, `${i ? '' : 'Kademeyi <b>Ω</b> yap. '}${r}'${i === 0 ? 'i' : i === 1 ? 'yi' : 'ü'} tek başına ölç.`, () => single(r), 'Renk kodundan']),
      ['Seri bağlantı', 'R', v.R1 + v.R2 + v.R3, 'Seri', 'Üç direnci <b>uç uca</b> bağla. İki uç arasını ölç.', () => serial(R3, 'uc'), 'R1 + R2 + R3'],
      ['Paralel bağlantı', 'R', 1 / (1 / v.R1 + 1 / v.R2 + 1 / v.R3), 'Paralel', 'Üç direnci <b>aynı iki noktaya</b> bağla. İki nokta arasını ölç.', () => parallel('uc'), '1 / (1/R1 + 1/R2 + 1/R3)'],
      ['Karışık bağlantı', 'R', v.R1 + (v.R2 * v.R3) / (v.R2 + v.R3), 'Karışık', 'R2 ile R3\'ü paralel, R1\'i onlara <b>seri</b> bağla. İki uç arasını ölç.', () => parallel('uc', undefined, true), 'R1 + (R2 × R3) / (R2 + R3)'],
    ],
    extra: (m) => (m[3] > 0 && m[4] > 0 ? `<span>Seri bağlantı <b>${si(m[3], 'Ω')}</b>, paralel bağlantı <b>${si(m[4], 'Ω')}</b>. ${m[3] > m[4] ? 'Seride direnç büyür, paralelde küçülür.' : 'Seri daha büyük çıkmalıydı. Bağlantıları kontrol et.'}</span>` : ''),
  },
  2: {
    title: 'Tek Dirençli Devrede Akım ve Gerilim Ölçümü', short: 'Ohm Kanunu\'nu ölçerek doğrulama',
    amac: 'Bir direncin gerilimini ve akımını ölçüp Ohm Kanunu\'nu denemek.',
    malzeme: ['DC güç kaynağı ya da 9 V pil', 'Breadboard', '1 direnç', 'Multimetre', 'Bağlantı kabloları'],
    inputs: [['E', 'V', 'V', '9'], ['R', 'R', 'kΩ', '1']],
    rows: (v) => [
      ['Direnç', 'R', v.R, 'R', '<b>Kaynağı bağlamadan</b> önce direnci ölç. Kademe: <b>Ω</b>.', () => single('R'), 'Renk kodundan'],
      ['Direncin gerilimi', 'V', v.E, 'V', 'Devreyi kur, enerjiyi aç. Probları direncin <b>iki ucuna</b> değdir. Kademe: <b>DCV</b>.', () => serial(['R'], 0, volt(v)), 'V = E'],
      ['Devre akımı', 'A', v.E / v.R, 'I', 'Enerjiyi kes, bir kabloyu çıkar, multimetreyi <b>araya</b> bağla. Kademe: <b>mA</b>. Enerjiyi ver.', () => serial(['R'], 'I', volt(v)), 'I = E / R'],
    ],
    extra: (m) => (m[1] > 0 && m[2] > 0 ? `<span class="oh-f">R = V / I = ${si(m[1], 'V')} / ${si(m[2], 'A')} = <b>${si(m[1] / m[2], 'Ω')}</b></span>${m[0] > 0 ? `<span>Direnci tek başına <b>${si(m[0], 'Ω')}</b> ölçmüştün. İkisi yakın olmalı.</span>` : ''}` : ''),
    after: 'Kaynak gerilimini değiştir, yeniden ölç. Gerilim artınca akım da <b>aynı oranda</b> artar.',
  },
  3: {
    title: 'Çok Dirençli Devrelerde Akım ve Gerilim Ölçümü', short: 'Kirchhoff yasalarını ölçerek doğrulama',
    amac: 'Seri devrede gerilimleri, paralel devrede akımları ölçüp Kirchhoff yasalarını denemek.',
    malzeme: ['DC güç kaynağı ya da 9 V pil', 'Breadboard', '3 farklı direnç', 'Multimetre', 'Bağlantı kabloları'],
    inputs: [['E', 'V', 'V', '9'], ['R1', 'R', 'kΩ', '1'], ['R2', 'R', 'kΩ', '2,2'], ['R3', 'R', 'kΩ', '4,7']],
    rows: (v) => {
      const i = v.E / (v.R1 + v.R2 + v.R3);
      return [
        ['Seri: devre akımı', 'A', i, 'Seri I', 'Üç direnci <b>seri</b> bağla. Multimetreyi araya al. Kademe: <b>mA</b>.', () => serial(R3, 'I', volt(v)), 'I = E / (R1 + R2 + R3)'],
        ...R3.map((r, k) => [`Seri: ${r} gerilimi`, 'V', i * v[r], `Seri V${k + 1}`, `${k ? '' : 'Multimetreyi çıkar, devreyi kapat. Kademe: <b>DCV</b>. '}Probları ${r}'${['in', 'nin', 'ün'][k]} <b>iki ucuna</b> değdir.`, () => serial(R3, k, volt(v)), `V${k + 1} = I × ${r}`]),
        ...R3.map((r, k) => [`Paralel: ${r} akımı`, 'A', v.E / v[r], `Paralel I${k + 1}`, `${k ? 'Enerjiyi kes. ' : 'Enerjiyi kes, üç direnci <b>paralel</b> bağla. Kademe: <b>mA</b>. '}Multimetreyi ${r} <b>koluna</b> seri bağla.`, () => parallel(k, volt(v)), `I${k + 1} = E / ${r}`]),
        ['Paralel: ana akım', 'A', v.E / v.R1 + v.E / v.R2 + v.E / v.R3, 'Paralel I', 'Enerjiyi kes. Multimetreyi kaynaktan çıkan <b>ana kola</b> seri bağla.', () => parallel('I', volt(v)), 'I = I1 + I2 + I3'],
      ];
    },
    extra: (m, v) => {
      const out = [], all = (a) => a.every((x) => m[x] > 0);
      if (all([1, 2, 3])) out.push(`<b>Gerilimler Yasası</b><span class="oh-f">V1 + V2 + V3 = <b>${si(m[1] + m[2] + m[3], 'V')}</b></span>Kaynak: ${si(v.E, 'V')}`);
      if (all([4, 5, 6])) out.push(`<b>Akımlar Yasası</b><span class="oh-f">I1 + I2 + I3 = <b>${si(m[4] + m[5] + m[6], 'A')}</b></span>${m[7] > 0 ? `Ölçülen ana akım: ${si(m[7], 'A')}` : ''}`);
      return out.join('<br><br>');
    },
  },
};

// Her birimin föyleri kendi içinde 1'den numaralanır
export const uygOf = (bid, n) => ({ 'tee9-1': UYG1, 'tee9-2': UYG2, 'tee9-3': UYG3, 'tee9-4': UYG4, 'tee9-5': UYG5, 'tee9-7': UYG7, 'tee9-8': UYG8, 'mk11-2': UYG11, 'mk11-3': UYG12 }[bid] || UYG)[n];

/* ---------- Sayfa ---------- */
const DEF_UNIT = { R: 'kΩ', V: 'V', A: 'mA', C: 'nF', L: 'mH', T: 'ms', M: 'mV', W: 'W', H: 'Hz', E: 'kWh', X: '', N: 'kez', J: 'imp/kWh', D: 'dk', U: 'm', S: 'm²', Z: 'mm', Y: 'lx', P: 'd/dk', B: 'dB', O: '°C', Q: '°', I: '' };
const SYM = { R: 'Ω', V: 'V', A: 'A', C: 'F', L: 'H', T: 's', M: 'V', W: 'W', H: 'Hz', E: 'kWh', X: '', N: 'kez', U: 'm', S: 'm²', Z: 'mm', Y: 'lx', P: 'd/dk', B: 'dB', O: '°C', Q: '°', I: '' };
// Bu türler önek almadan yazılır. Sayı: en çok basamak
const PLAIN = { H: 4, E: 9, X: 2, N: 4, U: 5, S: 5, Z: 5, Y: 5, P: 5, B: 4, O: 4, Q: 4, I: 5 };
const fmt = (x, kind) => (kind === 'P' || kind === 'Y' ? `${Math.round(x)} ${SYM[kind]}` : PLAIN[kind] ? `${num(+x.toFixed(3), PLAIN[kind])}${kind === 'Q' ? '' : ' '}${SYM[kind]}`.trim() : si(x, SYM[kind]));
const unitSel = (id, kind, val, du = DEF_UNIT[kind]) => (UNITS[kind].length < 2 ? (du ? `<b class="fy-u">${du}</b>` : '') : `<select id="${id}" aria-label="Birim">${UNITS[kind].map(([n, m]) => `<option value="${m}"${(val ? String(m) === val : n === du) ? ' selected' : ''}>${n}</option>`).join('')}</select>`);

export function mountFoy(el, bid, n) {
  const hand = bid === 'tee9-2' || bid === 'tee9-3'; // Ekranı olmayan aletler
  const b = birimById(bid), u = uygOf(bid, n), key = `uyg_${b.id}_${n}`, saved = store.get(key, {});
  const unit = (k) => Number(saved[k]);
  const vals = () => Object.fromEntries(u.inputs.map(([id, kind, , val, , du = DEF_UNIT[kind]]) => [id, parseNum(saved['v_' + id] ?? val) * (unit('vu_' + id) || UNITS[kind].find(([x]) => x === du)[1])]));
  const readNum = (i, kind, du = DEF_UNIT[kind]) => parseNum(saved['m_' + i]) * (unit('mu_' + i) || UNITS[kind].find(([x]) => x === du)[1]);
  const rowsOf = () => u.rows(vals(), (i, kind = 'V', du) => Math.abs(readNum(i, kind, du)));
  const ready = () => Object.values(vals()).every((x) => x > 0);
  const total = rowsOf().length;
  const read = (i, kind, o) => (kind === 'G' || kind === 'K' ? parseNum(saved['m_' + i]) : o?.neg ? Math.abs(readNum(i, kind)) : readNum(i, kind, o?.du));
  const measured = () => rowsOf().map(([, kind, , , , , , o], i) => read(i, kind, o));
  const set = (x) => { saved[x.id] = x.value; store.set(key, saved); };
  const firstEmpty = () => { const i = measured().findIndex((x) => !(x > 0)); return i < 0 ? 0 : i; };
  const judge = (m, calc, o = {}) => {
    if (o.range) { const ok = m >= o.range[0] && m <= o.range[1]; return { cls: ok ? 'ok' : 'far', t: ok ? '✓' : '✗', msg: ok ? 'Beklenen aralıkta' : `Aralığın dışında. ${o.far || ''}` }; }
    const [t1, t2] = o.tol || [5, 10];
    const p = ((m - calc) / calc) * 100, a = Math.abs(p);
    return { cls: a <= t1 ? 'ok' : a <= t2 ? 'mid' : 'far', t: `%${num(Math.round(a * 10) / 10)}`, msg: a <= t1 ? 'Uyumlu' : a <= t2 ? 'Kabul edilebilir' : o.bad || 'Fark büyük. Bağlantıyı, kademeyi ve birimi kontrol et.' };
  };
  const val = (x, kind, o) => `<span${kind === 'E' ? '' : ' class="nw"'}>${o?.neg ? '−' : ''}${fmt(x, kind)}</span>`;
  const span = (o, kind) => (o.neg ? `<span class="nw">−${num(o.range[0])} ile</span> <span class="nw">−${num(o.range[1])} ${SYM[kind]}</span>` : `<span class="nw">${num(o.range[0], o.dig)}–${num(o.range[1], o.dig)}</span>${kind === 'Q' ? '' : ' '}${SYM[kind]}`);
  let step = 0;

  el.innerHTML = `
    <a class="back" href="#/birim/${b.id}">← ${b.no}. Öğrenme Birimi</a>
    <article class="card fade-in">
      <div class="eyebrow">${b.no}. Öğrenme Birimi · Uygulama ${n}</div>
      <h1>${u.title}</h1>
      <div class="seg bb-tabs" role="tablist" aria-label="Sayfa bölümleri"><button role="tab" data-t="hazir">Hazırlık</button><button role="tab" data-t="olc">${u.tab || 'Ölç'}</button><button role="tab" data-t="sonuc">Sonuç</button></div>
      <section data-p="hazir">
        <p>${u.amac}</p>
        <div class="chips fy-mat" aria-label="Malzemeler">${u.malzeme.map((x) => `<span>${x}</span>`).join('')}</div>
        ${u.note ? `<div class="note">${u.note}</div>` : `<div class="warn"><b>Güvenlik</b>${u.warn || 'Devreyi kurarken ve değiştirirken <b class="in">enerjiyi kes</b>. Enerjiyi öğretmenin kontrol ettikten sonra ver.'}</div>`}
        ${u.inputs.length ? `<h2>${u.inH || 'Kullandığın değerler'}</h2>${u.inP ? `<p>${u.inP}</p>` : ''}` : ''}
        <div id="uIn">${u.inputs.map(([id, kind, , val, lb, du]) => `<label class="field"><span class="lbl">${lb || (id === 'E' ? 'Kaynak gerilimi' : id === 'R' ? 'Direnç (renk kodundan)' : `${id} (renk kodundan)`)}</span>
          <span class="ui"><input id="v_${id}" type="text" inputmode="decimal" autocomplete="off" value="${esc(saved['v_' + id] ?? val)}">${unitSel('vu_' + id, kind, saved['vu_' + id], du)}</span></label>`).join('')}</div>
        <button class="btn block" data-a="start">${u.start || 'Ölçmeye başla'}</button>
      </section>
      <section data-p="olc"></section>
      <section data-p="sonuc"></section>
    </article>`;
  const P = (k) => $(`[data-p=${k}]`, el);

  function drawStep(focus) {
    if (!ready()) { P('olc').innerHTML = `<div class="warn"><b>Değer eksik</b>Önce Hazırlık bölümünde ${u.inH ? 'kitaptaki ölçüleri' : 'kullandığın değerleri'} yaz.</div>`; return; }
    const [name, kind, calc, , how, fig, formula, opt] = rowsOf()[step], i = step;
    P('olc').innerHTML = `<div class="q-meta"><span><b>${name}</b></span><span>${u.draw ? 'Çizim' : 'Adım'} ${i + 1} / ${total}</span></div><div class="progress"><i style="width:${((i + 1) / total) * 100}%"></i></div>
      ${u.hv && kind !== 'K' ? `<div class="warn fy-hv"><span>${u.hv}</span></div>` : ''}<div class="figure mt-fig">${fig()}</div><p class="fy-how">${how}</p>${opt?.kod ? codeBox(opt.kod) : ''}
      ${kind === 'G' ? `<div class="fy-opt" role="group" aria-label="Gözlemin">${formula.map((t, k) => `<button class="btn ghost" data-g="${k + 1}">${t}</button>`).join('')}</div>`
    : kind === 'K' ? `<div class="fy-chk">${formula.map((t, k) => `<label><input type="checkbox" data-c="${k}"><span>${t}</span></label>`).join('')}</div>` : `<label class="lbl" for="m_${i}">${opt?.lbl || 'Ölçtüğün değer'}</label>
      <span class="ui"><input id="m_${i}" type="text" inputmode="decimal" autocomplete="off" placeholder="${opt?.ph || (hand ? 'Sayıyı yaz' : 'Ekranda ne yazıyor?')}" value="${esc(saved['m_' + i] ?? '')}">${unitSel('mu_' + i, kind, saved['mu_' + i], opt?.du)}</span>`}
      <div class="fy-d" aria-live="polite"></div>
      <div class="btn-row"><button class="btn ghost" data-a="prev">${i ? 'Geri' : 'Hazırlık'}</button><button class="btn" data-a="next">${i < total - 1 ? 'Sonraki adım' : 'Sonucu gör'}</button></div>`;
    // Hesaplanan değer ancak ölçüm yazılınca görünür
    const diff = () => {
      const m = read(i, kind, opt), box = $('.fy-d', P('olc'));
      if (kind === 'K') {
        const c = saved['k_' + i] || '', left = formula.filter((_, k) => c[k] !== '1').length;
        box.innerHTML = left ? `<p class="small muted">${left} madde kaldı.</p>` : `<div class="diff ok">${u.draw ? 'Çizimin' : 'Bu adım'} tamam.</div>`;
        return;
      }
      if (kind === 'G') {
        $$('[data-g]', P('olc')).forEach((b) => { b.classList.toggle('ghost', +b.dataset.g !== m); b.setAttribute('aria-pressed', +b.dataset.g === m); });
        box.innerHTML = !(m > 0) ? '<p class="small muted">Birini seç.</p>' : m === calc ? '<div class="diff ok">Beklenen sonuç.</div>' : `<div class="diff far">${opt.bad}</div>`;
        return;
      }
      if (!(m > 0)) { box.innerHTML = '<p class="small muted">' + (opt?.free ? (hand ? 'Ölçtüğün değeri yaz.' : 'Aletin ekranındaki değeri yaz.') : 'Yazınca beklenen değerle karşılaştırılır.') + '</p>'; return; }
      if (opt?.free) { box.innerHTML = `<div class="diff ok">Yazıldı. ${hand ? 'Sonuç bölümünde' : 'Sonraki adımlarda'} kullanılacak.</div>`; return; }
      if (!opt?.range && !(calc > 0)) { box.innerHTML = '<p class="small muted">Karşılaştırmak için önceki ölçümleri de yaz.</p>'; return; }
      const j = judge(m, calc, opt);
      box.innerHTML = opt?.range ? `<p>Beklenen: <b>${span(opt, kind)}</b></p><div class="diff ${j.cls}">${j.msg}</div>` : `<p>${opt?.exp || 'Hesaplanan'}: <b>${val(calc, kind, opt)}</b> <small class="muted">${formula}</small></p><div class="diff ${j.cls}">Fark ${j.t} · ${j.msg}</div>`;
    };
    $$('.ui input, .ui select', P('olc')).forEach((x) => x.addEventListener('input', () => { set(x); diff(); }));
    $$('[data-g]', P('olc')).forEach((x) => x.addEventListener('click', () => { saved['m_' + i] = x.dataset.g; store.set(key, saved); diff(); }));
    $$('[data-c]', P('olc')).forEach((x) => {
      x.checked = (saved['k_' + i] || '')[x.dataset.c] === '1';
      x.addEventListener('change', () => {
        const c = $$('[data-c]', P('olc')).map((y) => (y.checked ? '1' : '0')).join('');
        saved['k_' + i] = c; saved['m_' + i] = c.includes('0') ? '' : '1'; store.set(key, saved); diff();
      });
    });
    $('[data-a=prev]', P('olc')).addEventListener('click', () => { if (step) { step--; drawStep(true); } else show('hazir', true); });
    $('[data-a=next]', P('olc')).addEventListener('click', () => { if (step < total - 1) { step++; drawStep(true); } else show('sonuc', true); });
    diff();
    if (focus) $('.q-meta', P('olc')).scrollIntoView({ block: 'center' });
  }

  function drawResult() {
    const rows = ready() ? rowsOf() : [], m = ready() ? measured() : [], cnt = m.filter((x) => x > 0).length;
    if (!cnt) { P('sonuc').innerHTML = '<div class="tip"><b>Henüz sonuç yok</b>Önceki bölümde adımları yapınca tablo burada oluşur.</div>'; return; }
    const ex = u.extra?.(m, vals());
    P('sonuc').innerHTML = `<p>${cnt === total ? 'Bütün adımlar tamam.' : `${total} adımdan <b>${cnt}</b> tanesi yapıldı.`}</p>
      <table class="tbl fy-t"><tr><th></th>${rows.every((r) => r[1] === 'K') ? '<th colspan="2">Liste</th><th></th>' : '<th>Beklenen</th><th>Sonuç</th><th>Fark</th>'}</tr>${rows.map(([, kind, calc, s, , , formula, opt], i) => {
        if (!(m[i] > 0)) return `<tr><td>${s}</td><td colspan="3"><button class="fy-go" data-i="${i}">${u.draw ? 'Çiz' : 'Yap'}</button></td></tr>`;
        if (kind === 'K') return `<tr><td>${s}</td><td colspan="2">${formula.length} madde</td><td class="diff ok">✓</td></tr>`;
        if (kind === 'G') return `<tr><td>${s}</td><td>${formula[calc - 1]}</td><td>${formula[m[i] - 1]}</td><td class="diff ${m[i] === calc ? 'ok' : 'far'}">${m[i] === calc ? '✓' : '✗'}</td></tr>`;
        if (opt?.free || (!opt?.range && !(calc > 0))) return `<tr><td>${s}</td><td>–</td><td>${val(m[i], kind, opt)}</td><td class="diff ${opt?.free ? 'ok' : ''}">${opt?.free ? '✓' : '–'}</td></tr>`;
        const j = judge(m[i], calc, opt);
        return `<tr><td>${s}</td><td>${opt?.range ? span(opt, kind) : val(calc, kind, opt)}</td><td>${val(m[i], kind, opt)}</td><td class="diff ${j.cls}">${j.t}</td></tr>`;
      }).join('')}</table>
      ${ex ? `<div class="note fy-ex">${ex}</div>` : ''}
      ${u.why === '' ? '' : `<div class="tip fy-ex"><b>Fark neden olur?</b><span>${u.why || 'Direncin toleransından, kaynaktan ve multimetreden. %5\'e kadar fark normaldir.'}</span></div>`}
      ${u.learn ? `<div class="note fy-ex"><b>Sonuç ne diyor?</b><span>${u.learn}</span></div>` : ''}
      ${u.after ? `<div class="tip fy-ex"><b>Bir de dene</b><span>${u.after}</span></div>` : ''}
      <div class="btn-row"><button class="btn ghost" data-a="reset">Hepsini sil</button><a class="btn" href="#/birim/${b.id}">Birime dön</a></div>`;
    $$('[data-i]', P('sonuc')).forEach((x) => x.addEventListener('click', () => { step = +x.dataset.i; show('olc', true); }));
    $('[data-a=reset]', P('sonuc')).addEventListener('click', () => {
      if (!confirm('Bu föyde yaptıkların silinsin mi?')) return;
      Object.keys(saved).forEach((k) => { if (/^[mk]/.test(k)) delete saved[k]; });
      store.set(key, saved); step = 0; show('hazir', true);
    });
  }

  function show(t, top) {
    $$('.bb-tabs [data-t]', el).forEach((x) => { x.classList.toggle('on', x.dataset.t === t); x.setAttribute('aria-selected', x.dataset.t === t); });
    $$('section[data-p]', el).forEach((p) => { p.hidden = p.dataset.p !== t; });
    if (t === 'olc') drawStep();
    if (t === 'sonuc') drawResult();
    if (top) window.scrollTo({ top: 0 });
  }
  $$('.bb-tabs [data-t]', el).forEach((x) => x.addEventListener('click', () => show(x.dataset.t)));
  $$('#uIn input, #uIn select', el).forEach((x) => x.addEventListener('input', () => set(x)));
  $('[data-a=start]', el).addEventListener('click', () => { step = ready() ? firstEmpty() : 0; show('olc', true); });
  step = ready() ? firstEmpty() : 0;
  show('hazir');
}
