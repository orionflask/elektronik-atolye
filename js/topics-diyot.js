// Diyot animasyonları: PN birleşimi (Çalışma) ve zenerin gerilimi sabitlemesi (Zener)
import { $, $$, animate, calm } from './util.js';
import { stage, wires, electrons, lines, chip, mark } from './topics-bobin.js';

const EL = '#2f7de0', HO = '#d33a2c', W = 340;
const vt = (v) => `${v.toFixed(1).replace('.', ',').replace(',0', '')}\u00a0V`;
const row = (l) => l.map(([a, b, now]) => `<li class="${now ? 'now' : 'ok'}"><span>${a}</span><span>${now ? `<b>${b}</b>` : b}</span></li>`).join('');

/* ---------- Çalışma: diyodun içi ---------- */
const MODE = {
  yok: { w: 15, i: 0, v: [0, 0, 0], m: 'Birleşme yerinde elektronlarla oyuklar birleşir. Ortada serbest yükü kalmayan bir <b>engel bölgesi</b> oluşur.' },
  dogru: { w: 3, i: 1, v: [12, 0.7, 11.3], m: '<b>Doğru polarma:</b> Anot artıya bağlı. Engel <b>daralır</b>, akım geçer, lamba <b>yanar</b>.' },
  ters: { w: 40, i: 0, v: [12, 12, 0], m: '<b>Ters polarma:</b> Anot eksiye bağlı. Engel <b>genişler</b>, akım geçmez, lamba <b>yanmaz</b>.' },
};
export function mountInside(P) {
  P.innerHTML = `<p>Diyotta <b>P</b> ve <b>N</b> tipi iki yarı iletken birleşir. Pili bağla, içini izle.</p>
    <div class="chips cp-3">${chip('m', 'yok', 'Pil yok')}${chip('m', 'dogru', 'Doğru', 1)}${chip('m', 'ters', 'Ters')}</div>
    <canvas class="tr-cv dy-cv" role="img" aria-label="Pil, lamba ve içi görünen diyot: P bölgesinde oyuklar, N bölgesinde elektronlar, arada engel bölgesi"></canvas>
    <p class="tr-key"><span><i style="background:${EL}"></i>elektron</span><span><i class="dy-h"></i>oyuk (elektron boşluğu)</span></p>
    <div class="tip ev-msg br-m" aria-live="polite"></div>
    <ol class="kr-rows mt-rows cp-rows da-r" aria-live="polite"></ol>
    <div class="note"><b>Neden 0,7 V?</b>Engeli aşmak için gereken gerilim diyotta kalır. Bu değer <b class="in">silisyum</b> diyotta yaklaşık 0,7 V, <b class="in">germanyum</b> diyotta yaklaşık 0,3 V’tur. Lambaya 12 − 0,7 = 11,3 V kalır.</div>
    <div class="note"><b>Nerede kullanılır?</b>AC’yi DC’ye çevirmede, ters bağlanan pilden korumada ve röle bobininin ters gerilimini önlemede.</div>`;
  const H = 262, { cv, g, begin, txt, box } = stage(P, H), still = calm();
  const L = 78, R = 262, J = 170, T = 26, B = 104, Y = 65, XL = 26, XR = 306, YB = 230, LY = 150;
  const seed = (i, a) => { const v = Math.sin(i * 78.233 + a * 37.7) * 43758.5453; return v - Math.floor(v); };
  const car = Array.from({ length: 22 }, (_, i) => ({ u: (i + 0.5) / 22, y: T + 13 + ((i * 3) % 5) * 13 + (seed(i, 2) - 0.5) * 5, f: seed(i, 3) * 6 }));
  let mode = 'dogru', w = MODE.dogru.w, cur = 0, off = 0, t = 0, fl = [];
  const step = (dt) => {
    const M = MODE[mode], k = still ? 1 : Math.min(1, dt / 0.45); t += dt; w += (M.w - w) * k; cur += (M.i - cur) * k; if (cur < 0.01) cur = 0;
    off += cur * 40 * dt;
    for (const c of car) { c.u -= cur * 0.3 * dt; if (c.u < 0) { c.u += 1; fl.push([c.y, 0]); } }
    for (const f of fl) f[1] += dt / 0.45; fl = fl.filter((f) => f[1] < 1);
  };
  const ion = (s, x, y, c) => { g.strokeStyle = c; g.lineWidth = 1.3; g.beginPath(); g.arc(x, y, 6, 0, 7); g.stroke(); txt(s, x, y + 0.5, c, 12); };
  const draw = () => {
    const { ink, mut, card } = begin(), rev = mode === 'ters', none = mode === 'yok';
    wires(g, [[[L, Y], [XL, Y], [XL, YB], [XR, YB], [XR, Y], [R, Y]]]);
    // Elektronlar: pilin eksisinden çıkar, N ucundan girer, P ucundan döner
    electrons(g, lines([[L - 6, Y], [XL, Y], [XL, YB], [XR, YB], [XR, Y], [R + 6, Y]]), off, 17, (x, y) => (y > YB - 4 && x > 116 && x < 224) || (x > XR - 4 && y > LY - 24 && y < LY + 24));
    // Uçlar ve P-N bölgeleri
    box(L - 9, T - 3, 10, B - T + 6, 2, '#9aa6ad'); box(R - 1, T - 3, 10, B - T + 6, 2, '#9aa6ad');
    g.fillStyle = '#fbdcd6'; g.fillRect(L, T, J - L, B - T); g.fillStyle = '#d5e6fb'; g.fillRect(J, T, R - J, B - T);
    g.fillStyle = '#f3efe2'; g.fillRect(J - w, T, 2 * w, B - T);
    for (const c of car) {
      const j = Math.sin(t * 3 + c.f) * (still ? 0 : 1.2), a = Math.min(1, c.u * 9, (1 - c.u) * 9 + (cur ? 0 : 1)), len = R - J - w - 14;
      const xe = J + w + 7 + c.u * len, xh = J - w - 7 - c.u * len; g.globalAlpha = Math.max(0, a);
      g.fillStyle = EL; g.beginPath(); g.arc(xe, c.y + j, 4.6, 0, 7); g.fill(); g.fillStyle = '#fff'; g.fillRect(xe - 2.4, c.y + j - 0.7, 4.8, 1.4);
      g.fillStyle = '#fff'; g.strokeStyle = HO; g.lineWidth = 1.8; g.beginPath(); g.arc(xh, c.y - j, 4.2, 0, 7); g.fill(); g.stroke(); g.globalAlpha = 1;
    }
    // Engel bölgesinde yerinden oynamayan iyonlar
    for (const [d, need] of [[8, 13], [22, 29], [34, 39]]) { g.globalAlpha = Math.max(0, Math.min(1, (w - need + 4) / 4)) * 0.75; for (let y = T + 13; y < B; y += 17) { ion('−', J - d, y, '#a3483c'); ion('+', J + d, y, '#3a6aa8'); } g.globalAlpha = 1; }
    for (const [y, k] of fl) { g.globalAlpha = 1 - k; g.strokeStyle = '#e09a00'; g.lineWidth = 2.4; g.beginPath(); g.arc(J, y, 3 + k * 9, 0, 7); g.stroke(); g.globalAlpha = 1; }
    g.strokeStyle = '#5b666d'; g.lineWidth = 1.5; g.strokeRect(L, T, R - L, B - T);
    txt('P · anot', (L + J) / 2, 12, ink, 14); txt('N · katot', (J + R) / 2, 12, ink, 14);
    // Engelin genişliği
    g.strokeStyle = mut; g.lineWidth = 1.6; g.beginPath(); g.moveTo(J - w, B + 5); g.lineTo(J - w, B + 11); g.lineTo(J + w, B + 11); g.lineTo(J + w, B + 5); g.stroke(); txt('engel bölgesi', J, B + 22, ink);
    // Sembol
    g.strokeStyle = ink; g.lineWidth = 2.6; g.beginPath(); g.moveTo(J - 46, 160); g.lineTo(J + 46, 160); g.moveTo(J - 13, 146); g.lineTo(J + 13, 160); g.lineTo(J - 13, 174); g.closePath(); g.moveTo(J + 13, 145); g.lineTo(J + 13, 175); g.stroke();
    txt('sembolü', J, 190, mut, 12);
    // Lamba
    if (cur > 0.02) { const m = g.createRadialGradient(XR, LY, 8, XR, LY, 42); m.addColorStop(0, `rgba(255,205,50,${0.85 * cur})`); m.addColorStop(1, 'rgba(255,205,50,0)'); g.fillStyle = m; g.fillRect(XR - 42, LY - 42, 76, 84); }
    box(XR - 20, LY - 20, 40, 40, 20, card); g.globalAlpha = cur; box(XR - 20, LY - 20, 40, 40, 20, '#ffd54a'); g.globalAlpha = 1;
    g.strokeStyle = cur > 0.4 ? '#5a4300' : ink; g.lineWidth = 2.5; g.beginPath(); g.arc(XR, LY, 20, 0, 7); g.moveTo(XR - 14, LY - 14); g.lineTo(XR + 14, LY + 14); g.moveTo(XR + 14, LY - 14); g.lineTo(XR - 14, LY + 14); g.stroke(); txt('lamba', XR - 44, LY + 1, ink);
    // Pil
    if (none) { g.clearRect(126, YB - 9, 88, 18); txt('pil yok', J, YB + 1, mut, 14); } else {
      g.save(); g.translate(J, YB); if (rev) g.scale(-1, 1); box(-50, -7, 10, 14, 2, '#c9a227'); box(-43, -17, 88, 34, 6, '#2b3338'); box(-43, -17, 28, 34, 6, '#c9782b'); g.restore();
      txt('+', rev ? 199 : 141, YB + 1, '#fff', 19); txt('12 V', rev ? 164 : 176, YB + 1, '#fff', 14); txt('−', rev ? 136 : 204, YB, '#fff', 19);
    }
  };
  const ui = () => { const M = MODE[mode]; mark(P, 'm', mode); $('.ev-msg', P).innerHTML = M.m; $('.da-r', P).innerHTML = row([['Pil', vt(M.v[0])], ['Diyotta kalan', vt(M.v[1])], ['Lambaya giden', vt(M.v[2]), 1]]); };
  $$('[data-m]', P).forEach((b) => b.addEventListener('click', () => { mode = b.dataset.m; ui(); }));
  ui(); animate(cv, (dt) => { step(dt); draw(); });
}

