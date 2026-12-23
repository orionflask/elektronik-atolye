// Öğretmen paneli: giriş, sınıflar, öğrenciler, ödevler, konu analizi, sonuçlar
import { PROJELER } from './proje-veri.js';
import { $, $$, esc } from './util.js';
import { KITAPLAR } from './kitap.js';
import { TOPICS, COURSES } from './topics.js';
import { ready, teacher, signIn, signOut, db } from './supa.js';
import { topicName, fmtDate } from './sinif.js';

const pct = (d, t) => Math.round((100 * d) / t);
const avg = (rows) => (rows.length ? Math.round(rows.reduce((a, r) => a + pct(r.dogru, r.toplam), 0) / rows.length) : null);
const joinLink = (kod) => location.origin + location.pathname + '#/sinif?kod=' + kod;
const shortDate = (d) => new Date(d).toLocaleDateString('tr-TR', { day: 'numeric', month: 'short' });

function fail(el, e) {
  if (e.code === 'GIRIS_GEREK') { loginForm(el, e.message); return; }
  el.insertAdjacentHTML('afterbegin', `<div class="warn small">${esc(e.message)}</div>`);
}

export function renderTeacher(el, id, params = {}) {
  if (!ready()) {
    el.innerHTML = '<h1 class="page-title">Öğretmen Paneli</h1><div class="note">Veritabanı bağlantısı henüz ayarlanmadı.</div>';
    return;
  }
  if (!teacher()) { loginForm(el); return; }
  if (id && /^[0-9a-f-]{36}$/.test(id)) classPage(el, id, params.t || 'ogrenci');
  else classList(el);
}

/* ---------------- Giriş ---------------- */
function loginForm(el, msg = '') {
  el.innerHTML = `
    <h1 class="page-title">Öğretmen Girişi</h1>
    <p class="page-sub">Sınıflarınızı, ödevleri ve öğrenci sonuçlarını buradan yönetirsiniz.</p>
    <form class="card" id="liF">
      <label class="field"><span class="lbl">E-posta</span><input type="email" id="liE" autocomplete="username" required></label>
      <label class="field"><span class="lbl">Şifre</span><input type="password" id="liP" autocomplete="current-password" required></label>
      <div id="liErr">${msg ? `<div class="warn small">${esc(msg)}</div>` : ''}</div>
      <button class="btn block" id="liB">Giriş yap</button>
    </form>
    <p class="small muted">Öğretmen hesapları yalnızca site yöneticisi tarafından açılır.</p>`;
  $('#liF', el).addEventListener('submit', async (ev) => {
    ev.preventDefault();
    const b = $('#liB', el);
    b.disabled = true; b.textContent = 'Giriş yapılıyor…';
    try {
      await signIn($('#liE', el).value.trim(), $('#liP', el).value);
      renderTeacher(el, null);
    } catch (e) {
      $('#liErr', el).innerHTML = `<div class="warn small">${esc(e.message)}</div>`;
      b.disabled = false; b.textContent = 'Giriş yap';
    }
  });
}

/* ---------------- Sınıf listesi ---------------- */
async function classList(el) {
  el.innerHTML = `
    <h1 class="page-title">Sınıflarım</h1>
    <p class="page-sub">${esc(teacher().email || '')} · <a href="#/ogretmen" id="out">Çıkış yap</a></p>
    <div id="cl"><p class="muted">Yükleniyor…</p></div>
    <form class="card" id="newC" style="margin-top:16px">
      <label class="field"><span class="lbl">Yeni sınıf</span>
        <div class="ui"><input type="text" id="ncAd" maxlength="40" placeholder="Örn. 10-A Elektronik" required><button class="btn" style="flex:none">Ekle</button></div></label>
    </form>`;
  $('#out', el).addEventListener('click', (ev) => { ev.preventDefault(); signOut(); loginForm(el); });
  $('#newC', el).addEventListener('submit', async (ev) => {
    ev.preventDefault();
    try {
      const [c] = await db('siniflar', { method: 'POST', body: { ad: $('#ncAd', el).value.trim() } });
      location.hash = '#/ogretmen/' + c.id;
    } catch (e) { fail(el, e); }
  });
  try {
    const rows = await db('siniflar?select=id,ad,kod,acik,ogrenciler(count)&order=olusturma');
    $('#cl', el).innerHTML = rows.length ? `<div class="list">${rows.map((c) => `
      <a class="row-link" href="#/ogretmen/${c.id}">
        <span class="num">${c.ogrenciler[0]?.count ?? 0}</span>
        <div><b>${esc(c.ad)}</b><small>Kod: <b style="display:inline;letter-spacing:.08em">${c.kod}</b>${c.acik ? '' : ' · katılıma kapalı'}</small></div>
        <span class="chev">›</span></a>`).join('')}</div>`
      : '<div class="note small"><b>Henüz sınıfınız yok</b>Aşağıdan ilk sınıfınızı ekleyin. Size bir kod verilir; öğrenciler bu kodla katılır.</div>';
  } catch (e) { fail(el, e); }
}

