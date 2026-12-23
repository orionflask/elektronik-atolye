// Direnç nedir? Devrede akan elektronlar ve büyütülmüş direncin içi
import { cevir } from './dil.js';
import { $, $$, animate, calm } from './util.js';
import { mountGorev } from './topics-gorev.js';

const EL = '#1f6fe0', HIT = '#ffb300';
const W = 340, H = 242, TOP = 16, XL = 34, XR = 316, YT = 42, YB = 178, T0 = 78, T1 = 286, TH = 34;
// Elektronun yolu: pilin eksisi → direnç → lamba → pilin artısı
const PATH = [[XL, 116], [XL, YB], [XR, YB], [XR, YT], [XL, YT], [XL, 104]];
const LEN = PATH.slice(1).reduce((s, [x, y], i) => s + Math.abs(x - PATH[i][0]) + Math.abs(y - PATH[i][1]), 0);
const S0 = YB - 116 + T0 - XL, S1 = S0 + T1 - T0, N = 28;
const at = (s) => {
  for (let i = 1; i < PATH.length; i++) {
    const [ax, ay] = PATH[i - 1], [bx, by] = PATH[i], l = Math.abs(bx - ax) + Math.abs(by - ay);
    if (s <= l) return [ax + ((bx - ax) * s) / l, ay + ((by - ay) * s) / l];
    s -= l;
  }
  return PATH.at(-1);
};
const rand = (a, b, c) => { const v = Math.sin(a * 12.9898 + b * 78.233 + c * 37.719) * 43758.5453; return v - Math.floor(v); };
const colX = (c, n) => T0 + ((c + 0.5) * (T1 - T0)) / n;
const rowY = (c) => (c % 2 ? [YB - 11, YB + 11] : [YB - 22, YB, YB + 22]);
// Bir elektronun direnç içindeki ara noktaları: çarparsa atoma değer, yanından dolanır
function lane(id, lap, n, p) {
  const pts = [[T0, YB]], hits = [];
  for (let c = 0; c < n; c++) {
    const x = colX(c, n), ys = rowY(c), y = ys[Math.floor(rand(id, lap, c) * ys.length)];
    const side = rand(id, c, lap + 7) < 0.5 ? -11 : 11;
    if (rand(c, id, lap + 3) < p) { hits.push({ x: x - 9, c, y }); pts.push([x - 9, y], [x, y + side]); } else pts.push([x, y + side]);
  }
  pts.push([T1, YB]);
  return { pts, hits };
}

