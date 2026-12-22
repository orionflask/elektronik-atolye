// Uygulama 14, 15 ve 16'nın breadboard parça listeleri (yalnız veri; çizim bb-genis.js'te)
// w: kablo (rb: üstünde 330 Ω direnç), ic: entegre (uc: bacak sayısı), btn: buton (col ve col+2 arası), r: direnç, led, kon: kondansatör, gos: gösterge
// Aynı sütunun üst ve alt yarısı ayrıdır. Ray delikleri 6'nın katlarında yoktur.
const RED = '#d32f2f', SY = '#263238';
export const RK = { S: '#1565c0', R: '#c79100', Q: '#e0591f', N: '#7b1fa2', M: '#2e7d32', a: '#1565c0', b: '#2e7d32', f: '#7b1fa2', g: '#b28704', c: '#00838f', d: '#e0591f', e: '#ad1457', 8: '#1565c0', 4: '#b28704', 2: '#7b1fa2', 1: '#2e7d32' };
const yap = (n, kay) => { const P = []; return { n, kay, P, w: (s, id, a, b, c, via, rb) => P.push({ t: 'w', s, id, a, b, c, via, rb }), p: (...x) => P.push(...x) }; };

// 7400 ile tutucu. s: 0 entegre, 1 besleme, 2 butonlar, 3 butondan kapıya, 4 çapraz bağ, 5 LED'ler
const tutucu = (D) => {
  const { w, p } = D;
  p({ t: 'ic', no: '7400', col: 9, uc: 14, s: 0 });
  w(1, 'v', 'a9', 'ust+9', RED); w(1, 'g', 'i15', 'alt-15', SY);
  [['S', 1], ['R', 5]].forEach(([h, c]) => { p({ t: 'btn', ad: h, col: c, s: 2 }, { t: 'r', a: `a${c + 2}`, b: `ust+${c + 2}`, d: '10 kΩ', pu: 1, s: 2 }); w(2, `${h}-`, `j${c}`, `alt-${c}`, SY); });
  w(3, 'S', 'g3', 'g9', RK.S); w(3, 'R', 'i7', 'i13', RK.R);
  w(4, 'Q4', 'h11', 'h12', RK.Q); w(4, 'N2', 'g14', 'g10', RK.N);
};
export const TUT = (() => {
  const D = yap(25, [11, 13]), { w, p } = D;
  tutucu(D);
  w(5, 'N', 'h14', 'd18', RK.N, [[16.5, 'h'], [16.5, 'd']]); p({ t: 'r', a: 'b18', b: 'b21', d: '330 Ω', seri: 1, s: 5 }, { t: 'led', ad: 'Q̅', an: 'c21', ka: 'c22', s: 5 }); w(5, 'NL', 'a22', 'ust-22', SY);
  w(5, 'Q', 'j11', 'j18', RK.Q); p({ t: 'r', a: 'i18', b: 'i21', d: '330 Ω', seri: 1, s: 5 }, { t: 'led', ad: 'Q', an: 'h21', ka: 'h22', s: 5 }); w(5, 'QL', 'j22', 'alt-22', SY);
  return D;
})();
// 7474 ile ikiye bölme. s: 5 7474 ve besleme, 6 D ve saat, 7 LED. ham: saat doğrudan butondan
export const BOL = (ham) => {
  const D = yap(31, [11, 13]), { w, p } = D;
  tutucu(D);
  p({ t: 'ic', no: '7474', col: 17, uc: 14, s: 5 });
  w(5, 'v2', 'a17', 'ust+17', RED); w(5, 'g2', 'j23', 'alt-23', SY); w(5, 'clr', 'j17', 'alt+17', RED); w(5, 'pr', 'j20', 'alt+20', RED);
  w(6, 'D', 'g22', 'g18', RK.N); w(6, 'CLK', ham ? 'j9' : 'j11', 'h19', RK.M, [[16, 'j'], [16, 'h']]);
  w(7, 'Q', 'h21', 'h25', RK.Q); p({ t: 'r', a: 'i25', b: 'i28', d: '330 Ω', seri: 1, s: 7 }, { t: 'led', ad: 'Q', an: 'h28', ka: 'h29', s: 7 }); w(7, 'QL', 'j29', 'alt-29', SY);
  return D;
};
// 555 + 7490 + 7447. s: 0 7447 ve gösterge, 1 7490 ve besleme, 2 7490 -> 7447, 3 ara bağ, 4 555, 5 darbe LED'i ve saat
export const SAY = (o = {}) => {
  const D = yap(41, [10, 11]), { w, p } = D;
  p({ t: 'ic', no: '7447', col: 25, uc: 16, s: 0 }, { t: 'gos', col: 37, s: 0 });
  w(0, 'v47', 'a25', 'ust+25', RED); w(0, 'g47', 'j32', 'alt-32', SY); w(0, 'ort', 'j39', 'alt+39', RED); w(0, 'LT', 'g27', 'alt+27', RED); w(0, 'RBI', 'g29', 'alt+29', RED);
  [['b', 'a29', 58, 'a41'], ['a', 'b28', 74, 'b40'], ['f', 'c26', 90, 'b38'], ['g', 'c27', 106, 'c37']].forEach(([h, a, y, b]) => w(0, h, a, b, RK[h], [[+a.slice(1), y], [+b.slice(1), y]], [34.3, y]));
  w(0, 'e', 'd32', 'i37', RK.e, [[35.8, 'd'], [35.8, 'i']], [35.8, 160, 1]);
  w(0, 'c', 'd30', 'i40', RK.c, [[30, 119.8], [34.7, 119.8], [34.7, 234], [40, 234]], [34.7, 160, 1]);
  w(0, 'd', 'd31', 'j38', RK.d, [[31, 125], [33.6, 125], [33.6, 'j']], [33.6, 160, 1]);
  p({ t: 'ic', no: '7490', col: 15, uc: 14, s: 1 });
  w(1, 'v90', 'j19', 'alt+19', RED); w(1, 'g90', 'a19', 'ust-19', SY);
  w(1, 'R0', 'j17', o.sifir ? 'alt+17' : 'alt-17', o.sifir ? RED : SY); w(1, 'R0b', 'g16', 'g17', SY); w(1, 'R9', 'j21', 'alt-21', SY); w(1, 'R9b', 'g20', 'g21', SY);
  w(2, '2', 'a20', 'g25', RK[2], [[24, 'a'], [24, 'g']]); w(2, '4', 'b21', 'h26', RK[4], [[23.3, 'b'], [23.3, 'h']]);
  w(2, '8', 'c18', 'i30', RK[8], [[22.6, 'c'], [22.6, 'i']]); w(2, '1', 'd17', 'j31', RK[1], [[21.9, 'd'], [21.9, 'j']]);
  w(3, 'CKB', 'c17', 'g15', RK.R, [[13.9, 'c'], [13.9, 'g']]);
  p({ t: 'ic', no: '555', col: 4, uc: 8, s: 4 });
  w(4, 'v55', 'a4', 'ust+4', RED); w(4, 'g55', 'j4', 'alt-4', SY); w(4, 'res', 'j7', 'alt+7', RED);
  p({ t: 'r', a: 'a5', b: 'ust+5', d: '10 kΩ', tim: 'R1', s: 4 }, { t: 'r', a: 'c1', b: 'c5', d: '68 kΩ', tim: 'R2', s: 4 });
  w(4, 'thr', 'd6', 'd1', RK.S); w(4, 'trg', 'g5', 'g1', RK.S); w(4, 'kop', 'e1', 'f1', RK.S);
  p({ t: 'kon', a: 'i1', b: 'i3', d: '10 µF', s: 4 }); w(4, 'c-', 'j3', 'alt-3', SY);
  w(5, 'OUT', 'h6', 'h9', RK.M); w(5, 'OUT2', 'f9', 'e9', RK.M); w(5, 'CKA', 'b9', 'b15', RK.M);
  p({ t: 'r', a: 'j9', b: 'j12', d: '330 Ω', seri: 1, s: 5 }, { t: 'led', ad: '555', an: 'h12', ka: 'h13', s: 5 }); w(5, 'DL', 'j13', 'alt-13', SY);
  return D;
};
// Kullanılan bütün delikler
export const delikler = (D) => [...D.P.flatMap((q) => {
  const k = (c, n, u, a) => Array.from({ length: n }, (_, i) => [`${u}${c + i}`, `${a}${c + i}`]).flat();
  return q.t === 'ic' ? k(q.col, q.uc / 2, 'e', 'f') : q.t === 'gos' ? k(q.col, 5, 'd', 'h') : q.t === 'btn' ? [`e${q.col}`, `e${q.col + 2}`, `f${q.col}`, `f${q.col + 2}`] : q.t === 'led' ? [q.an, q.ka] : [q.a, q.b];
}), `ust+${D.kay[0]}`, `ust-${D.kay[1]}`, ...['ust+', 'ust-', 'alt+', 'alt-'].map((r) => `${r}${D.n % 6 ? D.n : D.n - 1}`)];
