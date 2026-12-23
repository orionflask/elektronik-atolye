// Frekansmetre, wattmetre ve cosφ, elektrik sayacı
import { $, num, shuffle } from './util.js';
import { mountTabs, mountMcq } from './topics-b6.js';
import { rows } from './topics-diode.js';
import { pic, t, line, INK } from './topics-solder.js';
import { L, dotAt, src, lamp, sw, sigV, draw, RED, BGC } from './topics-devre.js';
import { M, deckOf, tabs, choose, un, GRN, pick } from './topics-vam.js';

const r3 = (x) => +x.toFixed(3);
// Doğru cevaptan ve birbirinden farklı üç yanlış şık
const wr = (v, a, u) => a.map(r3).filter((x, i, l) => x > 0 && x !== r3(v) && l.indexOf(x) === i).slice(0, 3).map((x) => un(x, u));
// Önce soru, sonra cevap, sonra yeni örnek
function example(box, first, make, view) {
  const go = (r, open, f) => {
    box.innerHTML = `${view(r, open)}<button class="btn block" data-x>${open ? 'Yeni örnek' : 'Cevabı göster'}</button>`;
    const b = $('[data-x]', box);
    b.addEventListener('click', () => {
      if (!open) { go(r, 1, 1); return; }
      let n; do { n = make(); } while (JSON.stringify(n) === JSON.stringify(r));
      go(n, 0, 1);
    });
    if (f) b.focus({ preventScroll: true });
  };
  go(first, 0);
}
// Dalga: n saykıl, d radyan gecikme
const wave = (x0, w, y, h, n, d = 0) => { let p = ''; for (let i = 0; i <= 120; i++) p += `${i ? 'L' : 'M'}${(x0 + (w * i) / 120).toFixed(1)} ${(y - h * Math.sin((2 * Math.PI * n * i) / 120 - d)).toFixed(1)}`; return p; };
const acSrc = (l = '230 V') => `<circle cx="34" cy="108" r="16" fill="${BGC}"/><path d="M25 108q4.500 -9 9 0t9 0"/>${l ? L(56, 114, l, 'start') : ''}`;
const motor = (x, y) => `<circle cx="${x}" cy="${y}" r="20" fill="${BGC}"/>${L(x, y + 6, 'M')}`;
const heater = (x, y) => `<rect x="${x - 12}" y="${y - 26}" width="24" height="52" fill="${BGC}"/><path d="M${x - 12} ${y - 13}h24M${x - 12} ${y}h24M${x - 12} ${y + 13}h24" stroke-width="2"/>`;
const round = (l, z) => pic(150, 92, `${line('M14 46H45M105 46H136', INK, 3)}<circle cx="75" cy="46" r="30" fill="#fff" stroke="${INK}" stroke-width="3"/>${t(75, 46 + z * 0.36, l, 'middle', z)}`, `${l} sembolü`);
const lcd = (v, u, n) => pic(150, 92, `<rect x="34" y="6" width="82" height="80" rx="6" fill="#2c3033"/><rect x="40" y="16" width="70" height="34" rx="3" fill="#1b1f21"/><text x="75" y="41" font-size="21" font-weight="800" fill="#ff6b5e" text-anchor="middle">${v}</text>${t(75, 74, u, 'middle', 17).replace(INK, '#fff')}`, n);
const two = (a) => `<div class="bj-two ld-tools">${a.map(([p, n, d]) => `<figure>${p}<figcaption><b>${n}</b>${d}</figcaption></figure>`).join('')}</div>`;

