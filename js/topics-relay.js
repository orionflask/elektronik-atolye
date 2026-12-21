// Röle: tanıma, çalışma, devrede, multimetreyle kontrol, alıştırma
import { $, $$, si, num, parseNum, e12Near, shuffle } from './util.js';
import { svg, label, zigH, mountTabs, mountMcq } from './topics-b6.js';
import { SYM, dot } from './topics-sym.js';
import { meter, SOCK } from './topics-meter.js';
import { chips, rows, nb } from './topics-diode.js';
import { Q } from './topics-bjt.js';
import { mountRelay } from './topics-roleanim.js';

const CI = '#3a8bd0', LEAD = '#8a9299';

/* ---------- Çizimler ---------- */
const PINS = ['A1', 'A2', 'NC', 'COM', 'NO'];
// Röle kutusu: 5 bacak, araları 26; y = üst kenar
const PX = [-52, -26, 0, 26, 52];
const part = (x, y, h = 78, on = false) => `<g stroke="none" fill="none">${PX.map((d) => `<path d="M${x + d} ${y + h}V${y + h + 26}" stroke="${LEAD}" stroke-width="5"/>`).join('')}
  <rect x="${x - 66}" y="${y}" width="132" height="${h}" rx="6" fill="#2468b3" stroke="${on ? '#ffd54a' : '#153f70'}" stroke-width="${on ? 4 : 2}"/><path d="M${x - 58} ${y + 7}H${x + 58}" stroke="#fff" stroke-opacity=".35" stroke-width="3"/>
  <text x="${x}" y="${y + 28}" font-size="14" font-weight="800" fill="#fff" text-anchor="middle">12 V DC</text><text x="${x}" y="${y + 45}" font-size="12" font-weight="700" fill="#fff" text-anchor="middle">10 A 250 V AC</text>
  ${PINS.map((t, i) => `<text x="${x + PX[i]}" y="${y + h - 8}" font-size="12" font-weight="800" fill="#ffe9a8" text-anchor="middle">${t}</text>`).join('')}</g>`;
