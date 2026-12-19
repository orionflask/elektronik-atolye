// Multimetre Kullanımı: tanıma, adım adım ölçme, breadboardda ölçme, alıştırma
import { $, $$, shuffle } from './util.js';
import { RES_DEFS, svg, mountTabs, mountMcq, mountBoardMeter, BOARD_METER_HTML } from './topics-b6.js';
import { resAt } from './topics-ohm.js';

const HL = '#35e08f';                            // çizimde bakılacak yerin çerçevesi
const DIAL = [['off', 'OFF'], ['dcv', 'DCV'], ['acv', 'ACV'], ['ohm', 'Ω'], ['test', '▶| •)))'], ['ma', 'mA'], ['a10', '10A']];
const SOCK = { a10: 55, com: 120, v: 185 };
const ang = (i) => ((-135 + 45 * i) * Math.PI) / 180;
const C = { x: 120, y: 164, r: 78 };
const at = (i) => [C.x + C.r * Math.sin(ang(i)), C.y - C.r * Math.cos(ang(i))];

// 240×318'lik multimetre. o = {dial, read, unit, red: soket, com: bool, hl}
function meter(o = {}) {
  const d = Math.max(0, DIAL.findIndex(([k]) => k === o.dial)), a = ang(d);
  const ring = (on, shape) => (on ? `<${shape} stroke="${HL}" stroke-width="5" fill="none"/>` : '');
  return `<rect x="2" y="2" width="236" height="314" rx="22" fill="#f2b632" stroke="#b97f0c" stroke-width="2"/><rect x="12" y="12" width="216" height="294" rx="15" fill="#2d3134"/><path d="M28 242H212" stroke="#555c61" stroke-width="2"/>
    <rect x="28" y="22" width="184" height="54" rx="6" fill="#bcd3b1" stroke="#7f9875"/>
    <text x="150" y="61" font-family="ui-monospace,Consolas,monospace" font-size="34" font-weight="700" text-anchor="end" fill="#1d2a1a">${o.read || ''}</text><text x="158" y="61" font-size="18" font-weight="700" fill="#1d2a1a">${o.unit || ''}</text>
    ${ring(o.hl === 'disp', 'rect x="28" y="22" width="184" height="54" rx="6"')}
    <circle cx="${C.x}" cy="${C.y}" r="50" fill="#1b1e20" stroke="#555"/><circle cx="${C.x}" cy="${C.y}" r="37" fill="#3a3f43"/>
    <path d="M${C.x - 34 * Math.sin(a)} ${C.y + 34 * Math.cos(a)}L${C.x + 48 * Math.sin(a)} ${C.y - 48 * Math.cos(a)}" stroke="#f2b632" stroke-width="8" stroke-linecap="round"/>
    ${ring(o.hl === 'dial', `circle cx="${C.x}" cy="${C.y}" r="51"`)}
    ${DIAL.map(([, t], i) => { const [x, y] = at(i); return `<text x="${(x + (i === 4 ? 4 : 0)).toFixed(1)}" y="${(y + 5 + (i === 3 ? 4 : 0)).toFixed(1)}" font-size="${i === 4 ? 13 : 16}" font-weight="800" text-anchor="middle" fill="${o.dial && d === i ? '#f2b632' : '#e6e6e6'}">${t}</text>`; }).join('')}
    ${Object.entries(SOCK).map(([k, x]) => {
      const plug = o.red === k ? '#e53935' : o.com && k === 'com' ? '#000' : null;
      return `<text x="${x}" y="261" font-size="14" font-weight="800" text-anchor="middle" fill="#e6e6e6">${{ a10: '10A', com: 'COM', v: 'VΩmA' }[k]}</text>
        <circle cx="${x}" cy="284" r="13" fill="${plug || '#15181a'}" stroke="${plug ? '#fff' : '#777'}" stroke-width="2"/><circle cx="${x}" cy="284" r="4" fill="#777"/>${ring(o.hl === k || (o.hl === 'sock' && plug), `circle cx="${x}" cy="284" r="16"`)}`;
    }).join('')}`;
}

