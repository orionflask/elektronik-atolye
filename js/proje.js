// Proje ödevleri: liste (#/proje), proje sayfası (#/proje?p=su) ve yazdırılabilir proje kâğıdı (#/yazdir/proje/su)
import { $, $$, store, esc, icon } from './util.js';
import { PROJELER, TURLER } from './proje-veri.js';
import { TOPICS } from './topics.js';
import { svg, label, zigH } from './topics-b6.js';
import { nokta, gnd, kutu } from './ariza.js';

export const projeById = (id) => PROJELER.find((p) => p.id === id);
const ZOR = ['', 'Kolay', 'Orta', 'Zor'];
const kayit = (p) => store.get('proje_' + p.id, {});
const isaretler = (p) => [...p.ist.map((_, i) => 'i' + i), ...p.plan.map((_, i) => 'p' + i), ...TURLER[p.tur].tes.map((_, i) => 't' + i)];
const biten = (p) => { const k = kayit(p); return isaretler(p).filter((x) => k[x]).length; };

/* ---------- Şemalar ---------- */
const zigV = (x, y) => `M${x} ${y}l-8 5 16 10 -16 10 16 10 -16 10 16 10 -8 5`;
const led = (x, y) => `<path d="M${x - 12} ${y}h24l-12 21z"/><path d="M${x - 12} ${y + 22}h24"/><path d="M${x + 17} ${y + 4}l10 -8m-6 0h6v6M${x + 19} ${y + 15}l10 -8m-6 0h6v6" stroke-width="1.8"/>`;
const pil = (x, y, v) => `<path d="M${x - 16} ${y}h32M${x - 8} ${y + 12}h16" stroke-width="3"/>${label(x - 22, y - 5, '+', 15)}${label(x + 20, y + 12, v, 14, 'start')}`;
const elko = (x, y, ad, deger) => `<path d="M${x - 14} ${y}h28" stroke-width="3"/><path d="M${x - 14} ${y + 13}q14 -9 28 0" stroke-width="3"/>${label(x - 19, y - 4, '+', 13)}${label(x + 19, y + 4, ad, 13, 'start')}${label(x + 19, y + 19, deger, 12, 'start')}`;
const SEMA = {
  kopukluk: () => svg('0 6 350 192', `<path d="M34 98V46H76M136 46H296V52M296 141V174H34V110M206 46V86M206 122V174"/>${pil(34, 98, '9 V')}
    ${nokta(76, 46)}${nokta(136, 46)}${label(76, 30, 'Kırmızı prob', 13)}${label(148, 72, 'Siyah prob', 13)}
    ${nokta(206, 46)}${nokta(206, 174)}${kutu(174, 86, 64, 36, 'Buzzer')}${label(196, 80, '+', 14)}
    <path d="${zigV(296, 52)}M296 112V118"/>${label(284, 88, '470 Ω', 13, 'end')}${led(296, 118)}${label(278, 136, 'LED', 13, 'end')}`, ' role="img" aria-label="9 voltluk pilin artısı kırmızı proba gider. Siyah prob, paralel bağlı buzzer ile 470 ohm dirençli LED üzerinden pilin eksisine döner"'),
  su: () => svg('0 0 350 250', `<path d="M40 60V20H296V26M222 20V52M222 86V138M40 92V166H62M122 166H196M196 148V184M196 158L222 144V138M196 174L222 188V226M296 119V130H222M150 226H222"/>
    <path d="M222 188l-11 -1l5 -8z" fill="currentColor"/><circle cx="209" cy="166" r="28"/>
    ${nokta(40, 60)}${nokta(40, 92)}<ellipse cx="40" cy="76" rx="17" ry="30" stroke="#3a8bd0" stroke-dasharray="4 5"/>${label(64, 74, 'Problar', 13, 'start')}${label(64, 90, '(su)', 13, 'start')}
    <path d="${zigH(62, 166)}"/>${label(92, 148, '1 kΩ', 13)}${nokta(150, 166)}<path d="${zigV(150, 166)}"/>${label(138, 206, '100 kΩ', 13, 'end')}
    ${nokta(222, 20)}${kutu(190, 52, 64, 34, 'Buzzer')}${label(212, 46, '+', 14)}${nokta(222, 130)}
    <path d="${zigV(296, 26)}M296 86V96"/>${label(312, 60, '1 kΩ', 13, 'start')}${led(296, 96)}${label(278, 114, 'LED', 13, 'end')}${label(246, 172, 'BC547', 13, 'start')}
    ${label(120, 14, '+9 V', 14)}${gnd(222, 226)}`, ' role="img" aria-label="Artı 9 volttan gelen akım, su değince iki probdan ve 1 kilo ohm dirençten BC547 transistörün beyzine gider. Kollektörde buzzer ile dirençli LED paralel bağlıdır. Beyz ile toprak arasında 100 kilo ohm direnç vardır"'),
  kaynak: () => svg('0 4 372 222', `<path d="M20 50H44M66 50H128M204 50H352M94 50V112M94 125V196M166 74V126M232 116V126H166M166 186V196M312 50V112M312 125V196M20 196H352"/>
    ${nokta(20, 50)}${nokta(20, 196)}${label(14, 36, '+12 V', 13, 'start')}${label(14, 186, '0 V', 13, 'start')}
    <path d="M44 39V61L65 50Z"/><path d="M66 39V61"/>${label(58, 82, '1N4007', 12)}
    ${nokta(94, 50)}${nokta(94, 196)}${elko(94, 112, 'C1', '100 µF')}
    ${kutu(128, 26, 76, 48, 'LM317')}${nokta(232, 50)}<path d="M232 50V56"/><path d="${zigV(232, 56)}"/>${label(246, 82, 'R1', 12, 'start')}${label(246, 98, '220 Ω', 12, 'start')}
    ${nokta(166, 126)}<path d="${zigV(166, 126)}"/><path d="M200 156H178M184 151l-7 5l7 5M200 156V192H166" /><path d="M166 192V196"/>${label(206, 154, 'R2', 12, 'start')}${label(206, 170, '1 kΩ pot', 12, 'start')}
    ${nokta(312, 50)}${nokta(312, 196)}${elko(312, 112, 'C2', '10 µF')}${nokta(352, 50)}${nokta(352, 196)}${label(352, 36, 'Çıkış', 13)}${label(340, 68, '+', 15)}${label(340, 188, '−', 15)}${gnd(130, 196)}`, ' role="img" aria-label="12 volt giriş, 1N4007 diyot ve C1 100 mikrofarad üzerinden LM317 girişine gider. Çıkış ile ayar ucu arasında 220 ohm, ayar ucu ile 0 volt arasında 1 kilo ohm pot vardır. Çıkışta C2 10 mikrofarad bulunur"'),
};

