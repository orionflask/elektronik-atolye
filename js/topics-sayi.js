// 11. sınıf 1.1–1.2 Sayı sistemleri: onluk, ikilik, onaltılık; toplama, çıkarma, çevirme
import { $, $$ } from './util.js';
import { mountTabs, mountMcq } from './topics-b6.js';
import { rows, chips } from './topics-diode.js';
import { pic, t, line, INK } from './topics-solder.js';
import { deckOf, tabs, choose, pick } from './topics-vam.js';
import { example } from './topics-guc.js';
import { fig, tw } from './topics-sim.js';

const OR = '#e07b1f', BL = '#1f62a8', RED = '#c0392b', GR = '#1c8a4c', GY = '#8b949a', ON = '#fbd3a6';
const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const bin = (n, l = 1) => n.toString(2).padStart(l, '0');
const hex = (n) => n.toString(16).toUpperCase();
const grp = (s) => s.replace(/\B(?=(.{4})+$)/g, ' ');
// Tabanıyla yazılmış sayı
const T = (s, b) => `<span class="nw">(${s})<sub>${b}</sub></span>`;
const B2 = (n, l) => T(bin(n, l), 2), B10 = (n) => T(n, 10), B16 = (n) => T(hex(n), 16);
const wr = (c, a, f = (x) => x) => [...new Set(a)].filter((x) => x !== c && x >= 0).slice(0, 3).map(f);
const more = (b, h) => `<details class="st"><summary><span style="flex:1">Ek bilgi: ${b}</span><span class="chev">›</span></summary>${h}</details>`;

