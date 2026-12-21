// Rölenin içi: bobin, nüve, palet, yay ve kontaklar; iki lamba
import { $, $$, animate, calm } from './util.js';
import { stage, wires, electrons, lines, helix, coil } from './topics-bobin.js';

const W = 340, H = 300;
// Bobin ve palet
const X0 = 70, X1 = 170, CY = 202, R = 16, N = 6, PX = 52, PY = 176, TX = 244, UP = 40;
// Kontaklar ve yük devresi
const NC = [TX, 129], NO = [TX, 183], YT = 58, BUS = 328, YH1 = 104, YH2 = 183, LX = 296;
// Kumanda devresi
const YB = 284, YL = 240;
const MSG = {
  off: 'Bobinde akım yok. <b>Yay</b> paleti yukarı çeker, COM <b>NC</b>’ye değer. H1 yanar.',
  on: 'Bobinden akım geçince nüve <b>mıknatıs</b> olur ve paleti çeker. COM <b>NC</b>’den ayrılıp <b>NO</b>’ya değer. H2 yanar.',
};
const row = (l) => l.map(([a, b, now]) => `<li class="${now ? 'now' : 'ok'}"><span>${a}</span><span>${now ? `<b>${b}</b>` : b}</span></li>`).join('');

export function mountRelay(P) {
  P.innerHTML = `<p>Anahtarı kapat, rölenin içini izle.</p>
    <canvas class="tr-cv rl-cv" role="img" aria-label="Rölenin içi: anahtar ve pil bobine bağlı; bobin paleti çekince ortak kontak NC'den NO'ya geçer, H1 söner, H2 yanar"></canvas>
    <button class="btn block" data-sw aria-pressed="false"></button>
    <div class="tip ev-msg br-m" aria-live="polite"></div>
    <ol class="kr-rows mt-rows cp-rows da-r" aria-live="polite"></ol>
    <div class="note"><b>Neden iki devre?</b>Bobin devresi ile kontak devresi birbirine <b class="in">dokunmaz</b>. Küçük bir akımla, yalıtılmış başka bir devredeki büyük yük açılıp kapatılır.</div>`;
  const { cv, g, begin, txt, box } = stage(P, H), still = calm();
  let on = false, cur = 0, a = 0, oC = 0, oL = 0;
  const step = (dt) => {
    const k = still ? 1 : Math.min(1, dt / 0.12);
    cur += ((on ? 1 : 0) - cur) * k;
    const to = cur > 0.6 ? 1 : cur < 0.3 ? 0 : a;
    a = still ? to : a + Math.sign(to - a) * Math.min(Math.abs(to - a), dt / 0.1);
    oC += cur * 40 * dt;
    if (a < 0.05 || a > 0.95) oL += 40 * dt;
  };
  const draw = () => {
    const { ink, mut } = begin(), ty = PY - UP * (1 - a), yAt = (x) => PY + ((ty - PY) * (x - PX)) / (TX - PX);
    const h1 = a < 0.05, h2 = a > 0.95, ly = h1 ? YH1 : YH2;
    // Teller: yük devresi ve kumanda devresi
    const load = [[PX, PY], [PX, YT], [BUS, YT], [BUS, YH2]], b1 = [[NC[0] + 6, NC[1]], [272, NC[1]], [272, YH1], [BUS, YH1]], b2 = [[NO[0] + 6, NO[1]], [BUS, YH2]];
    const ctl = [[X0, CY + R], [X0, YL], [24, YL], [24, YB], [196, YB], [196, YL], [X1, YL], [X1, CY + R]];
    wires(g, [load, b1, b2, ctl], 8);
    // Elektronlar: kumanda devresinde pilin eksisinden, yükte yanan lambanın kolundan
    const swOpen = (x, y) => y > YB - 4 && x > 128 && x < 166;
    electrons(g, [...lines([[196, YB], [196, YL], [X1, YL], [X1, CY + R]]), helix(X0, X1, CY, R, N, true), ...lines([[X0, CY + R], [X0, YL], [24, YL], [24, YB], [196, YB]])], oC, 17, (x, y) => (y > YB - 4 && x > 46 && x < 96) || (!on && swOpen(x, y)) || cur < 0.02);
    if (h1 || h2) {
      const path = [[BUS, YT], [BUS, ly], ...(h1 ? [[272, YH1], [272, NC[1]], NC] : [NO]), [TX, yAt(TX)], [PX, PY], [PX, YT], [BUS - 0.1, YT]];
      electrons(g, lines(path), oL, 17, (x, y) => (y < YT + 4 && x > 152 && x < 220) || (Math.abs(y - ly) < 4 && x > LX - 18 && x < LX + 18));
    }
    // Kumanda pili ve anahtar
    g.save(); box(48, YB - 15, 10, 30, 2, '#c9a227'); box(54, YB - 15, 42, 30, 5, '#2b3338'); box(54, YB - 15, 14, 30, 5, '#c9782b'); g.restore();
    txt('+', 61, YB + 1, '#fff', 15); txt('12 V', 83, YB + 1, '#fff', 11); txt('pil', 75, YB - 24, mut, 12);
    g.clearRect(129, YB - 6, 36, 12); for (const x of [130, 164]) box(x - 5, YB - 5, 10, 10, 5, ink);
    g.strokeStyle = ink; g.lineWidth = 5; g.lineCap = 'round'; g.beginPath(); g.moveTo(130, YB); g.lineTo(on ? 164 : 158, on ? YB : YB - 20); g.stroke(); txt('S', 147, YB - 24, ink, 13);
    // Yük pili
    box(162, YT - 15, 56, 30, 5, '#2b3338'); box(162, YT - 15, 16, 30, 5, '#c9782b'); box(156, YT - 7, 8, 14, 2, '#c9a227'); txt('+', 170, YT + 1, '#fff', 15); txt('12 V', 198, YT + 1, '#fff', 12);
    // Nüve, boyunduruk ve bobin
    box(PX - 6, PY + 2, 12, CY - PY + 10, 2, '#7d878c');
    coil(g, X0, X1, CY, R, N, 6, () => box(X0 - 18, CY - 8, X1 - X0 + 26, 16, 3, a > 0.5 || cur > 0.3 ? '#6d5fa8' : '#7d878c'));
    if (cur > 0.05) { g.globalAlpha = cur * 0.8; g.strokeStyle = '#8a55e0'; g.lineWidth = 2; g.setLineDash([6, 5]); for (const [rx, ry] of [[66, 30], [80, 42]]) { g.beginPath(); g.ellipse((X0 + X1) / 2 - 6, CY, rx, ry, 0, 0, 7); g.stroke(); } g.setLineDash([]); g.globalAlpha = 1; }
    // Yay: sabit uçtan palete
    const sx = 104, sy = yAt(sx), top = 82; g.strokeStyle = mut; g.lineWidth = 2; g.beginPath(); g.moveTo(sx, top); for (let i = 1; i <= 8; i++) g.lineTo(sx + (i % 2 ? -7 : 7), top + ((sy - 4 - top) * i) / 9); g.lineTo(sx, sy - 4); g.stroke(); box(sx - 12, top - 5, 24, 6, 2, mut);
    // Kontaklar
    for (const [x, y] of [NC, NO]) box(x - 2, y - 5, 16, 10, 3, '#c9a227');
    // Palet (hareketli ortak kontak)
    g.strokeStyle = '#59646b'; g.lineWidth = 8; g.lineCap = 'round'; g.beginPath(); g.moveTo(PX, PY); g.lineTo(TX, ty); g.stroke();
    g.fillStyle = '#c9a227'; g.beginPath(); g.arc(TX - 2, ty, 5.5, 0, 7); g.fill(); g.fillStyle = ink; g.beginPath(); g.arc(PX, PY, 5, 0, 7); g.fill();
    // Lambalar
    for (const [y, lit, c] of [[YH1, h1, '#ff5a4e'], [YH2, h2, '#3ddc84']]) {
      if (lit) { const m = g.createRadialGradient(LX, y, 6, LX, y, 30); m.addColorStop(0, c); m.addColorStop(1, 'rgba(255,255,255,0)'); g.globalAlpha = 0.55; g.fillStyle = m; g.fillRect(LX - 30, y - 30, 60, 60); g.globalAlpha = 1; }
      box(LX - 14, y - 14, 28, 28, 14, lit ? c : getComputedStyle(P).getPropertyValue('--card').trim());
      g.strokeStyle = ink; g.lineWidth = 2.2; g.beginPath(); g.arc(LX, y, 14, 0, 7); g.moveTo(LX - 10, y - 10); g.lineTo(LX + 10, y + 10); g.moveTo(LX + 10, y - 10); g.lineTo(LX - 10, y + 10); g.stroke();
    }
    txt('H1', LX, YH1 - 24, ink, 13); txt('H2', LX, YH2 + 24, ink, 13);
    txt('NC', NC[0] + 4, NC[1] - 15, ink, 12); txt('NO', NO[0] + 4, NO[1] + 16, ink, 12); txt('COM', PX - 24, PY + 2, ink, 12);
    txt('yay', sx + 26, top + 6, mut, 12); txt('palet', 160, yAt(160) - 14, mut, 12); txt('bobin', (X0 + X1) / 2, CY + 29, ink, 12);
  };
  const ui = () => {
    const b = $('[data-sw]', P); b.textContent = on ? 'Anahtarı aç' : 'Anahtarı kapat'; b.setAttribute('aria-pressed', on);
    $('.ev-msg', P).innerHTML = MSG[on ? 'on' : 'off'];
    $('.da-r', P).innerHTML = row(on ? [['Bobin', 'akım var, mıknatıs'], ['COM', 'NO’ya bağlı'], ['Yanan', 'H2', 1]] : [['Bobin', 'akım yok'], ['COM', 'NC’ye bağlı'], ['Yanan', 'H1', 1]]);
  };
  $('[data-sw]', P).addEventListener('click', () => { on = !on; ui(); });
  ui(); animate(cv, (dt) => { step(dt); draw(); });
}
