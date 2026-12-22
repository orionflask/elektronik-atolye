// 11. sınıf 1.6 Karnaugh haritaları: sadeleştirmeye giriş, 2–3 değişken, 4 değişken
// Grup: { m, v }  m = değişmeyen harflerin bitleri, v = değerleri. A en soldaki bittir.
import { $, $$ } from './util.js';
import { mountTabs, mountMcq } from './topics-b6.js';
import { rows, chips } from './topics-diode.js';
import { pic, line, INK } from './topics-solder.js';
import { deckOf, tabs, pick } from './topics-vam.js';
import { example } from './topics-guc.js';
import { fig, tw } from './topics-sim.js';
import { ov, devreFig } from './topics-lojik.js';

const BL = '#1f62a8', GY = '#8b949a', OR = '#e07b1f', ON = '#fbd3a6';
const GC = ['#1565c0', '#d32f2f', '#2e7d32', '#7b1fa2', '#c79100', '#00838f'];
const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const kar = (a) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = rnd(0, i); [b[i], b[j]] = [b[j], b[i]]; } return b; };
const aralik = (n) => Array.from({ length: n }, (_, i) => i);
const bitS = (x) => { let n = 0; for (; x; x &= x - 1) n++; return n; };
const HF = 'ABCD', bit = (m, n, i) => (m >> (n - 1 - i)) & 1, iki = (x, k) => x.toString(2).padStart(k, '0');
const nw = (s) => `<i style="font-style:normal;white-space:nowrap">${s}</i>`;
const odak = (box, f) => f && $(f, box)?.focus({ preventScroll: true });

/* ===================== Hesap ===================== */
export const kutular = (g, n) => aralik(2 ** n).filter((m) => (m & g.m) === g.v);
// Büyütülemeyen gruplar
export const asal = (on, dc, n) => {
  const iyi = new Set([...on, ...dc]), T = 2 ** n, var1 = new Set(), k = (m, v) => m * T + v;
  for (let m = 0; m < T; m++) for (let v = 0; v < T; v++) if ((v & ~m) === 0 && kutular({ m, v }, n).every((x) => iyi.has(x))) var1.add(k(m, v));
  return [...var1].map((x) => ({ m: Math.floor(x / T), v: x % T })).filter((g) => !aralik(n).some((i) => (g.m >> i) & 1 && var1.has(k(g.m & ~(1 << i), g.v & ~(1 << i)))) && kutular(g, n).some((x) => on.includes(x)));
};
export const bedel = (gs) => gs.reduce((t, g) => t + 100 + bitS(g.m), 0);
// En kısa çözüm: en az grup, sonra en az harf
export const coz = (on, dc, n) => {
  const P = asal(on, dc, n), K = P.map((g) => new Set(kutular(g, n)));
  let en = null, b = Infinity;
  const ara = (kal, sec, t) => {
    if (t >= b) return;
    if (!kal.length) { b = t; en = sec; return; }
    const m = kal.map((x) => [x, K.filter((s) => s.has(x)).length]).sort((p, q) => p[1] - q[1])[0][0];
    P.map((g, i) => i).filter((i) => K[i].has(m)).sort((i, j) => K[j].size - K[i].size).forEach((i) => ara(kal.filter((x) => !K[i].has(x)), [...sec, P[i]], t + 100 + bitS(P[i].m)));
  };
  ara([...on], [], 0);
  return en.sort((x, y) => bitS(x.m) - bitS(y.m) || y.m - x.m || y.v - x.v);
};
export const terim = (g, n, HF = 'ABCD') => (g.m ? nw(aralik(n).filter((i) => bit(g.m, n, i)).map((i) => (bit(g.v, n, i) ? HF[i] : ov(HF[i]))).join(' · ')) : '1');
const sirala = (gs) => [...gs].sort((x, y) => y.m - x.m || y.v - x.v);
export const topla = (gs, n) => (gs.length ? sirala(gs).map((g) => terim(g, n)).join(' + ') : '0');
const Y = (gs, n) => `Y = ${topla(gs, n)}`;
const tek = (on, n) => on.map((v) => ({ m: 2 ** n - 1, v }));
const agac = (gs, n) => { const k = (op, a) => a.reduce((x, y) => [op, x, y]); return k('or', sirala(gs).map((g) => k('and', aralik(n).filter((i) => bit(g.m, n, i)).map((i) => (bit(g.v, n, i) ? HF[i] : ['not', HF[i]]))))); };

