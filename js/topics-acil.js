// 1.1 Elektrik kazasında yapılacaklar, yangın ve acil durum
import { $, shuffle } from './util.js';
import { mountTabs, mountMcq } from './topics-b6.js';
import { rows } from './topics-diode.js';
import { pic, t, line, stepper, bindStep, INK } from './topics-solder.js';
import { deckOf, tabs, choose, pick } from './topics-vam.js';
import { example } from './topics-guc.js';

const fig = (s) => `<div class="figure ld-fig">${s}</div>`;
const EDGE = '#59646b', DARK = '#2c3033', HOT = '#d0473a', BR = '#8a5a3a', GR = '#1f8a4c', RD = '#c62f2f', YE = '#f5c518', HELP = '#3f6f9c', VIC = '#b07a5a';
const FLOOR = `<rect y="168" width="320" height="40" fill="#cdbb95"/>${line('M0 168H320', '#9a8861', 3)}`;
const head = (x, y, c, r = 12) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
const bolt = (x, y, k = 1) => `<path transform="translate(${x} ${y}) scale(${k})" d="M3 -14L-8 3H-1L-4 15L8 -3H1L6 -14Z" fill="${HOT}"/>`;
const say = (x, y, w, s, tx) => `<path d="M${x} ${y}h${w}v26h${-w}z" fill="#fff" stroke="${EDGE}" stroke-width="2"/><path d="M${tx} ${y + 25}l4 12l8 -12" fill="#fff" stroke="${EDGE}" stroke-width="2"/>${t(x + w / 2, y + 18, s)}`;
const ok = (x, y) => line(`M${x} ${y}l7 8l14 -17`, GR, 6);
const no = (x, y, r = 10) => line(`M${x - r} ${y - r}L${x + r} ${y + r}M${x + r} ${y - r}L${x - r} ${y + r}`, HOT, 6);
const steps = (box, L, draw) => { const go = (i, f) => { box.innerHTML = stepper(L, i, draw, 'Baştan izle'); bindStep(box, i, L.length, go); if (f) $(f, box).focus({ preventScroll: true }); }; go(0); };
// Yan duran insan: x ayak, kol: kol yolu
const stand = (x, arm, c = HELP) => `${head(x, 66, c)}${line(`M${x} 90V118`, c, 20)}${line(`M${x - 5} 122V162M${x + 6} 122V162`, c, 10)}${line(arm, c, 9)}`;
const lying = (arm) => `${head(58, 150, VIC)}${line('M80 154H120', VIC, 20)}${line('M126 152H182M126 160H180', VIC, 9)}${line(arm, VIC, 9)}`;
const kneel = `${head(196, 88, HELP)}${line('M194 112L192 134', HELP, 19)}${line('M190 144H218M218 144L212 162H232', HELP, 10)}${line('M190 108L164 122L138 140', HELP, 9)}`;

