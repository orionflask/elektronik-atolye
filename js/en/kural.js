// Rastgele üretilen satırların kuralları (renk bantları, eşdeğer direnç adımları, düğüm ve devre açıklamaları)
// k: sayıları "#" olmuş Türkçe yazı, D: sözlük. Kural tutmazsa null döner. Sayıların sırası değişmez.
const RENK = { Siyah: 'Black', Kahverengi: 'Brown', Kırmızı: 'Red', Turuncu: 'Orange', Sarı: 'Yellow', Yeşil: 'Green', Mavi: 'Blue', Mor: 'Violet', Gri: 'Grey', Beyaz: 'White', Altın: 'Gold', Gümüş: 'Silver' };
const R = `(?:${Object.keys(RENK).join('|')})`, RG = new RegExp(R, 'g');
const ren = (s) => s.replace(RG, (x) => RENK[x]);
const renK = (s) => (RENK[s[0].toLocaleUpperCase('tr') + s.slice(1)] || s).toLowerCase();
const yuzde = (s) => s.replace(/±%#/g, '±#%');
const re = (s) => new RegExp(s);
const BANT = re(`^((?:${R}, )*${R}) bantlı direnç$`), NOKTA = re(`^${R}(?: · ${R})+$`), RAKAM = re(`^#\\. rakam: (${R}), #$`), CARP = re(`^(Çarpan|Tolerans): (${R}), (.*)$`);
const COZ = re(`^((?:${R} #, )+)çarpan (\\S+) (×[# ]+)\\.(<0/>.*)$`), DOGRU = re(`^(${R}(?: – ${R})+)(<0/>.*)$`);
const L = '(?:R#|#)', IKI = re(`^(${L}(?:, ${L})*) (?:ile|ve) (${L}) (seri|paralel)(:.*|\\.)?$`);
const DEVRE = { Düğüm: 'Node', 'Seri devre': 'Series circuit', 'Paralel devre': 'Parallel circuit', Devre: 'Circuit', giren: 'in', çıkan: 'out', soruluyor: 'unknown', ölçülen: 'measured', 'ana kol': 'main branch', 'multimetre bağlı': 'multimeter connected', kaynak: 'source', akımı: 'current', akım: 'current', miliamper: 'milliamperes', Gerilim: 'voltage', Akım: 'current', Direnç: 'resistance' };

const kurulu = (s) => s.replace(/ bu ikiliye (seri|paralel)/g, (_, x) => ` in ${x === 'seri' ? 'series' : 'parallel'} with this pair`).replace(/ ile /g, ' and ').replace(/ (seri|paralel)(?=[),]|$)/g, (_, x) => ` in ${x === 'seri' ? 'series' : 'parallel'}`);
const UYARI = {
  '<0>Boş sütun</0>Problardan biri devreye bağlı olmayan bir sütunda.': '<0>Empty column</0>One of the probes is in a column that is not connected to the circuit. ',
  '<0>Yer yanlış</0>Multimetre, kabloyu çıkardığın yere girmeli.': '<0>Wrong place</0>The multimeter must go where you removed the wire. ',
  '<0>Yer yanlış</0>Bu, başka iki noktanın arası.': '<0>Wrong place</0>This is between two other points. ',
  '<0>Henüz değil</0>': '<0>Not yet</0>',
};
const YER = {
  'artı (+) ve eksi (−) hatlarına': 'the plus (+) and minus (−) rails', 'R#’in iki ucuna (#. ve #. sütun)': 'the two ends of R# (columns # and #)', 'R#’nin iki ucuna (#. ve #. sütun)': 'the two ends of R# (columns # and #)',
  'sarı kablonun çıktığı iki sütuna (#. ve #.)': 'the two columns where the yellow wire was (# and #)',
};
export function kural(k, D) {
  let m;
  if ((m = k.match(BANT))) return m[1].includes(',') ? `Resistor with ${ren(m[1]).toLowerCase()} bands` : `Resistor with one ${ren(m[1]).toLowerCase()} band`;
  if (NOKTA.test(k)) return ren(k);
  if ((m = k.match(RAKAM))) return `Digit #: ${RENK[m[1]]}, #`;
  if ((m = k.match(CARP))) return `${m[1] === 'Çarpan' ? 'Multiplier' : 'Tolerance'}: ${RENK[m[2]]}, ${yuzde(m[3])}`;
  if ((m = k.match(COZ))) return `${ren(m[1])}multiplier ${renK(m[2])} ${m[3]}.${yuzde(m[4])}`;
  if ((m = k.match(DOGRU))) return ren(m[1]) + yuzde(m[2]);
  if ((m = k.match(IKI))) return `${m[1]} and ${m[2]} in ${m[3] === 'seri' ? 'series' : 'parallel'}${m[4] || ''}`;
  if ((m = k.match(/^(Önce|Şimdi) kesik çizginin içi: (.+)$/)) && IKI.test(m[2])) return `${m[1] === 'Önce' ? 'First' : 'Now'} inside the dashed line: ${kural(m[2], D)}`;
  if ((m = k.match(/^Önce <0>(.+)<\/0>, sonra kalanları sadeleştir\.$/)) && IKI.test(m[1])) return `First <0>${kural(m[1], D)}</0>, then simplify the rest.`;
  if ((m = k.match(/^(Örnek #, adım #: )?((?:[R#+() ]|paralel)+)$/)) && (m[1] || k.includes('paralel'))) return (m[1] ? 'Example #, step #: ' : '') + m[2].replace(/paralel/g, 'parallel');
  if (/^(Düğüm|Devre|Seri devre|Paralel devre): /.test(k)) {
    let s = k.replace(/(#) gösteriyor/, 'showing $1');
    for (const x in DEVRE) s = s.replace(new RegExp(`(^|[^\\p{L}])${x}(?!\\p{L})`, 'gu'), `$1${DEVRE[x]}`);
    const izin = new Set([...Object.values(DEVRE).join(' ').split(' '), 'showing', 'volt', 'ohm', 'R', 'A', 'mA']);
    return (s.match(/\p{L}+/gu) || []).every((x) => izin.has(x)) ? s : null;
  }
  // Breadboardda devre kurma: "(R# ile R# seri) ile R# paralel"
  if ((m = k.match(/^<0>Devre çalışır ama şemadaki değil<\/0>Senin kurduğun: (.+)\. Şemadaki: (.+)\.$/))) return `<0>The circuit works but it is not the one in the diagram</0>You built: ${kurulu(m[1])}. The diagram: ${kurulu(m[2])}.`;
  if ((m = k.match(/^<0>Eksik parça<\/0>(.+) henüz takılmadı\.$/))) return `<0>Missing part</0>${m[1].replace(/ ve /g, ' and ')} not placed yet.`;
  if ((m = k.match(/^<0>(R#(?: ve R#)*) boşta<\/0>Üzerinden/))) return `<0>${m[1].replace(/ ve /g, ' and ')} not connected</0>No current flows through it. Connect both of its ends to the points in the diagram.`;
  // Ölçüm uyarıları: "… Probları <yer> değdir."
  if ((m = k.match(/^(<0>.+<\/0>.*?)Probları (.+) değdir\.$/)) && UYARI[m[1].trim()] && YER[m[2]]) return `${UYARI[m[1].trim()]}Touch the probes to ${YER[m[2]]}.`;
  // "Dirençleri topla: # + # =" gibi: başlık sözlükten, işlem aynen
  if ((m = k.match(/^([^:<]+): ([^\p{L}]*)$/u))) { const b = D.get(m[1] + ':') ?? (D.has(m[1]) ? D.get(m[1]) + ':' : null); if (b) return `${b} ${m[2]}`; }
  return null;
}
