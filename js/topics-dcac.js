// Kondansatörün ve bobinin DC ve AC'ye tepkisi: kaynak, seri eleman, hoparlör ve iki gerilim eğrisi
import { cevir } from './dil.js';
import { $, $$, animate, calm } from './util.js';
import { coil, helix, electrons } from './topics-bobin.js';

const W = 340, H = 292, EL = '#2f7de0', POS = '#d33a2c', TAU = 0.1456, SPAN = 4;
const XS = 44, XC = 170, XH = 278, YU = 34, YA = 136, SP = 17;
// Elektronların yolu: sol levha, kaynak, alt tel, hoparlör, sağ levha
const PATH = [[XC - 8, YU], [XS, YU], [XS, YA], [XH, YA], [XH, YU], [XC + 8, YU]];
const SEG = PATH.slice(1).map((b, i) => [PATH[i], b, Math.abs(b[0] - PATH[i][0]) + Math.abs(b[1] - PATH[i][1])]);
const XC0 = XC - 36, XC1 = XC + 36, CR = 13, CN = 6;
const LEN = SEG.reduce((s, x) => s + x[2], 0);
const at = (d) => { for (const [a, b, l] of SEG) { if (d <= l) return [a[0] + ((b[0] - a[0]) * d) / l, a[1] + ((b[1] - a[1]) * d) / l]; d -= l; } return PATH.at(-1); };
const MODE = {
  dc: { t: 'DC', dc: 6, ac: 0, lo: -3.5, hi: 8.5 },
  ac: { t: 'AC', dc: 0, ac: 2.5, lo: -4, hi: 4 },
  ses: { t: 'Ses devresi', dc: 6, ac: 2.5, lo: -3.5, hi: 9 },
};
// Gerçek devre: 8 Ω hoparlör; 25 µF kondansatör ya da 1,6 mH bobin. Eğride 400 Hz = 0,55, 1600 Hz = 2,2; TAU gerçek oranı verir.
// Frekans: [ad, eğrideki hız, zorluk, çıkış, duyulan Hz, duyulan V]
const LOW = ['Düşük: 400 Hz', 0.55], HIGH = ['Yüksek: 1600 Hz', 2.2];
const KON = {
  name: 'kondansatör', of: 'Kondansatörün', modes: ['dc', 'ac', 'ses'],
  intro: 'Kondansatör <b>DC’yi durdurur</b>, <b>AC’yi geçirir</b>.',
  freq: { dusuk: [...LOW, '16 Ω', '1,1 V', 400, 1.12], yuksek: [...HIGH, '4 Ω', '2,2 V', 1600, 2.24] },
  msg: {
    dc: 'Pil bağlandı, kondansatör <b>doluyor</b>. Hoparlörden kısa bir “pıt” sesi gelir.',
    dolu: 'Kondansatör <b>doldu</b>, DC artık geçmiyor. Hoparlör <b>susar</b>.',
    dusuk: 'Frekans <b>düşünce</b> kondansatörün akıma gösterdiği zorluk <b>artar</b>. Gerilimin bir kısmı onda kalır, hoparlöre <b>azalarak</b> gider.',
    yuksek: 'Frekans <b>yükselince</b> kondansatörün zorluğu azalır. Gerilimin <b>çoğu</b> hoparlöre gider.',
    ses: 'Yükselteçten 6 V DC ile ses <b>birlikte</b> gelir. Kondansatör DC’yi tutar, hoparlöre <b>yalnız ses</b> gider.',
  },
  html: `<h3>AC kondansatörden nasıl geçer?</h3>
    <ol class="tr-ol"><li>AC’nin yönü sürekli değişir. Kondansatör bir yönde dolar, boşalır, sonra öbür yönde dolar.</li><li>Elektronlar, yalıtkandan <b>geçemez</b>. Kondansatör her dolup boşaldığında elektronlar, devrede <b>ileri geri</b> hareket eder.</li><li>Bu hareket elektrik akımıdır ve hoparlörün bobininden de geçer. Bobinde oluşan <b>manyetik alan</b>, hoparlörün zarını titreştirerek ses çıkarır.</li></ol>
    <details class="fold"><summary>Ek bilgi: zorluk nasıl hesaplanır?</summary><p>Kondansatörün AC’ye gösterdiği zorluğa <b>kapasitif reaktans</b> (X<sub>C</sub>) denir, birimi ohmdur.</p><div class="formula">X<sub>C</sub> = 1 ÷ (2 × π × f × C)</div><p>Buradaki devrede C = 25 µF, hoparlör 8 Ω. X<sub>C</sub>, 400 Hz’de yaklaşık 16 Ω, 1600 Hz’de yaklaşık 4 Ω olur. Frekans 4 katına çıkınca zorluk 4’te 1’e iner.</p></details>
    <div class="note"><b>Ses devresinde neden var?</b>DC, hoparlörün bobinini ısıtır ve onu yakabilir. Araya konan kondansatör hoparlörü korur. Buna <b class="in">kuplaj kondansatörü</b> denir.</div>`,
};
const BOB = {
  name: 'bobin', of: 'Bobinin', modes: ['dc', 'ac'], coil: true,
  intro: 'Bobin <b>DC’yi geçirir</b>, <b>AC’ye zorluk gösterir</b>.',
  freq: { dusuk: [...LOW, '4 Ω', '2,2 V', 400, 2.24], yuksek: [...HIGH, '16 Ω', '1,1 V', 1600, 1.12] },
  msg: {
    dc: 'Pil bağlandı, akım <b>yavaşça artıyor</b>. Hoparlörden kısa bir “pıt” sesi gelir.',
    dolu: 'Bobin DC’yi <b>geçirir</b>, akım sürekli akar. Akım değişmediği için hoparlörün zarı titreşmez, <b>ses çıkmaz</b>.',
    dusuk: 'Frekans <b>düşünce</b> bobinin akıma gösterdiği zorluk azalır. Gerilimin <b>çoğu</b> hoparlöre gider.',
    yuksek: 'Frekans <b>yükselince</b> bobinin zorluğu <b>artar</b>. Gerilimin bir kısmı onda kalır, hoparlöre <b>azalarak</b> gider.',
  },
  html: `<h3>Bobin AC’ye neden zorluk gösterir?</h3>
    <ol class="tr-ol"><li>AC sürekli değişir. Bobinin <b>manyetik alanı</b> da onunla birlikte değişir.</li><li>Değişen manyetik alan, bobinde akımın değişmesine <b>karşı koyan</b> bir gerilim oluşturur.</li><li>Frekans arttıkça akım daha hızlı değişir, bobinin karşı koyması da <b>artar</b>.</li></ol>
    <h3>Kondansatör ve bobin</h3>
    <div class="tbl-wrap"><table class="tbl"><tr><th></th><th>Kondansatör</th><th>Bobin</th></tr><tr><td><b>DC</b></td><td>Geçirmez</td><td>Geçirir</td></tr><tr><td><b>Düşük frekans</b></td><td>Az geçirir</td><td>Çok geçirir</td></tr><tr><td><b>Yüksek frekans</b></td><td>Çok geçirir</td><td>Az geçirir</td></tr></table></div>
    <details class="fold"><summary>Ek bilgi: zorluk nasıl hesaplanır?</summary><p>Bobinin AC’ye gösterdiği zorluğa <b>endüktif reaktans</b> (X<sub>L</sub>) denir, birimi ohmdur.</p><div class="formula">X<sub>L</sub> = 2 × π × f × L</div><p>Buradaki devrede L = 1,6 mH, hoparlör 8 Ω. X<sub>L</sub>, 400 Hz’de yaklaşık 4 Ω, 1600 Hz’de yaklaşık 16 Ω olur. Frekans 4 katına çıkınca zorluk da 4 katına çıkar.</p></details>
    <div class="note"><b>Nerede kullanılır?</b>Hoparlör kutularında büyük hoparlöre (bas) seri bobin bağlanır. Yüksek frekanslar azalır, büyük hoparlöre <b class="in">düşük frekanslar</b> gider.</div>`,
};

