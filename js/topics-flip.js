// 11. sınıf 1.8 Flip-floplar: SR tutucu; D, JK ve T; 7474; ikiye bölme
import { $, $$ } from './util.js';
import { mountTabs, mountMcq } from './topics-b6.js';
import { rows, chips } from './topics-diode.js';
import { pic, line, INK } from './topics-solder.js';
import { deckOf, tabs, pick } from './topics-vam.js';
import { example } from './topics-guc.js';
import { fig, tw } from './topics-sim.js';
import { govde } from './topics-lojik.js';
import { kar, rnd, dokun, odak } from './topics-yedi.js';

const BL = '#1f62a8', GR = '#1c8a4c', GY = '#8b949a', OR = '#e07b1f', ON = '#fbd3a6', YL = '#ffc928', RED = '#d32f2f';
const uz = (t) => `<i style="font-style:normal;border-top:2px solid;padding-top:1px;display:inline-block;line-height:1.15">${t}</i>`;   // üstü çizgili
export const QD = uz('Q'), SD = uz('S'), RD = uz('R');
export const tc = (x, y, t, z, c = INK, cz = 0, a) => `${tw(x, y, t, z, c, a)}${cz ? `<path d="M${x - z * 0.36} ${y - z * 0.86}H${x + z * 0.36}" stroke="${c}" stroke-width="2"/>` : ''}`;
export const isik = (x, y, v, ad, cz) => `${v ? `<circle cx="${x}" cy="${y}" r="24" fill="${YL}" opacity=".4"/>` : ''}<circle cx="${x}" cy="${y}" r="15" fill="${v ? YL : '#fff'}" stroke="${INK}" stroke-width="2.5"/>${tw(x, y + 6, v === undefined ? '' : v, 16, INK)}${ad ? tc(x, y - 24, ad, 16, BL, cz) : ''}`;
const renk = (v) => (v === undefined ? INK : v ? OR : GY);
const ok = (x, y, c) => `<circle cx="${x}" cy="${y}" r="4" fill="${c}"/>`;

/* ===================== Zaman diyagramı ===================== */
// S: [[ad, [seviye…], renk, çizgili?]], adım genişliği otomatik; o.k: dikey kılavuz adımları, o.alt: alttaki yazılar [[adım, yazı]]
export function zaman(S, o = {}) {
  const n = o.n || Math.max(...S.map((x) => x[1].length)), x0 = 46, g = (310 - x0) / n, H = 34, X = (i) => x0 + i * g, Y = (r, v) => 16 + r * H + (v ? 0 : 20), h = S.length * H + (o.alt ? 32 : 14);
  return pic(320, h, `${(o.k || []).map((i) => `<path d="M${X(i)} 8V${S.length * H + 6}" stroke="#c3cace" stroke-width="1.5" stroke-dasharray="3 4"/>`).join('')}${S.map(([ad, v, c, cz], r) => `${tc(20, Y(r, 0) - 3, ad, 14, c || BL, cz)}${v.length ? `<path d="${v.map((a, i) => `${i ? `V${Y(r, a)}` : `M${X(0)} ${Y(r, a)}`}H${X(i + 1)}`).join('')}" fill="none" stroke="${c || BL}" stroke-width="3" stroke-linejoin="round"/>` : ''}`).join('')}${(o.alt || []).map(([i, t]) => tw(X(i), S.length * H + 24, t, o.altz || 14, INK)).join('')}`, o.ad || 'Zaman diyagramı');
}

/* ===================== SR tutucu ===================== */
// s, r: butonlar basılı mı (basılınca giriş 0); q, qd: çıkışlar; o.no: 7400 bacakları; o.tap
export function tutSema(o = {}) {
  const v = o.q !== undefined, sg = v ? 1 - o.s : undefined, rg = v ? 1 - o.r : undefined, q = o.q, d = o.qd;
  const gir = (h, y, g, b) => `<g ${o.tap ? `class="hsw" data-b="${h}" role="button" tabindex="0" aria-pressed="${!!b}" aria-label="${h} butonu, ${b ? 'basılı' : 'bırakılmış'}" style="cursor:pointer"` : ''}><rect x="0" y="${y - 24}" width="76" height="48" fill="transparent"/><rect x="4" y="${y - 19}" width="38" height="38" rx="8" fill="${b ? '#455a64' : '#dfe5e8'}" stroke="${INK}" stroke-width="2"/><circle cx="23" cy="${y}" r="${b ? 11 : 13.5}" fill="${h === 'S' ? BL : '#c79100'}" stroke="#fff" stroke-width="1.5"/>${tw(23, y + 5.5, h, 15, '#fff')}</g>${line(`M42 ${y}H124`, renk(g), 3.4)}${v ? `<rect x="56" y="${y - 12}" width="22" height="24" rx="5" fill="${g ? ON : '#fff'}" stroke="${g ? OR : GY}" stroke-width="2"/>${tw(67, y + 6, g, 16, INK)}` : ''}${tc(92, y - 8, h, 15, BL, 1)}`;
  const n = (x, y, t) => (o.no ? tw(x, y, t, 12, GR) : ''), kz = o.capraz ? 5 : 3.4;
  return pic(320, 196, `${gir('S', 42, sg, o.s)}${gir('R', 154, rg, o.r)}
${line('M170 53H262', renk(q), 3.4)}${line('M170 143H262', renk(d), 3.4)}
${line('M196 53V78L104 114V132H124', renk(q), kz)}${line('M196 143V118L104 82V64H124', renk(d), kz)}${ok(196, 53, renk(q))}${ok(196, 143, renk(d))}
<g transform="translate(122 53)">${govde('nand')}</g><g transform="translate(122 143)">${govde('nand')}</g>
${n(116, 36, 1)}${n(116, 78, 2)}${n(178, 46, 3)}${n(116, 127, 4)}${n(116, 170, 5)}${n(178, 136, 6)}${o.no ? tw(236, 103, '7400', 14, INK) : ''}
${isik(280, 53, q, 'Q')}${isik(280, 143, d, 'Q', 1)}`, `VE DEĞİL kapılı SR tutucu${v ? `, S ${sg}, R ${rg}, Q ${q}` : ''}`);
}
// Tutucunun yeni durumu
export const srYeni = (q, s, r) => (s && r ? [1, 1] : s ? [1, 0] : r ? [0, 1] : [q, 1 - q]);