/* ===================== Çizimler ===================== */
// Basamak kutuları. s: basamaklar ('·' boş). o.w: üstte ağırlıklar, o.v: altta değerler, o.uc: MSB/LSB, o.on: vurgulu sıra, o.tap: dokunulur
export const bitFig = (s, o = {}) => {
  const n = s.length, c = Math.min(44, 300 / n), x0 = 160 - (n * c) / 2, y = o.w ? 34 : 12, X = (i) => x0 + i * c + c / 2, z = n > 6 ? 14 : 16;
  const h = y + 44 + (o.v || o.uc ? 30 : 10), g = o.g || 2;
  return pic(320, h, [...s].map((b, i) => {
    const w = g ** (n - 1 - i);
    return `<g ${o.tap ? `class="hsw" data-b="${i}" style="cursor:pointer"` : ''}><rect x="${x0 + i * c + 2}" y="${y}" width="${c - 4}" height="42" rx="5" fill="${b !== '0' && b !== '·' ? ON : '#fff'}" stroke="${o.on === i ? RED : INK}" stroke-width="${o.on === i ? 4 : 2}"/>${t(X(i), y + 29, b === '·' ? '' : b, 'middle', 24)}${o.w ? tw(X(i), 22, w, z, BL) : ''}${o.v && b !== '·' ? t(X(i), y + 64, parseInt(b, 36) * w, 'middle', z) : ''}</g>`;
  }).join('') + (o.uc ? `${tw(X(0), y + 64, 'MSB', 15, RED)}${tw(X(n - 1), y + 64, 'LSB', 15, GR)}` : ''), o.ad || `Basamaklar: ${s}`);
};
// İkilik sayının dörtlü grupları. hep: karşılıkları da göster
export const grupFig = (s, hep = 1) => {
  const p = s.padStart(Math.ceil(s.length / 4) * 4, '0'), k = p.length - s.length, G = p.match(/.{4}/g), gw = Math.min(100, 304 / G.length), x0 = 160 - (G.length * gw) / 2, c = (gw - 10) / 4;
  return pic(320, 128, G.map((q, i) => { const x = x0 + i * gw + 5, m = x + (gw - 10) / 2; return `${[...q].map((b, j) => `<rect x="${x + j * c}" y="12" width="${c}" height="36" fill="${b === '1' ? ON : '#fff'}" stroke="${INK}" stroke-width="2"/>${tw(x + j * c + c / 2, 37, b, 18, i * 4 + j < k ? RED : INK)}`).join('')}${line(`M${m} 52V72M${m - 6} 66L${m} 73L${m + 6} 66`, BL, 3)}<rect x="${m - 21}" y="80" width="42" height="40" rx="6" fill="${BL}"/>${tw(m, 109, hep ? hex(parseInt(q, 2)) : '?', 24, '#fff')}`; }).join(''), `${grp(p)}${hep ? ` onaltılık karşılığı ${hex(parseInt(s, 2))}` : ' onaltılık karşılığı nedir'}`);
};
// Onaltılık sayıyı açma
export const acFig = (h, hep = 1) => {
  const gw = Math.min(100, 304 / h.length), x0 = 160 - (h.length * gw) / 2, c = (gw - 10) / 4;
  return pic(320, 128, [...h].map((q, i) => { const x = x0 + i * gw + 5, m = x + (gw - 10) / 2, b4 = bin(parseInt(q, 16), 4); return `<rect x="${m - 21}" y="8" width="42" height="40" rx="6" fill="${BL}"/>${tw(m, 37, q, 24, '#fff')}${line(`M${m} 54V72M${m - 6} 66L${m} 73L${m + 6} 66`, BL, 3)}${[...b4].map((b, j) => `<rect x="${x + j * c}" y="82" width="${c}" height="36" fill="${hep && b === '1' ? ON : '#fff'}" stroke="${INK}" stroke-width="2"/>${t(x + j * c + c / 2, 107, hep ? b : '?', 'middle', 18)}`).join('')}`; }).join(''), `${h} ${hep ? `ikilik karşılığı ${grp(bin(parseInt(h, 16), h.length * 4))}` : 'ikilik karşılığı nedir'}`);
};
// Alt alta işlem. op '+' | '−', son: sağdan kaç sütun yapıldı
const topla = (a, b, n) => { const e = [0], r = []; for (let i = 0; i < n; i++) { const s = ((a >> i) & 1) + ((b >> i) & 1) + e[i]; r.push(s & 1); e.push(s >> 1); } return { e, r }; };
// Borç: her adımda üst sayının değişmiş basamakları
const cikar = (a, b, n) => {
  const u = Array.from({ length: n }, (_, i) => (a >> i) & 1), adim = [];
  for (let i = 0; i < n; i++) {
    const d = (b >> i) & 1; let borc = 0;
    if (u[i] < d) { let j = i + 1; while (!u[j]) j++; u[j] -= 1; for (let k = j - 1; k > i; k--) u[k] = 1; u[i] += 2; borc = 1; }
    adim.push({ u: [...u], d, r: u[i] - d, borc });
  }
  return adim;
};
export const islFig = (a, b, op, son = 99) => {
  const c = op === '+' ? a + b : a - b, n = Math.max(bin(a).length, bin(b).length, bin(c).length), k = Math.min(son, n), W = 36, xr = 160 + (n * W) / 2, X = (i) => xr - i * W - W / 2, ar = bin(a), br = bin(b);
  let s = '';
  if (op === '+') { const { e, r } = topla(a, b, n); for (let i = 0; i < n; i++) { if (e[i] && i <= k) s += tw(X(i), 24, 1, 16, RED); if (i < k) s += t(X(i), 148, r[i], 'middle', 26); } }
  else {
    const A = cikar(a, b, n), u = k ? A[k - 1].u : null;
    for (let i = 0; i < n; i++) { const o = (a >> i) & 1; if (u && u[i] !== o) s += `${tw(X(i), 24, u[i], 16, RED)}${line(`M${X(i) - 9} 60L${X(i) + 9} 40`, RED, 2.5)}`; if (i < k) s += t(X(i), 148, A[i].r, 'middle', 26); }
  }
  if (k > 0 && k <= n && son < 99) s = `<rect x="${X(k - 1) - W / 2 + 2}" y="6" width="${W - 4}" height="150" rx="6" fill="${ON}" opacity=".6"/>${s}`;
  return pic(320, 164, `${s}${[...ar].reverse().map((d, i) => t(X(i), 59, d, 'middle', 26)).join('')}${[...br].reverse().map((d, i) => t(X(i), 98, d, 'middle', 26)).join('')}${tw(X(n) - 4, 98, op, 26, BL)}${line(`M${X(n) - 14} 114H${xr + 4}`, INK, 3)}`, `${ar} ${op === '+' ? 'artı' : 'eksi'} ${br}${k >= n ? ` eşittir ${bin(c)}` : ''}`);
};
// 2'ye bölme. k: gösterilen satır
const bolS = (n) => { const r = []; do { r.push([n, n >> 1, n & 1]); n >>= 1; } while (n); return r; };
export const bolFig = (n, k = 99) => {
  const S = bolS(n), h = 40 + S.length * 34, bit = k >= S.length;
  return pic(320, h + 6, `${tw(80, 22, 'Bölme', 15, BL)}${tw(170, 22, 'Bölüm', 15, BL)}${tw(236, 22, 'Kalan', 15, BL)}${S.slice(0, k).map(([a, b, c], i) => { const y = 56 + i * 34; return `${t(80, y, `${a} : 2`, 'middle', 20)}${t(170, y, b, 'middle', 20)}<rect x="220" y="${y - 22}" width="32" height="29" rx="5" fill="${c ? ON : '#fff'}" stroke="${INK}" stroke-width="2"/>${t(236, y, c, 'middle', 20)}`; }).join('')}${bit ? line(`M280 ${h - 6}V40M271 51L280 39L289 51`, RED, 4) : ''}`, `${n} sayısını 2’ye bölme${bit ? `, kalanlar aşağıdan yukarı ${bin(n)}` : ''}`);
};
// Adım adım: view(i) → [çizim, yazı]; düğme çizimin hemen altında
function adimla(box, n, view, ust = '') {
  let i = 0;
  const go = (f) => {
    const [c, y] = view(i);
    box.innerHTML = `${ust}${fig(c)}<button class="btn block" data-n style="margin:10px 0">${i < n ? 'Sonraki adım' : 'Baştan başla'}</button><div aria-live="polite" data-r>${y}</div>`;
    $('[data-n]', box).addEventListener('click', () => { i = i < n ? i + 1 : 0; go(1); });
    if (f) $('[data-n]', box).focus({ preventScroll: true });
  };
  go();
}
// Sayı düğmeleriyle değişen adımlı örnek
function ornekli(box, giris, l, yap) {
  const kur = (k) => { box.innerHTML = `${giris}${chips('v', l.map(([, a], j) => [String(j), a]), String(k))}<div data-ic></div>`; $$('[data-v]', box).forEach((b) => b.addEventListener('click', () => kur(+b.dataset.v))); yap($('[data-ic]', box), l[k][0]); };
  kur(0);
}

