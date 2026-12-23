// 5.3 Priz tesisatı, 5.4 Sayaçtan prize
import { $, $$, shuffle } from './util.js';
import { svg, mountTabs, mountMcq } from './topics-b6.js';
import { chips, rows } from './topics-diode.js';
import { pic, t, line, stepper, bindStep } from './topics-solder.js';
import { L, dotAt, RED, BGC } from './topics-devre.js';
import { deckOf, tabs, pick, choose } from './topics-vam.js';
import { example, meter } from './topics-guc.js';
import { SY } from './topics-kor.js';
import { sig, role, uc, yazi, cnt, tel } from './tesisat.js';

const fig = (s) => `<div class="figure ld-fig">${s}</div>`;
const BR = '#8a5a3a', BL = '#3a7fc4', EDGE = '#59646b', DARK = '#2c3033', YEL = '#ffc928';
const yg = (d) => line(d, '#3f9b4f', 8) + line(d, '#f2d13c', 3);
const hot = (d, w = 4.5) => `<path d="${d}" stroke="${RED}" stroke-width="${w}"/>`;
const hit = (n, x, y, w, h) => `<rect data-hit="${n}" x="${x}" y="${y}" width="${w}" height="${h}" rx="6" fill="transparent" stroke="none" style="cursor:pointer;pointer-events:all"/>`;

/* ===================== Priz Tesisatı ===================== */
// Önden priz: merkez (x, y), e: toprak yayları
const face = (x, y, e = 1) => `<rect x="${x - 44}" y="${y - 44}" width="88" height="88" rx="10" fill="#fff" stroke="${EDGE}" stroke-width="2.500"/><circle cx="${x}" cy="${y}" r="33" fill="#e3e8ea" stroke="${EDGE}" stroke-width="2"/><circle cx="${x - 13}" cy="${y}" r="5.500" fill="${DARK}"/><circle cx="${x + 13}" cy="${y}" r="5.500" fill="${DARK}"/>${e ? `<rect x="${x - 5}" y="${y - 33}" width="10" height="13" rx="2" fill="#c98b2e"/><rect x="${x - 5}" y="${y + 20}" width="10" height="13" rx="2" fill="#c98b2e"/>` : ''}`;
// q: adlar gizli (soru)
const front = (q) => pic(320, 210, `${face(84, 92)}${t(84, 30, 'Önden', 'middle', 16)}
  <rect x="186" y="48" width="100" height="72" rx="10" fill="#e6ebee" stroke="${EDGE}" stroke-width="2.500"/>${t(236, 30, 'Arkadan', 'middle', 16)}
  ${line('M206 178V96', BR, 8)}${yg('M236 178V96')}${line('M266 178V96', BL, 8)}${[206, 236, 266].map((x) => `<rect x="${x - 11}" y="72" width="22" height="30" rx="3" fill="#c98b2e" stroke="#7a5216" stroke-width="1.500"/><circle cx="${x}" cy="84" r="7" fill="#d7dcdf" stroke="${EDGE}" stroke-width="1.500"/>${line(`M${x - 4} 84H${x + 4}`, EDGE, 2)}`).join('')}
  ${q ? '' : `${t(206, 200, 'Faz', 'end', 15)}${t(236, 200, 'Toprak', 'middle', 15)}${t(267, 200, 'Nötr', 'start', 15)}${line('M116 152L92 124', EDGE, 1.5)}${t(84, 168, 'Toprak yayı', 'middle', 15)}`}`, q ? 'Topraklı prizin önden ve arkadan görünüşü' : 'Topraklı prizin önden görünüşü ve arkasındaki üç uç: kahverengi faz, sarı-yeşil toprak, mavi nötr');