/* ---------- Tanı ---------- */
const PARTS = {
  disp: ['Ekran', 'Ölçülen değer burada okunur.<ul><li><b>OL</b> ya da solda <b>1</b>: değer kademeyi aşıyor ya da uçlar boşta.</li><li><b>−</b> işareti: problar ters bağlı.</li><li><b>Pil simgesi</b>: multimetrenin pili zayıf.</li></ul>'],
  dial: ['Kademe anahtarı', 'Ne ölçeceğini bununla seçersin. Ölçüm sırasında <b>çevirme</b>.'],
  off: ['OFF', 'Kapalı. İşin bitince buraya getir, pil boşalmasın.'],
  dcv: ['DCV (V⎓)', '<b>Doğru gerilim</b>: pil, adaptör, devre içi.'],
  acv: ['ACV (V~)', '<b>Alternatif gerilim</b>: trafo çıkışı, priz.'],
  ohm: ['Ω', '<b>Direnç</b>. Devrede enerji yokken ölçülür.'],
  test: ['▶| ve •)))', '<b>Diyot testi</b> ve <b>süreklilik</b>. Süreklilikte yol sağlamsa cihaz öter.'],
  ma: ['mA', '<b>Küçük akım</b>: LED, sensör. En çok yaklaşık 200 mA.'],
  a10: ['10A', '<b>Büyük akım</b>: motor, lamba. Kırmızı prob da 10A soketine geçer.'],
  's-a10': ['10A soketi', 'Kırmızı prob yalnız <b>büyük akım</b> ölçerken buraya takılır. İş bitince geri al.'],
  's-com': ['COM soketi', '<b>Siyah prob</b> her ölçümde burada kalır.'],
  's-v': ['VΩmA soketi', '<b>Kırmızı prob</b> çoğu ölçümde buradadır: gerilim, direnç, küçük akım, test.'],
};
// Uçlar boştayken gerçek cihazın gösterdiği
const IDLE = { dcv: ['0.00', 'V⎓'], acv: ['0.0', 'V~'], ohm: ['OL', 'Ω'], test: ['OL', ''], ma: ['0.0', 'mA'], a10: ['0.00', 'A'] };
function mountParts(P) {
  let sel = null, dial = 'off';
  const draw = (focus) => {
    const s = sel?.startsWith('s-') ? sel.slice(2) : null, [read, unit] = IDLE[dial] || ['', ''];
    const hit = (k, shape) => `<${shape} data-k="${k}" role="button" tabindex="0" aria-label="${PARTS[k][0]}" aria-pressed="${k === sel}" fill="transparent"/>`;
    P.innerHTML = `<p>Multimetre <b>gerilim, akım ve direnç</b> ölçer. Üzerinde bir yere dokun, ne olduğunu oku.</p>
      <svg class="mt-big" viewBox="0 0 240 318" role="group" aria-label="Multimetre">${meter({ dial, read, unit, hl: s || (DIAL.some(([k]) => k === sel) ? 'dial' : sel) })}
        ${hit('disp', 'rect x="28" y="22" width="184" height="54"')}${hit('dial', `circle cx="${C.x}" cy="${C.y}" r="48"`)}
        ${DIAL.map(([k], i) => { const [x, y] = at(i); return hit(k, `circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="25"`); }).join('')}
        ${Object.entries(SOCK).map(([k, x]) => hit(`s-${k}`, `rect x="${x - 30}" y="246" width="60" height="58"`)).join('')}</svg>
      <div class="note mt-info" aria-live="polite">${sel ? `<b>${PARTS[sel][0]}</b>${PARTS[sel][1]}` : '<b>Dokun</b>Ekran, kademeler ve soketler dokununca açıklanır.'}</div>`;
    $$('[data-k]', P).forEach((g) => {
      const go = (f) => { sel = g.dataset.k; if (DIAL.some(([k]) => k === sel)) dial = sel; draw(f); };
      g.addEventListener('click', () => go());
      g.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(true); } });
    });
    if (focus) $(`[data-k="${sel}"]`, P).focus();
  };
  draw();
}