/* ===================== 1. Sayı sistemleri ===================== */
const SIS = {
  on: ['Onluk', '254', 10, '0 – 9 arası <b>on</b> rakam vardır. Günlük hayatta bunu kullanırız.', '200 + 50 + 4 = 254'],
  iki: ['İkilik', '1011', 2, 'Yalnız <b>0</b> ve <b>1</b> vardır. Dijital devreler bunu kullanır: gerilim yoksa 0, varsa 1.', '8 + 0 + 2 + 1 = 11'],
  alti: ['Onaltılık', '2F', 16, '0 – 9 rakamları ile <b>A – F</b> harfleri vardır. A = 10, F = 15. Uzun ikilik sayıları kısa yazmaya yarar.', '32 + 15 = 47'],
};
const VER = { bit: ['Bit', 1, 'Tek bir 0 ya da 1. Verinin en küçük parçasıdır.', '0 ya da 1'], nib: ['Nibble', 4, 'Yarım byte. Onaltılık sistemin bir basamağına eşittir.', '0 – 15'], byte: ['Byte', 8, 'Arduino’daki <b>byte</b> değişkeni bu kadardır.', '0 – 255'], word: ['Word', 16, 'İki byte. Uno’da <b>int</b> de 16 bittir ama eksi sayıları da tutar.', '0 – 65535'], dw: ['Double word', 32, 'Dört byte. Uno’da <b>long</b> 32 bittir.', '0 – 4 294 967 295'] };
const verFig = (n) => pic(320, 64, Array.from({ length: n }, (_, i) => { const c = Math.min(30, 304 / n); return `<rect x="${160 - (n * c) / 2 + i * c}" y="14" width="${c}" height="36" fill="${Math.floor(i / 8) % 2 ? '#cfe0f2' : ON}" stroke="${INK}" stroke-width="${n > 16 ? 1.5 : 2}"/>`; }).join(''), `${n} bit yan yana`);
const nNext = deckOf(() => [
  () => ['İkilik sistemde hangi rakamlar vardır?', '0 ve 1', ['1 ve 2', '0 – 9', '0, 1 ve 2'], 'Taban 2 olduğu için iki rakam vardır.'],
  () => { const n = rnd(10, 15); return [`Onaltılık sistemde <b>${n}</b> nasıl yazılır?`, hex(n), wr(n, [10, 11, 12, 13, 14, 15].sort(() => Math.random() - 0.5), hex), 'A = 10, B = 11, C = 12, D = 13, E = 14, F = 15.']; },
  () => { const s = bin(rnd(8, 15)); return ['Bu sayının en sağdaki basamağına ne denir?', 'LSB', ['MSB', 'Byte', 'Nibble'], 'LSB en düşük değerli bittir, ağırlığı 1’dir.', bitFig(s, { on: 3 })]; },
  () => { const s = bin(rnd(8, 15)); return ['İşaretli basamağın ağırlığı kaçtır?', '8', ['1', '4', '2'], 'Ağırlıklar sağdan sola 1, 2, 4, 8 diye gider.', bitFig(s, { on: 0 })]; },
  () => { const [k, n] = pick([['Byte', 8], ['Nibble', 4], ['Word', 16]]); return [`<b>${k}</b> kaç bittir?`, String(n), [4, 8, 16, 32].filter((x) => x !== n).map(String), 'Nibble 4, byte 8, word 16, double word 32 bittir.']; },
  () => ['4 bitle yazılabilen en büyük sayı kaçtır?', '15', ['16', '8', '4'], '1111 = 8 + 4 + 2 + 1 = 15.', bitFig('1111', { w: 1 })],
  () => ['8 bitle yazılabilen en büyük sayı kaçtır?', '255', ['256', '128', '99'], 'Hepsi 1 olunca 128 + 64 + … + 1 = 255 olur.'],
  () => ['Hangisi ikilik sayı <b>olamaz</b>?', '1021', ['1010', '1111', '1000'], 'İkilik sistemde 2 rakamı yoktur.'],
  () => ['Dijital devreler neden ikilik sistemi kullanır?', 'Gerilim var ya da yok, iki durum vardır', ['Daha kısa yazıldığı için', 'Onluk sistem yanlış olduğu için', 'Harf içerdiği için'], 'Gerilim yoksa 0, varsa 1.'],
]);
const mkN = () => { const k = pick(['a', 'b', 'c']); return k === 'a' ? { k, n: rnd(100, 999) } : k === 'b' ? { k, n: rnd(5, 15) } : { k, n: rnd(17, 255) }; };
export const SAYI_TOPIC = {
  id: 'sayi-sistemleri', title: 'Sayı Sistemleri', short: 'Onluk, ikilik, onaltılık; bit ve byte',
  html: tabs([['ned', 'Nedir?'], ['say', 'Say'], ['bit', 'Bit'], ['orn', 'Örnek'], ['soru', 'Alıştırma']], 'ss'),
  mount: (el) => {
    choose($('#ssned', el), [['k', Object.entries(SIS).map(([k, v]) => [k, v[0]])]], ([k], g) => { const [, s, b, y, r] = SIS[k]; return `${g(0)}${fig(bitFig(s, { w: 1, v: 1, g: b }))}<p>${y}</p>${rows([['Taban', b], ['Örnek', T(s, b)], ['Değeri', r, 1]])}`; });
    $('#ssned', el).insertAdjacentHTML('beforebegin', `<p>Sayılar farklı <b>sayı sistemleriyle</b> yazılabilir. Bir sistemde kaç farklı rakam kullanılıyorsa, o sayıya sistemin <b>tabanı</b> denir.</p><table class="tbl"><tr><th>Sistem</th><th>Taban</th><th>Rakamları</th></tr>${[['İkilik', 2], ['Onluk', 10], ['Onaltılık', 16]].map(([a, b]) => `<tr><td>${a}</td><td>${b}</td><td><b>${Array.from({ length: b }, (_, i) => (i === 10 ? '<br>' : '') + hex(i)).join(' ')}</b></td></tr>`).join('')}</table>`);
    $('#ssned', el).insertAdjacentHTML('afterend', '<div class="note"><b>Basamak ağırlığı</b>Mavi sayılar basamağın ağırlığıdır. Her basamak ağırlığıyla çarpılır, sonuçlar toplanır.</div><p>Sayının sağ altındaki küçük sayı <b>tabanı</b> gösterir. (10)<sub>2</sub> ile (10)<sub>10</sub> aynı sayı değildir.</p>');
    const S = $('#sssay', el);
    S.innerHTML = '<p>Kaydırıcıyı oynat. Aynı sayının üç yazılışını karşılaştır.</p><div data-f></div><label class="field"><span class="lbl">Onluk sayı: <b data-a></b></span><input type="range" min="0" max="15" value="10"></label><div data-s></div>';
    const inp = $('input', S), ciz = () => { const n = +inp.value; $('[data-a]', S).textContent = n; $('[data-f]', S).innerHTML = fig(bitFig(bin(n, 4), { w: 1 })); $('[data-s]', S).innerHTML = rows([['Onluk', n], ['İkilik', bin(n, 4)], ['Onaltılık', hex(n), 1]]); };
    inp.addEventListener('input', ciz); ciz();
    S.insertAdjacentHTML('beforeend', '<div class="tip"><b>LSB’ye dikkat et</b>Sayı birer artarken en sağdaki bit her seferinde değişir. Tek sayılarda 1, çift sayılarda 0’dır.</div>');
    choose($('#ssbit', el), [['k', Object.entries(VER).map(([k, v]) => [k, v[0]])]], ([k], g) => { const [a, n, y, r] = VER[k]; return `<p>İkilik sayının her basamağına <b>bit</b> denir. Bitler gruplanarak kullanılır.</p>${g(0)}${fig(verFig(n))}<p>${y}</p>${rows([[a, `${n} bit`], ['Değerler', r, 1]])}`; });
    $('#ssbit', el).insertAdjacentHTML('afterend', `<h3>MSB ve LSB</h3>${fig(bitFig('11011001', { w: 1, uc: 1 }))}${rows([['MSB, en solda', 'En yüksek değerli bit'], ['LSB, en sağda', 'En düşük değerli bit']])}`);
    example($('#ssorn', el), { k: 'b', n: 13 }, mkN, (r, o) => {
      if (r.k === 'a') { const s = String(r.n); return `<p>${B10(r.n)} sayısını basamak değerlerine ayır.</p>${o ? `${fig(bitFig(s, { w: 1, v: 1, g: 10 }))}${rows([['Toplam', `${+s[0] * 100} + ${+s[1] * 10} + ${s[2]} = ${s}`, 1]])}` : ''}`; }
      if (r.k === 'b') { const s = bin(r.n, 4); return `<p>${T(s, 2)} sayısı onluk sistemde kaçtır?</p>${o ? `${fig(bitFig(s, { w: 1, v: 1 }))}${rows([['Toplam', `${[...s].map((b, i) => +b * 2 ** (3 - i)).join(' + ')} = ${r.n}`, 1]])}` : fig(bitFig(s, { w: 1 }))}`; }
      const h = hex(r.n), a = r.n >> 4, b = r.n & 15; return `<p>${T(h, 16)} sayısı onluk sistemde kaçtır?</p>${o ? `${fig(bitFig(h, { w: 1, v: 1, g: 16 }))}${rows([['Soldaki', `${a} × 16 = ${a * 16}`], ['Sağdaki', `${b} × 1 = ${b}`], ['Toplam', `${a * 16} + ${b} = ${r.n}`, 1]])}` : fig(bitFig(h, { w: 1, g: 16 }))}`;
    });
    mountMcq($('#sssoru', el), nNext); mountTabs(el);
  },
};

