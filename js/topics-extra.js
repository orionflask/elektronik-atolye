// Ek konular: Alternatif akım, Trafo, 555 zamanlayıcı
import { $, si, num, parseNum } from './util.js';

const svgOpen = (vb) => `<svg viewBox="${vb}" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">`;
const label = (x, y, t, size = 13, anchor = 'middle') => `<text x="${x}" y="${y}" font-size="${size}" font-weight="700" fill="currentColor" stroke="none" text-anchor="${anchor}">${t}</text>`;

/* ===================== AC: sinüs dalgası deneyi ===================== */
function mountAcDemo(el) {
  const box = $('#acDemo', el);
  box.innerHTML = `
    <div class="figure" style="margin-top:0" id="acFig"></div>
    <label class="field"><span class="lbl">Tepe değeri (U<sub>tepe</sub>): <b id="vpVal"></b></span><input id="vpS" type="range" min="5" max="325" step="5" value="325"></label>
    <label class="field"><span class="lbl">Frekans (f): <b id="fVal"></b></span><input id="fS" type="range" min="10" max="200" step="5" value="50"></label>
    <div class="result"><div class="kv">
      <div class="calc"><div class="k">Etkin (U<sub>rms</sub>)</div><div class="v" id="rmsV"></div></div>
      <div class="calc"><div class="k">Tepeden tepeye</div><div class="v" id="ppV"></div></div>
      <div class="calc"><div class="k">Periyot T = 1 / f</div><div class="v" id="tV"></div></div>
      <div class="calc"><div class="k">Grafikteki süre</div><div class="v">40 ms</div></div></div></div>
    <p class="small muted" style="margin-top:8px">Kesikli çizgiler etkin değeri gösterir. Frekansı artırınca aynı sürede daha çok dalga sığar.</p>`;

  const W = 300, H = 160, mid = 80, maxV = 325, scale = 66 / maxV, span = 0.04;
  const upd = () => {
    const vp = +$('#vpS', box).value, f = +$('#fS', box).value;
    const rms = vp / Math.SQRT2;
    let d = '';
    for (let i = 0; i <= 240; i++) {
      const x = 20 + (i / 240) * (W - 30);
      const y = mid - vp * scale * Math.sin(2 * Math.PI * f * (i / 240) * span);
      d += (i ? 'L' : 'M') + x.toFixed(1) + ' ' + y.toFixed(1);
    }
    const yr = rms * scale;
    $('#acFig', box).innerHTML = `${svgOpen(`0 0 ${W} ${H}`)}
      <path d="M20 ${mid}H${W - 6}M20 10V${H - 10}" stroke="var(--muted)" stroke-width="1.2"/>
      <path d="M20 ${mid - yr}H${W - 10}M20 ${mid + yr}H${W - 10}" stroke="var(--copper)" stroke-width="1.4" stroke-dasharray="5 5"/>
      <path d="${d}" stroke="var(--accent)" stroke-width="2.8"/>
      ${label(16, 14, 'U', 12, 'end')}${label(W - 6, mid + 16, 't', 12, 'end')}
      </svg>`;
    $('#vpVal', box).textContent = vp + ' V';
    $('#fVal', box).textContent = f + ' Hz';
    $('#rmsV', box).textContent = si(rms, 'V');
    $('#ppV', box).textContent = si(2 * vp, 'V');
    $('#tV', box).textContent = si(1 / f, 's');
  };
  $('#vpS', box).addEventListener('input', upd);
  $('#fS', box).addEventListener('input', upd);
  upd();
}

