// Montaj ve test: delme, ölçme, takma, enerji verme, arıza bulma
import { $, $$, shuffle } from './util.js';
import { mountTabs, mountMcq } from './topics-b6.js';
import { chips, rows, nb } from './topics-diode.js';
import { pic, t, line, joint, INK, CU } from './topics-solder.js';
import { BOARD, at, card } from './topics-pcb.js';
import { face, PADS, mountSteps, white } from './topics-etch.js';
import { mountKart } from './topics-kart.js';

const pick = (a) => a[Math.floor(Math.random() * a.length)];
const SILVER = '#b9c1c5';
const DONE = { e: 1, hole: 1 };

/* ---------- Ölçü aleti ve güç kaynağı ---------- */
const meter = (txt, beep, C) => `<rect x="232" y="54" width="80" height="136" rx="10" fill="#e9b930" stroke="#8a6a1c" stroke-width="2"/><rect x="241" y="64" width="62" height="32" rx="4" fill="#e3ecdc" stroke="#59646b" stroke-width="1.500"/>${t(272, 86, txt, 'middle', 16)}<circle cx="272" cy="128" r="20" fill="#2c3033"/>${line('M272 128L285 115', '#fff', 4)}<circle cx="256" cy="172" r="6" fill="${C[0]}"/><circle cx="288" cy="172" r="6" fill="${C[1]}"/>${beep ? `<rect x="240" y="14" width="64" height="28" rx="14" fill="#12855a"/>${white(t(272, 34, 'BİP', 'middle', 16))}` : ''}`;
// Kart sola 0,68 ölçekle çizilir; x, y kart üstündeki ped
const S = 0.68, OX = 4, OY = 50;
const px = (x) => OX + x * S, py = (y) => OY + y * S;
// Üstteki pede gelen prob yukarı, alttakine gelen aşağı uzanır. Kablolar birbirini ve ekranı kesmez. swap: üstteki kırmızı
const probe = ([x, y], low, c) => { const a = px(x), b = py(y), k = low ? 1 : -1, d = a > 160 ? -1 : 1; return `${line(low ? `M${a + 14 * d} ${b + 34}Q${a + 14 * d + 4} 206 ${a + 14 * d + 24} 206H276Q288 206 288 172` : `M${a + 14 * d} ${b - 34}Q${a + 14 * d + 4} 30 ${a + 14 * d + 24} 30H206Q219 30 219 46V160Q219 172 232 172H256`, c, 3)}${line(`M${a} ${b}L${a + 5 * d} ${b + 12 * k}`, '#8b9499', 3.5)}${line(`M${a + 6 * d} ${b + 14 * k}L${a + 14 * d} ${b + 34 * k}`, c, 8)}`; };
const probes = (p, r, beep, o = DONE, swap) => { const [u, l] = [p, r].sort((a, b) => a[1] - b[1]), C = swap ? ['#c0392b', '#23282b'] : ['#23282b', '#c0392b']; return `${at(OX, OY, S, face(o))}${meter(beep ? '0,2 Ω' : 'OL', beep, C)}${probe(u, 0, C[0])}${probe(l, 1, C[1])}`; };
const supply = (v, wires) => `<rect x="226" y="62" width="88" height="112" rx="8" fill="#d7dcdf" stroke="#59646b" stroke-width="2"/><rect x="236" y="72" width="68" height="32" rx="4" fill="#1b1f21"/><text x="270" y="95" font-size="19" font-weight="800" fill="#ff6b5e" text-anchor="middle">${v}</text><circle cx="250" cy="140" r="8" fill="#c0392b"/><circle cx="290" cy="140" r="8" fill="#23282b"/>${t(250, 126, '+', 'middle', 18)}${t(290, 126, '−', 'middle', 18)}${wires || ''}`;
const FEED = `${line(`M${px(56)} ${py(64)}V38Q${px(56)} 26 ${px(56) + 12} 26H206Q218 26 218 38V128Q218 140 230 140H250`, '#c0392b', 4)}${line(`M${px(56)} ${py(136)}V190Q${px(56)} 202 ${px(56) + 12} 202H278Q290 202 290 190V140`, '#23282b', 4)}`;
const top = (o) => at(OX, OY, S, card('seri', { parts: 1, names: 1, fs: 20, ...o }));

