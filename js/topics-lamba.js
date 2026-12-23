// 5.3 Anahtarlı lamba devreleri: adi, komütatör, vaviyen, dimmer, impuls röle, LED armatür
import { $, $$ } from './util.js';
import { mountTabs, mountMcq } from './topics-b6.js';
import { chips, rows } from './topics-diode.js';
import { L, dotAt, RED, BGC } from './topics-devre.js';
import { deckOf, tabs, pick } from './topics-vam.js';
import { example } from './topics-guc.js';
import { pic, t, line, stepper, bindStep } from './topics-solder.js';
import { pushB } from './topics-zil.js';
import { U, F, yazi, uc, hot, buat, anahtar, lamba, sema, tekLamba, adiS, komS, vavS } from './tesisat.js';

const YEL = '#ffc928', RD = '#d0473a';
// Dokunulan bölge
const hit = (n, x, y, w, h) => `<rect data-hit="${n}" x="${x}" y="${y}" width="${w}" height="${h}" rx="6" fill="transparent" stroke="none" style="cursor:pointer;pointer-events:all"/>`;
/* ---------- Devreler ---------- */
// fig(s, b): s anahtar durumları, b ise sonuç gösterilmez (soru)
const ekle = (s, h) => s.replace('</svg>', `${h}</svg>`);
const adi = (s, b) => ekle(adiS(s.S1, b), hit('S1', 146, 130, 68, 82));
const kom = (s, b) => ekle(komS(s, b), hit('S1', 84, 126, 65, 86) + hit('S2', 151, 126, 65, 86));
const vavOn = (s) => !!s.S1 === !!s.S2;
const vav = (s, b) => ekle(vavS(s, b, vavOn(s)), hit('S1', 106, 128, 72, 90) + hit('S2', 220, 128, 72, 90));
const dimAd = (v) => (v <= 0 ? 'Sönük' : v < 0.35 ? 'Loş' : v < 0.8 ? 'Yarım parlak' : 'Parlak');
// Dimmer: pot gibi çevrilen düğme. s.d: 0–1
function dim(s, b) {
  const v = +s.d, X = 180, Y = 164, p = (a, r) => { const q = (a * Math.PI) / 180; return `${(X + r * Math.sin(q)).toFixed(1)} ${(Y - r * Math.cos(q)).toFixed(1)}`; }, a = v * 270 - 135;
  const cizgi = Array.from({ length: 11 }, (_, i) => `<path d="M${p(i * 27 - 135, 34)}L${p(i * 27 - 135, 40)}"${!b && v > 0 && i / 10 <= v + 0.001 ? ` stroke="${RED}" stroke-width="3.500"` : ''}/>`).filter((_, i) => i !== 5).join('');
  return tekLamba('Dimmerli lamba devresinin açık şeması', `${cizgi}<circle cx="${X}" cy="${Y}" r="28" fill="${BGC}"/><circle cx="${X}" cy="${Y}" r="20" stroke-width="1.500"/><path d="M${p(a, 8)}L${p(a, 24)}" stroke-width="5"/>${uc(170, 134)}${uc(190, 134)}${yazi(X, 216, 'Dimmer', 18)}`, v, b, 'L1', 224);
}
// p: basılı buton, on: röle kontağı
function imp(s, b) {
  const x = { B1: 120, B2: 184 }[s.p], on = s.on && !b, p = s.p && !b, Y = 150;
  const bob = `M244 ${Y - 8}V98M266 ${Y - 8}V${U}`, lam = `V${F}H334V164H356`, m = `M36 ${U}H378V164H356`;
  return sema(222, `<path d="M36 ${F}H284V${Y}M110 ${F}V${Y}M174 ${F}V${Y}M130 ${Y}V98H244M194 ${Y}V98${bob}M304 ${Y}${lam}${m}"/>${on ? hot(`M36 ${F}H284V${Y}H304${lam}${m}`) : ''}${p ? hot(`M36 ${F}H${x - 10}V${Y}M${x + 10} ${Y}V98H244V${Y - 8}M266 ${Y - 8}V${U}H36`) : ''}
    ${[[110, F], [174, F], [194, 98], [266, U]].map((q) => dotAt(...q)).join('')}${pushB(120, Y, 'B1', s.p === 'B1')}${pushB(184, Y, 'B2', s.p === 'B2')}
    <rect x="224" y="120" width="92" height="70" rx="4" stroke-dasharray="6 5" stroke-width="1.800"/><rect x="236" y="${Y - 8}" width="38" height="22" fill="${p ? YEL : BGC}"/>${yazi(254, 184, 'Bobin', 14)}
    <path d="M284 ${Y}${s.on ? 'H304' : 'l17 11'}" stroke-width="3.500"${on ? ` stroke="${RED}"` : ''}/>${uc(284, Y)}${uc(304, Y)}${yazi(296, 184, 'K', 14)}${yazi(270, 210, 'İmpuls röle', 16)}${lamba(356, 164, 'L1', on ? 1 : 0)}${hit('B1', 92, 124, 56, 80)}${hit('B2', 156, 124, 56, 80)}`, 'İmpuls röleli lamba devresinin açık şeması');
}
function led(s, b) {
  const on = s.S1 && !b, a = `M36 ${F}H130V164`, c = `M150 164V${F}H232V112`, d = `M36 ${U}H266V112`, e = 'M290 126H352V134M352 152V160H290';
  return sema(214, `<path d="${a}${c}${d}${e}"/>${on ? hot(`${a}H150${c}${d}${e}`) : ''}${buat(140)}${anahtar(140, 164, 'S1', s.S1)}
    <rect x="208" y="112" width="82" height="62" rx="4" fill="${BGC}"/>${yazi(249, 138, 'LED')}${yazi(249, 158, 'sürücü')}${yazi(302, 118, '+')}${yazi(302, 178, '−')}${on ? `<circle cx="352" cy="143" r="28" fill="${YEL}" fill-opacity=".45" stroke="none"/>` : ''}<path d="M341 134H363L352 151Z" fill="${on ? YEL : BGC}"/><path d="M341 152H363M369 134l10 -7M371 144l10 -7"/>${yazi(352, 104, '24 V DC')}${yazi(352, 194, 'Armatür', 18)}${hit('S1', 106, 130, 68, 82)}`, 'LED sürücülü armatür devresinin açık şeması');
}
const yan = (v) => (v ? 'Yanar' : 'Yanmaz');
const CIR = {
  adi: { n: 'Adi', f: adi, s: { S1: 0 }, r: (s) => [['S1', s.S1 ? 'Kapalı, akım geçer' : 'Açık'], ['Lamba', yan(s.S1), 1]], x: 'Tek lamba, tek yer. Anahtar <b>fazı</b> keser, nötr doğrudan lambaya gider.', w: 'Oda, kiler' },
  kom: { n: 'Komütatör', f: kom, s: { S1: 1, S2: 0 }, r: (s) => [['L1', yan(s.S1), 1], ['L2', yan(s.S2), 1]], x: 'Bir kutuda iki anahtar. Faz ortaktır, her lambaya <b>ayrı dönüş teli</b> gider.', w: 'Avize, salon' },
  vav: { n: 'Vaviyen', f: vav, s: { S1: 0, S2: 1 }, r: (s) => [['Anahtarlar', vavOn(s) ? 'Aynı ara telde' : 'Farklı ara telde'], ['Lamba', yan(vavOn(s)), 1]], x: 'Bir lamba, iki yer. İkisi aynı ara teldeyse lamba yanar. <b>Hangisine bassan</b> durum değişir.', w: 'Merdiven, koridor, yatak odası' },
};
const IMP = {
  imp: { n: 'İmpuls röle', f: imp, s: { on: 0, p: '' }, r: (s) => [['Bobin', s.p ? 'Akım geçiyor' : 'Akım geçmiyor'], ['K kontağı', s.on ? 'Kapalı' : 'Açık'], ['Lamba', yan(s.on), 1]], x: 'Butona <b>kısa bir basış</b> rölenin kontağını değiştirir. Bir basış yakar, sonraki basış söndürür. İstediğin kadar buton paralel eklenir.', w: 'Apartman merdiveni, uzun koridor', note: '<div class="note"><b>Neden iki buton var?</b>İkisi de aynı işi yapar, yalnız yerleri farklıdır. B1 merdivenin altında, B2 üstündedir. Hangisine basarsan bas, lamba yanıyorsa söner, sönükse yanar.</div><div class="note"><b>Buton bırakılınca ne olur?</b>Bobinin akımı kesilir ama lamba yanık kalır. Lamba, akımını kapalı duran K kontağından alır. Butona bir daha basılana kadar sönmez.</div><div class="note"><b>Işık kendiliğinden sönüyorsa</b>Orada impuls röle değil, merdiven otomatiği vardır. İçindeki zamanlayıcı, süre dolunca lambayı söndürür.</div>' },
};
const OTH = {
  dim: { n: 'Dimmer', f: dim, s: { d: 0.5 }, r: (s) => [['Ayar', `%${Math.round(s.d * 100)}`], ['Lamba', dimAd(s.d), 1]], x: '<b>Dimmer</b>, lambanın <b>parlaklığını ayarlar</b>. Anahtar gibi faza seri bağlanır. Düğmesinin arkasında bir <b>potansiyometre</b> vardır.', w: 'Yatak odası, salon', note: '<div class="note"><b>Lambanın akımı potansiyometreden geçmez</b>Potansiyometre, dimmerin içindeki triyakı ayarlar. Triyak her alternansın bir bölümünü keser. Kesilen bölüm büyüdükçe lamba kısılır.</div><div class="warn"><b>Her LED lamba olmaz</b>Kutusunda “dimlenebilir” yazmalı. Yoksa titrer ya da bozulur.</div>' },
  led: { n: 'LED armatür', f: led, s: { S1: 1 }, r: (s) => [['Sürücü girişi', s.S1 ? '230 V AC' : '0 V'], ['Sürücü çıkışı', s.S1 ? '24 V DC' : '0 V'], ['Armatür', yan(s.S1), 1]], x: 'LED sürücü, 230 V AC’yi LED’e uygun <b>DC’ye</b> çevirir. Çıkışta <b>+ ve −</b> ucu vardır, ters bağlanırsa LED yanmaz.', w: 'Ofis, sınıf, mağaza', note: '<div class="note"><b>Sürücünün etiketine bak</b>Çıkış değeri armatürünkine uymalı. 24 V yalnız bir örnektir. Metal gövdeli armatüre toprak da bağlanır.</div>' },
};
// Devre seç, anahtara dokun
function play(box, S) {
  let k = Object.keys(S)[0], s = { ...S[k].s }, timer;
  const press = (n) => {
    clearTimeout(timer);
    if (k === 'imp') { s = { on: s.on ? 0 : 1, p: n }; timer = setTimeout(() => { if (box.isConnected) { s.p = ''; go(); } }, 900); } else s[n] = s[n] ? 0 : 1;
    go(n);
  };
  const sec = () => (Object.keys(S).length > 1 ? chips('k', Object.entries(S).map(([a, v]) => [a, v.n]), k) : '');
  const bag = () => $$('[data-k]', box).forEach((e) => e.addEventListener('click', () => { clearTimeout(timer); k = e.dataset.k; s = { ...S[k].s }; go(); }));
  // Dimmer: düğme parmakla ya da kaydırıcıyla çevrilir. Dokunulan yer çizimden ayrı durur, çizim yenilense de kaybolmaz
  function cevir(C, fk) {
    box.innerHTML = `${sec()}<div class="figure ld-fig"><div style="position:relative;max-width:420px;margin:0 auto"><div data-f></div><div data-knob style="position:absolute;left:33%;top:52%;width:24%;aspect-ratio:1;border-radius:50%;cursor:grab;touch-action:none"></div></div></div>
      <label class="field"><span class="lbl">Dimmeri çevir: <b data-y></b></span><input type="range" min="0" max="100" step="1" aria-label="Dimmer ayarı"></label>
      <p class="small muted">Şemadaki düğmeyi parmağınla da çevirebilirsin. R faz, Mp nötr ucudur.</p><div data-o></div><p>${C.x}</p>${rows([['Nerede', C.w]])}${C.note}`;
    const F2 = $('[data-f]', box), I = $('input', box), K = $('[data-knob]', box);
    const ciz = (v) => { s.d = v; F2.innerHTML = C.f(s); I.value = Math.round(v * 100); I.setAttribute('aria-valuetext', `%${I.value}, ${dimAd(v)}`); $('[data-y]', box).textContent = `%${I.value}`; $('[data-o]', box).innerHTML = rows(C.r(s)); };
    const aci = (e) => { const q = F2.firstElementChild.getBoundingClientRect(), z = q.width / 400; return (Math.atan2(e.clientX - q.left - 180 * z, q.top + 164 * z - e.clientY) * 180) / Math.PI; };
    let son = null;
    const don = (e) => { const a = aci(e), f = ((a - son + 540) % 360) - 180; son = a; ciz(Math.round(Math.min(1, Math.max(0, ham += f / 270)) * 100) / 100); };
    let ham = +s.d;
    K.addEventListener('pointerdown', (e) => { K.setPointerCapture(e.pointerId); ham = +s.d; son = aci(e); e.preventDefault(); });
    K.addEventListener('pointermove', (e) => { if (son !== null) don(e); });
    ['pointerup', 'pointercancel'].forEach((n) => K.addEventListener(n, () => { son = null; }));
    I.addEventListener('input', () => ciz(I.value / 100));
    bag(); ciz(+s.d);
    if (fk) $(fk, box)?.focus({ preventScroll: true });
  }
  const go = () => {
    const C = S[k], foc = box.contains(document.activeElement) && document.activeElement.dataset, fk = foc && (foc.k ? `[data-k="${foc.k}"]` : foc.s ? `[data-s="${foc.s}"]` : '');
    if (k === 'dim') { cevir(C, fk); return; }
    const b = k === 'imp' ? [['B1', 'B1’e bas'], ['B2', 'B2’ye bas']] : Object.keys(C.s).map((n) => [n, `${n}’${n === 'S1' ? 'e' : 'ye'} bas`]);
    box.innerHTML = `${sec()}<div class="figure ld-fig">${C.f(s)}</div>
      <p class="small muted">R faz, Mp nötr ucudur.${k === 'imp' ? '' : ' Büyük daire buatı gösterir.'}</p>
      <p style="margin-bottom:6px"><b>${k === 'imp' ? 'Butona' : 'Anahtara'} dokun:</b></p>${chips('s', b, k === 'imp' ? s.p : '')}
      ${rows(C.r(s))}<p>${C.x}</p>${rows([['Nerede', C.w]])}${C.note || ''}`;
    bag();
    $$('[data-s]', box).forEach((e) => e.addEventListener('click', () => press(e.dataset.s)));
    $$('[data-hit]', box).forEach((e) => e.addEventListener('click', () => press(e.dataset.hit)));
    if (fk) $(fk, box)?.focus({ preventScroll: true });
  };
  go();
}