/* ===================== 2. İkilik toplama ve çıkarma ===================== */
const kural = (l) => `<div class="tbl-wrap"><table class="tbl"><tr><th>İşlem</th><th>Yaz</th><th>${l[4]}</th></tr>${l.slice(0, 4).map(([a, b, c, h]) => `<tr class="${h ? 'hl' : ''}"><td>${a}</td><td>${b}</td><td>${c}</td></tr>`).join('')}</table></div>`;
const topAdim = (box, [a, b]) => {
  const n = bin(a + b).length, { e, r } = topla(a, b, n);
  adimla(box, n, (i) => {
    if (!i) return [islFig(a, b, '+', 0), '<p>Sayılar <b>sağdan</b> hizalanır. Toplamaya en sağdan başlanır.</p>'];
    const x = (a >> (i - 1)) & 1, y = (b >> (i - 1)) & 1, c = e[i - 1], s = x + y + c;
    return [islFig(a, b, '+', i), `${rows([[`${i}. sütun`, `${x} + ${y}${c ? ' + 1 (elde)' : ''} = ${bin(s)}`], ['Yaz', r[i - 1], 1], ...(s > 1 ? [['Elde', '1, soldaki sütuna geçer']] : [])])}${i === n ? `<div class="note"><b>Sağlama</b>${a} + ${b} = ${a + b}, sonuç ${T(bin(a + b), 2)}</div>` : ''}`];
  });
};
const cikAdim = (box, [a, b]) => {
  const n = bin(a).length, A = cikar(a, b, n);
  adimla(box, n, (i) => {
    if (!i) return [islFig(a, b, '−', 0), '<p>Sayılar <b>sağdan</b> hizalanır. Çıkarmaya en sağdan başlanır.</p>'];
    const s = A[i - 1];
    return [islFig(a, b, '−', i), `${rows([...(s.borc ? [['Borç', 'Soldan 1 alınır, buraya 2 olarak gelir']] : []), [`${i}. sütun`, `${s.u[i - 1]} − ${s.d} = ${s.r}`], ['Yaz', s.r, 1]])}${i === n ? `<div class="note"><b>Sağlama</b>${a} − ${b} = ${a - b}, sonuç ${T(bin(a - b), 2)}</div>` : ''}`];
  });
};
const iki2 = () => { const a = rnd(3, 15), b = rnd(1, a - 1); return [a, b]; };
const yakin = (n) => [n + 1, n - 1, n + 2, n - 2, n + 4, n * 2].sort(() => Math.random() - 0.5);
const iNext = deckOf(() => [
  () => ['1 + 1 ikilik sistemde nasıl yazılır?', '10', ['2', '11', '1'], '0 yazılır, elde 1 soldaki sütuna geçer.'],
  () => ['1 + 1 + 1 ikilik sistemde nasıl yazılır?', '11', ['3', '10', '111'], 'Toplam 3’tür. 1 yazılır, elde 1 olur.'],
  ...Array(4).fill(0).map(() => () => { const [a, b] = iki2(), s = a + b; return ['İşlemin sonucu kaçtır?', bin(s), wr(s, yakin(s), (x) => bin(x)), `Onlukta ${a} + ${b} = ${s}.`, islFig(a, b, '+', 0)]; }),
  ...Array(4).fill(0).map(() => () => { const [a, b] = iki2(), s = a - b; return ['İşlemin sonucu kaçtır?', bin(s), wr(s, yakin(s), (x) => bin(x)), `Onlukta ${a} − ${b} = ${s}.`, islFig(a, b, '−', 0)]; }),
  () => ['0 − 1 yapılırken ne yapılır?', 'Soldaki basamaktan borç alınır', ['Sonuca 1 yazılıp geçilir', 'Sayılar yer değiştirir', 'Elde eklenir'], 'Alınan borç bu sütuna 2 olarak gelir: 2 − 1 = 1.'],
  () => ['Elde harfle nasıl gösterilir?', 'C', ['B', 'E', 'A'], 'İngilizcesi carry. Borç ise borrow, harfi B’dir.'],
]);
export const ISLEM_TOPIC = {
  id: 'ikilik-islem', title: 'İkilik Toplama ve Çıkarma', short: 'Elde, borç, adım adım işlem',
  html: tabs([['top', 'Topla'], ['cik', 'Çıkar'], ['orn', 'Örnek'], ['soru', 'Alıştırma']], 'it'),
  mount: (el) => {
    ornekli($('#ittop', el), '<p>Onluk toplama gibi yapılır. Fark şudur: toplam <b>2</b> olunca sola <b>elde 1</b> geçer.</p>', [[[2, 3], '10 + 11'], [[7, 3], '111 + 11'], [[13, 9], '1101 + 1001']], topAdim);
    $('#ittop', el).insertAdjacentHTML('afterend', `<h3>Kurallar</h3>${kural([['0 + 0', 0, '–'], ['0 + 1', 1, '–'], ['1 + 1', 0, 1, 1], ['1 + 1 + 1', 1, 1, 1], 'Elde (C)'])}`);
    ornekli($('#itcik', el), '<p>Üstteki basamak küçükse soldan <b>borç</b> alınır. Borç bu sütuna <b>2</b> olarak gelir.</p>', [[[5, 3], '101 − 11'], [[13, 6], '1101 − 110'], [[26, 7], '11010 − 111']], cikAdim);
    $('#itcik', el).insertAdjacentHTML('afterend', `<h3>Kurallar</h3>${kural([['0 − 0', 0, '–'], ['1 − 0', 1, '–'], ['1 − 1', 0, '–'], ['0 − 1', 1, 1, 1], 'Borç (B)'])}${more('Soldaki de 0 ise', '<p>Borç, soldaki ilk <b>1</b>’den alınır. Aradaki 0’lar 1 olur. Çizimde kırmızı sayılar, borçtan sonraki yeni değerlerdir.</p>')}`);
    example($('#itorn', el), { a: 11, b: 6, o: 1 }, () => { const [a, b] = iki2(); return { a, b, o: rnd(0, 1) }; }, (r, o) => { const s = r.o ? r.a + r.b : r.a - r.b, i = r.o ? '+' : '−'; return `<p>İşlemi defterine yap.</p>${fig(islFig(r.a, r.b, i, o ? 99 : 0))}${o ? rows([['Sonuç', T(bin(s), 2), 1], ['Sağlama', `${r.a} ${i} ${r.b} = ${s}`]]) : ''}`; });
    mountMcq($('#itsoru', el), iNext); mountTabs(el);
  },
};

