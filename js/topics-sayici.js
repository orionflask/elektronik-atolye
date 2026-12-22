// 11. sınıf 1.9 Sayıcılar: flip-flop zinciri, onluk sayıcı 7490
import { $, $$ } from './util.js';
import { mountTabs, mountMcq } from './topics-b6.js';
import { rows, chips } from './topics-diode.js';
import { pic, line, INK } from './topics-solder.js';
import { deckOf, tabs, pick } from './topics-vam.js';
import { example } from './topics-guc.js';
import { fig, tw } from './topics-sim.js';
import { kar, rnd, odak, gos, S47 } from './topics-yedi.js';
import { zaman, isik, icFig, grup } from './topics-flip.js';

const BL = '#1f62a8', GR = '#1c8a4c', GY = '#8b949a', OR = '#e07b1f', RED = '#d32f2f';
const iki = (x, b = 4) => x.toString(2).padStart(b, '0');
const bit = (n, i) => (n >> i) & 1;

/* ===================== Zincir ===================== */
// Dört T flip-flop. Soldaki en küçük basamaktır; n yoksa değer yazılmaz
const zincir = (n) => { const v = n !== undefined; return pic(320, 176, [0, 1, 2, 3].map((i) => {
  const x = 24 + i * 70, b = v ? bit(n, i) : undefined, c = v ? (b ? OR : GY) : INK, X = `M${x + 44} 112H${x + 54}`;
  return `${i ? '' : line('M4 112H15', INK, 3.2)}${i < 3 ? line(`${X}H${x + 61}`, c, 3.2) : line(X, c, 3.2)}${line(`M${x + 54} 112V60`, c, 3.2)}<rect x="${x}" y="88" width="44" height="60" rx="4" fill="#fff" stroke="${INK}" stroke-width="2.6"/><path d="M${x} 104L${x + 11} 112L${x} 120" fill="none" stroke="${INK}" stroke-width="2.2"/><circle cx="${x - 4.5}" cy="112" r="4.5" fill="#fff" stroke="${INK}" stroke-width="2.2"/>${tw(x + 24, 140, 'T', 16, INK)}${tw(x + 32, 117, 'Q', 13, INK)}${isik(x + 54, 44, b)}${tw(x + 54, 18, 2 ** i, 17, BL)}`;
}).join('') + tw(4, 168, 'Saat', 14, BL, 'start') + line('M8 154V118', BL, 1.6), `Dört flip-floplu sayıcı${v ? `, sayı ${n}` : ''}`); };
// k: gösterilecek son darbeler
const dalga = (n, mod, bas = 8, cap = {}) => { const L = Array.from({ length: Math.min(n, bas) }, (_, i) => Math.max(0, n - bas) + i); return zaman([['Saat', L.flatMap(() => [1, 0]), RED], ...[0, 1, 2, 3].map((i) => [String(2 ** i), L.flatMap((k) => [bit(k % mod, i), bit((k + 1) % mod, i)])])], { n: bas * 2, k: L.map((_, i) => i * 2 + 1), alt: L.map((k, i) => [i * 2 + 1.5, (k + 1) % mod]), altz: 13, ...cap }); };
function yapi(box) {
  box.innerHTML = `<p><b>Sayıcı</b>, gelen darbeleri sayan devredir. Otoparkta kaç araç olduğunu, bir makinenin kaç parça ürettiğini sayıcı bulur.</p><p>Sayıcı, <b>art arda bağlı flip-floplardan</b> yapılır. Her flip-flop kendi sinyalini ikiye böler ve bir sonrakine verir.</p>${fig(zincir())}<ul><li>Yuvarlaklı üçgen, <b>düşen kenarda</b> çalıştığını gösterir.</li><li>İlk flip-flop her darbede değişir. Basamak değeri <b>1</b>’dir.</li><li>Sonraki, öncekinin çıkışı <b>1’den 0’a</b> düşünce değişir. Basamak değerleri 2, 4 ve 8’dir.</li></ul><div class="tip"><b>Araçların kilometre göstergesi gibi</b><span>Birler basamağı 9’dan 0’a dönünce onlar basamağı bir artar. İkilik sayıcıda da bir basamak 1’den 0’a dönünce sıradaki basamak değişir.</span></div><h3>Kaça kadar sayar?</h3><table class="tbl"><tr><th>Flip-flop</th><th>Durum sayısı</th><th>En büyük sayı</th></tr>${[1, 2, 3, 4, 8].map((n) => `<tr class="${n === 4 ? 'hl' : ''}"><td>${n}</td><td>${2 ** n}</td><td>${2 ** n - 1}</td></tr>`).join('')}</table><p>Her flip-flop durum sayısını <b>ikiye katlar</b>. En büyük sayı, durum sayısından bir eksiktir, çünkü saymaya 0’dan başlanır.</p>`;
}
function dene(box) {
  const s = { n: 0, m: 16 };
  const go = (f) => {
    const y = s.n % s.m;
    box.innerHTML = `${chips('m', [['16', '0 – 15'], ['10', '0 – 9']], String(s.m))}${fig(zincir(y))}<button class="btn block" data-n style="margin:10px 0">Darbe ver</button><p aria-live="polite">Darbe: ${s.n}. Sayı: <b>${iki(y)}</b> = <b>${y}</b>.${s.n && !y ? ' Sayıcı <b>başa döndü</b>.' : ''}</p>${s.n ? fig(dalga(s.n, s.m, 8, { ad: 'Sayıcının zaman diyagramı' })) : '<p class="small muted">Soldaki lamba birler basamağıdır. Sayıyı sağdan sola yaz.</p>'}${s.n ? '<button class="btn ghost block" data-z style="margin-top:10px">Sıfırla</button>' : ''}`;
    $$('[data-m]', box).forEach((b) => b.addEventListener('click', () => { s.m = +b.dataset.m; s.n = 0; go(`[data-m="${s.m}"]`); }));
    $('[data-n]', box).addEventListener('click', () => { s.n += 1; go('[data-n]'); });
    $('[data-z]', box)?.addEventListener('click', () => { s.n = 0; go('[data-n]'); }); odak(box, f);
  };
  go();
}
const SF = [[9, 'Sayıcı <b>9</b>’da. 8 ve 1 basamakları 1’dir. 8 ile 2 birlikte 1 olmadığı için sıfırlama çalışmaz.'], [10, 'Yeni darbe geldi, sayıcı <b>10</b> oldu (1010). 8 ve 2 basamakları <b>ikisi de 1</b> oldu.'], [0, 'VE KAPISI 1 verdi ve bütün flip-flopları <b>sıfırladı</b>. 10 sayısı o kadar kısa sürer ki göz görmez. Ekranda 9’dan sonra 0 görünür.']];
function sifir(box) {
  let k = 0;
  const go = (f) => {
    const [n, m] = SF[k], a = n === 10 ? 1 : 0;
    box.innerHTML = `<p>Dört flip-flop 15’e kadar sayar. Bize <b>0’dan 9’a</b> sayan bir devre gerekir. Çözüm: sayı 10 olunca sayıcıyı <b>sıfırlamak</b>.</p>${fig(pic(320, 190, `${[3, 2, 1, 0].map((i, j) => { const x = 40 + j * 62, b = bit(n, i); return `${isik(x, 48, b)}${tw(x, 20, 2 ** i, 17, BL)}${i % 2 ? line(`M${x} 64V${i === 3 ? 118 : 100}`, b ? OR : GY, 3.4) : ''}`; }).join('')}${line('M40 118V136H176', bit(n, 3) ? OR : GY, 3.4)}${line('M164 100V114H176', bit(n, 1) ? OR : GY, 3.4)}<path d="M176 100H196A25 25 0 0 1 196 150H176Z" fill="#fff" stroke="${INK}" stroke-width="2.6"/>${line('M221 125H262', a ? OR : GY, 3.4)}<rect x="262" y="106" width="52" height="38" rx="6" fill="${a ? '#fbd3a6' : '#fff'}" stroke="${a ? OR : INK}" stroke-width="2.4"/>${tw(288, 131, a, 19, INK)}${tw(288, 164, 'Sıfırla', 14, a ? RED : INK)}${tw(40, 176, `Sayı: ${n}`, 17, INK, 'start')}`, `Sayı ${n}, sıfırlama ${a}`))}<button class="btn block" data-n style="margin:10px 0">${k === 2 ? 'Baştan başla' : 'Sonraki adım'}</button><p aria-live="polite">${m}</p>`;
    $('[data-n]', box).addEventListener('click', () => { k = (k + 1) % 3; go('[data-n]'); }); odak(box, f);
  };
  go();
  box.insertAdjacentHTML('afterend', `<h3>Başka sayılarda sıfırlama</h3><p>Hangi sayıda sıfırlanacaksa o sayıda <b>1 olan basamaklar</b> VE KAPISI’na bağlanır.</p>${rows([['0 – 5 sayan', '6 = 0110, 4 ve 2'], ['0 – 9 sayan', '10 = 1010, 8 ve 2'], ['0 – 11 sayan', '12 = 1100, 8 ve 4']])}<div class="note"><b>Mod nedir?</b><span>Bir sayıcının durum sayısına <b>mod</b> denir. 0’dan 9’a sayan sayıcının 10 durumu vardır, <b>mod 10</b> sayıcıdır.</span></div>`);
}
const sNext = deckOf(() => [
  ...kar([2, 3, 4, 5]).slice(0, 2).map((n) => () => [`<b>${n}</b> flip-floplu ikilik sayıcı en çok kaça kadar sayar?`, String(2 ** n - 1), [String(2 ** n), String(2 ** n + 1), String(2 ** (n - 1))], `${2 ** n} durum vardır. İlki 0, sonuncusu ${2 ** n - 1} olur.`]),
  ...Array(2).fill(0).map(() => () => { const a = rnd(0, 9), d = rnd(2, 6), y = a + d; return [`0 – 15 sayan sayıcıda <b>${iki(a)}</b> var. <b>${d}</b> darbe daha gelirse ne olur?`, iki(y % 16), [iki((y + 1) % 16), iki((y + 15) % 16), iki(a)], `${a} + ${d} = ${y}.`]; }),
  ...Array(2).fill(0).map(() => () => { const n = rnd(11, 29); return [`0 – 9 sayan sayıcı 0’dan başladı. <b>${n}</b> darbe sonra kaçı gösterir?`, String(n % 10), kar([0, 1, 2, 3, 4, 5, 6, 7, 8, 9].filter((x) => x !== n % 10)).slice(0, 3).map(String), `Her 10 darbede başa döner. ${n} = ${Math.floor(n / 10)} × 10 + ${n % 10}.`]; }),
  () => { const f = pick([160, 320, 800]); return [`Dört flip-floplu sayıcıya <b>${f} Hz</b> verildi. En büyük basamağın (8) frekansı kaçtır?`, `${f / 16} Hz`, [`${f / 4} Hz`, `${f / 8} Hz`, `${f / 2} Hz`], 'Frekans dört kez ikiye bölünür: 2 × 2 × 2 × 2 = 16.']; },
  () => ['0 – 5 sayan sayıcıda hangi basamaklar VE KAPISI’na bağlanır?', '4 ve 2', ['4 ve 1', '8 ve 2', '2 ve 1'], '6 = 0110. 6 olunca sıfırlanır.'],
  () => ['Mod 10 sayıcı hangi sayıları gösterir?', '0’dan 9’a', ['1’den 10’a', '0’dan 10’a', '0’dan 15’e'], '10 durumu vardır.'],
  () => ['Düşen kenarda çalışan sayıcıda ikinci flip-flop ne zaman değişir?', 'Birincinin çıkışı 1’den 0’a düşünce', ['Her darbede', 'Birincinin çıkışı 0’dan 1’e çıkınca', 'Hiçbir zaman'], 'Bir basamak 1’den 0’a dönünce sıradaki değişir.', zincir()],
]);
export const SAYICI_TOPIC = {
  id: 'sayici', title: 'Sayıcı Nasıl Çalışır?', short: 'Flip-flop zinciri, zaman diyagramı, sıfırlama',
  html: tabs([['yap', 'Yapısı'], ['den', 'Dene'], ['sif', 'Sıfırlama'], ['orn', 'Örnek'], ['soru', 'Alıştırma']], 'sy'),
  mount: (el) => {
    yapi($('#syyap', el)); dene($('#syden', el)); sifir($('#sysif', el));
    example($('#syorn', el), { a: 6, d: 7, m: 10 }, () => ({ a: rnd(0, 9), d: rnd(3, 25), m: pick([10, 16]) }), (r, o) => { const t = r.a + r.d, y = t % r.m, k = Math.floor(t / r.m); return `<p>0 – ${r.m - 1} sayan bir sayıcıda <b>${r.a}</b> yazıyor. <b>${r.d}</b> darbe geliyor. Sayıcı kaçı gösterir?</p>` + (o ? rows([['Toplam', `${r.a} + ${r.d} = ${t}`], ['Başa dönme', k ? `${k} kez (${k} × ${r.m} = ${k * r.m})` : 'Yok'], ['Kalan', `${t} − ${k * r.m} = ${y}`], ['Sayıcı', `${y} (${iki(y)})`, 1]]) : ''); });
    mountMcq($('#sysoru', el), sNext); mountTabs(el);
  },
};