function neden(box) {
  const s = { b: 0, q: 0 };
  const go = (f) => {
    box.innerHTML = `<p>Asansör butonuna basıp elini çekersin, <b>ışığı yanık kalır</b>. Devre, butona basıldığını <b>aklında tutmuştur</b>.</p><p>Şimdiye kadar gördüğümüz kapıların belleği yoktur. Giriş değişince çıkış da hemen değişir. Bilgiyi saklamak için <b>flip-flop</b> kullanılır. Bir flip-flop <b>1 bit</b> saklar: ya 0 ya 1.</p>${fig(pic(320, 168, `<rect x="6" y="52" width="60" height="60" rx="12" fill="${s.b ? '#455a64' : '#dfe5e8'}" stroke="${INK}" stroke-width="2.5"/><circle cx="36" cy="82" r="${s.b ? 17 : 21}" fill="${RED}" stroke="#fff" stroke-width="2"/>${tw(36, 134, s.b ? 'Basılı' : 'Boşta', 14, INK)}${line('M66 82H92V40H126M92 82V124H126', s.b ? OR : GY, 3.4)}<rect x="126" y="18" width="104" height="44" rx="6" fill="#fff" stroke="${INK}" stroke-width="2.5"/>${tw(178, 45, 'Kapı', 16, INK)}<rect x="126" y="102" width="104" height="44" rx="6" fill="#fff" stroke="${INK}" stroke-width="2.5"/>${tw(178, 129, 'Flip-flop', 16, INK)}${line('M230 40H270', s.b ? OR : GY, 3.4)}${line('M230 124H270', s.q ? OR : GY, 3.4)}${isik(286, 40, s.b)}${isik(286, 124, s.q)}`, `Buton ${s.b ? 'basılı' : 'boşta'}, kapı çıkışı ${s.b}, flip-flop çıkışı ${s.q}`))}<button class="btn block" data-n style="margin:10px 0">${s.b ? 'Butonu bırak' : 'Butona bas'}</button><p aria-live="polite">${s.b ? 'Buton basılı. İki lamba da yanıyor.' : s.q ? 'Buton bırakıldı. Kapının lambası <b>söndü</b>, flip-flop’unki <b>yanık kaldı</b>.' : 'Butona bas, sonra bırak. İki lambayı karşılaştır.'}</p>${s.q && !s.b ? '<button class="btn ghost block" data-z>Flip-flop’u sıfırla</button>' : ''}`;
    $('[data-n]', box).addEventListener('click', () => { s.b ^= 1; if (s.b) s.q = 1; go('[data-n]'); });
    $('[data-z]', box)?.addEventListener('click', () => { s.q = 0; go('[data-n]'); }); odak(box, f);
  };
  go();
  box.insertAdjacentHTML('afterend', '<div class="note"><b>İsim benzerliği</b><span>9. sınıfta sırayla yanıp sönen iki LED’li devreye de “flip flop” demiştik. O devre <b>kendi kendine</b> sürekli değişir. Buradaki flip-flop ise yeni bir komut gelene kadar bilgiyi <b>tutar</b>.</span></div>');
}
function srDene(box) {
  const s = { s: 0, r: 0, q: 0, qd: 1, son: '' };
  const go = (f) => {
    const m = s.s && s.r ? '<b>Yasak durum:</b> İki butona birden basılınca Q ile onun tersi olması gereken çıkış <b>ikisi de 1</b> olur. Bu durum kullanılmaz.' : s.s ? '<b>S’ye basılı:</b> Q = 1 oldu. Buna <b>kurma</b> (SET) denir. Şimdi butonu bırak.' : s.r ? '<b>R’ye basılı:</b> Q = 0 oldu. Buna <b>sıfırlama</b> (RESET) denir. Şimdi butonu bırak.' : s.son ? `Butonlar bırakıldı, Q hâlâ <b>${s.q}</b>. Devre son komutu <b>saklıyor</b>.` : 'S ya da R butonuna dokun. Yeniden dokununca buton bırakılır.';
    box.innerHTML = `<p>İki <b>VE DEĞİL KAPISI</b> birbirine çapraz bağlanınca en basit bellek ortaya çıkar. Buna <b>SR tutucu</b> denir.</p>${fig(tutSema({ s: s.s, r: s.r, q: s.q, qd: s.qd, tap: 1 }))}<p aria-live="polite">${m}</p>`;
    dokun(box, '[data-b]', (b, t) => { const k = b.dataset.b === 'S' ? 's' : 'r'; s[k] ^= 1; [s.q, s.qd] = srYeni(s.q, s.s, s.r); s.son = 1; go(t && `[data-b="${b.dataset.b}"]`); }); odak(box, f);
  };
  go();
  box.insertAdjacentHTML('afterend', `<div class="tip"><b>Neden basınca 0?</b><span>Girişler <b>low aktiftir</b>, bu yüzden üstleri çizgilidir: ${SD} ve ${RD}. Boştayken 1’dirler, basılınca 0 olurlar.</span></div><p>${QD} (Q değil), Q’nun <b>tersidir</b>. Q = 1 iken ${QD} = 0 olur.</p>`);
}
const srTab = (h) => `<table class="tbl"><tr><th>${SD}</th><th>${RD}</th><th>Q</th><th>Ne olur?</th></tr>${[['0', '1', '1', 'Kurulur'], ['1', '0', '0', 'Sıfırlanır'], ['1', '1', 'Önceki', 'Saklar'], ['0', '0', '–', 'Yasak']].map((r, i) => `<tr class="${h === i ? 'hl' : ''}">${r.map((x) => `<td>${x}</td>`).join('')}</tr>`).join('')}</table>`;
const NAS = [
  [{ s: 1, r: 0, q: 1, qd: 0 }, 0, `<b>1. S’ye bas.</b> Üst kapının bir girişi 0 olur. VE DEĞİL KAPISI’nın bir girişi 0 ise çıkışı 1’dir. <b>Q = 1</b> olur.`],
  [{ s: 1, r: 0, q: 1, qd: 0, capraz: 1 }, 0, `<b>2. Çapraz bağ çalışır.</b> Q’daki 1, alt kapıya gider. Alt kapının iki girişi de 1 olduğu için <b>${QD} = 0</b> olur. Bu 0 da üst kapıya döner.`],
  [{ s: 0, r: 0, q: 1, qd: 0, capraz: 1 }, 2, `<b>3. S’yi bırak.</b> ${SD} yeniden 1 olur. Ama üst kapının öbür girişinde hâlâ 0 vardır. Bu yüzden Q <b>1’de kalır</b>. Bilgi saklanmıştır.`],
  [{ s: 0, r: 1, q: 0, qd: 1, capraz: 1 }, 1, `<b>4. R’ye bas.</b> Bu kez alt kapının girişi 0 olur, ${QD} = 1 olur. Bu 1 üst kapıya döner ve <b>Q = 0</b> olur.`],
];
function nasil(box) {
  let k = 0;
  const go = (f) => {
    const [o, h, m] = NAS[k];
    box.innerHTML = `<p>Kapılar bilgiyi nasıl saklar? Adım adım izle.</p>${fig(tutSema(o))}<button class="btn block" data-n style="margin:10px 0">${k === 3 ? 'Baştan başla' : 'Sonraki adım'}</button><p aria-live="polite">${m}</p>${srTab(h)}`;
    $('[data-n]', box).addEventListener('click', () => { k = (k + 1) % 4; go('[data-n]'); }); odak(box, f);
  };
  go();
  box.insertAdjacentHTML('afterend', '<div class="note"><b>Enerji verilince</b><span>Tutucu, kaynak açıldığında 0’dan da 1’den de başlayabilir. Bu yüzden devre kullanılmadan önce <b>sıfırlanır</b>.</span></div>');
}
const KOM = { S: 'S’ye basıldı, bırakıldı', R: 'R’ye basıldı, bırakıldı' };
const srNext = deckOf(() => [
  ...['SR', 'RS', 'SRS', 'RSR', 'SS', 'RSS'].sort(() => Math.random() - 0.5).slice(0, 4).map((d) => () => { const q = d.at(-1) === 'S' ? '1' : '0'; return [`Tutucuda sırayla şunlar yapıldı:<br>${[...d].map((x) => KOM[x]).join('.<br>')}.<br>Şimdi <b>Q</b> kaçtır?`, q, [q === '1' ? '0' : '1', 'Bilinemez'], 'Q, son komutu saklar.']; }),
  () => ['Flip-flop’un kapılardan farkı nedir?', 'Bilgiyi saklar', ['Daha çok akım verir', 'Besleme istemez', 'Yalnız 1 verir'], 'Kapının belleği yoktur.'],
  () => ['Bir flip-flop kaç bit saklar?', '1', ['2', '4', '8'], 'Ya 0 ya 1 saklar.'],
  () => [`${SD} = 1 ve ${RD} = 1 iken ne olur?`, 'Q değişmez', ['Q = 1 olur', 'Q = 0 olur', 'Yasak durum olur'], 'İki buton da bırakılmıştır, bilgi saklanır.'],
  () => [`${SD} = 0 ve ${RD} = 1 iken Q kaç olur?`, '1', ['0', 'Değişmez'], 'S butonuna basılıdır, tutucu kurulur.'],
  () => [`${SD} = 1 ve ${RD} = 0 iken Q kaç olur?`, '0', ['1', 'Değişmez'], 'R butonuna basılıdır, tutucu sıfırlanır.'],
  () => ['VE DEĞİL kapılı tutucuda hangi durum kullanılmaz?', 'İki butona birden basmak', ['Yalnız S’ye basmak', 'Yalnız R’ye basmak', 'İki butonu da bırakmak'], 'İki çıkış da 1 olur.'],
  () => ['SR tutucu hangi iki kapıyla kurulur?', 'İki VE DEĞİL KAPISI', ['İki DEĞİL KAPISI', 'İki ÖZEL VEYA KAPISI', 'Bir VE, bir VEYA KAPISI'], 'Kapıların çıkışları birbirinin girişine çapraz bağlanır.', tutSema()],
  () => { const q = pick([0, 1]); return [`Q = ${q} ise ${QD} kaçtır?`, String(1 - q), [String(q), 'Bilinemez'], `${QD}, Q’nun tersidir.`]; },
]);
export const SR_TOPIC = {
  id: 'sr-tutucu', title: 'Bellek ve SR Tutucu', short: 'Bilgiyi aklında tutan devre, SET ve RESET',
  html: tabs([['ned', 'Neden'], ['den', 'Dene'], ['nas', 'Nasıl saklar'], ['orn', 'Örnek'], ['soru', 'Alıştırma']], 'sr'),
  mount: (el) => {
    neden($('#srned', el)); srDene($('#srden', el)); nasil($('#srnas', el));
    example($('#srorn', el), { d: 'SR' }, () => ({ d: Array.from({ length: rnd(2, 4) }, () => pick(['S', 'R'])).join('') }), (r, o) => { let q = 0; return `<p>Başta Q = 0’dır. Sırayla şu butonlara basılıp bırakılıyor: <b>${[...r.d].join(', ')}</b>. Her adımda Q kaç olur?</p>${o ? rows([...r.d].map((x, i) => { const e = q; q = x === 'S' ? 1 : 0; return [`${i + 1}. ${x}`, `Q = ${q}${e === q ? ' (değişmedi)' : ''}`, i === r.d.length - 1]; })) : ''}`; });
    mountMcq($('#srsoru', el), srNext); mountTabs(el);
  },
};

