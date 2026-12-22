// 11. sınıf 3.6 Haberleşme: Wi-Fi (NodeMCU, kendi ağı) ve robot araç (engelden kaçan, Bluetooth’lu)
import { $, num } from './util.js';
import { mountTabs, mountMcq } from './topics-b6.js';
import { rows } from './topics-diode.js';
import { pic, t, line, INK } from './topics-solder.js';
import { deckOf, tabs, choose, pick } from './topics-vam.js';
import { example } from './topics-guc.js';
import { codeN } from './topics-yukle.js';
import { mountRun, fig, BLK, tw, LC, codeBox } from './topics-sim.js';
import { conn, dhtFig, hcPin } from './topics-algi.js';
import { mgr } from './topics-ekran.js';

const OR = '#e07b1f', BL = '#1f62a8', RED = '#c0392b', GR = '#1c8a4c', GY = '#8b949a';
const wr = (c, a) => [...new Set(a.map(String))].filter((x) => x !== String(c)).slice(0, 3);
const more = (b, h) => `<details class="st"><summary><span style="flex:1">Ek bilgi: ${b}</span><span class="chev">›</span></summary>${h}</details>`;
const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
const r1 = (x) => Math.round(x * 10) / 10;

/* ===================== Wi-Fi çizimleri ===================== */
// Sayfadaki satırlar: <h1>yazı</h1> ya da <h1><a href='…'>yazı</a></h1>
const satir = (h) => [...h.matchAll(/<h1>(.*?)<\/h1>/g)].map((m) => { const a = /<a [^>]*>(.*?)<\/a>/.exec(m[1]); return a ? [a[1], 1] : [m[1], 0]; });
export const SAY = "<h1>LED</h1><h1><a href='/ac'>YAK</a></h1><h1><a href='/kapat'>SONDUR</a></h1>";
// html: telefonda görünen sayfa, on: karttaki LED (undefined: yazılmaz)
export const webFig = (html, on) => { const L = satir(html || ''); return pic(320, 200, `<rect x="8" y="6" width="158" height="188" rx="14" fill="${BLK}"/><rect x="16" y="18" width="142" height="164" rx="4" fill="#fff"/><rect x="22" y="24" width="130" height="24" rx="12" fill="#e4e8ea"/>${t(87, 41, '192.168.4.1', 'middle', 14)}${L.length ? L.map(([s, a], i) => `<text x="28" y="${(L.length > 3 ? 72 : 80) + i * (L.length > 3 ? 25 : 36)}" font-size="${L.length > 3 ? 18 : 20}" font-weight="700" fill="${a ? '#1a4fc4' : INK}"${a ? ' text-decoration="underline"' : ''}>${esc(s)}</text>`).join('') : t(87, 106, 'Sayfa açılmadı', 'middle', 15)}
  ${[0, 1, 2].map((i) => line(`M${173 + i * 8} ${80 - i * 6}Q${180 + i * 10} 94 ${173 + i * 8} ${108 + i * 6}`, BL, 4)).join('')}<rect x="206" y="24" width="106" height="148" rx="6" fill="#23282b" stroke="#000" stroke-width="2"/><rect x="230" y="32" width="56" height="50" rx="3" fill="#c9ced1" stroke="${INK}"/>${t(258, 62, 'Wi-Fi', 'middle', 15)}${tw(258, 104, 'NodeMCU', 14, '#fff')}${[0, 1, 2, 3, 4, 5, 6].map((i) => `<rect x="209" y="${32 + i * 19}" width="7" height="10" fill="#d9b24a"/><rect x="302" y="${32 + i * 19}" width="7" height="10" fill="#d9b24a"/>`).join('')}${on ? '<circle cx="258" cy="126" r="17" fill="#4aa3ff" opacity=".5"/>' : ''}<rect x="251" y="121" width="14" height="10" rx="2" fill="${on ? '#9fd0ff' : '#5d666b'}" stroke="#fff"/>${on == null ? '' : tw(258, 156, on ? 'LED yanık' : 'LED sönük', 13, '#fff')}`, `Telefonda 192.168.4.1 adresi${L.length ? `: ${L.map(([s]) => s).join(', ')}` : ', sayfa açılmadı'}${on == null ? '' : on ? '. Karttaki LED yanıyor' : '. Karttaki LED sönük'}`); };