/* ===================== Harita çizimi ===================== */
const GRAY = [0, 1, 3, 2], SB = { 2: [1, 1], 3: [1, 2], 4: [2, 2] };
const sira = (k, duz) => (k === 1 ? [0, 1] : duz ? [0, 1, 2, 3] : GRAY);
// o: on, dc, g: gruplar (ya da { r, c } sıra listesi), cap: çapraz çift, sec: seçili kutular, tap, bos, duz: yanlış başlık sırası
export function harita(n, o = {}) {
  const HF = o.hf || 'ABCD', [rb, cb] = SB[n], R = sira(rb, o.duz), C = sira(cb, o.duz), cw = n === 2 ? 76 : 60, ch = n === 4 ? 48 : 54, X = (320 - C.length * cw) / 2 + (n === 2 ? 14 : 22), T = 46, W = C.length * cw, H = R.length * ch;
  let s = `<rect x="${X}" y="${T}" width="${W}" height="${H}" fill="#fff"/>`, us = '', gr = '';
  R.forEach((rv, r) => C.forEach((cv, c) => {
    const m = (rv << cb) | cv, x = X + c * cw, y = T + r * ch, v = o.dc?.includes(m) ? 'X' : o.on?.includes(m) ? 1 : 0, se = o.sec?.includes(m);
    s += `<rect x="${x}" y="${y}" width="${cw}" height="${ch}" fill="${se ? ON : '#fff'}" stroke="${GY}" stroke-width="1.6"/>`;
    const y1 = o.bos ? '' : tw(x + cw / 2, y + ch / 2 + 8, v, 23, v === 0 ? '#9aa3a8' : INK), y2 = o.tap ? `<g class="hsw" data-h="${m}" role="button" tabindex="0" aria-pressed="${!!se}" aria-label="${aralik(n).map((i) => `${HF[i]} ${bit(m, n, i)}`).join(', ')}: ${v}" style="cursor:pointer"><rect x="${x}" y="${y}" width="${cw}" height="${ch}" fill="transparent"/></g>` : '';
    us += y1 + (se ? `<rect x="${x + 2}" y="${y + 2}" width="${cw - 4}" height="${ch - 4}" stroke="${OR}" stroke-width="3"/>` : '') + y2;
  }));
  const kos = (l, k) => (k === 4 && l.length === 2 && l.includes(0) && l.includes(3) ? [[-1, 0], [3, 4]] : [[Math.min(...l), Math.max(...l)]]);
  (o.g || []).forEach((g, j) => {
    const K = g.m === undefined ? null : kutular(g, n), ri = g.r || aralik(R.length).filter((r) => K.some((m) => m >> cb === R[r])), ci = g.c || aralik(C.length).filter((c) => K.some((m) => (m & (2 ** cb - 1)) === C[c])), p = 5 + (j % 3) * 4, col = GC[g.renk ?? j % GC.length];
    kos(ri, R.length).forEach(([r1, r2]) => kos(ci, C.length).forEach(([c1, c2]) => { gr += `<rect x="${c1 * cw + p + 4}" y="${r1 * ch + p + 4}" width="${(c2 - c1 + 1) * cw - 2 * p}" height="${(r2 - r1 + 1) * ch - 2 * p}" rx="13" fill="${col}" fill-opacity=".1" stroke="${col}" stroke-width="3.4"/>`; }));
  });
  if (o.cap) { const yer = (m) => [C.indexOf(m & (2 ** cb - 1)) * cw + cw / 2 + 4, R.indexOf(m >> cb) * ch + ch / 2 + 4], [a, b] = o.cap.map(yer); gr += `<path d="M${a}L${b}" stroke="${GC[1]}" stroke-width="42" opacity=".18"/><path d="M${a}L${b}" stroke="${GC[1]}" stroke-width="3" stroke-dasharray="7 7"/>`; }
  const bas = `${line(`M${X - 44} ${T - 40}L${X} ${T}`, GY, 1.6)}${tw(X - 12, T - 24, HF.slice(rb, n), 16, BL)}${tw(X - 34, T - 6, HF.slice(0, rb), 16, BL)}${C.map((v, c) => tw(X + c * cw + cw / 2, T - 10, iki(v, cb), 17, o.duz && c > 1 ? '#c0392b' : INK)).join('')}${R.map((v, r) => tw(X - 22, T + r * ch + ch / 2 + 6, iki(v, rb), 17, o.duz && r > 1 ? '#c0392b' : INK)).join('')}`;
  return pic(320, T + H + 10, `${s}<svg x="${X - 4}" y="${T - 4}" width="${W + 8}" height="${H + 8}" viewBox="0 0 ${W + 8} ${H + 8}">${gr}</svg>${us}${bas}`, o.ad || `${n} değişkenli Karnaugh haritası`);
}
const tablo = (n, on, o = {}) => `<table class="tbl"><tr>${aralik(n).map((i) => `<th>${HF[i]}</th>`).join('')}<th>Y</th>${o.t ? '<th>Terim</th>' : ''}</tr>${aralik(2 ** n).map((m) => `<tr ${o.tap ? `data-s="${m}" style="cursor:pointer"` : ''} class="${o.hl?.includes(m) ? 'hl' : ''}">${aralik(n).map((i) => `<td>${bit(m, n, i)}</td>`).join('')}<td><b>${o.dc?.includes(m) ? 'X' : +on.includes(m)}</b></td>${o.t ? `<td>${on.includes(m) && o.t.includes(m) ? terim({ m: 2 ** n - 1, v: m }, n) : ''}</td>` : ''}</tr>`).join('')}</table>`;
// Doğruluk tablosu şekli (föy ve sorular için)
export const tabloFig = (n, on) => { const w = 44, h = 21, X = (320 - (n + 1) * w) / 2, S = 2 ** n; return pic(320, (S + 1) * h + 14, `<rect x="${X}" y="4" width="${(n + 1) * w}" height="${(S + 1) * h + 4}" fill="#fff" stroke="${INK}" stroke-width="2"/>${line(`M${X} ${h + 5}H${X + (n + 1) * w}M${X + n * w} 4V${(S + 1) * h + 8}`, INK, 2)}${[...HF.slice(0, n), 'Y'].map((c, i) => tw(X + i * w + w / 2, h - 1, c, 15, BL)).join('')}${aralik(S).map((m) => [...aralik(n).map((i) => bit(m, n, i)), +on.includes(m)].map((v, i) => tw(X + i * w + w / 2, (m + 2) * h, v, 15, i === n && v ? '#c0392b' : INK)).join('')).join('')}`, 'Doğruluk tablosu'); };

/* ===================== Grubu okuma ===================== */
const okuT = (g, n) => `<table class="tbl"><tr><th>Harf</th><th>Grubun içinde</th><th>Sonuç</th></tr>${aralik(n).map((i) => { const s = bit(g.m, n, i), v = bit(g.v, n, i); return `<tr><td><b>${HF[i]}</b></td><td>${s ? `Hep ${v}` : 'Değişiyor'}</td><td>${s ? `<b>${v ? HF[i] : ov(HF[i])}</b>` : 'Atılır'}</td></tr>`; }).join('')}</table>`;
const nokta = (j) => `<b style="color:${GC[j % GC.length]}">●</b>`;
const adet = (g, n) => 2 ** (n - bitS(g.m));
const grupL = (gs, n) => rows(gs.map((g, j) => [`${nokta(j)} ${adet(g, n) === 1 ? 'Tek kutu' : `${adet(g, n)} kutu`}`, terim(g, n)]));
const sonuc = (gs, n) => `<p class="center" style="font-size:1.25rem;font-weight:800">${Y(gs, n)}</p>`;