/* ---------- Ölç ---------- */
const cap = (t) => `<text x="260" y="226" font-size="15" font-weight="700" text-anchor="middle" fill="currentColor">${t}</text>`;
const LEAD = '#8a9299';
// Akım devresi: 3. adımda üst kablo açılır
const loop = (open, part) => `<path d="M238 84H222V186H252M268 186H296V84H282${open ? '' : 'M238 84H282'}" stroke="currentColor" stroke-width="3"/><path d="M252 172V200M268 179V193" stroke="currentColor" stroke-width="4"/>
  <circle cx="296" cy="136" r="15" fill="var(--card)" stroke="currentColor" stroke-width="3"/>${part}`;
const V = 'Siyah: COM<br>Kırmızı: VΩmA', STD = 'Siyah prob her ölçümde <b>COM</b> soketindedir.';
const JOBS = [
  {
    k: 'dcv', n: 'Gerilim', dial: 'dcv', red: 'v', read: '9.12', unit: 'V⎓', p: [238, 282, 82],
    rows: ['DCV (V⎓)', V, 'İki uca, <b>paralel</b>', '9,12 V'],
    tips: ['Değeri bilmiyorsan <b>en büyük kademeden</b> başla.', STD, 'Kırmızı <b>+</b> uca, siyah <b>−</b> uca değer.', 'Başta <b>−</b> görünürse problar ters. Zararı yok.'],
    pic: () => `<rect x="214" y="90" width="92" height="112" rx="8" fill="#2d3134"/><path d="M214 98a8 8 0 0 1 8-8h76a8 8 0 0 1 8 8v26h-92z" fill="#d88a1c"/><rect x="229" y="80" width="18" height="11" rx="2" fill="#b8c0c5"/><rect x="271" y="80" width="22" height="11" rx="2" fill="#b8c0c5"/>
      <text x="238" y="115" font-size="19" font-weight="800" text-anchor="middle" fill="#fff">+</text><text x="282" y="115" font-size="19" font-weight="800" text-anchor="middle" fill="#fff">−</text><text x="260" y="172" font-size="25" font-weight="800" text-anchor="middle" fill="#fff">9 V</text>${cap('Pil')}`,
  },
  {
    k: 'ohm', n: 'Direnç', dial: 'ohm', red: 'v', read: '4.68', unit: 'kΩ', p: [222, 298, 130],
    rows: ['Ω', V, 'Direncin iki ucuna', '4,68 kΩ'],
    tips: ['!Önce devrenin <b>enerjisini kes</b>.', STD, 'Direncin bir ucunu devreden ayır. İki uca birden <b>elinle dokunma</b>.', '<b>OL</b> ya da <b>1</b> görünürse bir büyük kademeye geç.'],
    pic: () => `<path d="M210 130H310" stroke="${LEAD}" stroke-width="4"/>${resAt(4700, 260, 130, 84)}${cap('4,7 kΩ direnç')}`,
  },
  {
    k: 'ma', n: 'Akım', dial: 'ma', red: 'v', read: '18.6', unit: 'mA', p: [238, 282, 84],
    rows: ['mA', V, 'Devreyi aç, araya <b>seri</b>', '18,6 mA'],
    tips: ['Bu kademe en çok yaklaşık <b>200 mA</b> ölçer.', 'Daha büyük akımda kırmızı prob <b>10A</b> soketine geçer.', '!Probları pilin iki ucuna <b>asla</b> değdirme, kısa devre olur.', 'Bitince kademeyi akımda <b>bırakma</b>.'],
    pic: (k) => `${loop(k > 2, '<path d="M288 130h16l-8 12zM288 143h16" fill="#e53935" stroke="#e53935" stroke-width="2"/>')}${cap('LED devresi')}`,
  },
  {
    k: 'acv', n: 'AC gerilim', dial: 'acv', red: 'v', read: '12.4', unit: 'V~', p: [246, 274, 138],
    rows: ['ACV (V~)', V, 'İki uca, <b>paralel</b>', '12,4 V'],
    tips: ['Trafo çıkışı ve priz <b>alternatif</b> gerilim verir.', STD, 'AC\'de probların yönü <b>fark etmez</b>.', 'Okunan değer <b>etkin (rms)</b> değerdir.'],
    pic: () => `<rect x="214" y="96" width="92" height="84" rx="6" fill="#4b555b"/><rect x="226" y="118" width="68" height="40" rx="5" fill="#2d3134"/><circle cx="246" cy="138" r="8" fill="#b8c0c5"/><circle cx="274" cy="138" r="8" fill="#b8c0c5"/><text x="260" y="174" font-size="13" font-weight="800" text-anchor="middle" fill="#fff">12 V~</text>${cap('Trafo çıkışı')}`,
    warn: '<b>Priz ve pano tehlikelidir</b>Öğretmenin yanında olmadan ölçme. Priz için en az <b>CAT II</b>, pano için <b>CAT III</b> cihaz gerekir. Kablosu yırtık probu kullanma.',
  },
  {
    k: 'cont', n: 'Süreklilik', dial: 'test', red: 'v', read: '0.3', unit: '•)))', p: [222, 298, 120],
    rows: ['•)))', V, 'Kablonun iki ucuna', 'Bip: sağlam'],
    tips: ['!Önce devrenin <b>enerjisini kes</b>.', STD, 'Kablo, sigorta ve lehim böyle denenir.', '<b>Ses yoksa</b> ve OL yazıyorsa kopuktur.'],
    pic: () => `<path d="M222 120V136C222 190 260 150 260 176S298 190 298 136V120" stroke="#2f7fd1" stroke-width="9" stroke-linecap="butt"/><path d="M222 112V136M298 112V136" stroke="#c9803c" stroke-width="5"/>${cap('Kablo')}`,
  },
  {
    k: 'diode', n: 'Diyot testi', dial: 'test', red: 'v', read: '0.62', unit: 'V', p: [222, 298, 130],
    rows: ['▶|', V, 'Kırmızı anoda, siyah katoda', '0,62 V'],
    tips: ['!Önce devrenin <b>enerjisini kes</b>.', STD, '<b>Çizgili</b> uç katottur.', 'Ters çevirince <b>OL</b> görünmeli. İki yönde aynıysa diyot bozuk.'],
    pic: () => `<path d="M210 130H310" stroke="${LEAD}" stroke-width="4"/><rect x="236" y="117" width="48" height="26" rx="4" fill="#23282b" stroke="#59646b"/><rect x="269" y="117" width="7" height="26" fill="#d5dadd"/>${cap('Diyot')}`,
  },
  {
    k: 'a10', n: 'Büyük akım', dial: 'a10', red: 'a10', read: '1.24', unit: 'A', p: [238, 282, 84],
    rows: ['10A', 'Siyah: COM<br>Kırmızı: <b>10A</b>', 'Devreyi aç, araya <b>seri</b>', '1,24 A'],
    tips: ['Motor ve lamba gibi <b>çok akım çeken</b> devreler için.', 'Kırmızı prob bu kez <b>10A</b> soketinde.', 'Ölçümü <b>kısa tut</b>, 10 saniyeyi geçme.', '!Bitince kırmızı probu <b>VΩmA</b> soketine geri tak.'],
    pic: (k) => `${loop(k > 2, '<text x="296" y="142" font-size="17" font-weight="800" text-anchor="middle" fill="currentColor">M</text>')}${cap('Motor devresi')}`,
  },
];
const Z = 0.7;
function scene(J, k) {
  const sx = (s) => 4 + SOCK[s] * Z, sy = 4 + 284 * Z, [x1, x2, y] = J.p;
  const lead = (d, col, tip) => `<path d="${d}" stroke="var(--card-2)" stroke-width="9"/><path d="${d}" stroke="${col}" stroke-width="5" stroke-linecap="round"/>${tip ? `<circle cx="${tip[0]}" cy="${tip[1]}" r="5" fill="${col}" stroke="#fff" stroke-width="2"/>` : ''}`;
  let w = '';
  if (k === 2) w = lead(`M${sx('com')} ${sy}C${sx('com')} 262 150 258 176 258`, '#4a5358') + lead(`M${sx(J.red)} ${sy}C${sx(J.red)} 244 160 244 186 244`, '#d93025');
  if (k > 2) {
    const top = y - 34;
    w = lead(`M${sx('com')} ${sy}C${sx('com')} 264 130 258 170 258H296C320 258 323 246 323 226V${top + 20}C323 ${top - 8} ${x2} ${top - 8} ${x2} ${y}`, '#4a5358', [x2, y])
      + lead(`M${sx(J.red)} ${sy}C${sx(J.red)} 244 ${J.red === 'v' ? 160 : 110} 242 178 242C194 242 196 232 196 216V${top + 20}C196 ${top - 8} ${x1} ${top - 8} ${x1} ${y}`, '#d93025', [x1, y]);
  }
  return svg('0 0 330 268', `<g transform="translate(4 4) scale(${Z})" stroke="none">${meter({ dial: J.dial, red: k > 1 ? J.red : null, com: k > 1, read: k > 3 ? J.read : '', unit: k > 3 ? J.unit : '', hl: ['dial', 'sock', '', 'disp'][k - 1] })}</g><g stroke="none">${J.pic(k)}</g>${w}`,
    ` role="img" aria-label="${J.n} ölçümü, ${k}. adım"`);
}
function mountHow(P) {
  let j = 0, k = 1, more = false;
  const draw = (focus) => {
    const J = JOBS[j], end = k === 4, tip = J.tips[k - 1], bad = tip[0] === '!', nx = JOBS[(j + 1) % (more ? JOBS.length : 3)];
    const chip = (x) => `<button class="chip ${x === J ? 'on' : ''}" data-j="${JOBS.indexOf(x)}">${x.n}</button>`;
    P.innerHTML = `<p>Ne ölçeceğini seç, adımları izle.</p>
      <div class="chips">${JOBS.slice(0, 3).map(chip).join('')}${more ? JOBS.slice(3).map(chip).join('') : '<button class="chip" data-a="more">Diğerleri…</button>'}</div>
      <div class="figure mt-fig">${scene(J, k)}</div>
      <ol class="kr-rows mt-rows" aria-live="polite">${['Kademe', 'Soketler', 'Bağla', 'Oku'].map((t, i) => `<li class="${i < k ? (i === k - 1 ? 'now' : 'ok') : ''}"><span>${t}</span><span>${i < k ? J.rows[i] : ''}</span></li>`).join('')}</ol>
      <div class="${bad ? 'warn' : 'tip'} mt-tip">${bad ? tip.slice(1) : tip}</div>
      <button class="btn block" data-a="go">${end ? `Sıradaki: ${nx.n}` : 'Sonraki adım'}</button>
      ${J.warn ? `<div class="warn">${J.warn}</div>` : ''}`;
    const go = $('[data-a=go]', P);
    go.addEventListener('click', () => { if (end) { j = JOBS.indexOf(nx); k = 1; } else k++; draw(true); });
    $$('[data-j]', P).forEach((b) => b.addEventListener('click', () => { j = +b.dataset.j; k = 1; draw(); }));
    $('[data-a=more]', P)?.addEventListener('click', () => { more = true; draw(); });
    if (focus) go.focus({ preventScroll: true });
  };
  draw();
}

