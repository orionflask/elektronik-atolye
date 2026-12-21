// LCR Metre: tanıma, adım adım ölçme, alıştırma
import { $, $$, num, shuffle } from './util.js';
import { RES_DEFS, svg, zigH, mountTabs, mountMcq } from './topics-b6.js';
import { resAt } from './topics-ohm.js';

const HL = '#35e08f', LEAD = '#8a9299';
const any = (a) => a[Math.floor(Math.random() * a.length)];

/* ---------- Eleman çizimleri: merkez (x, y) ---------- */
const coil = (x, y) => `<path d="M${x - 46} ${y}H${x + 46}" stroke="${LEAD}" stroke-width="4"/><rect x="${x - 31}" y="${y - 11}" width="62" height="22" rx="5" fill="#4a5055" stroke="#2b3034"/>
  <path d="${Array.from({ length: 9 }, (_, i) => `M${x - 24 + i * 5.5} ${y + 13}C${x - 28 + i * 5.5} ${y + 4} ${x - 20 + i * 5.5} ${y - 5} ${x - 21 + i * 5.5} ${y - 13}`).join('')}" stroke="#c9803c" stroke-width="4" fill="none" stroke-linecap="round"/>`;
const disc = (x, y) => `<path d="M${x - 10} ${y + 22}V${y + 34}L${x - 20} ${y + 46}V${y + 66}M${x + 10} ${y + 22}V${y + 34}L${x + 20} ${y + 46}V${y + 66}" stroke="${LEAD}" stroke-width="4" fill="none" stroke-linejoin="round"/>
  <circle cx="${x}" cy="${y}" r="28" fill="#d98a3a" stroke="#a5611d" stroke-width="2"/><text x="${x}" y="${y + 6}" font-size="15.500" font-weight="800" text-anchor="middle" fill="#3a2108">104K</text>`;
// Elektrolitik: çizgili bacak eksi
const elco = (x, y) => `<path d="M${x - 10} ${y + 20}V${y + 34}L${x - 20} ${y + 46}V${y + 66}M${x + 10} ${y + 20}V${y + 34}L${x + 20} ${y + 46}V${y + 66}" stroke="${LEAD}" stroke-width="4" fill="none" stroke-linejoin="round"/>
  <rect x="${x - 29}" y="${y - 32}" width="58" height="56" rx="6" fill="#23406b" stroke="#14284a" stroke-width="2"/><rect x="${x + 11}" y="${y - 31}" width="14" height="54" fill="#c9d2d8"/><text x="${x + 18}" y="${y}" font-size="20" font-weight="800" text-anchor="middle" fill="#14284a">−</text>
  <text x="${x - 9}" y="${y - 7}" font-size="15" font-weight="800" text-anchor="middle" fill="#fff">100</text><text x="${x - 9}" y="${y + 10}" font-size="14" font-weight="800" text-anchor="middle" fill="#fff">µF</text>
  <text x="${x - 7}" y="${y + 64}" font-size="16" font-weight="800" text-anchor="middle" fill="currentColor">+</text><text x="${x + 7}" y="${y + 64}" font-size="16" font-weight="800" text-anchor="middle" fill="currentColor">−</text>`;
const res = (x, y) => `<path d="M${x - 46} ${y}H${x + 46}" stroke="${LEAD}" stroke-width="4"/>${resAt(4700, x, y, 84)}`;