const kut = (x, y, w, h, s, c, z = 16) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="8" fill="${c}" stroke="${INK}" stroke-width="2"/>${tw(x + w / 2, y + h / 2 + 6, s, z, '#fff')}`;
const dal = (x, y, r = 1) => [0, 1, 2].map((i) => line(`M${x + r * i * 9} ${y - 9 - i * 6}Q${x + r * (7 + i * 11)} ${y} ${x + r * i * 9} ${y + 9 + i * 6}`, BL, 3.5)).join('');
const AG = {
  ken: ['Kendi ağı', 'NodeMCU <b>kendi Wi-Fi ağını</b> yayınlar. Telefon doğrudan ona bağlanır. Modem, internet ve hesap gerekmez. Derste bunu kullanırız.'],
  mod: ['Modemli', 'NodeMCU ile telefon <b>aynı modeme</b> bağlanır. Programa modemin adı ve şifresi yazılır.'],
  bul: ['Bulut', 'Kart bir <b>internet sitesine</b> bağlanır. LED başka şehirden de yakılabilir, ama hesap açmak gerekir.'],
};
export const agFig = (k) => pic(320, 130, k === 'ken' ? `${kut(10, 40, 92, 52, 'Telefon', BLK)}${dal(124, 66)}${dal(196, 66, -1)}${kut(214, 40, 98, 52, 'NodeMCU', '#0b7f86')}${t(160, 120, 'Atolye-1 ağı', 'middle', 15)}` : `${kut(4, 40, 78, 52, 'Telefon', BLK, 15)}${dal(90, 66).replace(/3.5/g, '3')}${kut(120, 40, 80, 52, k === 'mod' ? 'Modem' : 'İnternet', k === 'mod' ? BL : '#7a4bb5', 15)}${dal(208, 66).replace(/3.5/g, '3')}${kut(236, 40, 80, 52, 'NodeMCU', '#0b7f86', 14)}`, `${AG[k][0]}: telefon ${k === 'ken' ? 'doğrudan NodeMCU ağına' : k === 'mod' ? 'modem üzerinden NodeMCU kartına' : 'internet üzerinden NodeMCU kartına'} bağlı`);
export const DP = [['D0', 16], ['D1', 5], ['D2', 4], ['D3', 0], ['D4', 2], ['D5', 14], ['D6', 12], ['D7', 13], ['D8', 15]];
export const nodFig = (i = 4) => pic(320, 206, `<rect x="96" y="6" width="128" height="194" rx="8" fill="#23282b" stroke="#000" stroke-width="2"/><rect x="122" y="14" width="76" height="62" rx="3" fill="#c9ced1" stroke="${INK}"/>${t(160, 42, 'ESP8266', 'middle', 16)}${t(160, 62, 'Wi-Fi', 'middle', 14)}${tw(160, 104, 'NodeMCU', 16, '#fff')}<rect x="140" y="176" width="40" height="24" rx="3" fill="#c9ced1" stroke="${INK}"/>${DP.map(([d], n) => { const y = 14 + n * 20.4, q = n === i; return `<rect x="206" y="${y}" width="14" height="14" fill="${q ? OR : '#d9b24a'}" stroke="${INK}"/>${t(230, y + 12, d, 'start', q ? 19 : 14)}`; }).join('')}${[['3V3', 34], ['GND', 74], ['Vin', 154]].map(([s, y]) => `<rect x="100" y="${y - 10}" width="14" height="14" fill="#d9b24a" stroke="${INK}"/>${t(90, y + 3, s, 'end', 15)}`).join('')}${t(264, 26 + i * 20.4 + 1, `GPIO${DP[i][1]}`, 'start', 14)}`, `NodeMCU kartı, ${DP[i][0]} pini işlemcinin GPIO${DP[i][1]} ucu`);
export const ndhFig = () => dhtFig().replace('>5 V<', '>3V3<').replace('>Pin 7<', '>D2<').replace('VCC 5 V’a, DATA 7 numaralı pine', 'VCC 3V3 pinine, DATA D2 pinine');
export const kartFig = () => mgr('esp8266', 'esp8266', 'ESP8266 Community', 2).replaceAll('Kütüphane Yöneticisi', 'Kart Yöneticisi');

/* ===================== Robot: dünya ===================== */
// 1 cm = 1,4 birim. Robot: x, y, a (derece, 0 sağa bakar), L ve R motor gücü
const EN = 320, BOY = 236, YAR = 20, IZ = 34;
const ENG = [[118, 84, 19], [224, 152, 20]];
const hiz = (p) => (Math.abs(p) < 50 ? 0 : (p / 255) * 75);
const cakis = (x, y) => x < 8 + YAR || x > EN - 8 - YAR || y < 8 + YAR || y > BOY - 8 - YAR || ENG.some(([a, b, r]) => Math.hypot(x - a, y - b) < r + YAR);
export const git = (r, ms, bos) => { for (let k = ms; k > 0; k -= 10) { const s = Math.min(k, 10) / 1000, l = hiz(r.L), q = hiz(r.R); r.a += ((l - q) / IZ) * s * 57.3; const v = ((l + q) / 2) * s, e = (r.a * Math.PI) / 180, x = r.x + v * Math.cos(e), y = r.y + v * Math.sin(e); if (bos || !cakis(x, y)) { r.x = x; r.y = y; } else if (!cakis(x, r.y)) r.x = x; else if (!cakis(r.x, y)) r.y = y; } return r; };
// Sensörün gördüğü en yakın engel, cm
export const olc = (r) => {
  const bak = (d) => { const e = ((r.a + d) * Math.PI) / 180, c = Math.cos(e), s = Math.sin(e), h = (r.a * Math.PI) / 180, x = r.x + 20 * Math.cos(h), y = r.y + 20 * Math.sin(h); let m = Math.min(c > 0 ? (EN - 8 - x) / c : c < 0 ? (8 - x) / c : 1e4, s > 0 ? (BOY - 8 - y) / s : s < 0 ? (8 - y) / s : 1e4); for (const [a, b, q] of ENG) { const u = (a - x) * c + (b - y) * s, p = Math.abs((a - x) * s - (b - y) * c); if (u > 0 && p < q) m = Math.min(m, u - Math.sqrt(q * q - p * p)); } return m; };
  return Math.max(2, Math.round(Math.min(...[-24, -12, 0, 12, 24].map(bak)) / 1.4));
};
export const bot = (o = {}) => `<g opacity="${o.s || 1}">${[[-18, 'L'], [18, 'R']].map(([y]) => `<rect x="-12" y="${y - 5}" width="24" height="10" rx="3" fill="${BLK}"/>`).join('')}<rect x="-20" y="-14" width="38" height="28" rx="5" fill="#0b7f86" stroke="#075a60" stroke-width="2"/><circle cx="17" cy="-6" r="4.500" fill="#c9ced1" stroke="${INK}"/><circle cx="17" cy="6" r="4.500" fill="#c9ced1" stroke="${INK}"/><path d="M-12 0H4M-2 -5L4 0L-2 5" fill="none" stroke="#fff" stroke-width="3"/></g>`;
// Programın motor pinlerinden robotun gücü
export const guc = (c, esp) => { if (esp) { const w = (n) => c.pwm?.[n] || 0; return [w(5) - w(4), w(14) - w(12)]; } const p = (n) => c.pins?.[n] || 0, e = (n) => c.pwm?.[n] ?? p(n) * 255; return [(p(8) - p(7)) * e(9), (p(5) - p(4)) * e(3)]; };
export const robFig = (c, o = {}) => {
  const r = (c.rob ??= { x: 60, y: 190, a: -40, L: 0, R: 0, ms: 0 }); c.mes ??= () => olc(r);
  const E = { x: r.x, y: r.y, a: r.a }, dt = Math.min(Math.max((c.ms || 0) - r.ms, 0), 4000), w = Math.min(c.wait || 0, dt); r.ms = c.ms || 0;
  git(r, dt - w); [r.L, r.R] = guc(c, o.esp); git(r, w);
  const oyn = !still() && dt > 0, d = `dur="${dt}ms" fill="freeze"`, cm = olc(r), n = (v) => (v < 0 ? `−${-v}` : v);
  return pic(EN, BOY + (o.yazi === 0 ? 0 : 30), `<rect x="4" y="4" width="${EN - 8}" height="${BOY - 8}" rx="6" fill="#fff" stroke="${INK}" stroke-width="5"/>${ENG.map(([x, y, q]) => `<circle cx="${x}" cy="${y}" r="${q}" fill="#a9825a" stroke="#5f4526" stroke-width="3"/>`).join('')}
    <g transform="translate(${r1(r.x)} ${r1(r.y)})">${oyn ? `<animateTransform attributeName="transform" type="translate" from="${r1(E.x)} ${r1(E.y)}" to="${r1(r.x)} ${r1(r.y)}" ${d}/>` : ''}<g transform="rotate(${r1(r.a)})">${oyn && E.a !== r.a ? `<animateTransform attributeName="transform" type="rotate" from="${r1(E.a)}" to="${r1(r.a)}" ${d}/>` : ''}${o.son ? `<path d="M20 0L64 -20A48 48 0 0 1 64 20Z" fill="${cm < 25 ? RED : BL}" opacity=".22"/>` : ''}${bot()}</g></g>
    ${o.yazi === 0 ? '' : `${o.son ? t(8, BOY + 22, `Önü ${cm} cm`, 'start', 18) : ''}${t(312, BOY + 22, `Sol ${n(r.L)}  Sağ ${n(r.R)}`, 'end', 17)}`}`, `Robot ${Math.round(r.x)}, ${Math.round(r.y)} noktasında. ${o.son ? `Önündeki engel ${cm} cm. ` : ''}Sol ${n(r.L)}, sağ ${n(r.R)}`);
};
// Verilen güçlerle robotun gideceği yer: soluk olan başlangıç
export const harFig = (L, R) => { const b = { x: 160, y: 112, a: -90, L, R }, N = L * R < 0 ? 420 : L === R ? 1500 * Math.min(1, 180 / Math.abs(L || 1)) : 950, P = []; const e = { ...b }; for (let i = 0; i < 30; i++) { git(e, N / 30, 1); P.push(`${r1(e.x)} ${r1(e.y)}`); } const g = (r, s) => `<g transform="translate(${r1(r.x)} ${r1(r.y)}) rotate(${r1(r.a)}) scale(1.35)">${bot({ s })}</g>`, ok = (x, v, ad) => `${t(x, 208, ad, 'middle', 15)}${t(x, 230, v < 0 ? `−${-v}` : v, 'middle', 19)}${v ? line(v > 0 ? `M${x} 160V${84}M${x - 9} 96L${x} 84L${x + 9} 96` : `M${x} 84V160M${x - 9} 148L${x} 160L${x + 9} 148`, OR, 5) : line(`M${x - 10} 122H${x + 10}`, GY, 5)}`; return pic(320, 238, `${L || R ? g(b, 0.3) : ''}${L || R ? `<path d="M160 112L${P.join('L')}" fill="none" stroke="${RED}" stroke-width="3" stroke-dasharray="6 5"/>` : ''}${g(L || R ? e : b)}${ok(40, L, 'Sol')}${ok(280, R, 'Sağ')}`, `Sol ${L}, sağ ${R}: ${har(L, R)}`); };
export const har = (l, r) => (!l && !r ? 'durur' : l === r ? (l > 0 ? 'düz ileri gider' : 'düz geri gider') : l * r < 0 ? (l > r ? 'olduğu yerde sağa döner' : 'olduğu yerde sola döner') : Math.abs(l) > Math.abs(r) ? (l > 0 ? 'sağa kıvrılır' : 'geri giderken sağ arkaya kıvrılır') : r > 0 ? 'sola kıvrılır' : 'geri giderken sol arkaya kıvrılır');

/* ---------- Robot bağlantıları ---------- */
const DR = {
  sol: ['Sol motor', [['ENA', 'Pin 9', GR], ['IN1', 'Pin 8', OR], ['IN2', 'Pin 7', BL]], 'Sol motorun iki teli <b>OUT1</b> ve <b>OUT2</b>’ye.'],
  sag: ['Sağ motor', [['IN3', 'Pin 5', OR], ['IN4', 'Pin 4', BL], ['ENB', 'Pin 3', GR]], 'Sağ motorun iki teli <b>OUT3</b> ve <b>OUT4</b>’e.'],
  guc: ['Güç', [['12V', 'Pil +', RED], ['GND', 'Pil −', BLK], ['GND', 'Uno GND', BLK]], 'Pilin <b>+</b> ucu ayrıca Uno’nun <b>Vin</b> pinine gider. Arada <b>anahtar</b> olsun.'],
};
export const drvFig = (k) => { const L = DR[k][1], X = [124, 160, 196]; return conn(`<rect x="70" y="6" width="180" height="90" rx="6" fill="#b3372c" stroke="#6f1c14" stroke-width="2"/><rect x="104" y="12" width="112" height="46" rx="3" fill="#23282b"/>${tw(160, 42, 'L298N', 17, '#fff')}${tw(160, 80, DR[k][0], 16, '#fff')}${X.map((x) => `<rect x="${x - 6}" y="88" width="12" height="16" fill="#d9b24a" stroke="${INK}" stroke-width="1.5"/>`).join('')}`, L.map(([a, b, c], i) => [X[i], a, b, c]), `L298N ${DR[k][0]}: ${L.map(([a, b]) => `${a} ${b}`).join(', ')}`); };
export const gozFig = () => hcPin().replace('>Pin 9<', '>Pin 12<').replace('>Pin 8<', '>Pin 13<').replace('Trig 9, Echo 8 numaralı', 'Trig 12, Echo 13 numaralı');

/* ===================== Programlar ===================== */
const BAS = "#include <ESP8266WiFi.h>\n#include <ESP8266WebServer.h>\n", SRV = "\nESP8266WebServer server(80);\nString bas = \"<meta name='viewport' content='width=device-width'>\";\n";
export const S_WLED = `${BAS}${SRV}
void sayfa() {
  String s = bas;
  s += "<h1>LED</h1>";
  s += "<h1><a href='/ac'>YAK</a></h1>";
  s += "<h1><a href='/kapat'>SONDUR</a></h1>";
  server.send(200, "text/html", s);
}

