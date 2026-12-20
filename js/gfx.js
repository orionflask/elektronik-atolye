// Noktalı küçük ekran (Nokia 5110, 84x48): yazı ve şekil çizimi. Yorumlayıcı ile ekran çizimi ortak kullanır
export const W = 84, H = 48;
// 5x7 yazı tipi: 32'den 126'ya her harf 5 sütun, alt bit üstteki nokta
const F = '0000000000 00005F0000 0007000700 147F147F14 242A7F2A12 2313086462 3649562050 0008070300 001C224100 0041221C00 2A1C7F1C2A 08083E0808 0080703000 0808080808 0000606000 2010080402 3E5149453E 00427F4000 7249494946 2141494D33 1814127F10 2745454539 3C4A494931 4121110907 3649494936 464949291E 0000140000 0040340000 0008142241 1414141414 0041221408 0201590906 3E415D594E 7C1211127C 7F49494936 3E41414122 7F4141413E 7F49494941 7F09090901 3E41415173 7F0808087F 00417F4100 2040413F01 7F08142241 7F40404040 7F021C027F 7F0408107F 3E4141413E 7F09090906 3E4151215E 7F09192946 2649494932 03017F0103 3F4040403F 1F2040201F 3F4038403F 6314081463 0304780403 6159494D43 007F414141 0204081020 004141417F 0402010204 4040404040 0003070800 2054547840 7F28444438 3844444428 384444287F 3854545418 00087E0902 18A4A49C78 7F08040478 00447D4000 2040403D00 7F10284400 00417F4000 7C04780478 7C08040478 3844444438 FC18242418 18242418FC 7C08040408 4854545424 04043F4424 3C4040207C 1C2040201C 3C4030403C 4428102844 4C9090907C 4464544C44 0008364100 0000770000 0041360800 0201020402'
  .split(' ').map((s) => s.match(/../g).map((h) => parseInt(h, 16)));
export const screen = () => ({ b: new Uint8Array(W * H), x: 0, y: 0, z: 1, k: 1 });
export const dot = (s, x, y, k) => { x = Math.trunc(x); y = Math.trunc(y); if (x >= 0 && x < W && y >= 0 && y < H) s.b[y * W + x] = k ? 1 : 0; };
export const fill = (s, x, y, w, h, k) => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) dot(s, x + i, y + j, k); };
export const seg = (s, x, y, x2, y2, k) => { const dx = Math.abs(x2 - x), dy = -Math.abs(y2 - y), sx = x < x2 ? 1 : -1, sy = y < y2 ? 1 : -1; let e = dx + dy; for (let n = 0; n < 400; n++) { dot(s, x, y, k); if (x === x2 && y === y2) return; const q = 2 * e; if (q >= dy) { e += dy; x += sx; } if (q <= dx) { e += dx; y += sy; } } };
export const rect = (s, x, y, w, h, k) => { fill(s, x, y, w, 1, k); fill(s, x, y + h - 1, w, 1, k); fill(s, x, y, 1, h, k); fill(s, x + w - 1, y, 1, h, k); };
export const disc = (s, cx, cy, r, k, full) => { for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) { const d = Math.hypot(x, y); if (full ? d <= r + 0.4 : Math.abs(d - r) < 0.5) dot(s, cx + x, cy + y, k); } };
export const text = (s, str) => {
  for (const q of new TextEncoder().encode(str)) {
    if (q === 10) { s.x = 0; s.y += 8 * s.z; continue; }
    if (q === 13) continue;
    if (s.x + 6 * s.z > W) { s.x = 0; s.y += 8 * s.z; }
    const g = F[q - 32] || [127, 85, 73, 85, 127]; // tabloda olmayan (Türkçe) harf: bozuk işaret
    g.forEach((c, i) => { for (let j = 0; j < 8; j++) if (c >> j & 1) fill(s, s.x + i * s.z, s.y + j * s.z, s.z, s.z, s.k); });
    s.x += 6 * s.z;
  }
};
// Yorumlayıcıdaki nesne: c.nok = { g: bellek, scr: ekranda görünen, con: karşıtlık }. prt: sayıyı yazıya çevirir
export const pcd = (c, prt) => {
  const n = (f, say) => (a) => { if (!c.nok) return; const v = a.map((x) => x.v); f(c.nok.g, v); c.say = say(v); };
  const P = ([x, b], nl) => { if (!c.nok) return; const s = x ? prt(x, b) : ''; text(c.nok.g, s + (nl ? '\n' : '')); c.say = `Belleğe yazar: ${s}`; };
  return {
    begin: () => { c.nok = { g: screen(), scr: new Uint8Array(W * H), con: 40 }; c.say = 'Ekran başladı: 84 x 48 nokta'; },
    setContrast: ([v]) => { if (c.nok) c.nok.con = v.v; c.say = `Karşıtlık ${v.v}`; },
    clearDisplay: n((s) => { s.b.fill(0); s.x = 0; s.y = 0; }, () => 'Bellek silindi'),
    display: () => { if (c.nok) c.nok.scr = c.nok.g.b.slice(); c.say = 'Bellekteki her şey ekrana çıktı'; },
    setTextSize: n((s, [z]) => { s.z = Math.max(1, z); }, ([z]) => `Yazı boyu ${z}`),
    setTextColor: n((s, [k]) => { s.k = k ? 1 : 0; }, ([k]) => `Yazı rengi ${k ? 'siyah' : 'beyaz'}`),
    setCursor: n((s, [x, y]) => { s.x = x; s.y = y; }, ([x, y]) => `İmleç (${x}, ${y}) noktasında`),
    print: (a) => P(a, 0), println: (a) => P(a, 1),
    drawPixel: n((s, v) => dot(s, ...v), ([x, y]) => `(${x}, ${y}) noktası`),
    drawLine: n((s, v) => seg(s, ...v), ([x, y, a, b]) => `(${x}, ${y}) ile (${a}, ${b}) arasına çizgi`),
    drawRect: n((s, v) => rect(s, ...v), ([, , w, h]) => `${w} x ${h} çerçeve`),
    fillRect: n((s, v) => fill(s, ...v), ([, , w, h]) => `${w} x ${h} dolu dikdörtgen`),
    drawCircle: n((s, v) => disc(s, ...v), ([, , r]) => `Yarıçapı ${r} olan çember`),
    fillCircle: n((s, [x, y, r, k]) => disc(s, x, y, r, k, 1), ([, , r]) => `Yarıçapı ${r} olan daire`),
  };
};