/* ---------- İmpuls röle: tanıtım ---------- */
const EDGE = '#59646b', DARK = '#2c3033', CU = '#c98b2e';
const cihaz = () => { const vida = (x, y, s) => `<circle cx="${x}" cy="${y}" r="9" fill="#d7dcdf" stroke="${EDGE}" stroke-width="2"/>${line(`M${x - 5} ${y}H${x + 5}`, EDGE, 2.5)}${t(x, y > 100 ? y - 15 : y + 24, s, 'middle', 15)}`; return pic(320, 226, `<rect x="18" y="12" width="96" height="202" rx="6" fill="#f4f6f7" stroke="${EDGE}" stroke-width="2.500"/>${vida(44, 32, 'A1')}${vida(88, 32, 'A2')}${vida(44, 194, '1')}${vida(88, 194, '2')}
  <rect x="30" y="70" width="72" height="86" rx="4" fill="#dfe6e9" stroke="${EDGE}" stroke-width="1.500"/>${t(66, 90, '230 V~', 'middle', 15)}${t(66, 109, '16 A', 'middle', 15)}<rect x="48" y="118" width="36" height="28" rx="3" fill="#c3c9cc"/><rect x="52" y="121" width="28" height="13" rx="3" fill="#2f5f8f"/>
  ${line('M118 32H146M118 132H146M118 194H146', EDGE, 1.5)}${t(152, 29, 'Bobin uçları', 'start', 16)}${t(152, 47, 'Butonlar buraya', 'start', 13)}${t(152, 129, 'Kol', 'start', 16)}${t(152, 147, 'Elle açıp kapatmak için', 'start', 13)}${t(152, 191, 'Kontak uçları', 'start', 16)}${t(152, 209, 'Lamba hattı buraya', 'start', 13)}`, 'İmpuls röle: üstte bobin uçları A1 ve A2, ortada kol, altta kontak uçları 1 ve 2'); };
