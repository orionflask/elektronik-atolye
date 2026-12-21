// Transistörün içi (elektron animasyonu), akım ayarı ve yükselteç denemesi
import { $, $$ } from './util.js';
import { svg, label, zigH } from './topics-b6.js';
import { chips, rows } from './topics-diode.js';
import { Q } from './topics-bjt.js';

const CB = '#8a55e0', CC = '#d9692c', CE = '#16935f', EL = '#2f7de0';
const VBE = 0.7, VSAT = 0.2;
const num = (x, d) => x.toFixed(d).replace('.', ',').replace('-', '−');
const mA = (i) => (i > 0 && i < 0.00095 ? `${num(i * 1e6, 0)} µA` : `${num(i * 1000, i ? 1 : 0)} mA`);
const rnd = (a, b) => a + Math.random() * (b - a);
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const I = (a, b) => `${a}<tspan dy="4" font-size="11">${b}</tspan><tspan dy="-4"> </tspan>`;
// Sayfadan çıkınca durur, gizli sekmede çizmez
function animate(el, draw) {
  let last = performance.now();
  const f = (now) => {
    if (!el.isConnected) return;
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    if (el.offsetParent) draw(dt);
    requestAnimationFrame(f);
  };
  requestAnimationFrame(f);
}
const dial = (k, name, min, max, step, v) => `<label class="field"><span class="lbl">${name}: <b data-o="${k}"></b></span><input type="range" data-r="${k}" min="${min}" max="${max}" step="${step}" value="${v}"></label>`;

