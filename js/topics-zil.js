// 5.2 Zil tesisatı, kapı otomatiği ve diyafon
import { $, $$, shuffle, store } from './util.js';
import { zilCal, zilSus } from './zil-ses.js';
import { svg, mountTabs, mountMcq } from './topics-b6.js';
import { chips, rows } from './topics-diode.js';
import { pic, t, line, stepper, bindStep, INK, CU } from './topics-solder.js';
import { L, dotAt, RED, BGC } from './topics-devre.js';
import { deckOf, tabs, choose, pick } from './topics-vam.js';
import { example } from './topics-guc.js';

const fig = (s) => `<div class="figure ld-fig">${s}</div>`;
const GREEN = 'var(--good)', DARK = '#2c3033', STEEL = '#c9d0d4', EDGE = '#59646b';

/* ---------- Devre çizimi ---------- */
// g: gruplar. Gruptaki butonlar birbirine paralel, alıcılar da birbirine paralel
// b: [ad], l: [ad, tür]. Yerleri bell() hesaplar
const ZIL = {
  bir: { n: '1 buton, 1 zil', g: [{ b: [['B1']], l: [['Z1', 'zil']] }], x: 'En basit zil devresi. Buton ile zil <b>seri</b> bağlıdır.' },
  ikizil: { n: '1 buton, 2 zil', g: [{ b: [['B1']], l: [['Z1', 'zil'], ['Z2', 'zil']] }], x: 'Ziller birbirine <b>paralel</b> bağlıdır. Biri mutfakta, biri salonda olabilir.' },
  ikibut: { n: '2 buton, 1 zil', g: [{ b: [['B1'], ['B2']], l: [['Z1', 'zil']] }], x: 'Butonlar birbirine <b>paralel</b> bağlıdır. Biri bina girişinde, biri daire kapısında olabilir.' },
};
const BINA = {
  zil: { n: 'İki daire zili', g: [{ b: [['B1'], ['K1']], l: [['Z1', 'zil']] }, { b: [['B2'], ['K2']], l: [['Z2', 'zil']] }], x: 'B butonları bina girişinde, K butonları daire kapısındadır. Her dairenin <b>kendi zili</b> çalar.' },
  kapi: { n: 'Kapı otomatiği', g: [{ b: [['A1'], ['A2']], l: [['KO', 'ko']] }], x: 'A1 birinci, A2 ikinci dairededir. İki buton <b>aynı kilidi</b> açar.' },
  hep: { n: 'Zil ve kapı', g: [{ b: [['B1']], l: [['Z1', 'zil']] }, { b: [['B2']], l: [['Z2', 'zil']] }, { b: [['A1'], ['A2']], l: [['KO', 'ko']] }], x: 'Ziller ve kapı otomatiği aynı trafodan beslenir. Her butonun <b>görevi ayrıdır</b>.' },
};
const btn = (x, n, on) => { const b = on ? 1 : 9, c = on ? RED : 'currentColor'; return `<rect x="${x - 4}" y="64" width="8" height="24" fill="${BGC}" stroke="none"/><g stroke="${c}"><path d="M${x - b} 60V92M${x - b} 76H${x - b - 8}M${x - b - 8} 69V83" stroke-width="3"/></g><circle cx="${x}" cy="63" r="3.500" fill="${BGC}"/><circle cx="${x}" cy="89" r="3.500" fill="${BGC}"/>${L(x + 8, 82, n, 'start', on ? RED : '')}`; };
// Tesisat şeması: soldan Mp ve R uçları, sigorta, zil trafosu; butonlar ve ziller hatlardan aşağı iner
const ad = (x, y, s, c) => L(x, y, s, 'middle', c).replace(/font-size="[^"]*"/, 'font-size="18"');
const pushB = (x, y, n, on) => { const c = on ? RED : 'currentColor', m = y + (on ? 5 : 11); return `<circle cx="${x - 10}" cy="${y}" r="3.500" fill="${BGC}"/><circle cx="${x + 10}" cy="${y}" r="3.500" fill="${BGC}"/><g stroke="${c}"><path d="M${x - 16} ${m}H${x + 16}" stroke-width="4"/><path d="M${x - 5} ${m + 2}V${m + 9}M${x + 5} ${m + 2}V${m + 9}"/><rect x="${x - 9}" y="${m + 9}" width="18" height="5" fill="${BGC}"/></g>${ad(x, y + 47, n, on ? RED : '')}`; };
const load = (x, y, n, k, on) => (k === 'zil'
  ? `<path d="M${x - 17} ${y}H${x + 17}a17 17 0 0 1 -34 0Z" fill="${on ? '#ffc928' : BGC}"/>${on ? `<path d="M${x - 21} ${y + 4}q0 10 7 16M${x + 21} ${y + 4}q0 10 -7 16" stroke="${RED}"/>` : ''}${ad(x, y + 47, n)}`
  : `<rect x="${x - 19}" y="${y - 2}" width="38" height="26" rx="2" fill="${on ? '#ffc928' : BGC}"/><text x="${x}" y="${y + 17}" font-size="16" font-weight="700" text-anchor="middle" fill="${on ? '#3a2c00' : 'currentColor'}" stroke="none">${n}</text>`);
