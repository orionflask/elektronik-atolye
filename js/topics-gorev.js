// Direnç ne işe yarar? LED denemesi, gerilim bölme, ısı, ayar ve algılama
import { $, $$, calm } from './util.js';
import { RK_BODY, RK_PIC, svg, label } from './topics-b6.js';

const CLR = { tu: '#f57c00', kh: '#6d3b1d', si: '#1b1b1b', kz: '#c62828', al: '#c9a227' };
const res = (bands) => `<g transform="translate(168 34) scale(1.9)"><path d="${RK_BODY}" fill="#e0c393"/>${bands.map((c, i) => `<rect x="${[-15.5, -7, -1, 11.8][i]}" y="${i % 3 ? -6 : -8}" width="2.8" height="${i % 3 ? 12 : 16}" fill="${CLR[c]}"/>`).join('')}<path d="${RK_BODY}" fill="url(#resShade)" stroke="rgba(40,40,40,.5)" stroke-width=".5"/></g>`;
// Parlaklık, kutulardaki yazılar ve açıklama. 9 V pil, 2 V kırmızı LED
const OPT = {
  0: { ad: 'Dirençsiz' },
  330: { ad: '330 Ω', b: ['tu', 'tu', 'kh', 'al'], i: '20 mA', l: 'normal', g: 1, m: '330 Ω akımı LED’in dayandığı değere indirdi. LED <b>güvenle yanıyor</b>.' },
  1000: { ad: '1 kΩ', b: ['kh', 'si', 'kz', 'al'], i: '7 mA', l: 'daha az', g: 0.5, m: 'Direnç büyüdü, akım azaldı. LED <b>daha az</b> parlıyor.' },
  10000: { ad: '10 kΩ', b: ['kh', 'si', 'tu', 'al'], i: '0,7 mA', l: 'çok sönük', g: 0.12, m: 'Direnç çok büyük. Akım çok az, LED’in yandığı <b>zor görülür</b>.' },
};
const LED_FIG = `<svg viewBox="0 0 340 190" fill="none" stroke-linecap="round" stroke-linejoin="round" role="img" aria-label="9 V pil, direnç ve kırmızı LED devresi">
  <defs><radialGradient id="gvGlow"><stop offset="0" stop-color="#ff5a45"/><stop offset=".45" stop-color="#ff5a45" stop-opacity=".5"/><stop offset="1" stop-color="#ff5a45" stop-opacity="0"/></radialGradient>
    <linearGradient id="gvBat" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#4a5257"/><stop offset=".3" stop-color="#2b3034"/><stop offset="1" stop-color="#15181a"/></linearGradient></defs>
  <path d="M40 84V34H128M208 34H222V88H232" stroke="#d3392c" stroke-width="4"/><path d="M68 84V62H102V168H222V112H232" stroke="#22272a" stroke-width="4"/>
  <path data-g="tel" d="M128 34H208" stroke="#d3392c" stroke-width="4"/>
  <g data-g="dir"><path d="M126 34H210" stroke="#8f979d" stroke-width="3.500"/><g data-g="res"></g></g>
  <rect x="33" y="80" width="14" height="10" rx="2" fill="#c9cfd3" stroke="#6b757b"/><path d="M60 80H76L73 90H63Z" fill="#c9cfd3" stroke="#6b757b"/>
  <rect x="24" y="90" width="60" height="80" rx="5" fill="url(#gvBat)"/><path d="M24 95A5 5 0 0 1 29 90H79A5 5 0 0 1 84 95V114H24Z" fill="#d98a2b"/>
  <text x="40" y="108" font-size="15" font-weight="700" fill="#fff" text-anchor="middle">+</text><text x="68" y="108" font-size="15" font-weight="700" fill="#fff" text-anchor="middle">−</text><text x="54" y="149" font-size="20" font-weight="700" fill="#fff" text-anchor="middle">9 V</text>
  <circle data-g="hal" cx="266" cy="100" r="70" fill="url(#gvGlow)" opacity="0"/>
  <path d="M230 88H252M230 112H252" stroke="#9aa3a9" stroke-width="4"/>
  <path d="M250 76H270A24 24 0 0 1 270 124H250Z" data-g="cam" fill="#c4423a" fill-opacity=".85" stroke="#7d1a13" stroke-width="1.500"/>
  <rect x="244" y="72" width="8" height="56" rx="2" data-g="tab" fill="#b1322a" stroke="#7d1a13" stroke-width="1.200"/>
  <path d="M254 88H266V94M254 112H262V102H270" stroke="#ffd9d4" stroke-width="3"/>
  <circle data-g="cek" cx="268" cy="98" r="11" fill="#fff" opacity="0"/>
  <g data-g="bozuk"><circle cx="267" cy="98" r="13" fill="#1b1b1b" opacity=".75"/><path d="M262 92L272 104M272 92L262 104" stroke="#ff8a7a" stroke-width="3"/>
    <path d="M262 66C254 56 270 50 262 40M276 66C268 54 284 48 276 34" stroke="#8b949a" stroke-width="4" opacity=".7"/></g>
</svg>`;