// 240×290'lık LCR metre. o = {mode, freq, read, unit, hl}
const MODES = [['L', 28], ['C', 93], ['R', 158]];
function lcr(o = {}) {
  const ring = (k, shape) => (o.hl === k ? `<${shape} fill="none" stroke="${HL}" stroke-width="5"/>` : '');
  return `<rect x="2" y="2" width="236" height="286" rx="20" fill="#2b8a99" stroke="#17606c" stroke-width="2"/><rect x="12" y="12" width="216" height="266" rx="13" fill="#2d3134"/>
    <rect x="28" y="22" width="184" height="66" rx="6" fill="#bcd3b1" stroke="#7f9875"/>
    ${o.mode ? `<text x="38" y="41" font-size="16" font-weight="800" fill="#1d2a1a">${o.mode}</text><text x="202" y="40" font-size="13" font-weight="700" text-anchor="end" fill="#1d2a1a">${o.freq || '1 kHz'}</text>` : ''}
    <text x="150" y="76" font-family="ui-monospace,Consolas,monospace" font-size="33" font-weight="700" text-anchor="end" fill="#1d2a1a">${o.read || ''}</text><text x="157" y="76" font-size="18" font-weight="700" fill="#1d2a1a">${o.unit || ''}</text>
    ${ring('disp', 'rect x="28" y="22" width="184" height="66" rx="6"')}
    ${MODES.map(([m, x]) => `<rect x="${x}" y="104" width="54" height="40" rx="9" fill="${o.mode === m ? '#f2b632' : '#4b5358'}"/><text x="${x + 27}" y="132" font-size="22" font-weight="800" text-anchor="middle" fill="${o.mode === m ? '#1d1a10' : '#fff'}">${m}</text>${ring(m, `rect x="${x}" y="104" width="54" height="40" rx="9"`)}`).join('')}
    ${ring('mode', 'rect x="22" y="98" width="196" height="52" rx="12"')}
    <rect x="28" y="158" width="119" height="36" rx="9" fill="#4b5358"/><text x="87" y="181" font-size="15" font-weight="800" text-anchor="middle" fill="#fff">FREKANS</text>${ring('freq', 'rect x="28" y="158" width="119" height="36" rx="9"')}
    <rect x="158" y="158" width="54" height="36" rx="9" fill="#a8352b"/><path d="M185 166V176M178 170a9 9 0 1 0 14 0" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/>${ring('pow', 'rect x="158" y="158" width="54" height="36" rx="9"')}
    <rect x="46" y="208" width="148" height="58" rx="8" fill="#15181a" stroke="#59646b" stroke-width="2"/>
    ${[[90, '−'], [150, '+']].map(([x, t]) => `<rect x="${x - 6}" y="222" width="12" height="32" rx="3" fill="#b8c0c5"/><path d="M${x} 226V250" stroke="#15181a" stroke-width="4"/><text x="${x + (t === '+' ? 24 : -24)}" y="245" font-size="20" font-weight="800" text-anchor="middle" fill="#e6e6e6">${t}</text>`).join('')}
    ${ring('sock', 'rect x="46" y="208" width="148" height="58" rx="8"')}`;
}

