// 5.1 İletken ve kablo bağlantıları: kablolar, ek ve bağlantı
import { $, num, shuffle } from './util.js';
import { mountTabs, mountMcq } from './topics-b6.js';
import { rows } from './topics-diode.js';
import { pic, t, line, stepper, bindStep, INK, CU } from './topics-solder.js';
import { deckOf, tabs, choose, pick } from './topics-vam.js';
import { example } from './topics-guc.js';

const BR = '#8a5a3a', BL = '#3a7fc4', BK = '#33383b', GY = '#9aa1a5', YG = 'yg', WH = '#f4f6f7';
const EDGE = '#4b3a2c', TIN = '#c9d0d4', OK = '#12855a', BAD = '#c0392b';
const fig = (s) => `<div class="figure ld-fig">${s}</div>`;

/* ---------- Kablo parçaları ---------- */
// Yatay yalıtkan; YG: sarı-yeşil
const tube = (x, cy, w, h, c) => `<rect x="${x}" y="${cy - h / 2}" width="${w}" height="${h}" rx="3" fill="${c === YG ? '#3f9b4f' : c}" stroke="${EDGE}" stroke-width="1.500"/>${c === YG ? `<rect x="${x + 1}" y="${cy - h / 6}" width="${w - 2}" height="${h / 3}" fill="#f2d13c"/>` : ''}`;
const solid = (x, cy, w, h) => `<rect x="${x}" y="${cy - h / 2}" width="${w}" height="${h}" rx="2" fill="${CU}" stroke="#8d5216" stroke-width="1.500"/>`;
const strands = (x, cy, w, h) => [-2, -1, 0, 1, 2].map((i) => line(`M${x} ${cy + i * h * 0.18}L${x + w} ${cy + i * h * 0.32}`, i % 2 ? '#a8651f' : CU, h * 0.2)).join('');
const core = (x, cy, w, h, c, cu, multi) => `${multi ? strands(x + w, cy, cu, h) : solid(x + w, cy, cu, h * 0.5)}${tube(x, cy, w, h, c)}`;
const twist = (x0, x1, y, a, n, c, w, p = 0) => { let d = ''; for (let i = 0; i <= 80; i++) d += `${i ? 'L' : 'M'}${(x0 + ((x1 - x0) * i) / 80).toFixed(1)} ${(y + a * Math.sin((2 * Math.PI * n * i) / 80 + p)).toFixed(1)}`; return line(d, EDGE, w + 2) + line(d, c, w); };
const KAB = {
  nya: { n: 'NYA', full: 'Tek damarlı, tek telli', d: () => core(-6, 65, 200, 34, BR, 90), r: [['Öbür kodu', 'H07V-U'], ['Damar', '1'], ['Tel', 'Tek telli, sert'], ['Kesit', '1,5 – 6 mm²']], use: 'Ev tesisatında, <b>boru içinde</b> kullanılır. Şemalardaki <b>NV(NYA)</b> yazısı bu kabloyu gösterir.' },
  nyaf: { n: 'NYAF', full: 'Tek damarlı, çok telli', d: () => core(-6, 65, 200, 34, BK, 90, 1), r: [['Öbür kodu', 'H07V-K'], ['Damar', '1'], ['Tel', 'Çok telli, esnek'], ['Kesit', '0,5 – 16 mm²']], use: '<b>Pano içinde</b> ve dar yerlerde kullanılır.' },
  nym: { n: 'NYM', full: 'Antigron kablo', d: () => `${[[38, BR], [65, BL], [92, YG]].map(([y, c]) => core(120, y, 90, 20, c, 80)).join('')}${tube(-6, 65, 130, 92, '#c3c9cc')}`, r: [['Öbür kodu', 'NVV'], ['Damar', '2 – 5'], ['Tel', 'Tek telli, sert'], ['Kesit', '1,5 – 25 mm²']], use: 'Dış kılıfı nemden korur. <b>Nemli yerde</b>, sıva üstünde kullanılır.' },
  ttr: { n: 'TTR', full: 'NYMHY', d: () => `${[[38, BR], [65, BL], [92, YG]].map(([y, c]) => core(120, y, 90, 20, c, 70, 1)).join('')}${tube(-6, 65, 130, 92, WH)}`, r: [['Öbür kodu', 'H05VV-F'], ['Damar', '2, 3 ya da daha çok'], ['Tel', 'Çok telli, esnek'], ['Kesit', '0,75 – 6 mm²']], use: '<b>Uzatma kablosunda</b> ve taşınan aletlerde kullanılır.' },
  nyfaz: { n: 'NYFAZ', full: 'Kordon kablo', d: () => `${core(-6, 50, 210, 30, WH, 80, 1)}${core(-6, 80, 210, 30, WH, 80, 1)}`, r: [['Öbür kodu', 'H03VH-H'], ['Damar', '2, yan yana'], ['Tel', 'Çok telli, esnek'], ['Kesit', '0,5 – 1,5 mm²']], use: 'Abajur gibi <b>küçük ev aletlerinde</b> kullanılır. Toprak damarı yoktur.' },
  zil: { n: 'Zil teli', full: 'İki damarlı, ince', d: () => `${line('M236 57L300 46', CU, 5)}${line('M236 73L300 84', CU, 5)}${twist(-6, 236, 65, 9, 5, '#c0392b', 10)}${twist(-6, 236, 65, 9, 5, WH, 10, Math.PI)}`, r: [['Damar', 'Genellikle 2'], ['Tel', 'Tek ya da çok telli'], ['Kesit', '0,5 ve 0,75 mm²']], use: 'Zil ve kapı otomatiği gibi <b>zayıf akım</b> tesisatında kullanılır. 230 V’ta kullanılmaz.' },
  koaks: { n: 'Koaksiyel', full: 'Anten kablosu', d: () => `${solid(230, 65, 72, 9)}${tube(168, 65, 66, 40, WH)}<rect x="106" y="37" width="66" height="56" fill="${TIN}" stroke="#6d7579" stroke-width="1.500"/>${line(Array.from({ length: 8 }, (_, i) => `M${108 + i * 8} 38L${114 + i * 8} 92M${114 + i * 8} 38L${108 + i * 8} 92`).join(''), '#7d8589', 1.5)}${tube(-6, 65, 116, 72, BK)}`, r: [['İç iletken', '1'], ['Dışında', 'Örgü ekran'], ['Taşıdığı', 'Görüntü ve ses sinyali']], use: '<b>Anten ve kamera</b> bağlantısında kullanılır. Örgü ekran dışarıdan gelen paraziti keser.' },
  cat: { n: 'CAT6', full: 'Data kablosu', d: () => `${['#e08a2e', '#3f9b4f', BL, BR].map((c, i) => twist(110, 300, 29 + i * 24, 5, 5, c, 5) + twist(110, 300, 29 + i * 24, 5, 5, WH, 5, Math.PI)).join('')}${tube(-6, 65, 124, 100, '#c3c9cc')}`, r: [['Damar', '8, dört çift'], ['Çiftler', 'Bükümlü'], ['Taşıdığı', 'İnternet, veri']], use: '<b>Bilgisayar ağında</b> kullanılır. Çiftlerin bükümlü olması parazitin etkisini azaltır. Ucuna fiş ve jack bağlamayı <a href="#/konu/rj45?birim=tee9-5">RJ45 ve Ağ Kablosu</a> konusunda öğreneceksin.' },
};
const cable = (k, hide) => pic(310, 130, KAB[k].d(), hide ? 'Sorulan kablo' : `${KAB[k].n} kablo, ucu soyulmuş`);

