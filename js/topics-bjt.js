// Transistör: tanıma, anahtar olarak çalışma, multimetreyle uç bulma, alıştırma
import { $, $$, shuffle } from './util.js';
import { svg, label, zigH, mountTabs, mountMcq } from './topics-b6.js';
import { meter, SOCK } from './topics-meter.js';
import { chips, rows, nb, say } from './topics-diode.js';
import { mountInside, mountDrive, mountAmp } from './topics-tran.js';

const CI = '#3a8bd0', LEAD = '#8a9299';
const sub = (a, b) => `${a}<sub>${b}</sub>`;

/* ---------- Çizimler ---------- */
// Transistör sembolü: beyz solda; NPN'de kollektör, PNP'de emiter üstte
function Q(x, y, pnp, let3) {
  const L = (dx, dy, t, an = 'middle') => label(x + dx, y + dy, t, 16, an);
  return `<circle cx="${x}" cy="${y}" r="27" fill="var(--card-2)"/><path d="M${x - 40} ${y}H${x - 10}M${x - 10} ${y - 8}L${x + 14} ${y - 22}V${y - 40}M${x - 10} ${y + 8}L${x + 14} ${y + 22}V${y + 40}"/><path d="M${x - 10} ${y - 16}V${y + 16}" stroke-width="5"/>
    <path d="${pnp ? `M${x - 8} ${y - 9}l11.500 -1.500l-5.500 -8.500z` : `M${x + 13} ${y + 21.5}l-11.500 -1.500l5.500 -8.500z`}" fill="currentColor" stroke="none"/>
    ${let3 ? L(-47, 6, 'B', 'end') + L(22, -32, pnp ? 'E' : 'C', 'start') + L(22, 42, pnp ? 'C' : 'E', 'start') : ''}`;
}
const symQ = (pnp, let3 = true) => svg('0 0 130 100', Q(68, 50, pnp, let3), ` role="img" aria-label="${let3 ? (pnp ? 'PNP' : 'NPN') : 'Sorulan transistör'} sembolü"`);
// TO-92 gövde, düz yüzü bize bakar; bacaklar x - 34, x, x + 34
const PX = [-34, 0, 34];
const part = (x, y, name, legs, h = 62) => `<g stroke="none" fill="none"><g stroke="${LEAD}" stroke-width="5" stroke-linejoin="round"><path d="M${x - 14} ${y + 24}V${y + 32}L${x - 34} ${y + 44}V${y + 24 + h}M${x} ${y + 24}V${y + 24 + h}M${x + 14} ${y + 24}V${y + 32}L${x + 34} ${y + 44}V${y + 24 + h}"/></g>
  <path d="M${x - 33} ${y + 26}V${y - 18}Q${x - 33} ${y - 30} ${x - 21} ${y - 30}H${x + 21}Q${x + 33} ${y - 30} ${x + 33} ${y - 18}V${y + 26}Z" fill="#2a2f32" stroke="#59646b" stroke-width="2"/><text x="${x}" y="${y + 4}" font-size="15" font-weight="800" fill="#fff" text-anchor="middle">${name}</text>
  ${legs.map((t, i) => `<text x="${x + PX[i] + 5}" y="${y + 62}" font-size="14" font-weight="800" fill="currentColor">${t}</text>`).join('')}</g>`;