// s: { n: atom sütunu, p: çarpma olasılığı, v: hız, l: lamba, body, atom, name, still }
// Şekle ya da köşedeki simgeye dokununca durur, yine dokununca sürer
function scene(cv, state) {
  const btn = cv.closest('button'), name = cv.getAttribute('aria-label');
  let stop = calm();
  const paused = () => stop;
  const show = () => {
    btn.classList.toggle('stop', stop); btn.setAttribute('aria-label', `${name}. ${stop ? 'Animasyonu sürdür' : 'Animasyonu durdur'}`);
    $('.nd-pp', btn).innerHTML = stop ? '<svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>Sürdür' : '<svg viewBox="0 0 24 24"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>';
  };
  btn.addEventListener('click', () => { stop = !stop; show(); });
  show();
  const g = cv.getContext('2d');
  const es = Array.from({ length: N }, (_, i) => ({ i, s: (i * LEN) / N, lap: 0 }));
  let v = state().v, lamp = state().l, time = 0;
  animate(cv, (dt) => {
    const q = state();
    if (paused()) dt = 0;
    time += dt; v += (q.v - v) * Math.min(1, 5 * dt); lamp += (q.l - lamp) * Math.min(1, 5 * dt);
    if (paused()) lamp = q.l;
    const css = getComputedStyle(cv), col = (k) => css.getPropertyValue(k).trim(), ink = col('--ink'), card = col('--card');
    const k = (cv.clientWidth * (window.devicePixelRatio || 1)) / W;
    if (Math.abs(cv.width - Math.round(k * W)) > 1) { cv.width = Math.round(k * W); cv.height = Math.round(k * H); }
    g.setTransform(k, 0, 0, k, 0, 0); g.clearRect(0, 0, W, H); g.translate(0, TOP);
    const txt = (t, x, y, c, s = 15, a = 'center') => { g.fillStyle = c; g.font = `700 ${s}px system-ui, sans-serif`; g.textAlign = a; g.textBaseline = 'middle'; g.fillText(cevir(t), x, y); };
    const disc = (x, y, r, c, a = 1) => { g.globalAlpha = a; g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.globalAlpha = 1; };
    const line = (c, w, ...p) => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); p.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke(); };
    // Teller, pil, lamba
    g.lineCap = 'round'; g.lineJoin = 'round';
    line(col('--line'), 11, ...PATH);
    line(ink, 3, [XL - 15, 104], [XL + 15, 104]); line(ink, 6, [XL - 7, 116], [XL + 7, 116]);
    txt('+', XL - 20, 90, col('--bad'), 17); txt('−', XL - 20, 130, ink, 17); txt('Pil', XL + 24, 110, ink, 15, 'left');
    // Akım çoksa (lamp > 0,5) hale büyür, ışınlar çıkar, camın ortası beyazlaşır
    const hi = Math.max(0, (lamp - 0.5) * 2), R = 41 + 17 * hi;
    if (lamp > 0.01) { const r = g.createRadialGradient(175, YT, 10, 175, YT, R); r.addColorStop(0, `rgba(255,196,20,${Math.min(1, 0.95 * lamp + 0.05)})`); r.addColorStop(0.5, `rgba(255,205,50,${0.62 * lamp})`); r.addColorStop(1, 'rgba(255,205,50,0)'); g.fillStyle = r; g.fillRect(175 - R, YT - R, 2 * R, 2 * R); }
    if (hi > 0.02) { g.globalAlpha = hi; for (const a of [200, 225, 250, 270, 290, 315, 340]) { const c = Math.cos((a * Math.PI) / 180), s = Math.sin((a * Math.PI) / 180); line('#ffab00', 3, [175 + 25 * c, YT + 25 * s], [175 + (28 + 8 * hi) * c, YT + (28 + 8 * hi) * s]); } g.globalAlpha = 1; }
    disc(175, YT, 18, card); if (lamp > 0.01) disc(175, YT, 18, '#ffc928', 0.15 + 0.85 * lamp);
    if (hi > 0.02) { const r = g.createRadialGradient(175, YT, 2, 175, YT, 18); r.addColorStop(0, `rgba(255,255,255,${hi})`); r.addColorStop(0.45, `rgba(255,250,215,${0.85 * hi})`); r.addColorStop(1, 'rgba(255,225,80,0)'); g.fillStyle = r; g.fillRect(157, YT - 18, 36, 36); }
    // Büyütülmüş direnç
    g.fillStyle = q.body; g.strokeStyle = ink; g.lineWidth = 2; g.beginPath(); g.roundRect(T0, YB - TH, T1 - T0, 2 * TH, 14); g.fill(); g.stroke();
    txt(q.name, (T0 + T1) / 2, YB - TH - 15, ink);
    const shake = new Set(), free = [], rings = [];
    for (const e of es) {
      e.s += v * dt; if (e.s >= LEN) { e.s -= LEN; e.lap++; }
      if (e.s <= S0 || e.s >= S1) { const [x, y] = at(e.s); free.push([x, y]); continue; }
      if (q.still) continue;
      let x = T0 + e.s - S0; const L = lane(e.i, e.lap, q.n, q.p);
      let j = 1; while (j < L.pts.length - 1 && L.pts[j][0] < x) j++;
      const [ax, ay] = L.pts[j - 1], [bx, by] = L.pts[j], y = ay + ((by - ay) * (x - ax)) / Math.max(0.01, bx - ax);
      for (const h of L.hits) {
        const d = x - h.x;
        if (d >= 0 && d < 9) { rings.push([h.x + 3, h.y, d / 9]); shake.add(`${h.c}:${h.y}`); x -= 6 * Math.sin((Math.PI * d) / 9); break; }
      }
      free.push([x, y]);
    }
    for (let c = 0; c < q.n; c++) rowY(c).forEach((y, r) => {
      const x = colX(c, q.n) + (shake.has(`${c}:${y}`) ? 1.8 * Math.sin(time * 45) : 0);
      disc(x, y, 6.5, q.atom);
      // Yalıtkanda elektronlar atomlara bağlıdır, ilerleyemez
      if (q.still) { const a = time * 3 + c * 2 + r; disc(x + 8 * Math.cos(a), y + 8 * Math.sin(a), 3, EL); }
    });
    for (const [x, y, t] of rings) { g.globalAlpha = 1 - t; g.strokeStyle = HIT; g.lineWidth = 3; g.beginPath(); g.arc(x, y, 6 + 8 * t, 0, 7); g.stroke(); g.globalAlpha = 1; }
    for (const [x, y] of free) disc(x, y, 4.2, EL);
    g.strokeStyle = ink; g.lineWidth = 2.5; g.beginPath(); g.arc(175, YT, 18, 0, 7); g.stroke(); const x = hi > 0.3 ? '#4a3500' : ink; line(x, 2, [162.5, YT - 12.5], [187.5, YT + 12.5]); line(x, 2, [187.5, YT - 12.5], [162.5, YT + 12.5]);
    // Işığın üstünde de okunsun diye yazının çevresi zemin renginde
    g.font = '700 15px system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.strokeStyle = card; g.lineWidth = 5; g.strokeText('Lamba', 175, 77); txt('Lamba', 175, 77, ink);
  });
}