/* ===================== Frekansmetre ===================== */
// s saniyede n saykıl. mark: bir saykılı işaretle
function sigFig(n, s, mark) {
  const X = 30, W = 260, e = X + W / n;
  return draw(`<path d="M${X} 34V172M${X} 100H306" stroke-width="2"/><path d="${wave(X, W, 100, 54, n)}" stroke="${GRN}" stroke-width="4"/><path d="M${X + W} 94V106"/>${L(X + W, 86, `${num(s)} s`)}${L(18, 106, '0')}
    ${mark ? `<path d="M${X} 36V26H${e}V36" stroke="${RED}"/>${L(Math.max(X + 36, (X + e) / 2), 18, '1 saykıl', 'middle', RED)}` : ''}`, `${num(s)} saniyede ${n} saykıl`);
}
// [süre (s), saykıl]
const SIG = [[0.1, 5], [1, 2], [1, 4], [1, 5], [0.1, 4], [0.1, 2], [0.02, 1], [0.02, 2], [0.5, 2], [0.2, 4], [0.2, 2]];
function fCon(k, on, val = 1, sig = 0) {
  const dc = k === 'dc';
  return draw(`<path d="M34 102V40H264V176H34V114"/><path d="M142 40V176"/>${dotAt(142, 40)}${dotAt(142, 176)}${dc ? src() : acSrc()}${sig ? sigV() : ''}${M(142, 108, 'Hz', [val ? (dc ? '0 Hz' : '50 Hz') : '?', 166, 114, 'start'])}${sw(204, 40, 'S', on, 1)}${lamp(264, 108, '', on ? 1 : 0)}`, `Frekansmetre ${dc ? 'DC' : 'AC'} kaynağa paralel bağlı, lamba ${on ? 'yanıyor' : 'sönük'}`);
}
const F_TANI = `<p>AC’de gerilim sürekli iner çıkar. Bu değişimin bir tam turu <b>bir saykıldır</b>.</p>
  <div class="figure ld-fig">${sigFig(2, 0.04, 1)}</div>
  <p><b>Periyot (T)</b>, bir saykılın süresidir. Birimi saniye (s).</p>
  <p><b>Frekans (f)</b>, 1 saniyedeki saykıl sayısıdır. Birimi hertz (Hz).</p>
  <div class="note"><b>Türkiye’de 50 Hz</b>Prizdeki gerilim saniyede 50 saykıl yapar. Bir saykıl 0,02 saniye sürer.</div>
  <h3>Frekansmetre</h3>${two([[lcd('50,0', 'Hz', 'Dijital frekansmetre'), 'Alet', 'Pano tipi, dijital'], [round('Hz', 21), 'Sembol', 'Daire içinde Hz']])}`;
