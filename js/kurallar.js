// ====== OYUN KURALLARI (ekrandan ve internetten bağımsız) ======
const sayi = n => Math.floor(Math.random() * n);
const ADLAR = { hazine:'💰 Hazine', cark:'🎯 Çarkıfelek', gumruk:'🛃 Gümrük', basla:'🏁 Başlangıç', liman:'⚓ Liman', ucak:'✈️ Havalimanı', gar:'🚂 Gar', banka:'🏦 Banka', kodes:'🚔 Kodes', kopru:'🌉 Köprü', mola:'☕ Mola' };

// Hazır haritayı nesne biçimine çevirir (editör de bunu kullanır)
const hazirHarita = () => ({ ad:'Örnek', yapan:'Prizma', gorsel:'', kapali:[], ulkeler: ULKELER.map(u => ({ ad:u.ad, para:u.para,
  kareler: u.kareler.map(k => k.length > 1 ? { tip:k[4] || 'sehir', ad:k[0], fiyat:k[1], kira:k[2], set:k[3] } : { tip:k[0], ad:ADLAR[k[0]], fiyat:150, kira:25 }) })) });
function yeniDurum(h = hazirHarita()) {
  return { oyuncular: [], sira: 0, basladi: false, asama: 'zar', mesaj: 'Oyuncular bekleniyor', gorsel: h.gorsel, kapali: h.kapali,
    ulkeler: h.ulkeler.map(u => ({ ad:u.ad, gorsel:u.gorsel || '', para:+u.para, kareler: u.kareler.map(k => ({ ...k, fiyat:+k.fiyat, kira:+k.kira, sahip:null, ev:0 })) })) };
}
const mulk = k => ['sehir','baskent','gar'].includes(k.tip);
const yeniOyuncu = ad => ({ ad, ulke:0, yer:0, para:[BASLANGIC,BASLANGIC,BASLANGIC], borc:0, bekle:0, ihtar:0, esik:1000, kartlar:[], gecmis:[], cikti:false, emote:'' });

const tamSet = (u, k) => u.kareler.filter(x => x.tip === k.tip && x.set === k.set).every(x => x.sahip === k.sahip);
const kiraHesapla = (u, k) => k.tip === 'gar' ? k.kira : k.ev === 5 ? k.kira * 12 : k.ev ? k.kira * (1 + 2 * k.ev) : k.kira * (tamSet(u, k) ? 2 : 1);

// Sıradaki oyuncunun yapabilecekleri: [kimlik, yazı]
function secenekler(d) {
  if (!d.basladi) return d.oyuncular.length > 1 ? [['basla', 'Oyunu başlat']] : [];
  if (d.asama === 'bitti') return [];
  const p = d.oyuncular[d.sira], u = d.ulkeler[p.ulke], k = u.kareler[p.yer], c = u.para;
  const s = [];
  if (d.asama === 'zar') {
    s.push(['zar', '🎲 Zar at']);
    p.kartlar.forEach((x, i) => s.push(['kullan:' + i, 'Kart kullan: ' + x.yazi]));
    if (p.ucus) d.ulkeler.forEach((x, i) => { if (i !== p.ulke) s.push(['uc:' + i, 'Jetle ' + x.ad]); });
    u.kareler.forEach((x, i) => {
      if (x.tip === 'sehir' && x.sahip === d.sira && x.ev < 5 && tamSet(u, x) && p.para[c] >= x.fiyat / 2)
        s.push(['ev:' + i, `${x.ad}: ${x.ev === 4 ? 'otel' : 'ev'} dik (${x.fiyat / 2})`]);
    });
    if (p.borc && p.para[0] >= p.borc) s.push(['ode', `Borcu öde (${p.borc})`]);
    return s;
  }
  if (d.asama === 'kart') return [0,1,2].map(i => ['cek:' + i, `🂠 ${d.renk} kart ${i + 1}`]);
  if (d.asama === 'feda') return p.kartlar.map((x, i) => ['feda:' + i, 'Feda et: ' + x.yazi]);
  // asama === 'kare'
  if (mulk(k) && k.sahip === null && p.para[c] >= k.fiyat) s.push(['al', `Satın al (${k.fiyat})`]);
  if (k.tip === 'banka') {
    if (p.borc < KREDI * 3) s.push(['kredi', `Kredi çek (${KREDI} Altın)`]);
    PARA.forEach((ad, i) => { if (i !== c && p.para[c] >= 100) s.push(['boz:' + i, `100 ${PARA[c]} → ${kur(d, c, i)} ${ad}`]); });
  }
  d.ulkeler.forEach((hedef, i) => {
    if (i !== p.ulke && (k.tip === 'liman' || (k.tip === 'ucak' && p.para[c] >= +(k.ucret ?? 100))) && hedef.kareler.some(x => x.tip === k.tip))
      s.push(['git:' + i, `${hedef.ad} ülkesine git ${k.tip === 'liman' ? '(2 tur bekle)' : `(${k.ucret ?? 100})`}`]);
  });
  if (k.tip === 'gar' && (k.sahip === null || k.sahip === d.sira || p.para[c] >= k.kira))
    u.kareler.forEach((x, i) => { if (x.tip === 'gar' && i !== p.yer) s.push(['tren:' + i, `Trene bin (${i + 1}. kare)`]); });
  s.push(['bitir', 'Turu bitir']);
  return s;
}
// Bir para elde ne kadar çoksa o kadar değersizdir
function kur(d, a, b) {
  const toplam = i => Math.max(1, d.oyuncular.reduce((t, o) => t + (o.cikti ? 0 : o.para[i]), 0));
  return Math.round(100 * toplam(b) / toplam(a));
}