/* ===================== Trafo: oran hesabı ===================== */
function mountTrafoCalc(el) {
  const box = $('#trafoCalc', el);
  const field = (id, lbl, val, unit) => `<label class="field"><span class="lbl">${lbl}</span><span class="ui">
    <input id="${id}" type="text" inputmode="decimal" autocomplete="off" value="${val}">${unit ? `<select disabled><option>${unit}</option></select>` : ''}</span></label>`;
  box.innerHTML = `
    ${field('tVp', 'Primer gerilimi (U<sub>p</sub>)', '230', 'V')}
    ${field('tNp', 'Primer sarım sayısı (N<sub>p</sub>)', '1150', '')}
    ${field('tNs', 'Sekonder sarım sayısı (N<sub>s</sub>)', '60', '')}
    ${field('tIs', 'Sekonder akımı (I<sub>s</sub>)', '1', 'A')}
    <div id="tOut"></div>`;
  const upd = () => {
    const vp = parseNum($('#tVp', box).value), np = parseNum($('#tNp', box).value);
    const ns = parseNum($('#tNs', box).value), is = parseNum($('#tIs', box).value);
    const out = $('#tOut', box);
    if (!(vp > 0 && np > 0 && ns > 0)) { out.innerHTML = '<div class="result empty">Değerleri gir</div>'; return; }
    const vs = (vp * ns) / np;
    const ratio = np / ns;
    const ip = is > 0 ? (is * ns) / np : NaN;
    out.innerHTML = `<div class="result"><div class="lbl">Sekonder gerilimi</div><div class="big">${si(vs, 'V')}</div>
      <div class="kv" style="margin-top:12px">
        <div class="calc"><div class="k">Dönüştürme oranı</div><div class="v">${num(ratio)} : 1</div></div>
        <div class="calc"><div class="k">Tür</div><div class="v">${ratio > 1.0001 ? 'Düşürücü' : ratio < 0.9999 ? 'Yükseltici' : 'Yalıtım (1:1)'}</div></div>
        <div class="calc"><div class="k">Primer akımı (ideal)</div><div class="v">${si(ip, 'A')}</div></div>
        <div class="calc"><div class="k">Güç</div><div class="v">${si(vs * is, 'W')}</div></div></div>
      <div class="steps"><div>U<sub>s</sub> = U<sub>p</sub> × N<sub>s</sub> / N<sub>p</sub> = ${num(vp)} × ${num(ns)} / ${num(np)} = ${si(vs, 'V')}</div>
        ${is > 0 ? `<div>I<sub>p</sub> = I<sub>s</sub> × N<sub>s</sub> / N<sub>p</sub> = ${si(is, 'A')} × ${num(ns)} / ${num(np)} = ${si(ip, 'A')}</div>` : ''}</div></div>`;
  };
  box.addEventListener('input', upd);
  upd();
}

/* ===================== Çizimler ===================== */
const FIG_SINE = (() => {
  let d = '';
  for (let i = 0; i <= 200; i++) {
    const x = 30 + i * 1.3;
    d += (i ? 'L' : 'M') + x.toFixed(1) + ' ' + (85 - 60 * Math.sin((i / 200) * 2 * Math.PI)).toFixed(1);
  }
  return `${svgOpen('0 0 320 175')}
    <path d="M30 85H305M30 15V160" stroke="var(--muted)" stroke-width="1.2"/>
    <path d="${d}" stroke="var(--accent)" stroke-width="2.8"/>
    <path d="M30 42.6H200M30 127.4H200" stroke="var(--copper)" stroke-width="1.4" stroke-dasharray="5 5"/>
    <path d="M95 25V85" stroke="currentColor" stroke-width="1.4"/><path d="M95 25l-4 6M95 25l4 6"/>
    ${label(100, 58, 'V<tspan font-size="9">tepe</tspan>', 13, 'start')}
    <path d="M270 25V145" stroke="currentColor" stroke-width="1.4"/><path d="M270 25l-4 6M270 25l4 6M270 145l-4 -6M270 145l4 -6"/>
    ${label(276, 92, 'V<tspan font-size="9">tt</tspan>', 13, 'start')}
    ${label(205, 46, 'V<tspan font-size="9">rms</tspan>', 12, 'start')}
    <path d="M30 168H290" stroke="currentColor" stroke-width="1.4"/><path d="M30 168l6 -4M30 168l6 4M290 168l-6 -4M290 168l-6 4"/>
    ${label(160, 162, 'T (periyot)', 12)}</svg>`;
})();