const fNext = deckOf(() => [
  ...Array(6).fill(() => { const [s, n] = pick(SIG), f = r3(n / s), T = num(r3(s / n)); return ['Bu sinyalin frekansı kaçtır?', un(f, 'Hz'), wr(f, [n, f * 2, f / 2, f * 10, f * 5], 'Hz'), `Bir saykıl ${num(s)} / ${n} = ${T} s. f = 1 / ${T} = ${num(f)} Hz.`, sigFig(n, s)]; }),
  ...Array(3).fill(() => { const T = pick([0.5, 0.2, 0.1, 0.05, 0.02, 0.01]), f = r3(1 / T); return [`Periyot ${num(T)} s. Frekans kaçtır?`, un(f, 'Hz'), wr(f, [f * 10, f / 2, f * 2], 'Hz'), `f = 1 / T = 1 / ${num(T)} = ${num(f)} Hz.`]; }),
  () => { const n = pick([2, 3, 4, 5]); return ['Grafikte kaç saykıl var?', `${n}`, [n - 1, n + 1, n * 2 + 1].map(String), 'Bir yukarı ve bir aşağı tepe birlikte bir saykıldır.', sigFig(n, 1)]; },
  () => ['Lamba sönükken frekansmetre kaç gösterir?', '50 Hz', ['0 Hz', '25 Hz', '230 Hz'], 'Şebekenin frekansı lambaya bağlı değildir.', fCon('ac', 0, 0)],
  () => ['Pilin geriliminin frekansı kaçtır?', '0 Hz', ['50 Hz', '12 Hz', '100 Hz'], 'DC zamanla değişmez, saykılı yoktur.'],
  () => ['Frekansmetre devreye nasıl bağlanır?', 'Paralel', ['Seri', 'Anahtarın yerine'], 'Voltmetre gibi iki hat arasına bağlanır.'],
  () => ['Türkiye’de şebeke frekansı kaçtır?', '50 Hz', ['60 Hz', '230 Hz', '100 Hz'], 'Gerilim 230 V, frekans 50 Hz’tir.'],
]);
export const FREQ_TOPIC = {
  id: 'frekansmetre', title: 'Frekansmetre', short: 'Saykıl, periyot, frekans ölçme',
  html: tabs([['tani', 'Tanı', F_TANI], ['oku', 'Bul'], ['bagla', 'Ölç'], ['soru', 'Alıştırma']], 'fr'),
  mount: (el) => {
    example($('#froku', el), [0.1, 5], () => pick(SIG), ([s, n], o) => `<p>Saykılları say. Önce periyodu, sonra frekansı bul.</p><div class="figure ld-fig">${sigFig(n, s, o)}</div>${rows([['Süre', `${num(s)} s`], ...(o ? [['Saykıl', `${n}`], ['Periyot', `${num(s)} / ${n} = ${num(r3(s / n))} s`], ['Frekans', `1 / ${num(r3(s / n))} = ${num(r3(n / s))} Hz`]] : [])])}`);
    choose($('#frbagla', el), [['k', [['ac', 'Şebeke (AC)'], ['dc', 'Pil (DC)']]], ['s', [['1', 'S kapalı'], ['0', 'S açık']]]], ([k, s], c) => `<p>Frekansmetre kaynağa <b>paralel</b> bağlanır.</p>${c(0)}<div class="figure ld-fig">${fCon(k, s === '1')}</div>${c(1)}${rows([['Lamba', s === '1' ? 'Yanar' : 'Sönük'], [k === 'ac' ? 'Okunan' : 'Frekans', k === 'ac' ? '50 Hz' : '0 Hz', 1]])}<p>${k === 'dc' ? 'DC zamanla değişmez, saykılı yoktur. Bu yüzden frekansı <b>sıfırdır</b>.' : 'Frekansı santral belirler. Lamba yansa da sönse de <b>değişmez</b>.'}</p>${k === 'ac' ? '<div class="warn"><b>230 V</b>Bağlantıyı enerji yokken yap. Enerjiyi öğretmenin kontrolünde ver.</div>' : '<div class="note"><b>Frekansmetre gerçekte pile bağlanmaz</b>Şekil yalnız DC’nin frekansını anlatmak içindir. Pano tipi frekansmetre çoğunlukla şebeke gerilimiyle çalışır, pile bağlanınca ekranı açılmayabilir.</div>'}`);
    mountMcq($('#frsoru', el), fNext); mountTabs(el);
  },
};

