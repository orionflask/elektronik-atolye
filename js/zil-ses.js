// Zil ve kapı otomatiği sesi. Ses dosyası yok, dalga hesaplanır
const HZ = 22050;
// Kuş ötüşü: [başlangıç sn, süre sn, ilk, orta, son frekans]. Üç uzun cik, ardından hızlı şakıma, sonra kısa sessizlik
const KUS = [
  ...[0, 0.17, 0.34].map((b) => [b, 0.11, 2500, 3900, 2900]),
  ...[0, 1, 2, 3, 4, 5, 6, 7].map((k) => [0.54 + k * 0.065, 0.05, 3900 - k * 60, 3300 - k * 60, 2600 - k * 40]),
  [1.09, 0.16, 2400, 3500, 3900],
];
// zil: kuş sesli zil. ko: kapı otomatiğinin zırıltısı. İkisi de bir kez çalar
export function dalga(tur) {
  const n = Math.round(HZ * (tur === 'zil' ? 1.26 : 1)), d = new Float32Array(n);
  if (tur === 'zil') {
    for (const [b, s, f1, f2, f3] of KUS) {
      const i0 = Math.round(b * HZ), m = Math.round(s * HZ); let faz = 0;
      for (let i = 0; i < m; i++) {
        const u = i / m, f = u < 0.5 ? f1 + (f2 - f1) * u * 2 : f2 + (f3 - f2) * (u * 2 - 1);
        faz += (2 * Math.PI * f) / HZ;
        d[i0 + i] += Math.sin(Math.PI * u) ** 0.7 * (Math.sin(faz) + 0.18 * Math.sin(2 * faz));
      }
    }
  } else {
    // Palet saniyede 100 kez çekirdeğe çarpar. Vuruşların gücü ve anı biraz değişir, ses bu yüzden zırıltılıdır
    let r = 7; const rnd = () => { r = (r * 16807) % 2147483647; return r / 2147483647; };
    const P = [[310, 1, 90], [870, 0.9, 160], [1720, 0.8, 230], [2950, 0.55, 320]];
    for (let v = 0; v < 98; v++) {
      const i0 = Math.round((v * 0.01 + rnd() * 0.0016) * HZ), g = (v % 2 ? 0.6 : 1) * (0.65 + rnd() * 0.35);
      for (let i = 0; i < HZ * 0.03 && i0 + i < n; i++) { const t = i / HZ; let x = (rnd() * 2 - 1) * 0.7 * Math.exp(-420 * t); for (const [f, q, k] of P) x += q * Math.exp(-k * t) * Math.sin(2 * Math.PI * f * t); d[i0 + i] += g * x; }
    }
    for (let i = 0; i < n; i++) d[i] = Math.tanh(1.6 * d[i]) * Math.min(1, (n - i) / (0.03 * HZ));
  }
  const enb = d.reduce((a, x) => Math.max(a, Math.abs(x)), 0);
  return d.map((x) => x / enb);
}
let ac, calan = [];
const tampon = {};
export function zilSus() {
  calan.forEach(([s, g]) => { try { g.gain.setTargetAtTime(0, ac.currentTime, 0.04); s.stop(ac.currentTime + 0.3); } catch { /* zaten durmuş */ } });
  calan = [];
}
// l: çalışan alıcılar [ad, tür]. İkinci zil biraz daha kalın çalar
export function zilCal(l) {
  zilSus();
  try {
    ac ||= new (window.AudioContext || window.webkitAudioContext)();
    ac.resume();
    l.forEach(([ad, tur]) => {
      if (!tampon[tur]) { const d = dalga(tur); tampon[tur] = ac.createBuffer(1, d.length, HZ); tampon[tur].copyToChannel(d, 0); }
      const s = ac.createBufferSource(), g = ac.createGain();
      s.buffer = tampon[tur]; s.playbackRate.value = ad === 'Z2' ? 0.82 : 1; g.gain.value = 0.35 / l.length;
      s.connect(g).connect(ac.destination); s.start();
      calan.push([s, g]);
    });
  } catch { /* tarayıcı ses çalamıyor, şema yine çalışır */ }
}
window.addEventListener?.('hashchange', zilSus);