/* ===================== Elektrik kazası ===================== */
const DO = [
  ['Dokunma', 'Elektrik kesilmeden ona <b>çıplak elle dokunma</b>. Bağır, öğretmenini çağır.', 'Akım sana da geçer. İkinci kazazede sen olursun.'],
  ['Enerjiyi kes', '<b>Ana şalteri indir</b> ya da fişi çek.', 'Şalterin yerini önceden bil. Kaza anında aramaya vakit kalmaz.'],
  ['Kesemiyorsan uzaklaştır', '<b>Kuru bir yere</b> bas, teli <b>kuru tahta sopayla</b> it.', 'Metal ya da ıslak bir şey kullanma. Sopa yoksa enerjinin kesilmesini bekle. Bu yol yalnız 230 / 400 V içindir. Yüksek gerilimde <b>yaklaşma</b>.'],
  ['112’yi ara', 'Sen ya da yanındaki <b>hemen</b> arasın. Okulda <b>OED</b> varsa biri getirsin.', 'Yaralı iyi görünse de ara. Elektrik vücudun içine de zarar verir.'],
  ['Durumuna bak', 'Enerji kesildi. Şimdi seslen: “İyi misin?” <b>Nefes alıyor mu</b>, bak.', 'Cevap vermiyorsa 112’ye söyle, dediklerini yap. Kalp masajını <b>eğitimi olan</b> yapar.'],
  ['Yanında kal', 'Onu <b>kıpırdatma</b>. Yanığın üzerini temiz bezle ört.', 'Su dökme, bir şey içirme. Ekip gelene kadar yalnız bırakma.'],
];
function aid(i) {
  const cable = (d) => line(d, DARK, 5);
  const b = [
    () => `${FLOOR}${cable('M124 124Q170 96 220 60T330 30')}${line('M118 127L130 119', '#d98a3a', 4)}${lying('M86 148L98 132L118 126')}${bolt(104, 104, 1.2)}${stand(262, 'M254 92L232 108L208 112')}${no(184, 116, 13)}`,
    () => `<rect x="36" y="20" width="126" height="160" rx="6" fill="#c3cbd0" stroke="${EDGE}" stroke-width="3"/><rect x="52" y="44" width="94" height="104" rx="4" fill="#f4f6f7" stroke="${EDGE}" stroke-width="2"/><rect x="78" y="60" width="42" height="72" rx="4" fill="#dfe4e7" stroke="${EDGE}" stroke-width="2"/><rect x="84" y="98" width="30" height="28" rx="4" fill="${HOT}"/>${t(99, 84, '0', 'middle', 18)}${line('M132 66V114M124 106L132 116L140 106', GR, 5)}${t(99, 168, 'Ana şalter')}
      <rect x="196" y="70" width="46" height="60" rx="6" fill="#fff" stroke="${EDGE}" stroke-width="3"/><circle cx="219" cy="92" r="3" fill="${DARK}"/><circle cx="219" cy="108" r="3" fill="${DARK}"/><path d="M268 82h22q10 0 10 18t-10 18h-22z" fill="${DARK}"/>${line('M268 92H256M268 108H256', '#aab3b8', 4)}${line('M300 100H324', DARK, 6)}${line('M256 60H290M282 52L292 60L282 68', GR, 5)}${t(250, 156, 'ya da fiş')}`,
    () => `${FLOOR}${cable('M150 92Q190 70 230 46T330 20')}${line('M144 95L156 89', '#d98a3a', 4)}${lying('M86 148L102 138L120 140')}${line('M134 100L246 108', '#c08a45', 8)}${stand(268, 'M260 92L248 108L236 108')}${t(172, 130, 'Kuru tahta')}`,
    () => `<rect x="36" y="18" width="92" height="172" rx="14" fill="${DARK}"/><rect x="44" y="36" width="76" height="132" rx="4" fill="#eaf2f6"/>${t(82, 84, '112', 'middle', 34)}<circle cx="82" cy="134" r="20" fill="${GR}"/><path d="M73 127q2 14 17 16l3 -6l-6 -4l-3 3q-5 -3 -6 -7l3 -3l-4 -6z" fill="#fff"/><path d="M146 40H306V94H166L148 106L154 94H146Z" fill="#fff" stroke="${EDGE}" stroke-width="2"/>${t(226, 60, 'Arkadaşımı')}${t(226, 78, 'elektrik çarptı')}${t(226, 132, 'Neredesin, ne oldu,')}${t(226, 152, 'kaç kişi yaralı?')}`,
    () => `${FLOOR}${lying('M86 148L102 138L120 140')}${kneel}${say(150, 24, 98, 'İyi misin?', 196)}`,
    () => `${FLOOR}${head(58, 150, VIC)}${line('M84 150L100 138L120 138', VIC, 9)}<path d="M76 150Q84 142 100 144H176Q190 146 190 168H76Z" fill="#6f9fc4" stroke="#47708f" stroke-width="2"/><path d="M110 130h18v15h-18z" fill="#fff" stroke="${EDGE}" stroke-width="2"/>${kneel.replace('L164 122L138 140', 'L172 124L158 138')}<rect x="250" y="20" width="56" height="56" rx="4" fill="${GR}"/><path d="M272 30h12v12h12v12h-12v12h-12v-12h-12v-12h12z" fill="#fff"/>`,
  ][i]();
  return pic(320, 208, b, `${DO[i][0]}: elektrik kazasında ${i + 1}. adım`);
}
const BURN = {
  isi: ['Havya yanığı', [['Akan su', 'En az 20 dakika', 1], ['Yüzük, saat', 'Hemen çıkar'], ['Kabarcık', 'Patlatma'], ['Krem, diş macunu', 'Sürme'], ['Üzeri', 'Temiz bezle ört']], 'Musluktan akan su yeter, <b>buz koyma</b>. Yanık büyükse suda tutma, 112’yi ara.'],
  elk: ['Elektrik yanığı', [['Su', 'Dökme', 1], ['Dokunmadan önce', 'Enerjiyi kes'], ['Yaralı', 'Kıpırdatma'], ['Üzeri', 'Temiz bezle ört'], ['112', 'Her zaman ara']], 'Deride küçük bir iz görünür ama <b>içerideki yanık büyük</b> olabilir. Mutlaka doktor görmelidir.'],
};
// [olay, yapılacak, neden]
const OLAY = [
  ['Arkadaşın bir tele yapıştı, titriyor.', 'Ana şalteri indir', 'Önce enerji kesilir. Onu çekersen sen de çarpılırsın.'],
  ['Şalter uzakta, tel arkadaşının elinde. Yanında kuru tahta sopa var.', 'Teli tahta sopayla it', 'Kuru tahta akımı iletmez.'],
  ['Arkadaşını elektrik çarptı, hemen kalktı. “İyiyim” diyor.', 'Öğretmene haber ver, doktor görsün', 'Kalbin ritmi sonradan da bozulabilir.'],
  ['Havyayı tuttun, parmağın kızardı.', 'Akan suda en az 20 dakika tut', 'Isı yanığında su derinin içindeki ısıyı alır.'],
  ['Elektrik kesildi. Yaralının elinde yanık var.', 'Temiz bezle ört, 112’yi ara', 'Elektrik yanığına su dökülmez.'],
  ['Kaza sonrası yaralı cevap vermiyor. İlk yardım eğitimin yok.', '112’yi ara, dediklerini yap', 'Yanlış müdahale zarar verir. Görevli telefonda yol gösterir.'],
  ['Yere düşmüş bir elektrik direği teli gördün.', 'Uzak dur, 112’yi ara', 'Yüksek gerilim yerden de çarpar. Yaklaşılmaz, sopa da kullanılmaz.'],
];
const plain = (s) => s.replace(/<[^>]+>/g, '');
const olayQ = (i) => () => [`${OLAY[i][0]} Ne yaparsın?`, OLAY[i][1], shuffle(['Elinden tutup çek', 'Üzerine su dök', 'Kendine gelmesini bekle', 'Yerini değiştir, yürüt', 'Diş macunu sür']).slice(0, 3), OLAY[i][2]];
const kNext = deckOf(() => [
  ...OLAY.map((_, i) => olayQ(i)),
  () => ['Elektrik kazasında ilk yapılacak nedir?', 'Dokunmadan enerjiyi kesmek', ['Yaralıyı çekmek', 'Su vermek', 'Kalp masajı yapmak'], 'Önce kendi güvenliğin.', aid(0)],
  () => ['Teli uzaklaştırmak için hangisi kullanılır?', 'Kuru tahta sopa', ['Metal boru', 'Islak havlu', 'Çıplak el'], 'Kuru tahta yalıtkandır.'],
  () => ['Elektrik yanığında hangisi doğrudur?', 'Üzeri temiz bezle örtülür', ['Üzerine su dökülür', 'Üzerine krem sürülür', 'Küçükse 112 aranmaz'], 'Su dökülmez, krem sürülmez. 112 her zaman aranır.'],
  () => ['Havya yanığında ilk ne yapılır?', 'Akan suda en az 20 dakika tutulur', ['Diş macunu sürülür', 'Kabarcık patlatılır', 'Buz bastırılır'], 'Su derideki ısıyı alır.'],
  () => ['112 ile konuşurken telefonu ne zaman kapatırsın?', 'Görevli “kapat” deyince', ['Adresi söyleyince', 'Ambulansı görünce', 'Bir dakika dolunca'], 'Görevlinin sorusu ya da sana söyleyeceği bir şey olabilir.', aid(3)],
  () => ['112’ye ilk söylenecek en önemli bilgi hangisidir?', 'Nerede olduğun', ['Okul numaran', 'Kazanın suçlusu', 'Hava durumu'], 'Hat kesilse bile ekip yola çıkabilir.'],
  () => ['Kalp masajını kim yapar?', 'İlk yardım eğitimi olan', ['En güçlü öğrenci', 'İlk gören', 'Herkes'], 'Eğitimin yoksa 112’nin dediğini yap.'],
  () => ['Yaralı neden kıpırdatılmaz?', 'Düşerken boynu ya da sırtı incinmiş olabilir', ['Elektrik geri gelir', 'Sigorta atar', 'Üşür'], 'Ekip gelene kadar olduğu yerde kalır.', aid(5)],
]);
export const ACCIDENT_TOPIC = {
  id: 'elektrik-kazasi', title: 'Elektrik Kazasında Ne Yapılır?', short: 'Enerjiyi kes, 112’yi ara, yanıkta ilk yardım',
  html: tabs([['adim', 'Adımlar'], ['ara', '112'], ['yan', 'Yanık'], ['orn', 'Örnek'], ['soru', 'Alıştırma']], 'ek1'),
  mount: (el) => {
    steps($('#ek1adim', el), DO, aid);
    $('#ek1adim', el).insertAdjacentHTML('afterend', '<p class="small muted" style="margin-top:12px">Bu sayfa ilk yardım eğitiminin yerine geçmez.</p>');
    $('#ek1ara', el).innerHTML = `<p>Sakin ol, kısa konuş. Sırayla söyle:</p>${rows([['Nerede', 'Okul adı, adres, atölye'], ['Ne oldu', 'Elektrik çarptı'], ['Kaç kişi', '1 yaralı'], ['Durumu', 'Cevap veriyor mu, nefes alıyor mu?'], ['Ne yapıldı', 'Enerji kesildi'], ['Sen kimsin', 'Adın, telefon numaran']])}<div class="warn"><b>Telefonu sen kapatma</b>Görevli “kapat” diyene kadar hatta kal.</div><div class="note"><b>Tek numara</b>Ambulans, itfaiye ve polis için de <b class="in">112</b> aranır.</div><div class="note"><b>OED nedir?</b>Otomatik şok cihazıdır. Kalbin ritmini ölçer, gerekiyorsa şok verir ve ne yapılacağını <b class="in">sesli</b> söyler. Okulunda varsa yerini önceden öğren.</div>`;
    choose($('#ek1yan', el), [['k', Object.entries(BURN).map(([k, v]) => [k, v[0]])]], ([k], c) => `<p>İki yanıkta yapılacaklar <b>aynı değildir</b>.</p>${c(0)}${rows(BURN[k][1])}<p>${BURN[k][2]}</p>`);
    example($('#ek1orn', el), OLAY[0], () => pick(OLAY), ([o, y, n], s) => `<p class="q-text">${o}</p><p>Ne yaparsın?</p>${s ? `<div class="note"><b>${y}</b>${n}</div>` : ''}`);
    mountMcq($('#ek1soru', el), kNext); mountTabs(el);
  },
};