function bell(C, p) {
  const tek = C.g.length === 1, U = 30, F = 60, X = 159, Y = tek ? 136 : 176, n = C.g.reduce((a, g) => a + g.b.length + g.l.length, 0);
  // Tek grupta her şey trafonun sağında, çok grupta alt sırada
  let i = 0; const yer = () => (tek ? 212 + (i++ * 160) / (n - 1) : 28 + (i++ * 344) / (n - 1));
  const G = C.g.map((g) => ({ b: g.b.map(([a]) => [a, yer()]), l: g.l.map(([a, k]) => [a, k, yer()]) }));
  const FB = tek ? F : 104, UB = tek ? U : 121, O = tek ? F : 140, JX = 186, KX = 209;
  let base = '', dots = '', hot = '', sy = '';
  // Hat: uçlar arasında düz çizgi, ara bağlantılara nokta
  const hat = (y, xs) => { const s = [...new Set(xs)].sort((a, b) => a - b); base += `M${s[0]} ${y}H${s.at(-1)}`; dots += s.slice(1, -1).map((x) => dotAt(x, y)).join(''); };
  const sol = G.flatMap((g) => g.b.map((b) => b[1] - 10)), sag = G.flatMap((g) => g.l.map((l) => l[2] + 9));
  if (tek) {
    hat(F, [X, sol[0]]); hat(U, [X, ...sag]);
    if (sol[1]) { base += `M${sol[0]} ${F}L${sol[0] + 11} ${F + 16}H${sol[1]}`; dots += dotAt(sol[0], F); }
  } else {
    base += `M${X} ${F}H${JX}V${FB}M${X} ${U}H${KX}V${UB}`; hat(FB, [JX, ...sol]); hat(UB, [KX, ...sag]);
  }
  G.forEach((g) => {
    const on = g.b.find((b) => b[0] === p);
    hat(O, [...g.b.map((b) => b[1] + 10), ...g.l.map((l) => l[2] - 9)]);
    g.b.forEach(([a, x], k) => { base += `M${x - 10} ${tek && k ? F + 16 : FB}V${Y}M${x + 10} ${O}V${Y}`; sy += pushB(x, Y, a, a === p); });
    g.l.forEach(([a, k, x]) => { base += `M${x - 9} ${O}V${Y}M${x + 9} ${UB}V${Y}`; sy += load(x, Y, a, k, !!on); });
    if (on) {
      const x = on[1], gir = !tek ? `H${JX}V${FB}H${x - 10}` : g.b[0] === on ? `H${x - 10}` : `H${sol[0]}L${sol[0] + 11} ${F + 16}H${x - 10}`;
      g.l.forEach(([, , z]) => { hot += `M${X} ${F}${gir}V${Y}M${x + 10} ${Y}V${O}H${z - 9}V${Y}M${z + 9} ${Y}V${UB}${tek ? '' : `H${KX}V${U}`}H${X}`; });
    }
  });
  const uc = (y, a) => `<path d="M35 ${y}H${a}"/><circle cx="32" cy="${y}" r="3.500" fill="${BGC}"/>`;
  return svg(`0 0 400 ${Y + 56}`, `${uc(U, 109)}${uc(F, 109)}<path d="${base}"/>${hot ? `<path d="${hot}" stroke="${RED}" stroke-width="4.500"/>` : ''}
    <rect x="50" y="${F - 9}" width="38" height="18" fill="${BGC}"/><path d="M50 ${F - 9}L88 ${F + 9}"/><circle cx="69" cy="${F}" r="7"/>
    <circle cx="122" cy="45" r="20"/><circle cx="146" cy="45" r="20"/>${dots}${sy}
    ${L(1, U + 5, 'Mp', 'start').replace(/font-size="[^"]*"/, 'font-size="15"')}${L(8, F + 5, 'R', 'start').replace(/font-size="[^"]*"/, 'font-size="15"')}${L(66, F + 29, '6 A')}${L(136, F + 29, '230/12 V')}`, ` role="img" aria-label="${C.n}${p ? `, ${p} basılı` : ''}"`);
}
const works = (C, p) => C.g.find((g) => g.b.some((b) => b[0] === p))?.l || [];
const does = (l) => (l[0][1] === 'ko' ? 'Kapı açılır' : l.length > 1 ? `${l.map((x) => x[0]).join(' ve ')} çalar` : `${l[0][0]} çalar`);
// Devre seç, butona bas
function lab(box, S) {
  let k = Object.keys(S)[0], p = '', ses = store.get('zilses', 1);
  const go = (f) => {
    const C = S[k], bs = C.g.flatMap((g) => g.b.map((b) => b[0]));
    box.innerHTML = `${chips('k', Object.entries(S).map(([a, v]) => [a, v.n]), k)}${fig(bell(C, p))}
      <p style="margin-bottom:6px"><b>${bs.length > 1 ? `${bs.slice(0, -1).join(', ')} ya da ${bs.at(-1)}` : bs[0]} butonuna bas:</b></p>${chips('p', bs.map((b) => [b, b]), p)}
      <button class="btn ghost block" data-ses>${ses ? 'Sesi kapat' : 'Sesi aç'}</button>
      ${rows([['Butonlar', p ? `${p} basılı` : 'Hiçbiri basılı değil'], ['Sonuç', p ? does(works(C, p)) : 'Akım geçmez', 1]])}<p>${C.x}</p><p class="small muted">R faz, Mp nötr ucudur.</p>`;
    $$('[data-k]', box).forEach((b) => b.addEventListener('click', () => { k = b.dataset.k; p = ''; zilSus(); go(`[data-k=${k}]`); }));
    $$('[data-p]', box).forEach((b) => b.addEventListener('click', () => { const v = b.dataset.p; p = p === v ? '' : v; if (p && ses) zilCal(works(S[k], p)); else zilSus(); go(`[data-p=${v}]`); }));
    $('[data-ses]', box).addEventListener('click', () => { ses = ses ? 0 : 1; store.set('zilses', ses); if (ses && p) zilCal(works(S[k], p)); else zilSus(); go('[data-ses]'); });
    if (f) $(f, box).focus({ preventScroll: true });
  };
  go();
}