/* ===================== Ortak sayfalar ===================== */
// Tablo ile harita birlikte
function haritaSay(box, L, giris) {
  const s = { i: 0, m: L[0].m };
  const go = (f) => {
    const { n, on } = L[s.i], [rb, cb] = SB[n], v = +on.includes(s.m), T = tablo(n, on, { tap: 1, hl: [s.m] });
    box.innerHTML = `${giris}${L.length > 1 ? chips('i', L.map((x, j) => [String(j), `${x.n} değişken`]), String(s.i)) : ''}${fig(harita(n, { on, sec: [s.m], tap: 1 }))}<p class="small muted center" style="margin:6px 0">Kutuya ya da tablo satırına dokun.</p><p aria-live="polite">${nw(`<b>${HF.slice(0, rb)} = ${iki(s.m >> cb, rb)}</b>`)} satırı ile ${nw(`<b>${HF.slice(rb, n)} = ${iki(s.m & (2 ** cb - 1), cb)}</b>`)} sütununun kesiştiği kutu. Tabloda bu satırın çıkışı <b>${v}</b>, kutuya <b>${v}</b> yazılır.</p>${n < 4 ? `<h3>Doğruluk tablosu</h3>${T}` : `<details class="st" ${s.ac ? 'open' : ''}><summary><span style="flex:1">16 satırlık tabloyu göster</span><span class="chev">›</span></summary><div>${T}</div></details>`}`;
    $$('[data-i]', box).forEach((b) => b.addEventListener('click', () => { s.i = +b.dataset.i; s.m = L[s.i].m; go(`[data-i="${s.i}"]`); }));
    $$('[data-h],[data-s]', box).forEach((b) => { const c = (t) => { s.ac = $('details', box)?.open; s.m = +(b.dataset.h ?? b.dataset.s); go(t && `[data-h="${s.m}"]`); }; b.addEventListener('click', () => c()); b.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); c(1); } }); });
    odak(box, f);
  };
  go();
}
// Haritayı adım adım çözme
function cozSay(box, n, L, giris) {
  const s = { i: 0, k: 0 };
  const go = (f) => {
    const on = L[s.i], gs = coz(on, [], n), k = s.k, son = k === gs.length + 1, g = gs[k - 1], ort = k > 0 && !son;
    box.innerHTML = `${giris}${chips('i', L.map((_, j) => [String(j), `${j + 1}. harita`]), String(s.i))}${fig(harita(n, { on, g: gs.slice(0, k) }))}<button class="btn block" data-n style="margin:10px 0">${son ? 'Baştan başla' : 'Sonraki adım'}</button><div aria-live="polite">${k === 0 ? `<p><b>1. adım: Haritaya bak.</b> ${on.length} kutuda 1 var. Önce alınabilecek <b>en büyük</b> grubu ara.</p>` : ''}${ort ? `<p><b>${k + 1}. adım: ${k}. grup.</b> ${nokta(k - 1)} ${adet(g, n) === 1 ? 'Bu 1’in yanında başka 1 yok, tek başına alınır.' : `${adet(g, n)} kutuluk grup.`} Harflere tek tek bak:</p>${okuT(g, n)}<p>Bu grubun ifadesi <b>${terim(g, n)}</b> olur.</p>` : ''}${son ? `<p><b>${k + 1}. adım: Topla.</b> Bütün 1’ler bir gruba girdi. Grupların ifadeleri + ile birleştirilir.</p>${grupL(gs, n)}${sonuc(gs, n)}<p>Sadeleştirmeseydin <b>${on.length} terim</b> yazacaktın.</p><h3>Devresi</h3>${fig(devreFig(agac(gs, n)))}` : ''}</div>`;
    $$('[data-i]', box).forEach((b) => b.addEventListener('click', () => { s.i = +b.dataset.i; s.k = 0; go(`[data-i="${s.i}"]`); }));
    $('[data-n]', box).addEventListener('click', () => { s.k = son ? 0 : k + 1; go('[data-n]'); }); odak(box, f);
  };
  go();
}
// Doğru ve yanlış gruplama örnekleri: [ad, açıklama, on, doğru gruplar, yanlış { g, cap, duz }, yanlışın nedeni]
function kuralSay(box, n, L, giris) {
  const s = { i: 0 };
  const go = (f) => {
    const [ad, d, on, g, y, ne] = L[s.i];
    box.innerHTML = `${giris}${chips('i', L.map((x, j) => [String(j), x[0]]), String(s.i))}<p><b>${ad}.</b> ${d}</p><h3>Doğru</h3>${fig(harita(n, { on, g, ad: `Doğru gruplama: ${ad}` }))}${grupL(g, n)}<h3>Yanlış</h3>${fig(harita(n, { on, ...y, ad: `Yanlış gruplama: ${ad}` }))}<div class="warn"><b>Neden yanlış?</b><span>${ne}</span></div>`;
    $$('[data-i]', box).forEach((b) => b.addEventListener('click', () => { s.i = +b.dataset.i; go(`[data-i="${s.i}"]`); })); odak(box, f);
  };
  go();
}
// Seçilen kutuları denetler
export function denetle(sec, on, dc, gs, n) {
  if (!sec.length) return { msg: 'Önce haritada kutulara dokunup grubunu seç.' };
  if (sec.some((m) => !on.includes(m) && !dc.includes(m))) return { msg: 'Seçtiğin kutulardan birinde <b>0</b> var. Grupta 0 olamaz.' };
  if (!sec.some((m) => on.includes(m))) return { msg: 'Grupta en az bir <b>1</b> olmalı. Yalnız X’lerden grup yapılmaz.' };
  if (bitS(sec.length) !== 1) return { msg: `<b>${sec.length} kutu</b> seçtin. Bir grupta 1, 2, 4 ya da 8 kutu olur.` };
  const T = 2 ** n - 1, m = sec.reduce((t, x) => t & ~(x ^ sec[0]), T), g = { m, v: sec[0] & m };
  if (kutular(g, n).length !== sec.length) return { msg: 'Bu kutular grup olmaz. Grup <b>dikdörtgen</b> biçiminde olur. Çapraz ya da L biçiminde seçilmez.' };
  if (gs.some((x) => x.m === g.m && x.v === g.v)) return { msg: 'Bu grubu zaten ekledin.' };
  if (!asal(on, dc, n).some((x) => x.m === g.m && x.v === g.v)) return { msg: 'Bu grup <b>büyütülebilir</b>. Yanındaki ya da karşı kenardaki kutuları da al.' };
  return { g };
}
function deneSay(box, n, L, X) {
  const s = { i: 0, on: L[0], dc: [], sec: [], gs: [], r: '', k: 0 };
  const yeni = () => {
    s.i += 1; s.sec = []; s.gs = []; s.r = ''; s.k = 0; s.dc = [];
    if (s.i < L.length) { s.on = L[s.i]; return; }
    for (;;) { const p = kar(aralik(2 ** n)), a = n === 4 ? rnd(5, 10) : rnd(3, 6); s.on = p.slice(0, a); s.dc = X && Math.random() < 0.4 ? p.slice(a, a + rnd(1, 3)) : []; const c = coz(s.on, s.dc, n).length; if (c >= 2 && c <= (n === 4 ? 4 : 3)) return; }
  };
  const go = (f) => {
    const { on, dc, gs } = s, en = coz(on, dc, n), kap = on.every((m) => gs.some((g) => (m & g.m) === g.v)), tam = kap && bedel(gs) === bedel(en), bit1 = tam || s.k, goster = s.k ? en : gs, kal = on.filter((m) => !gs.some((g) => (m & g.m) === g.v)).length;
    box.innerHTML = `<p>1’leri grupla. Kutulara dokunup <b>bir grup</b> seç, sonra “Grubu ekle”ye bas.${dc.length ? ' X’leri istersen gruba al, istersen alma.' : ''}</p>${fig(harita(n, { on, dc, g: goster, sec: bit1 ? [] : s.sec, tap: !bit1 }))}<div class="btn-row" style="margin:10px 0">${bit1 ? '<button class="btn" data-y>Yeni harita</button>' : `<button class="btn" data-e>Grubu ekle</button><button class="btn ghost" data-z ${gs.length || s.sec.length ? '' : 'disabled'}>${s.sec.length || !gs.length ? 'Seçimi sil' : 'Son grubu sil'}</button>`}</div><div aria-live="polite">${bit1 ? `<div class="note"><b>${tam ? 'Harita çözüldü' : 'Çözüm'}</b><span>${tam ? 'Bütün 1’ler en az grupla toplandı.' : `En az <b>${en.length} grup</b> yeter.`}</span></div>${grupL(goster, n)}${sonuc(goster, n)}` : `${s.r ? `<div class="warn"><b>Grup eklenmedi</b><span>${s.r}</span></div>` : ''}${gs.length ? grupL(gs, n) : ''}${kap ? `<div class="warn"><b>Daha kısası var</b><span>Bütün 1’ler grupta ama <b>${en.length} grup</b> yeterdi. Gereksiz grubu silip yeniden dene.</span></div>` : `<p class="small muted">Gruba girmeyen ${kal} tane 1 kaldı.</p>`}`}</div>${bit1 ? '' : '<button class="btn ghost block" data-g>Çözümü göster</button>'}`;
    $$('[data-h]', box).forEach((b) => { const c = (t) => { const m = +b.dataset.h; s.sec = s.sec.includes(m) ? s.sec.filter((x) => x !== m) : [...s.sec, m]; s.r = ''; go(t && `[data-h="${m}"]`); }; b.addEventListener('click', () => c()); b.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); c(1); } }); });
    $('[data-e]', box)?.addEventListener('click', () => { const r = denetle(s.sec, on, dc, gs, n); s.r = r.msg || ''; if (r.g) { s.gs = [...gs, r.g]; s.sec = []; } go($('[data-e]', box) && '[data-e]'); });
    $('[data-z]', box)?.addEventListener('click', () => { if (s.sec.length) s.sec = []; else s.gs = gs.slice(0, -1); s.r = ''; go('[data-e]'); });
    $('[data-g]', box)?.addEventListener('click', () => { s.k = 1; go('[data-y]'); });
    $('[data-y]', box)?.addEventListener('click', () => { yeni(); go('[data-e]'); });
    odak(box, f);
  };
  go();
}