/* ---------- Tanı ---------- */
const TANI = `<p><b>Transistör</b>, küçük bir akımla büyük bir akımı kontrol eden, üç uçlu yarı iletken devre elemanıdır. <b>T</b> harfi ile temsil edilir. İki görevi vardır: <b>anahtarlama</b> ve <b>yükseltme</b>.</p>
  <div class="tip"><span><b class="in">Musluk gibidir:</b> Musluğu az çevirmek büyük bir su akışını açar ya da keser. Beyzden geçen küçük akım da kollektörden geçen büyük akımı kontrol eder.</span></div>
  <p>Transistörler ikiye ayrılır: <b>BJT</b> akımla, <b>FET</b> gerilimle kontrol edilir. Bu konuda BJT anlatılıyor.</p>
  <h3>Üç ucu var</h3>
  <div class="rk-pic cp-pole">${svg('0 0 330 130', `${part(64, 34, 'BC547', ['C', 'B', 'E'])}${['C: kollektör', 'B: beyz (kontrol ucu)', 'E: emiter'].map((t, i) => label(142, 40 + i * 30, t, 15, 'start')).join('')}`, ' role="img" aria-label="BC547, yazılı yüzü bize bakarken soldan sağa kollektör, beyz, emiter"')}</div>
  <div class="warn"><span>Bacak sırası <b>modele göre değişir</b>. Bağlamadan önce kataloğa bak ya da ölç.</span></div>
  <h3>İki tipi var</h3>
  <div class="bj-two"><figure>${symQ(false)}<figcaption><b>NPN</b>Ok dışarı bakar</figcaption></figure><figure>${symQ(true)}<figcaption><b>PNP</b>Ok içeri bakar</figcaption></figure></div>
  <div class="tip"><span>Ok hep <b>emiterdedir</b> ve akımın yönünü gösterir.</span></div>
  <h3>Üstünde ne yazar?</h3>
  <p>Model adı yazar. Tipi, bacak sırası ve sınır değerleri katalogdan bulunur.</p>
  <div class="tbl-wrap"><table class="tbl"><tr><th>Yazan</th><th>Tipi</th><th>En çok gerilim</th><th>En çok akım</th></tr><tr><td><b>BC547, BC237</b></td><td>NPN</td><td>45 V</td><td>100 mA</td></tr><tr><td><b>BC557</b></td><td>PNP</td><td>45 V</td><td>100 mA</td></tr></table></div>`;

/* ---------- Çalıştır ---------- */
// PNP devresi NPN'in alt üst aynasıdır (kaynak aynı kalır). ask: sonuç gösterilmez
function figSw(pnp, on, ask) {
  const f = (y) => (pnp ? 230 - y : y), lit = on && !ask, cy = f(140);
  const arr = (x, y, d) => `<path d="M${x} ${y}${{ r: 'h26m-8 -7l8 7l-8 7', l: 'h-26m8 -7l-8 7l8 7' }[d]}" stroke="${CI}" stroke-width="2.500"/>`;
  return svg('0 0 320 230', `<path d="M30 107V30H240M30 123V200H240"/><path d="M14 107H46"/><path d="M22 123H38" stroke-width="4.500"/>${label(10, 100, '+', 16)}${label(52, 120, '12 V', 15, 'start')}
    <path d="M240 ${f(30)}V${f(52)}M240 ${f(88)}V${f(100)}M240 ${f(180)}V${f(200)}"/>
    ${lit ? `<circle cx="240" cy="${f(70)}" r="34" fill="#ffd54a" fill-opacity=".3" stroke="none"/>` : ''}<circle cx="240" cy="${f(70)}" r="18" ${lit ? 'fill="#ffd54a"' : ''}/><path d="M227 ${f(70) - 13}l26 26M253 ${f(70) - 13}l-26 26" ${lit ? 'stroke="#6b4c00"' : ''}/>
    ${Q(226, cy, pnp, true).replace(label(179, cy + 6, 'B', 16, 'end'), label(190, cy - 8, 'B', 16, 'end'))}
    <path d="M100 ${f(30)}V${f(62)}M100 ${f(100)}V${cy}H118"/><path d="M100 ${f(100)}L${on ? 100 : 78} ${f(on ? 62 : 68)}" stroke-width="3.500"/><circle cx="100" cy="${f(62)}" r="4" fill="var(--card-2)"/><circle cx="100" cy="${f(100)}" r="4" fill="var(--card-2)"/><circle cx="100" cy="${f(30)}" r="3.500" fill="currentColor" stroke="none"/>
    ${label(112, f(81) + 5, 'S', 15, 'start')}<path d="${zigH(118, cy)}M178 ${cy}H188"/>${label(148, cy + 30, '1 kΩ', 15)}
    ${lit ? `${pnp ? arr(160, cy - 22, 'l') : arr(134, cy - 22, 'r')}${label(124, cy - 17, 'I', 15, 'end')}<path d="M288 64V152M278 140L288 152L298 140" stroke="${CI}" stroke-width="5"/>${label(306, 112, 'I', 18, 'start')}` : ''}`,
    ` role="img" aria-label="${pnp ? 'PNP' : 'NPN'} transistör, beyzde ${on ? 'kapalı' : 'açık'} anahtar, kollektörde lamba${ask ? '' : on ? ': lamba yanıyor' : ': lamba sönük'}"`);
}
function mountRun(P) {
  let t = 'n', on = false;
  const draw = (f) => {
    const pnp = t === 'p';
    P.innerHTML = `<p>S anahtarına bas, lambaya bak.</p>${chips('t', [['n', 'NPN'], ['p', 'PNP']], t)}
      <div class="figure">${figSw(pnp, on)}</div>
      <button class="btn block" data-sw aria-pressed="${on}">${on ? 'Anahtarı aç' : 'Anahtarı kapat'}</button>
      ${rows(on ? [['Beyz akımı', 'var, küçük'], ['Transistör', 'iletir (doyum)'], ['Lamba', 'Yanar', 1]] : [['Beyz akımı', 'yok'], ['Transistör', 'geçirmez (kesim)'], ['Lamba', 'Yanmaz', 1]])}
      <div class="tip"><span>${!on ? 'Beyzden akım geçmeden kollektörden akım geçmez.' : pnp ? 'PNP, beyzi <b>eksiye</b> çekilince iletir.' : 'NPN, beyzine <b>artı</b> gelince iletir.'}</span></div>
      <h3>Doğru polarma</h3>
      ${rows(pnp ? [['Emiter', 'artıya (+)'], ['Beyz', 'eksiye (−)'], ['Kollektör', 'eksiye (−)']] : [['Beyz', 'artıya (+)'], ['Kollektör', 'artıya (+)'], ['Emiter', 'eksiye (−)']])}
      <div class="note"><b>Eşik gerilimi</b>Transistörün iletime geçmesi için B ile E arasındaki gerilim silisyumda en az 0,7 V, germanyumda yaklaşık 0,3 V olmalıdır.</div>`;
    $$('[data-t]', P).forEach((b) => b.addEventListener('click', () => { t = b.dataset.t; on = false; draw(`[data-t=${t}]`); }));
    $('[data-sw]', P).addEventListener('click', () => { on = !on; draw('[data-sw]'); });
    if (f) $(f, P).focus({ preventScroll: true });
  };
  draw();
}