/* ===================== Wattmetre ve cosφ ===================== */
// Dört uçlu alet: akım uçları seri (yatay), gerilim uçları paralel (dikey)
const four = (x, l, val) => `<path d="M${x - 38} 40V8H${x}V176"/>${dotAt(x - 38, 40)}${dotAt(x, 176)}<circle cx="${x}" cy="40" r="${l === 'W' ? 20 : 26}" fill="${BGC}"/>${L(x, 46, l)}${val ? L(x + 8, 82, val, 'start', GRN) : ''}`;
// fy: uygulama şeması, sigorta ve anahtarla. 1: S açık, 2: S kapalı
function wConn(k, val = 1, isi = 0, fy = 0) {
  const p = '<path d="M34 92V40H290V176H34V124"/>', v = (x) => (val ? x : '?'), ek = fy ? sigV() + sw(290, 63, 'S', fy === 2).replace('x="302"', 'x="300"') : '';
  if (k === 'hep') return draw(`${p}<path d="M232 40V176"/>${dotAt(232, 40)}${dotAt(232, 176)}${acSrc('')}${ek}${M(76, 40, 'A', fy ? [v('3 A'), 76, 16] : [v('3 A'), 76, 78])}${four(146, 'W', v('552 W'))}${M(232, 124, 'V', [v('230 V'), 208, 130, 'end'])}${motor(290, 108)}`, 'Ampermetre, wattmetre ve voltmetre motora bağlı');
  return draw(`${p}${acSrc()}${ek}${four(160, k === 'w' ? 'W' : 'cosφ', k === 'w' ? v('552 W') : v('0,8'))}${isi ? heater(290, 108) : motor(290, 108)}${L(262, 114, isi ? 'Isıtıcı' : 'Motor', 'end')}`, `${k === 'w' ? 'Wattmetre' : 'Kosinüsfimetre'} ${isi ? 'ısıtıcıya' : 'motora'} bağlı`);
}
const WC = {
  w: ['Wattmetre', [['Akım uçları', 'Seri'], ['Gerilim uçları', 'Paralel'], ['Okunan', '552 W', 1]], 'Wattmetre <b>hem akımı hem gerilimi</b> ölçer. Bu yüzden dört ucu vardır.'],
  c: ['Kosinüsfimetre', [['Akım uçları', 'Seri'], ['Gerilim uçları', 'Paralel'], ['Okunan', '0,8', 1]], 'Wattmetre gibi bağlanır. Sonucun <b>birimi yoktur</b>.'],
  hep: ['A, V, W birlikte', [['Görünür güç', '230 × 3 = 690 VA'], ['Gerçek güç', '552 W'], ['cosφ', '552 / 690 = 0,8']], 'Kosinüsfimetre yoksa üç aletle de bulunur. Wattmetrenin gösterdiğini <b>U × I</b> sonucuna, yani görünür güce böl.'],
};
const LOAD = {
  isi: ['Isıtıcı', 3, 1, 'Akım ile gerilim <b>birlikte</b> yükselip alçalır. Çekilen akımın tamamı güce dönüşür.'],
  mot: ['Motor', 3, 0.8, 'Motorun bobinleri akımı <b>geciktirir</b>. Akımın bir bölümü iş yapmadan kaynağa gidip gelir.'],
  flo: ['Balastlı floresan', 0.4, 0.5, 'Balast da bobindir, akımı <b>daha çok geciktirir</b>. U × I’nın yalnız yarısı gerçek güçtür.'],
};
const phFig = (c, n) => draw(`<path d="M30 30V170M30 100H306" stroke-width="2"/><path d="${wave(30, 262, 100, 60, 1.5)}" stroke-width="4"/><path d="${wave(30, 262, 100, 38, 1.5, Math.acos(c))}" stroke="${RED}" stroke-width="4"/><path d="M50 14H76" stroke-width="4"/>${L(84, 20, 'Gerilim', 'start')}<path d="M180 14H206" stroke="${RED}" stroke-width="4"/>${L(214, 20, 'Akım', 'start', RED)}`, `${n}: gerilim ve akım dalgaları`);
// [ad, U, I, cosφ (0: DC)]
const CALC = [['Elektrik motoru', 230, 2, 0.8], ['Oto ampulü', 12, 1.5, 0], ['Ütü', 230, 8, 1], ['Su pompası', 230, 4, 0.75], ['LED şerit', 12, 2, 0], ['Vantilatör', 230, 0.5, 0.8], ['Matkap', 230, 3, 0.9], ['Buzdolabı', 230, 1, 0.6], ['Araba farı', 12, 5, 0], ['Elektrikli ısıtıcı', 230, 10, 1]];
const pw = ([, u, i, c]) => r3(u * i * (c || 1));
const fP = ([, u, i, c]) => `${u} × ${num(i)}${c ? ` × ${num(c)}` : ''}`;
const W_TANI = `<p><b>Güç</b>, bir alıcının enerjiyi ne kadar hızlı harcadığını gösterir. Harfi P, birimi <b>watt (W)</b>. 1000 W, 1 kW’tır.</p>
  ${rows([['LED lamba', '10 W'], ['Televizyon', '100 W'], ['Ütü', '2000 W']])}
  <h3>İki alet</h3>${two([[round('W', 24), 'Wattmetre', 'Gücü ölçer'], [round('cosφ', 18), 'Kosinüsfimetre', 'Güç katsayısını ölçer'], [lcd('552', 'W', 'Dijital wattmetre'), 'Wattmetre', 'Pano tipi'], [lcd('0,80', 'cosφ', 'Dijital kosinüsfimetre'), 'Kosinüsfimetre', 'Pano tipi']])}
  <h3>Formül</h3>${rows([['DC’de', 'P = U × I'], ['AC’de', 'P = U × I × cosφ']])}
  <p>U gerilim (V), I akım (A), cosφ güç katsayısıdır. Bazı yerlerde gerilim için <b>U</b> yerine <b>V</b> yazılır, ikisi aynıdır.</p>`;