/* ===================== 1. Sadeleştirme ===================== */
const UZ = ['or', ['or', ['and', 'A', 'B'], ['and', 'A', ['not', 'B']]], ['and', ['not', 'A'], 'B']], KS = ['or', 'A', 'B'];
function neden(box) {
  const s = { A: 1, B: 0 };
  const go = () => {
    const y = s.A | s.B;
    box.innerHTML = `<p>Bir işi yapan devre <b>tek değildir</b>. Aynı doğruluk tablosunu veren uzun bir ifade de kısa bir ifade de olabilir. İfadeyi, sonucu değiştirmeden kısaltmaya <b>sadeleştirme</b> denir.</p><h3>Uzun ifade</h3><p class="center" style="font-weight:800">${Y(tek([1, 2, 3], 2), 2)}</p>${fig(devreFig(UZ, { v: s, tap: 1, ad: `Uzun devre, çıkış ${y}` }))}<h3>Sadeleşmiş ifade</h3><p class="center" style="font-weight:800">Y = A + B</p>${fig(devreFig(KS, { v: s, tap: 1, ad: `Kısa devre, çıkış ${y}` }))}<p class="small muted center" style="margin:6px 0">Girişlere dokun. İki devrede birlikte değişir.</p><p aria-live="polite">A = ${s.A}, B = ${s.B}. İki devrenin çıkışı da <b>${y}</b>.</p>`;
    $$('[data-in]', box).forEach((b) => b.addEventListener('click', () => { s[b.dataset.in] ^= 1; go(); }));
  };
  go();
  box.insertAdjacentHTML('afterend', `<h3>Ne kazandık?</h3><table class="tbl"><tr><th></th><th>Uzun</th><th>Kısa</th></tr><tr><td>Kapı</td><td>7</td><td><b>1</b></td></tr><tr><td>Entegre</td><td>3 (7404, 7408, 7432)</td><td><b>1</b> (7432)</td></tr></table><ul><li>Daha az entegre, daha <b>ucuz</b> devre</li><li>Daha az kablo, daha az <b>hata</b></li><li>Daha az enerji harcaması</li></ul><div class="note"><b>Bu bölümün yolu</b>Önce tablodan ifade yazacağız. Sonra ifadeyi kısaltan kuralı göreceğiz. En sonda aynı işi çizimle yapan <b class="in">Karnaugh haritasını</b> kullanacağız.</div>`);
}
const TB = [{ ad: 'İki girişli', n: 2, on: [1, 2, 3] }, { ad: 'Panik butonlu alarm', n: 3, on: [1, 3, 5, 6, 7] }, { ad: 'Üç girişli', n: 3, on: [0, 2, 6] }];
function tablodan(box) {
  const s = { i: 0, k: 0 };
  const go = (f) => {
    const { n, on } = TB[s.i], k = s.k, son = k === on.length + 1, m = on[k - 1], ara = k > 0 && !son;
    box.innerHTML = `<p>Elinde yalnız doğruluk tablosu varsa ifadeyi ondan yazarsın. Çıkışı <b>1</b> olan her satır bir <b>terim</b> olur.</p>${chips('i', TB.map((x, j) => [String(j), x.ad]), String(s.i))}${tablo(n, on, { hl: ara ? [m] : [], t: on.slice(0, son ? on.length : k) })}<button class="btn block" data-n style="margin:10px 0">${son ? 'Baştan başla' : 'Sonraki adım'}</button><div aria-live="polite">${k === 0 ? `<p><b>1. adım: 1’leri bul.</b> Çıkışı 1 olan <b>${on.length} satır</b> var. Çıkışı 0 olan satırlar yazılmaz.</p>` : ''}${ara ? `<p><b>${k + 1}. adım: Satırı yaz.</b> Değeri <b>1</b> olan harf düz, <b>0</b> olan harf üstü çizgili yazılır.</p>${rows([...aralik(n).map((i) => [`${HF[i]} = ${bit(m, n, i)}`, bit(m, n, i) ? HF[i] : ov(HF[i])]), ['Terim', terim({ m: 2 ** n - 1, v: m }, n), 1]])}` : ''}${son ? `<p><b>${k + 1}. adım: Topla.</b> Terimler <b>+</b> ile birleştirilir.</p><p class="center" style="font-size:1.1rem;font-weight:800">${Y(tek(on, n), n)}</p><p>İfade doğrudur ama uzundur. Sadeleşince ${nw(`<b>${Y(coz(on, [], n), n)}</b>`)} olur. Nasıl olduğunu sonraki bölümlerde göreceksin.</p>` : ''}</div>`;
    $$('[data-i]', box).forEach((b) => b.addEventListener('click', () => { s.i = +b.dataset.i; s.k = 0; go(`[data-i="${s.i}"]`); }));
    $('[data-n]', box).addEventListener('click', () => { s.k = son ? 0 : k + 1; go('[data-n]'); }); odak(box, f);
  };
  go();
  box.insertAdjacentHTML('afterend', '<div class="note"><b>Neden böyle yazılır?</b>Bir terim yalnız <b class="in">kendi satırında</b> 1 verir, öbür satırlarda 0’dır. Terimler toplanınca çıkış, tam istediğimiz satırlarda 1 olur.</div><div class="tip"><b>Adı</b>Terimler çarpım, aralarında toplama olduğu için bu yazıma <b class="in">çarpımlar toplamı</b> denir.</div>');
}
const CF = [[2, 2, 3], [2, 1, 3], [3, 6, 7], [3, 1, 5], [3, 4, 6]];
function kural(box) {
  const s = { i: 0 };
  const go = (f) => {
    const [n, p, q] = CF[s.i], T = 2 ** n - 1, d = p ^ q, i = aralik(n).find((j) => bit(d, n, j)), g = { m: T & ~d, v: p & ~d }, A = [{ m: T, v: q }, { m: T, v: p }], K = terim(g, n);
    box.innerHTML = `<p>İki terim arasında <b>yalnız bir harf</b> farklıysa o harf atılır. Geriye ortak kısım kalır.</p>${chips('i', CF.map(([a, x, y], j) => [String(j), `${terim({ m: 2 ** a - 1, v: y }, a)} + ${terim({ m: 2 ** a - 1, v: x }, a)}`]), String(s.i))}<table class="tbl"><tr><th>Terim</th>${aralik(n).map((j) => `<th>${HF[j]}</th>`).join('')}<th>Y</th></tr>${A.map((a) => `<tr><td>${terim(a, n)}</td>${aralik(n).map((j) => `<td ${j === i ? `style="background:${ON};color:#1b1b1b;font-weight:800"` : ''}>${bit(a.v, n, j)}</td>`).join('')}<td><b>1</b></td></tr>`).join('')}</table><div aria-live="polite">${rows([['Değişen harf', `${HF[i]}, atılır`], ['Aynı kalan', K]])}<p class="center" style="font-size:1.15rem;font-weight:800">${A.map((a) => terim(a, n)).join(' + ')} = ${K}</p><p>${nw(`${K} = 1`)} iken ${HF[i]} 0 da olsa 1 de olsa çıkış 1’dir. Demek ki sonuç <b>${HF[i]}’${HF[i] === 'A' ? 'ya' : 'ye'} bağlı değildir</b>.</p></div>`;
    $$('[data-i]', box).forEach((b) => b.addEventListener('click', () => { s.i = +b.dataset.i; go(`[data-i="${s.i}"]`); })); odak(box, f);
  };
  go();
  const a = nw(`A · B + A · ${ov('B')}`);
  box.insertAdjacentHTML('afterend', `<h3>Günlük hayattan</h3><p>“Yağmur yağıyorsa ve hafta içiyse şemsiye al. Yağmur yağıyorsa ve hafta içi değilse şemsiye al.” Gün <b>fark etmiyor</b>. Kısası: “Yağmur yağıyorsa şemsiye al.”</p><h3>Bir terim iki kez kullanılabilir</h3><p>A + A = A olduğu için bir terimi iki kez yazmak sonucu değiştirmez. Baştaki örneği böyle kısaltırız:</p>${rows([['Tablodan', `${a} + ${nw(`${ov('A')} · B`)}`], [`${nw('A · B')} iki kez`, `(${a}) + (${nw(`A · B + ${ov('A')} · B`)})`], ['Sonuç', 'A + B', 1]])}<div class="warn"><b>İki harf farklıysa olmaz</b><span>${nw(`A · B + ${ov('A')} · ${ov('B')}`)} kısalmaz. Hem A hem B değişiyor.</span></div><div class="tip"><b>Haritanın işi budur</b>Terim çoğalınca hangi ikilinin birleşeceğini gözle bulmak zordur. Karnaugh haritası birleşebilen terimleri <b class="in">yan yana</b> getirir.</div>`);
}
const farkli = (l, dogru, k = 3) => [...new Set(l)].filter((x) => x !== dogru).slice(0, k);
// Bir grubun yanlış şıkları: bir harfi ters, eksik ya da fazla
const yakin = (g, n) => kar(aralik(n).flatMap((i) => { const b = 1 << (n - 1 - i); return g.m & b ? [{ m: g.m, v: g.v ^ b }, ...(g.m !== b ? [{ m: g.m & ~b, v: g.v & ~b }] : [])] : [{ m: g.m | b, v: g.v }, { m: g.m | b, v: g.v | b }]; }));
const cift = (n) => { const T = 2 ** n - 1, d = 1 << rnd(0, n - 1), p = rnd(0, T) & ~d; return { d, a: { m: T, v: p | d }, b: { m: T, v: p }, g: { m: T & ~d, v: p } }; };
const rastOn = (n, a, b) => kar(aralik(2 ** n)).slice(0, rnd(a, b)).sort((x, y) => x - y);
const sNext = deckOf(() => [
  ...aralik(4).map((i) => () => { const n = i < 2 ? 2 : 3, g = { m: 2 ** n - 1, v: rnd(0, 2 ** n - 1) }, d = terim(g, n); return [`Tabloda ${aralik(n).map((j) => `${HF[j]} = ${bit(g.v, n, j)}`).join(', ')} satırının çıkışı 1. Bu satırın terimi hangisidir?`, d, farkli(kar(aralik(2 ** n).filter((v) => v !== g.v)).map((v) => terim({ m: g.m, v }, n)), d), '1 olan harf düz, 0 olan harf üstü çizgili yazılır.']; }),
  ...aralik(5).map((i) => () => { const n = i < 2 ? 2 : 3, c = cift(n), d = terim(c.g, n); return [`<b>${terim(c.a, n)} + ${terim(c.b, n)}</b> neye eşittir?`, d, farkli(yakin(c.g, n).map((g) => terim(g, n)), d), `Değişen tek harf ${HF[n - 1 - Math.log2(c.d)]}, atılır.`]; }),
  ...aralik(2).map(() => () => { const on = rastOn(3, 2, 6), d = String(on.length); return ['Bu tablodan yazılan ifade kaç terimli olur?', d, farkli(kar([on.length - 1, on.length + 1, 8 - on.length, on.length + 2].filter((x) => x > 0)).map(String), d), 'Çıkışı 1 olan her satır bir terimdir.', tabloFig(3, on)]; }),
  () => ['Sadeleştirme neyi değiştirmez?', 'Doğruluk tablosunu', ['Kapı sayısını', 'Kablo sayısını', 'Entegre sayısını'], 'Devre kısalır ama aynı işi yapar.'],
  () => ['Hangi iki terim birleşir?', `${nw('A · B · C')} ile ${nw(`A · B · ${ov('C')}`)}`, [`${nw('A · B · C')} ile ${nw(`A · ${ov('B')} · ${ov('C')}`)}`, `${nw('A · B · C')} ile ${nw(`${ov('A')} · ${ov('B')} · C`)}`, `${nw('A · B · C')} ile ${nw(`${ov('A')} · ${ov('B')} · ${ov('C')}`)}`], 'Yalnız bir harf farklı olmalı.'],
  () => ['Tablodan ifade yazarken hangi satırlar kullanılır?', 'Çıkışı 1 olanlar', ['Çıkışı 0 olanlar', 'Bütün satırlar', 'Yalnız ilk satır'], 'Çıkışı 1 olan her satır bir terim olur.'],
]);
export const SADE_TOPIC = {
  id: 'sadelestirme', title: 'Lojik İfadeyi Sadeleştirme', short: 'Tablodan ifade yazma, gereksiz harfi atma',
  html: tabs([['ned', 'Neden'], ['tab', 'Tablodan yaz'], ['kur', 'Kısalt'], ['orn', 'Örnek'], ['soru', 'Alıştırma']], 'ks'),
  mount: (el) => {
    neden($('#ksned', el)); tablodan($('#kstab', el)); kural($('#kskur', el));
    example($('#ksorn', el), { k: 't', n: 2, on: [0, 2] }, () => (Math.random() < 0.5 ? { k: 't', n: 3, on: rastOn(3, 2, 3) } : { k: 'c', n: 3, c: cift(3) }), (r, o) => (r.k === 't' ? `<p>Bu tablonun ifadesini yaz.</p>${tablo(r.n, r.on, { t: o ? r.on : [] })}${o ? sonuc(tek(r.on, r.n), r.n) : ''}` : `<p>Bu ifadeyi kısalt.</p><p class="center" style="font-size:1.15rem;font-weight:800">Y = ${terim(r.c.a, 3)} + ${terim(r.c.b, 3)}</p>${o ? `${rows([['Değişen harf', `${HF[2 - Math.log2(r.c.d)]}, atılır`], ['Sonuç', `Y = ${terim(r.c.g, 3)}`, 1]])}` : ''}`));
    mountMcq($('#kssoru', el), sNext); mountTabs(el);
  },
};