const KEY = (hit) => `<p class="tr-key"><span><i style="background:${EL}"></i>elektron</span><span><i class="nd-a"></i>atom</span>${hit ? '<span><i class="f"></i>çarpma</span>' : ''}</p>`;
const MAT = {
  bakir: ['Bakır', { n: 9, p: 0.04, v: 95, l: 1, body: '#eec1a0', atom: '#a8532a' }, '<b>Bakırın</b> direnci çok azdır. Elektronlar rahat geçer. Bu yüzden kablolar bakırdan yapılır.'],
  tel: ['Krom-nikel', { n: 9, p: 0.75, v: 26, l: 0.12, body: '#cdd4d8', atom: '#6b757b' }, '<b>Krom-nikelin</b> direnci bakırdan çok fazladır. Elektronlar sık sık çarpar, tel ısınır. Ütü ve sobanın ısıtıcı teli bundan yapılır.'],
  plastik: ['Plastik', { n: 9, p: 0, v: 0, l: 0, body: '#d9ead0', atom: '#5f8f4e', still: 1 }, '<b>Plastiğin</b> direnci çok fazladır. Elektronlar atomlara bağlı kalır, akım yok denecek kadar azdır. Kablo kılıfı bu yüzden plastiktir.'],
};

export const NEDIR_HTML = `
      <div class="chips"><button class="chip" data-nd="a">Direnç nedir?</button><button class="chip" data-nd="b">Ne işe yarar?</button></div>
      <div data-ndp="a"><p class="nd-def"><b>Direnç</b>, elektrik akımına karşı gösterilen <b>zorluktur</b>.</p>
      <p>Bu zorluğu istediğimiz değerde sağlayan elemana da <b>direnç</b> denir. Devre şemasında <b>R</b> harfi ile gösterilir, birimi <b>ohm (Ω)</b>.</p>
      <p>Elektronlar ilerlerken maddenin atomlarına çarpar. Enerjilerinin bir kısmı <b>ısıya</b> dönüşür.</p>
      <button class="nd-fig" type="button"><canvas class="tr-cv nd-cv" id="ndA" role="img" aria-label="Pil, lamba ve direnç devresi: elektronlar direncin içinde atomlara çarparak ilerliyor"></canvas><span class="nd-pp" aria-hidden="true"></span></button>
      ${KEY(1)}
      <p class="small muted">Elektronlar pilin eksisinden artısına gider. <b>Akımın yönü</b> ise bunun tersi kabul edilir: artıdan eksiye.</p>
      <label class="field"><span class="lbl">Direnç: <b id="ndR"></b></span><input type="range" id="ndS" min="10" max="100" step="5" value="30"></label>
      <div class="tr-cnt nd-2"><div><b id="ndI"></b><span>Akım</span></div><div><b id="ndL"></b><span>Lamba</span></div></div>
      <div class="tip" style="margin-top:12px"><span id="ndM" aria-live="polite"></span></div>
      <h3>Her maddenin direnci var</h3>
      <div class="chips">${Object.entries(MAT).map(([k, [t]]) => `<button class="chip" data-mat="${k}">${t}</button>`).join('')}</div>
      <button class="nd-fig" type="button"><canvas class="tr-cv nd-cv" id="ndB" role="img" aria-label="Aynı devrede bakır, krom-nikel ve plastik karşılaştırması"></canvas><span class="nd-pp" aria-hidden="true"></span></button>
      <div class="tip" style="margin-top:12px"><span id="ndT" aria-live="polite"></span></div>
      <details class="fold"><summary>Ek bilgi: Direnç akımı harcar mı?</summary><p>Hayır. Dirence giren elektron kadar çıkan elektron vardır, akım direncin <b>önünde ve arkasında aynıdır</b>. Isıya dönüşen akım değil, <b>enerjidir</b>.</p><p>Direnç artınca akım yalnız dirençte değil, bütün devrede azalır.</p></details>
      <details class="fold"><summary>Ek bilgi: Telin boyu ve kalınlığı</summary><p>Tel <b>uzadıkça</b> direnci <b>artar</b>: elektron daha uzun yol gider, daha çok çarpar.</p><p>Tel <b>kalınlaştıkça</b> direnci <b>azalır</b>: elektronlara daha geniş yol açılır.</p><p>Çizimler basitleştirilmiştir, ölçekli değildir.</p></details>
      <button class="bb-next" data-ndgo><span><small>Sıradaki</small><b>Ne işe yarar?</b></span><i aria-hidden="true">›</i></button></div>
      <div data-ndp="b"></div>`;