const kind = (s, n) => pic(150, 110, s, n);
const KINDS = [
  [kind(face(75, 55), 'Topraklı priz'), 'Topraklı', 'Üç uç. Bugün kullanılan budur'],
  [kind(face(75, 55, 0), 'Topraksız priz'), 'Topraksız', 'İki uç. Eski binalarda görülür'],
  [kind(`<g transform="translate(13 15) scale(.83)">${face(75, 60)}<path d="M28 14H122L116 -2H34Z" fill="#cfe3f2" stroke="${EDGE}" stroke-width="2.500"/>${line('M30 15H120', EDGE, 4)}</g>`, 'Kapaklı etanj priz'), 'Etanj', 'Kapaklı. Suya ve toza karşı'],
  [kind(`<rect x="31" y="11" width="88" height="88" rx="10" fill="#fff" stroke="${EDGE}" stroke-width="2.500"/><rect x="50" y="32" width="50" height="46" rx="5" fill="#e3e8ea" stroke="${EDGE}" stroke-width="2"/><rect x="60" y="40" width="30" height="11" rx="1.500" fill="${DARK}"/><rect x="64" y="60" width="22" height="9" rx="4.500" fill="${DARK}"/>`, 'USB priz'), 'USB', 'İçindeki çevirici 5 V verir'],
];
const ray = (k, n) => `<div class="bj-two ld-tools">${k.map(([p, a, d]) => `<figure>${p}<figcaption><b>${a}</b>${d}</figcaption></figure>`).join('')}</div>`;
const P_BAG = `<p>Prize <b>üç tel</b> gelir: faz, nötr ve toprak.</p>${fig(front())}${rows([['Kahverengi', 'Faz, yandaki uç'], ['Mavi', 'Nötr, öbür yan'], ['Sarı-yeşil', 'Toprak, ortadaki uç', 1]])}
  <p>Uçları soy, klemense sok, vidayı sık. Sonra teli <b>hafifçe çek</b>: çıkmamalı.</p>
  <div class="warn"><b>Toprak ucunu boş bırakma</b>Aletin metal gövdesine faz değerse dokunanı çarpar.</div><h3>Priz çeşitleri</h3>${ray(KINDS)}`;

