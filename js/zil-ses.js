// Zil ve kapı otomatiği sesi. Ses dosyası yok, dalga hesaplanır
const HZ = 22050, SURE = 1.2, EN_UZUN = 3;
// zil: çekiç saniyede 20 kez metale vurur. ko: 100 Hz bobin vızıltısı. Döngüde ek yeri duyulmasın diye süre tam sayıda vuruş içerir
export function dalga(tur) {
  const n = Math.round(HZ * SURE), d = new Float32Array(n);
  if (tur === 'zil') {
    const P = [[1850, 1, 7], [2790, 0.7, 9], [4130, 0.45, 13], [5480, 0.25, 18]], ara = HZ / 20;
    for (let v = 0; v < SURE * 20; v++) for (let i = 0; i < HZ * 0.4; i++) { const t = i / HZ; let x = 0; for (const [f, g, k] of P) x += g * Math.exp(-k * t) * Math.sin(2 * Math.PI * f * t); d[(Math.round(v * ara) + i) % n] += x; }
  } else for (let i = 0; i < n; i++) { const t = i / HZ; for (let h = 1; h <= 9; h += 1) d[i] += Math.sin(2 * Math.PI * 100 * h * t) / (h % 2 ? h : h * 2); }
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
      s.buffer = tampon[tur]; s.loop = true; s.playbackRate.value = ad === 'Z2' ? 0.82 : 1; g.gain.value = 0.35 / l.length;
      s.connect(g).connect(ac.destination); s.start();
      g.gain.setTargetAtTime(0, ac.currentTime + EN_UZUN, 0.1); s.stop(ac.currentTime + EN_UZUN + 0.6);
      calan.push([s, g]);
    });
  } catch { /* tarayıcı ses çalamıyor, şema yine çalışır */ }
}
window.addEventListener?.('hashchange', zilSus);
