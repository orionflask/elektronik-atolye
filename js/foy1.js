// 1. öğrenme birimi föyü (satır yapısı foy.js içinde anlatılıyor)
import { pic } from './topics-solder.js';
import { room, sign } from './topics-isg.js';
import { aid } from './topics-acil.js';
import { who } from './topics-kkd.js';

const list = (n, s, how, fig, items) => [n, 'K', 1, s, how, fig, items];
const see = (n, s, how, fig, opts, bad, ok = 1) => [n, 'G', ok, s, how, fig, opts, { bad }];
// Levhalar yan yana
const signs = (l) => { const s = l.length > 3 ? 0.5 : 0.88, g = l.length > 3 ? 63 : 106; return () => pic(320, 118, l.map((k, i) => `<g transform="translate(${160 - (l.length * g) / 2 + i * g} ${59 - 60 * s}) scale(${s})">${sign(k).replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '')}</g>`).join(''), 'Aranacak güvenlik levhaları'); };

export const UYG1 = {
  1: {
    title: 'Atölye Güvenlik Turu', short: 'Tüpü, çıkışı, şalteri bul; donanımını seç',
    amac: 'Kendi atölyeni gezip güvenlik araçlarının yerini öğrenmek ve işe uygun donanımı seçmek.',
    malzeme: ['İş gözlüğü', 'Önlük'],
    warn: 'Yalnız <b class="in">bak</b>, hiçbir şeyi çalıştırma. Bir şey eksikse öğretmenine söyle. O maddeyi eksik <b class="in">giderilince</b> işaretle.',
    start: 'Tura başla', tab: 'Tur', inputs: [], why: '',
    rows: () => [
      list('Yangın tüpü', 'Yangın tüpü', 'Yangın tüpünü bul. Pimine dokunma.', signs(['tup']), ['Yerini öğrendim', 'Önü boş, kolay alınır', 'Pimi ve mührü yerinde', 'Göstergesi varsa ibresi yeşilde', 'Kontrol tarihi geçmemiş']),
      list('Acil çıkış', 'Acil çıkış', 'Kapıdan toplanma alanına kadar yolu izle.', signs(['cik']), ['Çıkış levhası görünüyor', 'Kapının önü boş', 'Kapı kilitli değil', 'Toplanma alanını biliyorum']),
      list('İlk yardım dolabı', 'İlk yardım', 'İlk yardım dolabını bul, içine öğretmeninle bak.', signs(['ilk']), ['Yerini öğrendim', 'Temiz bez ve sargı var', 'Malzemelerin tarihi geçmemiş', 'Okulda OED var mı, sordum']),
      list('Ana şalter', 'Ana şalter', 'Panonun yerini öğren. <b>Kapağını açma.</b>', signs(['elk']), ['Yerini öğrendim', 'Üzerinde uyarı levhası var', 'Kapağı kapalı', 'Önü boş']),
      list('Levhalar', 'Levhalar', 'Atölyede her türden bir levha bul.', signs(['elk', 'gir', 'goz', 'cik', 'tup']), ['Sarı üçgen: uyarı', 'Kırmızı daire: yasak', 'Mavi daire: emir', 'Yeşil dikdörtgen: acil', 'Kırmızı dikdörtgen: yangın']),
      list('Masam', 'Masam', 'Çalışacağın masaya bak.', () => room([]), ['Kabloların yalıtkanı sağlam', 'Masa ve yer kuru', 'Geçiş yolunda kablo yok', 'Havya standında duruyor']),
      see('Tehlikeyi bul', 'Tehlike', 'Bu atölyede yanlış olan nedir?', () => room(['cikis']), ['Acil çıkışın önü kapalı', 'Pano kapağı açık', 'Yer ıslak'], 'Yeniden bak: yeşil levhanın altındaki kapıya.'),
      list('Donanımını tak', 'Donanım', 'Önlüğünü ve gözlüğünü tak, arkadaşın kontrol etsin.', () => who(['goz', 'onluk']), ['Önlüğüm ilikli', 'Gözlüğüm temiz, çatlak yok', 'Saçım toplu', 'Yüzük ve kolye takmıyorum']),
      see('Lehim için donanım', 'Lehim', 'Lehim yapacaksın. Hangisini takarsın?', () => who([]), ['Gözlük, önlük, eldiven', 'Gözlük, önlük, maske', 'Baret, önlük, yelek'], 'Lehimde eldiven takılmaz, sıcakta erir. Gözlük, önlük ve maske seç.', 2),
      see('Delme için donanım', 'Delme', 'Matkapla delik açacaksın. Hangisini <b>takmazsın</b>?', () => who(['goz', 'kulak', 'onluk']), ['Gözlük', 'Kulaklık', 'Eldiven'], 'Dönen uca dolanan şeyi düşün: eldiven.', 3),
      see('Kaza anı', 'Kaza', 'Arkadaşını elektrik çarpıyor. İlk ne yaparsın?', () => aid(0), ['Elinden çekerim', 'Enerjiyi keserim', 'Su dökerim'], 'Dokunursan sen de çarpılırsın. Önce enerji kesilir.', 2),
    ],
    extra: () => '',
    learn: 'Yangın tüpünün, çıkışın ve ana şalterin yerini artık aramadan bulursun. Kaza anında kazandıran budur.',
    after: 'Gözünü kapat: tüp, çıkış, şalter ve ilk yardım dolabı nerede? Parmağınla göster, arkadaşın kontrol etsin.',
  },
};