/* ===================== 3. Onluk ve ikilik çevirme ===================== */
const agirAdim = (box, n) => {
  const s = bin(n), L = s.length;
  adimla(box, L, (i) => {
    let k = n; for (let j = 0; j < i - 1; j++) if (s[j] === '1') k -= 2 ** (L - 1 - j);
    const w = 2 ** (L - i), g = s.slice(0, i).padEnd(L, '·');
    if (!i) return [bitFig(g, { w: 1, ad: `${n} sayısı için ağırlıklar` }), `<p>Ağırlıklar sağdan sola yazılır: 1, 2, 4, 8… ${n} sayısını <b>geçmeyen</b> son ağırlıkta durulur.</p>`];
    const v = k >= w;
    return [bitFig(g, { w: 1, on: i - 1 }), `${rows([['Eldeki sayı', k], [`${w} çıkar mı?`, v ? 'Evet' : 'Hayır'], ['Yaz', v ? 1 : 0, 1], ...(v ? [['Geriye kalan', `${k} − ${w} = ${k - w}`]] : [])])}${i === L ? `<div class="note"><b>Sonuç</b>${B10(n)} = ${T(s, 2)}</div>` : ''}`];
  });
};
const bolAdim = (box, n) => {
  const S = bolS(n);
  adimla(box, S.length, (i) => {
    if (!i) return [bolFig(n, 0), `<p>${n} sayısı 2’ye bölünür, <b>kalan</b> yana yazılır. Bölüm 0 olana kadar sürer.</p>`];
    const [a, b, c] = S[i - 1];
    return [bolFig(n, i), `${rows([['İşlem', `${a} : 2 = ${b}`], ['Kalan', c, 1]])}${i === S.length ? `<div class="note"><b>Aşağıdan yukarı oku</b>${B10(n)} = ${T(bin(n), 2)}</div>` : ''}`];
  });
};
const cNext = deckOf(() => [
  ...Array(5).fill(0).map(() => () => { const n = rnd(5, 40); return [`${B10(n)} ikilik sistemde nasıl yazılır?`, bin(n), wr(n, yakin(n), (x) => bin(x)), `${bin(n)} = ${[...bin(n)].map((b, i) => (b === '1' ? 2 ** (bin(n).length - 1 - i) : 0)).filter(Boolean).join(' + ')} = ${n}.`]; }),
  ...Array(5).fill(0).map(() => () => { const n = rnd(5, 40), s = bin(n); return [`${T(s, 2)} onluk sistemde kaçtır?`, String(n), wr(n, yakin(n), String), `${[...s].map((b, i) => (b === '1' ? 2 ** (s.length - 1 - i) : 0)).filter(Boolean).join(' + ')} = ${n}.`, bitFig(s)]; }),
  () => ['2’ye bölme yönteminde ikilik sayı nasıl okunur?', 'Kalanlar aşağıdan yukarı', ['Kalanlar yukarıdan aşağı', 'Bölümler yukarıdan aşağı', 'Bölünenler aşağıdan yukarı'], 'İlk kalan en sağdaki basamaktır (LSB).'],
  () => { const n = pick([6, 9, 12, 13]); return ['Bu bölmenin sonucu olan ikilik sayı hangisidir?', bin(n), wr(n, [parseInt([...bin(n)].reverse().join(''), 2), ...yakin(n)], (x) => bin(x)), 'Kalanlar aşağıdan yukarı okunur.', bolFig(n)]; },
  () => ['Bir ikilik sayının sonuna 0 eklenirse değeri ne olur?', '2 katına çıkar', ['Değişmez', '10 katına çıkar', '1 artar'], '101 = 5, 1010 = 10. Her basamak sola kayar, ağırlığı 2 katına çıkar.'],
]);
export const CEVIR_TOPIC = {
  id: 'onluk-ikilik', title: 'Onluk ve İkilik Çevirme', short: '2’ye bölme, basamak ağırlığı',
  html: tabs([['bol', '2’ye böl'], ['agr', 'Ağırlık'], ['onl', 'Onluğa'], ['orn', 'Örnek'], ['soru', 'Alıştırma']], 'cv'),
  mount: (el) => {
    const L = [[17, '17'], [6, '6'], [25, '25'], [47, '47']];
    ornekli($('#cvbol', el), '<p>Onluk sayıyı ikiliğe çevirmenin <b>birinci yolu</b>: hep 2’ye böl.</p>', L, bolAdim);
    ornekli($('#cvagr', el), '<p><b>İkinci yol</b>: ağırlıkları yaz, büyükten küçüğe çıkar. Kısa sürer.</p>', L, agirAdim);
    const O = $('#cvonl', el); let s = '10010110';
    const ciz = () => { const w = [...s].map((b, i) => (b === '1' ? 2 ** (7 - i) : 0)).filter(Boolean), n = parseInt(s, 2); O.innerHTML = `<p>İkilikten onluğa: <b>1</b> olan basamakların ağırlıklarını topla. Bitlere dokun.</p>${fig(bitFig(s, { w: 1, tap: 1 }))}<div data-r aria-live="polite">${rows([['Toplama', w.length ? w.join(' + ') : '0'], ['Onluk', n, 1]])}</div>`; $$('[data-b]', O).forEach((g) => g.addEventListener('click', () => { const i = +g.dataset.b; s = s.slice(0, i) + (s[i] === '1' ? '0' : '1') + s.slice(i + 1); ciz(); })); };
    ciz();
    $('#cvonl', el).insertAdjacentHTML('afterend', '<div class="tip"><b>Dene</b>Yalnız en sağdaki biti değiştir. Sayı 1 değişir. En soldakini değiştir, sayı 128 değişir.</div>');
    example($('#cvorn', el), { k: 0, n: 25 }, () => ({ k: rnd(0, 1), n: rnd(9, 63) }), (r, o) => {
      const b = bin(r.n), w = [...b].map((x, i) => (x === '1' ? 2 ** (b.length - 1 - i) : 0)).filter(Boolean).join(' + ');
      if (r.k) return `<p>${T(b, 2)} sayısını onluğa çevir.</p>${fig(bitFig(b, o ? { w: 1, v: 1 } : {}))}${o ? rows([['Toplama', w], ['Sonuç', B10(r.n), 1]]) : ''}`;
      return `<p>${B10(r.n)} sayısını ikiliğe çevir.</p>${o ? `${fig(bolFig(r.n))}${rows([['Sonuç', T(b, 2), 1], ['Sağlama', `${w} = ${r.n}`]])}` : ''}`;
    });
    mountMcq($('#cvsoru', el), cNext); mountTabs(el);
  },
};