/* ===================== Kablolar ===================== */
const anat = pic(320, 190, `${[[70, BR], [97, BL], [124, YG]].map(([y, c]) => core(120, y, 90, 20, c, 84)).join('')}${tube(-6, 97, 130, 92, '#c3c9cc')}${t(58, 30, 'Dış kılıf')}${line('M58 36V62', INK, 2)}${t(166, 30, 'Yalıtkan')}${line('M166 36V66', INK, 2)}${t(262, 30, 'İletken')}${line('M262 36V66', INK, 2)}${line('M120 152V162H210V152', INK, 2)}${t(165, 182, 'Damar')}`, 'Üç damarlı kablo: dış kılıf, yalıtkan ve iletken');
const COL = [['Faz', [BR, BK, GY], 'Kahverengi, siyah, gri'], ['Nötr', [BL], 'Mavi'], ['Toprak', [YG], 'Sarı-yeşil']];
const colFig = (() => { let y = 24, s = ''; COL.forEach(([n, c, d]) => { const y0 = y; c.forEach((x) => { s += core(84, y, 84, 20, x, 22); y += 26; }); const m = (y0 + y - 26) / 2 + 5; s += t(10, m, n, 'start', 16) + t(202, m, d.split(', ').length > 1 ? '' : d, 'start'); if (c.length > 1) d.split(', ').forEach((z, i) => { s += t(202, y0 + i * 26 + 5, z[0].toLocaleUpperCase('tr') + z.slice(1), 'start'); }); y += 12; }); return pic(320, y - 12, s, 'Faz kahverengi, siyah ya da gri; nötr mavi; toprak sarı-yeşil'); })();
const K_TANI = `<p><b>İletken</b> akımı taşır. <b>Yalıtkan</b> ona dokunmanı önler. İkisi birlikte bir <b>damardır</b>.</p>${fig(anat)}
  <h3>Damar renkleri</h3>${fig(colFig)}
  <div class="warn"><b>Renge güvenme, ölç</b>Eski ya da yanlış yapılmış tesisatta renkler karışmış olabilir.</div>
  <h3>Tek telli, çok telli</h3><div class="bj-two ld-tools"><figure>${pic(150, 80, core(-6, 40, 90, 26, BR, 50), 'Tek telli damar')}<figcaption><b>Tek telli</b>Sert. Duvar içindeki sabit tesisatta</figcaption></figure><figure>${pic(150, 80, core(-6, 40, 90, 26, BR, 50, 1), 'Çok telli damar')}<figcaption><b>Çok telli</b>Esnek. Hareket eden kablolarda</figcaption></figure></div>`;
