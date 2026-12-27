// ====== KARTLAR: renk başına 40 anlık + 10 saklanabilir ======
// [tip, miktar, yazı] satırlarını değiştir ya da ekle. Deste bu listeyi tekrar eder.
const ANLIK = {
  'kırmızı': [['para',-60,'Fatura'],['para',-90,'Fırtına zararı'],['adim',-3,'Yol kapalı'],['herkese',30,'Ziyafet'],['vergi',25,'Emlak vergisi'],['bekle',1,'Gümrükte takıldın'],['para',500,'Büyük ikramiye'],['yikim',0,'Deprem'],['herkesten',120,'Doğum günü']],
  'mavi': [['para',80,'Küçük kazanç'],['para',-80,'Tamir'],['adim',3,'Kısayol'],['adim',-3,'Yanlış sokak'],['herkesten',30,'Aidat topla'],['herkese',30,'Aidat öde'],['vergi',20,'Vergi'],['insaat',0,'Bedava ev']],
  'yeşil': [['para',70,'Hasat'],['para',120,'Miras'],['adim',4,'Rüzgâr arkanda'],['herkesten',40,'Festival'],['insaat',0,'Bedava ev'],['para',-400,'Soygun'],['bekle',3,'Karantina'],['vergi',80,'Ağır vergi']]
};
const SAKLI = [['kalkan',0,'Kira kalkanı'],['muaf',0,'Vergi muafiyeti'],['nakit',200,'Acil kasa +200'],['yuru',5,'Pusula: 5 adım'],['ucus',0,'Özel jet']];
const kartCek = renk => {
  const l = sayi(50) < 10 ? SAKLI : ANLIK[renk];
  const [tip, v, yazi] = l[sayi(l.length)];
  return { tip, v, yazi, sakli: l === SAKLI };
};
