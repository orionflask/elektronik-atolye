// Öğrenci tarafı: sınıfa katılma, ödevler, test sonucunu öğretmene gönderme
import { $, store, esc } from './util.js';
import { birimById, kitapOf } from './kitap.js';
import { TOPICS, COURSES } from './topics.js';
import { PROJELER } from './proje-veri.js';
import { ready, rpc } from './supa.js';
import { EN, cevir } from './dil.js';

// Kayıtlı öğrenci: { id, key, numara, ad, sinif, kod }
export const student = () => store.get('student', null);

// Telefonda bir kez üretilen gizli anahtar
function deviceKey() {
  let k = store.get('deviceKey', null);
  if (!k) {
    const a = new Uint8Array(24);
    crypto.getRandomValues(a);
    k = [...a].map((b) => b.toString(16).padStart(2, '0')).join('');
    store.set('deviceKey', k);
  }
  return k;
}

// 'motor' → 'Motor Türleri ve Sürücüler', 'ders:mikro' → '11. Sınıf Mikrodenetleyici ve Kodlama (tamamı)', 'hepsi' → 'Tüm konular'
export function topicName(k) {
  if (k === 'hepsi') return 'Tüm konular';
  if (k?.startsWith('birim:')) { const b = birimById(k.slice(6)); return b ? `${kitapOf(b).sinif} ${b.no}. Öğrenme Birimi testi` : k; }
  if (k?.startsWith('proje:')) return `Proje: ${PROJELER.find((p) => 'proje:' + p.id === k)?.ad || k.slice(6)}`;
  if (k?.startsWith('ders:')) return (COURSES.find((c) => 'ders:' + c.id === k)?.title || 'Ders') + ' (tamamı)';
  return TOPICS.find((t) => t.id === k)?.title || (k === 'arduino' ? 'Arduino Temelleri' : k);
}

