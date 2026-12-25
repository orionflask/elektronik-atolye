// Terimler sözlüğü sayfası (#/sozluk, #/sozluk?q=diyot)
import { $, $$, esc, icon } from './util.js';
import { TERIMLER, enAd } from './sozluk-veri.js';
import { EN, cevir } from './dil.js';
import { TOPICS, courseOf } from './topics.js';
import { kelimeler, sade } from './arama.js';

const DIL = EN ? 'en' : 'tr', harf = (t) => t[0][0].toLocaleUpperCase(DIL);
const sirala = (l) => [...l].sort((a, b) => a[0].localeCompare(b[0], DIL));

export function renderSozluk(el, params) {
  let sec = '';
  // İngilizce sürümde başlık İngilizce, altında Türkçesi; sıralama ve harfler İngilizceye göre
  const SIRALI = sirala(EN ? TERIMLER.map(([ad, en, tanim, kid, b, es]) => [enAd(ad, en), ad, cevir(tanim), kid, b, `${en} ${es || ''}`]) : TERIMLER);
  const HARFLER = [...new Set(SIRALI.map(harf))];
  el.innerHTML = `
    <a class="back" href="#/konular">← Konular</a>
    <h1 class="page-title">Terimler Sözlüğü</h1>
    <p class="page-sub">${TERIMLER.length} terim. Kısa tanım, İngilizcesi ve anlatıldığı konu.</p>
    <label class="ar-kutu">${icon('ara')}<input id="szQ" type="search" enterkeyhint="search" autocomplete="off" autocapitalize="off" spellcheck="false" maxlength="40" placeholder="Terim ara" aria-label="Sözlükte ara" value="${esc(params.q || '')}"></label>
    <div class="chips sz-harf">${['', ...HARFLER].map((h) => `<button class="chip" data-h="${h}" aria-pressed="false">${h || 'Hepsi'}</button>`).join('')}</div>
    <div id="szL" aria-live="polite"></div>`;
  const giris = $('#szQ', el), liste = $('#szL', el);
  const kart = ([ad, en, tanim, kid, bolum]) => {
    const t = TOPICS.find((x) => x.id === kid);
    return `<div class="sz-t"><h3${EN ? ' data-tr' : ''}>${ad}</h3>${sade(en) === sade(ad) ? '' : `<p class="sz-en" ${EN ? 'lang="tr" data-tr' : 'lang="en"'}>${en}</p>`}<p>${tanim}</p>
      <a href="#/konu/${kid}${bolum ? `?bolum=${bolum}` : ''}">${t.title} <span class="muted">· ${courseOf(kid).short}</span></a></div>`;
  };
  const ciz = () => {
    const ks = kelimeler(giris.value);
    $$('.sz-harf .chip', el).forEach((b) => { const on = !ks.length && b.dataset.h === sec; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
    let s = SIRALI;
    if (ks.length) {
      // Önce adı uyanlar, sonra İngilizcesi ya da tanımı uyanlar
      const uyan = (metin, tam) => { const w = kelimeler(metin); return ks.every((k) => w.some((x) => (tam && k.length < 4 ? x === k : x.startsWith(k)))); };
      const ad = s.filter((t) => uyan(t[0])), tam = ks.join(' ');
      const bas = (t) => { const w = kelimeler(t[0].replace(/ \(.*/, '')); return w.join(' ') === tam ? 0 : w[0].startsWith(ks[0]) ? 1 : 2; };
      s = [...ad.sort((a, b) => bas(a) - bas(b)), ...s.filter((t) => !ad.includes(t) && uyan(`${t[0]} ${t[1]} ${t[5] || ''}`)), ...s.filter((t) => !uyan(`${t[0]} ${t[1]} ${t[5] || ''}`) && uyan(t[2], true))];
    } else if (sec) s = s.filter((t) => harf(t) === sec);
    if (!s.length) {
      liste.innerHTML = `<div class="note"><b>Bu terim sözlükte yok</b><span>Konularda geçiyor olabilir. <a href="#/ara?q=${encodeURIComponent(giris.value.trim())}">Bütün sitede ara</a></span></div>`;
      return;
    }
    let h = '';
    liste.innerHTML = s.map((t) => {
      const bas = !ks.length && harf(t) !== h ? `${h ? '</div>' : ''}<h2 class="sz-b">${h = harf(t)}</h2><div class="card">` : '';
      return bas + kart(t);
    }).join('') + (ks.length ? '' : '</div>');
    if (ks.length) liste.innerHTML = `<div class="card">${liste.innerHTML}</div>`;
  };
  giris.addEventListener('input', () => {
    const q = giris.value.trim();
    history.replaceState(null, '', q ? `#/sozluk?q=${encodeURIComponent(q)}` : '#/sozluk'); // geri dönünce arama yerinde kalsın
    ciz();
  });
  giris.addEventListener('keydown', (e) => { if (e.key === 'Enter') giris.blur(); });
  $('.sz-harf', el).addEventListener('click', (e) => {
    const b = e.target.closest('[data-h]'); if (!b) return;
    sec = b.dataset.h;
    if (giris.value) { giris.value = ''; history.replaceState(null, '', '#/sozluk'); }
    ciz();
  });
  ciz();
}