/* ---------- Ortak parçalar ---------- */
const tablo = (sinif, bas, satirlar) => `<table class="${sinif}"><tr>${bas.map((x) => `<th>${x}</th>`).join('')}</tr>${satirlar.map((r) => `<tr>${r.map((x) => `<td>${x}</td>`).join('')}</tr>`).join('')}</table>`;
const pinler = (p, sinif) => tablo(sinif, ['Eleman', 'Uno pini', 'Not'], p.bag.map(([a, b, c]) => [a, `<b>${b}</b>`, c]));

/* ---------- Liste ve proje sayfası ---------- */
export function renderProje(el, params) {
  const p = projeById(params.p);
  if (p) sayfa(el, p); else liste(el);
}

function liste(el) {
  const grup = (s) => `<h2 class="unit-title">${s}. sınıf</h2><div class="list">${PROJELER.filter((p) => p.s === s).map((p) => {
    const n = biten(p);
    return `<a class="row-link" href="#/proje?p=${p.id}"><span class="ico${s === 9 ? '' : ' copper'}">${icon(p.tur === 'ard' ? 'chip' : 'proje')}</span><div><b>${p.ad}</b><small>${p.alt}<br>${ZOR[p.zor]} · ${p.hafta} hafta · ${p.kisi}${n ? ` · <span class="ar-bol">${n} / ${isaretler(p).length} tamam</span>` : ''}</small></div><span class="chev">›</span></a>`;
  }).join('')}</div>`;
  el.innerHTML = `
    <a class="back" href="#/">← Ana sayfa</a>
    <h1 class="page-title">Proje Ödevleri</h1>
    <p class="page-sub">Projeni seç, istenenleri oku, adım adım yap.</p>
    ${grup(9)}${grup(11)}`;
}