/* ===================== 2. İki ve üç değişken ===================== */
const KR3 = [
  ['Kutu sayısı', 'Bir grupta <b>1, 2, 4 ya da 8</b> kutu olur. 3 kutu yan yanaysa iki ikili grup yapılır.', [1, 3, 2], [{ m: 5, v: 1 }, { m: 6, v: 2 }], { g: [{ r: [0], c: [1, 2, 3], renk: 1 }] }, '3 kutuluk grup yoktur. Böyle bir gruptan tek bir terim okunamaz.'],
  ['Çapraz olmaz', 'Grup <b>dikdörtgen</b> biçimindedir. Kutular yan yana ya da üst üste olmalıdır.', [1, 7], [{ m: 7, v: 1 }, { m: 7, v: 7 }], { cap: [1, 7] }, 'Çapraz kutular arasında iki harf birden değişir, birleşmezler.'],
  ['En büyük grup', 'Grup ne kadar <b>büyükse</b> ifade o kadar kısa olur. Önce en büyüğü ara.', [4, 5, 6, 7], [{ m: 4, v: 4 }], { g: [{ m: 6, v: 4 }, { m: 6, v: 6 }] }, `Sonuç ${nw(`A · ${ov('B')} + A · B`)} olur. Yanlış hesap vermez ama kısalmamıştır. Dörtlü grup yalnız A verir.`],
  ['Üst üste binme', 'Bir kutu <b>birden çok gruba</b> girebilir. Ortak kutu, öbür grubu büyütür.', [1, 3, 5, 7, 6], [{ m: 1, v: 1 }, { m: 6, v: 6 }], { g: [{ m: 1, v: 1 }, { m: 7, v: 6 }] }, `Sağdaki 1 tek başına kalmış. Terimi ${nw(`A · B · ${ov('C')}`)} olur. Yanındaki kutuyla birleşince A · B’ye kısalır.`],
  ['Kenarlar', 'Harita bir <b>silindir</b> gibi düşünülür. En sol sütun ile en sağ sütun komşudur.', [0, 2], [{ m: 5, v: 0 }], { g: [{ m: 7, v: 0 }, { m: 7, v: 2 }] }, 'İki kenardaki 1’ler ayrı sanılmış. Aralarında yalnız B değişir, birleşirler.'],
  ['Gereksiz grup', 'Bütün 1’ler gruba girince <b>dur</b>. Hepsi başka gruplarda olan bir grup eklenmez.', [1, 3, 7, 6], [{ m: 5, v: 1 }, { m: 6, v: 6 }], { g: [{ m: 5, v: 1 }, { m: 6, v: 6 }, { m: 3, v: 3 }] }, 'Yeşil gruptaki iki 1 zaten başka gruplarda. Bu grup ifadeye boşuna bir terim ekler.'],
];
const grupSor = (n, ks) => () => { const T = 2 ** n - 1; let g; do { const m = rnd(1, T); g = { m, v: rnd(0, T) & m }; } while (!ks.includes(n - bitS(g.m))); const d = terim(g, n); return ['Bu grubun ifadesi hangisidir?', d, farkli(yakin(g, n).map((x) => terim(x, n)), d), 'Grubun içinde değişen harf atılır, değişmeyen kalır.', harita(n, { on: kutular(g, n), g: [g] })]; };
// Yanlış şık doğru tabloyu vermemeli
const denk = (gs, on, dc, n) => aralik(2 ** n).every((m) => dc.includes(m) || gs.some((g) => (m & g.m) === g.v) === on.includes(m));
const sonucSor = (n, a, b, X) => () => {
  for (;;) {
    const p = kar(aralik(2 ** n)), k = rnd(a, b), on = p.slice(0, k), dc = X ? p.slice(k, k + 2) : [], c = coz(on, dc, n);
    if (c.length < (n === 4 ? 2 : 1) || c.length > 3 || !c[0].m) continue;
    const d = Y(c, n), w = farkli(kar(c.flatMap((g, i) => yakin(g, n).map((y) => c.map((q, j) => (i === j ? y : q))))).filter((gs) => new Set(gs.map((g) => `${g.m}-${g.v}`)).size === gs.length && !denk(gs, on, dc, n)).map((gs) => Y(gs, n)), d);
    if (w.length === 3) return ['Bu haritanın en kısa ifadesi hangisidir?', d, w, c.map((g, i) => `${i + 1}. grup: ${terim(g, n)}`).join('<br>'), harita(n, { on, dc })];
  }
};
const grupVar = (n) => () => {
  const g = asal(rastOn(n, n === 4 ? 6 : 3, n === 4 ? 10 : 6), [], n)[0], ok = Math.random() < 0.5, on = [...new Set([...kutular(g, n), ...rastOn(n, 1, 2)])];
  const s = ok ? kutular(g, n) : kar(on).slice(0, Math.min(on.length, 3)), r = denetle(s, on, [], [], n), gec = !r.msg || /büyütülebilir/.test(r.msg);
  return ['Turuncu kutular bir grup olur mu?', gec ? 'Olur' : 'Olmaz', [gec ? 'Olmaz' : 'Olur', 'Yalnız A = 1 iken olur'], gec ? 'Kutu sayısı ve biçimi kurala uyuyor.' : r.msg, harita(n, { on, sec: s })];
};
const kNext = deckOf(() => [grupSor(2, [1]), grupSor(3, [1]), grupSor(3, [1]), grupSor(3, [2]), grupSor(3, [0]), ...aralik(4).map(() => sonucSor(3, 3, 6)), grupVar(3), grupVar(3),
  () => ['Haritada sütunlar hangi sırayla yazılır?', '00, 01, 11, 10', ['00, 01, 10, 11', '11, 10, 01, 00', '00, 11, 01, 10'], 'Yan yana iki sütun arasında yalnız bir harf değişmeli.'],
  () => ['Bir grupta kaç kutu olabilir?', '4', ['3', '5', '6'], 'Kutu sayısı 1, 2, 4 ya da 8 olur.'],
  () => ['3 değişkenli haritada kaç kutu vardır?', '8', ['3', '6', '16'], 'Tablodaki her satır için bir kutu: 2 × 2 × 2 = 8.'],
  () => ['Grubun içinde değişen harfe ne yapılır?', 'Atılır', ['Üstü çizilir', 'Aynen yazılır', 'İki kez yazılır'], 'Değişse de çıkış 1 kaldığına göre o harfe gerek yoktur.'],
  () => ['Grup büyüdükçe ifadesi nasıl değişir?', 'Kısalır', ['Uzar', 'Değişmez', 'Tersine döner'], 'Her iki kat büyümede bir harf atılır.'],
]);
export const KARNO_TOPIC = {
  id: 'karno', title: 'Karnaugh Haritası', short: 'Tabloyu haritaya dizme, gruplama, ifadeyi okuma',
  html: tabs([['hrt', 'Harita'], ['grp', 'Grupla'], ['oku', 'Çöz'], ['den', 'Dene'], ['orn', 'Örnek'], ['soru', 'Alıştırma']], 'kh'),
  mount: (el) => {
    haritaSay($('#khhrt', el), [{ n: 3, on: [1, 3, 5, 6, 7], m: 5 }, { n: 2, on: [1, 2, 3], m: 2 }], '<p><b>Karnaugh haritası</b> (karno okunur), doğruluk tablosunun <b>kutulara dizilmiş</b> hâlidir. Tablodaki her satırın haritada bir kutusu vardır. Kutuya o satırın çıkışı yazılır.</p>');
    $('#khhrt', el).insertAdjacentHTML('afterend', `<h3>Sütunlar neden 00, 01, 11, 10?</h3><p>Yan yana iki kutu arasında <b>yalnız bir harf</b> değişsin diye. 01’den 10’a geçilseydi iki harf birden değişirdi.</p>${rows([['00 → 01', 'C değişir'], ['01 → 11', 'B değişir'], ['11 → 10', 'C değişir'], ['10 → 00', 'B değişir (kenardan kenara)']])}<p>Yalnız bir harfi farklı olan terimler birleşiyordu. Haritada bu terimler <b>komşu kutulardır</b>. Yan yana iki 1 görünce hemen birleştirirsin.</p><div class="warn"><b>En sık hata</b>Sütunları ikilik sayar gibi 00, 01, 10, 11 yazmak. Harita çalışmaz, sonuç yanlış çıkar.</div>`);
    kuralSay($('#khgrp', el), 3, KR3, '<p>Haritadaki <b>1’ler</b> gruplara ayrılır. Her grup, ifadede bir terim olur. Az ve büyük grup, kısa ifade demektir. Kuralları tek tek incele.</p>');
    cozSay($('#khoku', el), 3, [[1, 3, 5, 6, 7], [0, 2, 6], [0, 2, 4, 5, 6], [2, 3, 4, 5]], '<p>Her grup için harflere bakılır. Grubun içinde <b>değişen</b> harf atılır, <b>değişmeyen</b> kalır.</p>');
    $('#khoku', el).insertAdjacentHTML('afterend', '<div class="tip"><b>Kaç harf kalır?</b>3 değişkende tek kutu 3 harf, ikili 2 harf, dörtlü 1 harf verir. Bulduğun ifadeyi böyle kontrol edebilirsin.</div>');
    deneSay($('#khden', el), 3, [[1, 3, 5, 6, 7], [0, 1, 5], [0, 2, 4, 6, 7]]);
    example($('#khorn', el), { on: [0, 1, 4, 5, 6], n: 3 }, () => { for (;;) { const n = Math.random() < 0.25 ? 2 : 3, on = rastOn(n, 2, n === 2 ? 3 : 6), c = coz(on, [], n); if (c.length < 4 && c[0].m) return { n, on }; } }, (r, o) => { const c = coz(r.on, [], r.n); return `<p>Bu tabloyu haritaya geçir, en kısa ifadeyi bul.</p>${tablo(r.n, r.on)}${o ? `${fig(harita(r.n, { on: r.on, g: c }))}${grupL(c, r.n)}${sonuc(c, r.n)}` : fig(harita(r.n, { bos: 1 }))}`; });
    mountMcq($('#khsoru', el), kNext); mountTabs(el);
  },
};

