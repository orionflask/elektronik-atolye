// Ortak yardımcılar

export const $ = (sel, root = document) => root.querySelector(sel);
export const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

// Kalıcı kayıt (localStorage, "ea_" önekiyle)
export const store = {
  get(key, def) {
    try {
      const v = localStorage.getItem('ea_' + key);
      return v == null ? def : JSON.parse(v);
    } catch { return def; }
  },
  set(key, val) {
    try { localStorage.setItem('ea_' + key, JSON.stringify(val)); } catch { /* kota dolu olabilir */ }
  },
};

// Sayıyı Türkçe biçimde (virgüllü) ve en fazla `digits` anlamlı basamakla yaz
export function num(x, digits = 3) {
  if (!isFinite(x)) return '—';
  const r = Number(Number(x).toPrecision(digits));
  return r.toLocaleString('tr-TR', { maximumFractionDigits: 10 });
}

const PREFIXES = [[1e9, 'G'], [1e6, 'M'], [1e3, 'k'], [1, ''], [1e-3, 'm'], [1e-6, 'µ'], [1e-9, 'n'], [1e-12, 'p']];

// Birim önekiyle yaz: si(4700, 'Ω') -> "4,7 kΩ"
export function si(v, unit, digits = 3) {
  if (v == null || !isFinite(v)) return '—';
  if (v === 0) return '0 ' + unit;
  const a = Math.abs(v);
  for (const [m, p] of PREFIXES) {
    if (a >= m * 0.9995) return num(v / m, digits) + ' ' + p + unit;
  }
  return num(v / 1e-12, digits) + ' p' + unit;
}

// "4,7" / "4.7" -> 4.7 ; boşsa NaN
export function parseNum(s) {
  if (s == null) return NaN;
  s = String(s).trim().replace(/\s/g, '').replace(',', '.');
  if (s === '' || s === '.' || s === '-') return NaN;
  return Number(s);
}

export function esc(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

export function shuffle(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// Birim seçmeli giriş alanları
export const UNITS = {
  V: [['mV', 1e-3], ['V', 1], ['kV', 1e3]],
  A: [['µA', 1e-6], ['mA', 1e-3], ['A', 1]],
  R: [['Ω', 1], ['kΩ', 1e3], ['MΩ', 1e6]],
  W: [['mW', 1e-3], ['W', 1], ['kW', 1e3]],
  C: [['pF', 1e-12], ['nF', 1e-9], ['µF', 1e-6]],
  L: [['µH', 1e-6], ['mH', 1e-3], ['H', 1]],
  T: [['µs', 1e-6], ['ms', 1e-3], ['s', 1]],
  M: [['mV', 1e-3], ['V', 1]],
  H: [['Hz', 1]],
  E: [['kWh', 1]],
  X: [['', 1]], // birimsiz (cosφ)
  N: [['kez', 1]],
  J: [['imp/kWh', 1]],
  D: [['dk', 60], ['saat', 3600]],
  U: [['m', 1]],
  S: [['m²', 1]],
  Z: [['mm', 1]],
  Y: [['lx', 1]],
  P: [['d/dk', 1]],
  B: [['dB(A)', 1]],
  O: [['°C', 1]],
  Q: [['°', 1]],
  I: [['', 1]], // analogRead sayısı
};

export function unitField(id, label, kind, defUnit, value = '', placeholder = '') {
  const opts = UNITS[kind].map(([n, m]) => `<option value="${m}"${n === defUnit ? ' selected' : ''}>${n}</option>`).join('');
  return `<label class="field"><span class="lbl">${label}</span><span class="ui">
    <input id="${id}" type="text" inputmode="decimal" autocomplete="off" placeholder="${placeholder}" value="${value}">
    <select id="${id}_u" aria-label="${label} birimi">${opts}</select></span></label>`;
}

// Alanın değerini temel birime (V, A, Ω, W) çevirip döndür; boşsa NaN
export function readUnit(root, id) {
  const v = parseNum($('#' + id, root).value);
  return v * Number($('#' + id + '_u', root).value);
}

// Standart direnç serileri
export const E12 = [1.0, 1.2, 1.5, 1.8, 2.2, 2.7, 3.3, 3.9, 4.7, 5.6, 6.8, 8.2];

// r değerine eşit ya da ondan büyük en küçük E12 değeri
export function e12Up(r) {
  if (!(r > 0)) return NaN;
  const dec = Math.pow(10, Math.floor(Math.log10(r)));
  for (const k of [1, 10]) {
    for (const e of E12) {
      const v = +(e * dec * k).toPrecision(3);
      if (v >= r * 0.999) return v;
    }
  }
  return NaN;
}

// r değerine en yakın E12 değeri
export function e12Near(r) {
  if (!(r > 0)) return NaN;
  const dec = Math.pow(10, Math.floor(Math.log10(r)));
  let best = NaN, diff = Infinity;
  for (const k of [0.1, 1, 10]) {
    for (const e of E12) {
      const v = +(e * dec * k).toPrecision(3);
      const d = Math.abs(Math.log(v / r));
      if (d < diff) { diff = d; best = v; }
    }
  }
  return best;
}

// Küçük çizgi simgeleri
const ICONS = {
  resistor: '<path d="M2 12h4l2-4 3 8 3-8 3 8 2-4h3"/>',
  ohm: '<path d="M5 20h4v-3a7 7 0 1 1 6 0v3h4"/>',
  led: '<path d="M8 21v-5M16 21v-5M6 16h12M7 16V9a5 5 0 0 1 10 0v7"/><path d="M19 4l2-2M21 7h2"/>',
  sp: '<path d="M3 7h5l1-2 2 4 2-4 1 2h7M3 17h5l1-2 2 4 2-4 1 2h7M3 7v10M21 7v10"/>',
  divider: '<path d="M12 2v4l-3 1 6 2-6 2 6 2-3 1v3M12 17v5M12 12h7"/>',
  cap: '<path d="M2 12h8M14 12h8M10 5v14M14 5v14"/>',
  chip: '<rect x="6" y="4" width="12" height="16" rx="2"/><path d="M3 8h3M3 12h3M3 16h3M18 8h3M18 12h3M18 16h3"/>',
  opamp: '<path d="M7 4v16l13-8z"/><path d="M2 8h5M2 16h5M20 12h3M9 8h2M10 15v2M9 16h2"/>',
  reg: '<rect x="4" y="4" width="16" height="10" rx="2"/><path d="M8 14v6M12 14v6M16 14v6"/>',
  book: '<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z"/><path d="M4 21V5M8 7h7"/>',
  proje: '<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z"/>',
  ariza: '<path d="M14.7 6.3a4 4 0 0 0-5.4 5L4 16.6V20h3.4l5.3-5.3a4 4 0 0 0 5-5.4l-2.4 2.4-2.6-.4-.4-2.6z"/>',
  sozluk: '<path d="M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3z"/><path d="M9 15l3-7 3 7M10 13h4"/>',
  ara: '<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/>',
  check: '<circle cx="12" cy="12" r="9"/><path d="M8 12l3 3 5-6"/>',
};
export function icon(name) {
  return `<svg viewBox="0 0 24 24" aria-hidden="true">${ICONS[name] || ''}</svg>`;
}


export const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
// Sayfadan çıkınca durur, gizli sekmede çizmez
export function animate(el, draw) {
  let last = performance.now();
  const f = (now) => {
    if (!el.isConnected) return;
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    if (el.offsetParent) draw(dt);
    requestAnimationFrame(f);
  };
  requestAnimationFrame(f);
}
