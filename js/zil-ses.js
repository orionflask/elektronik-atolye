// Zil sesi hesaplanır. Kapı otomatiği gerçek kayıttır: BigSoundBank "Industrial doorbell #5" (CC0), sesin ilk 400 ms’si
const HZ = 22050;
// Kuş ötüşü: [başlangıç sn, süre sn, ilk, orta, son frekans]. Üç uzun cik, ardından hızlı şakıma, sonra kısa sessizlik
const KUS = [
  ...[0, 0.17, 0.34].map((b) => [b, 0.11, 2500, 3900, 2900]),
  ...[0, 1, 2, 3, 4, 5, 6, 7].map((k) => [0.54 + k * 0.065, 0.05, 3900 - k * 60, 3300 - k * 60, 2600 - k * 40]),
  [1.09, 0.16, 2400, 3500, 3900],
];
// Kuş sesli zil, bir kez öter
export function dalga() {
  const n = Math.round(HZ * 1.26), d = new Float32Array(n);
  for (const [b, s, f1, f2, f3] of KUS) {
    const i0 = Math.round(b * HZ), m = Math.round(s * HZ); let faz = 0;
    for (let i = 0; i < m; i++) {
      const u = i / m, f = u < 0.5 ? f1 + (f2 - f1) * u * 2 : f2 + (f3 - f2) * (u * 2 - 1);
      faz += (2 * Math.PI * f) / HZ;
      d[i0 + i] += Math.sin(Math.PI * u) ** 0.7 * (Math.sin(faz) + 0.18 * Math.sin(2 * faz));
    }
  }
  const enb = d.reduce((a, x) => Math.max(a, Math.abs(x)), 0);
  return d.map((x) => x / enb);
}
const tampon = {};
let ac, calan = [], sira = 0, koVeri;
// Konu açılınca kayıt indirilir, butona basınca beklemez
export const zilHazirla = () => { koVeri ||= fetch('./ses/kapi-otomatigi.mp3').then((r) => (r.ok ? r.arrayBuffer() : Promise.reject())).catch(() => { koVeri = null; }); return koVeri; };
async function sesi(tur) {
  if (tampon[tur]) return tampon[tur];
  if (tur === 'zil') { const d = dalga(), b = ac.createBuffer(1, d.length, HZ); b.copyToChannel(d, 0); return (tampon.zil = b); }
  const v = await zilHazirla();
  return v && (tampon.ko = await ac.decodeAudioData(v.slice(0)));
}
export function zilSus() {
  sira += 1;
  calan.forEach(([s, g]) => { try { g.gain.setTargetAtTime(0, ac.currentTime, 0.04); s.stop(ac.currentTime + 0.3); } catch { /* zaten durmuş */ } });
  calan = [];
}
// l: çalışan alıcılar [ad, tür]. İkinci zil biraz daha kalın çalar
export function zilCal(l) {
  zilSus();
  try {
    ac ||= new (window.AudioContext || window.webkitAudioContext)();
    ac.resume();
    const no = sira;
    l.forEach(async ([ad, tur]) => {
      const b = await sesi(tur).catch(() => null);
      if (!b || no !== sira) return;
      const s = ac.createBufferSource(), g = ac.createGain();
      s.buffer = b; s.playbackRate.value = ad === 'Z2' ? 0.82 : 1; g.gain.value = tur === 'ko' ? 0.6 : 0.35 / l.length;
      s.connect(g).connect(ac.destination); s.start();
      calan.push([s, g]);
    });
  } catch { /* tarayıcı ses çalamıyor, şema yine çalışır */ }
}
window.addEventListener?.('hashchange', zilSus);