/* ---------- Tak ---------- */
const drill = `<path d="M0 134H320V166H0Z" fill="${BOARD}" stroke="#8f7740" stroke-width="1.500"/><rect x="30" y="126" width="90" height="8" fill="${CU}"/><rect x="150" y="126" width="120" height="8" fill="${CU}"/><rect x="66" y="126" width="12" height="40" fill="#f7f5ef"/>${t(72, 190, 'Delik', 'middle', 15)}<path d="M206 150L200 142V74H212V142Z" fill="${SILVER}" stroke="#59646b" stroke-width="1.500"/>${line('M200 92l12 -8M200 106l12 -8M200 120l12 -8M200 134l12 -8', '#59646b', 2)}<path d="M188 46H224L216 76H196Z" fill="#59646b"/><rect x="172" y="-10" width="68" height="58" rx="8" fill="#2f8f6a" stroke="#1b5a42" stroke-width="2"/>${t(120, 112, 'Bakır', 'end', 15)}`;
const cutter = `<g transform="translate(176 62)"><path d="M0 0L34 -16L46 -2L34 2Z" fill="${SILVER}" stroke="#59646b" stroke-width="1.500"/><path d="M0 6L34 20L46 8L34 2Z" fill="#8b9499" stroke="#59646b" stroke-width="1.500"/><path d="M42 -8Q88 -34 138 -32M42 12Q88 40 138 38" stroke="#c0392b" stroke-width="13"/></g>`;
// Kart dışı elemanlar: trafo, potansiyometre, anahtar. Uçlardaki koyu parçalar yalıtım makaronu
const klem = (Y) => `<rect x="192" y="${Y[0] - 9}" width="22" height="${Y[Y.length - 1] - Y[0] + 18}" rx="3" fill="#4f9a6a" stroke="#1b5a42" stroke-width="1.800"/>${Y.map((y) => `<circle cx="203" cy="${y}" r="5" fill="#d7dcdf" stroke="#59646b" stroke-width="1.200"/>`).join('')}`;
const cable = (x, y, c) => `${line(`M${x} ${y}H203`, c, 3.5)}<rect x="${x - 2}" y="${y - 4}" width="20" height="8" rx="2" fill="#2c3033"/>`;
const outer = `<rect x="182" y="8" width="128" height="198" rx="6" fill="${BOARD}" stroke="#8f7740" stroke-width="2"/>${klem([26, 44])}${klem([92, 106, 120])}${klem([161, 179])}
  <rect x="236" y="30" width="58" height="30" rx="4" fill="#2c3033"/>${line('M244 66V60M258 66V60M272 66V60M286 66V60M244 24V30M258 24V30M272 24V30M286 24V30', '#8b9499', 3)}<circle cx="264" cy="106" r="20" fill="#274a74" stroke="#16304e" stroke-width="2"/><path d="M276 90a20 20 0 0 1 0 32Z" fill="#cdd9e6"/>${line('M232 164H298', '#8b9499', 3)}<rect x="244" y="155" width="42" height="18" rx="7" fill="#e2c48d" stroke="#7a5b24" stroke-width="1.800"/>
  ${cable(98, 26, '#2f5f8f')}${cable(98, 44, '#2f5f8f')}${cable(92, 92, '#c0392b')}${cable(92, 106, '#12855a')}${cable(92, 120, '#23282b')}${cable(98, 161, '#c0392b')}${cable(98, 179, '#c0392b')}
  <rect x="34" y="12" width="64" height="44" rx="3" fill="#8b9499" stroke="#59646b" stroke-width="2"/><rect x="46" y="6" width="40" height="56" rx="4" fill="#d98a3a" stroke="#8d5216" stroke-width="2"/>${line('M46 18H86M46 28H86M46 38H86M46 48H86', '#8d5216', 1.5)}${t(66, 76, 'Trafo')}
  <g transform="translate(0 6)"><rect x="78" y="82" width="16" height="36" rx="2" fill="#8b9499"/><circle cx="66" cy="100" r="19" fill="#59646b" stroke="#2c3033" stroke-width="2"/><circle cx="66" cy="100" r="9" fill="#d7dcdf" stroke="#2c3033" stroke-width="1.500"/>${line('M66 100L72 93', INK, 2.5)}</g>${t(74, 140, 'Potansiyometre')}
  <g transform="translate(0 5)"><rect x="38" y="148" width="60" height="34" rx="4" fill="#2c3033"/><path d="M46 154H68V176H46Z" fill="#c0392b"/><path d="M68 154H90V176H68Z" fill="#8e1f17"/></g>${t(66, 203, 'Anahtar')}`;
