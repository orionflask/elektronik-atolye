// Arıza bulma köşesi (#/ariza, #/ariza?b=led, #/ariza?b=olc)
import { $, icon, shuffle } from './util.js';
import { BELIRTI, GRUPLAR, CALISMA, DEVRE } from './ariza-veri.js';
import { TOPICS } from './topics.js';
import { svg, label, zigH } from './topics-b6.js';
import { EN } from './dil.js';

const yol = (kid, b) => `#/konu/${kid}${b ? `?bolum=${b}` : ''}`;
const satir = (href, ic, ad, alt, bakir) => `<a class="row-link" href="${href}"><span class="ico${bakir ? ' copper' : ''}">${icon(ic)}</span><div><b>${ad}</b><small>${alt}</small></div><span class="chev">›</span></a>`;

export function renderAriza(el, params) {
  const B = BELIRTI.find((x) => x.id === params.b);
  if (B) mountKontrol(el, B);
  else if (params.b === 'olc') mountOlc(el);
  else liste(el);
}

function liste(el) {
  el.innerHTML = `
    <a class="back" href="#/">← Ana sayfa</a>
    <h1 class="page-title">Arıza Bulma</h1>
    <p class="page-sub">Devren çalışmıyor mu? Belirtiyi seç, sırayla kontrol et.</p>
    <div class="note az-kural"><b>Dört kural</b><ol><li>Parça sökmeden, kablo değiştirmeden önce <b>enerjiyi kes</b>.</li><li><b>Beslemeden başla</b>, çıkışa doğru ilerle.</li><li>Tahmin etme, <b>ölç</b>.</li><li>Her seferinde <b>tek şeyi</b> değiştir, yeniden dene.</li></ol></div>
    ${GRUPLAR.map(([g, ad]) => `<h2 class="unit-title">${ad}</h2><div class="list">${BELIRTI.filter((x) => x.g === g).map((x) => satir(`#/ariza?b=${x.id}`, 'ariza', x.ad, x.alt)).join('')}</div>`).join('')}
    <h2 class="unit-title">Kendini dene</h2>
    <div class="list">${satir('#/ariza?b=olc', 'check', 'Ölçerek bul', '3 devre, 13 arıza', 1)}${CALISMA.map(([ad, alt, k, b]) => satir(yol(k, b), 'check', ad, alt, 1)).join('')}</div>`;
}

/* ---------- Belirtiden nedene: sırayla kontrol ---------- */
function mountKontrol(el, B) {
  const n = B.k.length;
  let i = 0, sorun = false;
  el.innerHTML = `<a class="back" href="#/ariza">← Arıza Bulma</a><h1 class="page-title">${B.ad}</h1><p class="page-sub">${B.alt}</p>
    ${B.u ? `<div class="warn"><b>Dikkat</b><span>${B.u}</span></div>` : ''}<div class="card" id="azK"></div>`;
  const K = $('#azK', el);
  const draw = (odak) => {
    const biten = B.k.slice(0, i).map((x, j) => `<li><button data-git="${j}">${x[0]}</button></li>`).join('');
    const ust = biten ? `<ul class="az-ok" aria-label="Kontrol ettiklerin">${biten}</ul>` : '';
    if (i === n) {
      K.innerHTML = `${ust}<div class="note"><b>Buraya kadar hepsi sağlamsa</b><span>${B.son}</span></div><button class="btn ghost block" data-bas>Baştan başla</button>`;
    } else {
      const [ne, nasil, coz, k, b] = B.k[i];
      K.innerHTML = `${ust}<p class="az-no">Kontrol ${i + 1} / ${n}</p><h2 class="az-ne">${ne}</h2><p>${nasil}</p>
        ${sorun ? `<div class="tip" aria-live="polite"><b>Çözüm</b><span>${coz}</span></div>` : ''}
        <a class="az-konu" href="${yol(k, b)}">Nasıl yapılır? ${TOPICS.find((t) => t.id === k).title}</a>
        <div class="btn-row">${sorun ? '' : '<button class="btn ghost" data-sorun>Sorun burada</button>'}<button class="btn" data-ileri>${sorun ? 'Hâlâ çalışmıyor' : 'Burası sağlam'}</button></div>`;
    }
    if (odak) $('[data-ileri], [data-bas]', K)?.focus({ preventScroll: true });
  };
  K.addEventListener('click', (e) => {
    const g = e.target.closest('[data-git]');
    if (g) { i = +g.dataset.git; sorun = false; } else if (e.target.closest('[data-sorun]')) sorun = true;
    else if (e.target.closest('[data-ileri]')) { i++; sorun = false; } else if (e.target.closest('[data-bas]')) i = 0; else return;
    draw(true);
  });
  draw();
}

