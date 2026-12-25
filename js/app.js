// Uygulama kabuğu: yönlendirme (#/...), ana sayfa, tema
import { $, $$, store, icon } from './util.js';
import { birimById, birimTopics } from './kitap.js';
import { EN, HAZIR, dilYukle, dilBaslat, dilDegis, dilTemizle, turkceKalir, BIRIM_EN, BOLUM_EN, birimYukle, birimSec } from './dil.js';
import { CALCS, renderCalcList, renderCalc } from './calc.js';
import { TOPICS, COURSES, renderTopicList, renderTopic } from './topics.js';
import { renderQuiz } from './quiz.js';
import { renderClass, homeRow } from './sinif.js';
import { renderTeacher } from './ogretmen.js';
import { ready } from './supa.js';
import { renderAra } from './arama.js';
import { renderSozluk } from './sozluk.js';
import { renderAriza } from './ariza.js';
import { renderProje, mountProjeYazdir } from './proje.js';
import { TERIMLER } from './sozluk-veri.js';
import { renderDers, renderBirim, renderUygulama, renderYazdir } from './dersler.js';

const view = $('#view');

const TIPS = [
  'Ampermetre devreye <b>seri</b>, voltmetre <b>paralel</b> bağlanır.',
  'LED\'i asla doğrudan pile bağlama: mutlaka <b>seri direnç</b> kullan.',
  'Paralel bağlı dirençlerin toplamı, içlerindeki <b>en küçük dirençten bile küçüktür</b>.',
  'Elektrolitik kondansatörün <b>şeritli bacağı eksi (−)</b> uçtur. Ters bağlarsan patlayabilir.',
  'Diyotun üzerindeki <b>şerit katodu</b> gösterir.',
  'Ölçümden önce multimetrenin kademesini kontrol et; direnç ölçerken devrede <b>enerji olmamalı</b>.',
  'Kırmızı-kırmızı-kahverengi = <b>220 Ω</b>. Kahverengi-siyah-kırmızı = <b>1 kΩ</b>.',
  'Kondansatördeki <b>104</b> kodu 100 nF demektir: 10 × 10⁴ pF.',
  'Silisyum diyotta iletim yönündeki gerilim düşümü yaklaşık <b>0,7 V</b>\'tur.',
  'NAND kapısı "evrensel" kapıdır: tüm diğer kapılar yalnız NAND\'lerle kurulabilir.',
  'Lehim yaparken havyayı <b>önce</b> bakır pede ve bacağa değdir, lehimi sonra ver.',
  'Güç P = V × I. Direncin gücü, üzerinde harcanan gücün en az <b>2 katı</b> seçilmeli.',
];