const inner = (k) => joint(k, 1).replace(/^<svg[^>]*>/, '').replace('</svg>', '');
const PUT = [
  ['Del', `Pedlerin ortasını ${nb('0,8 – 1 mm')} <b>matkap ucuyla</b> del.`, `Gözlük tak. Pedin ortasını önce sivri uçla işaretle. Klemens ve potansiyometre bacakları kalındır, yaklaşık ${nb('1,3 mm')} delik ister.`, () => drill],
  ['Temizle', 'Deliklerin çapağını <b>ince zımparayla</b> al, tozunu sil.', 'Parlak bakıra lehim daha iyi tutar.', () => `${at(0, 7, 1, face(DONE))}<g transform="rotate(-14 190 108)"><rect x="152" y="70" width="84" height="66" rx="5" fill="#8a5a3a" stroke="#5c3a22" stroke-width="2"/><rect x="160" y="70" width="76" height="66" rx="5" fill="#c9a27c" stroke="#5c3a22" stroke-width="2"/></g>`],
  ['Yolları ölç', 'Multimetreyi buzzer kademesine al. Probları <b>aynı yolun iki ucuna</b> değdir: ötmeli.', 'Yan yana iki yol arasında <b class="in">ötmemeli</b>. Öterse aradaki bakırı <b class="in">maket bıçağıyla</b> kazı.', () => probes(PADS[5], PADS[4], 1)],
  ['Elemanları tak', 'Elemanları <b>bakırsız yüzden</b> geçir. Önce alçak, sonra yüksek olanları tak.', 'Eleman plakete tam otursun. Bacaklarını hafifçe kıvır ki düşmesin. Kutupluların yönü aşağıda.', () => at(0, 7, 1, card('seri', { parts: 1, names: 1 }))],
  ['Lehimle', 'Kartı çevir, her pedi <b>bakır yüzden</b> lehimle.', 'Adımlar Lehimleme konusunda.', () => at(0, 7, 1, face({ ...DONE, tin: 1 }))],
  ['Bacakları kes', 'Fazla bacağı <b>lehimin hemen üstünden</b> yan keskiyle kes.', 'Lehimi kesme. Parça fırlar, gözlük tak.', () => `${at(0, 0, 1, inner('iyi').replace(/<rect x="\d+" y="50" width="232"/, '<rect x="0" y="0" width="320"'))}${cutter}`],
  ['Dış elemanları bağla', 'Trafo, potansiyometre ve anahtar gibi kart dışındaki elemanları <b>kablolarla</b> bağla.', 'Açık uç bırakma, uçları yalıt.', () => outer],
];
const mini = (b, n) => pic(150, 92, b, n);
const POL = [
  ['LED', 'Kısa bacak ve düz kenar eksi.', `${line('M64 50V88', '#8b9499', 4)}${line('M86 50V76', '#8b9499', 4)}<path d="M54 46V26Q54 8 75 8Q96 8 96 26V46Z" fill="#e0463a" stroke="#8e1f17" stroke-width="2"/><path d="M50 44H96V52H50Z" fill="#c0392b" stroke="#8e1f17" stroke-width="1.500"/>${t(48, 80, '+', 'middle', 18)}${t(104, 72, '−', 'middle', 18)}`],
  ['Diyot', 'Çizgili uç katottur, eksi tarafa bakar.', `${line('M10 46H140', '#8b9499', 4)}<rect x="42" y="30" width="66" height="32" rx="5" fill="#2c3033"/><rect x="90" y="30" width="9" height="32" fill="#e6ebee"/>${t(24, 32, 'A', 'middle', 16)}${t(126, 32, 'K', 'middle', 16)}`],
  ['Elektrolitik kondansatör', 'Şeritli taraf ve kısa bacak eksi.', `${line('M64 58V88', '#8b9499', 4)}${line('M86 58V78', '#8b9499', 4)}<rect x="48" y="6" width="54" height="54" rx="5" fill="#274a74" stroke="#16304e" stroke-width="2"/><rect x="82" y="7" width="15" height="52" fill="#cdd9e6"/>${t(89.5, 28, '−', 'middle', 17)}${t(89.5, 48, '−', 'middle', 17)}${t(46, 82, '+', 'middle', 18)}${t(104, 76, '−', 'middle', 18)}`],
  ['Transistör', 'Yazılı yüz sana bakarken BD139: E, C, B.', `${['E', 'C', 'B'].map((l, i) => `${line(`M${57 + i * 18} 52V74`, '#8b9499', 4)}${t(57 + i * 18, 88, l, 'middle', 14)}`).join('')}<rect x="44" y="4" width="62" height="50" rx="4" fill="#2c3033"/><circle cx="75" cy="16" r="6" fill="#f7f5ef"/>${white(t(75, 43, 'BD139', 'middle', 14))}`],
];
const TAK = `<p><b>Montaj</b>, elemanları deliklere takıp lehimleyerek kartı tamamlamaktır.</p><div id="asA"></div><h3>Yönü olan elemanlar</h3><div class="bj-two ld-tools">${POL.map(([n, d, b]) => `<figure>${mini(b, n)}<figcaption><b>${n}</b>${d}</figcaption></figure>`).join('')}</div><p>Direncin ve <b>seramik (mercimek) kondansatörün</b> yönü yoktur, iki türlü de takılırlar.</p>`;