/* ===================== Zil Tesisatı ===================== */
const two = (a) => `<div class="bj-two ld-tools">${a.map(([p, n, d]) => `<figure>${p}<figcaption><b>${n}</b>${d}</figcaption></figure>`).join('')}</div>`;
const P = {
  trafo: pic(150, 100, `<rect x="36" y="14" width="78" height="72" rx="5" fill="#e6ebee" stroke="${EDGE}" stroke-width="2.500"/><rect x="30" y="6" width="90" height="16" rx="3" fill="#59646b"/><rect x="30" y="78" width="90" height="16" rx="3" fill="#59646b"/>${[48, 102].map((x) => `<circle cx="${x}" cy="14" r="5" fill="#d7dcdf"/>`).join('')}${[48, 75, 102].map((x) => `<circle cx="${x}" cy="86" r="5" fill="#d7dcdf"/>`).join('')}${t(75, 44, '230 V', 'middle', 15)}${t(75, 66, '8-12 V', 'middle', 15)}`, 'Zil trafosu'),
  buton: pic(150, 100, `<rect x="45" y="10" width="60" height="80" rx="8" fill="#fff" stroke="${EDGE}" stroke-width="2.500"/><circle cx="75" cy="50" r="19" fill="${STEEL}" stroke="${EDGE}" stroke-width="2.500"/><path d="M66 56a9 10 0 0 1 18 0ZM72 60h6" fill="${DARK}" stroke="${DARK}" stroke-width="2"/>`, 'Zil butonu'),
  zil: pic(150, 100, `<rect x="36" y="12" width="78" height="76" rx="10" fill="#fff" stroke="${EDGE}" stroke-width="2.500"/>${line('M52 34H98M52 46H98M52 58H98M52 70H98', '#8b9499', 5)}${line('M24 36q-8 14 0 28M126 36q8 14 0 28', '#d0473a', 3)}`, 'Melodili zil'),
  sig: pic(150, 100, `<path d="M52 8H98V92H52Z" fill="#f4f6f7" stroke="${EDGE}" stroke-width="2.500"/><rect x="60" y="34" width="30" height="32" rx="2" fill="#d7dcdf"/><rect x="65" y="36" width="20" height="16" rx="2" fill="#2f5f8f"/>${t(75, 27, 'C6', 'middle', 15)}<circle cx="75" cy="80" r="6" fill="#d7dcdf" stroke="${EDGE}" stroke-width="1.500"/>`, 'Altı amperlik otomatik sigorta'),
};
const Z_TANI = `<p>Zil, 12 V gibi <b>küçük gerilimle</b> çalışır. Böyle tesisata <b>zayıf akım tesisatı</b> denir.</p>
  ${two([[P.sig, 'Sigorta', 'Trafonun girişini korur. 6 A'], [P.trafo, 'Zil trafosu', '230 V’u 8 ya da 12 V’a düşürür'], [P.buton, 'Zil butonu', 'Yalnız basılıyken akım geçirir'], [P.zil, 'Zil', 'Akım geçince çalar']])}
  <div class="note"><b>Neden trafo var?</b>Kapıdaki butona herkes dokunur. Butona 230 V değil, 12 V gider.</div>
  <div class="warn"><b>Trafonun girişi 230 V</b>Girişi yalnız enerji yokken bağla. Giriş ile çıkış uçlarını karıştırma.</div>`;
