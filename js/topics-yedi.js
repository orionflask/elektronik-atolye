// 11. sınıf 1.7 7 parçalı gösterge ve 7447 kod çözücü; Uygulama 13'ün tahtası da burada
import { $, $$ } from './util.js';
import { mountTabs, mountMcq } from './topics-b6.js';
import { rows, chips } from './topics-diode.js';
import { pic, line, INK } from './topics-solder.js';
import { deckOf, tabs, pick } from './topics-vam.js';
import { example } from './topics-guc.js';
import { fig, tw } from './topics-sim.js';
import { harita, terim, coz } from './topics-karno.js';

const BL = '#1f62a8', RED = '#d32f2f', SY = '#263238', GR = '#1c8a4c', GY = '#8b949a', OR = '#e07b1f', ON = '#fbd3a6';
export const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
export const kar = (a) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = rnd(0, i); [b[i], b[j]] = [b[j], b[i]]; } return b; };
const iki = (x) => x.toString(2).padStart(4, '0');
const nw = (x) => `<span style="white-space:nowrap">${x}</span>`;
export const odak = (box, f) => f && $(f, box)?.focus({ preventScroll: true });
export const dokun = (box, q, c) => $$(q, box).forEach((b) => { b.addEventListener('click', () => c(b)); b.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); c(b, 1); } }); });

/* ===================== Rakamlar ===================== */
export const PR = [...'abcdefg'];
// 7447'nin yaktığı parçalar (0–15). 6 ve 9 kuyruksuzdur.
export const S47 = ['abcdef', 'bc', 'abdeg', 'abcdg', 'bcfg', 'acdfg', 'cdefg', 'abc', 'abcdefg', 'abcfg', 'deg', 'cdg', 'bfg', 'adfg', 'defg', ''];
// Elle yazarken alışılmış biçim
export const RK = S47.slice(0, 10).map((s, i) => (i === 6 ? 'acdefg' : i === 9 ? 'abcdfg' : s));
const YERI = { a: 'üstteki', b: 'sağ üstteki', c: 'sağ alttaki', d: 'alttaki', e: 'sol alttaki', f: 'sol üstteki', g: 'ortadaki' };
const BIC = { a: [0, 0, 1], b: [50, 0, 0], c: [50, 50, 0], d: [0, 100, 1], e: [0, 50, 0], f: [0, 0, 0], g: [0, 50, 1] };
// Gösterge: rakam alanı 50 x 100; o.ad harfler, o.tap, o.sec vurgulu parça, o.op parlaklık, o.govde: 0 ise gövdesiz
export const gos = (x, y, k, yan, o = {}) => `<g transform="translate(${x} ${y}) scale(${k})">${o.govde === 0 ? '' : '<rect x="-20" y="-20" width="98" height="140" rx="8" fill="#22292e" stroke="#11161a" stroke-width="2"/>'}${PR.map((h) => {
  const [a, b, yat] = BIC[h], t = 6.5, u = 48.5, on = yan.includes(h), d = yat ? `M${a + 1.5} ${b}l${t} ${-t}H${a + u - t}l${t} ${t}l${-t} ${t}H${a + 1.5 + t}Z` : `M${a} ${b + 1.5}l${t} ${t}V${b + u - t}l${-t} ${t}l${-t} ${-t}V${b + 1.5 + t}Z`, mx = yat ? a + 25 : a, my = yat ? b : b + 25;
  const s = `${o.tap ? `<rect x="${mx - (yat ? 20 : 12)}" y="${my - (yat ? 12 : 20)}" width="${yat ? 40 : 24}" height="${yat ? 24 : 40}" fill="transparent"/>` : ''}<path d="${d}" fill="${on ? '#ff4a3d' : '#48423f'}" ${on && o.op ? `fill-opacity="${o.op}"` : ''} ${o.sec === h ? 'stroke="#ffc928" stroke-width="3"' : ''}/>${o.ad ? tw(mx, my + 4.2, h, 12, '#fff') : ''}`;
  return o.tap ? `<g class="hsw" data-p7="${h}" role="button" tabindex="0" aria-pressed="${on}" aria-label="${h} parçası" style="cursor:pointer">${s}</g>` : s;
}).join('')}<circle cx="66" cy="101" r="6" fill="#48423f"/></g>`;
export const gosFig = (yan, o = {}) => pic(o.w || 200, 190, gos((o.w || 200) / 2 - 36, 32, 1.25, yan, o), o.aria || '7 parçalı gösterge');
const harfL = (s) => [...s].join(', ') || 'hiçbiri';