export function mountNedir(el) {
  const sl = $('#ndS', el), q = (i) => $('#nd' + i, el);
  let mat = 'bakir';
  const r = () => +sl.value;
  // Lamba ile seri: akım direnç arttıkça her yerde azalır
  const cur = () => 30 / (r() + 20);
  const ui = () => {
    const i = cur();
    q('R').textContent = `${r()} Ω`;
    q('I').textContent = i > 0.7 ? 'çok' : i > 0.38 ? 'orta' : 'az';
    q('L').textContent = i > 0.7 ? 'parlak' : i > 0.38 ? 'orta' : 'sönük';
    const m = i > 0.7 ? 'Elektronlar az çarpar. Devreden saniyede <b>daha çok</b> elektron geçer: akım çok.' : i > 0.38 ? 'Direnç arttıkça her elektron <b>daha çok</b> atoma çarpar.' : 'Elektronlar çok çarpar. Devreden saniyede <b>daha az</b> elektron geçer: akım az, lamba sönük.';
    if (q('M').innerHTML !== m) q('M').innerHTML = m;
  };
  const part = (p) => { $$('[data-nd]', el).forEach((b) => { b.classList.toggle('on', b.dataset.nd === p); b.setAttribute('aria-pressed', b.dataset.nd === p); }); $$('[data-ndp]', el).forEach((d) => { d.hidden = d.dataset.ndp !== p; }); };
  $$('[data-nd]', el).forEach((b) => b.addEventListener('click', () => part(b.dataset.nd)));
  $('[data-ndgo]', el).addEventListener('click', () => { part('b'); window.scrollTo({ top: 0 }); });
  mountGorev($('[data-ndp=b]', el)); part('a');
  const pick = (k) => { mat = k; $$('[data-mat]', el).forEach((b) => { b.classList.toggle('on', b.dataset.mat === k); b.setAttribute('aria-pressed', b.dataset.mat === k); }); q('T').innerHTML = MAT[k][2]; };
  sl.addEventListener('input', ui);
  $$('[data-mat]', el).forEach((b) => b.addEventListener('click', () => pick(b.dataset.mat)));
  ui(); pick(mat);
  scene(q('A'), () => ({ n: 3 + Math.round((r() - 10) / 11.25), p: 0.7, v: 95 * cur(), l: cur() ** 1.6, body: '#ecd6ae', atom: '#8d6239', name: 'Direncin içi' }));
  scene(q('B'), () => ({ ...MAT[mat][1], name: MAT[mat][0] }));
}