const coil = (x, y0, n, dir) => {
  let d = `M${x} ${y0}`;
  for (let i = 0; i < n; i++) d += ` a9 9 0 0 ${dir} 0 18`;
  return `<path d="${d}"/>`;
};
const FIG_TRAFO = `${svgOpen('0 0 300 170')}
  <path d="M20 40H110V50M20 130H110V122"/><path d="M280 40H190V50M280 130H190V122"/>
  ${coil(110, 50, 4, 1)}${coil(190, 50, 4, 0)}
  <path d="M143 35V135M157 35V135" stroke-width="3"/>
  <circle cx="20" cy="40" r="4" fill="currentColor"/><circle cx="20" cy="130" r="4" fill="currentColor"/>
  <circle cx="280" cy="40" r="4" fill="currentColor"/><circle cx="280" cy="130" r="4" fill="currentColor"/>
  ${label(60, 92, 'V<tspan font-size="9">p</tspan>')}${label(240, 92, 'V<tspan font-size="9">s</tspan>')}
  ${label(88, 160, 'Primer (N<tspan font-size="9">p</tspan>)', 12)}${label(212, 160, 'Sekonder (N<tspan font-size="9">s</tspan>)', 12)}
  ${label(150, 22, 'Nüve', 11)}</svg>`;

const FIG_555 = (() => {
  const L = ['GND', 'TRIG', 'OUT', 'RESET'];
  const R = ['VCC', 'DIS', 'THR', 'CV'];
  return `${svgOpen('0 0 300 190')}
    <rect x="95" y="15" width="110" height="160" rx="6" fill="var(--card)"/>
    <path d="M140 15a10 10 0 0 0 20 0" />
    ${label(150, 100, '555', 22)}
    ${L.map((n, i) => `<path d="M95 ${45 + i * 36}H70"/>${label(64, 50 + i * 36, (i + 1) + ' · ' + n, 12, 'end')}`).join('')}
    ${R.map((n, i) => `<path d="M205 ${45 + i * 36}H230"/>${label(236, 50 + i * 36, (8 - i) + ' · ' + n, 12, 'start')}`).join('')}
  </svg>`;
})();