// İki linyeli tesisat, kapalı şema
const brk = (x, y, n, on, c) => sig(x, y, on, c) + n;
const PZ = { P1: [206, 52], P2: [284, 52], P3: [206, 162], P4: [284, 162] };
const live = (s, n) => s.R && (n === 'P1' || n === 'P2' ? s.F1 : s.F2);
function two(s, b) {
  const row = (f, y) => `${s.R && !b ? hot(`M98 ${y}H125`) : ''}${s.R && s[f] && !b ? hot(`M159 ${y}H284V${y + 34}M206 ${y}V${y + 34}`) : ''}`;
  return svg('0 0 320 236', `<path d="M8 107H98V52H284V86M98 107V162H284V196M206 52V86M206 162V196"/>${b ? '' : hot('M8 107H37')}${s.R && !b ? hot('M71 107H98V52M98 107V162') : ''}${row('F1', 52)}${row('F2', 162)}${dotAt(98, 107)}
    ${role(54, 107, s.R)}${L(54, 88, '30 mA')}${L(54, 138, 'Röle')}${brk(142, 52, L(142, 30, 'F1 16 A'), s.F1)}${brk(142, 162, L(142, 190, 'F2 16 A'), s.F2)}${SY.bua[2](206, 52)}${SY.bua[2](206, 162)}${uc(8, 107)}
    ${Object.entries(PZ).map(([n, [x, y]]) => `${SY.top[2](x, y + 34)}${L(x, y + 68, n, 'middle', !b && live(s, n) ? RED : '')}`).join('')}${hit('R', 30, 74, 50, 68)}${hit('F1', 112, 14, 62, 56)}${hit('F2', 112, 142, 62, 56)}`, ` role="img" aria-label="Röle, iki sigorta ve dört prizden oluşan iki linyeli tesisat"`);
}
// Bir linye ve sortileri. k: 'top' priz | 'lam' lamba, n: sorti sayısı, q: hatların adı ve rengi gizli (soru)
function sorti(k, n, q) {
  const X = [...Array(n)].map((_, i) => 122 + (i * 166) / (n - 1)), r = q ? '' : ` stroke="${RED}" stroke-width="4.5"`, b = q ? '' : ` stroke="${BL}" stroke-width="4.5"`;
  return svg('0 0 320 176', `<path d="M10 66H31"/>${uc(8, 66)}<path d="M65 66H${X.at(-1)}"${r}/>${X.map((x) => `<path d="M${x} 66V112"${b}/>`).join('')}${brk(48, 66, L(48, 48, 'Sigorta'), 1)}${X.map((x, i) => `${SY.bua[2](x, 66)}${SY[k][2](x, 112)}${L(x, k === 'lam' ? 160 : 148, `${k === 'lam' ? 'L' : 'P'}${i + 1}`)}`).join('')}
    ${q ? '' : `${L((X[0] + X.at(-1)) / 2, 40, 'Linye', 'middle', RED)}${L(X[0] - 14, 96, 'Sorti', 'end', BL)}`}`, ` role="img" aria-label="Sigortadan çıkan bir linye ve buatlardan ayrılan ${n} ${k === 'lam' ? 'lamba' : 'priz'} sortisi"`);
}
const SORTI = { top: ['Priz', 'prize', ['En çok 7', 'En az 2,5 mm²', 'En az 2,5 mm²', '16 A']], lam: ['Lamba', 'lambaya', ['En çok 9', 'En az 2,5 mm²', 'En az 1,5 mm²', '10 A']] };
const sortiQ = () => { const k = pick(['top', 'lam']), n = pick([2, 3, 4]); return ['Bu şemada kaç sorti var?', `${n}`, ['1', '2', '3', '4', '5'].filter((x) => x !== `${n}`).slice(0, 3), `Linye 1 tanedir. Buatlardan ayrılan her ${k === 'top' ? 'priz' : 'lamba'} hattı bir sortidir: ${n} sorti.`, sorti(k, n, 1)]; };
const sufx = { F1: ['F1’i', 1], F2: ['F2’yi', 1], R: ['Röleyi', 1], e1: ['e1’i', 1], e2: ['e2’yi', 1], e3: ['e3’ü', 1], e4: ['e4’ü', 1] };
// Açılıp kapanan sigortalar. view(s) => [çizim, satırlar ve not]
function toggles(box, s, view) {
  const go = (f) => {
    const [pc, txt] = view(s);
    box.innerHTML = `${pc}<p style="margin-bottom:6px"><b>Sigortaya dokun:</b></p>${chips('s', Object.keys(s).map((k) => [k, `${sufx[k][0]} ${s[k] ? 'indir' : 'kaldır'}`]), '')}${txt}`;
    $$('[data-s],[data-hit]', box).forEach((e) => e.addEventListener('click', () => { const k = e.dataset.s || e.dataset.hit; s[k] = s[k] ? 0 : 1; go(`[data-s=${k}]`); }));
    if (f) $(f, box).focus({ preventScroll: true });
  };
  go();
}
const on4 = (s) => Object.keys(PZ).filter((n) => live(s, n));
// [faz–nötr, faz–toprak, nötr–toprak, sonuç, neden]
const OLC = [
  ['230 V', '230 V', '0 V', 'Priz sağlam', 'Faz ile öbür iki uç arasında 230 V var. Nötr ile toprak arasında gerilim yok.'],
  ['230 V', '0 V', '0 V', 'Toprak bağlı değil', 'Faz ile nötr tamam, faz ile toprak arasında gerilim yok. Alet çalışır ama <b>korumasızdır</b>.'],
  ['0 V', '230 V', '0 V', 'Nötr kopuk', 'Faz geliyor, çünkü toprağa göre 230 V var. Dönüş yolu yok, alet çalışmaz.'],
  ['0 V', '0 V', '0 V', 'Faz gelmiyor', 'Sigorta inmiş olabilir ya da faz teli kopuktur.'],
  ['0 V', '230 V', '230 V', 'Faz ile toprak yer değiştirmiş', 'Faz, toprak ucuna bağlanmış. Aletin metal gövdesi 230 V olur. <b>Çok tehlikeli.</b>'],
];
const olcRows = ([a, b, c]) => [['Faz – nötr', a], ['Faz – toprak', b], ['Nötr – toprak', c]];
const olcQ = (i) => () => { const r = OLC[i]; return [`Prizde ölçülen: faz-nötr ${r[0]}, faz-toprak ${r[1]}, nötr-toprak ${r[2]}. Sonuç nedir?`, r[3], shuffle(OLC.filter((_, k) => k !== i)).slice(0, 3).map((x) => x[3]), r[4].replace(/<[^>]+>/g, '')]; };
const liveQ = () => { const s = pick([{ R: 1, F1: 0, F2: 1 }, { R: 1, F1: 1, F2: 0 }, { R: 0, F1: 1, F2: 1 }, { R: 1, F1: 1, F2: 1 }]), n = (x) => (x.length === 4 ? 'Hepsi' : x.length ? x.join(' ve ') : 'Hiçbiri'); return ['Hangi prizlerde enerji var?', n(on4(s)), ['Hepsi', 'P1 ve P2', 'P3 ve P4', 'Hiçbiri'].filter((x) => x !== n(on4(s))), s.R ? 'Röle kapalı. Sigortası inik olan linyede enerji yok.' : 'Röle inik, arkasındaki hiçbir hatta enerji yok.', two(s, 1)]; };
const pNext = deckOf(() => [
  sortiQ, sortiQ,
  () => ['Linyeden bir buatta ayrılıp tek bir prize giden hatta ne denir?', 'Sorti', ['Linye', 'Kolon hattı', 'Ana kolon'], 'Linye sigortadan çıkıp buatları dolaşır, sorti ondan ayrılır.', sorti('top', 3, 1)],
  () => ['Bir sigortaya 4 priz bağlı. Kaç linye, kaç sorti vardır?', '1 linye, 4 sorti', ['4 linye, 1 sorti', '4 linye, 4 sorti', '1 linye, 1 sorti'], 'Bir sigortadan bir linye çıkar. Her priz için bir sorti ayrılır.'],
  liveQ, liveQ, liveQ, ...OLC.map((_, i) => olcQ(i)),
  () => ['Prizin ortadaki ucuna hangi tel bağlanır?', 'Sarı-yeşil', ['Kahverengi', 'Mavi', 'Siyah'], 'Orta uç topraktır.', front(1)],
  () => ['Bahçeye hangi priz takılır?', 'Etanj', ['USB', 'Topraksız', 'Normal sıva altı'], 'Kapağı ve contası suyu içeri almaz.', KINDS[2][0]],
  () => ['Bir linyedeki prizler birbirine nasıl bağlanır?', 'Paralel', ['Seri'], 'Her priz 230 V alır.'],
  () => ['Priz linyesinde hangi kablo kullanılır?', 'En az 2,5 mm²', ['0,5 mm²', '0,75 mm²', '1,5 mm²'], 'Sigortası genellikle 16 A’dir.'],
  () => ['Prizler neden iki linyeye ayrılır?', 'Yük paylaşılsın, biri atınca öbürü çalışsın diye', ['Gerilim iki katına çıksın diye', 'Toprak gerekmesin diye'], 'Her linyenin kendi sigortası vardır.', two({ R: 1, F1: 1, F2: 1 }, 1)],
  () => ['Priz gerilimi ölçülürken multimetre hangi kademededir?', 'AC gerilim (V~)', ['DC gerilim', 'Direnç (Ω)', 'Akım (A)'], 'Şebeke alternatif akımdır, 230 V.'],
]);
export const SOCKET_TOPIC = {
  id: 'priz-tesisati', title: 'Priz Tesisatı', short: 'Üç uç, linye ve sorti, ölçerek kontrol',
  html: tabs([['bag', 'Bağla', P_BAG], ['lin', 'Linye ve sorti'], ['olc', 'Ölç'], ['soru', 'Alıştırma']], 'pz'),
  mount: (el) => {
    $('#pzlin', el).insertAdjacentHTML('beforebegin', `<p><b>Linye:</b> Dağıtım tablosundaki sigortadan çıkıp buatları dolaşan hattır. Bir linye birden çok lambayı ya da prizi besler.</p><p><b>Sorti:</b> Linyeden bir buatta ayrılıp <b>tek bir</b> lambaya ya da prize giden hattır.</p><div id="pzsor"></div><h3>İki linyeli tesisat</h3><p>Her linyenin kendi sigortası vardır.</p>`);
    choose($('#pzsor', el), [['s', [['top', 'Priz'], ['lam', 'Lamba']]]], ([k], c) => { const [, y, r] = SORTI[k], n = k === 'top' ? 4 : 3; return `${c(0)}${fig(sorti(k, n))}<p>Bir sigortadan <b>1 linye</b> çıkıyor. Ondan ${n} ${y} <b>${n} sorti</b> ayrılıyor.</p>${rows([['Sorti sayısı', r[0]], ['Linye kablosu', r[1]], ['Sorti kablosu', r[2]], ['Sigorta', r[3]]])}`; });
    toggles($('#pzlin', el), { R: 1, F1: 1, F2: 0 }, (s) => { const n = on4(s); return [fig(two(s)), `${rows([['Enerjili', n.length ? n.join(', ') : 'Hiçbiri', 1]])}<p>${!s.R ? 'Röle iki linyenin <b>önündedir</b>. İnince bütün prizler kesilir.' : n.length === 4 ? 'İki linye de çalışıyor. Yük iki sigortaya <b>paylaşılır</b>.' : n.length ? 'Bir linye kesik, <b>öbürü çalışıyor</b>.' : 'İki sigorta da inik.'} Kırmızı, enerji olan hattır.</p>`]; });
    example($('#pzolc', el), OLC[1], () => pick(OLC), (r, o) => `<p>Multimetre <b>AC gerilimde</b> (V~). Prizin uçları ölçülmüş. Sonuç nedir?</p>${rows([...olcRows(r), ...(o ? [['Sonuç', r[3], 1]] : [])])}${o ? `<p>${r[4]}</p>` : ''}`);
    $('#pzolc', el).insertAdjacentHTML('afterend', '<div class="warn"><b>Enerji varken ölçüm</b>Yalnız öğretmeninin yanında ölç. Probların metal ucuna dokunma.</div>');
    mountMcq($('#pzsoru', el), pNext); mountTabs(el);
  },
};