const lamp = (x, y, col) => `${col ? `<circle cx="${x}" cy="${y}" r="26" fill="${col}" fill-opacity=".3" stroke="none"/>` : ''}<circle cx="${x}" cy="${y}" r="15" ${col ? `fill="${col}"` : ''}/><path d="M${x - 10.6} ${y - 10.6}l21.200 21.200M${x + 10.6} ${y - 10.6}l-21.200 21.200" ${col ? 'stroke="#3a2a00"' : ''}/>`;
const bat = (x, y) => `<path d="M${x - 14} ${y - 8}H${x + 14}"/><path d="M${x - 8} ${y + 8}H${x + 8}" stroke-width="4.500"/>`;
const ring = (x, y) => `<circle cx="${x}" cy="${y}" r="4" fill="var(--card-2)"/>`;
// Röle ve iki lamba; ask: sonuç gösterilmez
function figLamps(on, ask) {
  const l = !ask;
  return svg('0 0 330 250', `<path d="M24 112V40H52M82 40H114V90M114 150V210H24V128"/>${bat(24, 120)}${label(8, 106, '+', 16)}${label(46, 126, '12 V', 14, 'start')}
    <path d="M52 40L${on ? '82 40' : '78 24'}" stroke-width="3.500"/>${ring(52, 40)}${ring(82, 40)}${label(67, 64, 'S', 15)}
    <rect x="96" y="90" width="36" height="60" ${on ? `fill="${CI}" fill-opacity=".35"` : ''}/>${label(120, 82, 'A1', 13, 'start')}${label(120, 168, 'A2', 13, 'start')}
    <path d="M132 ${on ? 129 : 111}H${on ? 184 : 185}" stroke-dasharray="4 5"/>
    <path d="M176 120V210H222M238 210H308V76H287M308 164H287M257 76H216M257 164H216"/><path d="M176 120L214 ${on ? 158 : 82}" stroke-width="3.500"/>${ring(176, 120)}${ring(216, 76)}${ring(216, 164)}${dot(308, 164)}
    <path d="M222 196V224"/><path d="M238 202V218" stroke-width="4.500"/>${label(212, 202, '+', 15)}${label(230, 242, '12 V', 14)}
    ${label(166, 102, 'COM', 13)}${label(216, 62, 'NC', 13)}${label(222, 153, 'NO', 13, 'start')}
    ${lamp(272, 76, l && !on ? '#ff5a4e' : '')}${lamp(272, 164, l && on ? '#3ddc84' : '')}${label(272, 46, 'H1', 14)}${label(272, 134, 'H2', 14)}`,
    ` role="img" aria-label="Röle devresi, S anahtarı ${on ? 'kapalı' : 'açık'}${ask ? '' : on ? ': H2 yanıyor' : ': H1 yanıyor'}"`);
}
// Potansiyometre, transistör, röle, koruma diyodu ve LED. noD: diyotun yeri soru işareti
function figDrive(p, on, noD) {
  const yw = 142 - p * 0.54;
  return svg('0 0 340 270', `<path d="M22 128V26H292V56M22 144V240H292V216"/>${bat(22, 136)}${label(8, 122, '+', 16)}${label(32, 168, '12 V', 13, 'start')}
    <path d="M74 26V85M74 145V240"/><path transform="translate(74 85) rotate(90)" d="${zigH(0, 0)}"/>${label(62, 110, 'P1', 14, 'end')}${dot(74, 26)}${dot(74, 240)}
    <path d="M86 ${yw}H106V172H112M94 ${yw - 6}L86 ${yw}L94 ${yw + 6}"/><path d="${zigH(112, 172)}M172 172H178"/>${label(142, 200, 'R1', 14)}
    ${Q(218, 172, false, false)}<path d="M232 132V104M232 212V240M232 26V56"/>${dot(232, 26)}${dot(232, 240)}
    <rect x="216" y="56" width="32" height="48" ${on ? `fill="${CI}" fill-opacity=".35"` : ''}/>${label(232, 86, 'RL', 14)}
    <path d="M232 42H182V64M182 94V118H232"/>${dot(232, 42)}${dot(232, 118)}${noD ? `<circle cx="182" cy="79" r="15" fill="var(--card-2)"/>${label(182, 85, '?', 17)}` : `<path d="M168 92H196L182 68Z" fill="var(--accent-soft)"/><path d="M167 66H197" stroke-width="3.500"/>${label(162, 86, 'D', 14, 'end')}`}
    <path d="M248 80H${on ? 292 : 300}" stroke-dasharray="4 5"/><path d="M292 60L${on ? '292 96' : '308 94'}" stroke-width="3.500"/>${ring(292, 60)}${ring(292, 100)}${label(302, 62, 'COM', 12, 'start')}${label(302, 112, 'NO', 12, 'start')}
    <path d="M292 104V108M292 168V180M292 204V216"/><path transform="translate(292 108) rotate(90)" d="${zigH(0, 0)}"/>${label(306, 143, 'R2', 14, 'start')}
    ${on ? '<circle cx="292" cy="192" r="25" fill="#ff4436" fill-opacity=".3" stroke="none"/>' : ''}<path d="M279 181H305L292 203Z" ${on ? 'fill="#ff4436"' : ''}/><path d="M278 204H306" stroke-width="3.500"/><path d="M310 186l10 -8M320 178h-6M320 178v6M312 198l10 -8M322 190h-6M322 190v6" stroke-width="1.900"/>`,
    ` role="img" aria-label="Potansiyometre ile kumanda edilen transistörlü röle devresi${noD ? ', bobine paralel eleman soruluyor' : on ? ': röle çekili, LED yanıyor' : ': röle bırakmış, LED sönük'}"`);
}