/* ---------- Tanı ---------- */
const KIND = [
  ['L', 'Bobin', 'Endüktans', 'henri (H)', coil(56, 24), '<path d="M4 20H14a8 8 0 0 1 16 0a8 8 0 0 1 16 0a8 8 0 0 1 16 0H72"/>'],
  ['C', 'Kondansatör', 'Kapasite', 'farad (F)', `<g transform="translate(26 1) scale(.5)">${disc(60, 29)}</g>`, '<path d="M4 20H32M44 20H72"/><path d="M32 6V34M44 6V34" stroke-width="3.500"/>'],
  ['R', 'Direnç', 'Direnç', 'ohm (Ω)', res(56, 24), `<path d="M4 20H8M68 20H72"/><path d="${zigH(8, 20)}"/>`],
];
const PARTS = {
  disp: ['Ekran', 'Ölçülen değer ve birimi burada okunur.'],
  L: ['L düğmesi', '<b>Bobin</b> ölçerken seçilir.'],
  C: ['C düğmesi', '<b>Kondansatör</b> ölçerken seçilir.'],
  R: ['R düğmesi', '<b>Direnç</b> ölçerken seçilir.'],
  freq: ['Frekans düğmesi', 'Cihaz elemana küçük bir <b>AC sinyal</b> verir. Bu düğme sinyalin frekansını seçer. Çoğu ölçümde <b>1 kHz</b>, büyük kondansatörde <b>100 Hz</b> seçilir.'],
  pow: ['Aç / kapat', 'İşin bitince kapat, pil boşalmasın.'],
  sock: ['Ölçme soketi', 'Elemanın bacakları ya da <b>klipsli kablolar</b> buraya takılır. Uçlar boşken bobin ve dirençte <b>OL</b> yazar.'],
};
const ZERO = { L: 'mH', C: 'nF', R: 'Ω' };
function mountParts(P) {
  let sel = null, mode = 'C';
  const hit = (k, r) => `<rect data-k="${k}" role="button" tabindex="0" aria-label="${PARTS[k][0]}" aria-pressed="${k === sel}" x="${r[0]}" y="${r[1]}" width="${r[2]}" height="${r[3]}" fill="transparent"/>`;
  const draw = (focus) => {
    P.innerHTML = `<p>Cihazın bir yerine <b>dokun</b>, ne olduğunu oku.</p><svg class="mt-big lc-dev" viewBox="0 0 240 290" role="group" aria-label="LCR metre">${lcr({ mode, read: mode === 'C' ? '0.00' : 'OL', unit: ZERO[mode], hl: sel })}
        ${hit('disp', [28, 22, 184, 66])}${MODES.map(([m, x]) => hit(m, [x - 5, 96, 64, 56])).join('')}${hit('freq', [28, 154, 122, 46])}${hit('pow', [154, 154, 62, 46])}${hit('sock', [46, 204, 148, 66])}</svg>
      <div class="note mt-info" aria-live="polite">${sel ? `<b>${PARTS[sel][0]}</b>${PARTS[sel][1]}` : '<b>Dokun</b>Ekran, düğmeler ve soket dokununca açıklanır.'}</div>`;
    $$('[data-k]', P).forEach((g) => {
      const go = (f) => { sel = g.dataset.k; if (ZERO[sel]) mode = sel; draw(f); };
      g.addEventListener('click', () => go());
      g.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(true); } });
    });
    if (focus) $(`[data-k="${sel}"]`, P).focus();
  };
  draw();
}