/* ===================== 3. Dört değişken ===================== */
const D8 = [1, 3, 5, 7, 9, 11, 13, 15];
const KR4 = [
  ['Köşeler', 'Harita hem yandan hem üstten birleşir. Bu yüzden <b>dört köşe</b> bir gruptur.', [0, 2, 8, 10], [{ m: 5, v: 0 }], { g: [{ m: 7, v: 0 }, { m: 7, v: 2 }].map((g, i) => ({ r: [0, 3], c: [i * 3] })) }, 'Üst ve alt kenar birleştirilmiş, sol ve sağ kenar unutulmuş. İki grup yerine tek grup yeter.'],
  ['Üst ve alt kenar', 'En üst satır ile en alt satır <b>komşudur</b>.', [1, 3, 9, 11], [{ m: 5, v: 1 }], { g: [{ m: 13, v: 1 }, { m: 13, v: 9 }] }, 'Üstteki ve alttaki ikililer ayrı sanılmış. Aralarında yalnız A değişir, dörtlü grup olurlar.'],
  ['Altılı grup', '6 kutu yan yanaysa <b>iki dörtlü</b> grup yapılır. Ortadaki iki kutu ikisinde de kullanılır.', [1, 3, 2, 5, 7, 6], [{ m: 9, v: 1 }, { m: 10, v: 2 }], { g: [{ r: [0, 1], c: [1, 2, 3], renk: 1 }] }, 'Grupta 1, 2, 4, 8 ya da 16 kutu olur. 6 kutuluk grup yoktur.'],
  ['Küçük grup', 'İki ikili yan yanaysa <b>dörtlü</b> yapılır.', [5, 7, 13, 15], [{ m: 5, v: 5 }], { g: [{ m: 13, v: 5 }, { m: 13, v: 13 }] }, `Sonuç ${nw(`${ov('A')} · B · D + A · B · D`)} olur. A değiştiği için atılabilirdi.`],
  ['Başlık sırası', 'Satırlar da sütunlar da <b>00, 01, 11, 10</b> sırasıyla yazılır.', D8, [{ m: 1, v: 1 }], { duz: 1, g: [{ r: [0, 1, 2, 3], c: [1] }, { r: [0, 1, 2, 3], c: [3] }] }, 'Başlıklar 00, 01, 10, 11 yazılmış. Komşu olması gereken sütunlar ayrı düşmüş, sekizli grup görünmüyor.'],
];
function farkEtmez(box) {
  const s = { x: 1 }, on = [5, 6, 7, 8, 9], X = [10, 11, 12, 13, 14, 15];
  const go = (f) => {
    const dc = s.x ? X : [], c = coz(on, dc, 4);
    box.innerHTML = `<p>Bazı giriş durumları <b>hiç oluşmaz</b>. O durumda çıkışın 0 ya da 1 olması fark etmez. Haritada bu kutulara <b>X</b> yazılır.</p><p><b>Örnek:</b> Dört bitle 0’dan 9’a kadar bir rakam geliyor. Rakam <b>5 ya da daha büyükse</b> LED yansın. 10 ile 15 arası hiç gelmez.</p>${chips('x', [['1', 'X kullan'], ['0', 'X yerine 0 yaz']], String(s.x))}${fig(harita(4, { on, dc, g: c }))}<div aria-live="polite">${grupL(c, 4)}${sonuc(c, 4)}<p>${s.x ? 'X’ler 1 gibi alındı, gruplar <b>büyüdü</b>.' : 'X’ler 0 sayıldı, gruplar <b>küçük</b> kaldı. İfade uzadı.'}</p></div>`;
    $$('[data-x]', box).forEach((b) => b.addEventListener('click', () => { s.x = +b.dataset.x; go(`[data-x="${s.x}"]`); })); odak(box, f);
  };
  go();
  box.insertAdjacentHTML('afterend', '<h3>X nasıl kullanılır?</h3><ol><li>Grubu <b>büyütüyorsa</b> X’i 1 gibi al.</li><li>İşine yaramıyorsa 0 say, dışarıda bırak.</li><li>Yalnız X’lerden oluşan grup yapma.</li></ol><div class="warn"><b>Emin olmadan X yazma</b>X, “bu durum oluşmaz” demektir. Durum gerçekten oluşabiliyorsa ve çıkış önemliyse 0 ya da 1 yazılır.</div>');
}
const d4Next = deckOf(() => [grupSor(4, [1]), grupSor(4, [2]), grupSor(4, [2]), grupSor(4, [2]), grupSor(4, [3]), ...aralik(3).map(() => sonucSor(4, 5, 10)), sonucSor(4, 5, 8, 1), grupVar(4), grupVar(4),
  () => ['Dört köşedeki 1’lerin ifadesi hangisidir?', terim({ m: 5, v: 0 }, 4), [terim({ m: 5, v: 5 }, 4), terim({ m: 10, v: 0 }, 4), terim({ m: 15, v: 0 }, 4)], 'A ve C değişir, atılır. B ve D hep 0’dır.', harita(4, { on: [0, 2, 8, 10] })],
  () => ['4 değişkenli haritada kaç kutu vardır?', '16', ['4', '8', '12'], '2 × 2 × 2 × 2 = 16.'],
  () => ['4 değişkende 8 kutuluk grup kaç harf verir?', '1', ['2', '3', '4'], '16 kutu 0, 8 kutu 1, 4 kutu 2, 2 kutu 3, 1 kutu 4 harf verir.'],
  () => ['Haritadaki X ne demektir?', 'Bu durum fark etmez', ['Çıkış kesin 0', 'Çıkış kesin 1', 'Devre arızalı'], 'O giriş durumu oluşmaz ya da çıkışı önemsizdir.'],
  () => ['X kutusu ne zaman gruba alınır?', 'Grubu büyütüyorsa', ['Her zaman', 'Hiçbir zaman', 'Tek başına kaldıysa'], 'İşe yaramayan X dışarıda bırakılır.'],
]);
export const KARNO4_TOPIC = {
  id: 'karno-4', title: 'Dört Değişkenli Harita', short: '16 kutu, köşeler, sık hatalar, fark etmez durumu',
  html: tabs([['hrt', 'Harita'], ['coz', 'Çöz'], ['hat', 'Hata'], ['far', 'Fark etmez'], ['den', 'Dene'], ['soru', 'Alıştırma']], 'kd'),
  mount: (el) => {
    haritaSay($('#kdhrt', el), [{ n: 4, on: [0, 2, 5, 7, 8, 10, 13, 15], m: 13 }], '<p>Dört giriş varsa tablo 16 satır, harita <b>16 kutu</b> olur. Satırlarda <b>AB</b>, sütunlarda <b>CD</b> yazılır. İkisi de 00, 01, 11, 10 sırasındadır.</p>');
    $('#kdhrt', el).insertAdjacentHTML('afterend', `<h3>Grup kaç harf verir?</h3><table class="tbl"><tr><th>Kutu sayısı</th><th>Kalan harf</th></tr>${[[1, 4], [2, 3], [4, 2], [8, 1]].map(([a, b]) => `<tr><td>${a}</td><td>${b}</td></tr>`).join('')}</table><p>Grup her iki katına çıktığında <b>bir harf</b> daha atılır.</p><div class="note"><b>Dört kenar da komşu</b>Sol kenar sağ kenarla, üst kenar alt kenarla birleşir. Kâğıdı önce boru gibi, sonra halka gibi kıvırdığını düşün.</div>`);
    cozSay($('#kdcoz', el), 4, [[0, 2, 5, 7, 8, 10, 13, 15], [1, 4, 5, 6, 7, 12, 13, 14, 15], [0, 1, 2, 3, 8, 10, 11, 9, 15], [3, 7, 11, 12, 13, 14, 15]], '<p>Kurallar aynıdır: önce <b>en büyük</b> grup, sonra kalan 1’ler. Kenarları ve köşeleri unutma.</p>');
    kuralSay($('#kdhat', el), 4, KR4, '<p>Dört değişkende en çok yapılan hatalar bunlardır. Önce doğrusuna, sonra yanlışına bak.</p>');
    farkEtmez($('#kdfar', el)); deneSay($('#kdden', el), 4, [[0, 2, 5, 7, 8, 10, 13, 15], [4, 5, 6, 7, 12, 14], [1, 3, 9, 11, 14, 15]], 1);
    mountMcq($('#kdsoru', el), d4Next); mountTabs(el);
  },
};