/* ---------- Tanı ---------- */
const TANI = `<p><b>Röle</b>, küçük bir akımla kumanda edilen elektromanyetik anahtardır. <b>RL</b> harfi ile temsil edilir. <b>Bobin</b> ve <b>kontaklardan</b> oluşur.</p>
  <h3>Uçları</h3>
  <div class="rk-pic cp-pole">${svg('0 0 330 120', part(165, 8), ' role="img" aria-label="Beş bacaklı röle: A1, A2, NC, COM, NO"')}</div>
  <div class="tbl-wrap"><table class="tbl"><tr><th>Uç</th><th>Görevi</th></tr>
    <tr><td>${nb('<b>A1, A2</b>')}</td><td>Bobin uçları</td></tr><tr><td><b>COM</b></td><td>Ortak uç</td></tr>
    <tr><td><b>NC</b></td><td>Normalde kapalı: enerji yokken COM'a bağlı</td></tr><tr><td><b>NO</b></td><td>Normalde açık: röle çekince COM'a bağlanır</td></tr></table></div>
  <div class="tip"><span>Bacak yerleri <b>modele göre değişir</b>. Çoğu rölenin gövdesinde şeması çizilidir.</span></div>
  <h3>Sembolü</h3><div class="hs-q hs-sym">${svg('0 -4 116 70', `<g transform="translate(8 0)">${SYM.role}</g>${[[24, 5, 'A1'], [24, 60, 'A2'], [61, 4, 'NC'], [100, 4, 'NO'], [88, 58, 'COM']].map(([x, y, t]) => label(x, y, t, 8, x > 80 ? 'start' : 'end')).join('')}`, ' role="img" aria-label="Röle sembolü: bobin A1 A2, kontaklar NC, NO ve COM"')}</div>
  <h3>Üstünde ne yazar?</h3>
  <div class="tbl-wrap"><table class="tbl"><tr><th>Yazan</th><th>Anlamı</th></tr><tr><td><b>12 V DC</b></td><td>Bobine verilecek gerilim. Çoğunlukla 5, 12 ya da 24 V’tur. Bobini AC ile çalışan röleler de vardır.</td></tr><tr><td><b>10 A 250 V AC</b></td><td>Kontağın dayandığı en yüksek değer</td></tr></table></div>
  <div class="note"><b>Nerede kullanılır?</b>Otomasyon sistemlerinde, alarm ve koruma devrelerinde.</div>
  <div class="warn"><b>230 V tehlikelidir</b>Kontaklara şebeke bağlıysa kartın altındaki lehimler de tehlikelidir. Enerji varken dokunma.</div>`;

/* ---------- Devrede: transistörle sürme ---------- */
const PULL = 45, DROP = 25;   // çekme ve bırakma noktaları (%)
function mountRun(P) {
  let c = 'tr', on = false, p = 0, rl = false;
  const head = () => '';
  const draw = (f) => {
    if (c === 'lamba') {
      P.innerHTML = `${head()}<p>S anahtarına bas, kontağa ve lambalara bak.</p><div class="figure">${figLamps(on)}</div>
        <button class="btn block" data-sw aria-pressed="${on}">${on ? 'Anahtarı aç' : 'Anahtarı kapat'}</button>
        ${rows(on ? [['Bobin', 'enerjili, çekti'], ['COM', 'NO\'ya bağlı'], ['Yanan', 'H2', 1]] : [['Bobin', 'enerjisiz'], ['COM', 'NC\'ye bağlı'], ['Yanan', 'H1', 1]])}
        <div class="tip"><span>${on ? 'Bobin mıknatıs olur ve kontağı çeker.' : 'Enerji yokken kontak <b>normal</b> konumundadır.'}</span></div>`;
      $('[data-sw]', P).addEventListener('click', () => { on = !on; draw('[data-sw]'); });
    } else {
      P.innerHTML = `${head()}<p>Transistör röleyi küçük bir akımla çalıştırır. P1’i yavaşça artır, sonra azalt.</p><div class="figure" data-fig></div>
        <label class="field"><span class="lbl">P1 potansiyometresi: <b data-v></b></span><input type="range" min="0" max="100" step="1" value="${p}"></label><div data-rows></div>
        <div class="tip"><span>Röle, <b>çektiği</b> noktadan daha düşükte <b>bırakır</b>.</span></div>
        <h3>D diyodu ne işe yarar?</h3><p>Akım kesilince bobin yüksek bir <b>ters gerilim</b> üretir. Diyot bunu söndürür, transistörü korur.</p>
        <div class="warn"><span>Diyot bobine <b>ters</b> bağlanır: şeritli ucu <b>artıya</b> gelir.</span></div>`;
      const upd = () => {
        rl = rl ? p > DROP : p >= PULL;
        $('[data-v]', P).textContent = `%${p}`;
        $('[data-fig]', P).innerHTML = figDrive(p, rl);
        $('[data-rows]', P).innerHTML = rows([['Transistör', rl ? 'iletir' : 'yetersiz akım'], ['Röle', rl ? 'çekti' : 'bıraktı'], ['LED', rl ? 'Yanar' : 'Yanmaz', 1]]);
      };
      $('input', P).addEventListener('input', (e) => { p = +e.target.value; upd(); });
      upd();
    }
    $$('[data-c]', P).forEach((b) => b.addEventListener('click', () => { c = b.dataset.c; draw(`[data-c=${c}]`); }));
    if (f) $(f, P)?.focus({ preventScroll: true });
  };
  draw();
}