// İki eşit direnç 9 V'u paylaşır
const zig = (y) => `V${y}l-8 5 16 10 -16 10 16 10 -16 10 16 10 -8 5`;
// topics-b6 ile karşılıklı yüklendiği için çizim çağrılınca üretilir
const divFig = () => svg('0 0 310 196', `<path d="M40 88V20H150${zig(28)}V104${zig(106)}V178H40V102"/><path d="M22 88H58"/><path d="M31 102H49" stroke-width="5"/>
  <g stroke="var(--accent)"><path d="M176 28H184V88H176M176 106H184V166H176"/></g><circle cx="150" cy="97" r="3.500" fill="currentColor" stroke="none"/>
  ${label(66, 100, '9 V', 16, 'start')}${label(130, 63, 'R1', 15, 'end')}${label(130, 141, 'R2', 15, 'end')}<g color="var(--accent)">${label(196, 64, '4,5 V', 19, 'start')}${label(196, 142, '4,5 V', 19, 'start')}</g>`,
' role="img" aria-label="9 V pile seri bağlı iki eşit direncin her birinde 4,5 V"');

const HEAT_FIG = `<svg viewBox="0 0 310 170" fill="none" stroke-linecap="round" stroke-linejoin="round" role="img" aria-label="Ekmek kızartma makinesi: içindeki direnç telleri kızarmış">
  <defs><linearGradient id="gvT" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e9edef"/><stop offset="1" stop-color="#a9b3b9"/></linearGradient><radialGradient id="gvH"><stop offset="0" stop-color="#ff7a2f" stop-opacity=".85"/><stop offset="1" stop-color="#ff7a2f" stop-opacity="0"/></radialGradient></defs>
  <path d="M106 60V32Q92 14 116 12H194Q218 14 204 32V60Z" fill="#d79a52" stroke="#8f5a22" stroke-width="3"/><path d="M116 58V32Q106 22 120 21H190Q204 22 194 32V58Z" fill="#f0cb8c"/>
  <rect x="58" y="46" width="194" height="104" rx="20" fill="url(#gvT)" stroke="#6b757b" stroke-width="2"/><rect x="70" y="150" width="24" height="8" rx="2" fill="#2b3034"/><rect x="216" y="150" width="24" height="8" rx="2" fill="#2b3034"/>
  <rect x="86" y="62" width="138" height="74" rx="8" fill="#2a1712"/><ellipse cx="155" cy="99" rx="82" ry="48" fill="url(#gvH)"/>
  <path d="M96 74H214V86H96V99H214V112H96V125H214" stroke="#ff5a1f" stroke-width="6"/><path d="M96 74H214V86H96V99H214V112H96V125H214" stroke="#ffd37a" stroke-width="2"/>
  <rect x="246" y="78" width="18" height="12" rx="3" fill="#2b3034"/><path d="M58 128H34Q20 128 20 142V162" stroke="#2b3034" stroke-width="5"/>
</svg>`;