// Seçilen işlemi uygular
function uygula(d, secim) {
  const [is, n] = secim.split(':'), p = d.oyuncular[d.sira];
  if (is === 'basla') { d.basladi = true; d.mesaj = 'Oyun başladı'; return; }
  const u = d.ulkeler[p.ulke], k = u.kareler[p.yer], c = u.para;
  if (is === 'zar') return zarAt(d, p);
  if (is === 'cek') {
    const x = kartCek(d.renk); d.mesaj = `${p.ad}: ${x.yazi} ${x.v || ''}`; d.asama = 'kare';
    if (!x.sakli) return etki(d, p, x);
    if (p.kartlar.length < 3) p.kartlar.push(x); else { d.yeni = x; d.asama = 'feda'; }
    return;
  }
  if (is === 'feda') { p.kartlar[n] = d.yeni; d.asama = 'kare'; return; }
  if (is === 'kullan') {
    const [x] = p.kartlar.splice(n, 1);
    if (x.tip === 'nakit') p.para[c] += x.v;
    else if (x.tip === 'yuru') { ilerle(d, p, x.v); d.asama = 'kare'; if (p.cikti) siradaki(d); }
    else p[x.tip] = true;
    return;
  }
  if (is === 'uc') { d.gecis = { n: (d.gecis?.n || 0) + 1, no: d.sira, tip: 'ucak', ulke: +n }; p.ucus = false; p.ulke = +n; p.yer = 0; return; }
  if (is === 'ev') { const x = u.kareler[n]; p.para[c] -= x.fiyat / 2; x.ev++; return; }
  if (is === 'ode') { p.para[0] -= p.borc; p.borc = 0; return; }
  if (is === 'al') { p.para[c] -= k.fiyat; k.sahip = d.sira; d.mesaj = `${p.ad}, ${k.ad} aldı`; return; }
  if (is === 'kredi') { p.borc += KREDI; p.para[0] += KREDI; return; }
  if (is === 'boz') { p.para[n] += kur(d, c, +n); p.para[c] -= 100; return; }
  if (is === 'git') {
    if (k.tip === 'ucak') p.para[c] -= +(k.ucret ?? 100); else p.bekle = 2;
    d.gecis = { n: (d.gecis?.n || 0) + 1, no: d.sira, tip: k.tip, ulke: +n };
    p.ulke = +n; p.yer = d.ulkeler[n].kareler.findIndex(x => x.tip === k.tip);
  }
  if (is === 'tren') {
    if (k.sahip !== null && k.sahip !== d.sira) { p.para[c] -= k.kira; d.oyuncular[k.sahip].para[c] += k.kira; }
    p.yer = +n;
  }
  siradaki(d);
}

function zarAt(d, p) {
  const adim = 1 + sayi(10), renk = RENKLER[sayi(5)];
  d.zar = [adim, renk]; d.atis = (d.atis || 0) + 1;
  p.gecmis = [...p.gecmis, [adim, renk]].slice(-3);
  if (p.gecmis.length === 3 && [0, 1].some(i => p.gecmis.every(z => z[i] === p.gecmis[0][i]))) {
    p.gecmis = []; p.bekle = 3;
    p.yer = d.ulkeler[p.ulke].kareler.findIndex(x => x.tip === 'kodes');
    d.mesaj = `${p.ad} kodese girdi`; return siradaki(d);
  }
  d.renk = renk;
  if (renk === 'siyah') { d.mesaj = `${p.ad}: siyah zar, hamle yok`; return siradaki(d); }
  d.mesaj = `${p.ad}: ${adim} adım, ${renk}`;
  ilerle(d, p, adim);
  if (p.cikti) return siradaki(d);
  d.asama = ANLIK[renk] && !d.kapali.includes(renk) ? 'kart' : 'kare';
}