/* ---------- Bobin ve beyz direnci hesabı ---------- */
function mountCoil(cb) {
  const f = (id, l, v, u) => `<label class="field"><span class="lbl">${l}</span><span class="ui"><input id="${id}" type="text" inputmode="decimal" value="${v}"><select disabled><option>${u}</option></select></span></label>`;
  cb.innerHTML = `${f('cV', 'Bobin gerilimi', '12', 'V')}${f('cR', 'Bobin direnci', '400', 'Ω')}${f('cB', 'Transistör kazancı (β)', '100', '')}${f('cIn', 'Kontrol gerilimi', '5', 'V')}<div id="cOut"></div>`;
  const upd = () => {
    const [v, r, b, vin] = ['cV', 'cR', 'cB', 'cIn'].map((i) => parseNum($(`#${i}`, cb).value)), out = $('#cOut', cb);
    if (!(v > 0 && r > 0 && b > 0 && vin > 0.7)) { out.innerHTML = '<div class="result empty">Değerleri gir</div>'; return; }
    const ic = v / r, ib = (ic / b) * 3, rb = (vin - 0.7) / ib, rbs = e12Near(rb);
    out.innerHTML = `<div class="result"><div class="kv">
        <div class="calc"><div class="k">Bobin akımı</div><div class="v">${si(ic, 'A')}</div></div>
        <div class="calc"><div class="k">Beyz direnci</div><div class="v">${si(rbs, 'Ω')}</div></div></div>
      <div class="steps"><div>I<sub>bobin</sub> = ${num(v)} V / ${num(r)} Ω = ${si(ic, 'A')}</div>
        <div>I<sub>B</sub> = I<sub>bobin</sub> / β × 3 (güvenlik) = ${si(ib, 'A')}</div>
        <div>R<sub>B</sub> = (${num(vin)} − 0,7) / ${si(ib, 'A')} = ${si(rb, 'Ω')} → standart ${si(rbs, 'Ω')}</div></div></div>`;
  };
  cb.addEventListener('input', upd);
  upd();
}

