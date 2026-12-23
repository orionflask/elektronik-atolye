// 5.3 Priz tesisatı, 5.4 Sayaçtan prize
import { $, $$, shuffle } from './util.js';
import { svg, mountTabs, mountMcq } from './topics-b6.js';
import { chips, rows } from './topics-diode.js';
import { pic, t, line, stepper, bindStep } from './topics-solder.js';
import { L, dotAt, RED, BGC } from './topics-devre.js';
import { deckOf, tabs, pick, choose } from './topics-vam.js';
import { example } from './topics-guc.js';
import { SY } from './topics-kor.js';
import { sig, role, uc } from './tesisat.js';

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
const sufx = { F1: ['F1’i', 1], F2: ['F2’yi', 1], R: ['Röleyi', 1], e1: ['e1’i', 1], e3: ['e3’ü', 1], e4: ['e4’ü', 1], e5: ['e5’i', 1] };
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
const LOADS = { e3: [58, 'Lamba', 'Lamba', 10, '10 A'], e4: [158, 'Ütü', 'Ütü', 2400, '16 A'], e5: [258, 'Isıtıcı', 'Isıtıcı', 1500, '16 A'] };
const vb = (x, y, on, c) => `<g${c ? ` stroke="${c}"` : ''}><rect x="${x - 8}" y="${y - 17}" width="16" height="34" rx="2" fill="${BGC}"/>${on ? `<path d="M${x + 8} ${y - 17}L${x - 8} ${y + 17}"/><circle cx="${x}" cy="${y}" r="6"/>` : `<path d="M${x} ${y - 17}v8M${x} ${y + 17}v-8M${x} ${y + 9}l-13 -15" stroke-width="3"/>`}</g>`;
// s: sigortalar, at: anlatılan parça, b: enerji gösterilmez
function home(s, at, b) {
  const c = (k) => (at === k ? RED : ''), run = s.e1 && s.R && !b && !at, y = 50;
  const wire = (k, d) => (at === k ? hot(d, 5.5) : '');
  return svg('0 0 320 312', `<path d="M4 ${y}H300V112H58M58 112V230M158 112V230M258 112V230"/>
    ${!b && !at ? hot(`M4 ${y}H41`) : ''}${s.e1 && !b && !at ? hot(`M75 ${y}H109`) : ''}${run ? hot(`M143 ${y}H176M224 ${y}H300V112H58M58 112V131M158 112V131M258 112V131`) : ''}${Object.entries(LOADS).map(([k, [x]]) => (run && s[k] ? hot(`M${x} 165V230`) : '')).join('')}
    ${wire('ana', `M4 ${y}H41`)}${wire('kolon', `M224 ${y}H300V112`)}${wire('linye', 'M58 165V202M158 165V202M258 165V202')}${wire('sorti', 'M58 202V230M158 202V230M258 202V230')}
    <rect x="28" y="98" width="290" height="78" rx="6" stroke-dasharray="6 5" stroke-width="1.800"${c('tablo') ? ` stroke="${RED}"` : ''}/>${dotAt(158, 112)}${dotAt(258, 112)}
    ${brk(58, y, L(58, 30, 'e1 25 A', 'middle', c('e1')), s.e1, c('e1'))}${role(126, y, s.R, c('role'))}${L(126, 82, '30 mA', 'middle', c('role'))}<g${c('sayac') ? ` stroke="${RED}"` : ''}><rect x="176" y="28" width="48" height="44" fill="${BGC}"/><path d="M176 40H224"/></g>${L(200, 62, 'kWh', 'middle', c('sayac'))}
    ${Object.entries(LOADS).map(([k, [x, , n, , a]]) => `${vb(x, 148, s[k], c('tablo'))}${L(x + 14, 144, k, 'start', c('tablo'))}${L(x + 14, 164, a, 'start', c('tablo'))}${k === 'e3' && run && s.e3 ? `<circle cx="${x}" cy="242" r="24" fill="${YEL}" fill-opacity=".45" stroke="none"/>` : ''}<g${c('sorti') ? ` stroke="${RED}"` : ''}>${SY[k === 'e3' ? 'lam' : 'top'][2](x, 230)}</g>${SY.bua[2](x, 202)}${L(x, 282, n, 'middle', (run && s[k]) || c('sorti') ? RED : '')}`).join('')}
    ${at || b ? '' : hit('e1', 30, 12, 56, 58) + hit('R', 98, 30, 56, 58) + Object.entries(LOADS).map(([k, [x]]) => hit(k, x - 24, 122, 88, 50)).join('')}${L(316, 306, 'Dağıtım tablosu: kesik çerçeve', 'end').replace('font-size="16"', 'font-size="14"')}`, ` role="img" aria-label="Sigorta, kaçak akım rölesi, sayaç ve dağıtım tablosundan geçen ev tesisatı"`);
}
const ALL = { e1: 1, R: 1, e3: 1, e4: 1, e5: 1 };
const PATH = [
  ['Ana kolon', 'Binanın girişinden sayaca gelen hattır. Enerji buradan gelir.', 'Sigorta inse bile bu hatta 230 V vardır.', 'ana'],
  ['Ana sigorta', 'Bütün evi korur. Evin en büyük sigortası budur.', 'Burada 25 A. İnince evde hiçbir şey çalışmaz.', 'e1'],
  ['Kaçak akım rölesi', 'Giden ve dönen akımı karşılaştırır. Fark 30 mA olunca keser.', 'İnsanı çarpılmaya karşı korur.', 'role'],
  ['Sayaç', 'Harcanan enerjiyi kWh olarak ölçer. Evin bütün akımı içinden geçer.', 'Mühürlüdür, açılmaz.', 'sayac'],
  ['Kolon hattı', 'Sayaçtan evin dağıtım tablosuna gider.', 'Sayaçla tablo arasındaki hattır.', 'kolon'],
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
  ['Lambalar yanmıyor, prizler çalışıyor.', 'e3 inmiş ya da lamba linyesi kopuk', 'Yalnız lamba hattı kesik. Önce e3’e bak.'],
  ['e4, prizde hiçbir alet yokken kaldırınca hemen atıyor.', 'Priz linyesinde kısa devre', 'Alet yok, öyleyse faz ile nötr hatta birbirine değiyor.'],
  ['e4, ütü ve ısıtıcı aynı hatta çalışırken bir süre sonra atıyor.', 'Aşırı yük', '2400 + 1500 = 3900 W. 3900 / 230 = 17 A, sigorta 16 A.'],
  ['Bir priz çalışmıyor, aynı hattaki öbür priz çalışıyor.', 'O prizin sortisi ya da bağlantısı', 'Öbür priz çalıştığına göre sigorta ve linye sağlam.'],
];
const fltQ = (i) => () => [`${FLT[i][0]} Arıza nedir?`, FLT[i][1], shuffle(FLT.filter((_, k) => k !== i)).slice(0, 3).map((x) => x[1]), FLT[i][2]];
const partQ = (k) => () => { const p = PATH.find((x) => x[3] === k); return ['Kırmızı bölümün adı nedir?', p[0], shuffle(PATH.filter((x) => x[3] !== k)).slice(0, 3).map((x) => x[0]), p[1], home(ALL, k)]; };
const workQ = () => { const s = pick([{ ...ALL, e3: 0 }, { ...ALL, e1: 0 }, { ...ALL, R: 0 }, { ...ALL, e4: 0, e5: 0 }, { ...ALL }]), n = (w) => (w.length === 3 ? 'Hepsi' : w.length ? (w.length === 1 ? 'Yalnız lamba' : 'Yalnız prizler') : 'Hiçbiri'), r = n(works(s)); return ['Hangisi çalışır?', r, ['Hepsi', 'Yalnız lamba', 'Yalnız prizler', 'Hiçbiri'].filter((x) => x !== r), 'Enerji soldan gelir. İnik sigortanın arkasına geçmez.', home(s, '', 1)]; };
const sNext = deckOf(() => [
  workQ, workQ, workQ, ...['ana', 'e1', 'role', 'sayac', 'kolon', 'linye'].map(partQ), ...FLT.map((_, i) => fltQ(i)),
  () => ['Bir aydınlatma linyesine en çok kaç lamba sortisi bağlanır?', '9', ['3', '15', '25'], 'Sınırı Elektrik İç Tesisleri Yönetmeliği koyar.'],
  () => ['Çalışmaya başlamadan önce ilk iş nedir?', 'Ana sigortayı indirip gerilim olmadığını ölçmek', ['Lambaları söndürmek', 'Sayacı sökmek', 'Yalnız fişleri çekmek'], 'Sigortayı indirmek yetmez, ölçerek emin ol.'],
]);
export const HOME_TOPIC = {
  id: 'sayactan-prize', title: 'Sayaçtan Prize', short: 'Evin bütün tesisatı tek şemada',
  html: tabs([['yol', 'Yol'], ['dev', 'Devre'], ['ari', 'Arıza'], ['soru', 'Alıştırma']], 'sp'),
  mount: (el) => {
    const P = $('#spyol', el), go = (i, f) => { P.innerHTML = stepper(PATH, i, (j) => home(ALL, PATH[j][3]), 'Baştan izle'); bindStep(P, i, PATH.length, go); if (f) $(f, P).focus({ preventScroll: true }); };
    go(0);
    P.insertAdjacentHTML('afterend', `<h3>Linyeler</h3>${rows([['Lamba', '10 A, en çok 9 sorti'], ['Priz', '16 A, en çok 7 sorti'], ['Linye kablosu', 'En az 2,5 mm²'], ['Lamba sortisi', 'En az 1,5 mm²'], ['Priz sortisi', 'En az 2,5 mm²']])}<div class="note"><b>Evde yeri değişebilir</b>Kaçak akım rölesi birçok evde sayacın yanında değil, dağıtım tablosunun içindedir.</div>`);
    toggles($('#spdev', el), { ...ALL }, (s) => { const w = works(s), p = w.reduce((a, k) => a + LOADS[k][3], 0); return [fig(home(s)), `${rows([['Çalışan', w.length ? w.map((k) => LOADS[k][1]).join(', ') : 'Hiçbiri', 1], ['Toplam güç', `${p} W`], ['Sayaç', !(s.e1 && s.R) ? 'Ekranı kapalı' : p ? 'Enerji sayıyor' : 'Açık ama saymıyor']])}<p>${!s.e1 ? 'Ana sigorta indi, <b>her yer</b> kesildi.' : !s.R ? 'Röle indi, arkasındaki <b>her yer</b> kesildi.' : w.length < 3 ? 'Yalnız <b>sigortası inen hat</b> kesildi.' : 'Lamba, ütü ve ısıtıcı çalışıyor. Kırmızı, enerji olan hattır.'}</p>`]; });
    $('#spdev', el).insertAdjacentHTML('afterend', '<div class="warn"><b>e1 inik olsa da</b>e1’e gelen telde 230 V vardır. Oraya dokunma.</div>');
    example($('#spari', el), FLT[5], () => pick(FLT), ([b, a, w], o) => `<p class="q-text">${b}</p><p>Arıza ne olabilir?</p>${o ? `${rows([['Arıza', a, 1]])}<p>${w}</p>` : ''}`);
    mountMcq($('#spsoru', el), sNext); mountTabs(el);
  },
};

// Test soruları da kullanır
export { sorti, face, front, two, home, ALL, KINDS };