/* ===================== 7490 ===================== */
export const B90 = { 1: 'CKB', 2: 'R0', 3: 'R0', 4: 'Boş', 5: '+5 V', 6: 'R9', 7: 'R9', 8: 'QC', 9: 'QB', 10: 'GND', 11: 'QD', 12: 'QA', 13: 'Boş', 14: 'CKA' };
const G90 = {
  bes: ['Besleme', [5, 10], 'Besleme bacakları <b>alışılmış yerde değildir</b>. 14 ve 7’ye bağlanırsa entegre çalışmaz.', [['+5 V', '5. bacak'], ['GND', '10. bacak']]],
  saa: ['Saat', [14, 1, 12], 'Darbe <b>CKA</b>’ya verilir. 0’dan 9’a sayması için <b>QA</b> çıkışı <b>CKB</b>’ye bağlanır.', [['CKA', '14. bacak, darbe girişi'], ['CKB', '1. bacak'], ['Ara kablo', '12 ile 1', 1]]],
  cik: ['Çıkışlar', [12, 9, 8, 11], 'Sayı bu dört bacaktan okunur. <b>Sıraları karışıktır</b>.', [['QA (1)', '12. bacak'], ['QB (2)', '9. bacak'], ['QC (4)', '8. bacak'], ['QD (8)', '11. bacak']]],
  sif: ['Sıfırlama', [2, 3, 6, 7], 'Saymak için bu dört bacak <b>GND</b>’ye bağlanır. Boş bırakılırsa 1 sayılır ve sayıcı kilitlenir.', [['R0', '2 ve 3. İkisi de 1 olunca 0’a döner'], ['R9', '6 ve 7. İkisi de 1 olunca 9’a gider']]],
};
// 555 → 7490 → 7447 → gösterge blok şeması; o.no: bacak numaraları
export const zincir90 = (n, o = {}) => {
  const v = n !== undefined, k = (x, w, t) => `<rect x="${x}" y="30" width="${w}" height="112" rx="5" fill="#fff" stroke="${INK}" stroke-width="2.8"/>${tw(x + w / 2, 24, t, 14, INK)}`;
  const C = [['QA', 12, 7, 1], ['QB', 9, 1, 2], ['QC', 8, 2, 4], ['QD', 11, 6, 8]], BG = ['A', 'B', 'C', 'D'];
  return pic(320, 172, `${line('M44 86H78', o.d ? OR : INK, 3.2)}${C.map(([, , , d], i) => line(`M134 ${50 + i * 24}H186`, v ? (bit(n, i) ? OR : GY) : INK, 3.2)).join('')}${line('M234 86H250', INK, 6)}${k(4, 40, '555')}${k(78, 56, '7490')}${k(186, 48, '7447')}${tw(24, 90, 'OUT', 12, INK)}${tw(94, 90, 'CKA', 11, INK)}${C.map(([h, a, b, d], i) => { const y = 50 + i * 24; return `${tw(122, y + 4, h, 11, INK)}${tw(196, y + 4, BG[i], 12, INK)}${o.no ? tw(138, y - 5, a, 11, GR, 'start') + tw(182, y - 5, b, 11, GR, 'end') : v ? `<rect x="151" y="${y - 9}" width="18" height="18" rx="4" fill="#fff" stroke="${bit(n, i) ? OR : GY}" stroke-width="2"/>${tw(160, y + 5, bit(n, i), 14, INK)}` : tw(160, y - 5, d, 12, BL)}`; }).join('')}${o.no ? tw(49, 81, 3, 11, GR, 'start') + tw(75, 81, 14, 11, GR, 'end') + tw(106, 160, '12 ile 1 bağlı', 12, GR) : ''}${gos(262, 48, 0.74, v ? S47[n] : '')}`, `555, 7490, 7447 ve gösterge${v ? `, sayı ${n}` : ''}`);
};
function dene90(box) {
  const s = { n: 0, d: 0, r: 0 };
  const go = (f) => {
    const y = s.n % 10;
    box.innerHTML = `<p>7490, 0’dan 9’a sayar ve başa döner. Çıkışları 7447’ye bağlanınca sayı göstergede okunur.</p>${fig(zincir90(y, { d: s.d }))}<button class="btn block" data-n style="margin:10px 0" ${s.r ? 'disabled' : ''}>${s.d ? 'Darbeyi bitir (1→0)' : 'Darbeyi başlat (0→1)'}</button><p aria-live="polite">${s.r ? '<b>Sıfırlama açık:</b> R0 bacakları 1 olduğu için sayıcı 0’da bekler.' : s.d ? 'Darbe <b>1</b> oldu, sayı henüz değişmedi. 7490 <b>düşen kenarı</b> bekler.' : s.n ? `Darbe 0’a düştü, sayı <b>${y}</b> oldu.${y ? '' : ' Sayıcı başa döndü.'}` : 'Darbe vererek say.'}</p>${rows([['QD QC QB QA', [...iki(y)].join(' ')], ['Sayı', String(y), 1]])}<button class="btn ghost block" data-z aria-pressed="${!!s.r}" style="margin-top:10px">${s.r ? 'Sıfırlamayı kapat (R0 = 0)' : 'Sıfırla (R0 = 1)'}</button>`;
    $('[data-n]', box).addEventListener('click', () => { s.d ^= 1; if (!s.d) s.n += 1; go('[data-n]'); });
    $('[data-z]', box).addEventListener('click', () => { s.r ^= 1; s.n = 0; s.d = 0; go('[data-z]'); }); odak(box, f);
  };
  go();
}
function yuz(box) {
  const s = { n: 7 };
  const go = (f) => {
    const b = s.n % 10, o = Math.floor(s.n / 10), blk = (x, t, d) => `<rect x="${x}" y="112" width="92" height="44" rx="5" fill="#fff" stroke="${INK}" stroke-width="2.6"/>${tw(x + 46, 131, '7490', 15, INK)}${tw(x + 46, 149, t, 13, BL)}${gos(x + 25, 24, 0.62, S47[d])}`;
    box.innerHTML = `<p>İki basamak için <b>iki 7490</b> kullanılır. Birler sayıcısı 9’dan 0’a dönerken <b>QD</b> çıkışı 1’den 0’a düşer. Bu düşüş, onlar sayıcısının <b>darbesi</b> olur.</p>${fig(pic(320, 176, `${line('M312 134H272', INK, 3)}${tw(294, 126, 'Saat', 13, BL)}${line('M180 134H122', b > 7 ? OR : GY, 3.4)}${tw(151, 126, 'QD', 13, INK)}${tw(151, 152, b > 7 ? 1 : 0, 15, INK)}${blk(30, 'Onlar', o)}${blk(180, 'Birler', b)}`, `Gösterge ${String(s.n).padStart(2, '0')}`))}<div class="btn-row" style="display:flex;gap:10px;margin:10px 0"><button class="btn" data-a="1" style="flex:1">1 darbe</button><button class="btn ghost" data-a="10" style="flex:1">10 darbe</button></div><p aria-live="polite">Sayı: <b>${String(s.n).padStart(2, '0')}</b>. ${b === 9 ? 'Sıradaki darbede birler 0 olacak, onlar bir artacak.' : b === 0 && s.n ? 'Birler 0’a döndü, QD düştü ve onlar <b>bir arttı</b>.' : b > 7 ? 'QD şimdi 1.' : 'QD şimdi 0.'}</p>`;
    $$('[data-a]', box).forEach((x) => x.addEventListener('click', () => { s.n = (s.n + +x.dataset.a) % 100; go(`[data-a="${x.dataset.a}"]`); })); odak(box, f);
  };
  go();
  box.insertAdjacentHTML('afterend', '<h3>Kaç entegre gerekir?</h3><p>Her basamak için bir <b>7490</b>, bir <b>7447</b> ve bir <b>gösterge</b> gerekir. 00’dan 99’a saymak için ikişer tane, 000’dan 999’a saymak için üçer tane kullanılır.</p>');
}
const bagla = `<h3>7447 ile bağlantısı</h3><table class="tbl"><tr><th>Değer</th><th>7490 çıkışı</th><th>7447 girişi</th></tr><tr><td>1</td><td>QA, 12</td><td>A, 7</td></tr><tr><td>2</td><td>QB, 9</td><td>B, 1</td></tr><tr><td>4</td><td>QC, 8</td><td>C, 2</td></tr><tr><td>8</td><td>QD, 11</td><td>D, 6</td></tr></table><h3>İçinde ne var?</h3><p>7490’ın içinde iki ayrı sayıcı vardır. Biri <b>ikiye</b>, öbürü <b>beşe</b> böler. 12 ile 1 bağlanınca ikisi birleşir: 2 × 5 = <b>10</b>.</p>`;
const NB = { QA: 12, QB: 9, QC: 8, QD: 11 }, DG = { QA: 1, QB: 2, QC: 4, QD: 8 };
const nNext = deckOf(() => [
  ...kar(Object.keys(NB)).slice(0, 2).map((h) => () => [`7490’da <b>${h}</b> çıkışının basamak değeri kaçtır?`, String(DG[h]), Object.values(DG).filter((x) => x !== DG[h]).map(String), 'QA 1, QB 2, QC 4, QD 8 değerindedir.']),
  ...kar(Object.keys(NB)).slice(0, 2).map((h) => () => [`7490’ın <b>${h}</b> çıkışı hangi bacaktadır?`, String(NB[h]), Object.values(NB).filter((x) => x !== NB[h]).map(String), 'QA 12, QB 9, QC 8, QD 11.', icFig('7490', { ...B90, 8: '?', 9: '?', 11: '?', 12: '?' })]),
  ...Array(2).fill(0).map(() => () => { const n = rnd(1, 9); return [`QD QC QB QA = <b>${iki(n)}</b>. Göstergede ne yazar?`, String(n), kar([0, 1, 2, 3, 4, 5, 6, 7, 8, 9].filter((x) => x !== n)).slice(0, 3).map(String), `${iki(n)} = ${n}.`]; }),
  () => { const a = rnd(20, 80), d = pick([5, 13, 24]); return [`İki basamaklı sayıcı <b>${a}</b> gösteriyor. <b>${d + (100 - a)}</b> darbe sonra ne gösterir?`, String(d).padStart(2, '0'), [d + 1, d - 1, d + 10].map((x) => String(x).padStart(2, '0')), '99’dan sonra 00’a döner.']; },
  () => ['7490’ın besleme bacakları hangileridir?', '5: +5 V, 10: GND', ['14: +5 V, 7: GND', '10: +5 V, 5: GND', '16: +5 V, 8: GND'], 'Besleme bacakları alışılmış yerde değildir.'],
  () => ['7490’ın 0’dan 9’a sayması için hangi iki bacak birbirine bağlanır?', '12 ile 1', ['14 ile 1', '2 ile 3', '5 ile 10'], 'QA çıkışı CKB girişine bağlanır.'],
  () => ['7490’ın 2 ve 3 numaralı bacakları boş kalırsa ne olur?', 'Sayıcı 0’da kalır', ['Normal sayar', '9’da kalır', 'Geri sayar'], 'Boş giriş 1 sayılır, sıfırlama hep açık kalır.'],
  () => ['Sayıcı 7490 ne zaman bir artar?', 'Darbe 1’den 0’a düşünce', ['Darbe 0’dan 1’e çıkınca', 'Darbe 1’de kaldıkça', 'R0 = 1 olunca'], '7490 düşen kenarda çalışır.'],
  () => ['Onlar basamağının darbesi nereden gelir?', 'Birler sayıcısının QD çıkışından', ['Birler sayıcısının QA çıkışından', '555’ten doğrudan', '7447’nin a çıkışından'], '9’dan 0’a dönerken QD 1’den 0’a düşer.'],
]);
export const ONLUK_TOPIC = {
  id: 'onluk-sayici', title: 'Onluk Sayıcı: 7490', short: 'Bacakları, 7447 ile bağlantısı, 00’dan 99’a',
  html: tabs([['bac', 'Bacaklar'], ['den', 'Dene'], ['yuz', '00 – 99'], ['orn', 'Örnek'], ['soru', 'Alıştırma']], 'on'),
  mount: (el) => {
    grup($('#onbac', el), '7490', B90, G90, 'bes'); $('#onbac', el).insertAdjacentHTML('afterend', bagla);
    dene90($('#onden', el)); yuz($('#onyuz', el));
    example($('#onorn', el), { n: 47, d: 5 }, () => ({ n: rnd(10, 88), d: rnd(2, 11) }), (r, o) => { const y = r.n + r.d, bcd = (x) => [...String(x)].map((c) => iki(+c)).join(' '); return `<p>İki basamaklı sayıcı <b>${r.n}</b> gösteriyor. <b>${r.d}</b> darbe sonra iki 7490’ın çıkışları ne olur?</p>${o ? rows([['Yeni sayı', `${r.n} + ${r.d} = ${y}`], ['Onlar', `${Math.floor(y / 10)} = ${bcd(Math.floor(y / 10))}`], ['Birler', `${y % 10} = ${bcd(y % 10)}`], ['Onlar kaç kez arttı?', String(Math.floor(y / 10) - Math.floor(r.n / 10)), 1]]) : ''}`; });
    mountMcq($('#onsoru', el), nNext); mountTabs(el);
  },
};