/* ---------- Sağlam mı? ---------- */
// m: A1–A2, COM–NC, COM–NO, röleye enerji verilince COM–NO
const JOBS = [
  { n: 'Sağlam röle', m: ['400', '0.3', 'OL', '0.3'], good: true, ok: 'Sağlam', end: 'Bobinin direnci var, kontaklar yer değiştiriyor.' },
  { n: 'Kopuk bobin', m: ['OL', '0.3', 'OL', 'OL'], ok: 'Bozuk: bobin kopuk', end: 'Bobinden akım geçmiyor. Röle <b>hiç çekmez</b>.' },
  { n: 'Yapışmış kontak', m: ['400', 'OL', '0.3', '0.3'], ok: 'Bozuk: kontak yapışmış', end: 'Kontak NO\'da kalmış. Yük <b>sürekli çalışır</b>. Röleyi değiştir.' },
];
const ohm = (r) => (r === 'OL' ? 'OL' : `${r.replace('.', ',')} Ω`);
const Z = 0.7, X = 256, TIP = 158;
function scene(J, k) {
  const on = k > 1 && k < 6, m = on ? J.m[k - 2] : '', sx = (s) => 4 + SOCK[s] * Z, sy = 4 + 284 * Z, hot = k === 5;
  const [r, b] = { 2: [0, 1], 3: [2, 3], 4: [4, 3], 5: [4, 3] }[k] || [0, 1];
  const lead = (s, i, col, low) => {
    const x = X + PX[i], d = `M${sx(s)} ${sy}C${sx(s)} ${low} ${sx(s) + 16} ${low} ${sx(s) + 30} ${low}H${x - 14}Q${x} ${low} ${x} ${low - 14}V${TIP}`;
    return `<path d="${d}" stroke="var(--card-2)" stroke-width="9"/><path d="${d}" stroke="${col}" stroke-width="5" stroke-linecap="round"/><circle cx="${x}" cy="${TIP}" r="5" fill="${col}" stroke="#fff" stroke-width="2"/>`;
  };
  const badge = k < 6 ? '' : `<circle cx="${X}" cy="28" r="15" fill="${J.good ? '#12855a' : '#c0392b'}"/><path d="${J.good ? `M${X - 7} 28l5 6 10-12` : `M${X - 6} 22l12 12M${X + 6} 22l-12 12`}" stroke="#fff" stroke-width="3.500"/>`;
  const pow = hot ? `<g stroke="none"><rect x="${X - 62}" y="18" width="124" height="26" rx="13" fill="#ffd54a"/><text x="${X}" y="36" font-size="13" font-weight="800" text-anchor="middle" fill="#3a2a00">A1–A2'de 12 V</text></g>` : '';
  return svg('0 0 330 268', `<g transform="translate(4 4) scale(${Z})" stroke="none">${meter({ dial: 'ohm', red: 'v', com: true, read: m, unit: on && m !== 'OL' ? 'Ω' : '', hl: k === 1 ? 'dial' : on ? 'disp' : '' })}</g>${part(X, 54, 78, hot)}${pow}${on ? lead('com', b, '#4a5358', 254) + lead('v', r, '#d93025', 234) : ''}${badge}`, ` role="img" aria-label="${J.n} ölçümü, ${k}. adım"`);
}
function mountTest(P) {
  let j = 0, k = 1;
  const T = ['Kademe', 'A1–A2', 'COM–NC', 'COM–NO', 'Çekince', 'Karar'];
  const draw = (f) => {
    const J = JOBS[j], nj = (j + 1) % JOBS.length, last = k === 6, m = J.m;
    const R = ['Direnç (Ω)', ...m.map((x) => nb(ohm(x))), `<b>${J.ok}</b>`];
    const tip = ['Röleyi devreden sök. Bobinde enerji yok.',
      m[0] === 'OL' ? 'Burada <b>bir direnç</b> görmeliydik!' : 'Bobinin <b>belirli bir direnci</b> olur.',
      m[1] === 'OL' ? 'Enerji yokken COM–NC <b>kapalı</b> olmalıydı!' : 'Enerji yokken COM–NC <b>kapalıdır</b>: yaklaşık 0 Ω.',
      m[2] === 'OL' ? 'Enerji yokken COM–NO <b>açıktır</b>: OL.' : 'Enerji yokken COM–NO <b>açık</b> olmalıydı!',
      `Bobine 12 V ver, COM–NO'yu yeniden ölç. ${m[3] === 'OL' ? 'Röle <b>çekmedi</b>!' : j ? 'Değer <b>hiç değişmedi</b>!' : 'Kontak <b>kapandı</b>.'}`, J.end][k - 1];
    const bad = (last && !J.good) || (k > 1 && k < 6 && m[k - 2] !== JOBS[0].m[k - 2]) || (j === 2 && k === 5);
    P.innerHTML = `<p>Bir örnek seç, adımları izle.</p>${chips('j', JOBS.map((x, i) => [String(i), x.n]), String(j))}
      <div class="figure mt-fig">${scene(J, k)}</div>
      <button class="btn block" data-go>${last ? `Sıradaki: ${JOBS[nj].n}` : 'Sonraki adım'}</button>
      <div class="${bad ? 'warn' : 'tip'} mt-tip dy-tip"><span>${tip}</span></div>
      <ol class="kr-rows mt-rows bj-rows" aria-live="polite">${T.map((t, i) => `<li class="${i < k ? (i === k - 1 ? 'now' : 'ok') : ''}"><span>${t}</span><span>${i < k ? R[i] : ''}</span></li>`).join('')}</ol>`;
    $('[data-go]', P).addEventListener('click', () => { if (last) { j = nj; k = 1; } else k++; draw('[data-go]'); });
    $$('[data-j]', P).forEach((b) => b.addEventListener('click', () => { j = +b.dataset.j; k = 1; draw(); }));
    if (f) $(f, P).focus({ preventScroll: true });
  };
  draw();
}
const SUM = `<h3>Kısaca</h3><div class="tbl-wrap"><table class="tbl"><tr><th>Uçlar</th><th>Enerji yok</th><th>Çekili</th></tr>
  <tr><td><b>COM–NC</b></td><td>0 Ω</td><td>OL</td></tr><tr><td><b>COM–NO</b></td><td>OL</td><td>0 Ω</td></tr></table></div>
  <div class="tip"><span>Sağlam bobinde 50 Ω, 400 Ω, 1 kΩ gibi <b>bir direnç</b> okunur. Bobin (A1–A2) <b>OL</b> ise kopuk, ${nb('<b>0–1 Ω</b>')} ise kısa devredir.</span></div>`;

