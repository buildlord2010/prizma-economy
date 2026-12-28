// ====== ONLINE BAĞLANTI (PeerJS) ======
// Odayı kuran "kurucu": oyunu o hesaplar, herkese son durumu yollar.
const ON_EK = 'prizma-eco-';
let odaKodu = '', durum, ben = 0;
const baglantilar = [];   // baglantilar[oyuncu no]
const uyar = t => $('uyari').textContent = t;
let botSayaci;
const ekDugme = (yazi, is) => { const b = document.createElement('button'); b.textContent = yazi; b.onclick = is; $('secim').append(b); };
function botEkle() { if (durum.oyuncular.length >= 8) return; durum.oyuncular.push({ ...yeniOyuncu('Bot ' + durum.oyuncular.length), bot: true, ...rastgeleProfil() }); yayinla(); }
function davet() { const link = location.href.split('#')[0] + '#' + odaKodu; navigator.clipboard.writeText(link).then(() => alert('Link kopyalandı'), () => prompt('Linki kopyala', link)); }

function yayinla() {
  baglantilar.forEach((b, i) => b && b.open && b.send({ durum, ben: i }));
  goster(durum, 0, is => islem(0, is));
  if (!durum.basladi) { ekDugme('🤖 Bot ekle', botEkle); ekDugme('🔗 Davet et', davet); }
  clearTimeout(botSayaci);
  if (durum.basladi && durum.asama !== 'bitti' && durum.oyuncular[durum.sira].bot) botSayaci = setTimeout(() => {
    const s = secenekler(durum);
    islem(durum.sira, (s.find(x => x[0] === 'al') || s.find(x => x[0] === 'bitir') || s[0])[0]);
  }, 3800); // yürüme animasyonu bitsin
}

// Oyuncuyu maçtan çıkarır
function ayril(no) {
  if (durum.oyuncular[no].cikti || durum.asama === 'bitti') return;
  ele(durum, no);
  const kalan = durum.oyuncular.filter(o => !o.cikti);
  if (durum.sira === no) siradaki(durum);
  else if (kalan.length < 2) { durum.asama = 'bitti'; durum.mesaj = `Kazanan: ${kalan[0]?.ad}`; }
}

// Kurucu gelen isteği kontrol edip uygular
function islem(kim, is) {
  if (typeof is !== 'string') return;
  if (is === 'terk') { if (durum.basladi) ayril(kim); } else if (is.startsWith('tk:')) { takasIslem(durum, kim, is); } else if (is.startsWith('emote:')) {
    const o = durum.oyuncular[kim];
    o.emote = EMOTE[is.split(':')[1]] || '';
    setTimeout(() => { o.emote = ''; yayinla(); }, 3000);
  } else {
    const yetkili = durum.basladi ? kim === durum.sira : kim === 0;
    if (!yetkili || !secenekler(durum).some(s => s[0] === is)) return;
    uygula(durum, is);
  }
  yayinla();
}

$('kur').onclick = () => {
  const ad = ben_adi; if (!ad) return uyar('Önce adını yaz.');
  odaKodu = Math.random().toString(36).slice(2, 7);
  uyar('Oda kuruluyor…');
  const peer = new Peer(ON_EK + odaKodu, { config: PEER_CONFIG });
  peer.on('open', () => { durum = yeniDurum(secili); durum.oyuncular.push({ ...yeniOyuncu(ad), ...profil }); yayinla(); });
  peer.on('error', e => uyar('Bağlantı hatası: ' + e.type));
  peer.on('connection', bag => {
    let no = -1;
    bag.on('data', v => {
      if (no < 0) {   // ilk mesaj: katılma isteği
        if (durum.basladi || durum.oyuncular.length >= 8) {
          bag.send({ error: durum.basladi ? 'started' : 'full' });
          return bag.close();
        }
        no = durum.oyuncular.push({ ...yeniOyuncu(temiz(v.ad) || 'Oyuncu'), ...temizProfil(v.profil) }) - 1;
        baglantilar[no] = bag; yayinla();
      } else islem(no, v.is);
    });
    bag.on('close', () => {
      if (no < 0) return;
      baglantilar[no] = null;
      if (durum.basladi) ayril(no); else ele(durum, no);
      yayinla();
    });
  });
};

$('katil').onclick = () => {
  const ad = ben_adi, kod = $('kod').value.trim().toLowerCase();
  if (!ad || !kod) return uyar('Adını ve oda kodunu yaz.');
  uyar('Bağlanılıyor…');
  const peer = new Peer(undefined, { config: PEER_CONFIG });
  let joined = false, finished = false, bag, zamanAsimi;
  const basarisiz = mesaj => {
    if (finished) return;
    finished = true;
    clearTimeout(zamanAsimi);
    uyar(mesaj);
    peer.destroy();
  };
  peer.on('error', e => {
    if (!joined) basarisiz('Bağlanamadı: ' + e.type);
    else uyar('Bağlantı hatası: ' + e.type);
  });
  peer.on('open', () => {
    bag = peer.connect(ON_EK + kod);
    zamanAsimi = setTimeout(() => basarisiz('Oda yanıt vermedi. Oda kodunu ve kurucunun bağlantısını kontrol et.'), 30000);
    bag.on('error', e => basarisiz('Odaya bağlanılamadı: ' + e.type));
    bag.on('open', () => bag.send({ ad, profil }));
    bag.on('data', v => {
      if (v.error) {
        const mesaj = { started: 'Bu odada oyun başlamış.', full: 'Oda dolu.' }[v.error] || 'Kurucu katılma isteğini reddetti.';
        return basarisiz(mesaj);
      }
      joined = true; finished = true; clearTimeout(zamanAsimi);
      odaKodu = kod; durum = v.durum; ben = v.ben;
      goster(durum, ben, is => bag.send({ is }));
    });
    bag.on('close', () => {
      if (!joined) return basarisiz('Odaya bağlantı kurulamadı. Oda kodunu ve kurucunun bağlantısını kontrol et.');
      $('ust').textContent = 'Kurucuyla bağlantı koptu.';
      peer.destroy();
    });
  });
};
