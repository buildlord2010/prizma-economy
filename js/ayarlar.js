// ====== HER ŞEYİ BURADAN DEĞİŞTİREBİLİRSİN ======
const PARA = ['🪙 Altın', '💚 Zümrüt', '🪨 Taş'];
const BASLANGIC = 1000, TUR_BONUSU = 100, KREDI = 500, FAIZ = 50;
const RENKLER = ['kırmızı', 'mavi', 'yeşil', 'beyaz', 'siyah'];
const SET_RENGI = ['#b4432c', '#2f6f73', '#c58a1d', '#6b4c9a', '#3d7a3a', '#2b5797'];
const EMOTE = ['😂', '😎', '😡', '😭', '🤑', '🔥'];

// Kareler. Sırayı değiştirmek için satırların yerini değiştir.
// sehir: [ad, fiyat, kira, set numarası]  |  diğerleri: ['tip']
// tipler: liman, ucak, gar, banka, kodes, kopru, mola
const ULKELER = [
  { ad: 'Aurelya', para: 0, kareler: [['basla'], ['Solmar',60,6,0], ['Verin',70,8,0], ['Kalyon',80,10,0], ['gar'], ['liman'], ['Orsa',120,14,1], ['Mirel',130,16,1], ['Tavra',140,18,1], ['banka'], ['ucak'], ['kodes'], ['gar'], ['kopru']] },
  { ad: 'Zümrane', para: 1, kareler: [['basla'], ['Yeşra',90,11,2], ['Nilüm',100,12,2], ['Sedef',110,13,2], ['gar'], ['ucak'], ['Korat',150,19,3], ['Elvan',160,21,3], ['Ruhan',180,24,3], ['banka'], ['liman'], ['kodes'], ['gar'], ['mola']] },
  { ad: 'Taşhan', para: 2, kareler: [['basla'], ['Oymak',100,12,4], ['Kireç',110,14,4], ['Mermer',120,15,4], ['gar'], ['liman'], ['Bazalt',200,28,5], ['Granit',210,30,5], ['Obsidyen',230,34,5], ['banka'], ['ucak'], ['kodes'], ['gar'], ['mola']] }
];

// Başkent setleri (5'li, ev dikilmez)
ULKELER.forEach((u, i) => [1,2,3,4,5].forEach(n => u.kareler.splice(n * 3, 0, ['Başkent ' + n, 260, 40, 6 + i, 'baskent'])));
const MOLA_IKON = ['☕','🌳','🏖️','⛲','🎡','🎪','🏕️','🍕','🍦','🎭','🏛️','🎨','📚','🎣','🌋','🏔️','🌸','🎮','🛝','🐈'];
