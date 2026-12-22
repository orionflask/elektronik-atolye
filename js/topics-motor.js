// Ek konu: Motor türleri ve sürücüler. DC, step ve servo motorun kendi konuları topics-mot.js'te
const svgOpen = (vb) => `<svg viewBox="${vb}" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">`;
const label = (x, y, t, size = 13, anchor = 'middle') => `<text x="${x}" y="${y}" font-size="${size}" font-weight="700" fill="currentColor" stroke="none" text-anchor="${anchor}">${t}</text>`;
const zigH = (x, y) => `M${x} ${y} l5 -8 l10 16 l10 -16 l10 16 l10 -16 l10 16 l5 -8`;
const ground = (x, y) => `<path d="M${x - 12} ${y}h24M${x - 7} ${y + 5}h14M${x - 3} ${y + 10}h6"/>`;
const dot = (x, y) => `<circle cx="${x}" cy="${y}" r="3.2" fill="currentColor" stroke="none"/>`;

/* ===================== Çizim: transistörle DC motor ===================== */
const FIG_DC = `${svgOpen('0 0 300 220')}
  <path d="M190 12V40"/>${label(222, 16, '+12 V', 11)}
  ${dot(190, 40)}<path d="M190 40H140V62M190 40V58"/>
  <circle cx="190" cy="80" r="22"/>${label(190, 86, 'M', 16)}
  <path d="M190 102V120H140V102"/>${dot(190, 120)}
  <path d="M128 82H152L140 62Z" fill="var(--accent-soft)"/><path d="M128 62H152" stroke-width="3"/><path d="M140 82V102"/>
  ${label(122, 80, 'D', 11, 'end')}
  <path d="M190 120V138"/>
  <circle cx="190" cy="160" r="20"/><path d="M178 146v28" stroke-width="3"/>
  <path d="M178 153l16 -12V138M178 167l16 12v19"/>${ground(194, 198)}
  <path d="M194 179l-8 -1M194 179l-3 -7"/>
  <rect x="10" y="146" width="56" height="28" rx="5" fill="var(--accent-soft)" stroke="var(--accent)"/>${label(38, 165, 'PWM pin', 10)}
  <path d="M66 160H90"/><path d="${zigH(90, 160)}"/><path d="M150 160H176"/>${label(120, 184, 'R<tspan font-size="8">B</tspan>', 11)}
  </svg>`;

/* ===================== Konu ===================== */
export const MOTOR_TOPIC = {
  id: 'motor', title: 'Motor Türleri ve Sürücüler', short: 'Motor seçimi, transistörle sürme, NEMA 17, AC motor',
  html: `
    <p>Motor çok akım çeker, Arduino pini bu akımı veremez. Araya bir <b>sürücü</b> konur. Hangi sürücünün gerektiği motorun türüne bağlıdır.</p>
    <div class="tbl-wrap"><table class="tbl">
      <tr><th>Motor</th><th>Özellik</th><th>Nasıl sürülür?</th></tr>
      <tr><td><a href="#/konu/dc-motor">DC motor</a></td><td>Hızlı döner, gerilimle hızı değişir</td><td>Tek yön: transistör ya da MOSFET. İki yön: H köprüsü</td></tr>
      <tr><td><a href="#/konu/step-motor">Step motor</a></td><td>Adım adım döner, konumu bilinir</td><td>ULN2003 ya da A4988</td></tr>
      <tr><td><a href="#/konu/servo-motor">Servo motor</a></td><td>İstenen açıya gider (0 – 180°)</td><td>Sürücüsü içindedir, sinyal teli pine bağlanır</td></tr>
      <tr><td>AC motor</td><td>Şebekeyle çalışır, gücü büyüktür</td><td>Röle, kontaktör ya da SSR</td></tr>
    </table></div>
    <h2>Tek yönde sürmek: transistör</h2>
    <p>Fan ya da pompa gibi hep aynı yöne dönen motor için bir transistör yeter.</p>
    <figure class="figure">${FIG_DC}<figcaption>NPN transistörle DC motor. Diyot motora ters paralel bağlıdır</figcaption></figure>
    <ul>
      <li>Transistör anahtar gibi çalışır: pin HIGH olunca motor döner.</li>
      <li>Motor kapanınca ters gerilim üretir. <b>Diyot</b> (1N4007) bu gerilimden transistörü korur.</li>
      <li>Pin <b>PWM</b> verirse (<code>analogWrite</code>) motorun <b>hızı</b> ayarlanır.</li>
      <li>Akım büyükse <b>lojik seviyeli MOSFET</b> (IRLZ44N gibi) kullanılır, daha az ısınır.</li>
    </ul>
    <div class="tip"><b>Parazit önleme</b>DC motorun uçlarına 100 nF seramik kondansatör lehimlemek, fırçaların ürettiği elektriksel gürültüyü azaltır.</div>
    <p>Motorun <b>iki yöne</b> dönmesi gerekiyorsa H köprüsü kullanılır.</p>
    <p><a class="btn ghost block" href="#/konu/dc-motor">DC Motor konusuna git</a></p>
    <h2>Güçlü step motor: NEMA 17</h2>
    <p>3D yazıcı, CNC makinesi ve kamera kaydırıcıda kullanılır. <b>A4988</b> ya da <b>DRV8825</b> sürücüsüyle çalışır, Arduino’dan iki sinyal yeter:</p>
    <div class="tbl-wrap"><table class="tbl">
      <tr><th>Uç</th><th>Görevi</th></tr>
      <tr><td>STEP</td><td>Her darbede motor bir adım döner</td></tr>
      <tr><td>DIR</td><td>Dönüş yönünü belirler</td></tr>
    </table></div>
    <div class="formula">Bir turdaki adım sayısı = 360° / adım açısı</div>
    <p>NEMA 17’nin adım açısı çoğunlukla 1,8°’dir: 360 / 1,8 = <b>200 adım</b>.</p>
    <h2>AC motorlar</h2>
    <p>Fan, pompa, matkap gibi şebekeyle çalışan motorlar <b>röle</b>, <b>kontaktör</b> ya da <b>SSR</b> ile açılıp kapatılır. Endüstride üç fazlı asenkron motorların hızı <b>frekans çevirici</b> (inverter) ile ayarlanır.</p>
    <p><a class="btn ghost block" href="#/konu/role?birim=mk11-3">Röle konusuna git</a></p>`,
};