/* ---------- Ölç ---------- */
const CAP = { mode: 'C', unit: 'nF', cap: '100 nF ±%10', p: [240, 280, 160], pic: () => disc(260, 100) };
const CABLE = 'Kabloyu <b>kısa</b> tut. Bacakları doğrudan sokete de takabilirsin.';
const DRAIN = '!Dolu kondansatör cihazı bozar. Bacaklarını bir <b>dirençle</b> birleştirip boşalt.';
const JOBS = [
  {
    ...CAP, n: 'Kondansatör', read: '97.8', ok: true,
    rows: ['Sök ve <b>boşalt</b>', 'C', 'Klipsleri iki bacağa', '97,8 nF', 'Yazan 100 nF: <b>sağlam</b>'],
    tips: [DRAIN, '<b>C</b> kapasite demektir. Birimi farad (F).', CABLE, 'Küçük kondansatörler <b>nF</b> ya da <b>pF</b> çıkar.', '<b>K</b>, ±%10 demektir. Fark yalnız %2,2.'],
  },
  {
    ...CAP, n: 'Elektrolitik', cap: '100 µF ±%20', read: '94.6', unit: 'µF', freq: '100 Hz', ok: true, pic: () => elco(260, 100),
    rows: ['Sök ve <b>boşalt</b>', 'C, <b>100 Hz</b>', '<b>Artı</b> bacak artı uca', '94,6 µF', 'Yazan 100 µF: <b>sağlam</b>'],
    tips: [DRAIN, 'Büyük kondansatör <b>100 Hz</b> ile ölçülür. Çoğu ölçümde 1 kHz kalır.', 'Bu kondansatör <b>kutupludur</b>. Çizgili bacak <b>eksi</b> uca takılır.', 'Elektrolitik kondansatörler <b>µF</b> çıkar.', 'Fark %5,4; ±%20 sınırının içinde.'],
  },
  {
    mode: 'L', n: 'Bobin', cap: '10 mH ±%10', read: '9.65', unit: 'mH', ok: true, p: [220, 300, 125], pic: () => coil(260, 125),
    rows: ['Devreden <b>sök</b>', 'L', 'Klipsleri iki bacağa', '9,65 mH', 'Yazan 10 mH: <b>sağlam</b>'],
    tips: ['Devredeki öbür elemanlar ölçümü değiştirir.', '<b>L</b> endüktans demektir. Birimi henri (H).', CABLE, 'Sargısı kopuk bobinde değer <b>okunmaz</b>.', 'Fark %3,5; ±%10 sınırının içinde.'],
  },
  {
    mode: 'R', n: 'Direnç', cap: '4,7 kΩ ±%5', read: '4.66', unit: 'kΩ', ok: true, p: [220, 300, 125], pic: () => res(260, 125),
    rows: ['Devreden <b>sök</b>', 'R', 'Klipsleri iki bacağa', '4,66 kΩ', 'Yazan 4,7 kΩ: <b>sağlam</b>'],
    tips: ['Devredeki öbür elemanlar ölçümü değiştirir.', '<b>R</b> direnç demektir. Birimi ohm (Ω).', CABLE, 'Direnci <b>multimetreyle</b> de ölçebilirsin.', 'Renk bantları 4,7 kΩ ±%5 diyor. Fark %1’den az.'],
  },
  {
    ...CAP, n: 'Bozuk', read: '41.3', ok: false,
    rows: ['Sök ve <b>boşalt</b>', 'C', 'Klipsleri iki bacağa', '41,3 nF', 'Yazan 100 nF: <b>bozuk</b>'],
    tips: [DRAIN, 'Yine kondansatör, yine <b>C</b>.', CABLE, 'Üzerinde 104K, yani <b>100 nF ±%10</b> yazıyordu.', '!Değer yarıdan az. Elemanı <b>değiştir</b>.'],
  },
];
const Z = 0.7;
function scene(J, k) {
  const [x1, x2, y] = J.p, bx = 4 + 90 * Z, rx = 4 + 150 * Z, sy = 4 + 240 * Z, top = y - 32;
  const lead = (d, col, x) => `<path d="${d}" stroke="var(--card-2)" stroke-width="9"/><path d="${d}" stroke="${col}" stroke-width="5" stroke-linecap="round"/><path d="M${x - 6} ${y - 18}h12l-2 22h-8z" fill="${col}" stroke="#fff" stroke-width="1.500"/>`;
  const w = k < 3 ? '' : lead(`M${bx} ${sy}C${bx} 256 110 250 160 250H296C320 250 324 238 324 218V${top + 20}C324 ${top - 8} ${x2} ${top - 8} ${x2} ${y - 10}`, '#4a5358', x2)
    + lead(`M${rx} ${sy}C${rx} 236 140 234 176 234C192 234 196 224 196 208V${top + 20}C196 ${top - 8} ${x1} ${top - 8} ${x1} ${y - 10}`, '#d93025', x1);
  const badge = k < 5 ? '' : `<circle cx="260" cy="46" r="17" fill="${J.ok ? '#12855a' : '#c0392b'}"/><path d="${J.ok ? 'M252 46l6 7 11-13' : 'M253 39l14 14M267 39l-14 14'}" stroke="#fff" stroke-width="4"/>`;
  return svg('0 0 332 260', `<g transform="translate(4 4) scale(${Z})" stroke="none">${lcr({ mode: k > 1 ? J.mode : '', freq: J.freq, read: k > 3 ? J.read : '', unit: k > 3 ? J.unit : '', hl: ['', J.freq ? 'freq' : 'mode', 'sock', 'disp', 'disp'][k - 1] })}</g>
    <g stroke="none">${J.pic()}<text x="260" y="${J.mode === 'C' ? 194 : 176}" font-size="15" font-weight="700" text-anchor="middle" fill="currentColor">${J.cap}</text></g>${w}${badge}`, ` role="img" aria-label="${J.n} ölçümü, ${k}. adım"`);
}
function mountHow(P) {
  let j = 0, k = 1;
  const T = ['Hazırla', 'Seç', 'Tak', 'Oku', 'Karşılaştır'];
  const draw = (focus) => {
    const J = JOBS[j], end = k === T.length, tip = J.tips[k - 1] + (end ? '<br>İşin bitince cihazı <b>kapat</b>.' : ''), bad = tip[0] === '!', nj = (j + 1) % JOBS.length;
    P.innerHTML = `<p>Ne ölçeceğini seç, adımları izle.</p>
      <div class="chips">${JOBS.map((x, i) => `<button class="chip ${i === j ? 'on' : ''}" data-j="${i}">${x.n}</button>`).join('')}</div>
      <div class="figure mt-fig">${scene(J, k)}</div>
      <ol class="kr-rows mt-rows lc-rows" aria-live="polite">${T.map((t, i) => `<li class="${i < k ? (i === k - 1 ? 'now' : 'ok') : ''}"><span>${t}</span><span>${i < k ? J.rows[i] : ''}</span></li>`).join('')}</ol>
      <div class="${bad ? 'warn' : 'tip'} mt-tip">${bad ? tip.slice(1) : tip}</div>
      <button class="btn block" data-a="go">${end ? `Sıradaki: ${JOBS[nj].n}` : 'Sonraki adım'}</button>`;
    const go = $('[data-a=go]', P);
    go.addEventListener('click', () => { if (end) { j = nj; k = 1; } else k++; draw(true); });
    $$('[data-j]', P).forEach((b) => b.addEventListener('click', () => { j = +b.dataset.j; k = 1; draw(); }));
    if (focus) go.focus({ preventScroll: true });
  };
  draw();
}