/* ---------- Alıştırma ---------- */
const ST = ['Sağlam', 'Bobin kopuk', 'Bobin kısa devre', 'Kontak yapışmış'];
const EXP = ['Bobinin direnci var. COM–NC kapalı, COM–NO açık.', 'A1–A2 arası OL: bobinden akım geçmez.', 'A1–A2 arası 0\'a yakın: bobin kısa devre.', 'Enerji yokken COM–NO açık olmalıydı.'];
const pick = (a) => a[Math.floor(Math.random() * a.length)];
// Enerjisiz rölenin ölçüm tablosu; değerler her seferinde değişir
function measured(i) {
  const c = [pick(['70', '120', '270', '400', '720']), 'OL', pick(['0.2', '0.5', '0.8']), pick(['120', '270', '400'])][i], z = () => pick(['0.1', '0.2', '0.3', '0.4']);
  const t = [['A1–A2', c], ['COM–NC', i === 3 ? 'OL' : z()], ['COM–NO', i === 3 ? z() : 'OL']];
  return ['Röle enerjisizken böyle ölçüldü. Durumu ne?', ST[i], ST.filter((x) => x !== ST[i]), EXP[i], `<div class="tbl-wrap"><table class="tbl"><tr><th>Uçlar</th><th>Okunan</th></tr>${t.map(([a, b]) => `<tr><td>${a}</td><td><b>${nb(ohm(b))}</b></td></tr>`).join('')}</table></div>`];
}
const FIXED = [
  ['Rölenin bobin uçları hangileridir?', 'A1 ve A2', ['COM ve NO', 'COM ve NC', 'NO ve NC'], 'Kumanda gerilimi A1 ve A2\'ye verilir.'],
  ['Enerji yokken COM hangi uca bağlıdır?', 'NC', ['NO', 'A1', 'A2'], 'NC, normalde kapalı demektir.'],
  ['Röle çekince COM hangi uca bağlanır?', 'NO', ['NC', 'A1', 'A2'], 'NO, normalde açıktır. Röle çekince kapanır.'],
  ['Lamba yalnız röle çekince yansın istiyorsun. Hangi uçları kullanırsın?', 'COM ve NO', ['COM ve NC', 'A1 ve A2', 'NO ve NC'], 'COM–NO, röle çekince kapanır.'],
  ['Bobine ters bağlanan diyot ne yapar?', 'Transistörü korur', ['Röleyi hızlandırır', 'LED\'i yakar', 'Gerilimi artırır'], 'Bobinin ürettiği ters gerilimi söndürür.'],
  ['Rölenin üstünde <b>12 V DC</b> yazıyor. Bu nedir?', 'Bobin gerilimi', ['Kontak gerilimi', 'Çıkış gerilimi'], 'Bobine bu gerilim verilir.'],
  ['Röle bobinine enerji verildi. <b>NC</b> kontağı ne olur?', 'Açılır', ['Kapanır', 'Değişmez'], 'Palet çekilir: NC açılır, NO kapanır.'],
  ['Bobinin enerjisi kesilince paleti eski yerine ne döndürür?', 'Yay', ['Kontaklar', 'Diyot', 'Pil'], 'Manyetik alan kaybolur, yay paleti geri çeker.'],
  ['Sağlam bir röle bobininin direnci ölçülünce ne görülür?', 'Belirli bir direnç (ör. 400 Ω)', ['OL', '0 Ω', 'Sürekli değişen değer'], 'OL kopuk, 0–1 Ω kısa devre demektir.'],
  ['Röle bobini ile kontak devresi arasında nasıl bir bağlantı vardır?', 'Elektriksel bağlantı yoktur, yalıtılmıştır', ['Aynı devredir', 'Kontaklar bobine seri bağlıdır'], 'Bobin, paleti manyetik alanla hareket ettirir.'],
  ['Hangisi yaygın bir röle bobin gerilimi <b>değildir</b>?', '230 V DC', ['5 V DC', '12 V DC', '24 V DC'], 'Bobin gerilimleri çoğunlukla 5, 12 ya da 24 V’tur.'],
  ['Koruma diyodunun şeritli ucu nereye bağlanır?', 'Artı tarafa', ['Transistörün beyzine', 'Eksiye'], 'Diyot ters bağlanır: katodu artıya bakar.'],
];
let deck = [];
function nextQ() {
  if (!deck.length) {
    deck = shuffle([...FIXED.map((x) => () => x), ...[0, 0, 1, 2, 3].map((i) => () => measured(i)),
      ...[false, true].map((on) => () => ['Hangi lamba yanar?', on ? 'H2' : 'H1', [on ? 'H1' : 'H2', 'İkisi de', 'Hiçbiri'], on ? 'S kapalı, röle çeker. COM, NO\'ya bağlanır.' : 'S açık, röle çekmez. COM, NC\'ye bağlıdır.', `<div class="figure">${figLamps(on, true)}</div>`]),
      () => ['? yerine hangi eleman bağlanır?', 'Diyot', ['LED', 'Kondansatör', 'Direnç'], 'Koruma diyodu bobine ters yönde paralel bağlanır.', `<div class="figure">${figDrive(0, false, true)}</div>`]]);
  }
  const [q, right, wrong, exp, f = ''] = deck.pop()();
  return { html: `<p class="q-text">${q}</p>${f}`, opts: shuffle([right, ...wrong]), right, exp };
}