void yak() {
  digitalWrite(D4, LOW);
  sayfa();
}

void sondur() {
  digitalWrite(D4, HIGH);
  sayfa();
}

void setup() {
  pinMode(D4, OUTPUT);
  digitalWrite(D4, HIGH);
  WiFi.softAP("Atolye-1", "atolye123");
  server.on("/", sayfa);
  server.on("/ac", yak);
  server.on("/kapat", sondur);
  server.begin();
}

void loop() {
  server.handleClient();
}`;
export const S_WDHT = `${BAS}#include <DHT.h>
${SRV}DHT dht(D2, DHT11);

void sayfa() {
  String s = bas;
  s += "<h1>";
  s += dht.readTemperature();
  s += " C</h1><h1>%";
  s += dht.readHumidity();
  s += "</h1>";
  server.send(200, "text/html", s);
}

void setup() {
  dht.begin();
  WiFi.softAP("Atolye-1", "atolye123");
  server.on("/", sayfa);
  server.begin();
}

void loop() {
  server.handleClient();
}`;
export const PIN = 'const int ENA = 9, IN1 = 8, IN2 = 7;\nconst int IN3 = 5, IN4 = 4, ENB = 3;\n';
export const SUR = `void sur(int sol, int sag) {
  digitalWrite(IN1, sol > 0);
  digitalWrite(IN2, sol < 0);
  digitalWrite(IN3, sag > 0);
  digitalWrite(IN4, sag < 0);
  analogWrite(ENA, abs(sol));
  analogWrite(ENB, abs(sag));
}
`;
export const MOD = '  for (int p = 3; p < 10; p++) pinMode(p, OUTPUT);\n';
export const S_DNE = `${PIN}
${SUR}
void setup() {
${MOD}}