/* ===================== D, JK, T ===================== */
const TUR = {
  D: { g: ['D'], f: (q, [d]) => d, ac: '<b>D</b> (veri) flip-flop: Saat gelince D’deki değer Q’ya <b>kopyalanır</b>. Bilgi saklamak için kullanılır.', t: [['D'], [[['0'], '0', 'Sıfırlanır'], [['1'], '1', 'Kurulur']]] },
  JK: { g: ['J', 'K'], f: (q, [j, k]) => (j && k ? 1 - q : j ? 1 : k ? 0 : q), ac: '<b>JK</b> flip-flop: J kurar, K sıfırlar. İkisi de 1 olunca Q <b>ters döner</b>. Yasak durumu yoktur.', t: [['J', 'K'], [[['0', '0'], 'Önceki', 'Saklar'], [['0', '1'], '0', 'Sıfırlanır'], [['1', '0'], '1', 'Kurulur'], [['1', '1'], 'Tersi', 'Ters döner']]] },
  T: { g: ['T'], f: (q, [t]) => (t ? 1 - q : q), ac: '<b>T</b> flip-flop: T = 1 iken her saatte Q <b>ters döner</b>. Sayıcılar bununla yapılır.', t: [['T'], [[['0'], 'Önceki', 'Saklar'], [['1'], 'Tersi', 'Ters döner']]] },
};
// Flip-flop bloğu. g: [[ad, değer]], saat değeri; q yoksa değerler yazılmaz
export const ffBlok = (g, q, o = {}) => {
  const Y = g.length > 1 ? [36, 124] : [36], v = q !== undefined, cy = g.length > 1 ? 80 : 124;
  return pic(320, 160, `${g.map(([h, a], i) => `${line(`M62 ${Y[i]}H116`, v ? renk(a) : INK, 3.4)}<g ${o.tap ? `class="hsw" data-g="${i}" role="button" tabindex="0" aria-pressed="${!!a}" aria-label="${h} girişi, ${a}" style="cursor:pointer"` : ''}><rect x="2" y="${Y[i] - 22}" width="64" height="44" fill="transparent"/><rect x="6" y="${Y[i] - 18}" width="${v ? 56 : 34}" height="36" rx="7" fill="${v && a ? ON : '#fff'}" stroke="${v && a ? OR : INK}" stroke-width="2.4"/>${tw(23, Y[i] + 6, h, 17, BL)}${v ? tw(48, Y[i] + 6, a, 18, INK) : ''}</g>${tw(130, Y[i] + 6, h, 16, INK)}`).join('')}${line(`M62 ${cy}H116`, INK, 3.4)}${tw(34, cy + 5, 'Saat', 15, BL)}<rect x="116" y="8" width="88" height="144" rx="5" fill="none" stroke="${INK}" stroke-width="3"/><path d="M116 ${cy - 10}L131 ${cy}L116 ${cy + 10}" fill="none" stroke="${INK}" stroke-width="2.6"/>${o.dus ? `<circle cx="111" cy="${cy}" r="5" fill="#fff" stroke="${INK}" stroke-width="2.4"/>` : ''}${line('M204 36H262', v ? renk(q) : INK, 3.4)}${line('M204 124H262', v ? renk(1 - q) : INK, 3.4)}${tw(191, 42, 'Q', 16, INK)}${tc(191, 130, 'Q', 16, INK, 1)}${isik(280, 36, v ? q : undefined)}${isik(280, 124, v ? 1 - q : undefined)}`, `${g.map((x) => x[0]).join('')} flip-flop${v ? `, Q ${q}` : ''}`);
};
function saat(box) {
  const s = { y: 1 };
  const go = (f) => {
    const clk = [0, 1, 0, 1, 0, 1, 0, 1], k = s.y ? [1, 3, 5, 7] : [2, 4, 6];
    box.innerHTML = `<p>Bir devrede çok sayıda flip-flop vardır. Hepsi <b>aynı anda</b> çalışsın diye ortak bir işaret kullanılır. Buna <b>saat sinyali</b> (clock, kısaca CLK) denir. Saat sinyali sürekli 0 ve 1 olan bir kare dalgadır.</p><p>Flip-flop girişine her zaman bakmaz. Yalnız saatin <b>değiştiği an</b> bakar. Bu ana <b>kenar</b> denir.</p>${chips('y', [['1', 'Yükselen kenar'], ['0', 'Düşen kenar']], String(s.y))}${fig(pic(320, 108, `<path d="M24 76${clk.slice(1).map((a, i) => `H${24 + (i + 1) * 35}V${a ? 34 : 76}`).join('')}H304" fill="none" stroke="${BL}" stroke-width="3.5" stroke-linejoin="round"/>${k.map((i) => { const x = 24 + i * 35; return `<path d="M${x} ${s.y ? 76 : 34}V${s.y ? 34 : 76}" stroke="${RED}" stroke-width="5"/><path d="M${x - 8} ${s.y ? 60 : 50}L${x} ${s.y ? 48 : 62}L${x + 8} ${s.y ? 60 : 50}" fill="none" stroke="${RED}" stroke-width="4"/>${tw(x, s.y ? 24 : 98, s.y ? '0→1' : '1→0', 14, RED)}`; }).join('')}`, `Saat sinyali, ${s.y ? 'yükselen' : 'düşen'} kenarları işaretli`))}<p aria-live="polite">${s.y ? '<b>Yükselen kenar:</b> Saatin 0’dan 1’e geçtiği andır. <b>7474</b> bu anda çalışır.' : '<b>Düşen kenar:</b> Saatin 1’den 0’a geçtiği andır. <b>7490</b> sayıcısı bu anda çalışır.'}</p><h3>Sembolde nasıl gösterilir?</h3>${fig(ffBlok([['D']], undefined, { dus: !s.y }))}<p>Saat girişindeki <b>üçgen</b>, “kenarda çalışır” demektir. ${s.y ? 'Üçgenin önünde yuvarlak yoksa yükselen kenardır.' : 'Üçgenin önündeki <b>yuvarlak</b>, düşen kenarı gösterir.'}</p>`;
    $$('[data-y]', box).forEach((b) => b.addEventListener('click', () => { s.y = +b.dataset.y; go(`[data-y="${s.y}"]`); })); odak(box, f);
  };
  go();
  box.insertAdjacentHTML('afterend', '<div class="tip"><b>Fotoğraf makinesi gibi</b><span>Deklanşöre bastığın <b>an</b> ne varsa o kaydedilir. Sonra sahne değişse de fotoğraf değişmez. Saatin kenarı da deklanşördür.</span></div>');
}
function ffDene(box) {
  const s = { t: 'D', g: [1], q: 0, H: [] };
  const go = (f) => {
    const T = TUR[s.t], [bas, sat] = T.t, son = s.H.slice(-7), al = (i) => son.flatMap((h) => [h.g[i], h.g[i]]);
    box.innerHTML = `${chips('t', Object.keys(TUR).map((k) => [k, k]), s.t)}<p>${T.ac}</p>${fig(ffBlok(T.g.map((h, i) => [h, s.g[i]]), s.q, { tap: 1 }))}<button class="btn block" data-n style="margin:10px 0">Saat darbesi ver</button><p aria-live="polite">${s.H.length ? (s.H.at(-1).g.join() === s.g.join() ? `Darbe geldi. Q ${s.H.at(-1).e === s.q ? `<b>${s.q}</b> olarak kaldı` : `<b>${s.H.at(-1).e}</b>’dan <b>${s.q}</b>’a geçti`}.`.replace('0</b>’dan <b>1</b>’a', '0</b>’dan <b>1</b>’e').replace('1</b>’dan', '1</b>’den') : 'Giriş değişti ama Q <b>değişmedi</b>. Q ancak saat darbesiyle değişir.') : 'Girişe dokunup değerini değiştir, sonra saat darbesi ver.'}</p>${son.length ? fig(zaman([['Saat', son.flatMap(() => [0, 1]), RED], ...T.g.map((h, i) => [h, al(i)]), ['Q', son.flatMap((h) => [h.e, h.y]), GR]], { n: 14, k: son.map((_, i) => i * 2 + 1) })) : ''}<table class="tbl"><tr>${bas.map((h) => `<th>${h}</th>`).join('')}<th>Yeni Q</th><th>Ne olur?</th></tr>${sat.map(([g, y, a]) => `<tr class="${g.join() === s.g.join() ? 'hl' : ''}">${g.map((x) => `<td>${x}</td>`).join('')}<td>${y}</td><td>${a}</td></tr>`).join('')}</table>`;
    $$('[data-t]', box).forEach((b) => b.addEventListener('click', () => { const t = b.dataset.t; Object.assign(s, { t, g: TUR[t].g.map(() => 1), q: 0, H: [] }); go(`[data-t="${t}"]`); }));
    dokun(box, '[data-g]', (b, t) => { s.g[+b.dataset.g] ^= 1; go(t && `[data-g="${b.dataset.g}"]`); });
    $('[data-n]', box).addEventListener('click', () => { const e = s.q; s.q = T.f(e, s.g); s.H.push({ g: [...s.g], e, y: s.q }); go('[data-n]'); }); odak(box, f);
  };
  go();
}
// Entegre, üstten görünüş. B: { bacak: ad }, ad '~X' ise üstü çizgili
export const icFig = (no, B, vur = []) => { const n = Object.keys(B).length / 2, ad = 300 / n, X = (p) => (p <= n ? 10 + ad * (p - 0.5) : 10 + ad * (2 * n - p + 0.5)); return pic(320, 196, `<rect x="8" y="58" width="304" height="80" rx="6" fill="#eef0ee" stroke="${INK}" stroke-width="3"/><path d="M8 85A13 13 0 0 1 8 111" fill="#c9d0d4" stroke="${INK}" stroke-width="2.5"/>${tw(160, 105, no, 20, INK)}${Object.entries(B).map(([p, h]) => { const x = X(+p), a = p <= n, on = vur.includes(+p), cz = h[0] === '~', t = cz ? h.slice(1) : h, c = on ? '#b4560a' : INK, y = a ? 181 : 27; return `<rect x="${x - 11}" y="${a ? 138 : 36}" width="22" height="22" fill="${on ? OR : '#c9d0d4'}" stroke="${INK}" stroke-width="1.6"/>${tw(x, a ? 154 : 52, p, 13, on ? '#fff' : INK)}${tw(x, y, t, 13, c)}${cz ? `<path d="M${x - t.length * 4.2} ${y - 12}H${x + t.length * 4.2}" stroke="${c}" stroke-width="1.8"/>` : ''}`; }).join('')}`, `${no} entegresi, bacakları`); };
const B74 = { 1: '~CLR', 2: 'D', 3: 'CLK', 4: '~PR', 5: 'Q', 6: '~Q', 7: 'GND', 8: '~Q', 9: 'Q', 10: '~PR', 11: 'CLK', 12: 'D', 13: '~CLR', 14: '+5 V' };
const G74 = {
  bir: ['1. flip-flop', [1, 2, 3, 4, 5, 6], 'Entegrede birbirinden bağımsız <b>iki D flip-flop</b> vardır. Birincisi alt sıradadır.', [['Veri (D)', '2. bacak'], ['Saat (CLK)', '3. bacak'], ['Q', '5. bacak'], [QD, '6. bacak']]],
  iki: ['2. flip-flop', [8, 9, 10, 11, 12, 13], 'İkinci flip-flop üst sıradadır.', [['Veri (D)', '12. bacak'], ['Saat (CLK)', '11. bacak'], ['Q', '9. bacak'], [QD, '8. bacak']]],
  kon: ['PR ve CLR', [1, 4, 10, 13], 'Bu bacaklar saati <b>beklemez</b> ve low aktiftir. Kullanılmayacaksa <b>+5 V</b>’a bağlanır.', [[uz('PR'), '4 ve 10. 0 olunca Q = 1'], [uz('CLR'), '1 ve 13. 0 olunca Q = 0']]],
  bes: ['Besleme', [7, 14], 'Besleme bacakları kapı entegreleriyle aynıdır.', [['+5 V', '14. bacak'], ['GND', '7. bacak']]],
};
const grup = (box, no, B, G, k0, son = '') => {
  const s = { k: k0 };
  const go = (f) => {
    const [, b, d, l] = G[s.k];
    box.innerHTML = `${chips('k', Object.entries(G).map(([k, x]) => [k, x[0]]), s.k)}${fig(icFig(no, B, b))}<div aria-live="polite"><p>${d}</p>${rows(l)}</div>${son}`;
    $$('[data-k]', box).forEach((x) => x.addEventListener('click', () => { s.k = x.dataset.k; go(`[data-k="${s.k}"]`); })); odak(box, f);
  };
  go();
};
export { grup };
// 7474 ile ikiye bölme şeması
export const bolSema = (q, o = {}) => { const v = q !== undefined, n = (x, y, t, a) => (o.no ? tw(x, y, t, 12, GR, a) : ''); return pic(320, 190, `${line(`M${v ? 262 : 226} 124H226V174H84V46H116`, v ? renk(1 - q) : INK, 3.4)}${line('M204 124H228', v ? renk(1 - q) : INK, 3.4)}${line('M58 100H116', INK, 3.4)}${tw(4, 105, o.sad || 'Saat', 15, BL, 'start')}${line('M204 46H262', v ? renk(q) : INK, 3.4)}<rect x="116" y="18" width="88" height="134" rx="5" fill="#fff" stroke="${INK}" stroke-width="3"/><path d="M116 90L131 100L116 110" fill="none" stroke="${INK}" stroke-width="2.6"/>${tw(130, 52, 'D', 16, INK)}${tw(191, 52, 'Q', 16, INK)}${tc(191, 130, 'Q', 16, INK, 1)}${o.no ? tw(160, 88, '7474', 14, INK) : ''}${n(110, 40, 2, 'end')}${n(110, 93, 3, 'end')}${n(210, 40, 5, 'start')}${n(210, 118, 6, 'start')}${isik(280, 46, v ? q : undefined)}${v ? isik(280, 124, 1 - q) : `<circle cx="226" cy="124" r="4" fill="${INK}"/>`}`, `D flip-flop ile ikiye bölme${v ? `, Q ${q}` : ''}`); };
function bol(box) {
  const s = { n: 0 };
  const go = (f) => {
    const q = s.n % 2, L = Array.from({ length: Math.min(s.n, 8) }, (_, i) => Math.max(0, s.n - 8) + i);
    box.innerHTML = `<p>${QD} çıkışını D’ye bağlarsan flip-flop her saatte kendi <b>tersini</b> kaydeder. Q her darbede değişir.</p>${fig(bolSema(q))}<button class="btn block" data-n style="margin:10px 0">Saat darbesi ver</button><p aria-live="polite">${s.n} darbe verildi, Q = <b>${q}</b>.</p>${s.n ? fig(zaman([['Saat', L.flatMap(() => [0, 1]), RED], ['Q', L.flatMap((i) => [i % 2, (i + 1) % 2]), GR]], { n: 16, k: L.map((_, i) => i * 2 + 1) })) : ''}<p>Q’nun bir tam tur atması için <b>iki saat darbesi</b> gerekir. Yani Q’nun frekansı saatin <b>yarısıdır</b>. Buna <b>ikiye bölme</b> denir.</p>${rows([['Saat', '10 Hz'], ['1. flip-flop', '5 Hz'], ['2. flip-flop', '2,5 Hz', 1]])}<p>Flip-floplar art arda bağlanınca frekans her birinde yeniden yarıya iner. <b>Sayıcılar</b> da böyle çalışır.</p>`;
    $('[data-n]', box).addEventListener('click', () => { s.n += 1; go('[data-n]'); }); odak(box, f);
  };
  go();
  box.insertAdjacentHTML('afterend', '<div class="warn"><b>Buton sıçraması</b>Butona bir kez basınca kontaklar birkaç milisaniye <b>titrer</b> ve arka arkaya birkaç darbe üretir. Flip-flop bunların hepsini sayar. Bu yüzden saat darbesi butondan doğrudan değil, <b>SR tutucu</b> üzerinden verilir. Tutucu ilk dokunuşta kurulur, sonraki titremeleri görmez.</div>');
}
const qSira = (t, D) => D.reduce((L, g) => [...L, TUR[t].f(L.at(-1), g)], [0]).slice(1);
const ffRnd = () => { const t = pick(['D', 'JK', 'T']); return { t, d: Array.from({ length: 4 }, () => TUR[t].g.map(() => rnd(0, 1))) }; };
const giris = (t, g) => TUR[t].g.map((h, i) => `${h} = ${g[i]}`).join(', ');
const ffNext = deckOf(() => [
  ...['D', 'JK', 'JK', 'T', 'T'].map((t) => () => { const e = rnd(0, 1), g = TUR[t].g.map(() => rnd(0, 1)), y = TUR[t].f(e, g); return [`<b>${t}</b> flip-flop’ta Q = ${e}, ${giris(t, g)}. Saat darbesinden sonra Q kaç olur?`, String(y), [String(1 - y), 'Bilinemez'], { D: 'Q, D’nin değerini alır.', JK: 'J kurar, K sıfırlar, ikisi de 1 ise ters döner, ikisi de 0 ise saklar.', T: 'T = 1 ise ters döner, T = 0 ise saklar.' }[t], ffBlok(TUR[t].g.map((h) => [h]), undefined)]; }),
  () => { const f = pick([8, 20, 100, 400]); return [`T = 1 olan bir T flip-flop’a <b>${f} Hz</b> saat veriliyor. Q’nun frekansı kaçtır?`, `${f / 2} Hz`, [`${f} Hz`, `${f * 2} Hz`, `${f / 4} Hz`], 'Flip-flop frekansı ikiye böler.']; },
  () => ['Saatin 0’dan 1’e geçtiği ana ne denir?', 'Yükselen kenar', ['Düşen kenar', 'Yasak durum', 'Sıfırlama'], 'Sinyal yukarı çıkar.'],
  () => ['D flip-flop’ta D değişti ama saat gelmedi. Q ne olur?', 'Değişmez', ['D’nin değerini alır', 'Ters döner', '0 olur'], 'Q yalnız saatin kenarında değişir.'],
  () => ['7474’te kaç flip-flop vardır?', '2', ['1', '4', '6'], 'İki D flip-flop vardır.', icFig('7474', B74)],
  () => [`7474’te kullanılmayan ${uz('PR')} ve ${uz('CLR')} bacakları nereye bağlanır?`, '+5 V', ['GND', 'Q çıkışına', 'Saat girişine'], 'Low aktiftirler. GND’ye bağlanırsa flip-flop çalışmaz.'],
  () => ['Buton neden tutucu üzerinden bağlanır?', 'Buton sıçramasını önlemek için', ['Akımı artırmak için', 'LED’i korumak için', 'Beslemeyi kesmek için'], 'Buton tek basışta birkaç darbe üretebilir.'],
  () => ['JK flip-flop’ta J = 1, K = 1 iken her darbede ne olur?', 'Q ters döner', ['Q = 1 kalır', 'Q = 0 olur', 'Yasak durum olur'], 'JK’nın yasak durumu yoktur.'],
]);
export const FF_TOPIC = {
  id: 'd-jk-t', title: 'D, JK ve T Flip-Flop', short: 'Saat sinyali, 7474, ikiye bölme',
  html: tabs([['saat', 'Saat'], ['den', 'Dene'], ['bac', '7474'], ['bol', 'Böl'], ['orn', 'Örnek'], ['soru', 'Alıştırma']], 'ff'),
  mount: (el) => {
    saat($('#ffsaat', el)); ffDene($('#ffden', el)); grup($('#ffbac', el), '7474', B74, G74, 'bir'); bol($('#ffbol', el));
    example($('#fforn', el), { t: 'JK', d: [[1, 0], [1, 1], [0, 0], [0, 1]] }, ffRnd, (r, o) => { const Q = qSira(r.t, r.d); return `<p>Başta Q = 0’dır. <b>${r.t}</b> flip-flop’a dört saat darbesi veriliyor. Her darbeden sonra Q kaç olur?</p><table class="tbl"><tr><th>Darbe</th>${TUR[r.t].g.map((h) => `<th>${h}</th>`).join('')}<th>Q</th></tr>${r.d.map((g, i) => `<tr><td>${i + 1}</td>${g.map((x) => `<td>${x}</td>`).join('')}<td><b>${o ? Q[i] : '?'}</b></td></tr>`).join('')}</table>${o ? fig(zaman([['Saat', [0, 1, 0, 1, 0, 1, 0, 1], RED], ...TUR[r.t].g.map((h, i) => [h, r.d.flatMap((g) => [g[i], g[i]])]), ['Q', Q.flatMap((y, i) => [i ? Q[i - 1] : 0, y]), GR]], { k: [1, 3, 5, 7] })) : ''}`; });
    mountMcq($('#ffsoru', el), ffNext); mountTabs(el);
  },
};