const TABS = [['is', 'İstenen'], ['yap', 'Yap'], ['den', 'Dene'], ['tes', 'Teslim']];
function sayfa(el, p) {
  const T = TURLER[p.tur], k = kayit(p);
  const kutular = (on, l) => `<div class="fy-chk">${l.map((x, i) => `<label><input type="checkbox" data-c="${on}${i}" ${k[on + i] ? 'checked' : ''}><span>${x}</span></label>`).join('')}</div>`;
  const ic = {
    is: `<p>${p.amac}</p><p class="small muted">${ZOR[p.zor]} · ${p.hafta} hafta · ${p.kisi}</p>
      <h2>Proje şunları yapmalı</h2>${kutular('i', p.ist)}
      <div class="note"><b>Daha ileri</b><span>${p.gel}</span></div>`,
    yap: `${p.uyar ? `<div class="warn"><b>Dikkat</b><span>${p.uyar}</span></div>` : ''}
      <h2>Malzeme</h2><ul class="pj-malz">${p.malz.map((x) => `<li>${x}</li>`).join('')}</ul>
      ${p.sema ? `<h2>Devre şeması</h2><div class="figure pj-sema">${SEMA[p.sema]()}</div>` : ''}
      ${p.bag ? `<h2>Bağlantılar</h2>${pinler(p, 'tbl')}<p class="small muted">Program sana ait: iş planını izle, takıldığın yerde aşağıdaki konulara bak.</p>` : ''}
      ${p.kendi ? `<div class="tip"><b>Tasarım senin</b><span>${p.kendi}</span></div>` : ''}
      <h2>İş planı</h2>${kutular('p', p.plan.map(([h, t]) => `<b>${h}. hafta:</b> ${t}`))}
      <h2>Yardım alacağın konular</h2><div class="list">${p.yar.map(([id, b]) => `<a class="row-link" href="#/konu/${id}?bolum=${b}"><div><b>${TOPICS.find((t) => t.id === id).title}</b></div><span class="chev">›</span></a>`).join('')}</div>`,
    den: `<p>Her denemeyi yap, sonucu rapora yaz.</p>${tablo('tbl', ['Ne yap?', 'Ne olmalı?'], p.den)}
      ${p.tur === 'dev' || p.tur === 'ard' ? '<p>Çalışmıyorsa <a href="#/ariza">Arıza Bulma</a> sayfasındaki listeyi izle.</p>' : ''}`,
    tes: `<h2>Ne teslim edeceksin?</h2>${kutular('t', T.tes)}
      <h2>Puanlama</h2>${tablo('tbl', ['Ölçüt', 'Puan'], [...T.puan, ['<b>Toplam</b>', '<b>100</b>']])}
      <a class="btn block" href="#/yazdir/proje/${p.id}">Proje kâğıdını yazdır</a>`,
  };
  el.innerHTML = `<a class="back" href="#/proje">← Proje Ödevleri</a>
    <article class="card pj"><p class="az-no">${p.s}. sınıf projesi</p><h1>${p.ad}</h1>
      <div class="seg bb-tabs dy-tabs" role="tablist" aria-label="Sayfa bölümleri">${TABS.map(([t, a]) => `<button role="tab" data-t="${t}">${a}</button>`).join('')}</div>
      ${TABS.map(([t]) => `<section data-p="${t}">${ic[t]}</section>`).join('')}</article>
    <button class="bb-next"></button>`;
  const next = $('.bb-next', el);
  const git = (t) => {
    $$('[data-t]', el).forEach((b) => { const on = b.dataset.t === t; b.classList.toggle('on', on); b.setAttribute('aria-selected', on); });
    $$('section[data-p]', el).forEach((s) => { s.hidden = s.dataset.p !== t; });
    const n = TABS[TABS.findIndex(([x]) => x === t) + 1];
    next.hidden = !n;
    if (n) { next.dataset.n = n[0]; next.innerHTML = `<span><small>Sıradaki bölüm</small><b>${n[1]}</b></span><i>›</i>`; }
  };
  $('.bb-tabs', el).addEventListener('click', (e) => { const b = e.target.closest('[data-t]'); if (b) git(b.dataset.t); });
  next.addEventListener('click', () => { git(next.dataset.n); scrollTo(0, 0); });
  el.firstElementChild.nextElementSibling.addEventListener('change', (e) => {
    const c = e.target.dataset.c; if (!c) return;
    const y = kayit(p); if (e.target.checked) y[c] = 1; else delete y[c];
    store.set('proje_' + p.id, y);
  });
  git('is');
}