/* ===================== Konular ===================== */
export const AC_TOPIC = {
  id: 'ac', title: 'Alternatif Akım (AC)', short: 'Sinüs dalgası, tepe ve etkin değer, frekans',
  html: `
    <p><b>Alternatif akımda</b> gerilimin yönü ve büyüklüğü sürekli değişir. Evdeki prizlerden gelen şebeke elektriği alternatif akımdır ve <b>sinüs</b> biçimindedir.</p>
    <figure class="figure">${FIG_SINE}<figcaption>Bir periyotluk sinüs dalgası</figcaption></figure>
    <h2>Temel değerler</h2>
    <div class="tbl-wrap"><table class="tbl">
      <tr><th>Değer</th><th>Formül</th><th>Şebekede</th></tr>
      <tr><td>Tepe değeri (U<sub>tepe</sub>)</td><td>—</td><td>≈ 325 V</td></tr>
      <tr><td>Tepeden tepeye (U<sub>tt</sub>)</td><td>2 × U<sub>tepe</sub></td><td>≈ 650 V</td></tr>
      <tr><td>Etkin değer (U<sub>rms</sub>)</td><td>U<sub>tepe</sub> × 0,707</td><td>230 V</td></tr>
      <tr><td>Ortalama değer (yarım periyot)</td><td>U<sub>tepe</sub> × 0,637</td><td>≈ 207 V</td></tr>
    </table></div>
    <div class="note"><b>Etkin değer nedir?</b>Bir dirençte, aynı büyüklükteki doğru akım kadar ısı üreten AC değeridir. "Şebeke 230 V" dediğimizde etkin değeri söyleriz. Multimetrenin AC kademesi de etkin değeri gösterir.</div>
    <div class="formula">U<sub>rms</sub> = U<sub>tepe</sub> / √2 ≈ 0,707 × U<sub>tepe</sub></div>
    <h2>Frekans ve periyot</h2>
    <p><b>Frekans (f)</b> bir saniyedeki dalga sayısıdır, birimi hertz (Hz). <b>Periyot (T)</b> bir dalganın süresidir.</p>
    <div class="formula">T = 1 / f &nbsp;&nbsp; f = 1 / T</div>
    <div class="example"><b>Örnek</b>Türkiye'de şebeke frekansı 50 Hz → T = 1 / 50 = 0,02 s = <b>20 ms</b>. Yani gerilim saniyede 100 kez sıfırdan geçer.</div>
    <h2>Dene: Sinüs dalgası</h2>
    <div id="acDemo"></div>
    <h2>AC devrede elemanlar</h2>
    <ul>
      <li><b>Direnç:</b> Akım ve gerilim <b>aynı fazdadır</b>. Ohm Kanunu etkin değerlerle aynen kullanılır.</li>
      <li><b>Bobin:</b> Akım, gerilimden <b>90° geride</b>. Endüktif reaktans: X<sub>L</sub> = 2πfL. Frekans arttıkça reaktansı artar.</li>
      <li><b>Kondansatör:</b> Akım, gerilimden <b>90° ileride</b>. Kapasitif reaktans: X<sub>C</sub> = 1 / (2πfC). Frekans arttıkça reaktansı azalır; DC'yi geçirmez.</li>
    </ul>
    <div class="example"><b>Örnek</b>100 Ω dirence 230 V etkin gerilim uygulanıyor: I = 230 / 100 = <b>2,3 A</b> (etkin)</div>
    <h2>Ölçme</h2>
    <ul>
      <li><b>Multimetre</b> (V~ kademesi): etkin değeri ölçer.</li>
      <li><b>Osiloskop:</b> dalganın şeklini gösterir; ekrandan U<sub>tt</sub> ve periyot okunur, frekans hesaplanır.</li>
    </ul>
    <div class="warn"><b>Hayati tehlike</b>Şebeke gerilimi öldürücüdür. Şebekeye bağlı devrelerde enerji varken çalışma. Evlerde ve atölyede <b>30 mA kaçak akım rölesi</b> hayat kurtarır.</div>`,
  mount: mountAcDemo,
};