const calcQ = () => { const d = pick(CALC), p = pw(d), [n, u, i, c] = d; return [`${n} ${u} V’ta ${num(i)} A çekiyor${c ? `, cosφ ${num(c)}` : ''}. Gücü kaçtır?`, un(p, 'W'), wr(p, [c && c < 1 ? u * i : p / 2, p * 2, p * 10, p / 10], 'W'), `P = ${fP(d)} = ${num(p)} W.`]; };
const cosQ = () => { const [u, i, c] = pick([[230, 2, 0.8], [230, 1, 0.6], [230, 3, 0.9], [230, 4, 0.5], [230, 10, 0.8]]), p = r3(u * i * c); return [`Voltmetre ${u} V, ampermetre ${i} A, wattmetre ${num(p)} W gösteriyor. cosφ kaçtır?`, num(c), shuffle([0.5, 0.6, 0.7, 0.8, 0.9, 1].filter((x) => x !== c)).slice(0, 3).map((x) => num(x)), `${num(p)} / (${u} × ${i}) = ${num(c)}.`]; };
const wNext = deckOf(() => [
  ...Array(7).fill(calcQ), cosQ, cosQ, cosQ,
  () => ['Isıtıcının güç katsayısı kaçtır?', '1', ['0', '0,5', '0,8'], 'Isıtıcıda akım ile gerilim birlikte değişir.'],
  () => ['Görünür gücün birimi nedir?', 'Volt-amper (VA)', ['Watt (W)', 'Kilowatt-saat (kWh)', 'Hertz (Hz)'], 'Görünür güç U × I’dır. Gerçek gücün birimi watt’tır.'],
  () => ['cosφ en çok kaç olabilir?', '1', ['10', '50', '230'], 'Güç katsayısı 0 ile 1 arasındadır.'],
  () => ['Grafikteki alıcı hangisidir?', 'Motor', ['Isıtıcı', 'Ütü'], 'Akım gerilimden sonra geliyor. Bobinli alıcılarda böyle olur.', phFig(0.8, 'Alıcı')],
  () => ['Grafikteki alıcı hangisidir?', 'Isıtıcı', ['Motor', 'Balastlı floresan'], 'Akım ile gerilim aynı anda sıfırdan geçiyor.', phFig(1, 'Alıcı')],
  () => ['Wattmetrenin akım uçları nasıl bağlanır?', 'Seri', ['Paralel', 'Boş bırakılır'], 'Ampermetre gibi araya girer.', wConn('w', 0)],
  () => ['Wattmetrenin gerilim uçları nasıl bağlanır?', 'Paralel', ['Seri', 'Boş bırakılır'], 'Voltmetre gibi iki hat arasına bağlanır.', wConn('w', 0)],
  () => ['Güç katsayısını hangi alet ölçer?', 'Kosinüsfimetre', ['Frekansmetre', 'Voltmetre', 'Ampermetre'], 'Sembolü daire içinde cosφ’dir.'],
  () => ['DC’de güç nasıl bulunur?', 'P = U × I', ['P = U / I', 'P = U + I', 'P = I / U'], 'DC’de cosφ yoktur.'],
]);
export const WATT_TOPIC = {
  id: 'wattmetre', title: 'Wattmetre ve cosφ', short: 'Güç hesabı, güç katsayısı, bağlantı',
  html: tabs([['tani', 'Tanı', W_TANI], ['cos', 'cosφ'], ['bagla', 'Bağla'], ['hesap', 'Hesap'], ['soru', 'Alıştırma']], 'wa'),
  mount: (el) => {
    choose($('#wacos', el), [['k', Object.entries(LOAD).map(([k, v]) => [k, v[0]])]], ([k], c) => { const [n, i, f, x] = LOAD[k]; return `<p><b>Güç katsayısı (cosφ)</b>, çekilen akımın ne kadarının gerçekten güce dönüştüğünü gösterir. 0 ile 1 arasındadır.</p>${c(0)}<div class="figure ld-fig">${phFig(f, n)}</div>${rows([['cosφ', num(f), 1], ['Görünür güç', `230 × ${num(i)} = ${num(230 * i)} VA`], ['Gerçek güç', `${num(r3(230 * i * f))} W`]])}<p>${x}</p><p><b>Görünür güç</b>, U × I çarpımıdır. Birimi <b>volt-amper (VA)</b>. Gerçek güç, bunun işe dönüşen bölümüdür: <b>gerçek güç = görünür güç × cosφ</b>.</p><div class="note"><b>Neden 1’e yakın olmalı?</b>cosφ küçükse aynı iş için daha çok akım gerekir. Kablolar daha çok ısınır.</div>`; });
    choose($('#wabagla', el), [['k', Object.entries(WC).map(([k, v]) => [k, v[0]])]], ([k], c) => `${c(0)}<div class="figure ld-fig">${wConn(k)}</div>${rows(WC[k][1])}<p>${WC[k][2]}</p><div class="warn"><b>230 V</b>Bağlantıyı enerji yokken yap. Enerjiyi öğretmenin kontrolünde ver.</div>`);
    example($('#wahesap', el), CALC[0], () => pick(CALC), (d, o) => `<p>DC’de U ile I’yı çarp. AC’de bir de cosφ ile çarp.</p>${rows([['Alıcı', d[0]], ['Gerilim', `${d[1]} V ${d[3] ? 'AC' : 'DC'}`], ['Akım', `${num(d[2])} A`], ...(d[3] ? [['cosφ', num(d[3])]] : []), ...(o ? [['İşlem', fP(d)], ['Güç', un(pw(d), 'W'), 1]] : [])])}`);
    mountMcq($('#wasoru', el), wNext); mountTabs(el);
  },
};

