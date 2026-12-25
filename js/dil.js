// İngilizce sürüm: sayfa Türkçe çizilir, bu katman yazıları js/en/ sözlüklerinden çevirir.
// Anahtar: öğenin yazısı. Sayılar (birimiyle birlikte) "#", satır içi etiketler "<0>…</0>", kendi başına çevrilen öğeler "<0/>" olur.
import { store } from './util.js';

export const EN = store.get('dil', 'tr') === 'en';
const G = new Map(), B = new Map(), DUZ = new Map(), cikti = new Set();
let aktif = null; // açık birimin sözlüğü: aynı söz birimden birime farklı çevrilebilir ("Anahtar": switch / chuck key)
// "role|Bobin" gibi bir girdi yalnız o konunun sayfasında geçer
const KONU = () => location.hash.match(/^#\/konu\/([^?]+)/)?.[1] + '|';
const D = { get: (k) => aktif?.get(KONU() + k) ?? aktif?.get(k) ?? G.get(k), has: (k) => !!aktif?.has(k) || G.has(k) || !!aktif?.has(KONU() + k), * [Symbol.iterator]() { if (aktif) yield* aktif; yield* G; } };
export function birimSec(id) { aktif = B.get(id) || null; }
const soy = (s) => s.replace(/<\/?\d+\/?>/g, '');
export const eksik = new Set(); // sözlükte bulunmayanlar (araç kullanır)

export function sozlukEkle(o, birim) {
  if (birim) B.set(birim, new Map(Object.entries(o)));
  for (const k in o) { if (!birim || !G.has(k)) G.set(k, o[k]); cikti.add(o[k]); if (k.includes('</') && !/<\d+\/>/.test(k)) DUZ.set(soy(k), soy(o[k])); }
}
let kural = () => null; // js/en/kural.js
export async function dilYukle() { kural = (await import('./en/kural.js')).kural; for (const m of await Promise.all([import('./en/arayuz.js'), import('./en/liste.js'), import('./en/ortak.js')])) sozlukEkle(m.default); }
export function dilDegis() { store.set('dil', EN ? 'tr' : 'en'); location.reload(); }

const S = String.raw`\d+(?:[.,]\d+)*(?: (?:[pnµmkMG]?(?:Ω|V|A|W|F|Hz|H|s)|kWh|°C)(?![\wçğıöşüÇĞİÖŞÜ]))?`;
const SAYI = new RegExp(S, 'g'), ETIKET = new RegExp(String.raw`<\/?\d+\/?>|` + S, 'g');
const sade = (s) => s.replace(/\s+/g, ' ').trim();
// 4.700 -> 4,700 ve 0,7 -> 0.7 (1.2 gibi bölüm numaraları aynı kalır)
const sayi = (s) => s.replace(/^\S+/, sayi1);
const sayi1 = (s) => /^[1-9]\d{0,2}(\.\d{3})+(,\d+)?$/.test(s) ? s.replace(/[.,]/g, (c) => (c === '.' ? ',' : '.')) : /^\d+,\d+$/.test(s) ? s.replace(',', '.') : s;

let sessiz = 0;
function bul(key) {
  const v = D.get(key) ?? DUZ.get(key); // aynı cümlenin kalın yazısız hâli de bulunur
  if (v == null && !sessiz && /\p{L}{2}/u.test(key.replace(/<\/?\d+\/?>/g, '')) && !cikti.has(key)) eksik.add(key);
  return v;
}
// "<0>Malzemeler:</0> X · Y" gibi başlıklı satırlar: başlık ve parçalar ayrı ayrı sözlükten
const kaydir = (s, n) => s.replace(/<(\/?)(\d+)(\/?)>/g, (_, a, i, z) => `<${a}${+i + n}${z}>`);
const ara = (x) => { const v = D.get(x) ?? DUZ.get(x) ?? kural(x, D); if (v == null && /\p{L}{3}/u.test(x.replace(/<[^>]*>/g, ''))) eksik.add(x); return v ?? x; };
function parcali(key) {
  if (D.has(key)) return null;
  // Satır sonuyla birleşmiş iki ayrı söz: "Fark %3.<br>İşin bitince cihazı kapat."
  const iki = key.match(/^(.+)<(\d+)\/>(.+)$/);
  if (iki) { const n = +iki[2] + 1, a = D.get(iki[1]), z = D.get(kaydir(iki[3], -n)); if (a && z && !(a + z).includes('#{')) return `${a}<${iki[2]}/>${kaydir(z, n)}`; }
  // Föydeki değer satırları: "Beklenen: <0>X</0> · <1>Y</1>", "Hesaplanan: <0><1>#</1></0> <2>Y</2>"
  let b = key.match(/^(Beklenen|Hesaplanan|Etiket): <0>((?:<1>)?)(.*?)((?:<\/1>)?)<\/0>(?:( · | )<(\d)>(.*)<\/\6>)?$/);
  if (b) return `${D.get(b[1] + ':')} <0>${b[2]}${ara(b[3])}${b[4]}</0>${b[6] ? `${b[5]}<${b[6]}>${ara(b[7])}</${b[6]}>` : ''}`;
  if (key.startsWith('<0>Kullanılacak değerler:</0> ')) return key.replace(/^<0>.*?<\/0>/, `<0>${D.get('Kullanılacak değerler:')}</0>`).replace(/>([ ·]*)([^<>]+) = </g, (_, b, x) => `>${b}${ara(x)} = <`).replace(/>(#[^<>]*\p{L}{2}[^<>]*)</gu, (_, x) => `>${ara(x)}<`);
  const m = !D.has(key) && key.match(/^<0>([^<]+[:?])<\/0> (.+)$/);
  if (!m || !D.has(m[1])) return null;
  const uz = D.get(`<0>${m[1].slice(0, -1)}</0>${m[2]}`); // ekrandaki kutuda "Güvenlik", kâğıtta "Güvenlik:"
  if (uz) return `<0>${D.get(m[1])}</0> ${uz.replace(/^<0>.*?<\/0>/, '')}`;
  // "Güvenlik: <genel uyarı> <adımdaki tehlike>"
  if (m[1] === 'Güvenlik:') for (const [k, y] of D) if (k.startsWith('<0>Güvenlik</0>') && m[2].startsWith(k.slice(15) + ' ')) {
    const q = m[2].slice(k.length - 14), n = Math.min(...[...q.matchAll(/<(\d+)>/g)].map((x) => +x[1]), 99), z = D.get(n < 99 ? kaydir(q, -n) : q);
    if (z != null) return `<0>${D.get(m[1])}</0> ${y.replace(/^<0>.*?<\/0>/, '')} ${n < 99 ? kaydir(z, n) : z}`;
  }
  const r = kaydir(m[2], -1), v = D.get(r) ?? (r.includes(' · ') || !r.includes('<') ? r.split(' · ').map((x) => { const y = D.get(x) ?? kural(x, D); if (y == null && /\p{L}{3}/u.test(x)) eksik.add(x); return y ?? x; }).join(' · ') : null);
  return v == null ? null : `<0>${D.get(m[1])}</0> ${kaydir(v, 1)}`;
}
function doldur(v, nums) {
  let i = 0;
  return v.replace(/#(?:\{(\d)\})?/g, (_, n) => sayi(nums[n ? n - 1 : i++] ?? '#'))
    .replace(/(^|[^\d.,])1 (week|cycle|time|hour|day|minute|metre|line|item|row|box|variable|bit|term|letter|segment|column|gate|input|byte|cell|wave|character|second|millisecond|turn|millimetre|layer|volt|step|pulse|coil|hole|button|bell|fuse|lamp|switch|two-way switch|junction box|outlet|circuit|resistor|LED|diode|capacitor|transistor)(?:e?)s\b/g, '$11 $2').replace(/^1 people$|(· )1 people\b/, '$11 person');
}
// Yazısız değerler ("4,7 kΩ") sözlük istemez, yalnız virgülü değişir
const birimMi = (s) => !/[a-zçğıöşü]{4}/i.test(s) && !/[çğışö]/i.test(s);

// Düz bir yazıyı çevir (uyarı kutuları ve öznitelikler için de)
export function cevir(s, oz) {
  if (!EN || !s) return s;
  const k = sade(s);
  if (!k) return s;
  let m;
  if (k.startsWith('Doğrusu: ')) return 'Correct answer: ' + cevir(k.slice(9));
  if ((m = k.match(/^(\d+ A)’lik priz hattında (.+\)) birlikte çalışıyor\. Ne olur\?$/))) {
    const l = m[2].split(', ').map((x) => { const [, ad, w] = x.match(/^(.+) (\(.+\))$/), e = cevir(ad[0].toLocaleUpperCase('tr') + ad.slice(1)); return `${/^[aeiou]/i.test(e) ? 'an' : 'a'} ${e.toLowerCase()} ${w}`; });
    return `On a ${m[1]} socket circuit, ${l.slice(0, -1).join(', ')} and ${l[l.length - 1]} run together. What happens?`;
  }
  if ((m = k.match(/^(.+) =$/)) && D.has(m[1])) return `${D.get(m[1])} = `;
  if ((m = k.match(/^Fark %(\S+) · (.+)$/))) return `Difference ${sayi(m[1])}% · ${cevir(m[2])}`;
  if ((m = k.match(/^(.+): (.+), (\d+)\. adım$/)) && D.has(m[2])) return `${cevir(m[1])}: ${cevir(m[2])}, step ${m[3]}`;
  if ((m = k.match(/^(.+):$/)) && !D.has(k.replace(SAYI, '#')) && D.has(m[1].replace(SAYI, '#'))) return cevir(m[1]) + ':' + s.match(/\s*$/)[0];
  { const b = k.match(/^(\d+)\. Öğrenme Birimi · ([\d.]+ )?(.+)$/); if (b && !b[3].startsWith('Uygulama ')) return `Learning Unit ${b[1]} · ${b[2] || ''}${cevir(b[3])}`; }
  if (oz && k.endsWith(' birimi')) return cevir(k.slice(0, -7)) + ' unit';
  if ((m = k.match(/^(Sonraki|Sıradaki|Son gün|Proje|Hesapla|Ödev): (.+?)( ›)?$/)) && !D.has(k.replace(SAYI, '#'))) return `${{ Sonraki: 'Next', 'Sıradaki': 'Next', 'Son gün': 'Due', Proje: 'Project', Hesapla: 'Calculate', 'Ödev': 'Homework' }[m[1]]}: ${cevir(m[2])}${m[3] || ''}`;
  if (k.includes(' – ') && k.split(' – ').every((x) => D.has(x))) return k.split(' – ').map((x) => D.get(x)).join(' – ');
  if ((m = k.match(/^(.+) \(tamamı\)$/))) return cevir(m[1]) + ' (whole course)';
  if ((m = k.match(/^(\d+)\. Öğrenme Birimi: (.+)$/))) return `Learning Unit ${m[1]}: ${cevir(m[2])}`;
  if ((m = k.match(/^(.+) bölümü$/)) && !D.has(k)) return cevir(m[1]) + ' section';
  if ((m = k.match(/^(\d+)\. Sınıf (.+)$/)) && D.has(m[2])) return `Grade ${m[1]} ${cevir(m[2])}`;
  const nums = k.match(SAYI) || [], key = k.replace(SAYI, '#'), v = (D.has(key) ? null : kural(key, D)) ?? bul(key);
  // Ekran okuyucu yazısı parça parça çevrilir: "Telefon ekranı, gelen 5, LED yanıyor"
  if (v == null && oz) {
    const p = key.split(/(, |\. |: |; | \/ )/).map((x, i) => (i % 2 ? x : D.get(x) ?? kural(x, D) ?? x.replace(/^%#$/, '#%'))).join('');
    if (p !== key) return doldur(p, nums);
  }
  if (v == null) return nums.length && birimMi(k) ? s.replace(/%(\d+(?:,\d+)?)/g, '$1%').replace(SAYI, sayi) : s;
  return s.match(/^\s*/)[0] + doldur(v, nums) + s.match(/\s*$/)[0];
}

const ICI = new Set(['b', 'i', 'em', 'strong', 'small', 'sub', 'sup', 'span', 'a', 'u', 'mark', 'abbr', 'kbd', 'br', 'tspan', 's', 'code']);
const ATLA = new Set(['script', 'style', 'pre', 'textarea', 'code']);
const saydam = (e) => ICI.has(e.localName) && !e.id && [...e.children].every(saydam);

function anahtar(el, kids) {
  let s = '';
  for (const n of el.childNodes) {
    if (n.nodeType === 3) s += n.data;
    else if (n.nodeType === 1) {
      const i = kids.push(n) - 1;
      s += saydam(n) && n.firstChild ? `<${i}>${anahtar(n, kids)}</${i}>` : `<${i}/>`;
    }
  }
  return s;
}
function yerlestir(el, v, kids) {
  const yigin = [[el, []]];
  for (const p of v.split(/(<\/?\d+\/?>)/)) {
    const m = p.match(/^<(\/?)(\d+)(\/?)>$/);
    if (!m) { if (p) yigin.at(-1)[1].push(document.createTextNode(p)); } else if (m[3]) yigin.at(-1)[1].push(kids[m[2]]);
    else if (!m[1]) yigin.push([kids[m[2]], []]);
    else { const [e, c] = yigin.pop(); e.replaceChildren(...c); yigin.at(-1)[1].push(e); }
  }
  el.replaceChildren(...yigin[0][1]);
}

// Çevirisi şekle sığmayan yazı küçülür
function sigdir(t) {
  const svg = t.ownerSVGElement, r = svg?.getBoundingClientRect();
  if (!r?.width) return;
  t.style.fontSize = '';
  const b = t.getBoundingClientRect(), tas = Math.max(r.left - b.left, b.right - r.right);
  if (tas <= 0 || !b.width) return;
  const cs = getComputedStyle(t), k = 1 - ((cs.textAnchor === 'middle' ? 2 : 1) * tas + 3) / b.width;
  t.style.fontSize = `${parseFloat(cs.fontSize) * Math.max(0.65, k)}px`;
}

// Programın yalnız açıklama satırları çevrilir; komutlar ve adlar aynı kalır. Sözlük anahtarı "// …" ile başlar.
function kodCevir(e) {
  const y = e.localName === 'pre' ? e : e.closest('pre');
  for (const c of y.querySelectorAll('.c')) { const v = cevir(c.textContent); if (v !== c.textContent) c.textContent = v; }
}
export const kodYazi = (s) => (EN ? s.split('\n').map((l) => l.replace(/(^|[^:])(\/\/.*)$/, (_, a, b) => a + cevir(b))).join('\n') : s);

const OZN = ['aria-label', 'placeholder', 'title', 'alt'];
export function ogeCevir(el) {
  if (el.hasAttribute('data-tr')) return;
  if (el.localName === 'pre') return kodCevir(el);
  if (ATLA.has(el.localName)) return;
  for (const a of OZN) if (el.hasAttribute(a)) { const s = el.getAttribute(a), y = cevir(s, true); if (y !== s) el.setAttribute(a, y); }
  if (el.localName === 'input' && el.inputMode === 'decimal' && /^\d+,\d+$/.test(el.value)) el.value = el.value.replace(',', '.');
  // Cümle birkaç parçaya bölünmüşse bütün olarak çevrilir
  const yazi = [...el.childNodes].filter((n) => n.nodeType === 3 && n.data.trim()).length;
  // Tek harf ve alt simge ("U<sub>tt</sub>"): yalnız sözlükte tam karşılığı varsa bütün çevrilir
  const simge = yazi === 1 && el.children.length === 1 && el.firstElementChild.localName === 'sub' && D.has(sade(anahtar(el, [])).replace(ETIKET, (m) => (m[0] === '<' ? m : '#')));
  let yok = 0;
  if (simge || yazi > 1 || (yazi && [...el.children].some((e) => saydam(e) && !/^su[bp]$/.test(e.localName) && /[a-zçğıöşü]{2}/i.test(e.textContent)))) {
    const kids = [], k = sade(anahtar(el, kids));
    // Etiket numaraları sayı sayılmasın
    const nums = [], key = k.replace(ETIKET, (m) => (m[0] === '<' ? m : (nums.push(m), '#')));
    const v = parcali(key) ?? (D.has(key) ? null : kural(key, D)) ?? bul(key);
    if (v != null) { yerlestir(el, doldur(v, nums), kids); if (el.localName === 'text') sigdir(el); for (const e of kids) if (!saydam(e)) ogeCevir(e); return; }
    yok = 1;
  }
  sessiz += yok;
  for (const n of [...el.childNodes]) {
    if (n.nodeType === 1) ogeCevir(n);
    else if (n.nodeType === 3 && n.data.trim()) { const y = cevir(n.data); if (y !== n.data) { n.data = y; const t = el.closest('text'); if (t) sigdir(t); } }
  }
  sessiz -= yok;
}

// Çevirisi biten öğrenme birimleri; sözlükleri js/en/<birim>.js, ilk gerektiğinde yüklenir
export const BIRIM_EN = ['tee9-1', 'tee9-2', 'tee9-3', 'tee9-4', 'tee9-5', 'tee9-6', 'tee9-7', 'tee9-8', 'mk11-1', 'mk11-2', 'mk11-3'];
export const BOLUM_EN = ['proje', 'ariza', 'sozluk']; // birim dışı bölümlerin sözlükleri
const yuklu = new Set(), inen = new Map(); // inen: indirmesi süren sözlükler
export function birimYukle(ids) {
  const g = ids.filter((x) => (BIRIM_EN.includes(x) || BOLUM_EN.includes(x)) && !yuklu.has(x));
  if (!EN || !g.length) return null;
  for (const x of g) if (!inen.has(x)) inen.set(x, import(`./en/${x}.js`).then((m) => sozlukEkle(m.default, x), () => {}).then(() => { yuklu.add(x); inen.delete(x); }));
  return Promise.all(g.map((x) => inen.get(x)));
}

// Henüz çevrilmemiş içerik: Türkçe kalır, üstte not görünür
export const HAZIR = new Map(); // çevrilmiş konu -> birimi
export function turkceKalir(el, not = true) {
  if (!EN) return;
  el?.setAttribute('data-tr', '');
  document.getElementById('dilNot').hidden = !not;
}
export function dilTemizle(view) { if (EN) { view.removeAttribute('data-tr'); document.getElementById('dilNot').hidden = true; } }

export function dilBaslat() {
  document.documentElement.lang = 'en';
  document.title = cevir(document.title);
  ogeCevir(document.body);
  const ayar = { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: OZN };
  const g = new MutationObserver((l) => {
    const s = new Set();
    for (const m of l) {
      if (m.type === 'childList') { for (const n of m.addedNodes) s.add(n.nodeType === 1 && !(ICI.has(n.localName) && m.target.localName !== 'body') ? n : m.target); } else s.add(m.type === 'characterData' ? m.target.parentElement : m.target);
    }
    for (const e of s) if (e?.isConnected && !e.closest('[data-tr]')) { if (e.closest('pre')) kodCevir(e); else if (!e.closest('code')) ogeCevir(e); }
    g.takeRecords();
  });
  g.observe(document.body, ayar);
}