/* ---------- Yazdırılabilir proje kâğıdı ---------- */
export function mountProjeYazdir(el, id) {
  const p = projeById(id);
  if (!p) { location.replace('#/proje'); return; }
  const T = TURLER[p.tur], ul = (l) => `<ul class="yz-kutu">${l.map((x) => `<li>${x}</li>`).join('')}</ul>`;
  el.innerHTML = `
    <div class="yz-ayar"><a class="back" href="#/proje?p=${p.id}">← Projeye dön</a>
      <div class="card"><h1>Proje kâğıdını yazdır</h1>
        <label class="field"><span class="lbl">Okulun adı (istersen)</span><span class="ui"><input id="yzOkul" type="text" maxlength="90" autocomplete="off" value="${esc(store.get('foy_okul', ''))}"></span></label>
        <label class="field"><span class="lbl">Teslim tarihi (istersen)</span><span class="ui"><input id="yzTarih" type="date"></span></label>
        <button class="btn block" data-a="yaz">Yazdır</button>
        <p class="small muted">Yazdırma penceresinde kâğıdı <b>A4</b> ve <b>dikey</b> seç. “PDF olarak kaydet” de seçebilirsin.</p></div></div>
    <article class="yz-kagit" aria-label="Proje kâğıdının önizlemesi"></article>`;
  const ciz = () => {
    const okul = store.get('foy_okul', ''), d = $('#yzTarih', el).value.split('-').reverse().join('.');
    $('.yz-kagit', el).innerHTML = `
      <header>${okul ? `<p class="yz-okul">${esc(okul)}</p>` : ''}<p class="yz-ust">${p.s}. Sınıf · Proje Ödevi</p><h1>${p.ad}</h1></header>
      <table class="yz-kim"><tr><td>Adı Soyadı:</td><td>Sınıfı ve No:</td><td>Veriliş tarihi:</td><td>Teslim tarihi:${d ? ` <b>${d}</b>` : ''}</td></tr></table>
      <p><b>Amaç:</b> ${p.amac}</p><p><b>Süre:</b> ${p.hafta} hafta · ${p.kisi}</p>
      ${p.uyar ? `<div class="yz-guv"><b>Dikkat:</b> ${p.uyar}</div>` : ''}
      <h2>Proje şunları yapmalı</h2>${ul(p.ist)}
      <p><b>Malzemeler:</b> ${p.malz.join(' · ')}</p>
      ${p.sema ? `<div class="pj-blok"><h2>Devre şeması</h2><div class="yz-sekil pj-yz">${SEMA[p.sema]()}</div></div>` : ''}
      ${p.bag ? `<div class="pj-blok"><h2>Bağlantılar</h2>${pinler(p, 'yz-puan pj-t')}</div>` : ''}
      ${p.kendi ? `<p><b>Tasarım senin:</b> ${p.kendi}</p>` : ''}
      <div class="pj-blok"><h2>İş planı</h2>${ul(p.plan.map(([h, t]) => `<b>${h}. hafta:</b> ${t}`))}</div>
      <div class="pj-blok"><h2>Denemeler</h2>${tablo('yz-puan pj-t', ['Ne yap?', 'Ne olmalı?', 'Ne oldu?'], p.den.map((x) => [...x, '']))}</div>
      <div class="pj-blok"><h2>Teslim edilecekler</h2>${ul(T.tes)}</div>
      <div class="pj-blok"><h2>Puanlama</h2>${tablo('yz-puan pj-t pj-p', ['Ölçüt', 'En çok', 'Aldığı'], [...T.puan.map(([a, b]) => [a, b, '']), ['<b>Toplam</b>', '<b>100</b>', '']])}</div>`;
  };
  $('#yzOkul', el).addEventListener('input', (e) => { store.set('foy_okul', e.target.value.trim()); ciz(); });
  $('#yzTarih', el).addEventListener('change', ciz);
  $('[data-a=yaz]', el).addEventListener('click', () => window.print());
  ciz();
}
