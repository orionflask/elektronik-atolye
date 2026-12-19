// 11. sınıf 2.5 Algoritma ve akış diyagramı
import { $, $$ } from './util.js';
import { mountTabs, mountMcq } from './topics-b6.js';
import { rows } from './topics-diode.js';
import { pic, t, line, INK } from './topics-solder.js';
import { deckOf, tabs, choose, pick } from './topics-vam.js';
import { example } from './topics-guc.js';
import { code } from './topics-ard.js';
import { fig } from './topics-uno.js';

const OR = '#e07b1f', GREY = '#7b868c';
const shape = { // x, y merkez
  bas: (x, y, w, h) => `<rect x="${x - w / 2}" y="${y - h / 2}" width="${w}" height="${h}" rx="${h / 2}"`,
  oku: (x, y, w, h) => `<path d="M${x - w / 2 + 14} ${y - h / 2}H${x + w / 2}L${x + w / 2 - 14} ${y + h / 2}H${x - w / 2}Z"`,
  isl: (x, y, w, h) => `<rect x="${x - w / 2}" y="${y - h / 2}" width="${w}" height="${h}"`,
  kar: (x, y, w, h) => `<path d="M${x} ${y - h / 2}L${x + w / 2} ${y}L${x} ${y + h / 2}L${x - w / 2} ${y}Z"`,
};
const node = (k, x, y, w, h, s, on) => `${shape[k](x, y, w, h)} fill="${on ? OR : '#fff'}" stroke="${on ? '#8a4f17' : INK}" stroke-width="2.5"/><text x="${x}" y="${y + 5}" font-size="15" font-weight="800" fill="${on ? '#fff' : INK}" text-anchor="middle">${s}</text>`;
const arr = (d, x, y, a, on) => { const c = on ? OR : GREY; return `${line(d, c, on ? 4 : 2.5)}<path d="M0 0L-6 -11H6Z" transform="translate(${x} ${y}) rotate(${a})" fill="${c}"/>`; };

/* ---------- Semboller ---------- */
const SYM = {
  bas: ['Başla / Bitir', 'Uçları yuvarlak kutu', 'Programın başladığı ya da bittiği yer.', 'Başla'],
  oku: ['Giriş / çıkış', 'Yatık dörtgen', 'Dışarıdan bilgi alır ya da dışarıya bilgi verir.', 'Butonu oku'],
  isl: ['İşlem', 'Dikdörtgen', 'İçine yapılacak iş yazılır.', 'LED’i yak'],
  kar: ['Karar', 'Baklava dilimi', 'İçine soru yazılır. İki çıkışı vardır: <b>Evet</b> ve <b>Hayır</b>.', 'Basılı mı?'],
  ok: ['Ok', 'Çizgi ve uç', 'Sıradaki adımı gösterir.', ''],
};
const symFig = (k, s = SYM[k][3]) => pic(320, 130, k === 'ok' ? arr('M160 18V98', 160, 112, 0, 1) : k === 'kar' ? `${node(k, 160, 52, 180, 80, s, 1)}${line('M252 52H300M160 94V122', GREY, 2.5)}${t(276, 44, 'Hayır', 'middle', 14)}${t(168, 116, 'Evet', 'start', 14)}` : node(k, 160, 64, 180, 54, s, 1), s ? `Akış diyagramı sembolü: ${SYM[k][0]}` : 'Akış diyagramı sembolü');