/* ===================== Yangın ===================== */
const flame = (x, y, k = 1) => `<g transform="translate(${x} ${y}) scale(${k})"><path d="M0 0Q-30 0 -28 -26Q-26 -42 -14 -54Q-14 -42 -6 -40Q-8 -64 8 -78Q8 -58 20 -46Q30 -34 28 -20Q26 0 0 0Z" fill="#e8622c"/><path d="M0 0Q-16 -2 -14 -18Q-10 -28 -2 -36Q0 -24 8 -20Q16 -12 12 -4Q8 0 0 0Z" fill="${YE}"/></g>`;
const ext = (x, y) => `<rect x="${x - 10}" y="${y}" width="20" height="40" rx="7" fill="${RD}"/>${line(`M${x} ${y}V${y - 7}M${x - 9} ${y - 9}H${x + 11}`, DARK, 4)}`;
const smoke = (x, y) => line(`M${x} ${y}q-10 -12 0 -24t0 -24M${x + 18} ${y}q-10 -12 0 -24t0 -24`, '#9aa3a8', 5);
const door = `<rect x="262" y="52" width="48" height="116" rx="2" fill="#7fa08d" stroke="${EDGE}" stroke-width="2"/><rect x="266" y="22" width="40" height="22" rx="2" fill="${GR}"/><path d="M274 33H298M292 27L299 33L292 39" stroke="#fff" stroke-width="4"/>`;
const bench = `<path d="M14 118H98V126H14Z" fill="#b98a52" stroke="#7d5a2b" stroke-width="2"/>${line('M24 130V166M88 130V166', '#7d5a2b', 7)}<rect x="34" y="100" width="44" height="18" rx="2" fill="#4c5a61"/>`;
const TUP = [
  ['Haber ver, enerjiyi kes', '“Yangın!” diye bağır. Öğretmen <b>şalteri indirir</b>, biri <b>112’yi</b> arar.', 'Tüp yalnız <b>yeni başlamış, küçük</b> yangın içindir. Büyükse hemen çık.'],
  ['Çıkışı arkana al', 'Yangınla kapının <b>arasında</b> dur.', 'Söndüremezsen kaçabilmelisin. Açık havada rüzgârı da arkana al.'],
  ['Pimi çek', 'Tetiği kilitleyen <b>pimi</b> çek, çıkar.', 'Çekerken tetiğe basma, pim sıkışır.'],
  ['Alevin dibine tut', 'Hortumu alevin üstüne değil, <b>dibine</b> doğrult.', 'Yanan şey dipte. Üstüne sıkarsan alev sönmez.'],
  ['Bas ve süpür', 'Tetiğe bas, <b>sağa sola</b> gezdir.', 'Küçük bir tüp birkaç saniyede boşalır. Kısa sürede bitir.'],
  ['Geri çekil, bak', 'Arkanı dönmeden geri çekil. <b>Yeniden tutuşuyor mu</b>, bak.', 'Sönmediyse dışarı çık, kapıyı kapat. Kullanılan tüp yeniden doldurulur.'],
];
function fire(i) {
  const man = (arm) => stand(206, arm);
  const hose = `${line('M172 96Q156 96 150 110L142 114', DARK, 5)}<path d="M146 109L149 117L133 126L127 113Z" fill="${DARK}"/>`;
  const b = [
    () => `${FLOOR}${bench}${flame(56, 102, 0.8)}${stand(190, 'M182 92L166 82L156 64')}${say(174, 14, 80, 'Yangın!', 196)}${door}`,
    () => `${FLOOR}${bench}${flame(56, 102, 0.8)}${door}${man('M198 92L188 106L176 102')}${ext(172, 106)}${line('M236 190H290M281 182L291 190L281 198', GR, 5)}${t(228, 195, 'Çıkış arkanda', 'end')}`,
    () => `<g transform="translate(24 0)"><rect x="92" y="92" width="74" height="112" rx="22" fill="${RD}"/><rect x="104" y="124" width="50" height="40" rx="3" fill="#fff"/>${t(129, 149, 'CO₂', 'middle', 17)}<rect x="117" y="70" width="24" height="26" fill="${DARK}"/>${line('M106 62H182M118 46H180', DARK, 9)}${line('M112 66Q66 70 66 116V130', DARK, 8)}<path d="M58 144H74L86 190H46Z" fill="${DARK}"/><rect x="56" y="122" width="20" height="24" rx="5" fill="#e07b1f" stroke="${DARK}" stroke-width="2"/>${t(50, 139, 'Tutamak', 'end', 14)}${t(42, 176, 'Lüle', 'end', 14)}<circle cx="218" cy="54" r="15" stroke="#8d979c" stroke-width="5"/>${line('M203 54H146', '#8d979c', 5)}${line('M240 54H290M280 45L291 54L280 63', GR, 6)}${t(218, 92, 'Pim', 'middle', 16)}${t(164, 32, 'Tetik', 'middle', 16)}</g>`,
    () => `${FLOOR}${bench}${flame(56, 102, 0.8)}${man('M198 92L188 106L176 102')}${ext(172, 106)}${hose}${line('M134 115L76 106', GR, 4).replace('/>', ' stroke-dasharray="8 7"/>')}${line('M136 106L76 56', HOT, 4).replace('/>', ' stroke-dasharray="8 7"/>')}${no(102, 60, 8)}${ok(98, 92)}${t(250, 60, 'Dibine!', 'middle', 16)}`,
    () => `${FLOOR}${bench}${flame(56, 102, 0.5)}<path d="M140 114L44 88V122Z" fill="#dfe8ec" opacity=".9"/>${man('M198 92L188 106L176 102')}${ext(172, 106)}${hose}${line('M36 28H112M46 20L35 28L46 36M102 20L113 28L102 36', GR, 5)}${t(74, 58, 'Sağa sola')}`,
    () => `${FLOOR}${bench}${smoke(46, 94)}${stand(226, 'M218 92L208 106L196 102')}${ext(192, 106)}${door}${line('M150 190H200M191 182L201 190L191 198', GR, 5)}${t(142, 195, 'Geri çekil', 'end')}`,
  ][i]();
  return pic(320, 208, b, `${TUP[i][0]}: yangın tüpü kullanma, ${i + 1}. adım`);
}
const NE = {
  elk: ['Elektrik', [['Önce', 'Enerjiyi kes'], ['Su', 'Sıkma, çarpar', 1], ['CO₂ tüpü', 'En uygunu'], ['Kuru toz', 'Söndürür, cihazı kirletir']], 'Musluk suyu <b>elektriği iletir</b>. Akım sudan sana ulaşabilir.'],
  kati: ['Kâğıt, tahta', [['Su', 'Olur', 1], ['Kuru toz', 'Olur'], ['CO₂ tüpü', 'Zayıf kalır']], 'Su yanan şeyi <b>soğutur</b>. Yakında elektrik varsa önce enerjiyi kes.'],
  sivi: ['Tiner, benzin', [['Su', 'Dökme', 1], ['Kuru toz', 'Olur'], ['CO₂ tüpü', 'Olur']], 'Yanan sıvı <b>suyun üstüne çıkar</b>, yangın yayılır.'],
};
const water = (k, q) => pic(320, 150, `<rect y="122" width="320" height="28" fill="#cdbb95"/>${line('M0 122H320', '#9a8861', 3)}${k === 'elk' ? `<rect x="60" y="72" width="62" height="46" rx="4" fill="#4c5a61"/><rect x="68" y="80" width="30" height="18" fill="#cfe6c8"/>${line('M60 106H22V22', DARK, 5)}${flame(94, 76, 0.75)}` : k === 'kati' ? `${line('M58 116L122 104M60 104L124 116', '#8a5a3a', 11)}${flame(92, 106, 0.95)}` : `<path d="M46 104H140L132 121H54Z" fill="#7d8589" stroke="${EDGE}" stroke-width="2"/>${flame(94, 106, 0.95)}`}
  <g transform="translate(208 34)"><path d="M14 0Q34 28 34 42A20 20 0 0 1 -6 42Q-6 28 14 0Z" fill="#4d9fd6"/>${t(14, 82, 'Su')}</g>${q ? t(264, 78, '?', 'middle', 30) : k === 'kati' ? ok(252, 72) : no(264, 68, 13)}`, q ? `${NE[k][0]} yangını` : `${NE[k][0]} yangınında su ${k === 'kati' ? 'kullanılır' : 'kullanılmaz'}`);