/* ===================== Elektrik sayacı ===================== */
const FAZ = '#8a5a3a', NOTR = '#3a7fc4';
const lcdBox = (v) => `<rect x="78" y="18" width="164" height="46" rx="4" fill="#cfdcc4" stroke="#59646b" stroke-width="2"/>${t(84, 31, '1.8.0', 'start', 12)}<text x="200" y="58" font-size="25" font-weight="800" fill="${INK}" text-anchor="end" letter-spacing="1">${String(v).padStart(6, '0')}</text>${t(236, 58, 'kWh', 'end', 14)}`;
// wires: bağlantı uçları ve kablolar da çizilir. fy: uygulama şeması, sigorta ve anahtarla. 1: S açık, 2: S kapalı
function meter(v, wires, yuk = 'Ev', fy = 0) {
  const ek = fy ? `<rect x="52" y="180" width="34" height="16" rx="2" fill="#fff" stroke="${INK}" stroke-width="2.500"/>${line('M52 188H86', INK, 2.5)}${t(48, 174, 'Sigorta', 'start', 13)}${line('M207 200H239', '#f8f6f1', 12)}${line(fy === 2 ? 'M207 200H239' : 'M207 200L235 184', INK, 4)}<circle cx="207" cy="200" r="4" fill="#fff" stroke="${INK}" stroke-width="2"/><circle cx="239" cy="200" r="4" fill="#fff" stroke="${INK}" stroke-width="2"/>${t(223, 224, 'S', 'middle', 15)}` : '';
  const T = [[106, '1'], [142, '3'], [178, '4'], [214, '6']];
  return pic(320, wires ? 250 : 170, `<rect x="66" y="6" width="188" height="${wires ? 132 : 156}" rx="10" fill="#eef1f2" stroke="#59646b" stroke-width="3"/>${lcdBox(v)}<circle cx="92" cy="84" r="5" fill="#d0473a"/>${t(104, 89, '1000 imp/kWh', 'start', 13)}
    ${wires ? `${line('M178 130V226H6', NOTR, 6)}${line('M106 130V188H6', FAZ, 6)}${line('M166 200H190', '#f8f6f1', 12)}${line('M142 130V200H258', FAZ, 6)}${line('M214 130V166H258', NOTR, 6)}
      <rect x="84" y="100" width="152" height="32" rx="4" fill="#2c3033"/>${T.map(([x, n]) => t(x, 121, n, 'middle', 15).replace(INK, '#fff')).join('')}
      <rect x="258" y="152" width="56" height="62" rx="6" fill="#fff" stroke="${INK}" stroke-width="3"/>${t(286, yuk === 'Ev' ? 189 : 188, yuk, 'middle', yuk === 'Ev' ? 18 : 13)}${t(6, 154, 'Şebeke', 'start', 15)}${t(6, 178, 'Faz', 'start', 15)}${t(6, 216, 'Nötr', 'start', 15)}${ek}`
    : `${t(160, 122, 'Elektrik sayacı', 'middle', 15)}${t(160, 146, '230 V · 50 Hz', 'middle', 14)}`}`, `Elektrik sayacı ${v} kWh gösteriyor`);
}
const kwhSym = pic(150, 92, `${line('M14 54H42M108 54H136', INK, 3)}<rect x="42" y="12" width="66" height="66" fill="#fff" stroke="${INK}" stroke-width="3"/>${line('M42 30H108', INK, 3)}${t(75, 62, 'kWh', 'middle', 21)}`, 'Elektrik sayacı sembolü');
const readEx = () => { const a = 1000 + Math.floor(Math.random() * 8000), d = 80 + Math.floor(Math.random() * 25) * 10; return [a, a + d]; };
// [alıcı, W, günlük süre, saat, dakikadan saate işlem]
const USE = [['Su ısıtıcı', 2000, '30 dakika', 0.5, '30 / 60'], ['Televizyon', 100, '5 saat', 5], ['LED lamba', 10, '8 saat', 8], ['Elektrikli ısıtıcı', 2000, '4 saat', 4], ['Ütü', 2400, '15 dakika', 0.25, '15 / 60'], ['Fırın', 3000, '1 saat', 1], ['Bilgisayar', 200, '6 saat', 6], ['Vantilatör', 50, '10 saat', 10], ['Çamaşır makinesi', 1000, '1,5 saat', 1.5]];
const E_TANI = `<p><b>Elektrik sayacı</b>, harcanan elektrik enerjisini ölçer. Birimi <b>kilowatt-saat (kWh)</b>.</p>
  <div class="figure ld-fig">${meter(4826)}</div>
  <p>Kırmızı ışık enerji harcandıkça yanıp söner. Bu sayaçta <b>1000 kez</b> yanınca 1 kWh harcanmış olur.</p>
  <div class="note"><b>1 kWh ne kadar?</b>1000 W’lık ısıtıcı 1 saatte 1 kWh harcar. 10 W’lık lamba aynı enerjiyle 100 saat yanar.</div>
  <h3>Ekrandaki kodlar</h3>${rows([['1.8.0', 'Toplam'], ['1.8.1', 'Gündüz (T1): 06.00–17.00'], ['1.8.2', 'Puant (T2): 17.00–22.00'], ['1.8.3', 'Gece (T3): 22.00–06.00']])}
  <p>Ekran sırayla değişir. Toplam tüketim için <b>1.8.0</b> satırını bekle. <b>Puant</b>, elektriğin en çok kullanıldığı saatlerdir.</p>
  <h3>Şemadaki sembolü</h3>${two([[kwhSym, 'Sayaç', 'Dikdörtgen içinde kWh']])}`;