/* ---------------- Sınıf sayfası ---------------- */
const TABS = [['ogrenci', 'Öğrenciler'], ['odev', 'Ödevler'], ['konu', 'Konular'], ['sonuc', 'Sonuçlar']];

async function classPage(el, id, tab) {
  el.innerHTML = '<a class="back" href="#/ogretmen">← Sınıflarım</a><p class="muted">Yükleniyor…</p>';
  let c, students, hws, results;
  try {
    [[c], students, hws, results] = await Promise.all([
      db(`siniflar?id=eq.${id}&select=*`),
      db(`ogrenciler?sinif_id=eq.${id}&select=id,numara,ad_soyad,anahtar_ozet,olusturma&order=numara`),
      db(`odevler?sinif_id=eq.${id}&select=*&order=olusturma.desc`),
      db(`sonuclar?sinif_id=eq.${id}&select=id,ogrenci_id,odev_id,konu,dogru,toplam,olusturma&order=olusturma.desc&limit=5000`),
    ]);
  } catch (e) { fail(el, e); return; }
  if (!c) { el.innerHTML = '<a class="back" href="#/ogretmen">← Sınıflarım</a><div class="warn">Sınıf bulunamadı.</div>'; return; }
  const byStudent = Object.fromEntries(students.map((s) => [s.id, s]));
  const reload = (t = tab) => classPage(el, id, t);

  el.innerHTML = `
    <a class="back" href="#/ogretmen">← Sınıflarım</a>
    <h1 class="page-title">${esc(c.ad)}</h1>
    <div class="card share">
      <div class="small muted">Sınıf kodu</div>
      <div class="class-code">${c.kod}</div>
      <div class="btn-row">
        <button class="btn" id="cpLink">Katılım bağlantısını kopyala</button>
        <button class="btn ghost" id="shLink">Paylaş</button>
      </div>
      <label class="check small"><input type="checkbox" id="open" ${c.acik ? 'checked' : ''}> Yeni öğrenci katılabilsin</label>
    </div>
    <div class="seg" id="tabs">${TABS.map(([k, t]) => `<button data-t="${k}" class="${k === tab ? 'on' : ''}">${t}</button>`).join('')}</div>
    <div id="tc"></div>
    <details class="danger-zone"><summary>Sınıf ayarları</summary>
      <div class="ui" style="margin:10px 0"><input type="text" id="rnAd" maxlength="40" value="${esc(c.ad)}"><button class="btn ghost" id="rnB" style="flex:none">Adı değiştir</button></div>
      <button class="btn ghost block danger" id="delC">Sınıfı sil (öğrenciler ve sonuçlar da silinir)</button>
    </details>`;

  $('#cpLink', el).addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(joinLink(c.kod)); $('#cpLink', el).textContent = '✓ Kopyalandı'; }
    catch { prompt('Bağlantıyı kopyalayın:', joinLink(c.kod)); }
  });
  $('#shLink', el).addEventListener('click', () => {
    const text = `${c.ad} sınıfına katılmak için: ${joinLink(c.kod)}`;
    if (navigator.share) navigator.share({ title: 'Elektronik Atölye', text }).catch(() => {});
    else location.href = 'https://wa.me/?text=' + encodeURIComponent(text);
  });
  $('#open', el).addEventListener('change', async (ev) => {
    try { await db(`siniflar?id=eq.${id}`, { method: 'PATCH', body: { acik: ev.target.checked } }); } catch (e) { fail(el, e); }
  });
  $('#rnB', el).addEventListener('click', async () => {
    const ad = $('#rnAd', el).value.trim();
    if (!ad) return;
    try { await db(`siniflar?id=eq.${id}`, { method: 'PATCH', body: { ad } }); reload(); } catch (e) { fail(el, e); }
  });
  $('#delC', el).addEventListener('click', async () => {
    if (prompt(`Bu işlem geri alınamaz. Silmek için sınıf kodunu yazın: ${c.kod}`)?.trim().toUpperCase() !== c.kod) return;
    try { await db(`siniflar?id=eq.${id}`, { method: 'DELETE' }); location.hash = '#/ogretmen'; } catch (e) { fail(el, e); }
  });
  $$('#tabs button', el).forEach((b) => b.addEventListener('click', () => {
    history.replaceState(null, '', `#/ogretmen/${id}?t=${b.dataset.t}`);
    $$('#tabs button', el).forEach((x) => x.classList.toggle('on', x === b));
    draw(b.dataset.t);
  }));

  const tc = $('#tc', el);
  function draw(t) {
    if (t === 'ogrenci') drawStudents();
    else if (t === 'odev') drawHomework();
    else if (t === 'konu') drawTopics();
    else drawResults();
  }

  /* ---- Öğrenciler ---- */
  function drawStudents() {
    if (!students.length) {
      tc.innerHTML = `<div class="note small"><b>Henüz öğrenci yok</b>Öğrenciler sitede <b>Ana Sayfa → Sınıfa katıl</b> bölümüne <b>${c.kod}</b> kodunu yazarak ya da yukarıdaki bağlantıyla katılır.</div>`;
      return;
    }
    tc.innerHTML = `<p class="small muted">${students.length} öğrenci · Satıra dokunarak ayrıntıları açın.</p>
      <div class="list">${students.map((s) => {
        const rs = results.filter((r) => r.ogrenci_id === s.id);
        const a = avg(rs);
        return `<details class="card st">
          <summary><span class="num">${s.numara}</span><div><b>${esc(s.ad_soyad)}</b>
            <small>${rs.length} test${rs.length ? ' · son: ' + shortDate(rs[0].olusturma) : ''}${s.anahtar_ozet ? '' : ' · cihaz sıfırlandı'}</small></div>
            ${a == null ? '' : `<span class="badge ${a < 50 ? 'bad-badge' : ''}">%${a}</span>`}</summary>
          ${rs.length ? `<table class="tbl small"><tr><th>Tarih</th><th>Konu</th><th>Puan</th></tr>${rs.slice(0, 15).map((r) => `
            <tr><td>${shortDate(r.olusturma)}</td><td>${esc(topicName(r.konu))}${r.odev_id ? ' <span class="tag">ödev</span>' : ''}</td><td>${r.dogru}/${r.toplam}</td></tr>`).join('')}</table>` : '<p class="small muted">Henüz test çözmedi.</p>'}
          <div class="btn-row" style="margin-top:10px">
            <button class="btn ghost" data-reset="${s.id}">Cihazı sıfırla</button>
            <button class="btn ghost danger" data-del="${s.id}">Öğrenciyi sil</button>
          </div>
          <p class="small muted" style="margin:8px 0 0">Cihazı sıfırla: öğrenci telefon değiştirdiyse, aynı numarayla yeni telefondan katılabilmesi için.</p>
        </details>`;
      }).join('')}</div>`;
    $$('[data-reset]', tc).forEach((b) => b.addEventListener('click', async () => {
      try { await db(`ogrenciler?id=eq.${b.dataset.reset}`, { method: 'PATCH', body: { anahtar_ozet: '' } }); b.textContent = '✓ Sıfırlandı'; b.disabled = true; }
      catch (e) { fail(el, e); }
    }));
    $$('[data-del]', tc).forEach((b) => b.addEventListener('click', async () => {
      const s = byStudent[b.dataset.del];
      if (!confirm(`${s.numara} ${s.ad_soyad} ve tüm sonuçları silinsin mi?`)) return;
      try { await db(`ogrenciler?id=eq.${s.id}`, { method: 'DELETE' }); reload('ogrenci'); } catch (e) { fail(el, e); }
    }));
  }

  /* ---- Ödevler ---- */
  function drawHomework() {
    const birimT = (k) => k.birimler.filter((x) => x.id && x.uygulamalar.length && !x.testYok).map((x) => `<option value="birim:${x.id}">${x.no}. Öğrenme Birimi testi</option>`).join('');
    const opts = COURSES.map((co) => `<optgroup label="${co.title}">
        <option value="ders:${co.id}">${co.short}: dersin tamamı</option>
        ${co.ids.map((tid) => `<option value="${tid}">${TOPICS.find((t) => t.id === tid).title}</option>`).join('')}
        ${birimT(KITAPLAR.find((k) => k.id === co.kitap))}
      </optgroup>`).join('');
    const projeler = [9, 11].map((s) => `<optgroup label="${s}. sınıf projeleri">${PROJELER.filter((p) => p.s === s).map((p) => `<option value="proje:${p.id}">Proje: ${p.ad}</option>`).join('')}</optgroup>`).join('');
    tc.innerHTML = `
      <form class="card" id="hwF">
        <b>Yeni ödev</b>
        <label class="field" style="margin-top:10px"><span class="lbl">Konu ya da proje</span><select id="hwK">${opts}<option value="hepsi">Tüm konular</option>${projeler}</select></label>
        <div class="ui">
          <label class="field" id="hwNk" style="flex:1"><span class="lbl">Soru sayısı</span><select id="hwN" style="width:100%"><option>5</option><option selected>10</option><option>15</option><option>20</option></select></label>
          <label class="field" style="flex:2"><span class="lbl">Son gün (isteğe bağlı)</span><input type="datetime-local" id="hwD"></label>
        </div>
        <button class="btn block">Ödevi ver</button>
      </form>
      <div class="list" style="margin-top:14px">${hws.length ? hws.map((h) => {
        if (h.konu.startsWith('proje:')) return `<details class="card st"><summary><span class="num">P</span><div><b>${esc(topicName(h.konu))}</b><small>${h.son_tarih ? 'son gün ' + fmtDate(h.son_tarih) : 'süresiz'}</small></div></summary>
          <p class="small muted">Projeyi elden teslim alırsınız. Puanlama tablosu proje kâğıdındadır.</p>
          <a class="btn ghost block" href="#/yazdir/proje/${encodeURIComponent(h.konu.slice(6))}">Proje kâğıdını aç</a>
          <button class="btn ghost danger" data-delhw="${h.id}" style="margin-top:10px">Ödevi sil</button></details>`;
        const rs = results.filter((r) => r.odev_id === h.id);
        const best = {};
        rs.forEach((r) => { best[r.ogrenci_id] = Math.max(best[r.ogrenci_id] ?? -1, pct(r.dogru, r.toplam)); });
        const done = students.filter((s) => best[s.id] != null);
        const notDone = students.filter((s) => best[s.id] == null);
        const late = h.son_tarih && new Date(h.son_tarih) < Date.now();
        const a = done.length ? Math.round(done.reduce((x, s) => x + best[s.id], 0) / done.length) : null;
        return `<details class="card st">
          <summary><span class="num">${done.length}/${students.length}</span><div><b>${esc(topicName(h.konu))}</b>
            <small>${h.soru_sayisi} soru · ${h.son_tarih ? (late ? 'süresi doldu ' : 'son gün ') + fmtDate(h.son_tarih) : 'süresiz'}</small></div>
            ${a == null ? '' : `<span class="badge">%${a}</span>`}</summary>
          ${notDone.length ? `<p class="small" style="margin:10px 0 4px"><b>Yapmayanlar (${notDone.length})</b></p><p class="small muted" style="margin:0">${notDone.map((s) => `${s.numara} ${esc(s.ad_soyad)}`).join(' · ')}</p>` : '<p class="small" style="color:var(--good);font-weight:600">Herkes yaptı ✓</p>'}
          ${done.length ? `<p class="small" style="margin:10px 0 4px"><b>Yapanlar</b> (en iyi puan)</p><table class="tbl small">${done.sort((x, y) => best[y.id] - best[x.id]).map((s) => `<tr><td>${s.numara}</td><td>${esc(s.ad_soyad)}</td><td>%${best[s.id]}</td></tr>`).join('')}</table>` : ''}
          <button class="btn ghost danger" data-delhw="${h.id}" style="margin-top:10px">Ödevi sil</button>
        </details>`;
      }).join('') : '<p class="muted small">Henüz ödev vermediniz. Verdiğiniz ödevler öğrencilerin "Sınıfım" sayfasında görünür.</p>'}</div>`;
    $('#hwK', tc).addEventListener('change', (e) => { $('#hwNk', tc).hidden = e.target.value.startsWith('proje:'); });
    $('#hwF', tc).addEventListener('submit', async (ev) => {
      ev.preventDefault();
      const d = $('#hwD', tc).value;
      try {
        await db('odevler', { method: 'POST', body: { sinif_id: id, konu: $('#hwK', tc).value, soru_sayisi: +$('#hwN', tc).value, son_tarih: d ? new Date(d).toISOString() : null } });
        reload('odev');
      } catch (e) { fail(el, e); }
    });
    $$('[data-delhw]', tc).forEach((b) => b.addEventListener('click', async () => {
      if (!confirm('Bu ödev silinsin mi? Öğrencilerin sonuçları kalır.')) return;
      try { await db(`odevler?id=eq.${b.dataset.delhw}`, { method: 'DELETE' }); reload('odev'); } catch (e) { fail(el, e); }
    }));
  }

  /* ---- Konu analizi ---- */
  function drawTopics() {
    // Tek konulu testler konu bazında; karışık testler ayrı satırda
    const groups = {};
    results.forEach((r) => { (groups[r.konu] ||= []).push(r); });
    const rows = Object.entries(groups).map(([k, rs]) => ({ k, n: rs.length, a: avg(rs), who: new Set(rs.map((r) => r.ogrenci_id)).size }))
      .sort((x, y) => x.a - y.a);
    tc.innerHTML = rows.length ? `<p class="small muted">Sınıfın konu ortalamaları, en zayıftan güçlüye.</p>
      <div class="card">${rows.map((r) => `
        <div class="bar-row"><div class="bar-top"><b>${esc(topicName(r.k))}</b><span>%${r.a}</span></div>
          <div class="mini-bar"><i style="width:${r.a}%;background:${r.a < 50 ? 'var(--bad)' : r.a < 75 ? 'var(--warn)' : 'var(--good)'}"></i></div>
          <small class="muted">${r.n} test · ${r.who} öğrenci</small></div>`).join('')}</div>`
      : '<p class="muted small">Henüz sonuç yok.</p>';
  }

  /* ---- Sonuçlar ---- */
  function drawResults() {
    tc.innerHTML = results.length ? `
      <button class="btn ghost block" id="csv">Tüm sonuçları Excel'e aktar (CSV)</button>
      <table class="tbl small" style="margin-top:12px"><tr><th>Tarih</th><th>Öğrenci</th><th>Konu</th><th>Puan</th></tr>
      ${results.slice(0, 100).map((r) => {
        const s = byStudent[r.ogrenci_id];
        return `<tr><td>${shortDate(r.olusturma)}</td><td>${s ? `${s.numara} ${esc(s.ad_soyad)}` : '—'}</td><td>${esc(topicName(r.konu))}${r.odev_id ? ' <span class="tag">ödev</span>' : ''}</td><td>${r.dogru}/${r.toplam}</td></tr>`;
      }).join('')}</table>
      ${results.length > 100 ? `<p class="small muted">Son 100 sonuç gösteriliyor (toplam ${results.length}). Hepsi CSV dosyasında.</p>` : ''}`
      : '<p class="muted small">Henüz sonuç yok. Sınıfa katılan öğrencilerin çözdüğü her test burada görünür.</p>';
    $('#csv', tc)?.addEventListener('click', () => {
      const q = (v) => `"${String(v).replace(/"/g, '""')}"`;
      const lines = [['Tarih', 'Numara', 'Ad Soyad', 'Konu', 'Doğru', 'Toplam', 'Yüzde', 'Ödev'].join(';')];
      results.forEach((r) => {
        const s = byStudent[r.ogrenci_id] || {};
        lines.push([new Date(r.olusturma).toLocaleString('tr-TR'), s.numara ?? '', s.ad_soyad ?? '', topicName(r.konu), r.dogru, r.toplam, pct(r.dogru, r.toplam), r.odev_id ? 'evet' : ''].map(q).join(';'));
      });
      const blob = new Blob(['﻿' + lines.join('\r\n')], { type: 'text/csv;charset=utf-8' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = `${c.ad.replace(/[^\p{L}\p{N}-]+/gu, '_')}_sonuclar.csv`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    });
  }

  draw(tab);
}