export const RELAY_TOPIC = {
  id: 'role', title: 'Röle', short: 'Bobin, NO/NC kontak, transistörle sürme, kontrol',
  html: `
    <div class="seg bb-tabs dy-tabs" role="tablist" aria-label="Sayfa bölümleri">
      <button role="tab" data-t="tani">Tanı</button><button role="tab" data-t="calis">Çalışma</button><button role="tab" data-t="dev">Devrede</button><button role="tab" data-t="test">Sağlam mı?</button><button role="tab" data-t="soru">Alıştırma</button>
    </div>
    <section data-p="tani">${TANI}</section>
    <section data-p="calis"><div id="rlR"></div></section>
    <section data-p="dev"><div id="rlA"></div>
      <details class="fold"><summary>Ek bilgi: beyz direnci hesabı</summary><div id="coilCalc"></div></details>
      <details class="fold"><summary>Ek bilgi: Arduino ve röle modülü</summary>
        <p>5 V röle bobini 70–90 mA çeker. Arduino pini en çok 20 mA önerir, bu yüzden <b>transistör gerekir</b>.</p>
        <p>Hazır modülde transistör ve diyot kartın üstündedir. Pinleri <b>VCC, GND, IN</b>.</p>
        <p>Birçok modül <b>IN = LOW</b> olunca çeker. Açılışta çekmesin diye önce <code>digitalWrite(pin, HIGH)</code>, sonra <code>pinMode(pin, OUTPUT)</code> yaz.</p></details>
      <details class="fold"><summary>Ek bilgi: kontaktör ve SSR</summary><p><b>Kontaktör:</b> Büyük güçlü röledir. Motor ve panolarda kullanılır.</p><p><b>Katı hal rölesi (SSR):</b> Mekanik parçası yoktur, sessiz ve hızlıdır. Isınır, soğutucu isteyebilir.</p></details></section>
    <section data-p="test"><div id="rlB"></div>${SUM}</section>
    <section data-p="soru"><div id="rlQ"></div></section>`,
  mount: (el) => { mountRelay($('#rlR', el)); mountRun($('#rlA', el)); mountCoil($('#coilCalc', el)); mountTest($('#rlB', el)); mountMcq($('#rlQ', el), nextQ); mountTabs(el); },
};

// Test soruları da kullanır
export { figLamps, figDrive, scene as relayScene, JOBS as RELAY_JOBS };
