// Uygulama kabuğu: yönlendirme (#/...), ana sayfa, tema
import { $, $$, store, icon } from './util.js';
import { CALCS, renderCalcList, renderCalc } from './calc.js';
import { TOPICS, renderTopicList, renderTopic } from './topics.js';
import { renderQuiz } from './quiz.js';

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

  el.innerHTML = `
    <section class="card hero fade-in">
      <h1>Merhaba! ⚡</h1>
      <p>Hesapla, öğren, kendini dene. Elektronik dersinin cep yardımcısı.</p>
    </section>

    <h2>Hesaplayıcılar</h2>
    <div class="tiles">
      ${CALCS.map((c) => `
        <a class="tile" href="#/hesapla/${c.id}">
          <span class="ico">${icon(c.icon)}</span>
          <b>${c.title}</b><span>${c.desc}</span>
        </a>`).join('')}
    </div>

    <div class="tiles">
      <a class="tile copper" href="#/konular">
        <span class="ico">${icon('book')}</span>
        <b>Konu Anlatımları</b><span>${read.length} / ${TOPICS.length} konu okundu</span>
      </a>
      <a class="tile copper" href="#/test">
        <span class="ico">${icon('check')}</span>
        <b>Kendini Dene</b><span>${last ? `Son test: ${last.score} / ${last.total}` : '10 soruluk mini test'}</span>
      </a>
    </div>

    <div class="tip"><b>Günün ipucu</b>${tip}</div>
  `;
}

// ---- Yönlendirme ----
function parseHash() {
  const raw = location.hash.replace(/^#\/?/, '');
  const [path, query = ''] = raw.split('?');
  const parts = path.split('/').filter(Boolean);
  const params = Object.fromEntries(new URLSearchParams(query));
  return { parts, params };
}

function route() {
  const { parts, params } = parseHash();
  const [a, b] = parts;
  let tab = 'home';
  view.innerHTML = '';

  if (!a) renderHome(view);
  else if (a === 'hesapla') { tab = 'hesapla'; b ? renderCalc(view, b) : renderCalcList(view); }
  else if (a === 'konular') { tab = 'konular'; renderTopicList(view); }
  else if (a === 'konu') { tab = 'konular'; renderTopic(view, b); }
  else if (a === 'test') { tab = 'test'; renderQuiz(view, params); }
  else renderHome(view);

  $$('.tabbar a').forEach((t) => t.classList.toggle('on', t.dataset.tab === tab));
  window.scrollTo(0, 0);
}

window.addEventListener('hashchange', route);
route();

// ---- Tema ----
$('#themeBtn').addEventListener('click', () => {
  const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
  document.documentElement.dataset.theme = next;
  store.set('theme', next);
  $('meta[name="theme-color"]').content = next === 'dark' ? '#0e1412' : '#13865a';
});
