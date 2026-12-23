// Yazdırılabilir föy: uygulama föyünün A4 kâğıda uygun, boş doldurulan hâli
import { $, $$, store, esc, num, parseNum, UNITS } from './util.js';
import { birimById, kitapOf } from './kitap.js';
import { uygOf, foyKayit, DEF_UNIT, SYM, fmt } from './foy.js';
import { codeBox } from './topics-sim.js';

const nokta = '<i class="yz-bos"></i>';
const cizgi = (n) => '<div class="yz-cizgi"></div>'.repeat(n);
// Aynı şekil art arda gelirse bir kez basılır; renk geçişi kimlikleri her çizimde farklı olduğundan sayılmaz
const iz = (s) => s.replace(/\b(id="|url\(#|href="#)([a-zA-Z_-]+)\d+/g, '$1$2');

export function mountYazdir(el, bid, n) {
  const b = birimById(bid), u = uygOf(b.id, n), saved = foyKayit(b.id, n) || {};
  const birim = (id, kind, du) => { const m = Number(saved['vu_' + id]); return UNITS[kind].find(([x, k]) => (m ? k === m : x === du)) || UNITS[kind][0]; };
  // Hazırlık bölümünde yazılan değerler; geçersizse başlangıç değeri
  const giris = u.inputs.map(([id, kind, , val, lb, du = DEF_UNIT[kind]]) => {
    const y = parseNum(saved['v_' + id]), ok = y > 0, [ad, k] = ok ? birim(id, kind, du) : UNITS[kind].find(([x]) => x === du);
    const x = ok ? y : parseNum(val);
    return { id, x: x * k, ad: lb || (id === 'E' ? 'Kaynak gerilimi' : id === 'R' ? 'Direnç' : id), yaz: `${String(x).replace('.', ',')} ${ad}` };
  });
  const rows = u.rows(Object.fromEntries(giris.map((g) => [g.id, g.x])), () => NaN);
  const ops = { anahtar: false, puan: true };

  function cevap([, kind, calc, , , , formula, o = {}]) {
    const A = ops.anahtar;
    if (kind === 'K') return `<ul class="yz-kutu">${formula.map((t) => `<li>${t}</li>`).join('')}</ul>`;
    if (kind === 'G') return `<ul class="yz-kutu yz-sec">${formula.map((t, k) => `<li class="${A && k + 1 === calc ? 'on' : ''}">${t}</li>`).join('')}</ul>`;
    const br = o.du || DEF_UNIT[kind], neg = o.neg ? '−' : '';
    const kat = UNITS[kind].find(([x]) => x === br)?.[1] || 1, say = (x) => num(+(x / kat).toPrecision(4), 3);
    const s = A ? '' : `<p class="yz-olc"><span>${o.lbl || 'Ölçtüğüm değer'}:</span>${nokta}<b>${br}</b></p>`;
    if (o.free) return A ? '<p class="yz-cvp">Öğrenci kendi ölçtüğünü yazar.</p>' : s;
    if (o.range) return A ? `<p class="yz-cvp">Beklenen: <b>${neg}${say(o.range[0])} ile ${neg}${say(o.range[1])}${kind === 'Q' ? '' : ' '}${br || SYM[kind]}${br || SYM[kind] ? ' ' : ''}arası</b></p>` : s;
    const ad = o.exp || (!formula ? 'Karşılaştırdığım değer' : /[=×/+−]/.test(formula) ? 'Hesapladığım değer' : 'Olması gereken'), f = formula ? ` <small>${formula}</small>` : '';
    if (A) return `<p class="yz-cvp">${o.exp || 'Beklenen'}: <b>${calc > 0 ? neg + fmt(calc, kind) : 'öğrencinin ölçümüne göre'}</b>${f && ' ·' + f}</p>`;
    return `${s}<p class="yz-olc"><span>${ad}:</span>${nokta}<b>${br}</b></p>${f ? `<p class="yz-frm">${f}</p>` : ''}`;
  }

  function adimlar() {
    const gor = new Map(); let sonKod = '';
    const kart = rows.map((r, i) => {
      const [ad, , , , how, fig, , o] = r, f = fig(), k = iz(f), once = gor.get(k);
      if (once === undefined) gor.set(k, i + 1);
      const kod = o?.kod && o.kod !== sonKod ? codeBox(o.kod).replace(/<button[\s\S]*?<\/button>/, '') : '';
      if (kod) sonKod = o.kod;
      return { kod, uzun: kod && o.kod.trim().split('\n').length > 34, h: `<section class="yz-adim"><h3><i>${i + 1}</i>${ad}</h3>${once === undefined ? `<div class="yz-sekil">${f}</div>` : `<p class="yz-ayni">Şekil ${once}. adımdakiyle aynı.</p>`}<p>${how}</p>${cevap(r)}</section>` };
    });
    // İkişerli satırlar; adımın programı varsa yanında, uzunsa altında durur
    let out = '', cift = [];
    const bas = () => { if (cift.length) out += `<div class="yz-satir">${cift.join('')}${cift.length === 1 ? '<section class="yz-adim yz-yok"></section>' : ''}</div>`; cift = []; };
    kart.forEach((x) => { if (x.kod) { bas(); out += x.uzun ? `<div class="yz-satir">${x.h}</div>${x.kod}` : `<div class="yz-satir">${x.h}<div class="yz-kod">${x.kod}</div></div>`; } else { cift.push(x.h); if (cift.length === 2) bas(); } });
    bas();
    return out;
  }

  function kagit() {
    const okul = store.get('foy_okul', ''), hesap = rows.some(([, k, , , , , , o]) => !'KG'.includes(k) && !o?.free && !o?.range);
    const guv = u.note || u.warn || 'Devreyi kurarken ve değiştirirken <b>enerjiyi kes</b>. Enerjiyi öğretmenin kontrol ettikten sonra ver.';
    $('.yz-kagit', el).innerHTML = `
      <header>${okul ? `<p class="yz-okul">${esc(okul)}</p>` : ''}<p class="yz-ust">${kitapOf(b).sinif} · ${b.no}. Öğrenme Birimi · Uygulama ${n}${ops.anahtar ? ' · <b>CEVAP ANAHTARI</b>' : ''}</p><h1>${u.title}</h1></header>
      ${ops.anahtar ? '' : `<table class="yz-kim"><tr><td>Adı Soyadı:</td><td>Sınıfı ve No:</td><td>Tarih:</td></tr></table>`}
      <p><b>Amaç:</b> ${u.amac}</p>
      <p><b>Malzemeler:</b> ${u.malzeme.join(' · ')}</p>
      ${giris.length ? `<p><b>${u.inH || 'Kullanılacak değerler'}:</b> ${giris.map((g) => `<span class="nw">${g.ad} = <b>${g.yaz}</b></span>`).join(' · ')}</p>` : ''}
      <div class="yz-guv"><b>${u.note ? 'Not' : 'Güvenlik'}:</b> ${guv}${u.hv && !/230 V/.test(guv) ? ` ${u.hv}` : ''}</div>
      ${u.resim ? `<h2>Ölçülü resim</h2><p>Bütün ölçüler milimetredir (mm).</p><div class="yz-resim">${u.resim.map(([a, f, c]) => `<section><h3>${a}</h3><div class="yz-sekil">${f()}</div>${c ? `<p>${c}</p>` : ''}</section>`).join('')}</div>` : ''}
      <h2>İşlem basamakları</h2>
      ${adimlar()}
      <div class="yz-son"><h2>Sonuç</h2>
      ${ops.anahtar ? `${u.learn ? `<p>${u.learn}</p>` : ''}${u.why ? `<p><b>Fark neden olur?</b> ${u.why}</p>` : ''}${!u.learn && !u.why ? '<p>Beklenen değerler işlem basamaklarında yazılıdır.</p>' : ''}`
    : `${hesap ? `<p>Ölçtüğün değerler hesapladıklarınla uyuşuyor mu? Uyuşmuyorsa nedeni ne olabilir?</p>${cizgi(2)}` : ''}<p>Bu uygulamadan ne öğrendin?</p>${cizgi(2)}`}
      ${u.after ? `<p><b>Bir de dene:</b> ${u.after}</p>` : ''}
      ${u.end ? `<p><b>İş bitince:</b> ${u.end}</p>` : ''}</div>
      ${ops.puan && !ops.anahtar ? `<table class="yz-puan"><tr><th style="width:19%">Değerlendirme</th><th>İş güvenliği</th><th>İşlem sırası</th><th>${rows.some(([, k]) => !'KG'.includes(k)) ? 'Ölçüm ve sonuç' : 'İşin doğruluğu'}</th><th>Düzen ve temizlik</th><th>Süre</th><th>Toplam</th></tr><tr><td>Puan</td>${'<td></td>'.repeat(6)}</tr></table><p class="yz-imza">Öğretmenin adı ve imzası:</p>` : ''}`;
  }

  el.innerHTML = `
    <div class="yz-ayar">
      <a class="back" href="#/uygulama/${b.id}/${n}">← Uygulamaya dön</a>
      <div class="card">
        <h1>Föyü yazdır</h1>
        <label class="field"><span class="lbl">Okulun adı (istersen)</span><span class="ui"><input id="yzOkul" type="text" maxlength="90" autocomplete="off" value="${esc(store.get('foy_okul', ''))}"></span></label>
        <div class="fy-chk"><label><input type="checkbox" data-o="puan" checked><span>Değerlendirme tablosu olsun</span></label>
        <label><input type="checkbox" data-o="anahtar"><span>Cevap anahtarı olarak yazdır</span></label></div>
        <button class="btn block" data-a="yaz">Yazdır</button>
        <p class="small muted">Yazdırma penceresinde kâğıdı <b>A4</b> ve <b>dikey</b> seç. “PDF olarak kaydet” de seçebilirsin.</p>
      </div>
    </div>
    <article class="yz-kagit" aria-label="Föyün önizlemesi"></article>`;
  $('#yzOkul', el).addEventListener('input', (e) => { store.set('foy_okul', e.target.value.trim()); kagit(); });
  $$('[data-o]', el).forEach((x) => x.addEventListener('change', () => { ops[x.dataset.o] = x.checked; kagit(); }));
  $('[data-a=yaz]', el).addEventListener('click', () => window.print());
  kagit();
}