/* ===================== 4. Onaltılık çevirme ===================== */
const HX = [['100111111010111', '15 bit'], ['1001101101011101', '16 bit'], ['101101', '6 bit'], ['11111111', '8 bit']];
const xNext = deckOf(() => [
  ...Array(4).fill(0).map(() => () => { const n = rnd(17, 254); return ['Bu sayı onaltılık sistemde nasıl yazılır?', hex(n), wr(n, [n + 1, n - 1, n + 16, (n & 15) * 16 + (n >> 4), n - 16, n + 2].filter((x) => x < 256), hex), 'Her dörtlü grup bir basamak olur.', grupFig(bin(n), 0)]; }),
  ...Array(4).fill(0).map(() => () => { const n = rnd(17, 254); return [`${T(hex(n), 16)} ikilik sistemde nasıl yazılır?`, grp(bin(n, 8)), wr(n, [(n & 15) * 16 + (n >> 4), n + 1, n - 1, n + 16, n ^ 6].filter((x) => x < 256), (x) => grp(bin(x, 8))), 'Her basamak dört bite açılır.']; }),
  () => ['Gruplamaya hangi yandan başlanır?', 'Sağdan', ['Soldan', 'Ortadan', 'Fark etmez'], 'Solda eksik kalan yer 0 ile tamamlanır.'],
  () => ['En soldaki grupta 3 bit kaldı. Ne yapılır?', 'Soluna 0 eklenir', ['Sağına 0 eklenir', 'Silinir', 'Soluna 1 eklenir'], 'Soldaki 0 sayının değerini değiştirmez.'],
  () => ['Onaltılık bir basamak kaç bittir?', '4', ['2', '8', '16'], '4 bitle 0 – 15 arası yazılır.'],
  () => { const n = rnd(10, 15); return [`${T(hex(n), 16)} ikilik sistemde nasıl yazılır?`, bin(n), wr(n, [10, 11, 12, 13, 14, 15].sort(() => Math.random() - 0.5), (x) => bin(x)), `${hex(n)} = ${n}.`]; },
]);
export const ONALTI_TOPIC = {
  id: 'onaltilik', title: 'İkilik – Onaltılık Çevirme', short: 'Dörtlü gruplama, iki yönlü çevirme',
  html: tabs([['tab', 'Tablo'], ['gru', '2 → 16'], ['aci', '16 → 2'], ['orn', 'Örnek'], ['soru', 'Alıştırma']], 'ox'),
  mount: (el) => {
    $('#oxtab', el).innerHTML = `<p>Onaltılık bir basamak tam <b>4 bit</b> eder. Bu yüzden iki sistem arasında çevirme kolaydır.</p><div class="tbl-wrap"><table class="tbl"><tr><th>Onaltılık</th><th>İkilik</th><th>Onluk</th></tr>${Array.from({ length: 16 }, (_, i) => `<tr class="${i > 9 ? 'hl' : ''}"><td><b>${hex(i)}</b></td><td>${bin(i, 4)}</td><td>${i}</td></tr>`).join('')}</table></div><div class="tip"><b>Ezberleme</b>Yalnız ağırlıkları bil: 8, 4, 2, 1. Örnek: 1100 = 8 + 4 = 12, yani C.</div>`;
    choose($('#oxgru', el), [['k', HX.map(([, a], i) => [String(i), a])]], ([k], g) => { const s = HX[+k][0], e = (4 - (s.length % 4)) % 4; return `<p>İkilikten onaltılığa: <b>sağdan</b> başla, dörderli grupla.</p>${g(0)}${fig(grupFig(s))}<p>${e ? `En soldaki grup eksik kaldı. Soluna <b>${e}</b> tane 0 eklendi (kırmızı).` : 'Bütün gruplar tam dört bit, 0 eklemek gerekmez.'}</p>${rows([['İkilik', grp(s)], ['Onaltılık', T(hex(parseInt(s, 2)), 16), 1]])}`; });
    choose($('#oxaci', el), [['h', ['3AB', '7F', 'C0', 'E5D'].map((x) => [x, x])]], ([h], g) => `<p>Onaltılıktan ikiliğe: her basamağı <b>4 bit</b> olarak yaz.</p>${g(0)}${fig(acFig(h))}${rows([['İkilik', grp(bin(parseInt(h, 16), h.length * 4))], ['Baştaki sıfırsız', bin(parseInt(h, 16)), 1]])}<div class="note"><b>Aradaki sıfırlar</b>Ortadaki ve sağdaki basamakların sıfırları atılmaz. Yalnız en baştaki sıfırlar atılabilir.</div>`);
    $('#oxaci', el).insertAdjacentHTML('afterend', more('Nerede görürsün?', '<p>RFID kartın kimliği <b>B3 5F 21 0A</b> gibi onaltılık yazılır. Arduino’da onaltılık sayının başına <b>0x</b> konur: 0x3F. Seri ekrana onaltılık yazdırmak için <code>Serial.print(sayi, HEX);</code> kullanılır.</p>'));
    example($('#oxorn', el), { k: 0, n: 0x4fd7 }, () => { const k = rnd(0, 1); return { k, n: k ? rnd(17, 4095) : rnd(33, 65535) }; }, (r, o) => {
      const b = bin(r.n), h = hex(r.n);
      if (r.k) return `<p>${T(h, 16)} sayısını ikiliğe çevir.</p>${fig(acFig(h, o))}${o ? rows([['İkilik', grp(bin(r.n, h.length * 4)), 1]]) : ''}`;
      return `<p>${T(b, 2)} sayısını onaltılığa çevir.</p>${o ? `${fig(grupFig(b))}${rows([['Onaltılık', T(h, 16), 1]])}` : ''}`;
    });
    mountMcq($('#oxsoru', el), xNext); mountTabs(el);
  },
};