/* ---------- Örnek işler ---------- */
// l: oku, soru, evet işi, hayır işi · a: algoritmadaki cümleler · g: girdi adı, evet hâli, hayır hâli · c: sonuçlar
const JOB = {
  btn: { ad: 'Butonlu LED', l: ['Butonu oku', 'Basılı mı?', 'LED’i yak', 'LED’i söndür'], a: ['LED’i yak', 'LED’i söndür'], g: ['Buton', 'Basılı', 'Serbest'], c: ['LED yanıyor', 'LED sönük'], k: 'digitalRead(2)', s: 'b == LOW' },
  ldr: { ad: 'Gece lambası', l: ['Işığı oku', 'Karanlık mı?', 'Lambayı yak', 'Söndür'], a: ['lambayı yak', 'lambayı söndür'], g: ['Ortam', 'Karanlık', 'Aydınlık'], c: ['Lamba yanıyor', 'Lamba sönük'], k: 'analogRead(A0)', s: 'b < 300' },
  fan: { ad: 'Soğutma fanı', l: ['Sıcaklığı oku', '30 °C üstü mü?', 'Fanı çalıştır', 'Fanı durdur'], a: ['fanı çalıştır', 'fanı durdur'], g: ['Sıcaklık', '35 °C', '22 °C'], c: ['Fan dönüyor', 'Fan duruyor'], k: 'sicaklikOku()', s: 'b > 30' },
  prk: { ad: 'Park sensörü', l: ['Mesafeyi oku', '20 cm altı mı?', 'Zili çal', 'Zili sustur'], a: ['zili çal', 'zili sustur'], g: ['Mesafe', '12 cm', '90 cm'], c: ['Zil çalıyor', 'Zil susuyor'], k: 'mesafeOku()', s: 'b < 20' },
};
// on: 0 başla, 1 oku, 2 karar, 3 evet, 4 hayır. path: 'e' | 'h'. on < 0 ve path varsa bütün yol boyanır
const flow = (j, on = -1, path = '') => {
  const e = path === 'e', h = path === 'h', f = on < 0 && !!path;
  const is = (i) => on === i || (f && (i < 3 || (i === 3 && e) || (i === 4 && h)));
  return pic(320, 326, `${arr('M160 42V62', 160, 72, 0, f)}${arr('M160 114V128', 160, 140, 0, f)}
  ${arr('M62 182H52V232', 52, 245, 0, (f || on === 3) && e)}${arr('M258 182H268V232', 268, 245, 0, (f || on === 4) && h)}
  ${line('M80 288V312H312V92', GREY, 2.5)}${line('M236 288V312', GREY, 2.5)}${arr('M312 92H252', 244, 92, 90)}
  ${node('bas', 160, 24, 110, 34, 'Başla', is(0))}${node('oku', 160, 92, 168, 40, j.l[0], is(1))}${node('kar', 160, 182, 196, 84, j.l[1], is(2))}
  ${node('isl', 80, 266, 146, 42, j.l[2], is(3))}${node('isl', 236, 266, 140, 42, j.l[3], is(4))}
  ${t(18, 172, 'Evet', 'start', 15)}${t(304, 172, 'Hayır', 'end', 15)}`, `${j.ad} akış diyagramı`);
};
const algo = (j) => `<ol class="al-ol"><li>Başla.</li><li>${j.l[0]}.</li><li>${j.l[1]} <b>Evet</b> ise ${j.a[0]}. <b>Hayır</b> ise ${j.a[1]}.</li><li>2. adıma dön.</li></ol>`;

/* ---------- İzle ---------- */
function mountTrace(P) {
  const s = { k: 'btn', g: 0, n: 0, r: 0, path: '', c: -1 }; // g: seçilen durum, r: programın okuduğu durum
  const go = (f) => {
    const j = JOB[s.k];
    const say = ['Program başladı', `${j.g[0]} okundu: ${j.g[s.r ? 1 : 2]}`, `${j.l[1]} ${s.path === 'e' ? 'Evet' : 'Hayır'}`, j.l[2], j.l[3]][s.n];
    P.innerHTML = `<div class="chips">${Object.entries(JOB).map(([k, v]) => `<button class="chip ${k === s.k ? 'on' : ''}" aria-pressed="${k === s.k}" data-k="${k}">${v.ad}</button>`).join('')}</div>
      <div class="small muted" style="margin-top:12px">${j.g[0]}</div><div class="seg" style="margin-top:4px">${[[1, j.g[1]], [0, j.g[2]]].map(([v, n]) => `<button data-g="${v}" aria-pressed="${s.g === v}" class="${s.g === v ? 'on' : ''}">${n}</button>`).join('')}</div>
      ${fig(flow(j, s.n, s.path))}${rows([['Şu an', say], ['Sonuç', s.c < 0 ? 'Henüz yok' : j.c[s.c ? 0 : 1], s.n > 2]])}
      <button class="btn block" data-next>Sonraki adım</button>`;
    $$('[data-k]', P).forEach((b) => b.addEventListener('click', () => { Object.assign(s, { k: b.dataset.k, n: 0, path: '', c: -1 }); go(`[data-k=${s.k}]`); }));
    $$('[data-g]', P).forEach((b) => b.addEventListener('click', () => { s.g = +b.dataset.g; go(`[data-g="${s.g}"]`); }));
    $('[data-next]', P).addEventListener('click', () => {
      if (s.n === 0 || s.n > 2) { s.n = 1; s.r = s.g; s.path = ''; }
      else if (s.n === 1) { s.n = 2; s.path = s.r ? 'e' : 'h'; }
      else { s.n = s.path === 'e' ? 3 : 4; s.c = s.r; }
      go('[data-next]');
    });
    if (f) $(f, P).focus({ preventScroll: true });
  };
  go();
}

/* ---------- Değerli örnek ---------- */
const VAL = {
  ldr: { ad: 'Işık sensöründen okunan', u: '', e: [250, 300, 400], v: [80, 150, 520, 700, 910], q: (e) => `${e} altı mı?`, y: (v, e) => v < e },
  fan: { ad: 'Okunan sıcaklık', u: ' °C', e: [28, 30, 35], v: [18, 24, 27, 38, 41], q: (e) => `${e} °C üstü mü?`, y: (v, e) => v > e },
  prk: { ad: 'Okunan mesafe', u: ' cm', e: [15, 20, 30], v: [8, 12, 45, 80, 120], q: (e) => `${e} cm altı mı?`, y: (v, e) => v < e },
};
const mk = () => { const k = pick(Object.keys(VAL)); return { k, e: pick(VAL[k].e), v: pick(VAL[k].v) }; };
const jobOf = (r) => { const j = JOB[r.k]; return { ...j, l: [j.l[0], VAL[r.k].q(r.e), j.l[2], j.l[3]] }; };
const yes = (r) => VAL[r.k].y(r.v, r.e);
const ask = (r) => `${VAL[r.k].ad}: <b>${r.v}${VAL[r.k].u}</b>.`;

