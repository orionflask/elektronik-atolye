// Ders kitabı bölümü: ders sayfası, öğrenme birimi sayfası, uygulama föyleri
import { store } from './util.js';
import { TOPICS, COURSES } from './topics.js';
import { CALCS } from './calc.js';
import { kitapById, kitapOf, birimById, birimTopics, testTopics } from './kitap.js';
import { uygOf, foyKayit, mountFoy } from './foy.js';
import { mountYazdir } from './foy-yaz.js';

const topic = (id) => TOPICS.find((t) => t.id === id);

/* ===================== Ders sayfası ===================== */
export function renderDers(el, kid) {
  const KITAP = kitapById(kid);
  const read = store.get('readTopics', []);
  el.innerHTML = `
    <a class="back" href="#/">← Ana sayfa</a>
    <div class="card course-head">
      <div class="eyebrow">${KITAP.sinif} · ${KITAP.alan}</div>
      <h1 style="margin:.2em 0">${KITAP.title}</h1>
      <p class="small muted" style="margin:0">Ders kitabındaki öğrenme birimleri, kitaptaki sırayla. Birimler hazırlandıkça açılır.</p>
    </div>
    <div class="list">
      ${KITAP.birimler.map((b) => {
        if (!b.id) return `<div class="row-link off"><span class="num">${b.no}</span><div><b>${b.title}</b><small>Hazırlanıyor</small></div></div>`;
        const ids = birimTopics(b);
        const done = ids.filter((id) => read.includes(id)).length;
        return `<a class="row-link" href="#/birim/${b.id}"><span class="num">${b.no}</span>
          <div><b>${b.title}</b><small>${ids.length} konu · ${b.uygulamalar.length ? `${b.uygulamalar.length} uygulama · ` : ''}${done} okundu</small>
          <span class="mini-bar"><i style="width:${(done / ids.length) * 100}%"></i></span></div><span class="chev">›</span></a>`;
      }).join('')}
    </div>
    <p style="margin-top:16px"><a class="btn ghost block" href="#/test?ders=${COURSES.find((c) => c.kitap === KITAP.id).id}">Dersin tamamından test çöz</a></p>`;
}

/* ===================== Öğrenme birimi sayfası ===================== */
export function renderBirim(el, id) {
  const b = birimById(id);
  if (!b) { renderDers(el); return; }
  const read = store.get('readTopics', []);
  const ids = birimTopics(b);
  const done = ids.filter((x) => read.includes(x)).length;
  const best = store.get('quizBest', {})['birim:' + b.id];
  el.innerHTML = `
    <a class="back" href="#/ders/${kitapOf(b).id}">← ${kitapOf(b).sinif} ${kitapOf(b).title}</a>
    <div class="card course-head">
      <div class="eyebrow">${b.no}. Öğrenme Birimi</div>
      <h1 style="margin:.2em 0">${b.title}</h1>
      <details class="st"><summary class="small"><span style="flex:1">Bu birimde neler öğreneceksin?</span><span class="chev">›</span></summary>
        <ul class="small" style="margin:.5em 0 0">${b.hedefler.map((h) => `<li>${h}</li>`).join('')}</ul></details>
      <div class="progress" style="margin:10px 0 4px"><i style="width:${(done / ids.length) * 100}%"></i></div>
      <div class="small muted">${done} / ${ids.length} konu okundu${best != null ? ` · Birim testinde en iyi: %${best}` : ''}</div>
    </div>
    ${b.bolumler.map((s) => `
      <h2 class="unit-title"><span>${s.no}</span>${s.title}</h2>
      <div class="list">
        ${s.konular.map((tid) => {
          const t = topic(tid);
          return `<a class="row-link" href="#/konu/${t.id}?birim=${b.id}"><span class="num">${s.ek ? '+' : s.no.replace(/\d+\./g, '')}</span>
            <div><b>${t.title}</b><small>${t.short}</small></div>
            ${read.includes(t.id) ? '<span class="badge">Okundu</span>' : '<span class="chev">›</span>'}</a>`;
        }).join('')}
        ${(s.bekle || []).map((x) => `<div class="row-link off"><span class="num">${s.no.replace(/\d+\./g, '')}</span><div><b>${x}</b><small>Hazırlanıyor</small></div></div>`).join('')}
      </div>
      ${s.araclar ? `<div class="chips" style="margin:8px 0 0">${s.araclar.map((cid) => {
        const c = CALCS.find((x) => x.id === cid);
        return `<a class="chip" href="#/hesapla/${c.id}">Hesapla: ${c.title}</a>`;
      }).join('')}</div>` : ''}`).join('')}
    ${b.uygulamalar.length ? `<h2 class="unit-title"><span>Atölye</span>Uygulamalar</h2>
    <p class="small muted" style="margin-top:-4px">Atölyede yap, sonucu yaz. Site beklenen değerle karşılaştırır.</p>
    <div class="list">
      ${b.uygulamalar.map((n) => {
        const u = uygOf(b.id, n);
        const saved = foyKayit(b.id, n);
        const filled = saved && Object.entries(saved).some(([k, v]) => k.startsWith('m_') && v !== '');
        return `<a class="row-link" href="#/uygulama/${b.id}/${n}"><span class="num copper">U${n}</span>
          <div><b>${u.title}</b><small>${u.short}</small></div>
          ${filled ? '<span class="badge">Dolduruldu</span>' : '<span class="chev">›</span>'}</a>`;
      }).join('')}
    </div>` : ''}
    ${b.uygulamalar.length && !b.testYok ? `<h2 class="unit-title"><span>Sınav</span>Birim testi</h2>
    <div class="card">
      <p style="margin-top:0">Her konudan en az bir soru, toplam <b>${Math.max(15, testTopics(b).length)} soru</b>. Sonunda hangi konuya dönmen gerektiğini görürsün.</p>
      <a class="btn block" href="#/test?birim=${b.id}">Birim testini çöz</a>
    </div>` : ''}`;
}

/* ===================== Uygulama föyleri ===================== */
export function renderUygulama(el, bid, n) {
  const b = birimById(bid);
  if (!b || !uygOf(b.id, n) || !b.uygulamalar.includes(+n)) { renderDers(el); return; }
  mountFoy(el, bid, n);
}
export function renderYazdir(el, bid, n) {
  const b = birimById(bid);
  if (!b || !uygOf(b.id, n) || !b.uygulamalar.includes(+n)) { renderDers(el); return; }
  mountYazdir(el, bid, n);
}