/* ---------- Test ---------- */
const TEST = [
  ['Gözle bak', 'Kartın iki yüzüne de bak: <b>köprü, açık lehim, ters eleman</b> var mı?', 'Işığa tutarsan kopuk yol kolay görünür.', () => `${at(0, 7, 1, face({ ...DONE, tin: 1 }))}<circle cx="198" cy="96" r="50" fill="#fff" fill-opacity=".28" stroke="#2c3033" stroke-width="7"/>${line('M236 134L282 182', '#2c3033', 14)}`],
  ['Kısa devre ölç', 'Enerji yokken probları <b>artı ve eksi girişe</b> koy. Ötmemeli.', 'Öterse enerji verme. Önce kısa devreyi bul.', () => probes(PADS[5], PADS[0], 0, { ...DONE, tin: 1 }, 1)],
  ['Gerilimi ayarla', 'Kart bağlı değilken kaynağı <b>devrenin gerilimine</b> ayarla.', `Örnek kartta ${nb('R1 = 330 Ω')} ve besleme ${nb('5 V')}.`, () => `${top()}${supply('5,0 V')}`],
  ['Bağla', 'Artıyı artıya, eksiyi eksiye bağla. <b>Öğretmeninle</b> enerji ver.', 'Duman, koku ya da ısınma olursa hemen kes.', () => `${top()}${supply('5,0 V', FEED)}`],
  ['İzle ve ölç', 'LED yanıyorsa kart çalışıyor. <b>Gerilimleri ölç</b>, beklediğinle karşılaştır.', `LED uçlarında yaklaşık ${nb('2 V')}, R1 uçlarında yaklaşık ${nb('3 V')} olur.`, () => `${top({ lit: 1 })}${supply('5,0 V', FEED)}`],
];

/* ---------- Arıza ---------- */
const FAULT = {
  yok: { n: 'LED yanmıyor', why: 'Yol kopuk, lehim tutmamış ya da LED ters', find: 'Enerjiyi kes. Her yolun iki ucunu buzzerla ölç', fix: 'Kopuk yere tel lehimle, ters elemanı çevir', d: () => pic(320, 200, face({ ...DONE, tin: 1, gap: 1 }), 'Kopuk yol') },
  kisa: { n: 'Gerilim düşüyor', why: 'Kısa devre var, kaynağın gerilimi düşüyor', find: 'Hemen enerjiyi kes. Köprü ve bakır artığı ara', fix: 'Köprüyü pompayla al, artığı maket bıçağıyla kazı', d: () => joint('kopru') },
  isi: { n: 'Eleman ısınıyor', why: 'Eleman ters takılmış ya da değeri yanlış', find: 'Enerjiyi kes. Yönünü ve değerini şemayla karşılaştır', fix: 'Elemanı sök, sağlam olanı doğru yönde tak', d: () => pic(320, 120, `<g transform="translate(85 8)">${POL[2][2].replace(`${t(46, 82, '+', 'middle', 18)}${t(104, 76, '−', 'middle', 18)}`, '')}${t(38, 84, '−', 'middle', 20)}${t(112, 84, '+', 'middle', 20)}</g>${t(160, 114, 'Şerit, artı tarafa gelmiş', 'middle', 14)}`, 'Ters takılmış kondansatör') },
  bazen: { n: 'Bazen çalışıyor', why: 'Soğuk ya da çatlamış lehim', find: 'Kartı hafifçe oynat, LED göz kırpıyorsa o yere bak', fix: 'O pedi yeniden ısıt, az lehim ver', d: () => joint('soguk') },
};
function mountFault(P) {
  const draw = (k, f) => {
    const a = FAULT[k];
    P.innerHTML = `<p>Kartta ne görüyorsun? Seç.</p>${chips('k', Object.entries(FAULT).map(([x, y]) => [x, y.n]), k)}<div class="figure ld-fig">${a.d()}</div>${rows([['Neden', a.why], ['Bul', a.find], ['Düzelt', a.fix, 1]])}`;
    $$('[data-k]', P).forEach((b) => b.addEventListener('click', () => draw(b.dataset.k, 1)));
    if (f) $(`[data-k=${k}]`, P).focus({ preventScroll: true });
  };
  draw('yok');
}