const KAC = {
  duman: ['Duman varsa', ['Duman yukarıda toplanır. <b>Eğilerek</b> ilerle.', 'Ağzını ve burnunu bezle kapat.', 'Kapıyı elinin <b>tersiyle</b> yokla. Sıcaksa açma, başka çıkış bul.']],
  cik: ['Çıkarken', ['Eşyanı bırak, öğretmenini izle.', '<b>Asansöre binme</b>, merdiveni kullan.', 'Son çıkan kapıyı kapatır, kilitlemez.', 'Toplanma alanına git, yoklamada ol. <b>Geri dönme</b>.']],
  giysi: ['Giysin tutuşursa', ['<b>Koşma</b>, koşarsan alev büyür.', 'Yere yat, yüzünü kapat.', '<b>Yuvarlan</b> ya da battaniyeyle ört.']],
};
const kacFig = (k) => pic(320, 170, { duman: `<path d="M0 0H320V70Q290 88 262 74T206 78T150 72T92 80T38 72T0 78Z" fill="#8f999e"/><rect y="142" width="320" height="28" fill="#cdbb95"/>${head(176, 104, HELP)}${line('M154 112L118 116', HELP, 18)}${line('M112 120L104 138H84M152 116L158 138', HELP, 9)}<path d="M180 108h12v10h-14z" fill="#fff" stroke="${EDGE}" stroke-width="2"/>${line('M212 120H270M260 111L271 120L260 129', GR, 5)}${t(52, 44, 'Duman')}`, cik: `<rect y="142" width="320" height="28" fill="#cdbb95"/><rect x="28" y="36" width="84" height="106" fill="#c3cbd0" stroke="${EDGE}" stroke-width="3"/>${line('M70 38V140', EDGE, 3)}${line('M60 24L66 16L72 24M78 16L84 24L90 16', DARK, 3)}${no(70, 88, 24)}${t(70, 162, 'Asansör')}<path d="M166 142V124H192V104H218V84H244V64H290V142Z" fill="#b9a27a" stroke="#7d6a45" stroke-width="3"/>${line('M240 40L180 88M184 74L179 89L195 88', GR, 5)}${t(228, 162, 'Merdiven')}`, giysi: `<rect y="142" width="320" height="28" fill="#cdbb95"/>${[[50, 'Dur'], [154, 'Yat'], [262, 'Yuvarlan']].map(([x, s]) => t(x, 162, s, 'middle', 15)).join('')}${head(50, 50, HELP, 11)}${line('M50 72V96', HELP, 18)}${line('M45 102V136M55 102V136M44 70L38 52M56 70L62 52', HELP, 8)}${flame(66, 100, 0.35)}${head(112, 130, HELP, 11)}${line('M132 132H162', HELP, 17)}${line('M168 130H204M168 136H202', HELP, 8)}${head(226, 126, HELP, 11)}${line('M246 128H274', HELP, 17)}${line('M280 128H306', HELP, 11)}${line('M232 100Q262 72 292 100M280 98L293 102L295 88', GR, 5)}` }[k], KAC[k][0]);
const quake = pic(320, 170, `<rect y="134" width="320" height="36" fill="#cdbb95"/>${[[54, 'Çök'], [160, 'Kapan'], [266, 'Tutun']].map(([x, s]) => t(x, 158, s, 'middle', 16)).join('')}
  ${head(50, 68, HELP, 11)}${line('M54 86L64 104', HELP, 18)}${line('M62 110L40 112L44 130H34M52 88L38 100L36 108', HELP, 8)}
  ${head(140, 110, HELP, 11)}${line('M154 106L178 108', HELP, 19)}${line('M180 116L164 130H186M152 112L134 92L148 90', HELP, 8)}
  <path d="M214 62H316V70H214Z" fill="#b98a52" stroke="#7d5a2b" stroke-width="2"/>${line('M222 74V132M308 74V132', '#7d5a2b', 7)}${head(246, 110, HELP, 11)}${line('M260 106L282 108', HELP, 19)}${line('M284 116L268 130H290M256 112L238 94L224 92', HELP, 8)}`, 'Depremde çök, kapan, sağlam masaya tutun');