// Hoparlöre giden ses. Yalnız Dinle'ye basınca çalar; sayfadan ya da sekmeden çıkınca susar
function speaker() {
  let ac = null, osc = null, vol = null, on = false;
  return {
    get on() { return on; },
    toggle() {
      on = !on;
      if (on && !ac) {
        ac = new (window.AudioContext || window.webkitAudioContext)();
        osc = ac.createOscillator(); vol = ac.createGain(); vol.gain.value = 0; osc.connect(vol); vol.connect(ac.destination); osc.start();
      }
      if (on) ac.resume();
    },
    // volt 0 ise sessiz
    tone(hz, volt) { if (!ac) return; const n = ac.currentTime; if (hz) osc.frequency.setTargetAtTime(hz, n, 0.01); vol.gain.setTargetAtTime(on ? volt * 0.11 : 0, n, 0.03); },
    // Kondansatör dolarken geçen kısa akım
    pop() {
      if (!on) return;
      const b = ac.createBuffer(1, Math.round(ac.sampleRate * 0.06), ac.sampleRate), d = b.getChannelData(0);
      for (let i = 0; i < d.length; i++) { const t = i / ac.sampleRate; d[i] = 0.7 * Math.exp(-t / 0.009) * Math.cos(2 * Math.PI * 170 * t); }
      const s = ac.createBufferSource(); s.buffer = b; s.connect(ac.destination); s.start();
    },
  };
}