/* ---------- Alıştırma ---------- */
const S4 = ['bas', 'oku', 'isl', 'kar'];
const aNext = deckOf(() => [
  ...S4.map((k) => () => ['Bu sembolün adı nedir?', SYM[k][0], S4.filter((x) => x !== k).map((x) => SYM[x][0]), SYM[k][2], symFig(k, '')]),
  ...[0, 1, 2].map(() => () => { const r = mk(), j = jobOf(r), y = yes(r); return [`${ask(r)} Sonuç ne olur?`, j.c[y ? 0 : 1], [j.c[y ? 1 : 0], 'Program durur'], `${j.l[1]} ${y ? 'Evet' : 'Hayır'}.`, flow(j)]; }),
  () => ['“LED’i yak” hangi sembole yazılır?', 'Dikdörtgene', ['Baklava dilimine', 'Uçları yuvarlak kutuya', 'Oka'], 'Yapılacak iş dikdörtgene yazılır.'],
  () => ['“Sıcaklık 30’dan büyük mü?” hangi sembole yazılır?', 'Baklava dilimine', ['Dikdörtgene', 'Yatık dörtgene', 'Uçları yuvarlak kutuya'], 'Cevabı evet ya da hayır olan soru, karardır.'],
  () => ['Önce hangisi yapılır?', 'Algoritma yazılır', ['Program yüklenir', 'Program derlenir', 'Hata aranır'], 'Önce ne yapılacağı düşünülür, sonra kod yazılır.'],
  () => ['Karar sembolünden kaç yol çıkar?', '2', ['1', '3', '4'], 'Evet yolu ve Hayır yolu.', symFig('kar')],
  () => ['Okun başa dönmesi ne demektir?', 'İş sürekli tekrarlanır', ['Program kapanır', 'Program silinir', 'Hata vardır'], 'Arduino’da <code>loop()</code> da böyle sürekli döner.', flow(JOB.btn)],
]);

export const ALGO_TOPIC = {
  id: 'algoritma', title: 'Algoritma ve Akış Diyagramı', short: 'Semboller, adım adım izleme, koda geçiş',
  html: tabs([['sem', 'Sembol'], ['yaz', 'Yaz'], ['izl', 'İzle'], ['orn', 'Örnek'], ['soru', 'Alıştırma']], 'al'),
  mount: (el) => {
    $('#alsem', el).insertAdjacentHTML('beforebegin', '<p><b>Algoritma</b>, bir işin adım adım tarifidir. <b>Akış diyagramı</b> bu tarifin çizilmiş hâlidir.</p>');
    choose($('#alsem', el), [['k', Object.entries(SYM).map(([k, v]) => [k, v[0]])]], ([k], c) => `${c(0)}${fig(symFig(k))}${rows([['Biçimi', SYM[k][1]]])}<p>${SYM[k][2]}</p>`);
    choose($('#alyaz', el), [['k', Object.entries(JOB).map(([k, v]) => [k, v.ad])]], ([k], c) => `${c(0)}<h3>1. Adımlarını yaz</h3>${algo(JOB[k])}<h3>2. Diyagramını çiz</h3>${fig(flow(JOB[k]))}<h3>3. Koda çevir</h3>${code(`
void loop() {
  int b = ${JOB[k].k}; // oku
  if (${JOB[k].s}) { // karar
    digitalWrite(13, HIGH); // evet
  } else {
    digitalWrite(13, LOW); // hayır
  }
}`)}<p class="small muted">${k === 'btn' ? 'Buton pin ile GND arasına bağlıdır. Basılınca LOW okunur.' : k === 'ldr' ? 'Bu devrede ortam karardıkça okunan sayı küçülür.' : 'Okuma komutu kısaltıldı. Sensörü okuyan satırlar ayrıca yazılır.'} Kodu ezberleme, diyagramla eşleştir.</p>`);
    mountTrace($('#alizl', el));
    $('#alizl', el).insertAdjacentHTML('afterend', '<div class="tip"><b>Dene</b>Üstteki durumu değiştir. Sonuç hemen değişmez. Program <b class="in">yeniden okuyunca</b> değişir.</div>');
    example($('#alorn', el), { k: 'fan', e: 30, v: 38 }, mk, (r, o) => { const j = jobOf(r), y = yes(r); return `<p>${ask(r)} Hangi yoldan gidilir, sonuç ne olur?</p>${fig(flow(j, -1, o ? (y ? 'e' : 'h') : ''))}${o ? rows([[j.l[1], y ? 'Evet' : 'Hayır'], ['Sonuç', j.c[y ? 0 : 1], 1]]) : ''}`; });
    mountMcq($('#alsoru', el), aNext); mountTabs(el);
  },
};
export { flow, JOB, symFig };
