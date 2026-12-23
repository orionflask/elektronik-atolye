// Çevrimdışı çalışma: önce ağdan dene (güncel içerik), ağ yoksa önbellekten ver.
// Dosya eklenince ya da çıkarılınca VERSION'ı artır.
const VERSION = 'ea-v272';
const FILES = [
  './',
  './index.html',
  './manifest.webmanifest',
  './css/style.css',
  './js/app.js',
  './js/util.js',
  './js/dil.js',
  './js/en/arayuz.js',
  './js/en/liste.js',
  './js/en/ortak.js',
  './js/en/tee9-1.js',
  './js/en/tee9-2.js',
  './js/en/tee9-3.js',
  './js/en/tee9-4.js',
  './js/en/tee9-5.js',
  './js/en/tee9-6.js',
  './js/en/tee9-7.js',
  './js/en/tee9-8.js',
  './js/en/kural.js',
  './js/calc.js',
  './js/topics.js',
  './js/topics-extra.js',
  './js/topics-more.js',
  './js/topics-reg.js',
  './js/topics-ard.js',
  './js/topics-motor.js',
  './js/topics-b6.js',
  './js/topics-ohm.js',
  './js/topics-sp.js',
  './js/topics-kir.js',
  './js/topics-meter.js',
  './js/topics-lcr.js',
  './js/topics-measure.js',
  './js/topics-sym.js',
  './js/topics-cap.js', './js/topics-dcac.js', './js/topics-bobin.js', './js/topics-diyot.js', './js/topics-roleanim.js',
  './js/topics-coil.js',
  './js/topics-diode.js',
  './js/topics-bjt.js',
  './js/topics-tran.js',
  './js/topics-nedir.js',
  './js/topics-gorev.js',
  './js/topics-relay.js',
  './js/topics-osc.js',
  './js/topics-uno.js',
  './js/topics-yukle.js',
  './js/topics-algo.js',
  './js/topics-sim.js',
  './js/topics-prog.js',
  './js/topics-cikis.js',
  './js/topics-kosul.js',
  './js/topics-giris.js',
  './js/topics-dizi.js',
  './js/topics-zaman.js',
  './js/topics-seri.js',
  './js/topics-analog.js',
  './js/topics-irq.js',
  './js/topics-ekran.js',
  './js/gfx.js',
  './js/topics-nokia.js',
  './js/topics-algi.js',
  './js/topics-mot.js',
  './js/topics-hab.js',
  './js/topics-wifi.js',
  './js/topics-kabl.js',
  './js/topics-sayi.js',
  './js/topics-lojik.js',
  './js/topics-lojikbb.js',
  './js/topics-karno.js',
  './js/topics-yedi.js',
  './js/topics-flip.js',
  './js/topics-sayici.js',
  './js/bb-parca.js',
  './js/bb-genis.js',
  './js/foy14.js',
  './js/topics-rect.js',
  './js/topics-regu.js', './js/topics-saglam.js',
  './js/topics-solder.js',
  './js/topics-pcb.js',
  './js/topics-etch.js',
  './js/topics-asm.js', './js/topics-kart.js',
  './js/topics-devre.js',
  './js/topics-alet.js',
  './js/topics-vam.js',
  './js/topics-guc.js',
  './js/topics-tes.js',
  './js/topics-rj45.js',
  './js/topics-zil.js',
  './js/zil-ses.js',
  './js/tesisat.js',
  './js/topics-kor.js',
  './js/topics-lamba.js',
  './js/topics-priz.js',
  './js/topics-isg.js',
  './js/topics-acil.js',
  './js/topics-kkd.js',
  './js/topics-uzun.js',
  './js/topics-mikro.js',
  './js/topics-cihaz.js',
  './js/topics-kesme.js',
  './js/topics-vida.js',
  './js/topics-zimpara.js',
  './js/foy1.js',
  './js/foy2.js',
  './js/foy3.js',
  './js/olcu-resim.js',
  './js/foy4.js',
  './js/foy5.js',
  './js/foy7.js',
  './js/foy8.js',
  './js/foy11.js',
  './js/foy12.js',
  './js/foy10.js',
  './js/foy.js', './js/foy-yaz.js', './js/arama.js', './js/arama-dizin.js', './js/sozluk.js', './js/ariza.js', './js/proje.js', './js/proje-veri.js', './js/ariza-veri.js', './js/sozluk-veri.js',
  './js/quiz-fig.js',
  './js/kitap.js',
  './js/dersler.js',
  './js/quiz.js',
  './js/supa.js',
  './js/sinif.js',
  './js/ogretmen.js',
  './ses/kapi-otomatigi.mp3',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/maskable-512.png',
  './icons/apple-touch-icon.png',
  './icons/favicon.png',
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== VERSION).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  e.respondWith(
    fetch(req)
      .then((res) => {
        if (res.ok) {
          const copy = res.clone();
          caches.open(VERSION).then((c) => c.put(req, copy));
        }
        return res;
      })
      .catch(() => caches.match(req, { ignoreSearch: true }).then((r) => r || caches.match('./index.html'))),
  );
});