/* ---------- Zener: giriş değişir, çıkış sabit kalır ---------- */
export function mountZener(P) {
  P.innerHTML = `<p><b>Zener diyot</b>, ters bağlanınca belirli bir gerilimde iletime geçer ve uçlarındaki gerilimi <b>sabit tutar</b>. Bu değere <b>zener gerilimi</b> denir.</p>
    <div class="chips cp-3">${chip('z', 3.3, '3V3')}${chip('z', 5.1, '5V1', 1)}${chip('z', 9.1, '9V1')}</div>
    <canvas class="tr-cv dz-cv" role="img" aria-label="Ayarlı kaynak, 1 kilohm direnç, ters bağlı zener ve voltmetre. Altta giriş ve çıkış gerilimi eğrisi."></canvas>
    <label class="dz-in"><span>Giriş gerilimi</span><b data-in></b><input type="range" min="0" max="15" step="0.5" value="12" aria-label="Giriş gerilimi"></label>
    <div class="tip ev-msg br-m" aria-live="polite"></div>
    <ol class="kr-rows mt-rows cp-rows da-r"></ol>
    <div class="warn"><b>Dirençsiz bağlanmaz</b>Direnç akımı sınırlar ve fazla gerilimi üzerine alır. Direnç olmazsa akım çok artar, zener yanar.</div>
    <div class="note"><b>Nerede kullanılır?</b>Küçük devrelere sabit gerilim vermede ve hassas girişleri yüksek gerilimden korumada.</div>`;
  const H = 318, { cv, g, begin, txt, box } = stage(P, H), sl = $('input', P);
  const XS = 44, XZ = 196, XM = 300, YT = 26, YB = 152;
  let vz = 5.1, vi = 12, off = 0;
  const out = (v) => Math.min(v, vz);
  const step = (dt) => { off += (vi - out(vi)) * 7 * dt; };
  const draw = () => {
    const { ink, mut, card, line, acc } = begin(), vo = out(vi);
    // Voltmetre uçları
    g.lineWidth = 4; g.lineCap = 'round'; for (const [c, y, e] of [[HO, YT, 58], ['#4a5358', YB, 120]]) { g.strokeStyle = c; g.beginPath(); g.moveTo(XZ, y); g.lineTo(XM, y); g.lineTo(XM, e); g.stroke(); }
    wires(g, [[[XS, YT], [XZ, YT], [XZ, YB], [XS, YB], [XS, YT]]]);
    electrons(g, lines([[XS, YB], [XZ, YB], [XZ, YT], [XS, YT], [XS, YB]]), off, 17, (x, y) => x === XS && y > 46 && y < 132);
    // Kaynak
    box(XS - 34, 44, 68, 88, 8, '#2b3338'); txt('ayarlı', XS, 58, '#cfd6da', 12); box(XS - 28, 67, 56, 24, 4, '#c9d8b0'); txt(vt(vi), XS, 80, '#1d2a14', 15); txt('kaynak', XS, 101, '#cfd6da', 12); txt('−', XS, 121, '#fff', 17);
    txt('+', XS + 14, YT - 13, ink, 17);
    // Direnç
    box(92, YT - 11, 56, 22, 8, '#e2c79a'); [['#7a4a21', 101], ['#1c1c1c', 112], ['#c92a2a', 123], ['#c9a227', 138]].forEach(([c, x]) => { g.fillStyle = c; g.fillRect(x, YT - 11, 5, 22); }); txt('1 kΩ', 120, YT + 24, ink);
    // Zener: şerit (katot) üstte, artı tarafta
    box(XZ - 13, 66, 26, 48, 5, '#d8713a'); box(XZ - 13, 72, 26, 8, 0, '#1f2325'); g.save(); g.translate(XZ + 1, 98); txt(`${Math.floor(vz)}V${Math.round((vz % 1) * 10)}`, 0, 0, '#26120a', 11); g.restore();
    txt('katot', XZ - 20, 74, ink, 13, 'right'); txt('anot', XZ - 20, 108, ink, 13, 'right');
    // Voltmetre
    box(XM - 34, 58, 68, 62, 8, '#e0a81f'); box(XM - 29, 63, 58, 52, 5, '#2b3338'); box(XM - 24, 68, 48, 24, 3, '#c9d8b0'); txt(vt(vo), XM, 81, '#1d2a14', 15); txt('V', XM, 104, '#fff', 14); txt('çıkış', XM - 41, 90, acc, 13, 'right');
    // Giriş-çıkış eğrisi
    const GX = 34, GY = 190, GW = 296, GH = 98, X = (v) => GX + (v / 15) * GW, Yv = (v) => GY + GH - (v / 11) * GH;
    g.fillStyle = card; g.strokeStyle = line; g.lineWidth = 1.2; g.beginPath(); g.rect(GX, GY, GW, GH); g.fill(); g.stroke();
    txt('Çıkış', GX - 28, GY - 12, acc, 13, 'left'); txt('Giriş', GX + GW, GY + GH + 14, mut, 12, 'right');
    for (const v of [0, 5, 10]) txt(`${v}`, X(v), GY + GH + 14, mut, 12); for (const v of [5, 10]) txt(`${v}`, GX - 12, Yv(v), mut, 12);
    g.strokeStyle = mut; g.lineWidth = 1.8; g.setLineDash([5, 4]); g.beginPath(); g.moveTo(X(0), Yv(0)); g.lineTo(X(11), Yv(11)); g.stroke(); g.setLineDash([]);
    txt('zener olmasaydı', X(11) - 38, GY - 12, mut, 12);
    g.strokeStyle = acc; g.lineWidth = 3.4; g.lineJoin = 'round'; g.beginPath(); g.moveTo(X(0), Yv(0)); g.lineTo(X(vz), Yv(vz)); g.lineTo(X(15), Yv(vz)); g.stroke();
    txt(`${vt(vz)}’ta sabit`, X(12.6), Yv(vz) + 16, acc, 13);
    g.fillStyle = '#f0a020'; g.strokeStyle = '#fff'; g.lineWidth = 2; g.beginPath(); g.arc(X(vi), Yv(vo), 7, 0, 7); g.fill(); g.stroke();
  };
  const ui = () => {
    const on = vi > vz, vo = out(vi); mark(P, 'z', vz); $('[data-in]', P).textContent = vt(vi);
    $('.ev-msg', P).innerHTML = on ? `Giriş, zener geriliminden yüksek. Çıkış <b>${vt(vz)}’ta sabit</b> kalır, fazlası <b>dirençte</b> düşer.` : 'Giriş, zener geriliminden düşük. Zener akım geçirmez, <b>sabitleme olmaz</b>. Çıkış girişle aynıdır.';
    $('.da-r', P).innerHTML = row([['Giriş', vt(vi)], ['Dirençte düşen', vt(vi - vo)], ['Çıkış (zenerde)', vt(vo), 1]]);
  };
  sl.addEventListener('input', () => { vi = +sl.value; ui(); });
  $$('[data-z]', P).forEach((b) => b.addEventListener('click', () => { vz = +b.dataset.z; ui(); }));
  ui(); animate(cv, (dt) => { if (!calm()) step(dt); draw(); });
}