// Anlık kartın etkisi
function etki(d, p, { tip, v }) {
  const c = d.ulkeler[p.ulke].para, no = d.sira;
  const ode = (a, b, t, pc = c) => { const m = Math.min(t, a.para[pc]); a.para[pc] -= m; if (b) b.para[pc] += m; };
  const digerleri = d.oyuncular.filter(o => o !== p && !o.cikti);
  const benim = d.ulkeler.flatMap(u => u.kareler).filter(k => k.sahip === no && k.tip === 'sehir');
  if (tip === 'para') { if (v > 0) p.para[c] += v; else ode(p, null, -v); }
  if (tip === 'herkesten') digerleri.forEach(o => ode(o, p, v));
  if (tip === 'herkese') digerleri.forEach(o => ode(p, o, v));
  if (tip === 'bekle') p.bekle += v;
  if (tip === 'yikim') { const k = benim.find(k => k.ev); if (k) k.ev--; }
  if (tip === 'insaat') { const k = benim.find(k => k.ev < 4); if (k) k.ev++; }
  if (tip === 'adim') { ilerle(d, p, v); if (p.cikti) siradaki(d); }
  if (tip === 'vergi') {
    if (p.muaf) { p.muaf = false; return; }
    d.ulkeler.forEach(u => {   // vergi o ülkenin başkent setinin sahibine gider
      const b = u.kareler.filter(k => k.tip === 'baskent');
      const sahip = b.length && b[0].sahip !== null && b.every(k => k.sahip === b[0].sahip) ? d.oyuncular[b[0].sahip] : null;
      const tutar = u.kareler.filter(k => k.sahip === no).reduce((t, k) => t + (k.ev === 5 ? 5 : k.ev) * v, 0);
      if (sahip !== p) ode(p, sahip, tutar, u.para);
    });
  }
}

// Piyon kare kare yürür; köprüden geçmek bile etkiler
function ilerle(d, p, adim) {
  const u = d.ulkeler[p.ulke], boy = u.kareler.length, c = u.para, yon = Math.sign(adim);
  d.yuru = { n: (d.yuru?.n || 0) + 1, no: d.oyuncular.indexOf(p), once: d.oyuncular.map(o => [o.ulke, o.yer]), yol: [] };
  for (let i = 0; i < Math.abs(adim); i++) {
    p.yer = (p.yer + yon + boy) % boy;
    d.yuru.yol.push(p.yer);
    if (yon > 0 && p.yer === 0) p.para[c] += TUR_BONUSU;
    const g = u.kareler[p.yer];
    if (g.tip === 'kopru') {
      const ustte = d.oyuncular.filter(o => !o.cikti && o.ulke === p.ulke && o.yer === p.yer);
      if (ustte.length >= (+g.sinir || 3)) { ustte.forEach(o => o.yer = 0); d.mesaj += ' | Köprü çöktü!'; return; }
    }
  }
  const k = u.kareler[p.yer];
  if ((k.tip === 'sehir' || k.tip === 'baskent') && k.sahip !== null && k.sahip !== d.sira) {
    if (p.kalkan) { p.kalkan = false; return; }
    const kira = kiraHesapla(u, k), odenen = Math.min(kira, p.para[c]);
    p.para[c] -= odenen; d.oyuncular[k.sahip].para[c] += odenen;
    d.mesaj += ` | Kira: ${odenen}`;
    if (odenen < kira) ele(d, d.sira);
  }
  if (k.tip === 'hazine') p.para[c] += 100;
  if (k.tip === 'cark') p.para[c] = Math.max(0, p.para[c] + (sayi(2) ? 100 : -100));
  if (k.tip === 'gumruk') p.para[c] = Math.max(0, p.para[c] - 75);
}

function ele(d, no) {
  d.oyuncular[no].cikti = true;
  if (d.takas && (d.takas.a === no || d.takas.b === no)) d.takas = null;
  d.ulkeler.forEach(u => u.kareler.forEach(k => { if (k.sahip === no) { k.sahip = null; k.ev = 0; } }));
}

function siradaki(d) {
  d.asama = 'zar';
  for (;;) {
    const kalan = d.oyuncular.filter(o => !o.cikti);
    if (kalan.length < 2) { d.asama = 'bitti'; d.mesaj = `Kazanan: ${kalan[0]?.ad}`; return; }
    d.sira = (d.sira + 1) % d.oyuncular.length;
    const p = d.oyuncular[d.sira];
    if (p.cikti) continue;
    if (p.borc) p.borc += FAIZ;
    if (p.borc >= p.esik) {
      if (p.para[0] >= p.borc) { p.para[0] -= p.borc; p.borc = 0; p.esik = 1000; }
      else { p.ihtar++; p.esik = p.borc + 500; p.bekle = 6; if (p.ihtar >= 3) { ele(d, d.sira); continue; } }
    }
    if (p.bekle) { p.bekle--; continue; }
    return;
  }
}