/* ---------- Uçları bul ---------- */
// BC547 ve BC557 bacakları: 1 C, 2 B, 3 E. m: [1-2 arası, 3-2 arası, 1-3 arası]
const JOBS = [
  { n: 'Sağlam NPN', t: 'BC547', m: ['0.65', '0.66', 'OL'], good: true, ok: 'Sağlam, NPN', end: 'Küçük değer (0,65) <b>kollektör</b>, büyük değer (0,66) <b>emiterdir</b>.' },
  { n: 'Sağlam PNP', t: 'BC557', pnp: true, m: ['0.65', '0.66', 'OL'], good: true, ok: 'Sağlam, PNP', end: 'Sabit prob <b>siyah</b> olduğu için PNP. Küçük değer kollektör, büyük değer emiterdir.' },
  { n: 'Kısa devre', t: 'BC547', m: ['0.65', '0.65', '0.00'], ok: 'Bozuk: kısa devre', end: 'C ile E arası <b>0</b>. Akım kontrolsüz geçer. Transistörü değiştir.' },
  { n: 'Kopuk', t: 'BC547', m: ['OL', 'OL', 'OL'], ok: 'Bozuk: kopuk', end: 'Beyzden <b>hiç değer yok</b>. Uçları bilinen transistörde bu, kopuk demektir.' },
];
const Z = 0.7, X = 264, TIP = 152;
function scene(J, k) {
  const on = k > 1, m = J.m[Math.min(k, 4) - 2], sx = (s) => 4 + SOCK[s] * Z, sy = 4 + 284 * Z;
  // [kırmızı, siyah] bacak sırası
  const [r, b] = k === 2 ? (J.pnp ? [0, 1] : [1, 0]) : k === 3 ? (J.pnp ? [2, 1] : [1, 2]) : [0, 2];
  const lead = (s, i, col, low) => { const x = X + PX[i], d = `M${sx(s)} ${sy}C${sx(s)} ${low} ${sx(s) + 20} ${low} ${sx(s) + 36} ${low}H${x - 16}Q${x} ${low} ${x} ${low - 16}V${TIP}`; return `<path d="${d}" stroke="var(--card-2)" stroke-width="9"/><path d="${d}" stroke="${col}" stroke-width="5" stroke-linecap="round"/><circle cx="${x}" cy="${TIP}" r="5" fill="${col}" stroke="#fff" stroke-width="2"/>`; };
  const end = k === 5 && J.good, legs = end ? ['C', 'B', 'E'] : ['1', '2', '3'];
  const badge = k < 5 ? '' : `<circle cx="264" cy="22" r="15" fill="${J.good ? '#12855a' : '#c0392b'}"/><path d="${J.good ? 'M257 22l5 6 10-12' : 'M258 16l12 12M270 16l-12 12'}" stroke="#fff" stroke-width="3.500"/>`;
  return svg('0 0 330 268', `<g transform="translate(4 4) scale(${Z})" stroke="none">${meter({ dial: 'test', red: 'v', com: true, read: on && k < 5 ? m : '', unit: on && k < 5 && m !== 'OL' ? 'V' : '', hl: k === 1 ? 'dial' : k < 5 ? 'disp' : '' })}</g>${part(X, 72, J.t, legs, 56)}${on && k < 5 ? lead('com', b, '#4a5358', 254) + lead('v', r, '#d93025', 234) : ''}${badge}`, ` role="img" aria-label="${J.n} ölçümü, ${k}. adım"`);
}
function mountTest(P) {
  let j = 0, k = 1;
  const draw = (f) => {
    const J = JOBS[j], nj = (j + 1) % JOBS.length, last = k === 5, fix = J.pnp ? 'Siyah' : 'Kırmızı', oth = J.pnp ? 'Kırmızı' : 'Siyah', none = J.m[0] === 'OL';
    const T = ['Kademe', '2 ile 1', '2 ile 3', '1 ile 3', 'Karar'];
    const R = ['Diyot testi ▶|', ...J.m.map((x) => nb(say(x))), `<b>${J.ok}</b>`];
    const tip = ['Transistörü devreden sök. Yazılı yüzü sana baksın.', `${fix} prob <b>2'de sabit</b>, ${oth.toLocaleLowerCase('tr')} prob 1'de.${none ? ' Değer yok!' : ''}`,
      none ? 'Burada da değer yok. Probları değiştirip dene, sonuç aynı.' : `${fix} hâlâ 2'de. İki uçla da değer verdi: <b>2 numara beyz</b>. Sabit prob ${fix.toLocaleLowerCase('tr')}: <b>${J.pnp ? 'PNP' : 'NPN'}</b>.`,
      J.m[2] === 'OL' ? 'Probları ters çevirince de <b>OL</b> görünmeli.' : 'Burada <b>OL</b> görmeliydik!', J.end][k - 1];
    const bad = (last && !J.good) || (k === 4 && J.m[2] !== 'OL');
    P.innerHTML = `<p>Bir örnek seç, adımları izle.</p>${chips('j', JOBS.map((x, i) => [String(i), x.n]), String(j))}
      <div class="figure mt-fig">${scene(J, k)}</div>
      <button class="btn block" data-go>${last ? `Sıradaki: ${JOBS[nj].n}` : 'Sonraki adım'}</button>
      <div class="${bad ? 'warn' : 'tip'} mt-tip dy-tip"><span>${tip}</span></div>
      <ol class="kr-rows mt-rows bj-rows" aria-live="polite">${T.map((t, i) => `<li class="${i < k ? (i === k - 1 ? 'now' : 'ok') : ''}"><span>${t}</span><span>${i < k ? R[i] : ''}</span></li>`).join('')}</ol>`;
    $('[data-go]', P).addEventListener('click', () => { if (last) { j = nj; k = 1; } else k++; draw('[data-go]'); });
    $$('[data-j]', P).forEach((b) => b.addEventListener('click', () => { j = +b.dataset.j; k = 1; draw(); }));
    if (f) $(f, P).focus({ preventScroll: true });
  };
  draw();
}
const SUM = `<h3>Kısaca</h3><div class="tbl-wrap"><table class="tbl">
  <tr><td>İki uçla da değer veren</td><td><b>Beyz</b></td></tr><tr><td>Sabit prob kırmızı</td><td><b>NPN</b></td></tr><tr><td>Sabit prob siyah</td><td><b>PNP</b></td></tr>
  <tr><td>Küçük değer</td><td><b>Kollektör</b></td></tr><tr><td>Büyük değer</td><td><b>Emiter</b></td></tr></table></div>`;

