// Arama: konu, konu bölümü, uygulama, hesaplayıcı ve öğrenme birimi bulur
import { $, $$, esc, icon } from './util.js';
import { CALCS } from './calc.js';
import { TOPICS } from './topics.js';
import { KITAPLAR } from './kitap.js';
import { uygOf } from './foy.js';
import { BELIRTI } from './ariza-veri.js';
import { PROJELER } from './proje-veri.js';
import { TERIMLER, enAd } from './sozluk-veri.js';
import { EN, cevir } from './dil.js';

// Türkçe harfler ve büyük küçük farkı aramayı etkilemez: "Direnç", "DIRENC" ve "direnc" aynıdır
export const sade = (s) => s.toLocaleLowerCase('tr').normalize('NFKC')
  .replace(/[’'][a-zçğıöşü]+/g, ' ').replace(/ı/g, 'i').normalize('NFD').replace(/[\u0300-\u036f]/g, '');
export const kelimeler = (s) => sade(s).match(/[\p{L}\p{N}]+/gu) || [];

// Aynı şeyin başka adları
const ES = { kapasitor: 'kondansator', kapasite: 'kondansator', rezistans: 'direnc', rezistor: 'direnc', avometre: 'multimetre', avo: 'multimetre', potansiyometre: 'pot',
  transformator: 'trafo', enduktans: 'bobin', havya: 'lehim', karnaugh: 'karno', karno: 'karnaugh', opamp: 'yukseltec', ethernet: 'rj45', kirsof: 'kirchhoff', kirsofun: 'kirchhoff' };
const BOS = new Set('ve veya ile icin bir bu su ne nedir nasil mi mu da de olan ya'.split(' '));

let dizin = null; // { konuId: { bolumId: Map(kelime -> kaç yerde) } }
const oku = async () => {
  if (dizin) return;
  const { DIZIN } = await import('./arama-dizin.js');
  dizin = Object.fromEntries(Object.entries(DIZIN).map(([id, s]) => [id, s.map(([p, ad, w]) => ({ p, ad, w: new Map(w.split(' ').map((x) => { const [k, n] = x.split('*'); return [k, +n || 1]; })) }))]));
};

let liste = null;
function kayitlar() {
  if (liste) return liste;
  liste = [];
  const gor = new Set();
  for (const k of KITAPLAR) for (const b of k.birimler) {
    if (!b.id) continue;
    const yer = `${k.sinif} · ${b.no}. Öğrenme Birimi`;
    liste.push({ tur: 'birim', ad: b.title, alt: yer, href: `#/birim/${b.id}`, ek: '', no: b.no });
    for (const s of b.bolumler) for (const id of s.konular) {
      const t = TOPICS.find((x) => x.id === id);
      if (!t || gor.has(id)) continue;
      gor.add(id);
      liste.push({ tur: 'konu', id, ad: t.title, alt: yer, kisa: t.short, href: `#/konu/${id}?birim=${b.id}`, ek: s.title, no: s.ek ? '+' : s.no });
    }
    for (const n of b.uygulamalar) {
      const u = uygOf(b.id, n);
      liste.push({ tur: 'uyg', ad: u.title, alt: `${yer} · Uygulama ${n}`, kisa: u.short, href: `#/uygulama/${b.id}/${n}`, ek: `${u.amac} ${u.malzeme.join(' ')} uygulama`, no: `U${n}` });
    }
  }
  CALCS.forEach((c) => liste.push({ tur: 'hesap', ad: c.title, alt: c.desc, kisa: c.desc, href: `#/hesapla/${c.id}`, ek: 'hesaplama', ico: c.icon }));
  BELIRTI.forEach((x) => liste.push({ tur: 'ariza', ad: x.ad, alt: x.alt, kisa: x.alt, href: `#/ariza?b=${x.id}`, ek: `${x.ek} arıza bozuk çalışmıyor sorun`, no: '?' }));
  PROJELER.forEach((p) => liste.push({ tur: 'proje', ad: p.ad, alt: `${p.s}. Sınıf · ${p.alt}`, kisa: p.alt, href: `#/proje?p=${p.id}`, ek: `${p.ek} ${p.malz.join(' ')} proje ödev`, no: 'P' }));
  TERIMLER.forEach(([ad, en, tanim, , , es]) => liste.push({ tur: 'terim', ad: EN ? enAd(ad, en) : ad, alt: EN ? `<span lang="tr" data-tr>${ad}</span>` : tanim, href: `#/sozluk?q=${encodeURIComponent((EN ? enAd(ad, en) : ad).replace(/ \(.*/, ''))}`, ek: `${en} ${es || ''}`, no: 'A–Z' }));
  liste.forEach((x) => { x.kAd = kelimeler(x.ad); x.kKisa = kelimeler(x.kisa || ''); x.kEk = kelimeler(x.ek);
    // İngilizce sürümde İngilizce adla da aranır
    if (EN) { x.kAd.push(...kelimeler(cevir(x.ad))); x.kKisa.push(...kelimeler(cevir(x.kisa || ''))); } });
  return liste;
}

// İki kelime arasında en çok bir harf farkı var mı? (eksik, fazla, yanlış ya da yer değiştirmiş harf)
function yakin(a, b) {
  if (Math.abs(a.length - b.length) > 1) return false;
  let i = 0; while (i < a.length && a[i] === b[i]) i++;
  let x = a.length - 1, y = b.length - 1; while (x >= i && y >= i && a[x] === b[y]) { x--; y--; }
  return (x - i < 1 && y - i < 1) || (x - i === 1 && y - i === 1 && a[i] === b[y] && a[x] === b[i]);
}
// Aranan q, metindeki k kelimesine ne kadar uyuyor? 0: uymuyor
function uy(q, k, gevsek) {
  if (k === q) return 1;
  if (k.startsWith(q)) return q.length > 2 ? 0.85 : 0.6;
  if (k.length > 3 && q.startsWith(k) && q.length - k.length < 6) return 0.7; // dirençler -> direnç
  if (gevsek && q.length > 4 && [-1, 0, 1, 99].some((n) => yakin(q, k.slice(0, q.length + n)))) return 0.5;
  return 0;
}
const enIyi = (q, ks, g) => ks.reduce((m, k) => Math.max(m, uy(q, k, g)), 0);

function puanla(x, qs, g) {
  const bol = x.tur === 'konu' && dizin?.[x.id];
  let top = 0;
  const bp = bol ? bol.map(() => 0) : [];
  let kalan = 0; // konu adında geçmeyen kelime sayısı
  for (const secenek of qs) {
    let en = 0; const bq = bp.map(() => 0);
    secenek.forEach((q, i) => {
      const c = i ? 0.8 : 1; // eş anlamlı biraz geride
      en = Math.max(en, c * 100 * enIyi(q, x.kAd, g), c * 45 * enIyi(q, x.kKisa, g), c * 25 * enIyi(q, x.kEk, g));
      if (bol) bol.forEach((s, j) => {
        let p = 60 * enIyi(q, kelimeler(s.ad), g);
        for (const [k, n] of s.w) { const u = uy(q, k, g); if (u) p = Math.max(p, u * (8 + 3 * Math.min(n, 10))); }
        bq[j] = Math.max(bq[j], c * p);
      });
    });
    const b = Math.max(0, ...bq);
    if (!en && !b) return null;
    top += Math.max(en, b) + 0.2 * Math.min(en, b);
    if (Math.max(...secenek.map((q) => enIyi(q, x.kAd, g)))) continue;
    kalan++; bq.forEach((p, j) => { bp[j] += p; });
  }
  // Aranan konunun adında yoksa en çok geçtiği bölüm, adındaysa aynı adlı bölüm açılır; ilk bölüm ayrıca yazılmaz
  let sec = null;
  if (bol && !kalan) {
    const ayni = bol.filter((s) => s.ad && kelimeler(s.ad).every((k) => qs.some((c) => c.some((q) => uy(q, k, g)))));
    if (ayni.length === 1 && ayni[0] !== bol[0]) sec = ayni[0];
  } else if (bol?.length > 1) { const j = bp.indexOf(Math.max(...bp)); if (j > 0 && bp[j] > 1.15 * bp[0]) sec = bol[j]; }
  return { x, p: top / qs.length, sec };
}

export function ara(metin) {
  let ks = kelimeler(metin); const dolu = ks.filter((k) => !BOS.has(k));
  if (dolu.length) ks = dolu;
  if (!ks.length || ks.join('').length < 2) return null;
  const qs = ks.map((k) => (ES[k] ? [k, ES[k]] : [k]));
  const bul = (g) => kayitlar().map((x) => puanla(x, qs, g)).filter(Boolean).sort((a, b) => b.p - a.p);
  let s = bul(false); const benzer = !s.length;
  if (benzer) s = bul(true);
  return { s, benzer: benzer && s.length > 0 };
}

const GRUP = [['konu', 'Konular'], ['ariza', 'Arıza bulma'], ['terim', 'Terimler'], ['uyg', 'Uygulamalar'], ['proje', 'Proje ödevleri'], ['hesap', 'Hesaplayıcılar'], ['birim', 'Öğrenme birimleri']];
const ILK = { terim: 3 }, COK = 6;
const ORNEK = EN ? ['LED', 'multimeter', 'breadboard', 'caliper', 'zener', 'soldering', 'servo'] : ['LED', 'multimetre', 'breadboard', 'kumpas', 'zener', 'lehim', 'servo'];

export function renderAra(el, params) {
  el.innerHTML = `
    <h1 class="page-title">Ara</h1>
    <label class="ar-kutu">${icon('ara')}<input id="araQ" type="search" enterkeyhint="search" autocomplete="off" autocapitalize="off" spellcheck="false" maxlength="60" placeholder="Konu, uygulama ya da hesap" aria-label="Sitede ara" value="${esc(params.q || '')}"></label>
    <div id="araS" aria-live="polite"></div>`;
  const giris = $('#araQ', el), kutu = $('#araS', el);
  let acik = {};
  const satir = ({ x, sec }) => `<a class="row-link" href="${x.href}${sec ? `&bolum=${encodeURIComponent(sec.p)}` : ''}">
    <span class="${x.ico ? 'ico' : `num${x.tur === 'uyg' || x.tur === 'terim' || x.tur === 'ariza' || x.tur === 'proje' ? ' copper' : ''}`}">${x.ico ? icon(x.ico) : x.no}</span>
    <div><b>${x.ad}</b><small>${!EN && sec ? `<span class="ar-bol">${sec.ad} bölümü</span> · ` : ''}${x.alt}</small></div><span class="chev">›</span></a>`;
  const ciz = () => {
    const r = ara(giris.value);
    if (!r) {
      kutu.innerHTML = `<p class="small muted">Bir kelime yaz. Örnekler:</p><div class="chips">${ORNEK.map((o) => `<button class="chip" data-o="${o}">${o}</button>`).join('')}</div>`;
      return;
    }
    if (!r.s.length) { kutu.innerHTML = '<div class="note"><b>Sonuç yok</b>Daha kısa yaz ya da başka bir kelime dene.</div>'; return; }
    const en = r.s[0].p;
    const g = GRUP.map(([t, ad]) => ({ t, ad, s: r.s.filter((y) => y.x.tur === t && y.p > en * 0.12) })).filter((y) => y.s.length).sort((a, b) => b.s[0].p - a.s[0].p);
    kutu.innerHTML = (r.benzer ? '<p class="small muted">Tam olarak bulunamadı. En yakın sonuçlar:</p>' : '')
      + g.map(({ t, ad, s }) => `<h2 class="unit-title">${ad}</h2><div class="list">${s.slice(0, acik[t] ? 99 : ILK[t] || COK).map(satir).join('')}</div>${s.length > (ILK[t] || COK) && !acik[t] ? `<button class="btn ghost block ar-dev" data-g="${t}">${s.length - (ILK[t] || COK)} sonuç daha</button>` : ''}`).join('');
  };
  giris.addEventListener('input', () => {
    acik = {};
    const q = giris.value.trim();
    history.replaceState(null, '', q ? `#/ara?q=${encodeURIComponent(q)}` : '#/ara'); // geri dönünce arama yerinde kalsın
    ciz();
  });
  giris.addEventListener('keydown', (e) => { if (e.key === 'Enter') giris.blur(); });
  kutu.addEventListener('click', (e) => {
    const o = e.target.closest('[data-o]'), d = e.target.closest('[data-g]');
    if (o) { giris.value = o.dataset.o; giris.dispatchEvent(new Event('input')); }
    if (d) { acik[d.dataset.g] = true; ciz(); }
  });
  ciz();
  oku().then(() => { if (giris.isConnected) ciz(); }, () => { /* dizin yüklenemezse adlarda aranır */ });
  if (!params.q) giris.focus({ preventScroll: true });
}