// Kesit: [ad, mm², bakır çapı (mm), satırlar, açıklama]
const KES = {
  zil: ['Zil', 0.5, 0.8, [['Kesit', '0,5 mm²', 1], ['Gerilim', '12 V gibi küçük']], 'Zil çok az akım çeker, ince tel yeter.'],
  ayd: ['Lamba', 1.5, 1.38, [['Kesit', '1,5 mm²', 1], ['Sigorta', '10 A'], ['En çok güç', '10 × 230 = 2300 W']], 'Lamba sortisinde <b>en az 1,5 mm²</b> bakır kablo kullanılır. Birçok lambayı besleyen linyede en az 2,5 mm² kullanılır.'],
  priz: ['Priz', 2.5, 1.78, [['Kesit', '2,5 mm²', 1], ['Sigorta', '16 A'], ['En çok güç', '16 × 230 = 3680 W']], 'Prize ütü, ısıtıcı gibi çok akım çeken aletler takılır. <b>En az 2,5 mm²</b> kullanılır.'],
  firin: ['Fırın', 4, 2.26, [['Kesit', '4 mm²', 1], ['Sigorta', '25 A'], ['En çok güç', '25 × 230 = 5750 W']], 'Elektrikli fırın çok akım çeker. Panodan <b>kendi hattı</b> çekilir.'],
};
const kesFig = (k) => { let x = 12; return pic(320, 124, Object.entries(KES).map(([id, [n, a, d]]) => { const r = d * 10, R = r + 14, cx = x + R; x += 2 * R + 14; const on = id === k; return `<g${on ? '' : ' opacity=".38"'}><circle cx="${cx}" cy="50" r="${R}" fill="${BR}" stroke="${on ? OK : EDGE}" stroke-width="${on ? 4 : 1.5}"/><circle cx="${cx}" cy="50" r="${r}" fill="${CU}" stroke="#8d5216" stroke-width="1.500"/>${t(cx, 112, num(a), 'middle', 16)}</g>`; }).join(''), `Kablo kesitleri 0,5 - 1,5 - 2,5 - 4 mm². Seçili: ${KES[k][0]}`); };
const DEV = [['Su ısıtıcı', 2000], ['Ütü', 2400], ['Elektrikli ısıtıcı', 1500], ['Saç kurutma makinesi', 1800], ['Tost makinesi', 1400], ['Televizyon', 100], ['Bilgisayar', 200], ['Süpürge', 800], ['Vantilatör', 50]];
const sum = (l) => l.reduce((a, [, w]) => a + w, 0);
// Sınıra yakın toplamlar kullanılmaz: 16 A sigorta 1,13 katına (18 A) kadar atmayabilir
const load = () => { let l; do { l = shuffle(DEV.slice()).slice(0, 2 + Math.floor(Math.random() * 2)); } while (sum(l) > 3330 && sum(l) < 4400); return l; };
const amp = (w) => num(+(w / 230).toFixed(1));
const loadQ = () => { const l = load(), w = sum(l), bad = w > 3680; return [`16 A’lik priz hattında ${l.map(([n, p]) => `${n.toLocaleLowerCase('tr')} (${p} W)`).join(', ')} birlikte çalışıyor. Ne olur?`, bad ? 'Sigorta bir süre sonra atar' : 'Sorun olmaz', [bad ? 'Sorun olmaz' : 'Sigorta bir süre sonra atar'], `Toplam ${w} W. ${w} / 230 = ${amp(w)} A. ${bad ? '16 A aşıldı.' : '16 A’in altında.'}`]; };
const cabQ = (k, o) => () => ['Bu hangi kablodur?', `${KAB[k].n}: ${KAB[k].full.toLocaleLowerCase('tr')}`.replace('nymhy', 'NYMHY'), o.map((x) => `${KAB[x].n}: ${KAB[x].full.toLocaleLowerCase('tr')}`.replace('nymhy', 'NYMHY')), { nya: 'Bir damar var, dış kılıf yok. İletken tek ve kalın.', nyaf: 'Bir damar var, iletkeni ince tellerden oluşuyor.', nym: 'Dış kılıfı var, damarları tek telli.', ttr: 'Dış kılıfı var, damarları çok telli.', koaks: 'Ortada tek iletken, çevresinde örgü ekran var.', cat: 'Bükümlü dört çift var.' }[k], cable(k, 1)];
const colQ = (c, n, w) => () => ['Bu renk hangi iletkendir?', n, w, 'Faz kahverengi, siyah ya da gri. Nötr mavi, toprak sarı-yeşildir.', pic(310, 90, core(-6, 45, 210, 34, c, 80), 'Sorulan damar')];
const kNext = deckOf(() => [
  ...Array(5).fill(loadQ), cabQ('nya', ['nyaf', 'nym', 'ttr']), cabQ('nyaf', ['nya', 'koaks', 'ttr']), cabQ('nym', ['nyaf', 'ttr', 'cat']), cabQ('ttr', ['nym', 'nya', 'koaks']), cabQ('koaks', ['cat', 'nym', 'zil']), cabQ('cat', ['koaks', 'ttr', 'zil']),
  colQ(BR, 'Faz', ['Nötr', 'Toprak']), colQ(BL, 'Nötr', ['Faz', 'Toprak']), colQ(YG, 'Toprak', ['Faz', 'Nötr']), colQ(BK, 'Faz', ['Nötr', 'Toprak']),
  () => ['Priz hattında en az kaç mm² kullanılır?', '2,5 mm²', ['0,5 mm²', '0,75 mm²', '1,5 mm²'], 'Prize çok akım çeken aletler takılır.'],
  () => ['Lamba sortisinde en az kaç mm² kullanılır?', '1,5 mm²', ['0,5 mm²', '0,75 mm²', '0,22 mm²'], 'Aydınlatma hattının sigortası genellikle 10 A’dir.'],
  () => ['Priz sigortası sürekli atıyor. Ne yapılır?', 'Aynı anda çalışan alet azaltılır', ['Daha büyük sigorta takılır', 'Sigorta telle bağlanır'], 'Büyük sigorta, kablo yanarken bile atmayabilir.'],
  () => ['Uzatma kablosu için hangisi uygundur?', 'TTR', ['NYA', 'Zil teli', 'Koaksiyel'], 'TTR esnektir, toprak damarı da vardır.'],
]);
export const CABLE_TOPIC = {
  id: 'kablolar', title: 'Kablolar', short: 'Damar renkleri, çeşitler, kesit',
  html: tabs([['tani', 'Tanı', K_TANI], ['cesit', 'Çeşit'], ['kesit', 'Kesit'], ['hesap', 'Hesap'], ['soru', 'Alıştırma']], 'kb'),
  mount: (el) => {
    choose($('#kbcesit', el), [['k', Object.entries(KAB).map(([k, v]) => [k, v.n])]], ([k], c) => `${c(0)}${fig(cable(k))}<p><b>${KAB[k].n}</b> · ${KAB[k].full}</p>${rows(KAB[k].r)}<p>${KAB[k].use}</p>`);
    choose($('#kbkesit', el), [['k', Object.entries(KES).map(([k, v]) => [k, v[0]])]], ([k], c) => `<p><b>Kesit</b>, iletken düz kesildiğinde görünen yüzün <b>alanıdır</b>. Birimi mm². Kesiti büyük kablo daha çok akım taşır.</p>${c(0)}${fig(kesFig(k))}${rows(KES[k][3])}<p>${KES[k][4]}</p><div class="warn"><b>Sigortayı büyütme</b>Sigorta kabloyu korur. Daha büyüğü takılırsa sigorta atmadan kablo yanabilir.</div>`);
    example($('#kbhesap', el), [DEV[0], DEV[1]], load, (l, o) => { const w = sum(l), bad = w > 3680; return `<p>Bu aletler aynı priz hattında <b>birlikte</b> çalışıyor. Sigorta 16 A. Dayanır mı?</p>${rows([...l.map(([n, p]) => [n, `${p} W`]), ...(o ? [['Toplam', `${w} W`], ['Akım', `${w} / 230 = ${amp(w)} A`], ['Sonuç', bad ? 'Sigorta bir süre sonra atar' : 'Dayanır', 1]] : [])])}${o ? `<p>${bad ? 'Akım 16 A’i geçti. Aletlerden birini <b>başka hattaki prize</b> tak.' : 'Akım 16 A’in altında kaldı.'}</p>` : ''}`; });
    mountMcq($('#kbsoru', el), kNext); mountTabs(el);
  },
};