/* ===================== 1. Gösterge ===================== */
function yapi(box) {
  const s = { h: 'a', r: 0 };
  const go = (f) => {
    box.innerHTML = `<p>Asansörde, saatte ve terazide gördüğün rakamlar <b>7 parçalı göstergeyle</b> yazılır. Her parça bir <b>LED’dir</b>. Parçaya İngilizcesiyle <b>segment</b> de denir.</p><p>Parçalar <b>a’dan g’ye</b> adlandırılır. Üstten başlar, saat yönünde döner, ortada biter. Sağ alttaki nokta sekizinci LED’dir.</p>${fig(gosFig(s.h, { ad: 1, tap: 1, aria: `7 parçalı gösterge, ${s.h} parçası yanıyor` }))}<p class="small muted center" style="margin:6px 0">Bir parçaya dokun.</p><p aria-live="polite"><b>${s.h}</b> ${YERI[s.h]} parçadır.</p><h3>Rakamlar</h3>${chips('r', RK.map((_, i) => [String(i), String(i)]), String(s.r))}${fig(gosFig(RK[s.r], { ad: 1, aria: `Gösterge ${s.r} yazıyor` }))}<p aria-live="polite"><b>${s.r}</b> için yanan parçalar: <b>${harfL(RK[s.r])}</b>.</p>`;
    dokun(box, '[data-p7]', (b, t) => { s.h = b.dataset.p7; go(t && `[data-p7="${s.h}"]`); });
    $$('[data-r]', box).forEach((b) => b.addEventListener('click', () => { s.r = +b.dataset.r; go(`[data-r="${s.r}"]`); })); odak(box, f);
  };
  go();
  box.insertAdjacentHTML('afterend', '<div class="tip"><b>En çok ve en az</b><span>8 yazınca <b>7 parça</b> yanar. 1 yazınca yalnız <b>2 parça</b> yanar.</span></div>');
}
function yaz(box) {
  const s = { d: kar([0, 1, 2, 3, 4, 5, 6, 7, 8, 9]), i: 0, y: '', k: 0 };
  const go = (f) => {
    const r = s.d[s.i], ist = [RK[r], S47[r]], tam = ist.some((x) => PR.every((h) => x.includes(h) === s.y.includes(h))), ek = [...RK[r]].filter((h) => !s.y.includes(h)), fz = [...s.y].filter((h) => !RK[r].includes(h));
    box.innerHTML = `<p>Göstergeye <b style="font-size:1.4rem">${r}</b> yaz. Yanması gereken parçalara dokun.</p>${fig(gosFig(s.y, { ad: 1, tap: 1 }))}<button class="btn block" data-n style="margin:10px 0">${s.k && tam ? 'Yeni rakam' : 'Kontrol et'}</button><div aria-live="polite">${s.k ? (tam ? `<div class="note"><b>Doğru</b><span>${r} için yanan parçalar: ${harfL([...s.y].sort().join(''))}.</span></div>` : `<div class="warn"><b>Olmadı</b><span>${ek.length ? `Yanması gereken: <b>${harfL(ek)}</b>. ` : ''}${fz.length ? `Sönmesi gereken: <b>${harfL(fz)}</b>.` : ''}</span></div>`) : ''}</div>`;
    dokun(box, '[data-p7]', (b, t) => { const h = b.dataset.p7; s.y = s.y.includes(h) ? s.y.replace(h, '') : s.y + h; s.k = 0; go(t && `[data-p7="${h}"]`); });
    $('[data-n]', box).addEventListener('click', () => { if (s.k && tam) { s.i = (s.i + 1) % 10; s.y = ''; s.k = 0; } else s.k = 1; go('[data-n]'); }); odak(box, f);
  };
  go();
}
// Ortak anot / katot iç devresi: her parçanın ucundaki değer
const icDevre = (anot, v) => {
  const X = (i) => 34 + i * 42, yk = anot ? 24 : 150, c = anot ? RED : SY;
  return pic(320, 206, `${line(`M${X(0)} ${yk}H${X(6)}`, c, 3.5)}${tw(X(0) - 8, anot ? 13 : 171, anot ? 'Ortak uç: +5 V' : 'Ortak uç: GND', 14, c, 'start')}${PR.map((h, i) => {
    const x = X(i), y = anot ? 52 : 100, yan = v[i] === (anot ? 0 : 1), r = anot ? 0 : 0, ku = anot ? 140 : 24;
    return `${line(anot ? `M${x} 24V${y}M${x} ${y + 18}V86M${x} 112V${ku - 14}` : `M${x} ${ku + 14}V54M${x} 80V${y}M${x} ${y + 18}V150`, yan ? OR : GY, 2.6)}<rect x="${x - 7}" y="${anot ? 86 : 54}" width="14" height="26" rx="3" fill="#fff" stroke="${INK}" stroke-width="2"/>${yan ? `<circle cx="${x}" cy="${y + 9}" r="17" fill="#ff4a3d" opacity=".28"/>` : ''}<path d="M${x - 10} ${y + r}H${x + 10}L${x} ${y + 17}Z" fill="${yan ? '#ff4a3d' : '#fff'}" stroke="${INK}" stroke-width="2"/>${line(`M${x - 10} ${y + 18}H${x + 10}`, INK, 2.6)}<g class="hsw" data-u="${i}" role="button" tabindex="0" aria-pressed="${!!v[i]}" aria-label="${h} ucu ${v[i]}" style="cursor:pointer"><rect x="${x - 21}" y="${ku - 24}" width="42" height="${anot ? 66 : 46}" fill="transparent"/><rect x="${x - 15}" y="${ku - 14}" width="30" height="28" rx="6" fill="${v[i] ? ON : '#fff'}" stroke="${v[i] ? OR : INK}" stroke-width="2.2"/>${tw(x, ku + 6, v[i], 17, INK)}</g>${tw(x, anot ? 176 : 199, h, 16, BL)}`;
  }).join('')}`, `Ortak ${anot ? 'anotlu' : 'katotlu'} göstergenin içi`);
};
function tur(box) {
  const s = { a: 1, v: [0, 0, 0, 0, 1, 1, 1] };
  const go = (f) => {
    const yan = PR.filter((_, i) => s.v[i] === (s.a ? 0 : 1)).join('');
    box.innerHTML = `<p>7 LED’in birer ucu gösterge içinde birleştirilir. Buna <b>ortak uç</b> denir. Hangi uçların birleştiğine göre iki tür vardır.</p>${chips('a', [['1', 'Ortak anot'], ['0', 'Ortak katot']], String(s.a))}<p>${s.a ? 'LED’lerin <b>anotları</b> (+) birleşiktir. Ortak uç <b>+5 V</b>’a bağlanır. Bir parça, öbür ucuna <b>0</b> gelince yanar. Yani parçalar <b>low aktiftir</b>.' : 'LED’lerin <b>katotları</b> (−) birleşiktir. Ortak uç <b>GND</b>’ye bağlanır. Bir parça, öbür ucuna <b>1</b> gelince yanar. Yani parçalar <b>high aktiftir</b>.'}</p>${fig(icDevre(s.a, s.v))}<p class="small muted center" style="margin:6px 0">0 ve 1 kutularına dokun.</p>${fig(gosFig(yan, { ad: 1 }))}<p aria-live="polite">Yanan parçalar: <b>${harfL(yan)}</b>.</p>`;
    $$('[data-a]', box).forEach((b) => b.addEventListener('click', () => { const a = +b.dataset.a; if (a !== s.a) { s.a = a; s.v = s.v.map((x) => 1 - x); } go(`[data-a="${a}"]`); }));
    dokun(box, '[data-u]', (b, t) => { s.v[+b.dataset.u] ^= 1; go(t && `[data-u="${b.dataset.u}"]`); }); odak(box, f);
  };
  go();
  box.insertAdjacentHTML('afterend', '<h3>Türünü nasıl anlarım?</h3><p>Multimetreyi <b>diyot</b> kademesine al. <b>Kırmızı</b> probu ortadaki uca, <b>siyah</b> probu başka bir uca değdir.</p><ul><li>Parça yanıyorsa <b>ortak anotludur</b>.</li><li>Problar yer değiştirince yanıyorsa <b>ortak katotludur</b>.</li></ul><div class="warn"><b>Birbirinin yerine takılmaz</b>Yanlış tür takılırsa LED’ler ters kalır, gösterge hiç yanmaz.</div><div class="note"><b>Hangisini nerede kullanıyoruz?</b><span>7447 entegresi <b>ortak anotlu</b> göstergeyle çalışır. Arduino birimindeki gösterge uygulamasında ise <b>ortak katotlu</b> kullanılır.</span></div>');
}
// Dirençli devre: t = 1 her parçaya ayrı direnç, 0 ortak uca tek direnç. Tel kalınlığı akımı gösterir (5 V, 330 Ω, 2 V'luk LED)
const akim = (t, r) => (t ? 9 : 9 / RK[r].length), mA = (x) => String(Math.round(x * 10) / 10).replace('.', ',');
const dirSema = (t, r) => {
  const X = (i) => 34 + i * 42, I = akim(t, r), top = t ? 9 * RK[r].length : 9, kal = (x) => Math.min(8, 1.8 + x * 0.36), yr = t ? 34 : 64, yl = yr + 16, yk = t ? yl + 58 : yl + 34, yan = (h) => RK[r].includes(h);
  const res = (x, y, w, h) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="3" fill="#fff" stroke="${INK}" stroke-width="2.2"/>`, ok = (x, y) => `<path d="M${x - 6} ${y - 6}L${x + 5} ${y}L${x - 6} ${y + 6}Z" fill="${OR}"/>`;
  const bas = t
    ? `${line(`M12 ${yr}H${X(6)}`, OR, kal(top))}${tw(4, yr - 14, '+5 V', 14, RED, 'start')}${tw(116, yr - 14, 'Her direnç 330 Ω', 13, INK)}${tw(312, yr - 14, `Toplam ${mA(top)} mA`, 14, '#b4560a', 'end')}`
    : `${line(`M12 30H${X(6)}V${yr}H${X(0)}`, OR, kal(9))}${tw(4, 16, '+5 V', 14, RED, 'start')}${ok(66, 30)}${res(100, 22, 46, 16)}${tw(123, 16, '330 Ω', 13, INK)}${tw(312, 16, `Toplam ${mA(top)} mA`, 14, '#b4560a', 'end')}`;
  return pic(320, yk + 72, `${bas}${PR.map((h, i) => {
    const x = X(i), on = yan(h), op = I > 6 ? 1 : I > 3 ? 0.65 : 0.2, c = on ? OR : '#c3cace', w = on ? kal(I) : 2;
    return `${line(`M${x} ${yr}V${yk}`, c, w)}${on ? `<circle cx="${x}" cy="${yl + 9}" r="17" fill="#ff4a3d" opacity="${op * 0.35}"/>` : ''}<path d="M${x - 10} ${yl}H${x + 10}L${x} ${yl + 17}Z" fill="#fff"/><path d="M${x - 10} ${yl}H${x + 10}L${x} ${yl + 17}Z" fill="${on ? '#ff4a3d' : '#fff'}" ${on ? `fill-opacity="${op}"` : ''} stroke="${INK}" stroke-width="2"/>${line(`M${x - 10} ${yl + 18}H${x + 10}`, INK, 2.6)}${t ? res(x - 7, yl + 27, 14, 24) : ''}<rect x="${x - 13}" y="${yk}" width="26" height="24" rx="5" fill="#fff" stroke="${on ? OR : GY}" stroke-width="2"/>${tw(x, yk + 18, on ? 0 : 1, 16, on ? INK : GY)}${tw(x, yk + 42, h, 16, BL)}${tw(x, yk + 63, on ? mA(I) : '–', 15, on ? '#b4560a' : GY)}`;
  }).join('')}`, `${r} yazarken ${t ? 'her parçada ayrı direnç' : 'ortak uçta tek direnç'}. Yanan her parçanın akımı ${mA(I)} mA`);
};
function direnc(box) {
  const s = { t: 1, r: 8 };
  const go = (f) => {
    const G = (r, x) => gos(x, 34, 0.9, RK[r], { op: s.t ? 1 : r === 1 ? 0.72 : 0.22 }), n = RK[s.r].length, I = mA(akim(s.t, s.r));
    box.innerHTML = `<p>Her parça bir LED’dir, akımı sınırlamak için <b>direnç</b> ister. Direnç, her parçaya <b>ayrı</b> takılır. Nedenini iki şemayı karşılaştırarak gör.</p>${chips('t', [['1', '7 ayrı direnç'], ['0', 'Ortak uca tek direnç']], String(s.t))}${chips('r', [['1', '1 yaz'], ['8', '8 yaz']], String(s.r))}${fig(dirSema(s.t, s.r))}<p class="small muted center" style="margin:6px 0">En alttaki sayılar, parçaların akımıdır (mA). Tel kalınsa akım çoktur.</p><div aria-live="polite">${s.t
      ? `<p><b>Akımın yolu:</b> +5 V’tan çıkan akım ${n} kola ayrılır. Her kolda <b>kendi direnci</b> vardır. Kollar birbirini etkilemez, yanan her parçadan <b>${nw(`${I} mA`)}</b> geçer.</p>`
      : `<p><b>Akımın yolu:</b> Bütün akım önce <b>tek dirençten</b> geçer. Direnç toplam akımı ${nw('9 mA’de')} tutar. Bu akım yanan ${n} parçaya bölünür: ${nw(`9 / ${n} ${n === 2 ? '=' : '≈'} <b>${I} mA</b>`)}.</p>`}</div><h3>Göstergede nasıl görünür?</h3>${fig(pic(320, 162, `${G(1, 52)}${G(8, 212)}`, `1 ve 8 rakamları, ${s.t ? 'aynı parlaklıkta' : '8 sönük'}`))}<p>${s.t ? '1 de 8 de <b>aynı parlaklıkta</b> görünür. Rakam değişince parlaklık değişmez.' : '1 daha parlak, 8 <b>sönük</b> görünür. Rakam değiştikçe göstergenin parlaklığı da değişir.'}</p><table class="tbl"><tr><th>Rakam</th><th>Yanan parça</th><th>Bir parçanın akımı</th><th>Toplam</th></tr>${[1, 8].map((r) => `<tr class="${r === s.r ? 'hl' : ''}"><td>${r}</td><td>${RK[r].length}</td><td>${nw(`${mA(akim(s.t, r))} mA`)}</td><td>${nw(`${s.t ? 9 * RK[r].length : 9} mA`)}</td></tr>`).join('')}</table><p class="small muted">5 V besleme, 330 Ω direnç, 2 V’luk LED için yaklaşık değerler. Şema ortak anotlu gösterge içindir.</p>`;
    ['t', 'r'].forEach((k) => $$(`[data-${k}]`, box).forEach((b) => b.addEventListener('click', () => { s[k] = +b.dataset[k]; go(`[data-${k}="${s[k]}"]`); }))); odak(box, f);
  };
  go();
  box.insertAdjacentHTML('afterend', '<div class="warn"><b>Dirençsiz bağlama</b>Dirençsiz parçadan fazla akım geçer. Hem gösterge hem onu süren entegre bozulur.</div>');
}
const uclar = (r, a, S = RK) => PR.map((h) => (S[r].includes(h) ? (a ? 0 : 1) : a ? 1 : 0)).join(' ');
const yNext = deckOf(() => [
  ...kar([0, 2, 3, 5, 6, 9]).slice(0, 3).map((r) => () => ['Göstergede hangi rakam yazıyor?', String(r), kar([0, 1, 2, 3, 4, 5, 6, 7, 8, 9].filter((x) => x !== r)).slice(0, 3).map(String), `Yanan parçalar: ${harfL(RK[r])}.`, gosFig(RK[r])]),
  ...kar([0, 2, 3, 4, 5, 7]).slice(0, 3).map((r) => () => [`<b>${r}</b> yazmak için hangi parçalar yanar?`, harfL(RK[r]), kar(RK.filter((x) => x !== RK[r])).slice(0, 3).map(harfL), `${r}: ${harfL(RK[r])}.`]),
  ...kar(PR).slice(0, 2).map((h) => () => ['Yanan parçanın adı nedir?', h, kar(PR.filter((x) => x !== h)).slice(0, 3), 'a üstte başlar, saat yönünde döner. g ortadadır.', gosFig(h)]),
  () => { const r = pick([1, 2, 3, 4, 7]); return [`Ortak <b>anotlu</b> göstergede <b>${r}</b> yazacaksın. a b c d e f g uçlarına ne verilir?`, uclar(r, 1), [uclar(r, 0), uclar(8, 1), uclar(r === 7 ? 5 : r + 1, 1)], 'Ortak anotta parça 0 ile yanar.']; },
  () => { const r = pick([2, 3, 4, 5, 7]); return [`Ortak <b>katotlu</b> göstergede <b>${r}</b> yazacaksın. a b c d e f g uçlarına ne verilir?`, uclar(r, 0), [uclar(r, 1), uclar(8, 0), uclar(r === 7 ? 4 : r + 1, 0)], 'Ortak katotta parça 1 ile yanar.']; },
  () => ['Ortak anotlu göstergenin ortak ucu nereye bağlanır?', '+5 V', ['GND', 'a parçasına', 'Boş bırakılır'], 'Anot LED’in artı ucudur.'],
  () => ['Neden her parçaya ayrı direnç takılır?', 'Rakam değişse de parlaklık aynı kalsın diye', ['Gösterge daha hızlı yansın diye', 'Rakamlar daha büyük görünsün diye', 'Ortak uç boşta kalsın diye'], 'Tek dirençte akım yanan parçalara bölünür.'],
  () => ['8 yazarken bütün parçalar yanıyor. Kaç parça vardır?', '7', ['6', '8', '10'], 'a, b, c, d, e, f, g.'],
]);
export const YEDI_TOPIC = {
  id: 'yedi-parca', title: '7 Parçalı Gösterge', short: 'a–g parçaları, ortak anot ve katot, dirençler',
  html: tabs([['yap', 'Yapısı'], ['yaz', 'Yaz'], ['tur', 'Türleri'], ['dir', 'Direnç'], ['orn', 'Örnek'], ['soru', 'Alıştırma']], 'yp'),
  mount: (el) => {
    yapi($('#ypyap', el)); yaz($('#ypyaz', el)); tur($('#yptur', el)); direnc($('#ypdir', el));
    example($('#yporn', el), { r: 3, a: 1 }, () => ({ r: rnd(0, 9), a: rnd(0, 1) }), (r, o) => `<p>Ortak <b>${r.a ? 'anotlu' : 'katotlu'}</b> göstergede <b>${r.r}</b> yazılacak. Her parçanın ucuna 0 mı 1 mi verilir?</p>${fig(gosFig(o ? RK[r.r] : '', { ad: 1 }))}${o ? `<table class="tbl"><tr>${PR.map((h) => `<th>${h}</th>`).join('')}</tr><tr>${uclar(r.r, r.a).split(' ').map((x) => `<td><b>${x}</b></td>`).join('')}</tr></table><p>Yanan parçalar ${harfL(RK[r.r])}. ${r.a ? 'Ortak anotta yanan parçaya <b>0</b> verilir.' : 'Ortak katotta yanan parçaya <b>1</b> verilir.'}</p>` : ''}`);
    mountMcq($('#ypsoru', el), yNext); mountTabs(el);
  },
};

/* ===================== 7447 ===================== */
export const B47 = { 1: 'B', 2: 'C', 3: 'LT', 4: 'BI', 5: 'RBI', 6: 'D', 7: 'A', 8: 'GND', 9: 'e', 10: 'd', 11: 'c', 12: 'b', 13: 'a', 14: 'g', 15: 'f', 16: '+5 V' };
const GP = { 1: 'e', 2: 'd', 3: 'ort', 4: 'c', 5: 'nok', 6: 'b', 7: 'a', 8: 'ort', 9: 'f', 10: 'g' };   // göstergenin bacakları
const bacNo = (T, x) => +Object.keys(T).find((k) => T[k] === x);
const GIR = [['8', 'D'], ['4', 'C'], ['2', 'B'], ['1', 'A']];
// Blok şema. o.n: giriş sayısı değeri (yoksa yazılmaz), o.lt: lamba testi, o.tap, o.no: bacak numaraları ve dirençler, o.giz: gösterge boş
export function blok(o = {}) {
  const v = o.n === undefined ? null : iki(o.n), yan = o.n === undefined ? '' : o.lt ? 'abcdefg' : S47[o.n], Y = (i) => 32 + i * 20;
  const g = GIR.map(([d, h], i) => { const y = 32 + i * 44, b = v ? +v[i] : 0; return `${line(`M${v ? 58 : 34} ${y}H92`, v ? (b ? OR : GY) : INK, 3)}<g ${o.tap ? `class="hsw" data-in="${i}" role="button" tabindex="0" aria-pressed="${!!b}" aria-label="${d} anahtarı, ${b}"` : ''} style="${o.tap ? 'cursor:pointer' : ''}"><rect x="2" y="${y - 21}" width="${v ? 60 : 32}" height="42" fill="transparent"/><rect x="4" y="${y - 17}" width="${v ? 54 : 30}" height="34" rx="7" fill="${b ? ON : '#fff'}" stroke="${b ? OR : INK}" stroke-width="2.4"/>${tw(19, y + 6, d, 18, BL)}${v ? tw(43, y + 6, b, 18, INK) : ''}</g>${tw(102, y + 5, h, 14, INK)}${o.no ? tw(86, y - 6, bacNo(B47, h), 12, GR, 'end') : ''}`; }).join('');
  const c = PR.map((h, i) => { const y = Y(i), on = yan.includes(h); return `${line(`M152 ${y}H230`, v ? (on ? OR : GY) : INK, 3)}${tw(142, y + 5, h, 14, INK)}${o.no ? `<rect x="180" y="${y - 6}" width="24" height="12" rx="2" fill="#fff" stroke="${INK}" stroke-width="2"/>${tw(156, y - 4, bacNo(B47, h), 11, GR, 'start')}${tw(219, y - 4, bacNo(GP, h), 11, GR, 'end')}` : v ? `<rect x="178" y="${y - 8.5}" width="20" height="17" rx="4" fill="#fff" stroke="${on ? OR : GY}" stroke-width="2"/>${tw(188, y + 5.5, on ? 0 : 1, 15, INK)}` : ''}`; }).join('');
  return pic(320, 200, `${g}${c}<rect x="92" y="8" width="60" height="182" rx="6" fill="none" stroke="${INK}" stroke-width="3"/><g transform="translate(122 99) rotate(-90)">${tw(0, 5, '7447', 17, INK)}</g>${gos(246, 47, 0.9, yan)}${o.no ? `${tw(268, 182, 'Ortak uç: +5 V', 12, RED)}` : ''}`, o.ad || (v ? `7447 girişi ${v}, gösterge ${o.lt ? 8 : o.n}` : '7447 ve gösterge şeması'));
}
// 16 bacaklı entegre, üstten görünüş
const ic16 = (vur = []) => { const X = (p) => (p <= 8 ? 29 + (p - 1) * 37.5 : 29 + (16 - p) * 37.5); return pic(320, 196, `<rect x="8" y="58" width="304" height="80" rx="6" fill="#eef0ee" stroke="${INK}" stroke-width="3"/><path d="M8 85A13 13 0 0 1 8 111" fill="#c9d0d4" stroke="${INK}" stroke-width="2.5"/>${tw(160, 104, '7447', 20, INK)}${Object.entries(B47).map(([p, h]) => { const x = X(+p), a = p <= 8, on = vur.includes(+p); return `<rect x="${x - 11}" y="${a ? 138 : 36}" width="22" height="22" fill="${on ? OR : '#c9d0d4'}" stroke="${INK}" stroke-width="1.6"/>${tw(x, a ? 154 : 52, p, 13, on ? '#fff' : INK)}${tw(x, a ? 180 : 27, h, 14, on ? '#b4560a' : INK)}`; }).join('')}`, '7447 entegresi, bacakları'); };
// Göstergenin bacakları, önden
const gosBac = () => pic(200, 208, `${gos(64, 54, 0.92, '', { ad: 1 })}${[10, 9, 8, 7, 6, 1, 2, 3, 4, 5].map((p, i) => { const x = 56 + (i % 5) * 20, u = i < 5, t = GP[p]; return `<rect x="${x - 6}" y="${u ? 22 : 165}" width="12" height="13" fill="#c9d0d4" stroke="${INK}" stroke-width="1.3"/>${tw(x, u ? 16 : 192, p, 13, GR)}${tw(x, u ? 32.5 : 175.5, t === 'ort' ? '+' : t === 'nok' ? '.' : t, 11, t === 'ort' ? RED : INK)}`; }).join('')}`, 'Göstergenin 10 bacağı, önden görünüş');

function nedenK(box) {
  box.innerHTML = `<p>Göstergeyi doğrudan sürmek için <b>7 anahtar</b> gerekir. Her rakamda hangi parçaların yanacağını da aklında tutman gerekir.</p><p><b>Kod çözücü</b> bu işi üstlenir. Ona yalnız <b>4 bitlik</b> sayıyı verirsin. Hangi parçaların yanacağına entegre karar verir.</p>${fig(blok())}<h3>BCD nedir?</h3><p>Onluk sayının <b>her rakamı</b> ayrı ayrı 4 bitle yazılırsa buna <b>BCD</b> (ikilik kodlanmış onluk) denir. Her rakam için bir gösterge ve bir kod çözücü kullanılır.</p>${rows([['47 sayısı', '4 ve 7'], ['4', '0100'], ['7', '0111'], ['BCD', '0100 0111', 1]])}<div class="note"><b>İkilikten farkı</b><span>47’nin ikilik yazılışı <b>101111</b>’dir. BCD’de sayı bütün olarak değil, rakam rakam çevrilir.</span></div><h3>Tanıyacağımız entegre</h3><p><b>7447</b>, BCD girişli bir kod çözücüdür. Çıkışları <b>low aktiftir</b>: yakacağı parçaya 0 verir. Bu yüzden <b>ortak anotlu</b> göstergeyle kullanılır.</p>`;
}
function dene(box) {
  const s = { n: 3, lt: 0 };
  const go = (f) => {
    const yan = s.lt ? 'abcdefg' : S47[s.n];
    box.innerHTML = `<p>Girişlere dokun, sayıyı değiştir. Girişlerin değerleri <b>8, 4, 2, 1</b>’dir.</p>${fig(blok({ n: s.n, lt: s.lt, tap: 1 }))}<div aria-live="polite"><p>${s.lt ? '<b>Lamba testi:</b> LT bacağı 0 yapılınca girişler ne olursa olsun bütün parçalar yanar. Yanmayan parça varsa bağlantısı ya da LED’i bozuktur.' : `Giriş <b>${iki(s.n)}</b> = ${s.n}. ${s.n < 10 ? `Göstergede <b>${s.n}</b> yazar. 0 olan çıkışlar: <b>${harfL(yan)}</b>.` : s.n === 15 ? '15 verilince gösterge <b>söner</b>.' : 'Tek rakam 9’a kadardır. 10’dan sonra <b>anlamsız şekiller</b> çıkar.'}`}</p>${!s.lt && (s.n === 6 || s.n === 9) ? `<div class="note"><b>Arıza değil</b><span>7447, ${s.n === 6 ? '6’yı <b>üst çizgisiz</b>' : '9’u <b>alt çizgisiz</b>'} yazar.</span></div>` : ''}</div><button class="btn ghost block" data-l aria-pressed="${!!s.lt}">${s.lt ? 'Lamba testini kapat (LT = 1)' : 'Lamba testi yap (LT = 0)'}</button>`;
    dokun(box, '[data-in]', (b, t) => { s.n ^= 8 >> +b.dataset.in; go(t && `[data-in="${b.dataset.in}"]`); });
    $('[data-l]', box).addEventListener('click', () => { s.lt ^= 1; go('[data-l]'); }); odak(box, f);
  };
  go();
}
const BG = {
  gir: ['Girişler', [6, 2, 1, 7], 'Sayı bu dört bacağa verilir. <b>Sıraları karışıktır</b>, numarasına bakarak bağla.', [['D (8)', '6. bacak'], ['C (4)', '2. bacak'], ['B (2)', '1. bacak'], ['A (1)', '7. bacak']]],
  cik: ['Çıkışlar', [13, 12, 11, 10, 9, 15, 14], 'Her çıkış, <b>330 Ω dirençten</b> geçip göstergenin aynı harfli parçasına gider.', PR.map((h) => [h, `${bacNo(B47, h)}. bacak`])],
  bes: ['Besleme', [16, 8], 'Entegre 16 bacaklıdır. Besleme bacakları 14 bacaklılardan <b>farklıdır</b>.', [['+5 V', '16. bacak'], ['GND', '8. bacak']]],
  kon: ['Kontrol', [3, 4, 5], 'Normal çalışmada LT ve RBI <b>+5 V</b>’a bağlanır, BI boş bırakılır.', [['LT', '3. bacak. 0 olunca bütün parçalar yanar'], ['BI', '4. bacak. 0 olunca gösterge söner'], ['RBI', '5. bacak. 0 olunca “0” rakamı yazılmaz']]],
};
function bacak(box) {
  const s = { g: 'gir' };
  const go = (f) => {
    const [, b, d, l] = BG[s.g];
    box.innerHTML = `${chips('g', Object.entries(BG).map(([k, x]) => [k, x[0]]), s.g)}${fig(ic16(b))}<div aria-live="polite"><p>${d}</p>${rows(l)}</div>`;
    $$('[data-g]', box).forEach((x) => x.addEventListener('click', () => { s.g = x.dataset.g; go(`[data-g="${s.g}"]`); })); odak(box, f);
  };
  go();
  box.insertAdjacentHTML('afterend', `<h3>Göstergenin bacakları</h3>${fig(gosBac())}<p>Göstergeye önden bakarken sol alttaki bacak 1’dir. Altta sağa, üstte sola doğru sayılır. <b>3.</b> ve <b>8.</b> bacak ortak uçtur, içeride birbirine bağlıdır.</p><div class="warn"><b>Kataloğuna bak</b>Bu sıra en yaygın 10 bacaklı tip içindir. Senin göstergende farklı olabilir. Emin değilsen diyot kademesiyle uçları tek tek dene.</div>`);
}
const E_ON = [0, 2, 6, 8], E_X = [10, 11, 12, 13, 14, 15], E_G = coz(E_ON, E_X, 4), dT = (g) => terim(g, 4, 'DCBA');
function icinde(box) {
  const s = { k: 0 };
  const go = (f) => {
    const k = s.k, g = E_G[k - 2], son = k === 4, H = harita(4, { on: E_ON, dc: E_X, hf: 'DCBA', g: E_G.slice(0, Math.max(0, k - 1)), ad: 'e parçasının Karnaugh haritası' });
    box.innerHTML = `<p>7447’nin içinde her parça için ayrı bir <b>lojik devre</b> vardır. <b>e</b> parçasının devresini Karnaugh haritasıyla birlikte bulalım.</p>${k ? fig(H) : fig(gosFig('e', { ad: 1 }))}<button class="btn block" data-n style="margin:10px 0">${son ? 'Baştan başla' : 'Sonraki adım'}</button><div aria-live="polite">${[
      `<p><b>1. adım: Rakamları bul.</b> e parçası hangi rakamlarda yanar?</p><table class="tbl"><tr><th>Rakam</th><th>D C B A</th><th>e yanar mı?</th></tr>${RK.map((x, i) => `<tr class="${x.includes('e') ? 'hl' : ''}"><td>${i}</td><td>${[...iki(i)].join(' ')}</td><td>${x.includes('e') ? 'Yanar (1)' : 'Yanmaz (0)'}</td></tr>`).join('')}</table>`,
      '<p><b>2. adım: Haritaya geçir.</b> 0, 2, 6 ve 8’in kutusuna 1 yazılır. 10 ile 15 arası <b>hiç gelmediği</b> için o kutulara <b>X</b> yazılır.</p>',
      ...E_G.map((x, i) => `<p><b>${i + 3}. adım: ${i + 1}. grup.</b> X’ler sayesinde ${i ? '6’daki 1 de dörtlü gruba girer' : 'dörtlü grup yapılır'}. Bu grubun ifadesi <b>${dT(x)}</b> olur.</p>`),
      `<p><b>5. adım: Topla.</b></p><p class="center" style="font-size:1.25rem;font-weight:800">e = ${E_G.map(dT).join(' + ')}</p><p>On satırlık tablo iki kısa terime indi. Öbür altı parça için de aynı iş yapılır.</p><div class="note"><b>Çıkış neden ters?</b><span>Haritada 1, “parça yansın” demektir. 7447’nin çıkışı low aktif olduğu için sonuç en sonda <b>terslenir</b>, yanan parçaya 0 gider.</span></div>`,
    ][k]}</div>`;
    $('[data-n]', box).addEventListener('click', () => { s.k = son ? 0 : k + 1; go('[data-n]'); }); odak(box, f);
  };
  go();
}
const bcd = (n) => [...String(n)].map((x) => iki(+x)).join(' ');
const kNext = deckOf(() => [
  ...kar([1, 2, 3, 4, 5, 7, 8]).slice(0, 3).map((r) => () => [`7447’nin D C B A girişlerine <b>${iki(r)}</b> verildi. Göstergede ne yazar?`, String(r), kar([0, 1, 2, 3, 4, 5, 7, 8, 9].filter((x) => x !== r)).slice(0, 3).map(String), `${iki(r)} = ${r}.`]),
  ...kar([0, 1, 2, 3, 4, 7]).slice(0, 2).map((r) => () => [`Göstergede <b>${r}</b> yazıyor. 7447’nin hangi çıkışları 0’dır?`, harfL(S47[r]), kar(S47.slice(0, 10).filter((x) => x !== S47[r])).slice(0, 3).map(harfL), 'Çıkışlar low aktiftir, yanan parçanın çıkışı 0’dır.', gosFig(S47[r])]),
  ...Array(2).fill(0).map(() => () => { const n = pick([12, 25, 38, 46, 59, 63, 74, 81, 97]), d = bcd(n), t = +[...String(n)].reverse().join(''); return [`<b>${n}</b> sayısının BCD yazılışı hangisidir?`, d, [bcd(t), bcd(n + 1), bcd(n - 1)], 'Her rakam ayrı ayrı 4 bitle yazılır.']; }),
  ...kar(PR).slice(0, 2).map((h) => () => { const b = bacNo(B47, h); return [`7447’nin <b>${h}</b> çıkışı hangi bacaktadır?`, String(b), kar([9, 10, 11, 12, 13, 14, 15].filter((x) => x !== b)).slice(0, 3).map(String), 'Çıkışlar 9 ile 15 arasındadır: e, d, c, b, a, g, f.', ic16()]; }),
  () => ['7447 hangi göstergeyle kullanılır?', 'Ortak anotlu', ['Ortak katotlu', 'İkisiyle de', 'Yalnız LCD ile'], 'Çıkışları low aktiftir, parçayı 0 ile yakar.'],
  () => ['7447’de lamba testi nasıl yapılır?', 'LT bacağı GND’ye bağlanır', ['BI bacağı GND’ye bağlanır', 'Bütün girişler 1 yapılır', '16. bacak boş bırakılır'], 'LT = 0 olunca bütün parçalar yanar.'],
  () => ['7447’nin besleme bacakları hangileridir?', '16: +5 V, 8: GND', ['14: +5 V, 7: GND', '8: +5 V, 16: GND', '1: +5 V, 9: GND'], '16 bacaklı entegredir.', ic16()],
  () => ['Kod çözücünün işi nedir?', '4 bitlik sayıya göre parçaları seçmek', ['Göstergeyi beslemek', 'Sayıları toplamak', 'Direncin yerini tutmak'], 'Hangi parçaların yanacağına entegre karar verir.'],
  () => ['Gösterge 6’yı üst çizgisi olmadan yazıyor. Neden?', '7447 6’yı böyle yazar', ['a parçası yanmış', 'Direnç çok büyük', 'Gösterge ters takılmış'], '6 üst çizgisiz, 9 alt çizgisiz yazılır.', gosFig(S47[6])],
]);
export const KOD_TOPIC = {
  id: 'kod-cozucu', title: 'Kod Çözücü: 7447', short: 'BCD girişinden rakama, bacaklar, lamba testi',
  html: tabs([['ned', 'Neden'], ['den', 'Dene'], ['bac', 'Bacaklar'], ['ici', 'İçi'], ['orn', 'Örnek'], ['soru', 'Alıştırma']], 'kc'),
  mount: (el) => {
    nedenK($('#kcned', el)); dene($('#kcden', el)); bacak($('#kcbac', el)); icinde($('#kcici', el));
    example($('#kcorn', el), { k: 'r', r: 5 }, () => (Math.random() < 0.6 ? { k: 'r', r: rnd(0, 9) } : { k: 'b', n: rnd(10, 99) }), (r, o) => (r.k === 'r' ? `<p>Göstergede <b>${r.r}</b> yazması için 7447’nin girişlerine ne verilir? Hangi çıkışlar 0 olur?</p>${o ? `${fig(blok({ n: r.r }))}${rows([['D C B A', [...iki(r.r)].join(' ')], ['0 olan çıkışlar', harfL(S47[r.r]), 1]])}` : fig(blok())}` : `<p><b>${r.n}</b> sayısını BCD olarak yaz.</p>${o ? rows([...[...String(r.n)].map((x, i) => [`${i ? 'Birler' : 'Onlar'}: ${x}`, iki(+x)]), ['BCD', bcd(r.n), 1]]) : ''}`));
    mountMcq($('#kcsoru', el), kNext); mountTabs(el);
  },
};

/* ===================== Uygulama 13'ün tahtası ===================== */
const PB = 14, BX = (c) => 24 + (c - 0.5) * PB, NB = 35;
const RY = { 'ust+': 26, 'ust-': 40, a: 66, b: 82, c: 98, d: 114, e: 130, f: 178, g: 194, h: 210, i: 226, j: 242, 'alt+': 268, 'alt-': 282 };
const IC0 = 19, G0 = 31;                                     // entegrenin ve göstergenin ilk sütunu
const RENK = { a: '#1565c0', b: '#2e7d32', f: '#7b1fa2', g: '#b28704', c: '#00838f', d: '#e0591f', e: '#ad1457', 8: '#1565c0', 4: '#b28704', 2: '#7b1fa2', 1: '#2e7d32' };
const AN = { 8: 1, 4: 5, 2: 9, 1: 13 };                      // anahtarların ilk sütunu
// s: 0 entegre ve gösterge, 1 besleme, 2 LT ve RBI, 3 a b f g, 4 c d e, 5 anahtarlar, 6 girişler. r: dirençli bağlantı, rb: gövdenin yeri
export const PAR13 = (() => {
  const P = [], w = (s, id, a, b, c, via, rb) => P.push({ s, id, a, b, c, via, rb });
  w(1, 'v', 'a19', 'ust+19', RED); w(1, 'g', 'j26', 'alt-26', SY); w(1, 'ort', 'j33', 'alt+33', RED);
  w(2, 'LT', 'g21', 'alt+21', RED); w(2, 'RBI', 'g23', 'alt+23', RED);
  Object.entries(AN).forEach(([h, b]) => { w(5, `${h}+`, `j${b}`, `alt+${b}`, RED); w(5, `${h}-`, `j${b + 2}`, `alt-${b + 2}`, SY); });
  [['2', 'g19', 126, 18], ['4', 'h20', 138, 17.3], ['8', 'i24', 150, 16.6], ['1', 'j25', 162, 15.9]].forEach(([h, son, y, k]) => w(6, h, `f${AN[h] + 1}`, son, RENK[h], [[AN[h] + 1, y], [k, y], [k, son[0]]]));
  [['b', 'a23', 58, 'a35'], ['a', 'b22', 74, 'b34'], ['f', 'c20', 90, 'b32'], ['g', 'c21', 106, 'c31']].forEach(([h, a, y, b]) => w(3, h, a, b, RENK[h], [[+a.slice(1), y], [+b.slice(1), y]], [28.3, y]));
  w(4, 'e', 'd26', 'i31', RENK.e, [[29.8, 'd'], [29.8, 'i']], [29.8, 160, 1]);
  w(4, 'c', 'd24', 'i34', RENK.c, [[24, 119.8], [28.7, 119.8], [28.7, 234], [34, 234]], [28.7, 160, 1]);
  w(4, 'd', 'd25', 'j32', RENK.d, [[25, 125], [27.6, 125], [27.6, 'j']], [27.6, 160, 1]);
  return P;
})();
// Tahtanın elektriksel çözümü: anahtar değerlerinden yanan parçalar (delikler izlenir)
export function coz13(n, o = {}) {
  const P = o.P || PAR13, u = {}, bul = (x) => { while (u[x] !== undefined && u[x] !== x) x = u[x]; return x; }, bir = (a, b) => { a = bul(a); b = bul(b); if (a !== b) u[a] = b; };
  const D = (h) => (/^(ust|alt)/.test(h) ? h.slice(3, 4) : `${'abcde'.includes(h[0]) ? 'u' : 'd'}${h.slice(1)}`);
  P.forEach((q) => { if (o.lt && q.id === 'LT') bir(D(q.a), '-'); else if (!q.rb) bir(D(q.a), D(q.b)); });
  Object.entries(AN).forEach(([h, b]) => bir(`d${b + 1}`, `d${n & +h ? b : b + 2}`));
  const N = (p) => bul(p <= 8 ? `d${IC0 + p - 1}` : `u${IC0 + 16 - p}`), V = (x) => (x === bul('+') ? 1 : x === bul('-') ? 0 : undefined);
  if (bul('+') === bul('-')) return 'kısa';
  if (V(N(16)) !== 1 || V(N(8)) !== 0) return 'besleme yok';
  const say = GIR.reduce((t, [d, h]) => t + (V(N(bacNo(B47, h))) ? +d : 0), 0), yan = V(N(3)) === 0 ? 'abcdefg' : S47[say];
  if (GIR.some(([, h]) => V(N(bacNo(B47, h))) === undefined)) return 'giriş boş';
  // direnç üzerinden: çıkış bacağı -> gösterge bacağı
  const G = (p) => bul(p <= 5 ? `d${G0 + p - 1}` : `u${G0 + 10 - p}`), ort = [3, 8].some((p) => V(G(p)) === 1);
  return PR.filter((h) => ort && P.some((q) => q.rb && bul(D(q.b)) === G(bacNo(GP, h)) && PR.some((c) => yan.includes(c) && N(bacNo(B47, c)) === bul(D(q.a))))).join('');
}
// Kullanılan delikler (aynı deliğe iki uç gelmemeli)
export const delik13 = () => [...PAR13.flatMap((q) => [q.a, q.b]), ...Object.values(AN).flatMap((b) => [0, 1, 2].map((k) => `h${b + k}`)), ...Array.from({ length: 8 }, (_, i) => [`e${IC0 + i}`, `f${IC0 + i}`]).flat(), ...Array.from({ length: 5 }, (_, i) => [`d${G0 + i}`, `h${G0 + i}`]).flat(), 'ust+21', 'ust-22', 'ust+35', 'ust-35', 'alt+35', 'alt-35'];
const koyu = (c, w) => `stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" fill="none"`;
// i0..i arası yeni takılanlar parlar, öncekiler soluklaşır. yan: 'sol' | 'sag', lt: LT kablosu GND'de
export function tahta13(i = 9, o = {}) {
  const i0 = o.i0 ?? i, yeni = (s) => s >= i0 && s <= i, sag = o.yan === 'sag', vx = sag ? 256 : 0, vw = sag ? 288 : 392;
  let s = '<rect width="546" height="298" rx="9" fill="#fff"/><rect x="2" y="14" width="542" height="282" rx="9" fill="#f7f4ec" stroke="#cfc8b8" stroke-width="1.5"/><rect x="3" y="146" width="540" height="16" fill="#e2dccd"/>';
  s += [['ust+', RED], ['ust-', '#1565c0'], ['alt+', RED], ['alt-', '#1565c0']].map(([r, c]) => `<path d="M22 ${RY[r] + (r[3] === '+' ? -7 : 7)}H516" stroke="${c}" stroke-width="1.3"/>${tw(12, RY[r] + 5, r[3] === '+' ? '+' : '−', 14, c)}`).join('');
  for (let c = 1; c <= NB; c++) for (const r in RY) if ((r.length < 2 || c % 6) && !(sag && c < 18)) s += `<rect x="${BX(c) - 2.2}" y="${RY[r] - 2.2}" width="4.4" height="4.4" rx="1" fill="#77736a"/>`;
  s += [...'abcdefghij'].map((r) => tw(sag ? 262 : 12, RY[r] + 3.5, r, 10, '#6b665b')).join('');
  const nok = (h) => { const m = h.match(/^(ust[+-]|alt[+-]|[a-j])(\d+)$/); return [BX(+m[2]), RY[m[1]]]; };
  const yol = (N) => N.map(([x, y], k) => { if (!k) return `M${x} ${y}`; if (k === N.length - 1) return `L${x} ${y}`; const kk = ([a, b]) => { const L = Math.hypot(a - x, b - y) || 1, t = Math.min(4, L / 2); return `${x + ((a - x) / L) * t} ${y + ((b - y) / L) * t}`; }; return `L${kk(N[k - 1])}Q${x} ${y} ${kk(N[k + 1])}`; }).join('');
  if (i >= 1) {
    const h1 = (a, b, x, c) => { const d = `M${BX(35)} ${RY[a]}H${x}V${RY[b]}H${BX(35)}`; return `${yeni(1) ? `<path d="${d}" ${koyu('#ffd54a', 8)} opacity=".75"/>` : ''}<path d="${d}" ${koyu(c, 3)}/>`; };
    s += h1('ust+', 'alt+', 527, RED) + h1('ust-', 'alt-', 535, SY) + [[21, 'ust+', RED], [22, 'ust-', SY]].map(([c, r, k]) => `<path d="M${BX(c)} 5V${RY[r]}" ${koyu(k, 3.2)}/><circle cx="${BX(c)}" cy="${RY[r]}" r="2.8" fill="${k}"/>`).join('') + tw(BX(21) - 6, 12, '+5 V', 12, RED, 'end') + tw(BX(22) + 6, 12, 'GND', 12, SY, 'start');
  }
  // Entegre
  const x0 = BX(IC0) - 7, x1 = BX(IC0 + 7) + 7;
  s += `${yeni(0) ? `<rect x="${x0 - 3}" y="133" width="${x1 - x0 + 6}" height="42" rx="5" fill="#ffd54a"/>` : ''}${Array.from({ length: 8 }, (_, k) => `<rect x="${BX(IC0 + k) - 2.6}" y="127" width="5.2" height="11" fill="#b8c0c5" stroke="#6f7a80" stroke-width=".7"/><rect x="${BX(IC0 + k) - 2.6}" y="170" width="5.2" height="11" fill="#b8c0c5" stroke="#6f7a80" stroke-width=".7"/>`).join('')}<rect x="${x0}" y="136" width="${x1 - x0}" height="36" rx="2.5" fill="#2b3035"/><path d="M${x0} 149A5 5 0 0 1 ${x0} 159Z" fill="#8f999f"/>${tw((x0 + x1) / 2, 157.5, '7447', 10, '#ffd98a')}${Array.from({ length: 8 }, (_, k) => tw(BX(IC0 + k), 146, 16 - k, 9.5, '#fff') + tw(BX(IC0 + k), 169.5, k + 1, 9.5, '#fff')).join('')}`;
  // Gösterge
  const g0 = BX(G0) - 9, gw = 4 * PB + 18;
  s += `${yeni(0) ? `<rect x="${g0 - 3}" y="116" width="${gw + 6}" height="92" rx="6" fill="#ffd54a"/>` : ''}${Array.from({ length: 5 }, (_, k) => `<rect x="${BX(G0 + k) - 2.4}" y="112" width="4.8" height="12" fill="#b8c0c5" stroke="#6f7a80" stroke-width=".6"/><rect x="${BX(G0 + k) - 2.4}" y="200" width="4.8" height="12" fill="#b8c0c5" stroke="#6f7a80" stroke-width=".6"/>`).join('')}<rect x="${g0}" y="119" width="${gw}" height="86" rx="4" fill="#22292e"/>${gos(g0 + gw / 2 - 14, 138, 0.48, '', { govde: 0 })}${[10, 9, 8, 7, 6].map((p, k) => tw(BX(G0 + k), 129, GP[p] === 'ort' ? '+' : GP[p], 10, GP[p] === 'ort' ? '#ff8a80' : '#fff')).join('')}${[1, 2, 3, 4, 5].map((p, k) => tw(BX(G0 + k), 202, GP[p] === 'ort' ? '+' : GP[p] === 'nok' ? '.' : GP[p], 10, GP[p] === 'ort' ? '#ff8a80' : '#fff')).join('')}`;
  // Anahtarlar
  if (i >= 5) s += Object.entries(AN).map(([h, b]) => { const x = BX(b) - 7, w = 2 * PB + 14; return `${yeni(5) ? `<rect x="${x - 3}" y="193" width="${w + 6}" height="34" rx="6" fill="#ffd54a"/>` : ''}<rect x="${x}" y="196" width="${w}" height="28" rx="4" fill="#3d464c" stroke="#20262a"/><rect x="${x + w / 2}" y="198" width="${w / 2 - 2}" height="24" rx="3" fill="#fff"/>${tw(x + w * 0.74, 215, h, 14, RENK[h])}`; }).join('');
  const bant = ['#ef6c00', '#ef6c00', '#6d3b1d', '#c9a227'];
  s += PAR13.filter((q) => q.s <= i).map((q) => {
    const lt = o.lt && q.id === 'LT', [a, b] = [q.a, lt ? 'alt-21' : q.b], N = [nok(a), ...(q.via || []).map(([c, r]) => [BX(c), RY[r] ?? r]), nok(b)].filter(([x, y], k, L) => !k || Math.hypot(x - L[k - 1][0], y - L[k - 1][1]) > 0.5), d = yol(N), y1 = yeni(q.s) || lt, c = lt ? SY : q.c;
    let r = '';
    if (q.rb) { const [cx, cy, dik] = [BX(q.rb[0]), q.rb[1], q.rb[2]]; r = `<g transform="translate(${cx} ${cy})${dik ? ' rotate(90)' : ''}"><rect x="-13" y="-5" width="26" height="10" rx="4" fill="#e3c48f" stroke="#8a6d3b" stroke-width=".8"/>${bant.map((k, j) => `<rect x="${-9.5 + j * 5 + (j > 2 ? 1 : 0)}" y="-5" width="2.4" height="10" fill="${k}"/>`).join('')}</g><g><rect x="${dik ? cx - 5.5 : cx + 17}" y="${dik ? cy + 17 : cy - 6}" width="11" height="12" rx="3" fill="#fff" stroke="${q.c}" stroke-width="1"/>${tw(dik ? cx : cx + 22.5, dik ? cy + 26.4 : cy + 3.4, q.id, 10, q.c)}</g>`; }
    return `<g ${!y1 && (q.rb || q.s === 6) && i > q.s ? 'opacity=".32"' : ''}>${y1 ? `<path d="${d}" ${koyu('#ffd54a', 8.5)} opacity=".7"/>` : ''}<path d="${d}" ${koyu('#fff', 4.8)}/><path d="${d}" ${koyu(c, 3.2)}/>${[N[0], N.at(-1)].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.8" fill="${c}" stroke="#fff" stroke-width=".7"/>`).join('')}${r}</g>`;
  }).join('');
  return `<svg class="fy-bb" viewBox="${vx} 0 ${vw} 298" role="img" aria-label="${o.ad || '7447 ve gösterge, breadboard'}">${s}</svg>`;
}
export const gosBacFig = gosBac;