// Çalışma: n kaçıncı basış, b basılı mı. Kam her basışta 45° döner, çıkıntı kontağı iter
function kam(n, b) {
  const X = 170, Y = 118, on = n % 2 === 1, ac = (n * Math.PI) / 4;
  const kp = Array.from({ length: 73 }, (_, i) => { const q = (i * Math.PI) / 36, z = 39 + 7 * Math.cos(4 * (q - ac + Math.PI / 4)); return `${(X + z * Math.cos(q)).toFixed(1)} ${(Y + z * Math.sin(q)).toFixed(1)}`; }).join('L');
  const pim = Array.from({ length: 8 }, (_, i) => { const q = (i * Math.PI) / 4 + ac; return `<circle cx="${(X + 24 * Math.cos(q)).toFixed(1)}" cy="${(Y + 24 * Math.sin(q)).toFixed(1)}" r="5" fill="${i ? '#7d8589' : RD}" stroke="${DARK}" stroke-width="1.500"/>`; }).join('');
  const uc2 = b ? 164 : 147, bx = on ? 220 : 208, tx = on ? 226 : 205, hat = on ? RD : EDGE;
  return pic(320, 226, `${line('M34 20V72M66 20V72', b ? RD : EDGE, 4)}${t(34, 15, 'A1', 'middle', 14)}${t(66, 15, 'A2', 'middle', 14)}<rect x="22" y="72" width="58" height="50" rx="4" fill="${b ? '#f0a53a' : '#d9b98f'}" stroke="${EDGE}" stroke-width="2.500"/>${line('M34 74V120M44 74V120M54 74V120M64 74V120', '#8d5216', 2)}${t(51, 142, 'Bobin', 'middle', 15)}
  <path d="M${kp}Z" fill="#cfd6d9" stroke="${EDGE}" stroke-width="2.500"/><circle cx="${X}" cy="${Y}" r="6" fill="${DARK}"/>${pim}${line(`M80 97H${uc2 - 8}`, DARK, 7)}${t(103, 86, 'İtici', 'middle', 15)}${t(X, 186, 'Kam', 'middle', 15)}
  ${line('M212 192V212', hat, 4)}${line(`M212 192L${bx} 118L${tx} 66`, on ? RD : DARK, 5)}<circle cx="${tx}" cy="66" r="5" fill="${CU}" stroke="${DARK}" stroke-width="1.500"/><circle cx="236" cy="66" r="5" fill="${CU}" stroke="${DARK}" stroke-width="1.500"/>${line('M241 66H284V96M284 132V212', hat, 4)}${t(236, 48, 'Kontak', 'middle', 15)}${t(202, 216, 'R', 'end', 15)}${t(274, 216, 'Mp', 'end', 15)}
  ${on ? '<circle cx="284" cy="114" r="29" fill="#ffc928" fill-opacity=".55"/>' : ''}<circle cx="284" cy="114" r="18" fill="${on ? '#ffd83a' : '#fff'}" stroke="${EDGE}" stroke-width="2.500"/>${line('M272 102L296 126M296 102L272 126', EDGE, 2.5)}`, `İmpuls rölenin içi: bobin ${b ? 'enerjili' : 'enerjisiz'}, kontak ${on ? 'kapalı, lamba yanıyor' : 'açık, lamba sönük'}`);
}
const ADIM = [
  ['Butona basılmadı', 'Bobinden akım geçmiyor. <b>Kontak açık</b>, lamba sönük.', 'Kırmızı pime bak, kamın dönüşünü gösterir.', 0, 0],
  ['Butona basıldı', 'Bobin mıknatıs olur, <b>iticiyi</b> sürer. İtici kamı bir adım döndürür. Kamın çıkıntısı kontağı iter: <b>kontak kapanır</b>, lamba yanar.', 'Basış kısa olsa da yeter.', 1, 1],
  ['Buton bırakıldı', 'Bobinin akımı kesilir, itici geri döner. Kam <b>olduğu yerde kalır</b>. Kontak kapalıdır, lamba yanmaya devam eder.', 'Lamba yanarken bobin akım çekmez.', 1, 0],
  ['Bir daha basıldı', 'İtici kamı bir adım daha döndürür. Kontağın önüne kamın <b>çukuru</b> gelir: <b>kontak açılır</b>, lamba söner.', 'Her basış kontağın durumunu değiştirir.', 2, 1],
];
const NEDIR = `<p><b>İmpuls röle</b>, bobinine her kısa akım verildiğinde kontağının durumunu değiştiren röledir. “İmpuls”, <b>kısa süreli darbe</b> demektir.</p><p>Butona bir kez basınca lamba yanar, elini çekince de yanık kalır. Bir daha basınca söner.</p><div class="figure ld-fig">${cihaz()}</div>${rows([['A1 – A2', 'Bobin uçları'], ['1 – 2', 'Kontak uçları'], ['Yeri', 'Dağıtım tablosu']])}<p class="small muted">Uçların yeri ve numarası modele göre değişir. Rölenin üzerindeki şemaya bak.</p>
  <h3>Neden kullanılır?</h3><p>Bir lambayı <b>ikiden çok yerden</b> yakmak için. Her yere yalnız bir buton konur, butonlar birbirine paralel bağlanır.</p>
  <h3>Benzerlerinden farkı</h3>${rows([['Normal röle', 'Akım kesilince kontağını bırakır'], ['İmpuls röle', 'Akım kesilse de kontağı değişmez'], ['Merdiven otomatiği', 'Süre dolunca lambayı söndürür']])}
  <div class="warn"><b>Bobinin gerilimine bak</b>12 V, 24 V ve 230 V bobinli modeller vardır. 12 V’luk bobine 230 V verilirse yanar.</div>`;