/* ===================== Ek ve Bağlantı ===================== */
const cutter = (x, y) => `<path d="M${x - 7} ${y + 8}L${x - 26} ${y + 84}M${x + 7} ${y + 8}L${x + 26} ${y + 84}" stroke="${BAD}" stroke-width="13"/><path d="M${x} ${y - 22}L${x - 15} ${y - 12}L${x - 12} ${y + 14}L${x} ${y + 6}ZM${x} ${y - 22}L${x + 15} ${y - 12}L${x + 12} ${y + 14}L${x} ${y + 6}Z" fill="#7d8589" stroke="#2c3033" stroke-width="2"/><circle cx="${x}" cy="${y + 13}" r="5" fill="#d7dcdf" stroke="#2c3033" stroke-width="2"/>`;
const mark = (x, y, ok) => `<circle cx="${x}" cy="${y}" r="14" fill="${ok ? OK : BAD}"/><path d="${ok ? `M${x - 6} ${y}l5 5 8-10` : `M${x - 5} ${y - 5}l10 10M${x + 5} ${y - 5}l-10 10`}" stroke="#fff" stroke-width="3.500"/>`;
const SOY = [
  ['Kes', 'Kabloyu gereken boyda <b>yan keskiyle</b> kes.', 'Önce enerjiyi kes. Enerjili kabloya alet değdirme.', () => `${tube(-6, 46, 340, 30, BR)}${cutter(200, 46)}`],
  ['Soy', '<b>Kablo soyucuyla</b> uçtan yaklaşık 1 cm yalıtkan çıkar.', 'Soyucuda kablonun kesitine uyan yuvayı seç.', () => `${core(-6, 74, 170, 34, BR, 60)}${tube(246, 74, 50, 34, BR)}${line('M164 112V124H224V112', INK, 2)}${t(194, 144, '1 cm')}${line('M250 36H288M278 28L288 36L278 44', OK, 4)}`],
  ['Kontrol et', 'İletken çizilmiş ya da tel kopmuşsa ucu kes, <b>yeniden soy</b>.', 'Çentikli tel kolay kırılır, dar yerinden ısınır.', () => `${core(-6, 44, 130, 30, BR, 120)}${mark(290, 44, 1)}${core(-6, 110, 130, 30, BR, 120)}<path d="M176 100L183 110L190 100Z" fill="#f7f5ef" stroke="#8d5216" stroke-width="1.500"/>${mark(290, 110, 0)}`],
  ['Ucu hazırla', 'Çok telli kablonun ucuna <b>yüksük</b> tak ve pensesiyle sık.', 'Tek telli kabloya yüksük gerekmez.', () => yuk(78)],
];
const yuk = (y) => `${tube(-6, y, 146, 34, BK)}<path d="M140 ${y - 17}H168L190 ${y - 9}V${y + 9}L168 ${y + 17}H140Z" fill="${BL}" stroke="#274a74" stroke-width="1.500"/><rect x="190" y="${y - 9}" width="92" height="18" rx="2" fill="${TIN}" stroke="#6d7579" stroke-width="1.500"/>${line(`M208 ${y - 8}V${y + 8}M226 ${y - 8}V${y + 8}M244 ${y - 8}V${y + 8}`, '#8b9499', 2)}`;
// Sarım: x'ten başlayan n tur
const coil = (x, y, n) => Array.from({ length: n }, (_, i) => { const d = `M${x + i * 9} ${y + 11}L${x + i * 9 + 5} ${y - 11}`; return line(d, '#8d5216', 8) + line(d, CU, 5.5); }).join('');
const cop = (d) => line(d, '#8d5216', 11) + line(d, CU, 8);
const brIn = (x, c) => `<g transform="translate(${x} 0) rotate(90)">${tube(106, 0, 90, 26, c)}</g>`;
const EK = {
  duz: { n: 'Düz ek', r: [['Nerede', 'Aynı doğrultuda'], ['Nasıl', 'İki uç birbirine sarılır']], x: 'Kısa kalan kabloyu <b>uzatmak</b> için yapılır.', d: () => `${solid(86, 85, 148, 10)}${coil(98, 85, 6)}${coil(172, 85, 6)}${tube(-6, 85, 96, 28, BR)}${tube(230, 85, 96, 28, BR)}` },
  cift: { n: 'Çift düz ek', r: [['Nerede', 'İki damarlı kabloda'], ['Nasıl', 'İki ek yan yana gelmez']], x: 'Ekler <b>kaydırılarak</b> yapılır. Böylece faz ile nötr birbirine değmez.', d: () => `${solid(50, 55, 106, 10)}${coil(60, 55, 4)}${coil(114, 55, 4)}${tube(-6, 55, 60, 26, BR)}${tube(152, 55, 180, 26, BR)}${solid(164, 115, 106, 10)}${coil(174, 115, 4)}${coil(228, 115, 4)}${tube(-6, 115, 174, 26, BL)}${tube(266, 115, 60, 26, BL)}` },
  te: { n: 'T ek', r: [['Nerede', 'Hattın ortasında'], ['Nasıl', 'Yeni uç ana hatta sarılır']], x: 'Ana hattı kesmeden <b>kol almak</b> için yapılır.', d: () => `${solid(86, 55, 148, 10)}${cop('M112 112V46')}${coil(124, 55, 10)}${tube(-6, 55, 96, 28, BR)}${tube(230, 55, 96, 28, BR)}${brIn(112, BR)}` },
  ciftt: { n: 'Çift T ek', r: [['Nerede', 'İki damarlı hattın ortasında'], ['Nasıl', 'Her damara ayrı T ek']], x: 'İki damardan birden kol alınır. Ekler <b>kaydırılır</b>, faz ile nötr birbirine değmez.', d: () => ciftTG() },
  dugum: { n: 'Düğümlü T ek', r: [['Nerede', 'Çekilme olan yerde'], ['Nasıl', 'Önce düğüm, sonra sarım']], x: 'Düğüm, kablo <b>çekilince</b> ekin açılmasını önler.', d: () => `${cop('M106 34V80')}${solid(86, 55, 148, 10)}${cop('M128 112V40Q128 28 117 28Q106 28 106 40')}${cop('M106 72Q106 88 120 88H142Q152 88 152 76V46')}${coil(164, 55, 6)}${tube(-6, 55, 92, 28, BR)}${tube(230, 55, 96, 28, BR)}${brIn(128, BR)}` },
};
const ekFig = (k, hide) => pic(320, 170, EK[k].d(), hide ? 'Sorulan ek' : EK[k].n);
const screw = (x, y) => `<circle cx="${x}" cy="${y}" r="11" fill="#d7dcdf" stroke="#59646b" stroke-width="2"/>${line(`M${x - 6} ${y + 5}L${x + 6} ${y - 5}`, '#59646b', 3)}`;
const BAG = {
  vidali: { n: 'Vidalı klemens', r: [['Sıkan', 'Vida'], ['Sökülür mü?', 'Evet']], x: 'İki ucu karşılıklı tak, vidaları sık. Yalıtkan <b>vidanın altında kalmamalı</b>.', d: () => `${solid(90, 75, 140, 12)}${tube(-6, 75, 108, 28, BR)}${tube(218, 75, 108, 28, BR)}<rect x="106" y="42" width="108" height="66" rx="8" fill="#fff" fill-opacity=".82" stroke="#8b9499" stroke-width="2.500"/>${screw(136, 75)}${screw(184, 75)}` },
  yayli: { n: 'Yaylı klemens', r: [['Sıkan', 'Yay'], ['Sökülür mü?', 'Evet, mandalı kaldır']], x: 'Takılan bütün uçlar <b>birbirine bağlanır</b>. Alet gerekmez, buat içinde çok kullanılır.', d: () => `${[42, 75, 108].map((y) => core(-6, y, 120, 22, BR, 60)).join('')}<rect x="122" y="22" width="120" height="106" rx="8" fill="#e6ebee" fill-opacity=".8" stroke="#8b9499" stroke-width="2.500"/>${[42, 75, 108].map((y) => `<rect x="196" y="${y - 11}" width="72" height="22" rx="5" fill="#e0782e" stroke="#9c4c14" stroke-width="1.500"/>`).join('')}` },
  yuksuk: { n: 'Yüksük', r: [['Nereye', 'Çok telli kablonun ucuna'], ['Sıkan', 'Yüksük pensesi']], x: 'İnce telleri bir arada tutar. Klemense girerken <b>tel dışarıda kalmaz</b>.', d: () => yuk(75) },
  pabuc: { n: 'Kablo pabucu', r: [['Nereye', 'Vida ya da cıvata altına'], ['Sıkan', 'Pabuç pensesi']], x: 'Kalın kabloyu ve <b>toprak hattını</b> cıvataya bağlamak için kullanılır.', d: () => `${tube(-6, 75, 136, 30, YG)}<path d="M126 57H190V93H126Z" fill="${TIN}" stroke="#6d7579" stroke-width="2"/><path d="M190 62L214 52A36 36 0 1 1 214 98L190 88Z" fill="${TIN}" stroke="#6d7579" stroke-width="2"/><circle cx="242" cy="75" r="16" fill="#f7f5ef" stroke="#6d7579" stroke-width="2"/>${line('M146 60V90M166 60V90', '#8b9499', 3)}` },
  ray: { n: 'Ray klemens', r: [['Nerede', 'Panoda, ray üzerinde'], ['Sıkan', 'Vida']], x: 'Panoya giren ve çıkan kablolar burada <b>sırayla</b> bağlanır.', d: () => `<rect x="20" y="64" width="280" height="22" fill="${TIN}" stroke="#6d7579" stroke-width="1.500"/>${[[90, BR], [160, BL], [230, YG]].map(([x, c]) => `<g transform="translate(${x} 0) rotate(90)">${tube(-6, 0, 40, 18, c)}${tube(116, 0, 40, 18, c)}</g><rect x="${x - 28}" y="30" width="56" height="90" rx="5" fill="${c === YG ? '#b9cf6a' : '#d8cdb4'}" stroke="#6b6250" stroke-width="2"/>${screw(x, 48)}${screw(x, 102)}`).join('')}` },
};
const bagFig = (k, hide) => pic(320, 150, BAG[k].d(), hide ? 'Sorulan bağlantı elemanı' : BAG[k].n);
// Topraklı fiş, kapağı açık. i: adım
function plug(i) {
  const on = { 0: [], 1: ['kilif'], 2: ['pe'], 3: ['pe', 'l', 'n'], 4: ['pe', 'l', 'n', 'kel'], 5: ['pe', 'l', 'n', 'kel'] }[i];
  const w = (d, c) => line(d, EDGE, 11) + line(d, c === YG ? '#3f9b4f' : c, 8) + (c === YG ? line(d, '#f2d13c', 2.5) : '');
  const has = (x) => on.includes(x), P = ['M152 176Q148 130 122 84', 'M168 176Q172 130 198 84', 'M160 176C132 150 190 136 168 118Q160 110 160 84'];
  const loose = ['M152 176Q142 160 124 152', 'M168 176Q178 160 196 152', 'M160 176C150 150 176 142 164 112'];
  const term = (x, hot) => `<rect x="${x - 13}" y="54" width="26" height="30" rx="4" fill="#d9b24c" stroke="#8a6a1c" stroke-width="2"/><circle cx="${x}" cy="66" r="7" fill="#f1dc9a" stroke="${hot ? OK : '#8a6a1c'}" stroke-width="${hot ? 4 : 2}"/>`;
  return `<rect x="114" y="4" width="16" height="38" rx="6" fill="${TIN}" stroke="#6d7579" stroke-width="2"/><rect x="190" y="4" width="16" height="38" rx="6" fill="${TIN}" stroke="#6d7579" stroke-width="2"/>
    <path d="M92 36H228Q240 36 240 50V130Q240 160 196 190H124Q80 160 80 130V50Q80 36 92 36Z" fill="#e9ecee" stroke="#59646b" stroke-width="3"/>
    ${term(122, i === 3)}${term(198, i === 3)}${term(160, i === 2)}
    ${i ? [[0, BR, 'l'], [1, BL, 'n'], [2, YG, 'pe']].map(([k, c, n]) => w(has(n) ? P[k] : loose[k], c)).join('') : ''}
    <rect x="140" y="${i ? 168 : 196}" width="40" height="70" rx="4" fill="#fff" stroke="${EDGE}" stroke-width="2"/>
    ${i ? `<rect x="122" y="176" width="76" height="16" rx="5" fill="${has('kel') ? '#59646b' : '#c3c9cc'}" stroke="${i === 4 ? OK : '#2c3033'}" stroke-width="${i === 4 ? 4 : 2}"/><circle cx="131" cy="184" r="4" fill="#fff"/><circle cx="189" cy="184" r="4" fill="#fff"/>` : ''}
    ${t(160, 30, i >= 2 ? 'Toprak' : '', 'middle', 13)}${i >= 3 ? `${t(72, 74, 'Faz', 'end')}${t(248, 74, 'Nötr', 'start')}` : ''}${i === 1 ? `${t(250, 132, 'Toprak', 'start', 13)}${t(250, 148, 'daha uzun', 'start', 13)}${line('M246 130L172 118', INK, 1.6)}` : ''}${i === 4 ? t(206, 222, 'Kelepçe', 'start') : ''}`;
}
const FIS = [
  ['Kapağı geçir', 'Fişi aç. Kapak kablonun üstünden geçiyorsa <b>önce kapağı</b> tak.', 'Sonra unutursan bütün uçları yeniden sökersin.'],
  ['Kılıfı soy', 'Dış kılıfı soy. <b>Toprak damarını</b> öbürlerinden biraz uzun bırak.', 'Kablo çekilip kopacak olursa toprak en son kopar.'],
  ['Toprağı bağla', '<b>Sarı-yeşil</b> damarı ortadaki toprak ucuna bağla.', 'Toprak ucu, fişin yanlarındaki metal parçalara bağlıdır.'],
  ['Faz ve nötrü bağla', '<b>Kahverengi</b> ve <b>mavi</b> damarı iki pime bağla, vidaları sık.', 'Dışarıda ince tel kalmasın. Kalırsa kısa devre olabilir.'],
  ['Kelepçeyi sık', 'Kelepçe <b>dış kılıfı</b> tutmalı, damarları değil.', 'Kablo çekilince yük vidalara binmez.'],
  ['Kontrol et', 'Fiş prizde değilken multimetreyle <b>süreklilik</b> ölç. Pimler arasında ses gelmemeli.', 'Uzatma kablosunda fişin her ucunu prizin aynı ucuyla da ölç. Üçünde de ses gelmeli.'],
];
const plugFig = (i) => pic(320, 236, plug(i), `Topraklı fiş, ${i + 1}. adım: ${FIS[i][0]}`);
const steps = (P, L, d) => { const go = (i, f) => { P.innerHTML = stepper(L, i, d, 'Baştan izle'); bindStep(P, i, L.length, go); if (f) $(f, P).focus({ preventScroll: true }); }; go(0); };
const nameQ = (T, f, q, why) => Object.keys(T).map((k) => () => [q, T[k].n, shuffle(Object.keys(T).filter((x) => x !== k)).slice(0, 3).map((x) => T[x].n), why[k], f(k, 1)]);
const bNext = deckOf(() => [
  ...nameQ(EK, ekFig, 'Bu hangi ektir?', { duz: 'İki kablo aynı doğrultuda birleşmiş.', cift: 'İki damar var, ekler kaydırılmış.', te: 'Ana hatta dik yönde bir kol bağlanmış.', ciftt: 'İki damarın her birinde bir kol var, ekler kaydırılmış.', dugum: 'Kol, sarılmadan önce düğüm yapılmış.' }),
  ...nameQ(BAG, bagFig, 'Bu hangi bağlantı elemanıdır?', { vidali: 'Uçları iki vida sıkıyor.', yayli: 'Turuncu mandallar yayı açıp kapatır.', yuksuk: 'Metal boru, ince telleri bir arada tutar.', pabuc: 'Deliğinden cıvata geçer.', ray: 'Klemensler ray üzerine sıralanmış.' }),
  () => ['Uzatma kablosunda iki pim arasında ses geliyor. Arıza nedir?', 'Faz ile nötr birbirine değiyor', ['Toprak kopuk', 'Arıza yok, böyle olmalı'], 'Pimler arasında süreklilik kısa devredir. Fişi prize takma.', plugFig(5)],
  () => ['Fişin toprağı ile prizin toprağı arasında ses yok. Arıza nedir?', 'Toprak damarı bağlı değil', ['Kısa devre var', 'Arıza yok, böyle olmalı'], 'Üç uçta da ses gelmeli. Toprak yoksa metal gövdeli alet tehlikeli olur.'],
  () => ['Fişte hangi damar biraz uzun bırakılır?', 'Sarı-yeşil', ['Kahverengi', 'Mavi'], 'Kablo çekilirse toprak en son kopar.', plugFig(0)],
  () => ['Fişin kelepçesi neyi tutmalıdır?', 'Dış kılıfı', ['Yalnız damarları', 'Yalnız toprağı'], 'Kablo çekilince uçlar yerinden çıkmaz.'],
  () => ['Gevşek ekte ne olur?', 'Isınır, yangın çıkabilir', ['Gerilim artar', 'Sigorta hemen atar'], 'Gevşek yerin direnci büyüktür. Akım geçince ısınır, ama sigorta atmayabilir.'],
  () => ['Ev tesisatında ek nerede yapılır?', 'Buat içinde', ['Boru içinde', 'Sıvanın altında', 'Kablonun istenen yerinde'], 'Ek yeri sonradan açılıp kontrol edilebilmelidir.'],
  () => ['Soyarken iletken çentiklendi. Ne yapılır?', 'Uç kesilip yeniden soyulur', ['Olduğu gibi kullanılır', 'Üzerine izole bant sarılır'], 'Çentikli yer kırılır ve ısınır.', pic(320, 110, core(-6, 55, 130, 30, BR, 140) + '<path d="M176 45L183 55L190 45Z" fill="#f7f5ef" stroke="#8d5216" stroke-width="1.500"/>', 'Çentikli iletken')],
  () => ['Çok telli kablo vidalı klemense takılacak. Ucuna ne takılır?', 'Yüksük', ['Lehim teli', 'İzole bant', 'Konnektör'], 'Yüksük telleri bir arada tutar.'],
]);
export const SPLICE_TOPIC = {
  id: 'ek-baglanti', title: 'Ek ve Bağlantı', short: 'Kablo soyma, ekler, klemens, fiş',
  html: tabs([['soy', 'Soy'], ['ek', 'Ek'], ['bag', 'Klemens'], ['fis', 'Fiş'], ['soru', 'Alıştırma']], 'ek'),
  mount: (el) => {
    steps($('#eksoy', el), SOY, soyFig);
    choose($('#ekek', el), [['k', Object.entries(EK).map(([k, v]) => [k, v.n])]], ([k], c) => `${c(0)}${fig(ekFig(k))}${rows(EK[k].r)}<p>${EK[k].x}</p><div class="note"><b>Ek nerede yapılır?</b>Yalnız buat içinde. Üzeri izole bantla kapatılır.</div><div class="note"><b>Bugün klemens tercih edilir</b>Buatlarda sarma ek yerine çoğunlukla klemens kullanılır. Daha hızlı yapılır, kolay sökülür.</div><div class="warn"><b>Gevşek ek yangın çıkarır</b>Gevşek yer ısınır ve kıvılcım yapar. Sigorta bunu fark etmeyebilir.</div>`);
    choose($('#ekbag', el), [['k', Object.entries(BAG).map(([k, v]) => [k, v.n])]], ([k], c) => `${c(0)}${fig(bagFig(k))}${rows(BAG[k].r)}<p>${BAG[k].x}</p><div class="note"><b>Son kontrol</b>Kabloyu hafifçe çek. Yerinden oynuyorsa yeniden sık.</div>`);
    steps($('#ekfis', el), FIS, plugFig);
    $('#ekfis', el).insertAdjacentHTML('afterend', '<div class="note"><b>Faz hangi pimde?</b>Fiş prize iki yönde de takılabilir. Hangi pime faz geleceği, takılış yönüne bağlıdır. Şekildeki faz ve nötr bir örnektir. Toprağın yeri ise hiç değişmez.</div><div class="warn"><b>230 V</b>Fişi prize öğretmenin kontrolünden sonra tak. Makaralı uzatma kablosunu tamamen aç, sarılı kalırsa ısınır.</div>');
    mountMcq($('#eksoru', el), bNext); mountTabs(el);
  },
};

// Test soruları da kullanır
const soyFig = (i) => pic(320, 156, SOY[i][3](), `${i + 1}. adım: ${SOY[i][0]}`);
// Çift T ek: iki damar, ekler kaydırılmış
const ciftTG = () => { const kol = (x, y, c) => `<g transform="translate(${x} 0) rotate(90)">${tube(y + 34, 0, 190 - y, 22, c)}</g>`, hat = (x, y, c) => `${solid(x - 22, y, 100, 9)}${cop(`M${x} ${y + 40}V${y - 6}`)}${coil(x + 12, y, 6)}${tube(-6, y, x - 12, 24, c)}${tube(x + 74, y, 260 - x, 24, c)}`; return `${hat(212, 104, BL)}${kol(212, 104, BL)}${hat(92, 42, BR)}${kol(92, 42, BR)}`; };
const ciftT = () => pic(320, 190, ciftTG(), 'Çift T ek: iki damarda kaydırılmış iki kol');
export { soyFig, ciftT, cable, ekFig, bagFig, plugFig, kesFig };