/* ---------- Alıştırma ---------- */
// Her seferinde farklı bacak sırası ve değer
const rnd = (n) => Math.floor(Math.random() * n);
const table = (l) => `<div class="tbl-wrap"><table class="tbl"><tr><th>Kırmızı</th><th>Siyah</th><th>Okunan</th></tr>${l.map(([a, b, v]) => `<tr><td>${a}</td><td>${b}</td><td><b>${nb(say(v))}</b></td></tr>`).join('')}</table></div>`;
function measured(kind) {
  const [b, c, e] = shuffle(['1', '2', '3']), pnp = rnd(2) === 1, lo = 62 + rnd(5), vc = `0.${lo}`, ve = `0.${lo + 1 + rnd(2)}`;
  const line = (x, v) => (pnp ? [x, b, v] : [b, x, v]);
  const fig = table(shuffle([line(c, vc), line(e, ve)])), pins = ['1', '2', '3'];
  if (kind === 'b') return ['Ölçüm sonucu böyle. <b>Beyz</b> hangi uç?', b, [c, e], `${b} numaralı uç öbür ikisiyle de değer veriyor.`, fig];
  if (kind === 't') return ['Ölçüm sonucu böyle. Transistörün <b>tipi</b> ne?', pnp ? 'PNP' : 'NPN', [pnp ? 'NPN' : 'PNP'], `Beyzde sabit kalan prob ${pnp ? 'siyah: PNP' : 'kırmızı: NPN'}.`, fig];
  const col = kind === 'c';
  return [`Ölçüm sonucu böyle. <b>${col ? 'Kollektör' : 'Emiter'}</b> hangi uç?`, col ? c : e, pins.filter((x) => x !== (col ? c : e)), `${col ? 'Küçük' : 'Büyük'} değeri veren uç ${col ? 'kollektördür' : 'emiterdir'}.`, fig];
}
const FIXED = [
  ['Transistörün kontrol ucu hangisidir?', 'Beyz', ['Kollektör', 'Emiter'], 'Beyzden geçen küçük akım, büyük akımı kontrol eder.'],
  ['Transistörün iki temel işi nedir?', 'Anahtarlama ve yükseltme', ['Doğrultma ve filtreleme', 'Isıtma ve aydınlatma', 'Depolama ve sayma'], 'Küçük akımla büyük akımı açar, kapatır ya da yükseltir.'],
  ['Beyz akımı yoksa transistör ne yapar?', 'Akım geçirmez', ['Tam iletir', 'Kısa devre olur'], 'Bu duruma kesim denir.'],
  ['Sembolde ok hangi uçtadır?', 'Emiter', ['Beyz', 'Kollektör'], 'Ok emiterdedir. NPN’de dışarı, PNP’de içeri bakar.'],
  ['Transistörün C ve E uçları arasında iki yönde de <b>0 V</b> okunuyor. Durumu ne?', 'Kısa devre', ['Sağlam', 'Kopuk'], 'Sağlam transistörde C-E arası iki yönde de OL olur.'],
  ['NPN transistörde emiterden çıkan elektronların çoğu nereye gider?', 'Kollektöre', ['Beyze', 'Emitere geri döner'], 'Beyz çok incedir, elektronların pek azı orada kalır.'],
  ['Transistör <b>doyumda</b>. Beyz akımını biraz daha artırdın. Kollektör akımı ne olur?', 'Hemen hemen değişmez', ['İki katına çıkar', 'Sıfır olur'], 'Doyumda akımı yük sınırlar.'],
  ['Lamba kısık yanıyor, beyz akımı artınca parlıyor. Transistör hangi bölgede?', 'Aktif', ['Kesim', 'Doyum'], 'Aktif bölgede kollektör akımı beyz akımıyla birlikte artar.'],
  ['Silisyum transistörün iletime geçmesi için B ile E arası en az kaç volt olmalıdır?', '0,7 V', ['0,3 V', '5 V', '12 V'], 'Germanyum transistörde bu değer yaklaşık 0,3 V’tur.'],
  ['<b>NPN</b> transistörün doğru polarmasında emiter nereye bağlanır?', 'Eksiye (−)', ['Artıya (+)', 'Beyze'], 'NPN’de beyz ve kollektör artıya, emiter eksiye bağlanır.'],
  ['<b>PNP</b> transistörün doğru polarmasında emiter nereye bağlanır?', 'Artıya (+)', ['Eksiye (−)', 'Kollektöre'], 'PNP’de NPN’in tersidir: emiter artıya, beyz ve kollektör eksiye.'],
  ['<b>FET</b> transistör neyle kontrol edilir?', 'Gerilimle', ['Akımla', 'Işıkla'], 'BJT akımla, FET gerilimle kontrol edilir.'],
  ['BC547’den en çok kaç miliamper geçirilebilir?', '100 mA', ['10 mA', '1000 mA', '45 mA'], 'Katalogda 45 V ve 100 mA yazar. Bu değerler aşılırsa transistör bozulur.'],
  ['Transistörü <b>musluğa</b> benzetirsek musluğun vanası hangi uçtur?', 'Beyz', ['Kollektör', 'Emiter'], 'Beyzden geçen küçük akım, büyük akımı kontrol eder.'],
  ['Bacak sırasını bilmiyorsun. Ne yaparsın?', 'Kataloğa bakar ya da ölçerim', ['Ortadakini hep emiter sayarım', 'Rastgele bağlarım'], 'Bacak sırası modele göre değişir.'],
];
let deck = [];
function nextQ() {
  if (!deck.length) {
    deck = shuffle([...FIXED.map((x) => () => x), ...['b', 'b', 't', 't', 'c', 'e'].map((k) => () => measured(k)),
      ...[false, true].map((p) => () => ['Bu transistörün tipi ne?', p ? 'PNP' : 'NPN', [p ? 'NPN' : 'PNP'], p ? 'Emiter oku içeri bakıyor.' : 'Emiter oku dışarı bakıyor.', `<div class="hs-q hs-sym">${symQ(p, false)}</div>`]),
      ...[[false, false], [false, true], [true, false], [true, true]].map(([p, on]) => () => ['Lamba yanar mı?', on ? 'Yanar' : 'Yanmaz', [on ? 'Yanmaz' : 'Yanar'], on ? 'Beyzden akım geçiyor, transistör iletir.' : 'Anahtar açık, beyz akımı yok.', `<div class="figure">${figSw(p, on, true)}</div>`])]);
  }
  const [q, right, wrong, exp, f = ''] = deck.pop()();
  return { html: `<p class="q-text">${q}</p>${f}`, opts: shuffle([right, ...wrong]), right, exp };
}