const html = () => `<p><b>1. Akımı sınırlar.</b> LED fazla akıma dayanamaz. Araya direnç koy, dene.</p>
  <div class="chips">${Object.entries(OPT).map(([k, o]) => `<button class="chip" data-r="${k}">${o.ad}</button>`).join('')}</div>
  <div class="rk-pic gv-led">${LED_FIG}</div>
  <div class="tr-cnt nd-2"><div><b data-o="i"></b><span>Akım (yaklaşık)</span></div><div><b data-o="l"></b><span>LED</span></div></div>
  <div class="tip"><span data-o="m" aria-live="polite"></span></div>
  <button class="btn block" data-yeni style="margin-top:12px">Yeni LED tak</button>
  <details class="fold"><summary>Ek bilgi: Direnç LED’den önce mi, sonra mı?</summary><p>Fark etmez. Seri devrede akım <b>her yerde aynıdır</b>. Direnç nerede olursa olsun LED’i korur.</p></details>
  <h3>2. Gerilimi böler</h3>
  <div class="figure">${divFig()}</div>
  <p>Art arda bağlı <b>eşit</b> dirençler gerilimi eşit paylaşır. Biri daha büyükse gerilimin <b>çoğu onda</b> kalır.</p>
  <h3>3. Isı üretir</h3>
  <div class="rk-pic">${HEAT_FIG}</div>
  <p style="margin-top:10px">Ekmek kızartma makinesinin içinde direnç teli vardır. Akım geçince <b>kızarır</b>. Ütü, soba ve su ısıtıcısı da böyle ısıtır.</p>
  <h3>4. Ayar ve algılama yapar</h3>
  <div class="gv-iki">${[['pot', 'Potansiyometre', 'Ses düğmesini çevirince direnci değişir.', 'pot', 'Pot bölümü'], ['ldr', 'LDR', 'Direnci ışığa göre değişir. Sokak lambasında kullanılır.', 'isi', 'Işık bölümü']].map(([k, n, d, t, b]) => `<div class="rk"><div class="rk-pic"><svg viewBox="30 0 80 92" fill="none" role="img" aria-label="${n}">${RK_PIC[k]}</svg></div><b class="rk-n">${n}</b><p>${d}</p><button class="btn ghost block" data-git="${t}">${b}</button></div>`).join('')}</div>`;

export function mountGorev(P, el) {
  P.innerHTML = html();
  const g = (n) => $(`[data-g=${n}]`, P), o = (n) => $(`[data-o=${n}]`, P), yeni = $('[data-yeni]', P);
  let r = 330, dead = false, t = 0;
  const lit = (a) => { g('hal').setAttribute('opacity', a); g('cek').setAttribute('opacity', a * 0.9); g('cam').setAttribute('fill', a > 0.3 ? '#ff4a38' : '#c4423a'); };
  const text = (i, l, m) => { o('i').textContent = i; o('l').textContent = l; if (o('m').innerHTML !== m) o('m').innerHTML = m; };
  const draw = () => {
    const q = OPT[r];
    $$('[data-r]', P).forEach((b) => { const on = +b.dataset.r === r; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
    g('tel').style.display = r ? 'none' : ''; g('dir').style.display = r ? '' : 'none';
    if (r) g('res').innerHTML = res(q.b);
    g('bozuk').style.display = dead ? '' : 'none'; yeni.style.display = dead ? '' : 'none';
    if (dead) {
      lit(0); g('cam').setAttribute('fill', '#6b4a47');
      text('0', 'bozuldu', r ? 'Bu LED <b>bozuk</b>, direnç eklemek onu düzeltmez. Yeni LED tak.' : 'Akımı sınırlayan bir şey yoktu. Çok fazla akım geçti, LED <b>bozuldu</b>.');
    } else if (r) { lit(q.g); text(q.i, q.l, q.m); } else { lit(1); text('çok fazla', 'aşırı parlak', 'Direnç yok, akım çok fazla…'); }
  };
  const set = () => {
    clearTimeout(t); draw();
    if (!r && !dead) t = setTimeout(() => { dead = true; draw(); }, calm() ? 0 : 900);
  };
  $$('[data-r]', P).forEach((b) => b.addEventListener('click', () => { r = +b.dataset.r; set(); }));
  // Dirençsizken yeni LED de bozulacağı için 330 Ω ile takılır
  yeni.addEventListener('click', () => { dead = false; if (!r) r = 330; set(); });
  $$('[data-git]', P).forEach((b) => b.addEventListener('click', () => { $(`.bb-tabs [data-t=${b.dataset.git}]`, el).click(); window.scrollTo({ top: 0 }); }));
  set();
}