void loop() {
  sur(150, 150);
  delay(2000);
  sur(0, 0);
  delay(1000);
  sur(150, -150);
  delay(1000);
  sur(0, 0);
  delay(1000);
}`;
export const S_KAC = `${PIN}const int TRIG = 12, ECHO = 13;

${SUR}
int olc() {
  digitalWrite(TRIG, LOW);
  delayMicroseconds(2);
  digitalWrite(TRIG, HIGH);
  delayMicroseconds(10);
  digitalWrite(TRIG, LOW);
  long sure = pulseIn(ECHO, HIGH, 30000);
  return sure * 0.0343 / 2;
}

void setup() {
${MOD}  pinMode(TRIG, OUTPUT);
  pinMode(ECHO, INPUT);
}

void loop() {
  int cm = olc();
  if (cm > 0 && cm < 25) {
    sur(-150, -150);
    delay(300);
    sur(150, -150);
    delay(400);
  } else {
    sur(150, 150);
  }
  delay(60);
}`;
export const S_BAR2 = `#include <SoftwareSerial.h>

SoftwareSerial bt(10, 11);
${PIN}
${SUR}
void setup() {
${MOD}  bt.begin(9600);
}

void loop() {
  if (bt.available() > 0) {
    char k = bt.read();
    if (k == 'a') sur(180, 180);
    if (k == 'b') sur(-180, -180);
    if (k == 'c') sur(-130, 130);
    if (k == 'd') sur(130, -130);
    if (k == 'e') sur(0, 0);
  }
}`;

// NodeMCU'lu araç: hız IN uçlarından, ENA ve ENB jumperları takılı
export const S_WROB = `${BAS}
ESP8266WebServer server(80);
const int IN1 = D1, IN2 = D2, IN3 = D5, IN4 = D6;

void sur(int sol, int sag) {
  analogWrite(IN1, max(sol, 0));
  analogWrite(IN2, max(-sol, 0));
  analogWrite(IN3, max(sag, 0));
  analogWrite(IN4, max(-sag, 0));
}

void sayfa() {
  String s = "<meta name='viewport' content='width=device-width'>";
  s += "<h1><a href='/a'>ILERI</a></h1>";
  s += "<h1><a href='/b'>GERI</a></h1>";
  s += "<h1><a href='/c'>SOL</a></h1>";
  s += "<h1><a href='/d'>SAG</a></h1>";
  s += "<h1><a href='/e'>DUR</a></h1>";
  server.send(200, "text/html", s);
}

void ileri() { sur(180, 180); sayfa(); }
void geri() { sur(-180, -180); sayfa(); }
void solaDon() { sur(-130, 130); sayfa(); }
void sagaDon() { sur(130, -130); sayfa(); }
void dur() { sur(0, 0); sayfa(); }

void setup() {
  analogWriteRange(255);
  sur(0, 0);
  WiFi.softAP("Robot-1", "atolye123");
  server.on("/a", ileri);
  server.on("/b", geri);
  server.on("/c", solaDon);
  server.on("/d", sagaDon);
  server.on("/e", dur);
  server.on("/", sayfa);
  server.begin();
}