/* ---------- Ölçerek bul ---------- */
export const nokta = (x, y) => `<circle cx="${x}" cy="${y}" r="4.5" fill="currentColor" stroke="none"/>`;
export const gnd = (x, y) => `${nokta(x, y)}<path d="M${x} ${y}V${y + 12}M${x - 11} ${y + 12}h22M${x - 7} ${y + 17}h14M${x - 3} ${y + 22}h6"/>`;
export const kutu = (x, y, w, h, t) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="4"/>${label(x + w / 2, y + h / 2 + 5, t, 13)}`;
const SEMA = [
  { // pil, anahtar, direnç, LED
    p: [[66, 40], [152, 40], [262, 40]],
    c: `<path d="M34 96V40H88M126 40H172M232 40H300V82M300 114V160H34V110"/><path d="M18 96H50" stroke-width="3"/><path d="M26 108H42" stroke-width="3"/>${label(10, 92, '+', 15)}${label(54, 108, '9 V', 14, 'start')}
      ${nokta(88, 40)}${nokta(126, 40)}<path d="M88 40L125 37"/>${label(107, 70, 'Anahtar', 13)}
      <path d="${zigH(172, 40)}"/>${label(202, 70, '470 Ω', 13)}
      <path d="M287 82H313L300 106Z"/><path d="M287 107H313M300 107V114"/><path d="M318 86l10 -8m-6 0h6v6M320 97l10 -8m-6 0h6v6" stroke-width="1.8"/>${label(278, 100, 'LED', 13, 'end')}${gnd(160, 160)}`,
  },
  { // trafo, köprü, C, 7805
    p: [[90, 40], [190, 40], [310, 40]],
    c: `<path d="M68 40H112M68 130H112M168 40H226M290 40H330M168 130H330M258 62V130"/>${EN ? `${kutu(14, 26, 54, 118, '')}<g transform="rotate(-90 41 85)">${label(41, 90, 'Trafo', 13)}</g>` : kutu(14, 26, 54, 118, 'Trafo')}${kutu(112, 26, 56, 118, 'Köprü')}${kutu(226, 24, 64, 38, '7805')}
      <path d="M190 40V78M190 88V130"/><path d="M174 78H206" stroke-width="3"/><path d="M174 90Q190 82 206 90"/>${label(168 + 48, 88, 'C1', 13, 'start')}${label(314, 72, 'Çıkış', 13)}${gnd(258, 130)}`,
  },
  { // giriş, beyz direnci, NPN, lamba
    p: [[40, 114], [158, 114], [232, 74]],
    c: `<path d="M40 114H70M130 114H206M206 96V132M206 106L232 92V54M206 122L232 136V166"/><path d="M232 136l-11 -1l5 -8z" fill="currentColor"/><circle cx="219" cy="114" r="28"/>
      <path d="${zigH(70, 114)}"/>${label(100, 144, '1 kΩ', 13)}<circle cx="232" cy="38" r="16"/><path d="M221 27l22 22M243 27l-22 22M232 22V8H290"/>${label(256, 44, 'Lamba', 13, 'start')}${label(296, 13, '+12 V', 13, 'start')}${label(40, 144, 'Giriş', 13)}${gnd(232, 166)}`,
  },
];
const VB = ['0 8 338 178', '0 8 350 148', '0 -4 338 196'];
const TEK = ['Siyah prob hep GND’de.', 'Siyah prob B ve C’de GND’de. A, trafonun iki ucu arasında ve AC kademesinde ölçülür.', 'Siyah prob hep GND’de.'];

function mountOlc(el) {
  let d = 0, sira = [], f = null, olc = new Set(), sec = -1, bildi = false;
  const yeni = () => {
    if (!sira.length) { sira = shuffle(DEVRE[d].f.map((_, i) => i)); if (sira.length > 1 && f && DEVRE[d].f[sira.at(-1)] === f) sira.unshift(sira.pop()); }
    f = DEVRE[d].f[sira.pop()]; olc = new Set(); sec = -1; bildi = false;
  };
  el.innerHTML = `<a class="back" href="#/ariza">← Arıza Bulma</a><h1 class="page-title">Ölçerek bul</h1>
    <p class="page-sub">Noktaları ölç, olması gerekenle karşılaştır, arızayı seç.</p><div class="card" id="azO"></div>`;
  const K = $('#azO', el);
  const draw = () => {
    const D = DEVRE[d], S = SEMA[d], gerek = f[4] || D.nok.map((x) => x[2]);
    const yakin = (a, b) => a === b || (a === '15,5 V' && b === '15 V');
    const nok = S.p.map(([x, y], i) => `<g class="az-p${olc.has(i) ? ' on' : ''}" data-n="${i}"><circle cx="${x}" cy="${y}" r="24" fill="transparent" stroke="none"/><circle class="az-d" cx="${x}" cy="${y}" r="13"/><text x="${x}" y="${y + 5}" font-size="15" font-weight="800" text-anchor="middle" stroke="none">${D.nok[i][0]}</text></g>`).join('');
    const y = sec >= 0 ? D.f[sec] : null;
    K.innerHTML = `<div class="chips">${DEVRE.map((x, i) => `<button class="chip ${i === d ? 'on' : ''}" data-d="${i}">${x.ad}</button>`).join('')}</div>
      <p>${D.giris} <b>Belirti:</b> ${f[1]}</p>
      <div class="figure az-fig">${svg(VB[d], S.c + nok, ` role="img" aria-label="${D.ad} şeması, ölçüm noktaları A, B ve C"`)}</div>
      <table class="tbl az-t"><tr><th>Nokta</th><th>Gereken</th><th>Ölçülen</th></tr>${D.nok.map((x, i) => `<tr><td><b>${x[0]}</b> ${x[1]}</td><td>${gerek[i]}</td><td>${olc.has(i) ? `<b class="${yakin(f[2][i], gerek[i]) ? '' : 'az-kotu'}">${f[2][i]}</b>` : `<button class="chip" data-n="${i}" aria-label="${x[0]} noktasını ölç">Ölç</button>`}</td></tr>`).join('')}</table>
      <p class="small muted">${TEK[d]}</p>
      <p><b>Arıza ne?</b></p>
      <div class="az-s">${D.f.map((x, i) => `<button class="btn ghost block${bildi && x === f ? ' az-dogru' : i === sec && !bildi ? ' az-yanlis' : ''}" data-s="${i}" ${bildi ? 'disabled' : ''}>${x[0]}</button>`).join('')}</div>
      <div aria-live="polite">${!y ? '' : bildi ? `<div class="note"><b>Doğru</b><span>${f[3]}</span></div>` : `<div class="tip"><b>Bu değil</b><span>${y[1] !== f[1] ? `O zaman belirti şu olurdu: ${y[1]}` : `Öyle olsaydı A’da ${y[2][0]}, B’de ${y[2][1]}, C’de ${y[2][2]} okurdun.`}${olc.size < 3 ? ' Ölçmediğin noktalar var.' : ''}</span></div>`}</div>
      ${bildi ? '<button class="btn block" data-yeni>Yeni arıza</button>' : ''}`;
  };
  K.addEventListener('click', (e) => {
    const t = (a) => e.target.closest(`[data-${a}]`);
    let odak = '';
    if (t('d')) { d = +t('d').dataset.d; sira = []; f = null; yeni(); odak = `.chip[data-d="${d}"]`; }
    else if (t('n')) olc.add(+t('n').dataset.n);
    else if (t('s') && !bildi) { sec = +t('s').dataset.s; bildi = DEVRE[d].f[sec] === f; odak = bildi ? '[data-yeni]' : `[data-s="${sec}"]`; }
    else if (t('yeni')) { yeni(); odak = '.az-t [data-n]'; } else return;
    draw();
    if (odak) $(odak, K)?.focus({ preventScroll: true });
    if (t('yeni')) K.scrollIntoView({ block: 'start' });
  });
  yeni(); draw();
}