/* ---------- Alıştırma ---------- */
const FIXED = [
  ['<b>Bobini</b> ölçeceksin. Hangi harfi seçersin?', 'L', ['C', 'R'], 'L, bobinin endüktansıdır.'],
  ['<b>Kondansatörü</b> ölçeceksin. Hangi harfi seçersin?', 'C', ['L', 'R'], 'C, kondansatörün kapasitesidir.'],
  ['Ekranda <b>mH</b> yazıyor. Hangi elemanı ölçüyorsun?', 'Bobin', ['Kondansatör', 'Direnç'], 'Henri (H), endüktansın birimidir.'],
  ['Ekranda <b>nF</b> yazıyor. Hangi elemanı ölçüyorsun?', 'Kondansatör', ['Bobin', 'Direnç'], 'Farad (F), kapasitenin birimidir.'],
  ['Kondansatörü ölçmeden önce ne yaparsın?', 'Devreden söker, boşaltırım', ['Devreye enerji veririm', 'Cihazın pilini çıkarırım', 'Bacaklarını keserim'], 'Dolu kondansatör LCR metreyi bozabilir.'],
  ['LCR metre bunlardan hangisini <b>ölçmez</b>?', 'Gerilim', ['Endüktans', 'Kapasite', 'Direnç'], 'Gerilim ve akım multimetreyle ölçülür.'],
  ['Eleman neden devreden sökülür?', 'Öbür elemanlar sonucu değiştirir', ['Eleman ısınmasın diye', 'Cihaz sığmadığı için', 'Pil bitmesin diye'], 'Devrede paralel kalan elemanlar da ölçüme katılır.'],
  ['<b>Kutuplu</b> kondansatörü nasıl takarsın?', 'Çizgili bacak − uca', ['Çizgili bacak + uca', 'Yönü fark etmez'], 'Çizgi eksi bacağı gösterir. + bacak + uca takılır.'],
  ['<b>1000 µF</b> kondansatörü ölçeceksin. Hangi frekansı seçersin?', '100 Hz', ['1 kHz', '100 kHz'], 'Büyük kondansatör düşük frekansla ölçülür.'],
  ['Multimetrelerin çoğu hangisini <b>ölçmez</b>?', 'Bobin', ['Direnç', 'Gerilim', 'Akım'], 'Bobin için LCR metre kullanılır.'],
];
const VALS = [[100, 'nF', 10, 'Kondansatörün'], [47, 'nF', 10, 'Kondansatörün'], [220, 'µF', 20, 'Kondansatörün'], [10, 'mH', 10, 'Bobinin'], [470, 'µH', 10, 'Bobinin'], [100, 'Ω', 5, 'Direncin']];
const check = ([v, u, t, who], ok) => {
  const r = Number((v * any(ok ? [0.97, 0.98, 1.02, 1.04] : [0.45, 0.6, 0.72, 1.35])).toPrecision(3)), d = (v * t) / 100;
  return [`${who} üzerinde <b>${v} ${u} <span style="white-space:nowrap">±%${t}</span></b> yazıyor. <b>${num(r, 4)} ${u}</b> okudun. Eleman nasıl?`, ok ? 'Sağlam' : 'Bozuk', [ok ? 'Bozuk' : 'Sağlam'], `%${t} pay ${num(d)} ${u} eder. ${num(v - d, 4)} ile ${num(v + d, 4)} ${u} arası sağlamdır.`, ['Sağlam', 'Bozuk']];
};
let deck = [];
const nextQ = () => {
  if (!deck.length) deck = shuffle([...FIXED, ...shuffle([...VALS]).map((v, i) => check(v, i % 2 === 0))]);
  const [q, right, wrong, exp, opts] = deck.pop();
  return { html: `<p class="q-text">${q}</p>`, opts: opts || shuffle([right, ...wrong]), right, exp };
};