export const BJT_TOPIC = {
  id: 'transistor', title: 'Transistör', short: 'NPN/PNP, içinde ne olur, anahtar, yükselteç, uç bulma',
  html: `
    <div class="seg bb-tabs dy-tabs" role="tablist" aria-label="Sayfa bölümleri">
      <button role="tab" data-t="tani">Tanı</button><button role="tab" data-t="ic">Çalışma</button><button role="tab" data-t="calis">Devrede</button><button role="tab" data-t="uc">Uçları bul</button><button role="tab" data-t="soru">Alıştırma</button>
    </div>
    <section data-p="tani">${TANI}</section>
    <section data-p="ic"><div id="bjI"></div></section>
    <section data-p="calis"><div id="bjM"></div><div id="bjA"></div><div id="bjD" hidden></div><div id="bjY" hidden></div>
      <details class="fold"><summary>Ek bilgi: akım hesabı</summary><div class="formula">${sub('I', 'C')} = β × ${sub('I', 'B')}</div>
        <p>β akım kazancıdır. β = 100 ise beyzden geçen 0,5 mA, kollektörden 50 mA geçirebilir.</p>
        <p><b>Beyz direnci:</b> 5 V giriş ve 50 mA yük için 0,5 mA gerekir. Tam iletim için 3 katı, 1,5 mA alınır: (5 − 0,7) / 0,0015 ≈ 2870 Ω, standart <b>2,7 kΩ</b>.</p></details>
      <details class="fold"><summary>Ek bilgi: yükseltme</summary><p><b>Aktif bölge:</b> Beyz akımı azsa transistör tam açılmaz. Küçük sinyali büyütür, yükselteç olur.</p></details>
      <div class="warn"><span>Röle ya da motor sürerken ters gerilim için diyot gerekir. <a href="#/konu/role">Röle konusuna git</a></span></div></section>
    <section data-p="uc"><div id="bjB"></div>${SUM}</section>
    <section data-p="soru"><div id="bjQ"></div></section>`,
  mount: (el) => {
    const M = $('#bjM', el), ids = ['bjA', 'bjD', 'bjY'];
    M.innerHTML = chips('m', [['bjA', 'Anahtar'], ['bjD', 'Akım'], ['bjY', 'Yükselteç']], 'bjA');
    $$('[data-m]', M).forEach((b) => b.addEventListener('click', () => {
      ids.forEach((i) => { $('#' + i, el).hidden = i !== b.dataset.m; });
      $$('[data-m]', M).forEach((x) => { x.classList.toggle('on', x === b); x.setAttribute('aria-pressed', x === b); });
    }));
    mountInside($('#bjI', el)); mountDrive($('#bjD', el)); mountAmp($('#bjY', el)); mountRun($('#bjA', el)); mountTest($('#bjB', el)); mountMcq($('#bjQ', el), nextQ); mountTabs(el);
  },
};

// Test soruları da kullanır
export { Q, figSw, symQ, scene as bjtScene, JOBS as BJT_JOBS };
// 7. birim föyleri de kullanır
export { part };