export const TRAFO_TOPIC = {
  id: 'trafo', title: 'Transformatör (Trafo)', short: 'Sarım oranı, gerilim düşürme, güç kaynağı',
  html: `
    <p><b>Transformatör</b>, alternatif gerilimi <b>yükseltmek ya da düşürmek</b> için kullanılır. Bir demir nüve üzerine sarılmış iki sargıdan oluşur.</p>
    <figure class="figure">${FIG_TRAFO}<figcaption>Trafo sembolü: iki sargı ve aradaki nüve</figcaption></figure>
    <ul>
      <li><b>Primer sargı:</b> Gerilimin uygulandığı giriş sargısı.</li>
      <li><b>Sekonder sargı:</b> Gerilimin alındığı çıkış sargısı.</li>
      <li><b>Nüve:</b> Manyetik akıyı iki sargı arasında taşır. Kayıpları azaltmak için ince, yalıtılmış <b>sac plakalardan</b> yapılır.</li>
    </ul>
    <h2>Nasıl çalışır?</h2>
    <p>Primerden geçen alternatif akım nüvede <b>sürekli değişen</b> bir manyetik alan oluşturur. Bu değişen alan sekonder sargıda gerilim <b>indükler</b>.</p>
    <div class="warn"><b>Trafo DC ile çalışmaz</b>Doğru akımda manyetik alan değişmez, sekonderde gerilim oluşmaz. Primer, düşük direnci yüzünden aşırı akım çeker ve yanar.</div>
    <h2>Dönüştürme oranı</h2>
    <div class="formula">U<sub>p</sub> / U<sub>s</sub> = N<sub>p</sub> / N<sub>s</sub> = I<sub>s</sub> / I<sub>p</sub></div>
    <p>Gerilim sarım sayısıyla <b>doğru</b>, akım <b>ters</b> orantılıdır. İdeal trafoda güç korunur: P<sub>p</sub> = P<sub>s</sub>.</p>
    <ul>
      <li><b>Düşürücü trafo:</b> N<sub>p</sub> &gt; N<sub>s</sub> (örn. 230 V → 12 V adaptör).</li>
      <li><b>Yükseltici trafo:</b> N<sub>p</sub> &lt; N<sub>s</sub> (örn. santraldeki iletim trafoları).</li>
      <li><b>Yalıtım trafosu:</b> 1 : 1, gerilimi değiştirmez; şebekeden elektriksel olarak ayırır.</li>
    </ul>
    <div class="example"><b>Örnek</b>230 V primerde 1150 sarım var. 12 V almak için sekonder kaç sarım olmalı?<br>
      N<sub>s</sub> = N<sub>p</sub> × U<sub>s</sub> / U<sub>p</sub> = 1150 × 12 / 230 = <b>60 sarım</b><br>
      Sekonderden 1 A çekilirse primer akımı: 1 × 60 / 1150 ≈ <b>52 mA</b></div>
    <h2>Dene: Trafo hesabı</h2>
    <div class="card" id="trafoCalc"></div>
    <h2>Verim ve kayıplar</h2>
    <div class="formula">η = P<sub>s</sub> / P<sub>p</sub> × 100</div>
    <ul>
      <li><b>Bakır kayıpları:</b> Sargıların direncinde ısıya dönüşen güç.</li>
      <li><b>Demir kayıpları:</b> Nüvedeki fuko (girdap) akımları ve histerezis. Sac plakalar fuko akımlarını azaltır.</li>
    </ul>
    <h2>Trafodan DC güç kaynağına</h2>
    <p>Elektronik devreler DC ister. Basit bir güç kaynağı dört bölümden oluşur:</p>
    <ol>
      <li><b>Trafo:</b> 230 V AC → 12 V AC</li>
      <li><b>Doğrultucu:</b> Köprü diyot ile AC → dalgalı DC</li>
      <li><b>Filtre:</b> Büyük elektrolitik kondansatör dalgalanmayı azaltır</li>
      <li><b>Regülatör:</b> 7805 gibi entegre, çıkışı sabit 5 V yapar</li>
    </ol>
    <div class="tip"><b>Dikkat</b>Filtre kondansatörü <b>tepe değere</b> dolar. 12 V AC trafo, köprü doğrultucudan sonra yaklaşık 12 × 1,414 − 1,4 ≈ <b>15,6 V DC</b> verir. Kondansatörün gerilim değerini buna göre seç (en az 25 V).</div>
    <p><a href="#/konu/dogrultma">Doğrultma ve Filtre konusuna git</a></p>`,
  mount: mountTrafoCalc,
};