/* ===================== Sayaçtan Prize ===================== */
// [x, şemadaki ad, sembol, güç, sigorta, takılı alet]
const LOADS = { e2: [58, 'L1', 'lam', 10, '10 A', 'Lamba'], e3: [184, 'P1', 'top', 2400, '16 A', 'Ütü'], e4: [302, 'P2', 'top', 2500, '16 A', 'Isıtıcı'] };
const vb = (x, y, on, c) => `<g${c ? ` stroke="${c}"` : ''}><rect x="${x - 8}" y="${y - 17}" width="16" height="34" rx="2" fill="${BGC}"/>${on ? `<path d="M${x + 8} ${y - 17}L${x - 8} ${y + 17}"/><circle cx="${x}" cy="${y}" r="6"/>` : `<path d="M${x} ${y - 17}v8M${x} ${y + 17}v-8M${x} ${y + 9}l-13 -15" stroke-width="3"/>`}</g>`;
// s: sigortalar, at: anlatılan parça, b: enerji gösterilmez
function home(s, at, b) {
  const c = (k) => (at === k ? RED : ''), g = !b && !at, run = s.e1 && s.R && g, y = 52, B = 122, N = 240, K = 276, E = Object.entries(LOADS), X = E.map(([, [x]]) => x);
  const wire = (k, d) => (at === k ? hot(d, 5.5) : ''), her = (p, q) => X.map((x) => `M${x} ${p}V${q}`).join(''), kolon = `M242 ${y}H370V${B}`, bus = `M370 ${B}H58`;
  return svg('0 0 400 328', `<path d="M20 ${y}H370V${B}H58${her(B, K)}M58 ${N}H114V${K}"/>
    ${g ? hot(`M20 ${y}H55`) : ''}${s.e1 && g ? hot(`M89 ${y}H123`) : ''}${run ? hot(`M157 ${y}H190${kolon}${bus}${her(B, 137)}`) : ''}${E.map(([k, [x]]) => (run && s[k] ? hot(`M${x} 171V${K}${k === 'e2' ? `M58 ${N}H114V${K}` : ''}`) : '')).join('')}
    ${wire('ana', `M20 ${y}H190`)}${wire('kolon', kolon)}${wire('linye', her(171, N))}${wire('sorti', her(N, K) + `M58 ${N}H114V${K}`)}
    <rect x="28" y="106" width="358" height="82" rx="6" stroke-dasharray="6 5" stroke-width="1.800"${c('tablo') ? ` stroke="${RED}"` : ''}/>${yazi(30, 100, 'Dağıtım tablosu', 14, 'start', c('tablo'))}${dotAt(184, B)}${dotAt(302, B)}
    ${uc(20, y)}${sig(72, y, s.e1 ? 1 : 0, c('e1'))}${yazi(72, 32, 'e1 25 A', 16, 'middle', c('e1'))}${role(140, y, s.R ? 1 : 0, c('role'))}${yazi(140, 32, 'Röle', 16, 'middle', c('role'))}${yazi(146, 83, '30 mA', 14, 'middle', c('role'))}<g${c('sayac') ? ` stroke="${RED}"` : ''}><rect x="190" y="30" width="52" height="44" fill="${BGC}"/><path d="M190 42H242"/></g>${yazi(216, 64, 'kWh', 16, 'middle', c('sayac'))}${yazi(216, 22, 'Sayaç', 15, 'middle', c('sayac'))}${cnt(106, y, 2)}${cnt(300, y, 2)}
    ${E.map(([k, [x, n, sy, , a]]) => { const o = (run && s[k]) || c('sorti') ? RED : ''; return `${vb(x, 154, s[k], c('tablo'))}${yazi(x + 14, 151, k, 16, 'start', c('tablo'))}${yazi(x + 14, 169, a, 16, 'start', c('tablo'))}${cnt(x, 212, sy === 'lam' ? 2 : 3, 1)}${tel(x + 13, 212, '2,5', 'start')}${cnt(x, 258, sy === 'lam' ? 2 : 3, 1)}${k === 'e2' && run && s.e2 ? `<circle cx="${x}" cy="${K + 12}" r="22" fill="${YEL}" fill-opacity=".45" stroke="none"/>` : ''}<g${c('sorti') ? ` stroke="${RED}"` : ''}>${SY[sy][2](x, K)}</g>${dotAt(x, N)}${yazi(x, 320, n, 17, 'middle', o)}`; }).join('')}
    ${cnt(114, 258, 2, 1)}<g${c('sorti') ? ` stroke="${RED}"` : ''}>${SY.adi[2](114, K)}</g>${yazi(114, 320, 'S1', 17)}
    ${at || b ? '' : hit('e1', 44, 14, 56, 62) + hit('R', 112, 30, 58, 62) + E.map(([k, [x]]) => hit(k, x - 24, 126, 88, 60)).join('')}`, ` role="img" aria-label="Sigorta, kaçak akım rölesi, sayaç ve dağıtım tablosundan geçen ev tesisatının kapalı şeması"`);
}
const ALL = { e1: 1, R: 1, e2: 1, e3: 1, e4: 1 };
const PATH = [
  ['Ana kolon', 'Binanın girişinden <b>sayaca kadar</b> olan hattır. Ana sigorta ve röle bu hattın üzerindedir.', 'Ana sigorta inse bile, sigortadan önceki parçada 230 V vardır.', 'ana'],
  ['Ana sigorta', 'Bütün evi korur. Evin en büyük sigortası budur.', 'Burada 25 A. İnince evde hiçbir şey çalışmaz.', 'e1'],
  ['Kaçak akım rölesi', 'Giden ve dönen akımı karşılaştırır. Fark 30 mA olunca keser.', 'İnsanı çarpılmaya karşı korur.', 'role'],
  ['Sayaç', 'Harcanan enerjiyi kWh olarak ölçer. Evin bütün akımı içinden geçer.', 'Mühürlüdür, açılmaz.', 'sayac'],
  ['Kolon hattı', 'Sayaçtan evin dağıtım tablosuna gider. Bütün linyelerin akımı bu hattan geçer.', 'Bu yüzden kablosu linye kablosundan daha ince olamaz.', 'kolon'],
  ['Dağıtım tablosu', 'Enerjiyi hatlara böler. Her hattın ayrı sigortası vardır.', 'Lamba 10 A, priz 16 A.', 'tablo'],
  ['Linye hattı', 'Tablodan odalara giden hattır.', 'Lamba ve priz linyesinde en az 2,5 mm² kablo kullanılır.', 'linye'],
  ['Sorti hattı', 'Linyeden ayrılıp lambaya ya da prize ulaşan son parçadır.', 'Lamba sortisinde en az 1,5 mm², priz sortisinde en az 2,5 mm² kablo kullanılır.', 'sorti'],
];
const works = (s) => (s.e1 && s.R ? Object.keys(LOADS).filter((k) => s[k]) : []);
// [belirti, arıza, neden]
const FLT = [
  ['Hiçbir şey çalışmıyor. Sayacın ekranı kapalı, e1 inik.', 'Ana sigorta atmış', 'Aynı anda çok alet çalışmış ya da kısa devre olmuştur. Aletleri çek, sonra kaldır.'],
  ['Hiçbir şey çalışmıyor. e1 yukarıda, röle inik.', 'Toprağa kaçak var', 'Aletleri prizden çek, röleyi kaldır. Tek tek tak: hangisinde atıyorsa kaçak ondadır.'],
  ['Hiçbir şey çalışmıyor ama sayacın ekranı açık. Tablodaki sigortalar yukarıda.', 'Kolon hattı kopuk', 'Enerji sayaca kadar geliyor, tabloya ulaşmıyor.'],
  ['Lambalar yanmıyor, prizler çalışıyor.', 'e2 inmiş ya da lamba linyesi kopuk', 'Yalnız lamba hattı kesik. Önce e2’ye bak.'],
  ['e3, prizde hiçbir alet yokken kaldırınca hemen atıyor.', 'Priz linyesinde kısa devre', 'Alet yok, öyleyse faz ile nötr hatta birbirine değiyor.'],
  ['Ütü ve ısıtıcı, e3’ün beslediği iki prize takılı. Birlikte çalışınca e3 bir süre sonra atıyor.', 'Aşırı yük', '2400 + 2500 = 4900 W. 4900 / 230 = 21 A, sigorta 16 A.'],
  ['Bir priz çalışmıyor, aynı hattaki öbür priz çalışıyor.', 'O prizin sortisi ya da bağlantısı', 'Öbür priz çalıştığına göre sigorta ve linye sağlam.'],
];
const fltQ = (i) => () => [`${FLT[i][0]} Arıza nedir?`, FLT[i][1], shuffle(FLT.filter((_, k) => k !== i)).slice(0, 3).map((x) => x[1]), FLT[i][2]];
const partQ = (k) => () => { const p = PATH.find((x) => x[3] === k); return ['Kırmızı bölümün adı nedir?', p[0], shuffle(PATH.filter((x) => x[3] !== k)).slice(0, 3).map((x) => x[0]), p[1], home(ALL, k)]; };
const workQ = () => { const s = pick([{ ...ALL, e2: 0 }, { ...ALL, e1: 0 }, { ...ALL, R: 0 }, { ...ALL, e3: 0, e4: 0 }, { ...ALL }]), n = (w) => (w.length === 3 ? 'Hepsi' : w.length ? (w.length === 1 ? 'Yalnız lamba' : 'Yalnız prizler') : 'Hiçbiri'), r = n(works(s)); return ['Hangisi çalışır?', r, ['Hepsi', 'Yalnız lamba', 'Yalnız prizler', 'Hiçbiri'].filter((x) => x !== r), 'Enerji soldan gelir. İnik sigortanın arkasına geçmez.', home(s, '', 1)]; };
const sNext = deckOf(() => [
  workQ, workQ, workQ, ...['ana', 'e1', 'role', 'sayac', 'kolon', 'linye'].map(partQ), ...FLT.map((_, i) => fltQ(i)),
  () => ['Bir aydınlatma linyesine en çok kaç lamba sortisi bağlanır?', '9', ['3', '15', '25'], 'Sınırı Elektrik İç Tesisleri Yönetmeliği koyar.'],
  () => ['Sayaç neyi ölçer?', 'Harcanan enerjiyi', ['Gerilimi', 'Akımı', 'Direnci'], 'Birimi kWh’dir.'],
  () => ['Hangi tel sayaçtan geçmez?', 'Toprak', ['Faz', 'Nötr'], 'Faz ve nötr sayaca girip çıkar. Toprak doğrudan tabloya gider.'],
  () => ['Çalışmaya başlamadan önce ilk iş nedir?', 'Ana sigortayı indirip gerilim olmadığını ölçmek', ['Lambaları söndürmek', 'Sayacı sökmek', 'Yalnız fişleri çekmek'], 'Sigortayı indirmek yetmez, ölçerek emin ol.'],
]);
const SAYAC = `<p><b>Elektrik sayacı</b>, evde harcanan elektrik enerjisini ölçer. Birimi <b>kWh</b>. Evin bütün akımı sayacın içinden geçer.</p>${fig(meter(4826, 1))}
  ${rows([['1', 'Faz girişi'], ['3', 'Faz çıkışı'], ['4', 'Nötr girişi'], ['6', 'Nötr çıkışı']])}<p>Girişlere ana kolon, çıkışlara kolon hattı bağlanır. Uç numaraları sayaca göre değişebilir, kapağındaki <b>bağlantı şemasına</b> bak.</p>
  <h3>Okunması</h3><p>Ekranda <b>1.8.0</b> satırı toplam tüketimi gösterir. İki okuma arasındaki fark, o sürede harcanan enerjidir.</p>${rows([['Geçen ay', '4576 kWh'], ['Bu ay', '4826 kWh'], ['Harcanan', '4826 − 4576 = 250 kWh', 1]])}
  <h3>Kırmızı ışık</h3><p>Enerji harcandıkça yanıp söner. Çok enerji harcanırsa <b>daha hızlı</b> yanıp söner. Üzerinde “1000 imp/kWh” yazıyorsa 1000 yanışta 1 kWh harcanmış olur.</p>
  <div class="warn"><b>Mühürlü sayaca dokunma</b>Evdeki sayacın mührünü yalnız elektrik dağıtım şirketi açar.</div>
  <p><a href="#/konu/elektrik-sayaci?birim=tee9-4">Elektrik Sayacı</a> konusunda okuma ve enerji hesabı alıştırmaları var.</p>`;