function renderHome(el) {
  const day = Math.floor(Date.now() / 86400000);
  const tip = TIPS[day % TIPS.length];
  const last = store.get('quizLast', null);
  const read = store.get('readTopics', []);

  const son = store.get('sonKonu', null), sonT = son && TOPICS.find((t) => t.id === son.id);
  const kutu = (href, ic, ad, alt, renk = '') => `<a class="tile${renk}" href="${href}"><span class="ico">${icon(ic)}</span><b>${ad}</b><span>${alt}</span></a>`;

  el.innerHTML = `
    <h1 class="ev-bas">Merhaba! <small>Bugün ne öğrenmek istersin?</small></h1>
    <a class="ar-kutu" href="#/ara" data-ara>${icon('ara')}<span>Konu ya da uygulama ara</span></a>
    <div id="install"></div>
    ${sonT ? `<a class="ev-son" href="#/konu/${sonT.id}?birim=${encodeURIComponent(son.birim)}${son.bolum ? `&bolum=${encodeURIComponent(son.bolum)}` : ''}"><span><small>Kaldığın yer</small><b>${sonT.title}</b></span><i>›</i></a>` : ''}

    <h2>Dersler</h2>
    <div class="list">
      ${COURSES.map((c) => {
        const done = c.ids.filter((id) => read.includes(id)).length;
        return `<a class="row-link course-link" href="#/ders/${c.kitap}">
          <span class="ico">${icon(c.kitap === 'mk11' ? 'chip' : 'book')}</span>
          <div><b>${c.title}</b><small>${c.ids.length} konu · ${done} okundu</small>
            <span class="mini-bar"><i style="width:${(done / c.ids.length) * 100}%"></i></span></div>
          <span class="chev">›</span></a>`;
      }).join('')}
    </div>
    ${ready() ? `<h2>Sınıfım</h2><div class="list">${homeRow()}</div>` : ''}

    <h2>Yardımcılar</h2>
    <div class="tiles ev-dort">
      ${kutu('#/proje', 'proje', 'Proje Ödevleri', 'Tasarla, yap, teslim et', ' copper')}
      ${kutu('#/ariza', 'ariza', 'Arıza Bulma', 'Devren çalışmıyor mu?', ' copper')}
      ${kutu('#/sozluk', 'sozluk', 'Terimler Sözlüğü', `${TERIMLER.length} terim`, ' copper')}
      ${kutu('#/test', 'check', 'Kendini Dene', last ? `Son test: ${last.score} / ${last.total}` : '10 soruluk test', ' copper')}
    </div>

    <div class="ev-h"><h2>Hesaplayıcılar</h2><a href="#/hesapla">Hepsini gör ›</a></div>
    <div class="tiles ev-dort">${CALCS.slice(0, 4).map((c) => kutu(`#/hesapla/${c.id}`, c.icon, c.title, c.desc)).join('')}</div>

    <div class="tip"><b>Günün ipucu</b>${tip}</div>
    ${ready() ? '<p class="center small" style="margin-top:22px"><a href="#/ogretmen" class="muted">Öğretmen paneli</a></p>' : ''}
  `;
  drawInstall();
}

// ---- Telefona kurulum (PWA) ----
let installEvt = null;
const isStandalone = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
const isIOS = () => /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);

function drawInstall() {
  const box = $('#install');
  if (!box) return;
  if (isStandalone() || store.get('installHidden', false)) { box.innerHTML = ''; return; }
  const howTo = isIOS()
    ? 'Safari\'de alttaki <b>Paylaş</b> düğmesine (kare ve yukarı ok) dokun, sonra <b>Ana Ekrana Ekle</b>\'yi seç.'
    : 'Chrome\'da sağ üstteki <b>⋮</b> menüsüne dokun, sonra <b>Ana ekrana ekle</b> ya da <b>Uygulamayı yükle</b>\'yi seç.';
  box.innerHTML = `
    <div class="kur">
      <img src="icons/icon-192.png" alt="" width="32" height="32">
      <b>Uygulama olarak kur</b>
      ${installEvt ? '<button class="kur-b" id="installBtn">Yükle</button>' : '<button class="kur-b" id="installAc" aria-expanded="false" aria-controls="installHow">Nasıl?</button>'}
      <button class="kur-x" id="installHide" aria-label="Bu şeridi gizle">×</button>
      <p class="small" id="installHow" hidden>${howTo}</p>
    </div>`;
  $('#installAc')?.addEventListener('click', (e) => { const p = $('#installHow'); p.hidden = !p.hidden; e.currentTarget.setAttribute('aria-expanded', !p.hidden); });
  $('#installBtn')?.addEventListener('click', async () => {
    if (!installEvt) return;
    installEvt.prompt();
    const { outcome } = await installEvt.userChoice;
    installEvt = null;
    if (outcome === 'accepted') box.innerHTML = '';
    else drawInstall();
  });
  $('#installHide').addEventListener('click', () => { store.set('installHidden', true); box.innerHTML = ''; });
}

window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  installEvt = e;
  drawInstall();
});
window.addEventListener('appinstalled', () => { installEvt = null; drawInstall(); });

if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  navigator.serviceWorker.register('sw.js').catch(() => {});
}

// ---- Yönlendirme ----
function parseHash() {
  const raw = location.hash.replace(/^#\/?/, '');
  const [path, query = ''] = raw.split('?');
  const parts = path.split('/').filter(Boolean);
  const params = Object.fromEntries(new URLSearchParams(query));
  return { parts, params };
}

BIRIM_EN.forEach((x) => birimTopics(birimById(x)).forEach((t) => HAZIR.set(t, x)));
let wasPrint = false;
const pageTheme = () => { const t = store.get('theme', null); return t === 'light' || t === 'dark' ? t : matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'; };
function route() {
  const { parts, params } = parseHash();
  const [a, b] = parts;
  let tab = 'home';
  // İngilizce: açılan içeriğin çevirisi önce yüklenir
  const kb = a === 'konu' ? BIRIM_EN.filter((x) => birimTopics(birimById(x)).includes(b)) : [];
  const yuk = EN && birimYukle(a === 'konu' ? kb : a === 'uygulama' || a === 'yazdir' ? [b] : a === 'test' ? BIRIM_EN : BOLUM_EN.includes(a) ? [a] : []);
  if (yuk) { yuk.then(route); return; }
  birimSec(a === 'konu' ? (kb.includes(params.birim) ? params.birim : kb[0]) : a === 'uygulama' || a === 'yazdir' ? b : BOLUM_EN.includes(a) ? a : null);
  view.innerHTML = '';
  dilTemizle(view);
  // Kâğıt koyu temada da açık renk çizilsin
  document.body.classList.toggle('yz', a === 'yazdir');
  if (a === 'yazdir') document.documentElement.dataset.theme = 'light';
  else if (wasPrint) document.documentElement.dataset.theme = pageTheme();
  wasPrint = a === 'yazdir';

  if (!a) renderHome(view);
  else if (a === 'hesapla') { tab = 'hesapla'; b ? renderCalc(view, b) : renderCalcList(view); }
  else if (a === 'konular') { tab = 'konular'; renderTopicList(view, params); }
  else if (a === 'konu') { tab = 'konular'; renderTopic(view, b, params); }
  else if (a === 'ders') { tab = 'konular'; renderDers(view, b); }
  else if (a === 'birim') { tab = 'konular'; renderBirim(view, b); }
  else if (a === 'uygulama') { tab = 'konular'; renderUygulama(view, b, parts[2]); }
  else if (a === 'proje') { tab = 'home'; renderProje(view, params); }
  else if (a === 'yazdir') { tab = 'konular'; if (b === 'proje') mountProjeYazdir(view, parts[2]); else renderYazdir(view, b, parts[2]); }
  else if (a === 'ara') { tab = ''; renderAra(view, params); }
  else if (a === 'ariza') { tab = 'home'; renderAriza(view, params); }
  else if (a === 'sozluk') { tab = 'konular'; renderSozluk(view, params); }
  else if (a === 'test') { tab = 'test'; renderQuiz(view, params); }
  else if (a === 'sinif') renderClass(view, params);
  else if (a === 'ogretmen') renderTeacher(view, b, params);
  else renderHome(view);

  if (EN && a === 'konu' && !HAZIR.has(b)) turkceKalir($('article', view));
  if (EN && (a === 'ogretmen' || (['uygulama', 'yazdir'].includes(a) && !BIRIM_EN.includes(b) && b !== 'proje'))) turkceKalir(view, a !== 'yazdir');
  $$('.tabbar a').forEach((t) => t.classList.toggle('on', t.dataset.tab === tab));
  window.scrollTo(0, 0);
}

// Aramaya dokununca klavye açılsın: sayfa, dokunmayla aynı anda çizilir
document.addEventListener('click', (e) => {
  if (!e.target.closest('[data-ara]') || e.ctrlKey || e.metaKey || e.shiftKey) return;
  e.preventDefault();
  if (parseHash().parts[0] === 'ara') { $('#araQ')?.focus(); return; }
  history.pushState(null, '', '#/ara');
  route();
});
window.addEventListener('hashchange', route);
if (EN) dilYukle().then(() => { dilBaslat(); route(); }); else route();
$('#dilBtn').addEventListener('click', dilDegis);
$('#dilBtn').textContent = EN ? 'TR' : 'EN';

// ---- Tema ----
$('#themeBtn').addEventListener('click', () => {
  const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
  document.documentElement.dataset.theme = next;
  store.set('theme', next);
  $('meta[name="theme-color"]').content = next === 'dark' ? '#0e1412' : '#13865a';
});