// Alıştırmada ve testte kullanılır; ilk seçenek doğrudur
export const NEDIR_Q = [
  { q: 'Direnç nedir?', a: ['Elektrik akımına karşı gösterilen zorluk', 'Elektronları iten kuvvet', 'Bir saniyede geçen yük miktarı', 'Pilin depoladığı enerji'], e: 'Direnç, akıma karşı gösterilen zorluktur. Birimi ohm’dur (Ω).' },
  { q: 'Pil aynı kalıyor, devredeki direnç artıyor. Akım ne olur?', a: ['Bütün devrede azalır', 'Yalnız dirençten sonra azalır', 'Bütün devrede artar', 'Hiç değişmez'], e: 'Akım direncin önünde ve arkasında aynıdır. Direnç artınca her yerde birlikte azalır.' },
  { q: 'Üzerinden akım geçen direnç neden ısınır?', a: ['Elektronlar atomlara çarpar, enerjileri ısıya dönüşür', 'Akımın bir kısmı dirençte biter', 'Atomlar elektrona dönüşür', 'Pil dirence ısı gönderir'], e: 'Isıya dönüşen akım değil, elektrik enerjisidir.' },
  { q: 'LED’e neden seri direnç bağlanır?', a: ['Akımı sınırlayıp LED’i korumak için', 'LED’in rengini değiştirmek için', 'Pili şarj etmek için', 'LED’in akımını artırmak için'], e: 'Direnç olmazsa LED’den çok fazla akım geçer ve LED bozulur.' },
  { q: '9 V pile iki eşit direnç art arda bağlı. Her birinin gerilimi kaç volttur?', a: ['4,5 V', '9 V', '18 V', '3 V'], e: 'Eşit dirençler gerilimi eşit paylaşır: 9 V’un yarısı 4,5 V eder.' },
  { q: '9 V pile 1 kΩ ve 2 kΩ dirençler art arda bağlı. Hangisinde daha çok gerilim vardır?', a: ['2 kΩ’luk dirençte', '1 kΩ’luk dirençte', 'İkisinde eşit', 'Pile yakın olanda'], e: 'Seri devrede büyük direnç daha çok gerilim alır: 1 kΩ’da 3 V, 2 kΩ’da 6 V.' },
  { q: 'Ekmek kızartma makinesindeki ısıtıcı telin görevi nedir?', a: ['Isı üretmek', 'Akımı ölçmek', 'Gerilimi yükseltmek', 'Enerji depolamak'], e: 'Isıtıcı telin direnci elektrik enerjisini ısıya çevirir.' },
];