export const HOME_TOPIC = {
  id: 'sayactan-prize', title: 'Sayaçtan Prize', short: 'Evin bütün tesisatı tek şemada',
  html: tabs([['yol', 'Yol'], ['say', 'Sayaç', SAYAC], ['dev', 'Devre'], ['ari', 'Arıza'], ['soru', 'Alıştırma']], 'sp'),
  mount: (el) => {
    const P = $('#spyol', el), go = (i, f) => { P.innerHTML = stepper(PATH, i, (j) => home(ALL, PATH[j][3]), 'Baştan izle'); bindStep(P, i, PATH.length, go); if (f) $(f, P).focus({ preventScroll: true }); };
    go(0);
    P.insertAdjacentHTML('afterend', `<h3>Linyeler</h3>${rows([['Lamba', '10 A, en çok 9 sorti'], ['Priz', '16 A, en çok 7 sorti'], ['Linye kablosu', 'En az 2,5 mm²'], ['Lamba sortisi', 'En az 1,5 mm²'], ['Priz sortisi', 'En az 2,5 mm²']])}<p class="small muted">Hat üzerindeki eğik çizgiler tel sayısını gösterir. İki tel faz ve nötrdür, üçüncü tel topraktır.</p><div class="note"><b>Toprak teli sayaçtan geçmez</b>Toprak, röleye ve sayaca girmeden doğrudan tablodaki toprak barasına gider. Prizlere oradan dağılır.</div><div class="note"><b>Evde yeri değişebilir</b>Kaçak akım rölesi birçok evde sayacın yanında değil, dağıtım tablosunun içindedir.</div>`);
    toggles($('#spdev', el), { ...ALL }, (s) => { const w = works(s), p = w.reduce((a, k) => a + LOADS[k][3], 0); return [`${fig(home(s))}<p class="small muted">P1’e ütü, P2’ye ısıtıcı takılı. S1 anahtarı kapalı konumda.</p>`, `${rows([['Çalışan', w.length ? w.map((k) => LOADS[k][5]).join(', ') : 'Hiçbiri', 1], ['Toplam güç', `${p} W`], ['Sayaç', !(s.e1 && s.R) ? 'Ekranı kapalı' : p ? 'Enerji sayıyor' : 'Açık ama saymıyor']])}<p>${!s.e1 ? 'Ana sigorta indi, <b>her yer</b> kesildi.' : !s.R ? 'Röle indi, arkasındaki <b>her yer</b> kesildi.' : !w.length ? 'Tablodaki bütün sigortalar inik, <b>hiçbir linyede</b> enerji yok.' : w.length < 3 ? 'Yalnız <b>sigortası inen hat</b> kesildi.' : 'Lamba, ütü ve ısıtıcı çalışıyor. Kırmızı, enerji olan hattır.'}</p>`]; });
    $('#spdev', el).insertAdjacentHTML('afterend', '<div class="warn"><b>e1 inik olsa da</b>e1’e gelen telde 230 V vardır. Oraya dokunma.</div>');
    example($('#spari', el), FLT[5], () => pick(FLT), ([b, a, w], o) => `<p class="q-text">${b}</p><p>Arıza ne olabilir?</p>${o ? `${rows([['Arıza', a, 1]])}<p>${w}</p>` : ''}`);
    mountMcq($('#spsoru', el), sNext); mountTabs(el);
  },
};

// Test soruları da kullanır
export { sorti, face, front, two, home, ALL, KINDS };