const PIN = `<p>Tek fazlı sayacın dört ucu vardır. Evin bütün akımı sayacın <b>içinden geçer</b>.</p><div class="figure ld-fig">${meter(4826, 1)}</div>
  ${rows([['1', 'Faz girişi'], ['3', 'Faz çıkışı'], ['4', 'Nötr girişi'], ['6', 'Nötr çıkışı']])}
  <p>Uç numaraları sayaca göre değişebilir. Kapağın altındaki <b>bağlantı şemasına</b> bak.</p>
  <div class="warn"><b>Mühürlü sayaca dokunma</b>Evdeki sayacın mührünü yalnız elektrik dağıtım şirketi açar. Bağlantıyı okuldaki deney setinde, enerji yokken yap.</div>`;
const readQ = () => { const [a, b] = readEx(), d = b - a; return [`Geçen ay ${a}, bu ay ${b} okundu. Kaç kWh harcandı?`, `${d} kWh`, [d + 10, d + 100, a + b].map((x) => `${x} kWh`), `${b} − ${a} = ${d} kWh.`, meter(b)]; };
const useQ = (day) => () => { const [n, w, s, h] = pick(USE), g = day ? 30 : 1, e = r3((w / 1000) * h * g); return [`${n} ${w} W. Günde ${s} çalışıyor. ${day ? '30 günde' : 'Bir günde'} kaç kWh harcar?`, un(e, 'kWh'), wr(e, [e * 10, e * 2, e / 10, e * 5], 'kWh'), `${num(w / 1000)} kW × ${num(h)} saat${day ? ' × 30 gün' : ''} = ${num(e)} kWh.`]; };
const eNext = deckOf(() => [
  ...Array(5).fill(readQ), ...Array(4).fill(useQ(0)), ...Array(3).fill(useQ(1)),
  () => ['Elektrik sayacının birimi nedir?', 'kWh', ['W', 'kV', 'Hz'], 'Sayaç gücü değil, harcanan enerjiyi ölçer.'],
  () => ['Faz hangi uçtan girer?', '1', ['3', '4', '6'], '1 faz girişi, 3 faz çıkışıdır.', meter(4826, 1)],
  () => ['Toplam tüketim hangi kodda yazar?', '1.8.0', ['1.8.1', '1.8.2', '1.8.3'], 'Öbür kodlar gündüz, puant ve gece tüketimidir.'],
  () => ['Enerji nasıl bulunur?', 'Güç × süre', ['Güç / süre', 'Gerilim × akım', 'Gerilim / akım'], 'Harcanan enerji, güç ile çalışma süresinin çarpımıdır.'],
]);
export const KWH_TOPIC = {
  id: 'elektrik-sayaci', title: 'Elektrik Sayacı', short: 'Sayaç okuma, bağlantı, kWh hesabı',
  html: tabs([['tani', 'Tanı', E_TANI], ['bagla', 'Bağla', PIN], ['oku', 'Oku'], ['hesap', 'Hesap'], ['soru', 'Alıştırma']], 'sy'),
  mount: (el) => {
    example($('#syoku', el), [4576, 4826], readEx, ([a, b], o) => `<p>Harcanan enerjiyi bulmak için son okumadan <b>önceki okumayı çıkar</b>.</p><div class="figure ld-fig">${meter(b)}</div>${rows([['Geçen ay', `${a}`], ['Bu ay', `${b}`], ...(o ? [['İşlem', `${b} − ${a}`], ['Harcanan', `${b - a} kWh`, 1]] : [])])}`);
    example($('#syhesap', el), USE[0], () => pick(USE), ([n, w, s, h, dk], o) => `<p><b>Enerji = güç × süre.</b> Gücü kW, süreyi saat olarak yaz.</p>${rows([['Alıcı', n], ['Güç', `${w} W`], ['Günde', s], ...(o ? [['kW olarak', `${w} / 1000 = ${num(w / 1000)}`], ...(dk ? [['Saat olarak', `${dk} = ${num(h)}`]] : []), ['1 günde', un((w / 1000) * h, 'kWh'), 1], ['30 günde', un((w / 1000) * h * 30, 'kWh')]] : [])])}${o ? `<p>${num(w / 1000)} kW × ${num(h)} saat = <b>${un((w / 1000) * h, 'kWh')}</b></p>` : ''}`);
    $('#syhesap', el).insertAdjacentHTML('afterend', '<div class="note"><b>Fatura</b>Harcanan kWh, elektriğin birim fiyatıyla çarpılır. Vergiler sonra eklenir.</div>');
    mountMcq($('#sysoru', el), eNext); mountTabs(el);
  },
};

// Test soruları da kullanır
export { sigFig, fCon, wConn, phFig, meter, acSrc, heater, example };
