// ====== KURAL KİTAPÇIĞI (yazıları buradan değiştir) ======
const KITAPCIK = {
  'Amaç ve sıra': 'Elenmeyen son oyuncu kazanır. Sırası gelen 10’luk zar ile renk zarını atar. Siyah: hamle iptal. Beyaz: kart yok. Arka arkaya 3 aynı renk ya da sayı: kodes (3 tur).',
  '🏁 Başlangıç': 'Üzerinden geçince o ülkenin parasından tur bonusu alırsın.',
  'Şehir': 'Satın al, başkası gelirse kira öder. Set tamamsa kira 2 kat olur, ev dikilir. 4 evden sonra otel.',
  'Başkent': '5’li set, ev dikilmez. Tamamı kimdeyse o ülkenin vergileri ona gider.',
  '🚂 Gar': 'Satın alınır. Bilet parasını sadece trene binen öder.',
  '⚓ Liman': 'Ücretsiz başka limana gidersin ama 2 tur beklersin.',
  '✈️ Havalimanı': 'Ücret ödeyip anında başka havalimanına uçarsın.',
  '🏦 Banka': 'Kredi çekilir (en fazla 3), para bozdurulur. Elde çok dolaşan para değersizleşir. Borç her sıranda artar; sınırı aşınca ödeyemezsen 6 tur kodes ve 1 ihtar. 3 ihtar: elenirsin.',
  '🚔 Kodes': 'Kodesteyken oynayamazsın. Kareye normal gelirsen sadece ziyaretçisin.',
  '🌉 Köprü': 'Üstünden geçmek bile sayılır. Kişi sınırı dolarsa köprü çöker, herkes başlangıca döner.',
  '💰 Hazine / 🎯 Çark / 🛃 Gümrük': 'Hazine +100. Çark +100 ya da -100. Gümrük -75.',
  '☕ Mola': 'Hiçbir şey olmaz.',
  'Kartlar': 'Kırmızı: çoğu kötü, iyisi çok iyi. Mavi: dengeli. Yeşil: çoğu iyi, kötüsü çok kötü. 3 kapalı karttan birini seçersin.',
  'Kart etkileri': 'Para kazan/kaybet, ileri/geri yürü, herkesten al/herkese öde, bekle, vergi (ev başı; otel 5 kat), deprem (bina yıkılır), bedava ev.',
  'Saklanan kartlar': 'En fazla 3; dolunca birini feda edersin. Kira kalkanı, vergi muafiyeti, acil kasa, pusula (5 adım), özel jet.'
};
document.getElementById('kitapAc').onclick = () => {
  const k = document.getElementById('kitap');
  k.hidden = !k.hidden;
  k.innerHTML = Object.entries(KITAPCIK).map(([b, y]) => `<details><summary>${b}</summary>${y}</details>`).join('');
};