void loop() {
  server.handleClient();
}`;
export const SAYR = ['ILERI', 'GERI', 'SOL', 'SAG', 'DUR'].map((s, i) => `<h1><a href='/${'abcde'[i]}'>${s}</a></h1>`).join('');
export const wrobPin = (k) => (k === 'guc' || k === 'olc' ? conn(`<rect x="70" y="6" width="180" height="90" rx="6" fill="#b3372c" stroke="#6f1c14" stroke-width="2"/><rect x="104" y="12" width="112" height="46" rx="3" fill="#23282b"/>${tw(160, 42, 'L298N', 17, '#fff')}${tw(160, 80, 'Güç', 16, '#fff')}${[124, 160, 196].map((x) => `<rect x="${x - 6}" y="88" width="12" height="16" fill="#d9b24a" stroke="${INK}" stroke-width="1.5"/>`).join('')}`, [[124, '12V', 'Pil +', RED], [160, 'GND', 'Kart GND', BLK], [196, '5V', k === 'olc' ? 'Boş' : 'Kart Vin', k === 'olc' ? GY : OR]], `L298N 12V pilin artısına, GND pilin eksisine ve NodeMCU GND ucuna, 5V ${k === 'olc' ? 'şimdilik boş' : 'NodeMCU Vin ucuna'}`) : conn(`<rect x="60" y="6" width="200" height="90" rx="6" fill="#b3372c" stroke="#6f1c14" stroke-width="2"/><rect x="104" y="12" width="112" height="46" rx="3" fill="#23282b"/>${tw(160, 42, 'L298N', 17, '#fff')}${tw(160, 80, 'Kontrol', 16, '#fff')}${[106, 142, 178, 214].map((x) => `<rect x="${x - 6}" y="88" width="12" height="16" fill="#d9b24a" stroke="${INK}" stroke-width="1.5"/>`).join('')}`, [[106, 'IN1', 'D1', OR], [142, 'IN2', 'D2', BL], [178, 'IN3', 'D5', OR], [214, 'IN4', 'D6', BL]], 'L298N kontrol uçları: IN1 D1, IN2 D2, IN3 D5, IN4 D6'));

/* ===================== 1. Wi-Fi ===================== */
const SF = ['12345678', 'atolye', 'robot2024', '1234', 'lise-e11', 'led'], WA = [['Telefon ağa bağlandı, <b>192.168.4.1</b> açılmıyor.', 'Mobil veriyi kapat. Telefon internetsiz ağı bırakıp mobil veriye geçer.'], ['Sınıfta iki tane <b>Atolye-1</b> ağı görünüyor.', 'Her grup programda ağın adını değiştirir: Atolye-2, Atolye-3…'], ['Yükleme “Failed to connect” yazıp duruyor.', 'Port ya da kart yanlış seçilmiş olabilir. Olmazsa <b>FLASH</b> düğmesine basılı tutarak yükle.'], ['Bilgisayar kartı görmüyor, port listesi boş.', 'Kablo yalnız şarj kablosu olabilir. Değilse kartın USB sürücüsünü (CH340 ya da CP2102) kur.']];
const YOL = [['/', 'sayfa', 'Sayfa açılır, LED değişmez'], ['/ac', 'yak', 'LED yanar'], ['/kapat', 'sondur', 'LED söner'], ['/lamba', null, '“Not found” yazar, LED değişmez']];
const mkW = () => { const k = pick(['p', 'p', 'l', 'y', 's', 'a']); return k === 'p' ? { k, i: pick([0, 1, 2, 4, 5, 6, 7]) } : k === 'l' ? { k, v: pick(['HIGH', 'LOW']) } : k === 'y' ? { k, i: pick([0, 1, 2, 3]) } : k === 's' ? { k, i: pick([0, 1, 2, 3, 4, 5]) } : { k, i: pick([0, 1, 2, 3]) }; };
const wNext = deckOf(() => [
  () => ['NodeMCU’yu Uno’dan ayıran özellik nedir?', 'Üzerinde Wi-Fi vardır', ['Daha çok analog pini vardır', '12 V ile çalışır', 'USB’si yoktur'], 'İşlemcisi ESP8266’dır.', nodFig()],
  () => ['NodeMCU’nun pinleri kaç volttur?', '3,3 V', ['5 V', '12 V', '1,5 V'], '5 V veren sensörü doğrudan pine bağlama.'],
  () => ['Telefonda hangi adres açılır?', '192.168.4.1', ['www.atolye-1.com', '0x27', '9600'], 'Kendi ağını yayınlayan NodeMCU’nun adresidir.', webFig(SAY, 0)],
  () => ['<code>digitalWrite(D4, LOW);</code> karttaki LED’i ne yapar?', 'Yakar', ['Söndürür', 'Kısar', 'Değiştirmez'], 'Karttaki LED 3,3 V’a bağlıdır, LOW olunca akım geçer.', webFig(SAY, 1)],
  () => ['Ağ şifresi en az kaç karakter olmalıdır?', '8', ['4', '6', '12'], 'Kısa şifre yazılırsa ağ kurulmaz.'],
  () => ['Sayfada YAK’a basılınca hangi adres istenir?', '/ac', ['/kapat', '/', '/led'], 'server.on bu adresi yak işlevine bağlar.'],
  () => ['<code>server.handleClient();</code> neden loop içindedir?', 'Sürekli istek var mı diye bakar', ['Ağı her turda yeniden kurar', 'LED’i yakar', 'Şifreyi değiştirir'], 'loop içinde uzun delay olursa sayfa geç açılır.'],
  () => { const i = pick([1, 2, 5, 6, 7]), [d, g] = DP[i]; return [`Kartta <b>${d}</b> yazan pin, işlemcinin hangi ucudur?`, `GPIO${g}`, wr(`GPIO${g}`, [`GPIO${i}`, 'GPIO2', 'GPIO15', 'GPIO16']), 'Programda doğrudan D1, D2 diye yazabilirsin.', nodFig(i)]; },
]);
export const WIFI_TOPIC = {
  id: 'wifi', title: 'Wi-Fi', short: 'NodeMCU, telefondan açılan sayfa',
  html: tabs([['ned', 'Nedir?'], ['bag', 'Kart'], ['cal', 'Çalıştır'], ['orn', 'Örnek'], ['soru', 'Alıştırma']], 'wf'),
  mount: (el) => {
    choose($('#wfned', el), [['k', Object.entries(AG).map(([k, v]) => [k, v[0]])]], ([k], g) => `<p><b>NodeMCU</b>, üzerinde Wi-Fi olan bir karttır. Arduino programıyla yazılır.</p>${g(0)}${fig(agFig(k))}<p>${AG[k][1]}</p>`);
    $('#wfned', el).insertAdjacentHTML('afterend', `<p>Eşyaların internete bağlanıp haberleşmesine <b>nesnelerin interneti</b> (IoT) denir.</p>${rows([['İşlemci', 'ESP8266'], ['Pin gerilimi', '3,3 V', 1], ['Analog giriş', 'Yalnız A0']])}`);
    choose($('#wfbag', el), [['i', DP.map(([d], i) => [String(i), d]).filter((_, i) => [1, 2, 4, 5, 6, 7].includes(i))]], ([i], g) => `${g(0)}${fig(nodFig(+i))}<p>Kartta <b>${DP[i][0]}</b> yazar. İşlemcideki adı: <b>GPIO${DP[i][1]}</b>.${i === '4' ? ' Karttaki mavi LED de buna bağlıdır, <b>LOW</b> olunca yanar.' : ''}</p>`);
    $('#wfbag', el).insertAdjacentHTML('afterend', `<div class="warn"><b>Pinler 3,3 V</b>5 V veren bir sensörü pine doğrudan bağlama, <b class="in">kart bozulur</b>.</div><h3>Kartı bilgisayara tanıt</h3><ol class="al-ol"><li><b>Dosya → Tercihler</b>’i aç. “Ek kart yöneticisi adresleri” kutusuna alttaki adresi yapıştır.</li><li><b>Araçlar → Kart → Kart Yöneticisi</b>’nde <b>esp8266</b> ara, kur.</li><li>Kart olarak <b>NodeMCU 1.0 (ESP-12E Module)</b> seç.</li></ol>${codeBox('https://arduino.esp8266.com/stable/package_esp8266com_index.json')}${fig(kartFig())}${more('Port görünmüyor', '<p>Önce kabloyu değiştir, bazı kablolar yalnız şarj eder. Yine görünmezse kartın arkasındaki çipin adına bak ve sürücüsünü kur: <b>CH340</b> ya da <b>CP2102</b>.</p>')}`);
    const C = { led: S_WLED, sic: S_WDHT }, PD = { led: [['Sayfayı aç', 'YAK', 'SONDUR']], sic: [['Sayfayı aç']] }; for (const k in PD) { PD[k].ad = 'Telefondaki bağlantılar'; PD[k].mavi = 1; }
    $('#wfcal', el).insertAdjacentHTML('beforebegin', '<p><b>Çalıştır</b>’a bas. Telefonda önce sayfayı aç.</p>');
    mountRun($('#wfcal', el), { groups: [['k', [['led', 'LED'], ['sic', 'Sıcaklık']]]], src: ([k]) => C[k], pad: ([k]) => PD[k], dials: ([k]) => (k === 'sic' ? [['T', 'Sıcaklık', 0, 50, 24, (x) => `${x} °C`], ['N', 'Nem', 20, 90, 45, (x) => `%${x}`]] : []), view: (c, [k]) => webFig(c.web || '', k === 'led' ? c.mode?.[2] === 1 && !c.pins[2] : undefined) });
    $('#wfcal', el).insertAdjacentHTML('afterend', `<h3>Telefonda</h3><ol class="al-ol"><li>Mobil veriyi kapat.</li><li>Wi-Fi’dan <b>Atolye-1</b>’e bağlan, şifre <b>atolye123</b>.</li><li>“İnternet yok” derse bağlı kal.</li><li>Tarayıcıya <b>192.168.4.1</b> yaz.</li></ol><div class="note"><b>Her gruba ayrı ad</b><span>Programdaki <b>Atolye-1</b> adını ve şifreyi değiştir. Aynı adda iki ağ olursa yanlış karta bağlanırsın.</span></div>${more('Sayfa kendisi yenilensin', `<p>Sıcaklık sayfası her 3 saniyede bir yenilensin istersen <b>bas</b> yazısının altına ekle:</p>${codeBox('// sayfa() içinde, String s = bas; satırından sonra\ns += "<meta http-equiv=\'refresh\' content=\'3\'>";')}`)}${more('Modeme bağlanma', `<p><b>WiFi.softAP</b> satırının yerine yazılır. Adres seri ekranda görünür.</p>${codeBox('Serial.begin(9600);\nWiFi.begin("modem adi", "modem sifresi");\nwhile (WiFi.status() != WL_CONNECTED) {\n  delay(500);\n}\nSerial.println(WiFi.localIP());')}`)}`);
    example($('#wforn', el), { k: 'y', i: 1 }, mkW, (r, o) => {
      if (r.k === 'p') { const [d, n] = DP[r.i]; return `<p>LED, kartta <b>${d}</b> yazan pine bağlandı. Programa <b>GPIO numarası</b> yazılacak. Hangi sayı yazılır?</p>${o ? `${fig(nodFig(r.i))}${rows([[d, `GPIO${n}`], ['Satır', `pinMode(${n}, OUTPUT);`, 1]])}` : ''}`; }
      if (r.k === 'l') return `<p>Program <code>digitalWrite(D4, ${r.v});</code> satırını çalıştırdı. Karttaki LED yanar mı?</p>${o ? `${fig(webFig(SAY, r.v === 'LOW'))}${rows([['D4', r.v === 'LOW' ? '0 V' : '3,3 V'], ['LED’in öteki ucu', '3,3 V'], ['LED', r.v === 'LOW' ? 'Yanar' : 'Yanmaz', 1]])}` : ''}`;
      if (r.k === 'y') { const [a, f, s] = YOL[r.i]; return `<p>Telefonda <b>192.168.4.1${a === '/' ? '' : a}</b> açıldı. LED sönükken ne olur?</p>${codeN('server.on("/", sayfa);\nserver.on("/ac", yak);\nserver.on("/kapat", sondur);')}${o ? rows([['Adres', a], ['Çalışan işlev', f || 'Yok'], ['Sonuç', r.i === 2 ? 'LED sönük kalır' : s, 1]]) : ''}`; }
      if (r.k === 's') { const s = SF[r.i], n = s.length; return `<p>Ağ şifresi olarak <b>${s}</b> yazıldı. Ağ kurulur mu?</p>${o ? rows([['Uzunluk', `${n} karakter`], ['En az', '8 karakter'], ['Sonuç', n >= 8 ? 'Kurulur' : 'Kurulmaz, şifre kısa', 1]]) : ''}`; }
      return `<p>${WA[r.i][0]} Ne yaparsın?</p>${o ? `<div class="note"><span>${WA[r.i][1]}</span></div>` : ''}`;
    });
    mountMcq($('#wfsoru', el), wNext); mountTabs(el);
  },
};

/* ===================== 2. Robot araç ===================== */
const GUC = [[150, 150], [-150, -150], [150, -150], [-150, 150], [200, 100], [100, 200], [150, 0], [0, 150]];
const RA = [['Robot ileri gitmesi gerekirken <b>olduğu yerde dönüyor</b>.', 'Bir motor ters bağlanmış. O motorun OUT uçlarındaki iki teli değiştir.'], ['Robot düz giderken yavaş yavaş <b>sağa</b> kayıyor.', 'Sağ motor daha yavaş. Sol gücü biraz azalt, örneğin sur(140, 150).'], ['Motorlar çalışınca Uno <b>kendini yeniden başlatıyor</b>.', 'Pil zayıf. Motor kalkarken gerilim düşüyor. Pili doldur.'], ['Robot boş alanda bile geri gidip dönüyor.', 'Sensör yere bakıyor ya da kabloyu görüyor olabilir. Sensörü düz tut.'], ['Robot <b>b</b> harfine de ileri gidiyor, ama dönüşleri doğru değil.', 'IN1 ile IN2 ya da IN3 ile IN4 karışmış. Bağlantıyı tabloyla karşılaştır.']].slice(0, 4);
const mkR = () => { const k = pick(['h', 'h', 'h', 'k', 'k', 'b', 'a', 'p']); return k === 'h' ? { k, g: pick(GUC) } : k === 'k' ? { k, cm: pick([0, 8, 19, 24, 25, 40, 90]) } : k === 'b' ? { k, i: pick([0, 1, 2, 3, 4]) } : k === 'a' ? { k, i: pick([0, 1, 2, 3]) } : { k, v: pick([6.2, 6.8, 7.4, 8.2]) }; };
const HRF = [['a', 180, 180], ['b', -180, -180], ['c', -130, 130], ['d', 130, -130], ['e', 0, 0]];
const rNext = deckOf(() => [
  () => { const [l, r] = pick(GUC.slice(0, 4)), s = har(l, r); return [`<code>sur(${l}, ${r});</code> robotu nasıl hareket ettirir?`, s[0].toUpperCase() + s.slice(1), ['Düz ileri gider', 'Düz geri gider', 'Olduğu yerde sağa döner', 'Olduğu yerde sola döner'].filter((x) => x.toLowerCase() !== s), 'İlk sayı sol, ikinci sayı sağ motorun gücüdür.', harFig(l, r)]; },
  () => ['Robot ileri gitmesi gerekirken olduğu yerde dönüyor. Neden?', 'Bir motor ters bağlı', ['Pil fazla dolu', 'Sensör bozuk', 'Program çok hızlı'], 'O motorun iki teli yer değiştirilir.'],
  () => ['Motorlar neden pille beslenir, Uno’nun 5 V’undan beslenmez?', 'Motorlar Uno’nun verebileceğinden çok akım çeker', ['Uno 5 V vermez', 'Pil daha hafiftir', 'Motorlar yalnız 12 V ile çalışır'], 'Uno’dan beslenirse kart kapanır ya da bozulur.'],
  () => ['Pilin eksi ucu nereye bağlanır?', 'Hem L298N GND’ye hem Uno GND’ye', ['Yalnız L298N GND’ye', 'Uno 5 V’a', 'ENA’ya'], 'GND’ler ortak olmazsa sinyaller anlaşılmaz.', drvFig('guc')],
  () => ['pulseIn 0 verdi. Bu ne demektir?', 'Yankı dönmedi, önü boş', ['Engele değdi', 'Pil bitti', 'Motor durdu'], 'Bu yüzden programda cm > 0 da sorulur.'],
  () => ['İlk denemede robot neden havada tutulur?', 'Tekerlek yönlerini güvenle görmek için', ['Pil ısınsın diye', 'Sensör daha iyi görsün diye', 'Daha hızlı yüklensin diye'], 'Ters dönen motor varsa robot masadan düşebilir.'],
  () => ['Bluetooth’lu araçta telefon bağlantısı koparsa ne olur?', 'Araç son komutla gitmeye devam eder', ['Hemen durur', 'Geri döner', 'Işığı yanar'], 'Program yeni harf gelmedikçe motorları değiştirmez.'],
]);
export const ROB_TOPIC = {
  id: 'robot-arac', title: 'Robot Araç', short: 'İki motorlu araç, engelden kaçma, telefonla sürme',
  html: tabs([['ned', 'Hareket'], ['bag', 'Bağla'], ['cal', 'Çalıştır'], ['orn', 'Örnek'], ['soru', 'Alıştırma']], 'ra'),
  mount: (el) => {
    const H = { il: ['İleri', 150, 150], ge: ['Geri', -150, -150], sa: ['Sağa dön', 150, -150], so: ['Sola dön', -150, 150], ks: ['Sağa kıvrıl', 200, 100], du: ['Dur', 0, 0] };
    choose($('#raned', el), [['k', Object.entries(H).map(([k, v]) => [k, v[0]])]], ([k], g) => { const [, l, r] = H[k], s = har(l, r); return `<p>Robotun iki motoru vardır. Yönü, motorların <b>güç farkı</b> belirler.</p>${g(0)}${fig(harFig(l, r))}${codeN(`sur(${l}, ${r});`)}<p>Robot <b>${s}</b>.</p>`; });
    $('#raned', el).insertAdjacentHTML('afterend', `<h3>sur işlevi</h3><p>İlk sayı <b>sol</b>, ikinci sayı <b>sağ</b> motorun gücüdür. Eksi sayı motoru <b>geri</b> döndürür.</p>${codeN(SUR.trim())}`);
    choose($('#rabag', el), [['k', [...Object.entries(DR).map(([k, v]) => [k, v[0]]), ['goz', 'Sensör']]]], ([k], g) => `${g(0)}${fig(k === 'goz' ? gozFig() : drvFig(k))}<p>${k === 'goz' ? 'Sensör önde, yere paralel durur.' : DR[k][2]}</p>`);
    $('#rabag', el).insertAdjacentHTML('afterend', `<div class="warn"><b>Pili dikkatli tak</b>Pil uçları birbirine değerse <b class="in">yanar</b>. Önce anahtarı kapat, artı ile eksiyi iki kez kontrol et.</div>${rows([['Pil', 'İki adet 18650, toplam 7,4 V'], ['ENA, ENB', 'Jumper çıkarılır, pine bağlanır'], ['Bluetooth', 'TXD 10, RXD bölücüyle 11']])}<div class="note"><b>Önce havada dene</b><span>Tekerlekler yere değmeden çalıştır. Ters dönen motorun <b>iki telini</b> değiştir.</span></div>${more('Motoru deneme programı', codeBox(S_DNE))}`);
    const C = { kac: S_KAC, bt: S_BAR2, wf: S_WROB }, PD = [['İleri', 'Geri', 'Sol', 'Sağ', 'Dur']]; PD.ad = 'Telefondaki bağlantılar'; PD.mavi = 1;
    $('#racal', el).insertAdjacentHTML('beforebegin', '<p><b>Çalıştır</b>’a bas, robotu izle.</p>');
    mountRun($('#racal', el), { groups: [['k', [['kac', 'Engelden kaçan'], ['bt', 'Bluetooth'], ['wf', 'Wi-Fi']]]], src: ([k]) => C[k], send: ([k]) => (k === 'bt' ? ['a', 'b', 'c', 'd', 'e'] : []), pad: ([k]) => (k === 'wf' ? PD : null), view: (c, [k]) => robFig(c, { son: k === 'kac', esp: k === 'wf' }) });
    $('#racal', el).insertAdjacentHTML('afterend', `<h3>Bluetooth harfleri</h3>${rows([['a', 'İleri'], ['b', 'Geri'], ['c', 'Sola dön'], ['d', 'Sağa dön'], ['e', 'Dur']])}${more('Bağlantı kopunca dursun', `<p>Araç son gelen harfi uygulamayı sürdürür. Yarım saniye harf gelmezse dursun istersen:</p>${codeBox("// en üste\nunsigned long son = 0;\n\n// bt.read() satırından sonra\nson = millis();\n\n// loop'un sonuna\nif (millis() - son > 500) sur(0, 0);")}<p>Bu durumda uygulama, düğmeye basılı tutulurken harfi sürekli göndermelidir.</p>`)}${more('Wi-Fi’lı aracın bağlantısı', `<p>Uno’nun yerine <b>NodeMCU</b> takılır. ENA ve ENB <b>jumper’ları yerinde kalır</b>, hız IN uçlarından verilir.</p>${fig(wrobPin('kon'))}${fig(wrobPin('guc'))}`)}`);
    example($('#raorn', el), { k: 'h', g: [150, -150] }, mkR, (r, o) => {
      if (r.k === 'h') { const [a, b] = r.g, s = har(a, b); return `<p>Program <code>sur(${a}, ${b});</code> satırını çalıştırdı. Robot ne yapar?</p>${o ? `${fig(harFig(a, b))}${rows([['Sol motor', a ? (a > 0 ? 'İleri' : 'Geri') : 'Durur'], ['Sağ motor', b ? (b > 0 ? 'İleri' : 'Geri') : 'Durur'], ['Robot', s[0].toUpperCase() + s.slice(1), 1]])}` : ''}`; }
      if (r.k === 'k') { const y = r.cm > 0 && r.cm < 25; return `<p>Sensör <b>${r.cm} cm</b> ölçtü. Robot ne yapar?</p>${codeN('if (cm > 0 && cm < 25) {\n  // geri git, sağa dön\n} else {\n  sur(150, 150);\n}')}${o ? rows([['cm > 0', r.cm > 0 ? 'doğru' : 'yanlış'], ['cm < 25', r.cm < 25 ? 'doğru' : 'yanlış'], ['Robot', y ? 'Geri gider, sağa döner' : 'İleri gider', 1]]) + (r.cm ? '' : '<p>0, yankının dönmediğini gösterir. Önü boştur.</p>') : ''}`; }
      if (r.k === 'b') { const [h, a, b] = HRF[r.i], s = har(a, b); return `<p>Telefondan <b>${h}</b> gönderildi. Pinlerde ne olur, araç ne yapar?</p>${codeN(`if (k == '${h}') sur(${a}, ${b});`)}${o ? rows([['IN1, IN2', `${+(a > 0)}, ${+(a < 0)}`], ['IN3, IN4', `${+(b > 0)}, ${+(b < 0)}`], ['ENA, ENB', `${Math.abs(a)}, ${Math.abs(b)}`], ['Araç', s[0].toUpperCase() + s.slice(1), 1]]) : ''}`; }
      if (r.k === 'p') return `<p>İki adet 18650 pilin toplamı <b>${num(r.v)} V</b> ölçüldü. Robot çalıştırılır mı?</p>${o ? rows([['Bir pil', `${num(r.v)} / 2 = ${num(r.v / 2)} V`], ['Dolu pil', '4,2 V'], ['Boş sınırı', '3,3 V'], ['Sonuç', r.v / 2 > 3.5 ? 'Çalıştırılır' : r.v / 2 > 3.3 ? 'Az kaldı, şarj et' : 'Çalıştırma, şarj et', 1]]) : ''}`;
      return `<p>${RA[r.i][0]} Ne yaparsın?</p>${o ? `<div class="note"><span>${RA[r.i][1]}</span></div>` : ''}`;
    });
    mountMcq($('#rasoru', el), rNext); mountTabs(el);
  },
};