/* ---------- İçi: katmanların içinde elektronlar ---------- */
const W = 340, H = 262, Y0 = 50, Y1 = 196, X0 = 24, XB = 130, XC = 190, X1 = 316, MID = (XB + XC) / 2, D0 = XC - 10, D1 = XC + 22, WY = 123, REC = 15;
export function mountInside(P) {
  P.innerHTML = `<p>Beyz gerilimini artır, elektronları izle.</p>
    <canvas class="tr-cv" role="img" aria-label="NPN transistörün içi: elektronlar emiterden çıkıp ince beyzden geçerek kollektöre ulaşıyor"></canvas>
    <p class="tr-key"><span><i style="background:${EL}"></i>elektron</span><span><i class="h">+</i>oyuk</span><span><i class="f"></i>birleşme</span></p>
    ${chips('v', [['0', '0 V'], ['0.6', '0,6 V'], ['0.7', '0,7 V']], '0.7')}
    ${dial('v', 'B ile E arası gerilim', 0, 0.8, 0.01, 0.7)}
    <div class="tip"><span data-s aria-live="polite"></span></div>
    <div class="tr-cnt"><div><b data-n="e">0</b><span>Emiterden çıkan</span></div><div><b data-n="c">0</b><span>Kollektöre ulaşan</span></div><div><b data-n="b">0</b><span>Beyzde birleşen</span></div></div>
    <div class="ru-2"><button class="btn ghost" data-pause></button><button class="btn ghost" data-zero>Sayaçları sıfırla</button></div>
    <h3>Ne oluyor?</h3>
    <ol class="tr-ol"><li>B ile E arası <b>0,7 V</b> olunca elektronlar emiterden beyze girer.</li><li>Beyz <b>çok incedir</b>. Elektronların çoğu durmadan geçer.</li><li>Kollektör artıdadır, elektronları <b>kendine çeker</b>. Bu akım I<sub>C</sub>’dir.</li><li>Birkaç elektron beyzde oyukla <b>birleşir</b>. Bu küçük akım I<sub>B</sub>’dir.</li></ol>
    <details class="fold"><summary>Ek bilgi: akım yönü ve sayılar</summary><p>Elektronlar emiterden kollektöre gider. Akımın yönü bunun tersi kabul edilir: kollektörden emitere. Semboldeki ok da bu yüzden dışarı bakar.</p><p>Emiter akımı öbür ikisinin toplamıdır: I<sub>E</sub> = I<sub>B</sub> + I<sub>C</sub>.</p><p>Burada yaklaşık ${REC} elektrondan biri birleşir. Gerçekte bu sayı çoğunlukla 100’den fazladır. Çizim ölçekli değildir.</p></details>`;
  const cv = $('canvas', P), g = cv.getContext('2d'), sl = $('[data-r]', P);
  const bg = [];
  for (let i = 0; i < 34; i++) bg.push({ x: rnd(X0 + 6, XB - 6), y: rnd(Y0 + 8, Y1 - 8), p: rnd(0, 6) });
  for (let i = 0; i < 14; i++) bg.push({ x: rnd(D1 + 5, X1 - 6), y: rnd(Y0 + 8, Y1 - 8), p: rnd(0, 6) });
  for (let i = 0; i < 5; i++) bg.push({ h: 1, x: rnd(XB + 20, D0 - 5), y: Y0 + 18 + i * 28, p: rnd(0, 6) });
  let flow = [], holes = [], fl = [], n = { e: 0, c: 0, b: 0 }, acc = 0, time = 0, stop = calm();
  const v = () => +sl.value, dep = () => Math.max(5, 30 * (1 - v() / 0.8));
  const rate = () => (v() < 0.5 ? 0 : Math.min(14, Math.exp((v() - 0.6) / 0.06)));
  const step = (dt) => {
    time += dt; acc += rate() * dt;
    while (acc >= 1) { acc--; flow.push({ x: -5, y: WY, ty: rnd(Y0 + 10, Y1 - 10), st: 'in', rec: Math.random() < 1 / REC ? rnd(XB + 12, D0 - 8) : 0 }); }
    for (const e of flow) {
      if (e.st === 'in') { e.x += 80 * dt; if (e.x >= X0) e.st = 'E'; }
      else if (e.st === 'E') { e.x += 60 * dt; e.y += (e.ty - e.y) * Math.min(1, 3 * dt); if (e.x >= XB) { e.st = 'B'; n.e++; } }
      else if (e.st === 'B') {
        e.x += (45 + rnd(-50, 50)) * dt; e.y = Math.max(Y0 + 6, Math.min(Y1 - 6, e.y + rnd(-60, 60) * dt));
        if (e.rec && e.x >= e.rec) { e.off = 1; n.b++; fl.push({ x: e.x, y: e.y, t: 0 }); holes.push({ x: MID, y: H, tx: rnd(XB + 14, D0 - 8), ty: rnd(Y0 + 15, Y1 - 15), t: 0 }); }
        else if (e.x >= D0) e.st = 'S';
      } else if (e.st === 'S') { e.x += 190 * dt; if (e.x >= D1) { e.st = 'C'; n.c++; } }
      else if (e.st === 'C') { e.x += 70 * dt; if (e.x > X1 - 45) e.y += (WY - e.y) * Math.min(1, 5 * dt); if (e.x >= X1) e.y = WY; if (e.x > W + 5) e.off = 1; }
    }
    flow = flow.filter((e) => !e.off);
    for (const h of holes) if (h.y > Y1) h.y -= 70 * dt; else { h.t += dt; h.x += (h.tx - h.x) * Math.min(1, 3 * dt); h.y += (h.ty - h.y) * Math.min(1, 3 * dt); }
    holes = holes.filter((h) => h.t < 1.2);
    for (const f of fl) f.t += dt * 1.8;
    fl = fl.filter((f) => f.t < 1);
  };
  const draw = () => {
    const css = getComputedStyle(P), ink = css.getPropertyValue('--ink').trim(), mut = css.getPropertyValue('--muted').trim(), card = css.getPropertyValue('--card').trim();
    const w = cv.clientWidth, k = w * (window.devicePixelRatio || 1) / W;
    if (Math.abs(cv.width - Math.round(k * W)) > 1) { cv.width = Math.round(k * W); cv.height = Math.round(k * H); }
    g.setTransform(k, 0, 0, k, 0, 0); g.clearRect(0, 0, W, H);
    const txt = (t, x, y, c, s = 13, a = 'center') => { g.fillStyle = c; g.font = `700 ${s}px system-ui, sans-serif`; g.textAlign = a; g.textBaseline = 'middle'; g.fillText(t, x, y); };
    const ball = (x, y, r, a = 1) => { g.globalAlpha = a; g.fillStyle = EL; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.globalAlpha = 1; };
    const hole = (x, y) => { g.fillStyle = card; g.strokeStyle = CB; g.lineWidth = 1.5; g.beginPath(); g.arc(x, y, 5, 0, 7); g.fill(); g.stroke(); g.beginPath(); g.moveTo(x - 2.5, y); g.lineTo(x + 2.5, y); g.moveTo(x, y - 2.5); g.lineTo(x, y + 2.5); g.stroke(); };
    g.strokeStyle = ink; g.lineWidth = 3; g.beginPath(); g.moveTo(0, WY); g.lineTo(X0, WY); g.moveTo(X1, WY); g.lineTo(W, WY); g.moveTo(MID, Y1); g.lineTo(MID, H); g.stroke();
    for (const [a, b, c] of [[X0, XB, CE], [XB, XC, CB], [XC, X1, CC]]) { g.globalAlpha = 0.2; g.fillStyle = c; g.fillRect(a, Y0, b - a, Y1 - Y0); g.globalAlpha = 1; }
    g.strokeStyle = mut; g.lineWidth = 1.2; g.strokeRect(X0, Y0, X1 - X0, Y1 - Y0);
    // Geçit bölgeleri: serbest yük yok, yalnız sabit iyonlar
    const d = dep(), b0 = XB - d * 0.4, b1 = XB + d * 0.6;
    for (const [a, b] of [[b0, b1], [D0, D1]]) { g.globalAlpha = 0.75; g.fillStyle = card; g.fillRect(a, Y0, b - a, Y1 - Y0); g.globalAlpha = 1; g.setLineDash([3, 3]); g.lineWidth = 1; g.strokeRect(a, Y0, b - a, Y1 - Y0); g.setLineDash([]); }
    for (let y = Y0 + 14; y < Y1; y += 24) {
      if (d > 14) { txt('+', (b0 + XB) / 2, y, CE, 12); txt('−', (XB + b1) / 2, y, CB, 12); }
      txt('−', (D0 + XC) / 2, y, CB, 12); txt('+', (XC + D1) / 2, y, CC, 12);
    }
    for (const c of bg) {
      const x = c.x + Math.sin(time * 3 + c.p) * 2, y = c.y + Math.cos(time * 2.6 + c.p) * 2;
      if (c.h) { if (x > b1 + 5) hole(x, y); } else if (x < b0 - 3 || x > D1) ball(x, y, 2.8, 0.4);
    }
    for (const e of flow) ball(e.x, e.y, e.st === 'S' ? 5 : 4.3);
    for (const h of holes) hole(h.x, h.y);
    for (const f of fl) { g.globalAlpha = 1 - f.t; g.strokeStyle = '#e5a400'; g.lineWidth = 3; g.beginPath(); g.arc(f.x, f.y, 5 + f.t * 14, 0, 7); g.stroke(); g.globalAlpha = 1; }
    txt('Emiter', (X0 + XB) / 2, 16, CE, 15); txt('Beyz', MID, 16, CB, 15); txt('Kollektör', (XC + X1) / 2, 16, CC, 15);
    txt('N', (X0 + XB) / 2, 36, mut); txt('P, ince', MID, 36, mut); txt('N', (XC + X1) / 2, 36, mut);
    txt('E', 9, WY - 15, ink, 15); txt('C', W - 9, WY - 15, ink, 15); txt('B', MID + 14, H - 14, ink, 15);
    [['1', X0 + 82], ['2', MID], ['3', XC + 40]].forEach(([t, x]) => { g.fillStyle = ink; g.beginPath(); g.arc(x, Y1 + 15, 9, 0, 7); g.fill(); txt(t, x + (t === '2' ? 0 : 0), Y1 + 15.5, card, 12); });
    g.fillStyle = ink; g.beginPath(); g.arc(MID - 18, H - 14, 9, 0, 7); g.fill(); txt('4', MID - 18, H - 13.5, card, 12);
    for (const q of ['e', 'c', 'b']) { const o = $(`[data-n=${q}]`, P); if (o.textContent !== String(n[q])) o.textContent = n[q]; }
  };
  const ui = () => {
    $('[data-o]', P).textContent = `${num(v(), 2)} V`;
    $('[data-s]', P).innerHTML = v() < 0.5 ? '<b>Kesim:</b> Geçit bölgesi geniş. Elektronlar beyze giremez, akım yok.' : v() < 0.66 ? '<b>Aralanıyor:</b> Az sayıda elektron geçiyor. Gerilimi biraz artırınca akım çok artar.' : '<b>İletim:</b> Elektronlar kollektöre akıyor. Pek azı beyzde kalıyor.';
    $$('[data-v]', P).forEach((b) => { const on = +b.dataset.v === v(); b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
    $('[data-pause]', P).textContent = stop ? 'Devam et' : 'Duraklat';
  };
  sl.addEventListener('input', ui);
  $$('[data-v]', P).forEach((b) => b.addEventListener('click', () => { sl.value = b.dataset.v; ui(); }));
  $('[data-pause]', P).addEventListener('click', () => { stop = !stop; ui(); });
  $('[data-zero]', P).addEventListener('click', () => { n = { e: 0, c: 0, b: 0 }; });
  ui(); animate(cv, (dt) => { if (!stop) step(dt); draw(); });
}

/* ---------- Devre hesabı ---------- */
const solve = (vb, p) => {
  const ib = Math.max(0, (vb - VBE) / p.rb), max = (p.vcc - VSAT) / p.rc, ic = Math.min(p.beta * ib, max);
  return { ib, ic, ie: ib + ic, max, vce: p.vcc - ic * p.rc, z: ib <= 0 ? 0 : p.beta * ib >= max ? 2 : 1 };
};

/* ---------- Akımı ayarla: lamba sürme ---------- */
const FLOW = [['b', 'M30 176V150H136L166 142L190 172V220H30V194', CB], ['c', 'M286 112V30H190V110L168 142L190 172V220H286V128', CC]];
const circ = () => svg('0 0 340 236', `<path d="M30 176V150H50M110 150H136M30 192V220H286V128M286 112V30H190V53M190 87V110M190 190V220"/><path d="M14 176H46M270 112H302"/><path d="M22 192H38M278 128H294" stroke-width="4.500"/><path d="${zigH(50, 150)}"/>
  <circle data-glow cx="190" cy="70" r="34" fill="#ffd54a" stroke="none" opacity="0"/><circle cx="190" cy="70" r="17" fill="var(--card-2)"/><path d="M178 58l24 24M202 58l-24 24"/>
  ${Q(176, 150, false, false)}<circle cx="190" cy="220" r="3.500" fill="currentColor" stroke="none"/>
  ${FLOW.map(([k, d, c]) => `<path data-f="${k}" d="${d}" stroke="${c}" stroke-width="6" stroke-linecap="round" stroke-dasharray="0.1 14"/>`).join('')}
  ${label(142, 138, 'B', 15, 'end')}${label(200, 108, 'C', 15, 'start')}${label(200, 200, 'E', 15, 'start')}
  ${label(80, 182, I('R', 'B'), 15)}${label(54, 204, '<tspan data-x="vb"></tspan>', 15, 'start')}${label(80, 130, '<tspan data-x="ib"></tspan>', 15).replace('<text', `<text style="fill:${CB}"`)}
  ${label(150, 62, 'Lamba', 15, 'end')}${label(150, 82, '<tspan data-x="ic"></tspan>', 15, 'end').replace('<text', `<text style="fill:${CC}"`)}
  ${label(214, 148, I('V', 'CE'), 15, 'start')}${label(214, 167, '<tspan data-x="vce"></tspan>', 15, 'start')}${label(306, 125, '12 V', 14, 'start')}`,
  ' role="img" aria-label="NPN transistörle lamba devresi: beyzde ayarlı kaynak ve RB, kollektörde lamba ve 12 V kaynak"');
// Çıkış eğrileri, yük doğrusu ve çalışma noktası
function chart(p, r) {
  const X = (v) => 40 + v / 14 * 280, top = r.max * 1.3, Y = (i) => 200 - Math.min(i, top) / top * 180;
  const cur = (ib) => { let d = ''; for (let v = 0; v <= 14; v += v < 1 ? 0.05 : 0.5) d += `${d ? 'L' : 'M'}${X(v).toFixed(1)} ${Y(p.beta * ib * (1 - Math.exp(-v / 0.08))).toFixed(1)}`; return d; };
  return svg('0 -12 330 252', `<path d="M40 6V200H324" stroke-width="2"/>${[0, 4, 8, 12].map((v) => label(X(v), 217, v, 13)).join('')}${[0, 1, 2].map((k) => label(34, Y(r.max * k / 2) + 5, num(r.max * 500 * k, k ? 1 : 0), 13, 'end')).join('')}
    ${label(324, 235, `${I('V', 'CE')}(V)`, 13, 'end')}${label(46, 0, `${I('I', 'C')}(mA)`, 13, 'start')}
    ${[1, 2, 3, 4, 5].map((k) => `<path d="${cur(r.max / p.beta * k / 4)}" stroke="var(--muted)" stroke-width="1.500" opacity=".5"/>`).join('')}
    <path d="M${X(0)} ${Y(p.vcc / p.rc)}L${X(p.vcc)} 200" stroke="${EL}" stroke-width="2.500" stroke-dasharray="7 5"/><path d="${cur(r.ib)}" stroke="${CB}" stroke-width="3"/><circle cx="${X(r.vce)}" cy="${Y(r.ic)}" r="8" fill="${CB}" stroke="var(--card-2)" stroke-width="2"/>`, ' role="img" aria-label="Çıkış eğrileri, kesikli yük doğrusu ve çalışma noktası"');
}
const ZONE = [['Kesim', 'Lamba sönük'], ['Aktif', 'Kısık yanar'], ['Doyum', 'Tam yanar']];
export function mountDrive(P) {
  P.innerHTML = `<p>Beyz kaynağını yavaşça artır, lambaya bak.</p><div class="figure tr-fig">${circ()}</div>
    ${dial('vb', 'Beyz kaynağı', 0, 5, 0.1, 2)}
    <div class="tr-zone">${ZONE.map(([a, b]) => `<div><b>${a}</b><span>${b}</span></div>`).join('')}</div>
    <div data-t></div><div class="tip"><span data-s aria-live="polite"></span></div>
    <details class="fold"><summary>Devre değerlerini değiştir</summary>${dial('rb', 'Beyz direnci R<sub>B</sub>', 2, 50, 1, 10)}${dial('beta', 'Akım kazancı β', 50, 300, 10, 100)}${dial('rc', 'Lambanın direnci', 200, 1000, 10, 470)}</details>
    <details class="fold"><summary>Ek bilgi: yük doğrusu</summary><div class="figure tr-fig" data-g></div><p>Kesikli çizgi <b>yük doğrusu</b>dur. Mor nokta devrenin o anki hâlidir ve hep bu çizgi üzerinde gezer. Sağ alt uç kesim, sol üst uç doyumdur.</p></details>`;
  const val = (k) => +$(`[data-r=${k}]`, P).value, off = { b: 0, c: 0 };
  let r;
  const ui = () => {
    const vb = val('vb'), p = { rb: val('rb') * 1000, beta: val('beta'), rc: val('rc'), vcc: 12 };
    r = solve(vb, p);
    const O = { vb: `${num(vb, 1)} V`, rb: `${val('rb')} kΩ`, beta: p.beta, rc: `${p.rc} Ω` };
    for (const k in O) $(`[data-o=${k}]`, P).textContent = O[k];
    const X = { vb: O.vb, ib: mA(r.ib), ic: mA(r.ic), vce: `${num(r.vce, 1)} V` };
    for (const k in X) $(`[data-x=${k}]`, P).textContent = X[k];
    $('[data-glow]', P).setAttribute('opacity', (r.ic / r.max * 0.75).toFixed(2));
    $$('.tr-zone > div', P).forEach((d, i) => d.classList.toggle('on', i === r.z));
    $('[data-t]', P).innerHTML = rows([['I<sub>B</sub>', mA(r.ib)], ['I<sub>C</sub>', mA(r.ic), 1], ['V<sub>CE</sub>', `${num(r.vce, 1)} V`]]);
    $('[data-s]', P).innerHTML = [`Beyz kaynağı 0,7 V’u geçmedi. Beyz akımı yok, lamba da yanmaz.`,
      `I<sub>C</sub> = β × I<sub>B</sub> = ${p.beta} × ${mA(r.ib)}. Beyz akımı arttıkça lamba parlar.`,
      `Lamba en çok ${mA(r.max)} çekebilir. Beyz akımını artırsan da I<sub>C</sub> artmaz.`][r.z];
    $('[data-g]', P).innerHTML = chart(p, r);
  };
  $$('[data-r]', P).forEach((e) => e.addEventListener('input', ui));
  ui();
  const still = calm();
  animate(P, (dt) => FLOW.forEach(([k]) => {
    const i = k === 'b' ? r.ib * 40 : r.ic, e = $(`[data-f=${k}]`, P);
    e.style.opacity = i > 0 ? 1 : 0;
    if (!still) { off[k] = (off[k] + Math.min(70, 12 + i * 2000) * dt) % 14.1; e.style.strokeDashoffset = -off[k]; }
  }));
}

/* ---------- Yükselteç ---------- */
const AP = { rb: 2000, beta: 100, rc: 470, vcc: 12 };
function scope(a, vb, ph) {
  let i = '', o = '';
  for (let x = 0; x <= 330; x += 3) {
    const s = a * Math.sin(x / 330 * 5 * Math.PI + ph);
    i += `${i ? 'L' : 'M'}${x} ${(76 - s * 160).toFixed(1)}`; o += `${o ? 'L' : 'M'}${x} ${(262 - solve(vb + s, AP).vce * 8).toFixed(1)}`;
  }
  return [i, o];
}
export function mountAmp(P) {
  const grid = Array.from({ length: 11 }, (_, k) => `M${k * 33} 0V280`).join('') + Array.from({ length: 9 }, (_, k) => `M0 ${k * 35}H330`).join('');
  const T = (y, t, c) => `<text x="8" y="${y}" font-size="15" font-weight="700" fill="${c}" stroke="none">${t}</text>`;
  P.innerHTML = `<p>Beyze küçük bir sinyal girer, kollektörden büyüğü çıkar.</p>
    <div class="tr-sc">${svg('0 0 330 280', `<path d="${grid}" stroke="#26313a" stroke-width="1"/>${T(20, 'Giriş: beyz', '#b893ff')}${T(152, 'Çıkış: kollektör', '#ff9a5c')}<path data-i stroke="#b893ff" stroke-width="3"/><path data-u stroke="#ff9a5c" stroke-width="3"/>`, ' role="img" aria-label="Osiloskop: üstte küçük giriş sinyali, altta büyümüş ve ters dönmüş çıkış sinyali"')}</div>
    ${dial('a', 'Giriş sinyali', 0.02, 0.24, 0.01, 0.1)}${dial('vb', 'Beyz kaynağı', 0.7, 1.2, 0.01, 0.95)}
    <div data-t></div><div class="tip"><span data-s aria-live="polite"></span></div>
    <button class="btn ghost block" data-pause></button>
    <details class="fold"><summary>Ek bilgi: niçin ters?</summary><p>Beyz gerilimi artınca I<sub>C</sub> artar. Kollektör direncinde daha çok gerilim düşer, transistöre daha az kalır. Giriş yükselirken çıkış bu yüzden iner.</p><p>Bu devrede R<sub>B</sub> = 2 kΩ, R<sub>C</sub> = 470 Ω, β = 100 ve besleme 12 V.</p></details>
    <p class="muted">Değerler tepeden tepeyedir. Ekranda giriş sinyali çıkıştan 20 kat büyük ölçekle çizildi.</p>`;
  const val = (k) => +$(`[data-r=${k}]`, P).value;
  let ph = 0, stop = calm();
  const draw = () => { const [i, o] = scope(val('a'), val('vb'), ph); $('[data-i]', P).setAttribute('d', i); $('[data-u]', P).setAttribute('d', o); };
  const ui = () => {
    const a = val('a'), vb = val('vb'), hi = solve(vb - a, AP), lo = solve(vb + a, AP), clip = hi.z !== 1 || lo.z !== 1;
    $('[data-o=a]', P).textContent = `±${num(a, 2)} V`; $('[data-o=vb]', P).textContent = `${num(vb, 2)} V`;
    const vi = 2 * a, vo = hi.vce - lo.vce;
    $('[data-t]', P).innerHTML = rows([['Giriş', `${num(vi, 2)} V`], ['Çıkış', `${num(vo, 1)} V`], ['Kazanç', clip ? 'Sinyal bozuk' : `${num(vo / vi, 1)} kat`, 1]]);
    $('[data-s]', P).innerHTML = !clip ? 'Çıkış hem <b>daha büyük</b> hem <b>ters</b>. Transistör aktif bölgede çalışıyor.'
      : `<b>Tepeler kesildi.</b> Transistör ${hi.z !== 1 && lo.z !== 1 ? 'hem kesime hem doyuma' : hi.z !== 1 ? 'kesime' : 'doyuma'} giriyor. ${hi.z !== 1 && lo.z !== 1 ? 'Giriş sinyalini küçült.' : 'Sinyali küçült ya da beyz kaynağını ortaya al.'}`;
    $('[data-pause]', P).textContent = stop ? 'Devam et' : 'Duraklat'; draw();
  };
  $$('[data-r]', P).forEach((e) => e.addEventListener('input', ui));
  $('[data-pause]', P).addEventListener('click', () => { stop = !stop; ui(); });
  ui(); animate(P, (dt) => { if (!stop) { ph += dt * 2.4; draw(); } });
}