const fNext = deckOf(() => [
  () => ['Yangın görünce önce ne yapılır?', 'Haber verilir, enerji kesilir', ['Eşyalar toplanır', 'Pencereler açılır', 'Su dökülür'], 'Tüp yalnız küçük, yeni başlamış yangında kullanılır.'],
  () => ['Yangın tüpünde tetiği ne kilitler?', 'Pim', ['Hortum', 'Etiket', 'Manometre'], 'Pim çekilmeden tetiğe basılmaz.'],
  () => ['Tüp nereye doğrultulur?', 'Alevin dibine', ['Alevin ucuna', 'Dumana', 'Tavana'], 'Yanan şey dipte. Üstüne sıkılırsa alev sönmez.'],
  () => ['Tüpü kullanırken nerede durursun?', 'Yangınla çıkış arasında', ['Yangının arkasında', 'Odanın en uzak köşesinde'], 'Söndüremezsen kaçabilmelisin.', fire(1).replace('Çıkış arkanda', '')],
  () => ['Yanan güç kaynağına neden su dökülmez?', 'Su elektriği iletir, çarpar', ['Su çok soğuktur', 'Su alevi renklendirir', 'Su tozu dağıtır'], 'Önce enerji kesilir, CO₂ tüpü kullanılır.', water('elk', 1)],
  () => ['Elektronik cihaz yangınında en uygun tüp hangisidir?', 'CO₂ tüpü', ['Sulu tüp', 'Kova ile su'], 'İletmez ve kalıntı bırakmaz.'],
  () => ['Tiner tutuştu. Hangisi yanlıştır?', 'Su dökmek', ['Kuru toz kullanmak', 'CO₂ kullanmak'], 'Yanan sıvı suyun üstüne çıkar, yayılır.', water('sivi', 1)],
  () => ['Tiner yangını hangi sınıftadır?', 'B sınıfı', ['A sınıfı', 'C sınıfı', 'D sınıfı'], 'A katı, B sıvı, C gaz, D metal yangınıdır.'],
  () => ['Kuru tozlu tüpte göstergenin ibresi nerede olmalı?', 'Yeşilde', ['Kırmızıda', 'Sıfırda'], 'Yeşil, basıncın yeterli olduğunu gösterir.'],
  () => ['Yangında neden asansöre binilmez?', 'Elektrik kesilince içinde kalırsın', ['Çok yavaştır', 'Ağırlık sınırı vardır'], 'Duman da asansör boşluğuna dolar.'],
  () => ['Dumanlı koridorda nasıl ilerlenir?', 'Eğilerek', ['Koşarak', 'Parmak ucunda', 'Geri geri'], 'Duman yukarıda toplanır, temiz hava aşağıdadır.'],
  () => ['Giysisi tutuşan kişi ne yapar?', 'Durur, yatar, yuvarlanır', ['Koşar', 'Giysisini sallar', 'Pencereyi açar'], 'Koşarsa alev büyür.'],
  () => ['Kapı sıcak. Ne yaparsın?', 'Açmam, başka çıkış bulurum', ['Hızla açarım', 'Biraz aralarım'], 'Arkasında yangın vardır.'],
  () => ['Deprem başladı. Ne yaparsın?', 'Çöker, kapanır, tutunurum', ['Merdivene koşarım', 'Pencereye giderim', 'Asansöre binerim'], 'Sarsıntı bitmeden dışarı koşulmaz.', quake],
  () => ['Depremde atölyede nereden uzak durulur?', 'Raf, dolap ve pencereden', ['Sağlam masadan', 'İç duvardan'], 'Devrilir ya da kırılıp üzerine düşer.'],
  () => ['Yangın büyüdü, tüp yetmiyor. Ne yapılır?', 'Dışarı çıkılır, kapı kapatılır', ['İkinci tüp aranır', 'Pencere açılır', 'Su taşınır'], 'Açık kapı ve pencere yangına hava verir.'],
]);
export const FIRE_TOPIC = {
  id: 'yangin-acil', title: 'Yangın ve Acil Durum', short: 'Yangın tüpü, kaçış, deprem',
  html: tabs([['tup', 'Tüp'], ['ne', 'Ne ile?'], ['kac', 'Kaçış'], ['dep', 'Deprem'], ['soru', 'Alıştırma']], 'ya'),
  mount: (el) => {
    steps($('#yatup', el), TUP, fire);
    $('#yatup', el).insertAdjacentHTML('afterend', '<div class="warn"><b>CO₂ tüpünde</b>Lüleyi ve metal boruyu tutma, elini <b class="in">dondurur</b>. Tutamağından tut. Küçük odada kullandıktan sonra hemen çık, havayı azaltır.</div><div class="note"><b>Tüp dolu mu?</b>Kuru tozlu tüpte göstergenin ibresi <b class="in">yeşilde</b> olmalı. CO₂ tüpünde gösterge yoktur, yetkili servis tartarak kontrol eder.</div>');
    choose($('#yane', el), [['k', Object.entries(NE).map(([k, v]) => [k, v[0]])]], ([k], c) => `<p>Ne yanıyor?</p>${c(0)}${fig(water(k))}${rows(NE[k][1])}<p>${NE[k][2]}</p>`);
    $('#yane', el).insertAdjacentHTML('afterend', `<h3>Yangın sınıfları</h3>${rows([['A', 'Katı: kâğıt, tahta, kumaş'], ['B', 'Sıvı: tiner, benzin'], ['C', 'Gaz: doğal gaz, tüp gaz'], ['D', 'Metal: magnezyum, alüminyum tozu'], ['F', 'Yemeklik yağ']])}<p>Tüpün hangi sınıflara uygun olduğu <b>üzerinde yazar</b>. Elektrik yangını ayrıca ele alınır: önce enerji kesilir, elektriğe uygun tüp kullanılır.</p><p>Yanan yemeklik yağa <b>su dökülmez</b>. Ocak kapatılır, üzeri yangın battaniyesiyle örtülür.</p>`);
    choose($('#yakac', el), [['k', Object.entries(KAC).map(([k, v]) => [k, v[0]])]], ([k], c) => `${c(0)}${fig(kacFig(k))}<ul>${KAC[k][1].map((x) => `<li>${x}</li>`).join('')}</ul>`);
    $('#yadep', el).innerHTML = `${fig(quake)}<h3>Sarsıntı sürerken</h3><ul><li>Havyayı bırak, masadan çekil.</li><li><b>Raf, dolap ve pencereden</b> uzaklaş.</li><li>Sağlam bir masanın altında ya da yanında <b>çök, kapan, tutun</b>.</li><li>Merdivene ve kapıya koşma.</li></ul><h3>Sarsıntı bitince</h3><ul><li>Öğretmen <b>ana şalteri</b> indirir.</li><li>Başını koruyarak merdivenden çık, asansöre binme.</li><li>Toplanma alanında bekle. Kopuk kabloya yaklaşma.</li></ul>`;
    mountMcq($('#yasoru', el), fNext); mountTabs(el);
  },
};

// Test soruları ve föy de kullanır
export { aid, fire, water, kacFig, quake };