export const T555_TOPIC = {
  id: '555', title: '555 Zamanlayıcı', short: 'Bacaklar, kararsız ve tek kararlı çalışma',
  html: `
    <p><b>555</b>, zamanlama ve kare dalga üretmek için kullanılan, en çok bilinen entegrelerden biridir. Flaşör, zamanlayıcı, ton üreteci ve PWM devrelerinde kullanılır. Besleme gerilimi <b>4,5 – 16 V</b> arasıdır.</p>
    <figure class="figure">${FIG_555}<figcaption>555 bacak bağlantıları (üstten görünüş, çentik yukarıda)</figcaption></figure>
    <div class="tbl-wrap"><table class="tbl">
      <tr><th>Bacak</th><th>Adı</th><th>Görevi</th></tr>
      <tr><td>1</td><td>GND</td><td>Toprak (0 V)</td></tr>
      <tr><td>2</td><td>Tetikleme</td><td>Gerilim 1/3 V<sub>cc</sub> altına inince çıkış 1 olur</td></tr>
      <tr><td>3</td><td>Çıkış</td><td>Kare dalga çıkışı (~200 mA verebilir)</td></tr>
      <tr><td>4</td><td>Reset</td><td>0 olursa çıkış 0 olur; kullanılmıyorsa V<sub>cc</sub>'ye bağlanır</td></tr>
      <tr><td>5</td><td>Kontrol</td><td>Eşik gerilimini değiştirir; kullanılmıyorsa 10 nF ile toprağa</td></tr>
      <tr><td>6</td><td>Eşik</td><td>Gerilim 2/3 V<sub>cc</sub> üstüne çıkınca çıkış 0 olur</td></tr>
      <tr><td>7</td><td>Deşarj</td><td>Çıkış 0 iken kondansatörü boşaltır</td></tr>
      <tr><td>8</td><td>V<sub>cc</sub></td><td>Besleme (+)</td></tr>
    </table></div>
    <h2>İçinde ne var?</h2>
    <p>Üç adet 5 kΩ direnç (adı buradan gelir), iki karşılaştırıcı, bir flip-flop ve bir deşarj transistörü. Dirençler V<sub>cc</sub>'yi bölerek <b>1/3</b> ve <b>2/3</b> eşik gerilimlerini oluşturur. Kondansatör bu iki eşik arasında dolup boşalır.</p>
    <h2>Kararsız (astable) çalışma</h2>
    <p>Çıkış kendiliğinden sürekli 1 ve 0 arasında gidip gelir: <b>kare dalga üreteci</b>. LED flaşörü bunun en bilinen örneğidir.</p>
    <div class="formula">t<sub>1</sub> = 0,693 × (R1 + R2) × C<br>t<sub>0</sub> = 0,693 × R2 × C<br>f = 1,44 / ((R1 + 2·R2) × C)</div>
    <div class="example"><b>Örnek</b>R1 = 1 kΩ, R2 = 10 kΩ, C = 10 µF<br>
      t<sub>1</sub> = 0,693 × 11 000 × 0,00001 ≈ 76 ms<br>
      t<sub>0</sub> = 0,693 × 10 000 × 0,00001 ≈ 69 ms<br>
      f = 1,44 / (21 000 × 0,00001) ≈ <b>6,9 Hz</b> → LED saniyede yaklaşık 7 kez yanıp söner.</div>
    <div class="note"><b>Doluluk oranı (duty cycle)</b>Çıkışın 1 kaldığı sürenin periyoda oranıdır: D = t<sub>1</sub> / (t<sub>1</sub> + t<sub>0</sub>). Bu bağlantıda her zaman %50'den büyüktür. R2, R1'den çok büyükse %50'ye yaklaşır.</div>
    <h2>Tek kararlı (monostable) çalışma</h2>
    <p>Tetikleme bacağına kısa bir 0 darbesi (örneğin buton) gelince çıkış <b>belirli bir süre</b> 1 olur, sonra kendiliğinden 0'a döner: <b>zamanlayıcı</b>.</p>
    <div class="formula">t = 1,1 × R × C</div>
    <div class="example"><b>Örnek</b>R = 100 kΩ, C = 100 µF → t = 1,1 × 100 000 × 0,0001 = <b>11 saniye</b>. Butona basınca lamba 11 saniye yanar.</div>
    <div class="tip"><b>Uygulama ipuçları</b>Uzun sürelerde elektrolitik kondansatörün toleransı (±%20) süreyi epey değiştirir. Çıkışa röle bağlarsan bobine ters paralel diyot koymayı unutma.</div>
    <p><a class="btn ghost block" href="#/hesapla/555">555 hesaplayıcısında dene (yanıp sönen LED ile)</a></p>`,
};