/* ---------- Alıştırma ---------- */
const PARL = 'Paralel: devre çalışırken iki uca', SERI = 'Seri: devreyi açıp araya', DEAD = 'Enerjiyi kesip elemanın iki ucuna';
const TASKS = [
  ['9 V pilin gerilimini ölçeceksin.', 'DCV', 'VΩmA', PARL, 'Pil doğru gerilim verir.'],
  ['Trafonun 12 V AC çıkışını ölçeceksin.', 'ACV', 'VΩmA', PARL, 'Trafo çıkışı alternatif gerilimdir.'],
  ['1 kΩ direncin sağlam olup olmadığına bakacaksın.', 'Ω', 'VΩmA', DEAD, 'Direnç enerjisiz ölçülür.'],
  ['LED\'den geçen 15 mA akımı ölçeceksin.', 'mA', 'VΩmA', SERI, 'Küçük akım mA kademesinde ölçülür.'],
  ['Motorun çektiği 2 A akımı ölçeceksin.', '10A', '10A', SERI, '2 A, mA kademesi için çok büyüktür.'],
  ['Adaptörün 5 V DC çıkışını ölçeceksin.', 'DCV', 'VΩmA', PARL, 'Adaptör çıkışı doğru gerilimdir.'],
];
const FIXED = [
  ['Direnç ölçerken ekranda <b>OL</b> yazıyor. Neden?', 'Değer kademeyi aşıyor ya da direnç kopuk', ['Multimetrenin pili bitmiş', 'Problar ters bağlı', 'Direnç 0 Ω'], 'Önce bir büyük kademeyi dene. Hâlâ OL ise direnç kopuktur.'],
  ['Pili ölçtün, ekranda <b>−9.1</b> yazıyor. Neden?', 'Problar ters bağlı', ['Pil bitmiş', 'Kademe yanlış', 'Multimetre bozuk'], 'DC ölçümde eksi işareti ters bağlantıyı gösterir. Zararı yoktur.'],
  ['Akım ölçümü bitti. İlk ne yaparsın?', 'Kırmızı probu VΩmA soketine alırım', ['Probları pile değdiririm', 'Siyah probu 10A soketine alırım', 'Kademeyi mA konumunda bırakırım'], 'Prob 10A soketinde unutulursa sonraki gerilim ölçümünde kısa devre olur.'],
  ['Süreklilik testinde ses gelmiyor. Ne anlarsın?', 'Yol kopuk', ['Yol sağlam', 'Gerilim çok yüksek', 'Akım çok büyük'], 'Bip sesi yalnız sağlam yolda gelir.'],
  ['Gerilimin kaç volt olduğunu bilmiyorsun. Hangi kademeden başlarsın?', 'En büyük kademeden', ['En küçük kademeden', 'Ω kademesinden', 'mA kademesinden'], 'Büyükten başlar, değeri görünce küçültürsün.'],
  ['Siyah prob hangi sokete takılır?', 'COM', ['VΩmA', '10A', 'Fark etmez'], 'Siyah prob her ölçümde COM soketindedir.'],
];
const DECK = [
  ...TASKS.flatMap(([q, d, s, c, e]) => [
    { q: `${q} <b>Kademe</b> hangisi?`, right: d, opts: [d, ...shuffle(['DCV', 'ACV', 'Ω', 'mA', '10A'].filter((x) => x !== d)).slice(0, 3)], exp: e },
    { q: `${q} <b>Kırmızı prob</b> hangi sokete?`, right: s, opts: ['COM', 'VΩmA', '10A'], exp: s === '10A' ? 'Büyük akımda kırmızı prob 10A soketine geçer.' : 'Büyük akım dışında kırmızı prob VΩmA soketindedir.' },
    { q: `${q} <b>Nasıl bağlarsın</b>?`, right: c, opts: [PARL, SERI, DEAD], exp: { [PARL]: 'Gerilim paralel ölçülür.', [SERI]: 'Akım cihazın içinden geçmelidir, bu yüzden seri bağlanır.', [DEAD]: 'Devrede enerji varken direnç ölçülmez.' }[c] },
  ]),
  ...FIXED.map(([q, right, w, exp]) => ({ q, right, opts: [right, ...w], exp })),
];
let deck = [];
const nextQ = () => {
  if (!deck.length) deck = shuffle([...DECK]);
  const x = deck.pop();
  return { html: `<p class="q-text">${x.q}</p>`, opts: shuffle([...x.opts]), right: x.right, exp: x.exp };
};

export const METER_TOPIC = {
  id: 'multimetre', title: 'Multimetre Kullanımı', short: 'Kademe seçimi, gerilim, akım, direnç ölçme',
  html: `
    <div class="seg bb-tabs" role="tablist" aria-label="Sayfa bölümleri">
      <button role="tab" data-t="tani">Tanı</button><button role="tab" data-t="nasil">Ölç</button><button role="tab" data-t="tahta" data-full="Breadboardda ölç">Breadboard</button><button role="tab" data-t="soru">Alıştırma</button>
    </div>
    <svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>${RES_DEFS}</defs></svg>
    <section data-p="tani"><div id="mtA"></div></section>
    <section data-p="nasil"><div id="mtB"></div></section>
    <section data-p="tahta">${BOARD_METER_HTML}</section>
    <section data-p="soru"><div id="mtQ"></div></section>`,
  mount: (el) => { mountParts($('#mtA', el)); mountHow($('#mtB', el)); mountBoardMeter(el); mountMcq($('#mtQ', el), nextQ); mountTabs(el); },
};

// Test soruları da kullanır
export { meter, SOCK };