export function mountDcAc(P, kind) {
  const C = kind === 'bobin' ? BOB : KON, FREQ = C.freq, MSG = C.msg;
  P.innerHTML = `<p>${C.intro} Kaynağı seç, hoparlörü izle.</p>
    <div class="chips cp-3 ${C.coil ? 'da-f' : ''}">${C.modes.map((k) => `<button class="chip" data-m="${k}">${MODE[k].t}</button>`).join('')}</div>
    <canvas class="tr-cv da-cv" role="img" aria-label="Kaynak, seri bağlı ${C.name} ve hoparlör. Altta kaynağın ve hoparlörün gerilim eğrileri."></canvas>
    <div class="chips cp-3 da-f da-q">${Object.entries(FREQ).map(([k, [t]]) => `<button class="chip" data-f="${k}">${t}</button>`).join('')}</div>
    <button class="btn ghost block" data-re>Pili yeniden bağla</button>
    <button class="btn block da-l" data-l aria-pressed="false">Dinle</button>
    <div class="tip ev-msg da-msg" aria-live="polite"></div>
    <ol class="kr-rows mt-rows cp-rows da-r" aria-live="polite"></ol>
    ${C.html}`;
  const cv = $('canvas', P), g = cv.getContext('2d'), still = calm();
  let mode = 'dc', fq = 'dusuk', t = 0, vc = 0, vi = 0, vo = 0, amp = 0, avg = 0, q = 0, hist = [], msg = '', wave = 0;
  const spk = speaker();
  const sound = () => { const F = FREQ[fq]; spk.tone(F[4], mode === 'dc' ? 0 : F[5]); const b = $('[data-l]', P); b.textContent = spk.on ? 'Sesi kapat' : 'Dinle'; b.setAttribute('aria-pressed', spk.on); };
  const say = (k) => { if (k !== msg) { msg = k; $('.ev-msg', P).innerHTML = MSG[k]; } };
  const step = (dt) => {
    const m = MODE[mode], n = Math.max(1, Math.ceil(dt / 0.008)), h = dt / n;
    for (let i = 0; i < n; i++) {
      t += h; const on = mode !== 'dc' || t > 0.7; if (mode === 'dc' && on && t - h <= 0.7) spk.pop();
      vi = on ? m.dc + m.ac * Math.sin(2 * Math.PI * FREQ[fq][1] * t) : 0;
      vc += ((vi - vc) * h) / TAU; vo = C.coil ? vc : vi - vc; q += vo * h; avg += ((vo - avg) * h) / 0.3; hist.push([t, vi, vo]);
    }
    while (hist.length && hist[0][0] < t - SPAN) hist.shift();
    amp = Math.max(Math.abs(C.coil ? vo - avg : vo), amp * Math.exp(-dt / 0.35)); wave += dt * (fq === 'yuksek' && mode !== 'dc' ? 2.2 : 1);
    say(mode === 'dc' ? (t > 1.9 ? 'dolu' : 'dc') : mode === 'ac' ? fq : 'ses');
  };
  const draw = () => {
    const css = getComputedStyle(P), col = (n) => css.getPropertyValue(n).trim(), ink = col('--ink'), mut = col('--muted'), card = col('--card'), line = col('--line'), acc = col('--accent');
    const k = cv.clientWidth * (window.devicePixelRatio || 1) / W, M = MODE[mode];
    if (Math.abs(cv.width - Math.round(k * W)) > 1) { cv.width = Math.round(k * W); cv.height = Math.round(k * H); }
    g.setTransform(k, 0, 0, k, 0, 0); g.clearRect(0, 0, W, H);
    const txt = (s, x, y, c, z = 13, a = 'center') => { g.fillStyle = c; g.font = `700 ${z}px system-ui, sans-serif`; g.textAlign = a; g.textBaseline = 'middle'; g.fillText(cevir(s), x, y); };
    const box = (x, y, w, h, r, c) => { g.fillStyle = c; g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); };
    // Teller ve elektronlar
    g.lineJoin = 'round'; g.lineCap = 'butt';
    for (const [w, c] of [[13, '#a8683a'], [10, '#e2ac7c']]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); PATH.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke(); }
    if (C.coil) {
      const E = [[XC0, YU], [XS, YU], [XS, YA], [XH, YA], [XH, YU], [XC1, YU]], ln = E.slice(1).map((b, i) => { const a = E[i], len = Math.abs(b[0] - a[0]) + Math.abs(b[1] - a[1]); return { len, at: (d) => [a[0] + ((b[0] - a[0]) * d) / len, a[1] + ((b[1] - a[1]) * d) / len, true] }; });
      g.clearRect(XC0, YU - 8, XC1 - XC0, 16); coil(g, XC0, XC1, YU - CR, CR, CN, 6, () => box(XC0 - 8, YU - CR - 6, XC1 - XC0 + 16, 12, 4, '#4a5055'));
      electrons(g, [...ln, helix(XC0, XC1, YU - CR, CR, CN, true)], q * 14);
    } else {
    const off = ((vc * 6) % SP + SP) % SP;
    for (let d = off; d < LEN; d += SP) { if (d < 6 || d > LEN - 6) continue; const [x, y] = at(d); g.fillStyle = EL; g.beginPath(); g.arc(x, y, 4.6, 0, 7); g.fill(); g.fillStyle = '#fff'; g.fillRect(x - 2.4, y - 0.7, 4.8, 1.4); }
    // Kondansatör ve levhalardaki yük
    box(XC - 5, YU - 23, 10, 46, 0, 'rgba(224,160,60,.35)');
    for (const [x, s] of [[XC - 13, 1], [XC + 5, -1]]) {
      const m = g.createLinearGradient(x, 0, x + 8, 0); m.addColorStop(0, '#9aa6ad'); m.addColorStop(0.5, '#e8edf0'); m.addColorStop(1, '#8d999f');
      g.fillStyle = m; g.beginPath(); g.roundRect(x, YU - 26, 8, 52, 2); g.fill(); g.strokeStyle = '#6f7a81'; g.lineWidth = 1; g.stroke();
      const q = Math.min(1, Math.abs(vc) / 6), pos = s * vc > 0; g.globalAlpha = Math.min(1, q * 1.6);
      for (const y of [YU - 17, YU + 17]) txt(pos ? '+' : '−', x + (s > 0 ? -7 : 15), y, pos ? POS : EL, 17);
      g.globalAlpha = 1;
    }
    }
    txt(C.name, XC, YU + (C.coil ? 24 : 40), ink);
    // Kaynak
    if (mode === 'dc') {
      const x = XS - 17, y = 56; g.save(); if (t < 0.7 && !still) g.globalAlpha = 0.35;
      box(XS - 7, y - 6, 14, 9, 2, '#c9a227'); box(x, y, 34, 60, 6, '#2b3338'); box(x, y, 34, 20, 6, '#c9782b');
      txt('+', XS, y + 11, '#fff', 18); txt('6 V', XS, y + 34, '#fff', 13); txt('−', XS, y + 51, '#fff', 18); g.restore(); g.font = '700 12px system-ui'; txt('pil', Math.max(XS + 34, XS + 21 + g.measureText(cevir('pil')).width / 2), 86, ink);
    } else if (mode === 'ac') {
      g.fillStyle = card; g.strokeStyle = ink; g.lineWidth = 2.5; g.beginPath(); g.arc(XS, 85, 24, 0, 7); g.fill(); g.stroke();
      g.strokeStyle = acc; g.lineWidth = 3; g.beginPath(); for (let i = -14; i <= 14; i++) { const y = 85 - 9 * Math.sin((i / 14) * Math.PI); if (i > -14) g.lineTo(XS + i, y); else g.moveTo(XS + i, y); } g.stroke();
      txt('ses', XS + 51, 78, ink); txt('sinyali', XS + 51, 93, ink);
    } else {
      box(XS - 34, 57, 84, 56, 8, '#2b3338'); txt('Yükselteç', XS + 8, 75, '#fff'); txt('6 V + ses', XS + 8, 95, '#ffcf7d');
    }
    // Hoparlör: koni gerilimle ileri geri gider
    const dx = Math.max(-7, Math.min(7, vo * 2.2)), cy = 85;
    box(XH - 15, cy - 19, 24, 38, 4, '#4a555c'); box(XH - 15, cy - 19, 7, 38, 3, '#6d7a82');
    g.fillStyle = '#8b979e'; g.beginPath(); g.moveTo(XH + 9, cy - 10); g.lineTo(XH + 15 + dx * 0.4, cy - 11); g.lineTo(XH + 15 + dx * 0.4, cy + 11); g.lineTo(XH + 9, cy + 10); g.fill();
    g.fillStyle = '#262e33'; g.strokeStyle = '#8b979e'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(XH + 14 + dx * 0.4, cy - 10); g.lineTo(XH + 31 + dx, cy - 32); g.quadraticCurveTo(XH + 25 + dx, cy, XH + 31 + dx, cy + 32); g.lineTo(XH + 14 + dx * 0.4, cy + 10); g.closePath(); g.fill(); g.stroke();
    if (amp > 0.15) for (let i = 0; i < 3; i++) { const p = (wave + i / 3) % 1; g.globalAlpha = Math.min(1, amp / 2) * (1 - p) * 0.9; g.strokeStyle = acc; g.lineWidth = 2.6; g.beginPath(); g.arc(XH + 12, cy, 27 + p * 24, -0.62, 0.62); g.stroke(); }
    g.globalAlpha = 1; txt('hoparlör', XH - 46, cy + 28, ink);
    // Eğriler
    const GY = 176, GH = 106, GW = 158, Y = (v) => GY + GH - 6 - ((v - M.lo) / (M.hi - M.lo)) * (GH - 12);
    [['Kaynaktan gelen', 6, 1, POS], ['Hoparlöre giden', 176, 2, acc]].forEach(([s, x, n, c]) => {
      txt(s, x + GW / 2, GY - 11, c); g.fillStyle = card; g.strokeStyle = line; g.lineWidth = 1.2; g.beginPath(); g.roundRect(x, GY, GW, GH, 8); g.fill(); g.stroke();
      g.strokeStyle = mut; g.lineWidth = 1; g.beginPath(); g.moveTo(x + 24, Y(0)); g.lineTo(x + GW - 4, Y(0)); g.stroke(); txt('0', x + 13, Y(0), mut, 12);
      if (M.dc) { g.setLineDash([4, 4]); g.globalAlpha = 0.6; g.beginPath(); g.moveTo(x + 24, Y(6)); g.lineTo(x + GW - 4, Y(6)); g.stroke(); g.setLineDash([]); g.globalAlpha = 1; txt('6 V', x + 13, Y(6), mut, 11); }
      g.strokeStyle = c; g.lineWidth = 2.6; g.lineJoin = 'round'; g.beginPath();
      hist.forEach((h, i) => { const X = x + GW - 6 - ((t - h[0]) / SPAN) * (GW - 32); if (i) g.lineTo(X, Y(h[n])); else g.moveTo(X, Y(h[n])); }); g.stroke();
    });
  };
  const start = () => {
    t = 0; hist = []; vc = MODE[mode].dc && mode === 'ses' ? 6 : 0; amp = 0; avg = 0; q = 0; msg = '';
    $$('[data-m]', P).forEach((b) => { const on = b.dataset.m === mode; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
    $$('[data-f]', P).forEach((b) => { const on = b.dataset.f === fq; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
    $('.da-q', P).hidden = mode === 'dc'; $('[data-re]', P).hidden = mode !== 'dc';
    const F = FREQ[fq]; $('.da-r', P).hidden = mode === 'dc';
    $('.da-r', P).innerHTML = [['Kaynaktan gelen ses', '2,5 V'], [`${C.of} zorluğu`, F[2]], ['Hoparlöre giden ses', `<b>${F[3]}</b>`]].map(([a, b], i) => `<li class="${i === 2 ? 'now' : 'ok'}"><span>${a}</span><span>${b}</span></li>`).join('');
    for (let i = 0; i < (still ? 400 : mode === 'dc' ? 0 : 250); i++) step(0.016);
    if (mode === 'dc' && !still) say('dc');
    sound();
  };
  const watch = () => { if (!spk.on) return; if (!cv.isConnected || !cv.offsetParent || document.hidden) { spk.toggle(); sound(); } else setTimeout(watch, 250); };
  $('[data-l]', P).addEventListener('click', () => { spk.toggle(); if (spk.on && mode === 'dc') start(); else sound(); watch(); });
  $$('[data-m]', P).forEach((b) => b.addEventListener('click', () => { mode = b.dataset.m; fq = 'dusuk'; start(); }));
  $$('[data-f]', P).forEach((b) => b.addEventListener('click', () => { fq = b.dataset.f; start(); }));
  $('[data-re]', P).addEventListener('click', start);
  start(); animate(cv, (dt) => { if (!still) step(dt); draw(); });
}