function tanit(box) {
  const go = (v, f) => {
    box.innerHTML = `${chips('v', [['ne', 'Nedir?'], ['ic', 'Çalışması'], ['dev', 'Devre']], v)}<div data-in></div>`;
    const Q = $('[data-in]', box);
    if (v === 'ne') Q.innerHTML = NEDIR;
    else if (v === 'dev') play(Q, IMP);
    else {
      Q.innerHTML = '<div></div><p class="small muted">Şekil çalışma mantığını gösterir. İç yapı modele göre değişir.</p>';
      const P = Q.firstElementChild, git = (i, g) => { P.innerHTML = stepper(ADIM, i, (j) => kam(ADIM[j][3], ADIM[j][4]), 'Baştan izle'); bindStep(P, i, ADIM.length, git); if (g) $(g, P).focus({ preventScroll: true }); };
      git(0);
    }
    $$('[data-v]', box).forEach((e) => e.addEventListener('click', () => go(e.dataset.v, 1)));
    if (f) $(`[data-v=${v}]`, box).focus({ preventScroll: true });
  };
  go('ne');
}

/* ---------- Arıza ---------- */
// [devre, belirti, arıza, neden]
const FAULT = [
  ['Adi anahtar', 'Lamba sönük ama duyda hâlâ faz var.', 'Nötr anahtara bağlanmış', 'Anahtar nötrü kesiyor. Lamba söner ama duy elektrikli kalır. Anahtara faz bağlanmalı.'],
  ['Adi anahtar', 'Anahtara basar basmaz sigorta atıyor.', 'Dönüş teli nötre değiyor', 'Anahtar kapanınca faz, lambadan geçmeden nötre ulaşıyor: kısa devre.'],
  ['Komütatör', 'Hangi tuşa basılsa iki lamba birden yanıyor.', 'İki dönüş teli birbirine değiyor', 'Faz bir tuştan geçip iki dönüş teline de gidiyor.'],
  ['Vaviyen', 'S2, yalnız S1 bir konumdayken çalışıyor.', 'Ara tellerden biri kopuk', 'S1 kopuk teldeyken S2 ne yapsa lamba yanmaz.'],
  ['İmpuls röle', 'B1 lambayı yakıyor, B2 hiçbir şey yapmıyor.', 'B2 butonu ya da kablosu', 'B1 çalıştığına göre röle ve lamba sağlam.'],
  ['İmpuls röle', 'Butona basınca röle “tık” ediyor, lamba hiç yanmıyor.', 'Lamba ya da kontak hattı', 'Röle çekiyor, yani buton ve bobin sağlam.'],
  ['Dimmer', 'Işık kısılınca LED lamba titriyor.', 'Lamba dimmere uygun değil', 'Üzerinde “dimlenebilir” yazan lamba takılmalı.'],
  ['LED armatür', 'Armatür yanmıyor. Sürücünün girişi 230 V, çıkışı 0 V.', 'LED sürücü bozuk', 'Girişe gerilim geliyor ama çıkıştan bir şey çıkmıyor.'],
];
const faultQ = (i) => () => { const [c, b, a, w] = FAULT[i]; return [`${c}: ${b} Arıza nedir?`, a, FAULT.filter((_, k) => k !== i).map((x) => x[2]).sort(() => Math.random() - 0.5).slice(0, 3), w]; };
// Hangi anahtar
const USE = [['Merdivenin lambası hem alttan hem üstten yanacak.', 'Vaviyen', 'İki yerden kumanda: vaviyen.'], ['Avizedeki iki lamba grubu ayrı ayrı yanacak.', 'Komütatör', 'Bir yerden iki lamba grubu: komütatör.'], ['Kilerdeki tek lamba kapının yanından yanacak.', 'Adi anahtar', 'Bir lamba, bir yer: adi anahtar.'], ['Beş katlı binanın merdiven ışığı her kattan yanacak.', 'İmpuls röle', 'İkiden çok yer var. Her kata bir buton konur.'], ['Yatak odasında ışık kısılacak.', 'Dimmer', 'Parlaklığı dimmer ayarlar.']];
const useQ = (i) => () => [`${USE[i][0]} Hangisi kullanılır?`, USE[i][1], USE.filter((_, k) => k !== i).map((x) => x[1]).sort(() => Math.random() - 0.5).slice(0, 3), USE[i][2]];
const vavQ = () => { const s = { S1: pick([0, 1]), S2: pick([0, 1]) }, o = vavOn(s); return ['Bu durumda lamba yanar mı?', yan(o), [yan(!o)], o ? 'İki anahtar aynı ara telde, yol tamam.' : 'Anahtarlar farklı ara telde, yol kesik.', vav(s, 1)]; };
const komQ = () => { const s = pick([[1, 0], [0, 1], [1, 1], [0, 0]]), n = ([a, b]) => (a && b ? 'İkisi de' : a ? 'Yalnız L1' : b ? 'Yalnız L2' : 'Hiçbiri'); return ['Hangi lamba yanar?', n(s), ['İkisi de', 'Yalnız L1', 'Yalnız L2', 'Hiçbiri'].filter((x) => x !== n(s)), 'S1, L1’i; S2, L2’yi yakar.', kom({ S1: s[0], S2: s[1] }, 1)]; };
const impQ = () => { const n = pick([2, 3, 4, 5, 6]), o = n % 2 === 1; return [`Lamba sönük. Butonlara toplam ${n} kez basıldı. Lamba yanar mı?`, yan(o), [yan(!o)], `Her basış durumu değiştirir. ${n} ${o ? 'tek' : 'çift'} sayı, lamba ${o ? 'yanar' : 'yine sönüktür'}.`, imp({ on: 0, p: '' }, 1)]; };
const nNext = deckOf(() => [
  vavQ, vavQ, vavQ, komQ, komQ, impQ, impQ, ...USE.map((_, i) => useQ(i)), ...FAULT.map((_, i) => faultQ(i)),
  () => ['Lamba yanıyor. S2’ye basılırsa ne olur?', 'Söner', ['Yanmaya devam eder', 'Daha parlak yanar'], 'S2 öbür ara tele geçer, yol kesilir.', vav({ S1: 1, S2: 1 })],
  () => ['LED sürücü ne yapar?', 'AC’yi LED’e uygun DC’ye çevirir', ['DC’yi AC’ye çevirir', 'Lambayı iki yerden yakar', 'Akımı toprağa verir'], 'LED, doğru akımla çalışır.', led({ S1: 0 }, 1)],
  () => ['Butonu bırakınca lamba neden yanık kalır?', 'Kontak durumunu korur', ['Bobinden akım geçmeye devam eder', 'Buton basılı kalır', 'Lamba enerji depolar'], 'Kam olduğu yerde kalır, kontak bir sonraki basışa kadar değişmez.', kam(1, 0)],
  () => ['İmpuls rölenin A1 ve A2 uçlarına ne bağlıdır?', 'Bobin', ['Kontak', 'Lamba', 'Sigorta'], 'Butonlar bobini besler. Lamba hattı kontak uçlarından geçer.'],
  () => ['İmpuls röleye üçüncü buton nasıl eklenir?', 'Öbür butonlara paralel', ['Öbür butonlara seri', 'Lambaya paralel', 'Lambaya seri'], 'Hangi butona basılsa bobine akım gitmelidir.', imp({ on: 0, p: '' }, 1)],
]);
export const LIGHT_TOPIC = {
  id: 'anahtarli-lamba', title: 'Anahtarlı Lamba Devreleri', short: 'Adi, komütatör, vaviyen, impuls röle, dimmer, LED',
  html: tabs([['ana', 'Anahtar'], ['imp', 'İmpuls'], ['dig', 'Diğer'], ['ari', 'Arıza'], ['soru', 'Alıştırma']], 'al'),
  mount: (el) => {
    play($('#alana', el), CIR);
    $('#alana', el).insertAdjacentHTML('afterend', '<div class="warn"><b>Bağlamadan önce</b>Sigortayı indir, kontrol kalemiyle gerilim olmadığına bak.</div>');
    tanit($('#alimp', el)); play($('#aldig', el), OTH);
    example($('#alari', el), FAULT[3], () => pick(FAULT), ([c, b, a, w], o) => `<p><b>${c}</b></p><p class="q-text">${b}</p><p>Arıza ne olabilir?</p>${o ? `${rows([['Arıza', a, 1]])}<p>${w}</p>` : ''}`);
    mountMcq($('#alsoru', el), nNext); mountTabs(el);
  },
};

// Test soruları da kullanır
export { adi, kom, vav, dim, imp, led };