// Arıza: [giriş, çıkış, zil (butona basılı), arıza, neden]
const FAULT = [
  ['230 V', '12 V', '0 V', 'Buton ya da kablosu', 'Trafo 12 V veriyor ama butona basınca zile ulaşmıyor. Yol arada kesik.'],
  ['230 V', '12 V', '12 V', 'Zil bozuk', 'Zilin uçlarına 12 V geliyor, zil yine çalmıyor.'],
  ['230 V', '0 V', '0 V', 'Trafo bozuk', 'Girişte 230 V var, çıkışta gerilim yok.'],
  ['0 V', '0 V', '0 V', 'Sigorta ya da enerji', 'Trafonun girişine gerilim gelmiyor. Önce sigortaya bak.'],
];
const faultQ = (i) => () => { const [a, b, c, x, w] = FAULT[i]; return [`Butona basınca zil çalmıyor. Trafo girişi ${a}, çıkışı ${b}, zilin uçları ${c}. Arıza nerede?`, x, FAULT.filter((_, k) => k !== i).map((y) => y[3]), w]; };
const pressQ = (S, k, p) => () => { const C = S[k], r = does(works(C, p)), all = { bir: ['Hiçbiri çalmaz', 'Kapı açılır'], ikizil: ['Z1 çalar', 'Z2 çalar', 'Hiçbiri çalmaz'], ikibut: ['Hiçbiri çalmaz', 'Yarım sesle çalar'], zil: ['Z1 çalar', 'Z2 çalar', 'Z1 ve Z2 çalar', 'Hiçbiri çalmaz'], kapi: ['Kapı açılmaz', 'Zil çalar'], hep: ['Z1 çalar', 'Z2 çalar', 'Kapı açılır', 'Z1 ve Z2 çalar'] }[k]; return [`${p} butonuna basılıyor. Ne olur?`, r, all.filter((x) => x !== r).slice(0, 3), 'Akımın yolunu izle: trafo, buton, alıcı ve yeniden trafo.', bell(C, '')]; };
const zNext = deckOf(() => [
  ...[0, 1, 2, 3].map(faultQ), pressQ(ZIL, 'bir', 'B1'), pressQ(ZIL, 'ikizil', 'B1'), pressQ(ZIL, 'ikibut', 'B1'), pressQ(ZIL, 'ikibut', 'B2'),
  () => ['Zil hiç susmuyor. Nedeni ne olabilir?', 'Buton basılı kalmış', ['Trafo bozuk', 'Sigorta atmış', 'Zilin kablosu kopuk'], 'Buton takılırsa ya da uçları birbirine değerse akım sürekli geçer.'],
  () => ['İki zil birbirine nasıl bağlı?', 'Paralel', ['Seri', 'Bağlı değil'], 'Seri olsalardı 12 V ikisine paylaşılır, zayıf çalarlardı.', bell(ZIL.ikizil, '')],
  () => ['İki buton birbirine nasıl bağlı?', 'Paralel', ['Seri', 'Bağlı değil'], 'Seri olsalardı zil ancak ikisine birden basılınca çalardı.', bell(ZIL.ikibut, '')],
  () => ['Zil trafosu ne yapar?', '230 V’u 12 V’a düşürür', ['12 V’u 230 V’a çıkarır', 'AC’yi DC’ye çevirir', 'Zilin sesini artırır'], 'Butona ve zile küçük gerilim gider.'],
  () => ['Zil butonunun anahtardan farkı nedir?', 'Yalnız basılıyken akım geçirir', ['Her zaman akım geçirir', 'Akımı azaltır', 'Gerilimi düşürür'], 'Elini çekince yay, kontağı açar.'],
  () => ['Zil hattında hangi kablo kullanılır?', '0,5 mm² zil teli', ['2,5 mm² NYA', '4 mm² NYM', 'Koaksiyel'], 'Zil çok az akım çeker.'],
]);
export const BELL_TOPIC = {
  id: 'zil-tesisati', title: 'Zil Tesisatı', short: 'Trafo, buton, zil, arıza bulma',
  html: tabs([['tani', 'Tanı', Z_TANI], ['devre', 'Devre'], ['ariza', 'Arıza'], ['soru', 'Alıştırma']], 'zl'),
  mount: (el) => {
    lab($('#zldevre', el), ZIL);
    example($('#zlariza', el), FAULT[0], () => pick(FAULT), ([a, b, c, x, w], o) => `<p>Butona basınca zil <b>çalmıyor</b>. Trafodan zile doğru sırayla ölçülmüş. Arıza nerede?</p>${rows([['Trafo girişi', a], ['Trafo çıkışı', b], ['Zilin uçları, buton basılı', c], ...(o ? [['Arıza', x, 1]] : [])])}${o ? `<p>${w}</p>` : ''}`);
    $('#zlariza', el).insertAdjacentHTML('afterend', '<div class="note"><b>Zil susmuyorsa</b>Buton basılı kalmıştır ya da butonun iki teli birbirine değiyordur.</div><div class="warn"><b>230 V</b>Trafonun girişini yalnız öğretmenin ölçer.</div>');
    mountMcq($('#zlsoru', el), zNext); mountTabs(el);
  },
};

