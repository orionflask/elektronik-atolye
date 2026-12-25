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
// --- 11. sınıf: sayı sistemleri ve lojik devreler ---
const KP = { 'ÖZEL VEYA DEĞİL': 'XNOR', 'ÖZEL VEYA': 'XOR', 'VEYA DEĞİL': 'NOR', 'VE DEĞİL': 'NAND', VEYA: 'OR', VE: 'AND', DEĞİL: 'NOT', TAMPON: 'BUFFER' };
const G = `(${Object.keys(KP).join('|')})`;
const TB = { ikilik: 'binary', onaltılık: 'hexadecimal', ikiliğe: 'binary', onaltılığa: 'hexadecimal', onluğa: 'decimal', onluk: 'decimal' };
const NE = {
  Kapı: 'Door', Sistem: 'System', Alarm: 'Alarm', 'Sürücü kapısı': "Driver's door", 'Yolcu kapısı': "Passenger's door", Lamba: 'Lamp', Hava: 'Sky', Sürücü: 'Driver', Yolcu: 'Passenger', Uyarı: 'Warning', '#. yer': 'Space #',
  Gaz: 'Gas', Duman: 'Smoke', Makine: 'Machine', 'Kabin kapısı': 'Cabin door', 'Kat kapısı': 'Landing door', Asansör: 'Lift', 'Alt kat': 'Downstairs', 'Üst kat': 'Upstairs', 'Kayıtlı bit': 'Stored bit', 'Girilen bit': 'Entered bit', Kilit: 'Lock',
  Gönderilen: 'Sent', Alınan: 'Received', Hata: 'Error', İçerisi: 'Inside', Dışarısı: 'Outside', Mağaza: 'Shop', Depo: 'Tank', Anahtar: 'Switch', Pompa: 'Pump', Buton: 'Button',
};
const HAL = {
  Açık: 'Open', Kapalı: 'Closed', Kurulu: 'Armed', 'Kurulu değil': 'Not armed', Çalar: 'Sounds', Çalmaz: 'Silent', Yanar: 'On', Yanmaz: 'Off', Aydınlık: 'Bright', Karanlık: 'Dark', Takılı: 'Fastened', 'Takılı değil': 'Not fastened', Susar: 'Silent',
  Dolu: 'Taken', Boş: 'Free', 'Gaz var': 'Gas', 'Gaz yok': 'No gas', 'Duman var': 'Smoke', 'Duman yok': 'No smoke', Çalışır: 'Runs', Durur: 'Stops', Gider: 'Moves', Bekler: 'Waits', Sağda: 'Right', Solda: 'Left', Açılır: 'Opens', Açılmaz: 'Stays shut',
  Bir: 'One', Sıfır: 'Zero', Var: 'Yes', Yok: 'No', 'Biri var': 'Someone', 'Kimse yok': 'No one', 'Dolu değil': 'Not full', Basılı: 'Pressed', Boşta: 'Released', 'Depo:Dolu': 'Full', 'Anahtar:Açık': 'On', 'Anahtar:Kapalı': 'Off',
};
const hal = (n, h) => HAL[`${n}:${h}`] || HAL[h];
const durum = (s) => { const o = s.split('. ').reduce((a, x) => { if (/^#$/.test(a[a.length - 1] || '')) a[a.length - 1] += '. ' + x; else a.push(x); return a; }, []).map((x) => { const [n, h] = x.split(': '); return NE[n] && hal(n, h) ? `${NE[n]}: ${hal(n, h)}` : null; }); return o.includes(null) ? null : o.join('. '); };
const kaydir = (s, n) => s.replace(/<(\/?)(\d+)(\/?)>/g, (_, a, i, b) => `<${a}${+i + n}${b}>`);
const DEVRELER = { 'Su pompası': 'Water pump', 'Panik butonlu alarm': 'Panic-button alarm', 'Otomatik kapı': 'Automatic door', 'VE KAPISI': 'AND GATE' };
const DA = `(${Object.keys(DEVRELER).join('|')})`;
const UC = { 'GND</#>’ye': 'GND', '+#</#>’a': '+#' };
function kuralLojik(k, D) {
  let m; const ad = (x) => D.get(x);
  if (/^\(?[#A-F]{2,5}\)?$/.test(k) && k.includes('#')) return k;
  if ((m = k.match(/^Basamaklar: ([#A-F·]+)$/))) return `Digits: ${m[1]}`;
  if ((m = k.match(/^([#A-F]+(?: #)*) (ikilik|onaltılık) karşılığı (nedir|[#A-F]+(?: #)*)$/))) return m[3] === 'nedir' ? `What is ${m[1]} in ${TB[m[2]]}?` : `${m[1]} in ${TB[m[2]]} is ${m[3]}`;
  if ((m = k.match(/^(<0>\([#A-F]+\)<1>#<\/1><\/0>) sayısını (ikiliğe|onaltılığa|onluğa) çevir\.$/))) return `Convert ${m[1]} to ${TB[m[2]]}.`;
  if ((m = k.match(/^(<0>\([#A-F]+\)<1>#<\/1><\/0>) sayısı onluk sistemde kaçtır\?$/))) return `What is ${m[1]} in decimal?`;
  // Kapı adları
  if ((m = k.match(re(`^${G} (KAPISI|kapısı)(\\.?)( Çıkıştaki yuvarlak “değil” demektir\\.)?$`)))) return `${KP[m[1]]} ${m[2] === 'KAPISI' ? 'GATE' : 'gate'}${m[3]}${m[4] ? ' The circle at the output means “not”.' : ''}`;
  if ((m = k.match(re(`^# tane ${G} KAPISI$`)))) return `# ${KP[m[1]]} GATES`;
  if ((m = k.match(re(`^#: # tane ${G} KAPISI vardır\\.$`)))) return `#: it has # ${KP[m[1]]} GATES.`;
  if ((m = k.match(re(`^${G} KAPISI: (.+)$`))) && ad(m[2])) return `${KP[m[1]]} GATE: ${ad(m[2])}`;
  if ((m = k.match(re(`^${G} kapısı( ve anahtarlı eşdeğeri)?((?:, A #)(?:, B #)?)(, çıkış #)?$`)))) return `${KP[m[1]]} gate${m[2] ? ' and its switch equivalent' : ''}${m[3]}${m[4] ? ', output #' : ''}`;
  if ((m = k.match(re(`^${G} kapısı\\. (.+: .+)$`)))) { const d = durum(m[2]); if (d) return `${KP[m[1]]} gate. ${d}`; }
  if ((m = k.match(re(`^<0>Neden ${G} KAPISI\\?</0>(.+)$`))) && ad(m[2])) return `<0>Why ${/^[OAXN](?!OT|OR)/.test(KP[m[1]]) ? 'an' : 'a'} ${KP[m[1]]} GATE?</0>${ad(m[2])}`;
  if ((m = k.match(re(`^#\\. kapı: ${G}$`)))) return `Gate #: ${KP[m[1]]}`;
  if ((m = k.match(re(`^${G}:$`)))) return `${KP[m[1]]}:`;
  if ((m = k.match(/^([AB]) · (.+)$/)) && NE[m[2]]) return `${m[1]} · ${NE[m[2]]}`;
  if ((m = k.match(/^C · (.+)$/)) && NE[m[1]]) return `C · ${NE[m[1]]}`;
  if ((m = k.match(/^(.+): (.+), #$/)) && NE[m[1]] && hal(m[1], m[2])) return `${NE[m[1]]}: ${hal(m[1], m[2])}, #`;
  if ((m = k.match(/^(.+) \(#\)$/)) && HAL[m[1]]) return `${HAL[m[1]]} (#)`;
  // Devre adları ve durumları
  if ((m = k.match(re(`^${DA} devresi\\. (.+)$`)))) { const d = durum(m[2]); if (d) return `${DEVRELER[m[1]]} circuit. ${d}`; }
  if ((m = k.match(re(`^${DA} devresi, LED (sönük|yanıyor)$`)))) return `${DEVRELER[m[1]]} circuit, LED ${m[2] === 'sönük' ? 'off' : 'on'}`;
  if ((m = k.match(re(`^${DA} devresi, breadboard, #\\. adım$`)))) return `${DEVRELER[m[1]]} circuit, breadboard, step #`;
  if ((m = k.match(re(`^${DA} şeması, bacak numaralı$`)))) return `${DEVRELER[m[1]]} diagram with pin numbers`;
  if ((m = k.match(/^(.+) LED <0>(yanar|yanmaz) \(#\)<\/0>\.$/)) && ad(m[1])) return `${ad(m[1])} The LED is <0>${m[2] === 'yanar' ? 'on' : 'off'} (#)</0>.`;
  if ((m = k.match(re(`^<0>#\\. adım:</0> Bu bir ${G} KAPISI\\. Girişlerinde (.+?) ile (.+?) var, aralarına (<\\d>.</\\d>) koy\\.( Ucunda yuvarlak var, bütün ifadenin üstüne <2>çizgi</2> çek\\.)?$`)))) return `<0>Step #:</0> This is ${/^[AXO]/.test(KP[m[1]]) || KP[m[1]] === 'XOR' ? 'an' : 'a'} ${KP[m[1]]} GATE. Its inputs are ${m[2]} and ${m[3]}; put ${m[4]} between them.${m[5] ? ' There is a circle at its end; draw a <2>bar</2> over the whole expression.' : ''}`;
  if ((m = k.match(/^<0>#\. adım:<\/0> DEĞİL KAPISI girişini tersler\. ([A-D]) harfinin üstüne <1>çizgi<\/1> çek\.$/))) return `<0>Step #:</0> A NOT GATE inverts its input. Draw a <1>bar</1> over the letter ${m[1]}.`;
  if ((m = k.match(/^<0>#\. adım:<\/0> ([A-D]) harfinin üstünde <1>çizgi<\/1> var\. Çizgi “değil” demektir\. \1 girişine DEĞİL KAPISI bağla\.$/))) return `<0>Step #:</0> There is a <1>bar</1> over the letter ${m[1]}. The bar means “not”. Connect a NOT GATE to input ${m[1]}.`;
  if ((m = k.match(re(`^<0>#\\. adım:</0> (En son bu işlem kaldı|Çarpma \\(·\\), toplamadan \\(\\+\\) önce yapılır|Parantezin içi önce yapılır)\\. (.+) ile (.+) arasında (<\\d>.</\\d>) işareti var\\. ${G} KAPISI çiz\\.$`)))) return `<0>Step #:</0> ${m[1][0] === 'E' ? 'This is the last operation left' : m[1][0] === 'P' ? 'The inside of the brackets is done first' : 'Multiplication (·) is done before addition (+)'}. There is a ${m[4]} sign between ${m[2]} and ${m[3]}. Draw ${/^[AXO]/.test(KP[m[5]]) ? 'an' : 'a'} ${KP[m[5]]} GATE.`;
  // Çözüm satırları: yalnız kapı adları, harfler ve etiketler
  if (/(^|>)(#\. )?(ÖZEL |VE|DEĞİL|grup)/.test(k)) {
    const s = k.replace(re(`(^|>)(#\\. )?${G}( çıkışı #|: )`), (x) => x).replace(new RegExp(`(^|>)(#\\. )?${G}(?: çıkışı #|: )`, 'g'), (x, a, n, g) => (x.endsWith(': ') ? `${a}${n || ''}${KP[g]}: ` : `${a}${n || ''}${KP[g]} output #`)).replace(/(^|>)#\. grup: /g, '$1Group #: ');
    if (s !== k && /^(?:AND|OR|NOT|NAND|NOR|XOR|XNOR|BUFFER|Group|output|[A-DY#0-9<>/ .:+·⊕()])+$/.test(s)) return s;
  }
  if ((m = k.match(/^Bu grubun ifadesi (<0>[^çğışöü]+<\/0>) olur\.$/))) return `The expression of this group is ${m[1]}.`;
  if ((m = k.match(/^<0>Sonuç<\/0>(Y = .+)$/))) return `<0>Result</0>${m[1]}`;
  if ((m = k.match(/^(Doğru|Yanlış) gruplama: (.+)$/)) && ad(m[2])) return `${m[1] === 'Doğru' ? 'Correct' : 'Wrong'} grouping: ${ad(m[2])}`;
  if ((m = k.match(/^Giriş <0>#<\/0> = #\. Göstergede <1>#<\/1> yazar\. # olan çıkışlar: (<2>[a-g, ]+<\/2>)\.$/))) return `The input is <0>#</0> = #. The display shows <1>#</1>. Outputs that are #: ${m[1]}.`;
  if ((m = k.match(/^(.+) Hata nedir\?$/)) && ad(m[1])) return `${ad(m[1])} What is the fault?`;
  if ((m = k.match(/^<0>(Belirti|İş bitince):<\/0> (.+)$/))) { const n = m[2].replace(/<(\/?)(\d+)>/g, (_, a, i) => `<${a}${i - 1}>`), c = ad(n); if (c) return `<0>${m[1] === 'Belirti' ? 'Symptom' : 'When you finish'}:</0> ${kaydir(c, 1)}`; }
  // Föyler
  if ((m = k.match(re(`^# entegresiyle ${G} kapısını kurup doğruluk tablosunu çıkarmak\\.$`)))) return `To build ${/^[AXO]/.test(KP[m[1]]) ? 'an' : 'a'} ${KP[m[1]]} gate with a # IC and find its truth table.`;
  if ((m = k.match(re(`^${G} kapısının tablosuna uymuyor\\. Kırmızı satırların bağlantısını yeniden dene\\.$`)))) return `It does not match the table of ${/^[AXO]/.test(KP[m[1]]) ? 'an' : 'a'} ${KP[m[1]]} gate. Try the connections of the red rows again.`;
  if ((m = k.match(/^(Kaynağı aç\. )?A anahtarını <0>(GND|\+#)<\/0>’(?:ye|a)(?:, B anahtarını <1>(GND|\+#)<\/1>’(?:ye|a))? al\.( Giriş LED’i yanar\.)?(?: <(\d)>Çıkış<\/\5> LED’ine bak\.| (LED’lere bak\.))( Önce kaynağı aç\.)?$/))) return `${m[1] ? 'Switch the supply on. ' : ''}Set switch A to <0>${m[2]}</0>${m[3] ? ` and switch B to <1>${m[3]}</1>` : ''}.${m[4] ? ' The input LED lights.' : ''} Look at ${m[6] ? 'the LEDs' : `the <${m[5]}>output</${m[5]}> LED`}.${m[7] ? ' Switch the supply on first.' : ''}`;
  if ((m = k.match(/^(Kaynağı aç\. )?Kapı <0>(açık|kapalı)<\/0>, sistem <1>(kurulu|kurulu değil)<\/1>, butona <2>(basıldı|basılmadı)<\/2>\. Anahtarları buna göre ayarla, LED’e bak\.$/))) return `${m[1] ? 'Switch the supply on. ' : ''}The door is <0>${m[2] === 'açık' ? 'open' : 'closed'}</0>, the system is <1>${m[3] === 'kurulu' ? 'armed' : 'not armed'}</1> and the button is <2>${m[4] === 'basıldı' ? 'pressed' : 'not pressed'}</2>. Set the switches accordingly and look at the LED.`;
  if ((m = k.match(/^([ABCS] anahtarının orta ucu|#, #\. bacak) → #, #\. bacak\.$/))) return m[1][0] === '#' ? '#, pin # → #, pin #.' : `Centre terminal of switch ${m[1][0]} → #, pin #.`;
  if ((m = k.match(/^<0>(İfade tamam|Sağlama|Aşağıdan yukarı oku|Sonuç)<\/0>([^ğışöüçİ]+?)(?:, sonuç (<1>.+))?$/))) return `<0>${{ 'İfade tamam': 'The expression is complete', Sağlama: 'Check', 'Aşağıdan yukarı oku': 'Read from bottom to top', Sonuç: 'Result' }[m[1]]}</0>${m[2]}${m[3] ? `, result ${m[3]}` : ''}`;
  if ((m = k.match(/^İfade doğrudur ama uzundur\. Sadeleşince (<0>.+<\/0>) olur\. Nasıl olduğunu sonraki bölümlerde göreceksin\.$/))) return `The expression is correct but long. When simplified it becomes ${m[1]}. You will see how in the next sections.`;
  if ((m = k.match(/^<0>#\. adım: ([ABC]) anahtarını bağla\.<\/0> Anahtarın kenar uçlarından biri <1>\+#<\/1>’a, öbürü <2>GND<\/2>’ye gider\. Orta uç kapının girişine bağlanır \((mavi|sarı|mor|turuncu|yeşil) kablo\)\.$/))) return `<0>Step #: Connect switch ${m[1]}.</0> One of the side terminals of the switch goes to <1>+#</1> and the other to <2>GND</2>. The centre terminal is connected to the input of the gate (${{ mavi: 'blue', sarı: 'yellow', mor: 'purple', turuncu: 'orange', yeşil: 'green' }[m[2]]} wire).`;
  if ((m = k.match(/^#’nin <0>([a-g])<\/0> çıkışı hangi bacaktadır\?$/))) return `Which pin is output <0>${m[1]}</0> of the #?`;
  if ((m = k.match(/^#’ın <0>(Q[A-D])<\/0> çıkışı hangi bacaktadır\?$/))) return `Which pin is the <0>${m[1]}</0> output of the #?`;
  if ((m = k.match(/^#’da <0>(Q[A-D])<\/0> çıkışının basamak değeri kaçtır\?$/))) return `What is the place value of the <0>${m[1]}</0> output on the #?`;
  if ((m = k.match(/^<0>(\([A-F#]+\)<1>#<\/1>)<\/0> ikilik sistemde nasıl yazılır\?$/))) return `How is <0>${m[1]}</0> written in binary?`;
  if ((m = k.match(/^Doğrusu: ([^ğışöüçİ]+)$/))) return `Correct answer: ${m[1].replace(/ ile /g, ' and ')}`;
  if ((m = k.match(/^<0>#\. adım:<\/0> (.+) Toplama, çarpmaya girdiği için <(\d)>parantez<\/\2> içine alınır\.$/))) { const x = kuralLojik(`<0>#. adım:</0> ${m[1]}`, D); if (x) return `${x} The addition goes into a multiplication, so it is put in <${m[2]}>brackets</${m[2]}>.`; }
  // Yedi parçalı gösterge
  if ((m = k.match(/^Yanan parçalar: (<0>)?([a-g, ]+|hiçbiri)(<\/0>)?\.$/))) return `Lit segments: ${m[1] || ''}${m[2] === 'hiçbiri' ? 'none' : m[2]}${m[3] || ''}.`;
  if ((m = k.match(/^<0>#<\/0> için yanan parçalar: <1>([a-g, ]+)<\/1>\.$/))) return `Segments lit for <0>#</0>: <1>${m[1]}</1>.`;
  if ((m = k.match(/^(?:Yanması gereken: <(\d)>([a-g, ]+)<\/\1>\.)?(?: ?Sönmesi gereken: <(\d)>([a-g, ]+)<\/\3>\.)?$/)) && (m[2] || m[4])) return [m[2] && `Should be on: <${m[1]}>${m[2]}</${m[1]}>.`, m[4] && `Should be off: <${m[3]}>${m[4]}</${m[3]}>.`].filter(Boolean).join(' ');
  if ((m = k.match(/^Yanan parçalar ([a-g, ]+)\. Ortak (anot|katot)ta yanan parçaya <0>#<\/0> verilir\.$/))) return `The lit segments are ${m[1]}. In common ${m[2] === 'anot' ? 'anode' : 'cathode'}, <0>#</0> is given to a lit segment.`;
  // SR tutucu
  if ((m = k.match(/^Başta Q = #’dır\. Sırayla şu butonlara basılıp bırakılıyor: <0>([SR, ]+)<\/0>\. Her adımda Q kaç olur\?$/))) return `At first Q = #. These buttons are pressed and released in turn: <0>${m[1]}</0>. What is Q at each step?`;
  if (/^Tutucuda sırayla şunlar yapıldı:/.test(k) && (m = k.match(/^Tutucuda sırayla şunlar yapıldı:((?:<\d+\/>[SR]’y?e basıldı, bırakıldı\.)+)<(\d+)\/>Şimdi (<\d+>Q<\/\d+>) kaçtır\?$/))) return `These were done to the latch in turn:${m[1].replace(/([SR])’y?e basıldı, bırakıldı\./g, '$1 was pressed and released.')}<${m[2]}/>What is ${m[3]} now?`;
  return null;
}
// Program benzetiminin adım iletileri: adlar programdaki gibi kalır
function kuralProg(k, D) {
  let m;
  if ((m = k.match(/^([^ğışöüçİ]+) doğru, içine girer$/))) return `${m[1]} is true, goes in`;
  if ((m = k.match(/^([^ğışöüçİ]+) yanlış, (atlar|else’e geçer|döngü biter)$/))) return `${m[1]} is false, ${{ atlar: 'skips it', 'else’e geçer': 'goes to else', 'döngü biter': 'the loop ends' }[m[2]]}`;
  if ((m = k.match(/^Ekrana yazar: (.*?)(, alt satıra geçer)?$/))) return `Prints: ${m[1]}${m[2] ? ', goes to the next line' : ''}`;
  if ((m = k.match(/^(\w+) (dizisi kuruldu|çağrıldı|bitti, çağrıldığı yere döner)$/))) return { d: `The ${m[1]} array is set up`, ç: `${m[1]} is called`, b: `${m[1]} has finished and returns to where it was called` }[m[2][0]];
  if ((m = k.match(/^# numaralı pine kesme kuruldu: (\w+)$/))) return `An interrupt is set up on pin #: ${m[1]}`;
  if ((m = k.match(/^(Yedi segment gösterge, y|Y)anan segmentler: ([a-g, ]+|yok)(\.?)$/))) return `${m[1] === 'Y' ? 'Segments' : 'Seven-segment display, segments'} on: ${m[2] === 'yok' ? 'none' : m[2]}${m[3]}`;
  if ((m = k.match(/^Sırayla: ([-#→ ]+)$/))) return `In order: ${m[1]}`;
  // Kart, ekran ve modül iletileri
  if ((m = k.match(/^(\w+) nesnesi kuruldu$/))) return `The ${m[1]} object is set up`;
  if ((m = k.match(/^(.+) seçildi, program sıradaki okumada alır$/))) return `${D.get(m[1]) ?? m[1]} chosen, the program gets it at the next reading`;
  if ((m = k.match(/^Telefon (\/\w*) adresini istedi, (\w+) çalışır$/))) return `The phone asked for the address ${m[1]}, ${m[2]} runs`;
  if ((m = k.match(/^(\/\w*) adresi (\w+) işlevine bağlandı$/))) return `The address ${m[1]} was linked to the function ${m[2]}`;
  if ((m = k.match(/^([^ğışöüçİ ]+) ağı kuruldu$/))) return `The ${m[1]} network is set up`;
  if ((m = k.match(/^(\w+) = boş$/))) return `${m[1]} = empty`;
  if ((m = k.match(/^(Telefona gönderir|Belleğe yazar): (.*)$/))) return `${m[1][0] === 'T' ? 'Sends to the phone' : 'Writes to the memory'}: ${m[2]}`;
  if ((m = k.match(/^(Gelen|Okunan): ([−#, ]+)$/))) return `${m[1] === 'Gelen' ? 'Received' : 'Read'}: ${m[2]}`;
  if ((m = k.match(/^Gönderildi: ([−#, ]+)\. (Alıcı aldı|Alan yok)$/))) return `Sent: ${m[1]}. ${m[2] === 'Alan yok' ? 'No one got it' : 'The receiver got it'}`;
  if ((m = k.match(/^#\. satır, #\. sütun: (.+)$/))) return `Row #, column #: ${m[1]}`;
  // Tuş, kumanda, kart ve robot soruları
  if ((m = k.match(/^Kablolar doğru ama (<0>.<\/0>) tuşu ekrana (<1>.<\/1>) yazıyor\. Hatayı nerede ararsın\?$/))) return `The wires are correct, but key ${m[1]} prints ${m[2]}. Where do you look for the fault?`;
  if ((m = k.match(/^Seri ekranda (<0>[#A-F]+<\/0>) yazdı\. Bu tuşla # numaralı LED’i yakan satır nasıl yazılır\?$/))) return `The Serial Monitor printed ${m[1]}. How is the line that lights the LED on pin # with this key written?`;
  if ((m = k.match(/^(Tuşun kodu|Kimliğin ilk sayısı) (<0>#x[#A-F]+<\/0>)\. (?:Bu sayı o|O)nlukta kaçtır\?$/))) return `The ${m[1][0] === 'T' ? 'code of the key' : 'first number of the ID'} is ${m[2]}. What is it in decimal?`;
  if ((m = k.match(/^Seri ekranda kimlik (<0>[#A-F ]+<\/0>)\. Programa nasıl yazılır\?$/))) return `The ID on the Serial Monitor is ${m[1]}. How is it written in the program?`;
  if ((m = k.match(/^Alıcıya (<0>[−#, ]+<\/0>) geldi\. Robot ne yapar\?$/))) return `The receiver got ${m[1]}. What does the robot do?`;
  // Ekran okuyucu parçaları
  if ((m = k.match(/^LCD ekran\. Üst satır: (.*)\. Alt satır: (.*)$/))) return `LCD screen. Upper row: ${m[1] === 'boş' ? 'empty' : m[1]}. Lower row: ${m[2] === 'boş' ? 'empty' : m[2]}`;
  if ((m = k.match(/^(gönderilen|gelen) (\S.*)$/))) return `${m[1] === 'gelen' ? 'received' : 'sent'} ${m[2]}`;
  if ((m = k.match(/^(\S+) tuşu basılı$/))) return `key ${m[1]} pressed`;
  if ((m = k.match(/^kod (\S+)$/))) return `code ${m[1]}`;
  if (k === '# noktasında') return '#';
  return null;
}
// Proje ödevleri, arıza bulma ve sözlük sayfalarının birleşik satırları
const kayikSayi = (s, n) => s.replace(/#\{(\d)\}/g, (_, i) => `#{${+i + n}}`);
function kuralProje(k, D) {
  let m;
  if (k === '# kişi') return '# people';
  if (k === '# ya da # kişi') return '# or # people';
  if (k === '# hafta') return '# weeks';
  if ((m = k.match(/^(?:(.+)<0\/>)?(Kolay|Orta|Zor) · # hafta · (#(?: ya da #)? kişi)( · <\d>.*)?$/)) && (!m[1] || D.has(m[1]))) {
    // Alt başlıktaki sayılar başta kalır; kalanlar sırayla dolsun diye yerleri numarayla yazılır
    let i = 0;
    return `${m[1] ? `${D.get(m[1])}<0/>` : ''}${{ Kolay: 'Easy', Orta: 'Medium', Zor: 'Hard' }[m[2]]} · # weeks · ${kuralProje(m[3], D)}${m[4] ? m[4].replace(' tamam', ' done') : ''}`.replace(/<[^>]*>|#\{\d\}|#/g, (x) => (x[0] === '<' ? x : x === '#' ? `#{${++i}}` : (i++, x)));
  }
  if ((m = k.match(/^# hafta · (# (?:ya da # )?kişi)$/))) return `# weeks · ${kuralProje(m[1], D)}`;
  if (k === '# / # tamam') return '# / # done';
  if (k === '#. sınıf') return 'Grade #';
  if (k === '#. sınıf projesi') return 'Grade # project';
  if (k === '#. Sınıf · Proje Ödevi') return 'Grade # · Project Assignment';
  if ((m = k.match(/^<0>#\. hafta:<\/0> (.+)$/)) && D.has(m[1])) { const v = D.get(m[1]); return `<0>Week ${v.includes('#{') ? '#{1}' : '#'}:</0> ${kayikSayi(v, 1)}`; }
  if ((m = k.match(/^(.+) <0>Belirti:<\/0> (.+)$/)) && D.has(m[1]) && D.has(m[2])) return `${D.get(m[1])} <0>Symptom:</0> ${D.get(m[2])}`;
  if ((m = k.match(/^Kontrol # \/ #$/))) return 'Check # / #';
  if ((m = k.match(/^Nasıl yapılır\? (.+)$/)) && D.has(m[1])) return `How is it done? ${D.get(m[1])}`;
  if ((m = k.match(/^<0>([ABC])<\/0> (.+)$/)) && D.has(m[2])) return `<0>${m[1]}</0> ${D.get(m[2])}`;
  if ((m = k.match(/^([ABC]) noktasını ölç$/))) return `Measure point ${m[1]}`;
  if ((m = k.match(/^(.+) şeması, ölçüm noktaları A, B ve C$/)) && D.has(m[1])) return `Diagram: ${D.get(m[1])}, measuring points A, B and C`;
  if ((m = k.match(/^(O zaman belirti şu olurdu|Öyle olsaydı A’da) ?:? (.+?)( Ölçmediğin noktalar var\.)?$/))) {
    const son = m[3] ? ' There are points you have not measured.' : '';
    if (m[1][0] === 'O' && D.has(m[2])) return `The symptom would then be: ${D.get(m[2])}${son}`;
    const o = m[2].match(/^(\S+), B’de (\S+), C’de (\S+) okurdun\.$/);
    if (o) return `In that case you would read ${o[1]} at A, ${o[2]} at B and ${o[3]} at C.${son}`;
  }
  return null;
}

export function kural(k, D) {
  let m;
  if ((m = k.match(/^Doğrusu: (.*<0>.*)$/)) && D.has(m[1])) return `Correct answer: ${D.get(m[1])}`;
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
  // Şema ve ölçüm adları
  const ad = (x) => D.get(x), kucuk = (x) => (/^[A-Z]{2}/.test(x) ? x : x[0].toLowerCase() + x.slice(1));
  if ((m = k.match(/^(.+) sembolü$/)) && ad(m[1])) return `${ad(m[1])} symbol`;
  if ((m = k.match(/^(.+)\. Şemadaki kısa adı (<0>.+<\/0>)\.$/)) && ad(m[1])) return `${ad(m[1])}. Its short name in a diagram is ${m[2]}.`;
  if ((m = k.match(/^Şemada (<0>.+<\/0>) yazıyor\. Bu hangi eleman\?$/))) return `A diagram shows ${m[1]}. Which component is it?`;
  if ((m = k.match(/^(.+) şemada (<0>.+<\/0>) harfiyle gösterilir\. #, sıra numarasıdır\.$/)) && ad(m[1])) return `${/^[aeiou]/i.test(ad(m[1])) ? 'An' : 'A'} ${kucuk(ad(m[1]))} is shown with ${m[2]} in a diagram. # is its number in order.`;
  if ((m = k.match(/^(.+?)( ölçümü)?, #\. adım$/)) && ad(m[1])) return `${ad(m[1])}${m[2] ? ' measurement' : ''}, step #`;
  if ((m = k.match(/^(Tek diyot|Orta uçlu trafo|Köprü) ile (yarım|tam) dalga doğrultma devresi(?:, (pozitif|negatif) alternans)?(?:, iletimde: (.+))?$/))) return `${{ 'Tek diyot': 'Half-wave rectifier circuit with a single diode', 'Orta uçlu trafo': 'Full-wave rectifier circuit with a centre-tapped transformer', 'Köprü': 'Full-wave rectifier circuit with a bridge' }[m[1]]}${m[3] ? `, ${m[3] === 'pozitif' ? 'positive' : 'negative'} half cycle` : ''}${m[4] ? `, conducting: ${m[4] === 'yok' ? 'none' : m[4]}` : ''}`;
  if ((m = k.match(/^Osiloskop ekranı: (?:(Sinüs|Kare|Üçgen) dalga, dikey # kare, bir periyot # kare|DC çizgisi, ortadan # kare (yukarıda|aşağıda))(\. V\/div #, Time\/div #)$/))) return `Oscilloscope screen: ${m[1] ? `${{ Sinüs: 'sine', Kare: 'square', 'Üçgen': 'triangle' }[m[1]]} wave, # vertical squares, one period # squares` : `DC line, # squares ${m[2] === 'yukarıda' ? 'above' : 'below'} the centre`}${m[3]}`;
  if ((m = k.match(/^(.+)\. Giriş (\S+), çıkış (\S+)$/)) && ad(m[1])) { const g = (x) => ({ Giriş: 'Input', 'Çıkış': 'Output' }[x] || x); return `${ad(m[1])}. Input ${g(m[2])}, output ${g(m[3])}`; }
  if ((m = k.match(/^(.+), önden görünüş(?:\. Bacaklar: (.+))?$/))) return `${m[1]}, front view${m[2] ? `. Pins: ${m[2].replace(/Giriş/g, 'Input').replace(/Çıkış/g, 'Output')}` : ''}`;
  // Breadboardda devre kurma: "(R# ile R# seri) ile R# paralel"
  if ((m = k.match(/^<0>Devre çalışır ama şemadaki değil<\/0>Senin kurduğun: (.+)\. Şemadaki: (.+)\.$/))) return `<0>The circuit works but it is not the one in the diagram</0>You built: ${kurulu(m[1])}. The diagram: ${kurulu(m[2])}.`;
  if ((m = k.match(/^<0>Eksik parça<\/0>(.+) henüz takılmadı\.$/))) return `<0>Missing part</0>${m[1].replace(/ ve /g, ' and ')} not placed yet.`;
  if ((m = k.match(/^<0>(R#(?: ve R#)*) boşta<\/0>Üzerinden/))) return `<0>${m[1].replace(/ ve /g, ' and ')} not connected</0>No current flows through it. Connect both of its ends to the points in the diagram.`;
  // Ölçüm uyarıları: "… Probları <yer> değdir."
  if ((m = k.match(/^(<0>.+<\/0>.*?)Probları (.+) değdir\.$/)) && UYARI[m[1].trim()] && YER[m[2]]) return `${UYARI[m[1].trim()]}Touch the probes to ${YER[m[2]]}.`;
  // "Dirençleri topla: # + # =" gibi: başlık sözlükten, işlem aynen
  if ((m = k.match(/^([^:<]+): ([^\p{L}]*)$/u))) { const b = D.get(m[1] + ':') ?? (D.has(m[1]) ? D.get(m[1]) + ':' : null); if (b) return `${b} ${m[2]}`; }
  return kuralLojik(k, D) ?? kuralProg(k, D) ?? kuralProje(k, D);
}
