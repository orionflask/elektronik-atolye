// Şemalı ve resimli test sorularının çizimleri (6. öğrenme birimi). İlk şık doğru cevaptır.
import { RES_DEFS, svg, zigH } from './topics-b6.js';
import { resAt } from './topics-ohm.js';
import { figNode, figLoop } from './topics-kir.js';
import { meter } from './topics-meter.js';
import { lcr } from './topics-lcr.js';
import { fig } from './topics-measure.js';

const res = (v) => () => `<svg viewBox="0 0 310 90" role="img" aria-label="Renk bantlı direnç"><defs>${RES_DEFS}</defs><path d="M20 45H290" stroke="#8a9299" stroke-width="6"/>${resAt(v, 155, 45, 190)}</svg>`;
const dev = (body, h, name) => () => `<svg viewBox="0 0 240 ${h}" style="max-width:190px" role="img" aria-label="${name}">${body}</svg>`;

export const QF = [
  { t: 'direnc-turleri', q: 'Bu sembol hangi elemanındır?', f: () => svg('0 0 200 96', `<path d="M20 58H70M130 58H180"/><path d="${zigH(70, 58)}"/><circle cx="100" cy="58" r="34"/><path d="M50 6L70 24M70 13V24H59M72 2L90 18M90 7V18H79"/>`, ' style="max-width:230px" role="img" aria-label="Daire içinde direnç, dışarıdan gelen iki ok"'), a: ['LDR', 'Potansiyometre', 'Sabit direnç', 'Trimpot'], e: 'Dışarıdan gelen oklar ışığı gösterir. LDR ışığa duyarlı dirençtir.' },
  { t: 'renk-kodu', q: 'Bu direncin değeri nedir?', f: res(2200), a: ['2,2 kΩ', '220 Ω', '22 kΩ', '222 Ω'], e: 'Kırmızı 2, kırmızı 2, kırmızı × 100 → 22 × 100 = 2200 Ω = 2,2 kΩ.' },
  { t: 'renk-kodu', q: 'Bu direncin değeri nedir?', f: res(470), a: ['470 Ω', '47 Ω', '4,7 kΩ', '471 Ω'], e: 'Sarı 4, mor 7, kahverengi × 10 → 47 × 10 = 470 Ω.' },
  { t: 'seri-paralel', q: 'Kaynağın gördüğü eşdeğer direnç kaçtır?', f: () => fig({ kind: 'seri', E: 12, r: [1, 3] }), a: ['4 kΩ', '3 kΩ', '2 kΩ', '750 Ω'], e: 'Seri bağlı: 1 + 3 = 4 kΩ.' },
  { t: 'seri-paralel', q: 'Kaynağın gördüğü eşdeğer direnç kaçtır?', f: () => fig({ kind: 'par', E: 12, r: [6, 3], at: 'I' }), a: ['2 kΩ', '9 kΩ', '3 kΩ', '4,5 kΩ'], e: 'Paralel bağlı: (6 × 3) / (6 + 3) = 2 kΩ.' },
  { t: 'ohm', q: 'R1 üzerindeki gerilim 6 V ölçüldü. Devreden geçen akım kaçtır?', f: () => fig({ kind: 'seri', E: 9, r: [2, 1] }), a: ['3 mA', '12 mA', '6 mA', '1,5 mA'], e: 'I = V / R = 6 V / 2 kΩ = 3 mA. Seri devrede akım her yerde aynıdır.' },
  { t: 'kirchhoff', q: 'Soru işareti olan akım kaçtır?', f: () => figNode({ in: [7], out: [3, null], u: 'A' }), a: ['4 A', '10 A', '3 A', '7 A'], e: 'Akımlar Yasası: giren = çıkan. 7 − 3 = 4 A.' },
  { t: 'kirchhoff', q: 'Soru işareti olan gerilim kaçtır?', f: () => figLoop({ V: 12, v: [7, null] }), a: ['5 V', '19 V', '7 V', '12 V'], e: 'Gerilimler Yasası: 12 − 7 = 5 V.' },
  { t: 'multimetre', q: 'Multimetre bu konumda. Ne ölçülür?', f: dev(meter({ dial: 'ohm', com: true, red: 'v' }), 318, 'Multimetre, seçici Ω konumunda'), a: ['Direnç', 'Doğru gerilim', 'Akım', 'Alternatif gerilim'], e: 'Ω kademesi direnç ölçer. Devrenin enerjisi kesik olmalıdır.' },
  { t: 'multimetre', q: 'Pilin gerilimi ölçülecek. Buradaki hata nedir?', f: dev(meter({ dial: 'dcv', com: true, red: 'a10' }), 318, 'Multimetre, seçici DCV konumunda, kırmızı prob 10A soketinde'), a: ['Kırmızı prob 10A soketinde', 'Kademe yanlış', 'Siyah prob yanlış sokette', 'Hata yok'], e: 'Kırmızı prob VΩmA soketinde olmalı. 10A soketindeyken pile değerse kısa devre olur.' },
  { t: 'lcr', q: 'LCR metrenin soketine hangi eleman takılı?', f: dev(lcr({ mode: 'C', read: '97.8', unit: 'nF' }), 290, 'LCR metre, C seçili, 97,8 nF gösteriyor'), a: ['Kondansatör', 'Bobin', 'Direnç', 'Diyot'], e: 'C seçili ve birim nF. Farad, kapasitenin birimidir.' },
  { t: 'devre-olcme', q: 'Multimetre burada neyi ölçer?', f: () => fig({ kind: 'seri', E: 9, r: [1, 2], at: 'I', open: true, meter: true }), a: ['Devre akımını', 'R2\'nin gerilimini', 'R1\'in direncini', 'Kaynağın gerilimini'], e: 'Multimetre devreye seri girmiş. Bütün akım içinden geçer.' },
  { t: 'devre-olcme', q: 'Ölçülen değerler şemada. Arıza nerede?', f: () => fig({ kind: 'seri', E: 9, r: [1, 2], vals: { E: 9, v: [0, 9], i: 0 } }), a: ['R2 kopuk', 'R1 kısa devre', 'Arıza yok', 'Kaynak gerilim vermiyor'], e: 'Akım 0 ve bütün gerilim R2\'nin uçlarında. R1 kısa devre olsaydı akım geçerdi.' },
];