export const fmtDate = (d) => new Date(d).toLocaleString(EN ? 'en-GB' : 'tr-TR', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' });

// Test bitince çağrılır. Sınıfa katılmamışsa hiçbir şey yapmaz.
export async function sendResult({ konu, dogru, toplam, odev }) {
  const s = student();
  if (!s || !ready()) return null;
  try {
    await rpc('sonuc_kaydet', { p_ogrenci: s.id, p_anahtar: s.key, p_konu: konu, p_dogru: dogru, p_toplam: toplam, p_odev: odev || null });
    return { ok: true };
  } catch (e) {
    if (e.code === 'OTURUM_YOK') store.set('student', null);
    return { ok: false, msg: e.message };
  }
}

// Ana sayfadaki "Sınıfım" satırı
export function homeRow() {
  if (!ready()) return '';
  const s = student();
  const waiting = store.get('pendingHw', 0);
  return `<a class="row-link course-link" href="#/sinif">
      <span class="ico">${CLASS_ICON}</span>
      <div><b>${s ? esc(s.sinif) : 'Sınıfa katıl'}</b>
        <small>${s ? (waiting ? `${waiting} ödevin bekliyor` : 'Ödevler ve sınıf bilgisi') : 'Öğretmeninin verdiği kodla katıl, ödevlerini gör'}</small></div>
      ${s && waiting ? `<span class="badge warn-badge">${waiting}</span>` : '<span class="chev">›</span>'}
    </a>`;
}

const CLASS_ICON = '<svg viewBox="0 0 24 24"><circle cx="9" cy="8" r="3.2"/><path d="M3 19c.6-3.3 3-5 6-5s5.4 1.7 6 5"/><circle cx="17" cy="9" r="2.5"/><path d="M16 14c2.6 0 4.4 1.5 5 4"/></svg>';

// #/sinif sayfası
export function renderClass(el, params = {}) {
  if (!ready()) {
    el.innerHTML = '<h1 class="page-title">Sınıfım</h1><div class="note">Sınıf özelliği henüz hazır değil.</div>';
    return;
  }
  const s = student();
  if (!s || (params.kod && params.kod.toUpperCase() !== s.kod)) joinForm(el, params.kod || '');
  else classView(el, s);
}

function joinForm(el, kod) {
  const s = student();
  el.innerHTML = `
    <h1 class="page-title">Sınıfa Katıl</h1>
    <p class="page-sub">Öğretmeninin verdiği sınıf kodunu, okul numaranı ve adını yaz.</p>
    ${s ? `<div class="note small"><b>Şu an kayıtlı olduğun sınıf: ${esc(s.sinif)}</b>Yeni sınıfa katılırsan bu telefon o sınıfa geçer.</div>` : ''}
    <form class="card" id="joinF" autocomplete="off">
      <label class="field"><span class="lbl">Sınıf kodu</span>
        <input type="text" id="jKod" maxlength="6" value="${esc(kod)}" placeholder="Örn. K7MX2P" style="text-transform:uppercase;letter-spacing:.15em;font-weight:700" required></label>
      <label class="field"><span class="lbl">Okul numaran</span>
        <input type="number" id="jNo" inputmode="numeric" min="1" max="99999" placeholder="Örn. 1234" required></label>
      <label class="field"><span class="lbl">Adın ve soyadın</span>
        <input type="text" id="jAd" maxlength="60" placeholder="Örn. Ayşe Yılmaz" required></label>
      <p class="small muted">Bu bilgiler yalnızca öğretmenine görünür. Test sonuçların öğretmenine gönderilir.</p>
      <div id="jErr"></div>
      <button class="btn block" id="jBtn">Katıl</button>
    </form>`;
  $('#joinF', el).addEventListener('submit', async (ev) => {
    ev.preventDefault();
    const btn = $('#jBtn', el);
    btn.disabled = true; btn.textContent = 'Katılınıyor…';
    $('#jErr', el).innerHTML = '';
    try {
      const r = await rpc('ogrenci_katil', {
        p_kod: $('#jKod', el).value.trim(),
        p_numara: parseInt($('#jNo', el).value, 10),
        p_ad_soyad: $('#jAd', el).value.trim().replace(/\s+/g, ' '),
        p_anahtar: deviceKey(),
      });
      store.set('student', { id: r.ogrenci_id, key: deviceKey(), numara: r.numara, ad: r.ad_soyad, sinif: r.sinif_ad, kod: r.kod });
      location.hash = '#/sinif';
    } catch (e) {
      $('#jErr', el).innerHTML = `<div class="warn small">${esc(e.message)}</div>`;
      btn.disabled = false; btn.textContent = 'Katıl';
    }
  });
}

async function classView(el, s) {
  el.innerHTML = `
    <h1 class="page-title">${esc(s.sinif)}</h1>
    <p class="page-sub">${esc(s.numara)} · ${esc(s.ad)}</p>
    <h2>Ödevlerim</h2>
    <div id="hw"><p class="muted">Yükleniyor…</p></div>
    <div class="note small" style="margin-top:16px"><b>Sonuçların</b>Çözdüğün her test (ödev olsun olmasın) öğretmenine gönderilir.</div>
    <p style="margin-top:16px"><button class="btn ghost block" id="leave">Bu sınıftan çık</button></p>`;
  $('#leave', el).addEventListener('click', () => {
    if (!confirm(cevir('Bu telefondaki sınıf kaydın silinsin mi? Sonuçların öğretmende kalır.'))) return;
    store.set('student', null);
    store.set('pendingHw', 0);
    location.hash = '#/sinif';
  });
  try {
    const d = await rpc('ogrenci_durum', { p_ogrenci: s.id, p_anahtar: s.key });
    if (d.sinif_ad !== s.sinif || d.ad_soyad !== s.ad) store.set('student', { ...s, sinif: d.sinif_ad, ad: d.ad_soyad });
    const now = Date.now();
    const pending = d.odevler.filter((h) => h.en_iyi == null && (h.son_tarih ? new Date(h.son_tarih) > now : !h.konu.startsWith('proje:')));
    store.set('pendingHw', pending.length);
    $('#hw', el).innerHTML = d.odevler.length ? `<div class="list">${d.odevler.map((h) => {
      const late = h.son_tarih && new Date(h.son_tarih) < now;
      const proje = h.konu.startsWith('proje:');
      const status = h.en_iyi != null ? `<span class="badge">%${h.en_iyi}</span>`
        : late ? '<span class="badge bad-badge">Süre doldu</span>' : '<span class="chev">›</span>';
      return `<a class="row-link" href="${proje ? `#/proje?p=${h.konu.slice(6)}` : `#/test?odev=${h.id}&k=${encodeURIComponent(h.konu)}&n=${h.soru_sayisi}`}">
          <span class="num">${proje ? 'P' : h.soru_sayisi}</span>
          <div><b>${esc(topicName(h.konu))}</b>
            <small>${h.son_tarih ? 'Son gün: ' + fmtDate(h.son_tarih) : 'Süresiz'}${h.en_iyi != null ? ' · Yaptın, istersen tekrar çöz' : ''}</small></div>
          ${status}</a>`;
    }).join('')}</div>` : '<p class="muted">Şu an ödevin yok. 🎉</p>';
  } catch (e) {
    if (e.code === 'OTURUM_YOK') { store.set('student', null); joinForm(el, s.kod); $('#jErr', el).innerHTML = `<div class="warn small">${esc(e.message)}</div>`; return; }
    $('#hw', el).innerHTML = `<div class="warn small">${esc(e.message)}</div>`;
  }
}