/* ===================== Kapı Otomatiği ve Diyafon ===================== */
function lock(on) {
  const s = on ? -34 : 0;
  let z = ''; for (let x = 52; x < 148; x += 12) z += `M${x} 108L${x + 8} 48`;
  return pic(320, 168, `<rect x="262" y="0" width="58" height="168" fill="#b98a5a" stroke="#7a5630" stroke-width="2"/><rect x="254" y="30" width="32" height="96" fill="${STEEL}" stroke="${EDGE}" stroke-width="2"/><rect x="256" y="60" width="28" height="36" fill="${DARK}"/>
    <rect x="24" y="30" width="206" height="96" rx="8" fill="#e6ebee" stroke="${EDGE}" stroke-width="3"/>
    <rect x="${104 + s}" y="70" width="90" height="16" fill="#8b9499" stroke="${EDGE}" stroke-width="1.500"/>
    <rect x="46" y="46" width="106" height="64" rx="4" fill="${on ? '#f0a04a' : '#e8d3b4'}" fill-opacity=".75" stroke="#8d5216" stroke-width="2"/>${line(z, CU, 5)}
    <rect x="${188 + s}" y="62" width="92" height="32" rx="3" fill="#aeb7bc" stroke="${EDGE}" stroke-width="2"/>
    ${on ? line('M40 36q-14 42 0 84M158 36q14 42 0 84', '#d0473a', 3) : ''}${t(99, 22, 'Bobin')}${t(on ? 200 : 206, 22, 'Dil')}${t(290, 148, 'Kasa')}`, `Kapı otomatiği, ${on ? 'dil geri çekilmiş, kapı açık' : 'dil yuvada, kapı kilitli'}`);
}
const DIY = [
  ['Ziyaretçi basar', 'Girişteki panelde <b>dairenin butonuna</b> basılır.', 'Her daireye ayrı buton vardır.'],
  ['Dairede çalar', 'Diyafon çalar, kameranın <b>görüntüsü</b> ekrana gelir.', 'Sesli diyafonda kamera ve ekran olmaz.'],
  ['Konuş', 'Konuşma butonuna <b>basılıyken</b> konuşulur, bırakınca dinlenir.', 'Ahizeli modellerde ahizeyi kaldırmak yeter.'],
  ['Kapıyı aç', '<b>Anahtar</b> butonuna basılır, kapı otomatiği dili çeker.', 'Dairelerin hepsi aynı kapı otomatiğini çalıştırır.'],
];
function diy(i) {
  const o = (n) => (i === n ? '#d0473a' : EDGE);
  return pic(320, 196, `${line('M98 70H200', '#8b9499', 5)}${line('M98 92H124V128', '#8b9499', 4)}
    <rect x="18" y="10" width="80" height="140" rx="8" fill="#59646b" stroke="${DARK}" stroke-width="2.500"/><circle cx="58" cy="30" r="11" fill="${DARK}" stroke="${o(1)}" stroke-width="3"/><circle cx="58" cy="30" r="4" fill="#6fa8d8"/>${line('M42 54H74M42 62H74M42 70H74', STEEL, 3)}
    ${[1, 2].map((n) => `<rect x="30" y="${56 + n * 28}" width="56" height="20" rx="4" fill="${i === 0 && n === 1 ? '#ffc928' : '#f4f6f7'}" stroke="${i === 0 && n === 1 ? '#d0473a' : DARK}" stroke-width="2"/>${t(58, 71 + n * 28, `Daire ${n}`, 'middle', 13)}`).join('')}
    <rect x="108" y="126" width="46" height="62" fill="#b98a5a" stroke="#7a5630" stroke-width="2"/>${i === 3 ? `<path d="M108 126L134 134V196L108 188Z" fill="#d9ad7c" stroke="#7a5630" stroke-width="2"/><rect x="134" y="128" width="18" height="58" fill="#3a3f42"/>` : '<circle cx="146" cy="158" r="3.500" fill="#f1dc9a"/>'}
    <rect x="200" y="10" width="108" height="140" rx="8" fill="#f4f6f7" stroke="${DARK}" stroke-width="2.500"/><rect x="212" y="22" width="84" height="60" rx="3" fill="${i ? '#cfe3f2' : DARK}" stroke="${o(1)}" stroke-width="${i === 1 ? 4 : 2}"/>${i ? '<circle cx="254" cy="46" r="11" fill="#59646b"/><path d="M234 80q2 -20 20 -20t20 20Z" fill="#59646b"/>' : ''}
    <circle cx="232" cy="114" r="17" fill="${i === 2 ? '#ffc928' : STEEL}" stroke="${o(2)}" stroke-width="3"/><path d="M228 106a4 4 0 0 1 8 0v6a4 4 0 0 1 -8 0ZM224 112a8 8 0 0 0 16 0M232 120v5" stroke="${DARK}" stroke-width="2"/>
    <circle cx="276" cy="114" r="17" fill="${i === 3 ? '#ffc928' : STEEL}" stroke="${o(3)}" stroke-width="3"/><circle cx="269" cy="114" r="5" stroke="${DARK}" stroke-width="2.500"/>${line('M274 114H286V119M281 114V118', DARK, 2.5)}
    ${i === 1 ? line('M192 26q-8 18 0 36M184 20q-12 24 0 48', '#d0473a', 3) : ''}${t(58, 170, 'Giriş paneli')}${t(254, 170, 'Dairedeki diyafon')}`, `Görüntülü diyafon, ${i + 1}. adım: ${DIY[i][0]}`);
}
const steps = (Q, S, d) => { const go = (i, f) => { Q.innerHTML = stepper(S, i, d, 'Baştan izle'); bindStep(Q, i, S.length, go); if (f) $(f, Q).focus({ preventScroll: true }); }; go(0); };
const wireQ = () => { const n = pick([3, 4, 5, 6, 8, 10]); return [`Binada ${n} daire var. Girişteki ${n} zil butonuna trafodan ve dairelerden toplam kaç tel gelir?`, `${n + 1}`, [n, n * 2, n + 2].map(String), `Her daireye bir tel, bir de bütün butonların ortak teli: ${n} + 1 = ${n + 1}.`]; };
const kNext = deckOf(() => [
  ...['B1', 'K1', 'B2', 'K2'].map((p) => pressQ(BINA, 'zil', p)), ...['A1', 'A2'].map((p) => pressQ(BINA, 'kapi', p)), ...['B1', 'B2', 'A1', 'A2'].map((p) => pressQ(BINA, 'hep', p)), wireQ, wireQ, wireQ,
  () => ['Kapı otomatiğinin dilini ne çeker?', 'Bobinin manyetik alanı', ['Motor', 'Isınan tel', 'Yay'], 'Akım geçince bobin mıknatıs olur, dili çeker.', lock(1)],
  () => ['Bobinden akım geçmiyor. Kapı nasıldır?', 'Kilitli', ['Açık', 'Yarı açık'], 'Yay, dili yuvasına iter.', lock(0)],
  () => ['Kapı butonuna uzun süre basılırsa ne olur?', 'Bobin ısınır', ['Kapı daha hızlı açılır', 'Zil çalar', 'Gerilim artar'], 'Kapı otomatiği kısa süre çalışmak için yapılmıştır.'],
  () => ['A1’e basınca kapı açılıyor, A2’ye basınca açılmıyor. Arıza nerede?', 'A2 butonu ya da kablosu', ['Kapı otomatiği', 'Trafo', 'Sigorta'], 'A1 ile çalıştığına göre trafo ve kapı otomatiği sağlam.', bell(BINA.kapi, '')],
  () => ['DT8 kablonun kaç damarı vardır?', '8', ['2', '4', '12'], 'Diyafon kablosudur. DT12’nin 12 damarı vardır.'],
  () => ['Diyafonda görüntü var, kapı açılmıyor. Önce neye bakılır?', 'Kapı otomatiğine ve kablosuna', ['Kameraya', 'Ekrana', 'Daire ziline'], 'Görüntü geldiğine göre panel ve diyafon enerji alıyor.'],
]);
const KO_NOTE = '<div class="warn"><b>Butona uzun basma</b>Kapı otomatiğinin bobini kısa süre çalışmak için yapılmıştır. Sürekli akım geçerse ısınır, yanabilir.</div>';
export const DOOR_TOPIC = {
  id: 'kapi-otomatigi', title: 'Kapı Otomatiği ve Diyafon', short: 'Kilit, apartman zili, görüntülü diyafon',
  html: tabs([['kilit', 'Kilit'], ['bina', 'Bina'], ['diy', 'Diyafon'], ['soru', 'Alıştırma']], 'kp'),
  mount: (el) => {
    choose($('#kpkilit', el), [['s', [['0', 'Buton bırakıldı'], ['1', 'Buton basılı']]]], ([s], c) => { const on = s === '1'; return `<p><b>Kapı otomatiği</b>, bina kapısını daireden açar. Genellikle 12 V ile çalışır.</p>${c(0)}${fig(lock(on))}${rows([['Bobin', on ? 'Akım geçer, mıknatıs olur' : 'Akım geçmez'], ['Dil', on ? 'Geri çekilir' : 'Yuvasında'], ['Kapı', on ? 'Açılır' : 'Kilitli', 1]])}<p>Röle gibi çalışır. Röle kontağı, kapı otomatiği <b>kilidin dilini</b> çeker.</p>${KO_NOTE}`; });
    lab($('#kpbina', el), BINA);
    $('#kpbina', el).insertAdjacentHTML('afterend', '<div class="note"><b>Girişe kaç tel gider?</b>Bütün butonların bir ucu ortaktır. Her dairenin ziline bir tel daha gider. 4 dairede 4 + 1 = 5 tel olur.</div>');
    steps($('#kpdiy', el), DIY, diy);
    $('#kpdiy', el).insertAdjacentHTML('afterend', `<h3>Parçaları</h3>${rows([['Giriş paneli', 'Buton, kamera, mikrofon'], ['Daire diyafonu', 'Ekran, hoparlör, butonlar'], ['Santral', 'Besleme ve dağıtım'], ['Kablo', 'DT8: 8 × 0,22 mm²']])}<p>Uçların yeri markaya göre değişir. Bağlantıyı <b>kendi şemasına</b> göre yap.</p>`);
    mountMcq($('#kpsoru', el), kNext); mountTabs(el);
  },
};

// Test soruları da kullanır
export { bell, btn, ZIL, BINA, lock, diy };