/* ---------- Alıştırma ---------- */
const FIX = [
  ['Elemanlar kartın hangi yüzüne takılır?', 'Bakırsız yüze', ['Bakırlı yüze', 'Fark etmez'], 'Bacaklar öbür yüze geçer, orada lehimlenir.'],
  ['Elemanlar takılmadan önce ne ölçülür?', 'Yolların sağlamlığı', ['LED’in parlaklığı', 'Lehimin sıcaklığı'], 'Boş kartta kopuk yolu bulmak ve düzeltmek kolaydır.'],
  ['Hangi elemanın yönü yoktur?', 'Direnç', ['LED', 'Diyot', 'Elektrolitik kondansatör'], 'Direnç iki türlü de takılır.'],
  ['Kart ısınıyor ve koku geliyor. İlk iş?', 'Enerjiyi kesmek', ['Gerilimi artırmak', 'LED’i değiştirmek', 'Beklemek'], 'Önce enerji kesilir, sonra hata aranır.'],
  ['Buzzerla ölçerken kartta enerji olmalı mı?', 'Hayır, enerji kesik olmalı', ['Evet, tam gerilim', 'Evet, yarım gerilim'], 'Enerjili kartta buzzer ve direnç ölçülmez.'],
  ['Artı ile eksi giriş arasında buzzer öttü. Ne yaparsın?', 'Enerji vermem, kısa devreyi ararım', ['Enerji veririm', 'Gerilimi düşürüp denerim'], 'Öten yer kısa devredir.'],
  ['Direnç ve LED pedleri hangi uçla delinir?', '0,8 – 1 mm', ['0,1 mm', '3 mm', '5 mm'], 'İnce bacaklar bu deliğe rahat geçer. Klemens daha büyük delik ister.'],
  ['Yan yana iki yol arasında kısa devre var. Nasıl giderilir?', 'Aradaki bakır maket bıçağıyla kazınır', ['Üstüne lehim sürülür', 'Plaket yeniden delinir', 'Gerilim artırılır'], 'Kazıdıktan sonra buzzerla yeniden ölç.'],
  ['Takılan elemanın bacakları neden hafifçe kıvrılır?', 'Kart çevrilince düşmesin diye', ['Lehim çabuk erisin diye', 'Akım artsın diye', 'Bacak kısalsın diye'], 'Kart lehimlenirken ters durur.'],
  ['Trafo karta nasıl bağlanır?', 'Kart dışından, yalıtılmış kabloyla', ['Bakır yüze lehimlenerek', 'Klemense yapıştırılarak'], 'Trafo ağırdır, plaketin üstüne takılmaz.'],
  ['Pedler delindikten sonra ne yapılır?', 'Çapaklar temizlenir', ['Hemen enerji verilir', 'Boya sürülür', 'Kart asit banyosuna konur'], 'Çapak, elemanın oturmasını ve lehimi bozar.'],
  ['Hangi eleman önce takılır?', 'Alçak olan', ['Yüksek olan', 'Kutuplu olan'], 'Önce yüksekler takılırsa alçaklar yerine oturmaz.'],
];
const WRONG = {
  gap: ['Yol kopuk', 'Alttaki yol ortadan kopmuş.', () => face({ ...DONE, tin: 1, gap: 1 })],
  miss: ['Bir ped lehimlenmemiş', 'Bir pedde lehim yok, delik görünüyor.', () => face({ ...DONE, tin: 1, miss: pick([0, 1, 2, 5]) })],
  kop: ['İki ped lehimle birleşmiş', 'LED’in iki bacağı arasında lehim köprüsü var.', () => `${face({ ...DONE, tin: 1 })}<path d="M68 76Q76 68 84 76L82 100L84 124Q76 132 68 124L70 100Z" fill="${SILVER}" stroke="#6d7579" stroke-width="1.500"/>${line('M74 80V106', '#fff', 3)}`],
  yok: ['Hata yok', 'Bütün pedler lehimli, yollar sağlam.', () => face({ ...DONE, tin: 1 })],
};
const wrongPic = (k) => pic(320, 200, WRONG[k][2](), 'Kartın bakır yüzü');
const ledPic = (flip) => pic(320, 200, card('seri', { pads: 1, tracks: 1, soft: 1, parts: 1, names: 1, flip }), 'Kart, üstten');
// Probları boş karta koy: aynı yolda öter
function beepQ() {
  const same = Math.random() < 0.5, a = pick(PADS), b = pick(PADS.filter((p) => p !== a && (p[2] === a[2]) === same));
  return ['Yollar sağlam. Buzzer öter mi?', same ? 'Öter' : 'Ötmez', [same ? 'Ötmez' : 'Öter'], same ? 'İki prob aynı yolda.' : 'Problar ayrı yollarda, arada bağlantı yok.', pic(320, 214, probes(a, b, 0).replace('>OL<', '>?<'), 'Kart ve multimetre')];
}
let deck = [];
function nextQ() {
  if (!deck.length) deck = shuffle([...FIX.map((x) => () => x), beepQ, beepQ, beepQ, beepQ,
    ...Object.keys(WRONG).map((k) => () => ['Bakır yüze bak. Ne yanlış?', WRONG[k][0], Object.keys(WRONG).filter((x) => x !== k).map((x) => WRONG[x][0]), WRONG[k][1], wrongPic(k)]),
    ...[0, 1].map((f) => () => ['LED doğru takılmış mı?', f ? 'Hayır, ters' : 'Evet, doğru', [f ? 'Evet, doğru' : 'Hayır, ters'], 'Düz kenar eksi yola bakmalı.', ledPic(f)]),
    ...['kopru', 'soguk', 'catlak'].map((k) => () => ['Bu lehim kartta neye yol açar?', k === 'kopru' ? 'Kısa devreye' : 'Bazen çalışıp bazen durmaya', [k === 'kopru' ? 'Bazen çalışıp bazen durmaya' : 'Kısa devreye', 'Hiçbir şeye'], { kopru: 'Lehim köprüsü iki pedi birleştirir.', soguk: 'Soğuk lehimde temas bir var bir yoktur.', catlak: 'Çatlamış lehimde temas bir var bir yoktur.' }[k], joint(k, 1)])]);
  const [q, right, wrong, exp, f] = deck.pop()();
  return { html: `<p class="q-text">${q}</p>${f ? `<div class="figure ld-fig">${f}</div>` : ''}`, opts: shuffle([right, ...wrong]), right, exp };
}

export const ASM_TOPIC = {
  id: 'montaj', title: 'Montaj ve Test', short: 'Delme, eleman takma, arıza bulma, kendi kartını yapma',
  html: `
    <div class="seg bb-tabs dy-tabs rc-tabs" role="tablist" aria-label="Sayfa bölümleri">
      <button role="tab" data-t="tak">Tak</button><button role="tab" data-t="test">Test</button><button role="tab" data-t="ariza">Arıza</button><button role="tab" data-t="yap">Yap</button><button role="tab" data-t="soru">Alıştırma</button>
    </div>
    <section data-p="tak">${TAK}</section>
    <section data-p="test"><div id="asB"></div></section>
    <section data-p="ariza"><div id="asC"></div></section>
    <section data-p="yap"><div id="asK"></div></section>
    <section data-p="soru"><div id="asQ"></div></section>`,
  mount: (el) => { mountSteps($('#asA', el), PUT); mountSteps($('#asB', el), TEST); mountFault($('#asC', el)); mountKart($('#asK', el)); mountMcq($('#asQ', el), nextQ); mountTabs(el); },
};

// Test soruları da kullanır
export { wrongPic, ledPic };