export const LCR_TOPIC = {
  id: 'lcr', title: 'LCR Metre', short: 'Bobin, kondansatör ve direnç ölçen cihaz',
  html: `
    <div class="seg bb-tabs" role="tablist" aria-label="Sayfa bölümleri">
      <button role="tab" data-t="tani">Tanı</button><button role="tab" data-t="nasil">Ölç</button><button role="tab" data-t="soru">Alıştırma</button>
    </div>
    <svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>${RES_DEFS}</defs></svg>
    <section data-p="tani">
      <p>LCR metre, adını ölçtüğü üç şeyden alır:</p>
      <ul class="lc-kind">${KIND.map(([k, n, w, u, pic, sym]) => `<li><b class="k">${k}</b><svg viewBox="0 0 112 50" fill="none" aria-hidden="true">${pic}</svg><span><b>${n}</b><small>${w === n ? '' : `${w}, `}${u}</small></span>${svg('0 0 76 40', sym, ` role="img" aria-label="${n} sembolü"`)}</li>`).join('')}</ul>
      <div id="lcA"></div>
      <table class="tbl"><tr><th>Ne ölçer?</th><th>Multimetre</th><th>LCR metre</th></tr>
        <tr><td>Gerilim, akım</td><td>Ölçer</td><td><b>Ölçmez</b></td></tr><tr><td>Direnç</td><td>Ölçer</td><td>Ölçer</td></tr>
        <tr><td>Kondansatör</td><td>Bazıları ölçer</td><td>Ölçer</td></tr><tr><td>Bobin</td><td>Çoğu <b>ölçmez</b></td><td>Ölçer</td></tr></table>
      <details class="fold"><summary>Ek bilgi</summary><ul>
        <li>Küçük değerli eleman <b>yüksek</b>, büyük değerli eleman <b>düşük</b> frekansta daha doğru ölçülür.</li>
        <li><b>Sıfırlama:</b> Kabloların etkisini silmek için ölçümden önce uçlar açıkken ve birleşikken ayar yapılır.</li></ul></details>
    </section>
    <section data-p="nasil"><div id="lcB"></div></section>
    <section data-p="soru"><div id="lcQ"></div></section>`,
  mount: (el) => { mountParts($('#lcA', el)); mountHow($('#lcB', el)); mountMcq($('#lcQ', el), nextQ); mountTabs(el); },
};

// Test soruları da kullanır
export { lcr };
