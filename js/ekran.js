// ====== EKRANI ÇİZME ======
const $ = id => document.getElementById(id);
const temiz = s => String(s).replace(/[<>&"']/g, '').slice(0, 12);
const PARA_RESIM = ['images/altin.png','images/zumrut.png','images/tas.png'];
let oyunD;
const piyon = i => `<span data-oyuncu="${i}">${avatar(oyunD.oyuncular[i])}</span>`;
const bina = k => k.ev === 5 ? '<img class="bina otel" src="images/otel.png">' : '<img class="bina" src="images/ev.png">'.repeat(k.ev || 0);
// Özel karelerin renkleri (tapu setleri otomatik renk alır)
const OZEL_RENK = { basla:'#ffffff', liman:'#0ea5e9', ucak:'#a5b4fc', gar:'#57534e', banka:'#ca8a04', kodes:'#111827', kopru:'#92400e', hazine:'#facc15', cark:'#ec4899', gumruk:'#64748b', mola:'#a3e635' };
// Her ülkedeki her sete bambaşka bir renk verir
function renkBul(ulkeler) {
  const setler = [...new Set(ulkeler.flatMap((u, i) => u.kareler.filter(k => k.tip === 'sehir' || k.tip === 'baskent').map(k => i + ':' + +k.set)))];
  return (i, k) => OZEL_RENK[k.tip] || `hsl(${Math.round(setler.indexOf(i + ':' + +k.set) * 137.5) % 360} 75% 45%)`;
}
let gorunen = 0, eskiYerler = [], sonAtis = 0;

// Sınıfsız her düğmeye Bootstrap görünümü ver
new MutationObserver(() => document.querySelectorAll('button:not([class])').forEach(b => b.className = 'btn btn-warning m-1'))
  .observe(document.body, { childList: true, subtree: true });

const dugme = (kutu, yazi, tikla, sinif) => {
  const b = document.createElement('button');
  if (sinif) b.className = sinif;
  b.textContent = yazi; b.onclick = tikla; $(kutu).append(b);
};
// Yatay dikdörtgen tahtada i. karenin yeri (g: sütun, y: satır sayısı)
const konum = (i, g, y) => {
  if (i < g - 1) return `1/${i + 1}`;
  i -= g - 1; if (i < y - 1) return `${i + 1}/${g}`;
  i -= y - 1; if (i < g - 1) return `${y}/${g - i}`;
  return `${y - (i - g + 1)}/1`;
};

function ciz(d, ben, gonder) {
  oyunD = d;
  $('giris').hidden = true; $('oyun').hidden = false;
  // Biri yer değiştirince onun ülkesini göster
  d.oyuncular.forEach((o, i) => { const y = o.ulke + ':' + o.yer; if (eskiYerler[i] && eskiYerler[i] !== y) gorunen = o.ulke; eskiYerler[i] = y; });
  const ciziliyor = () => ciz(d, ben, gonder);
  const u = d.ulkeler[gorunen] || d.ulkeler[0], p = d.oyuncular[ben];
  const renk = renkBul(d.ulkeler), ui = d.ulkeler.indexOf(u);

  $('ust').innerHTML = `Oda kodu: <b>${odaKodu}</b> | ${u.ad} (${PARA[u.para]})<br>`;
  d.ulkeler.forEach((x, i) => dugme('ust', x.ad, () => { gorunen = i; ciziliyor(); }, 'btn btn-sm m-1 ' + (x === u ? 'btn-light' : 'btn-outline-light')));

  // Tahta
  const adet = u.kareler.length, yuk = Math.max(3, Math.floor(adet / 6) + 1), gen = Math.max(3, Math.ceil((adet + 4) / 2) - yuk);
  $('board').style.gridTemplateColumns = `repeat(${gen},minmax(82px,1fr))`;
  // Satır yüksekliği ekrana göre küçülür
  $('board').style.gridTemplateRows = `repeat(${yuk},minmax(clamp(108px,calc((100vh - 280px)/${yuk}),160px),auto))`;
  $('board').innerHTML = u.kareler.map((k, i) => {
    const burada = d.oyuncular.map((o, n) => !o.cikti && d.ulkeler[o.ulke] === u && o.yer === i ? piyon(n) + (o.emote ? `<span class="balon">${o.emote}</span>` : '') : '').join('');
    const bilgi = !mulk(k) ? '' : (k.sahip !== null ? piyon(k.sahip) : 'Fiyat ' + k.fiyat) + '<br>' + (k.tip === 'gar' ? 'Bilet ' + k.kira : 'Kira ' + kiraHesapla(u, k));
    return `<div class="t" style="grid-area:${konum(i, gen, yuk)};border-color:${renk(ui, k)}"><div class="serit" style="background:${renk(ui, k)}"></div>
      <div class="yazi"><b>${k.ikon || ''} ${k.ad}</b><br>${bilgi}</div><div class="piyonlar">${burada}</div><div class="yapilar">${bina(k)}</div></div>`;
  }).join('') + `<div id="center" style="grid-area:2/2/${yuk}/${gen}">${u.gorsel ? `<img class="mapimg" src="${u.gorsel}">` : `<h2>${u.ad}</h2>`}</div>`;

  // Zar kutusu
  const sirada = d.oyuncular[d.sira], yeni = d.atis !== sonAtis; sonAtis = d.atis;
  $('turn').innerHTML = d.basladi ? `Sıra: ${piyon(d.sira)} ${sirada.ad}` : 'Bekleme odası';
  $('dice').innerHTML = zar10(d.zar ? d.zar[0] : '?', yeni) + zarRenk(d.zar ? d.zar[1] : null, yeni);
  $('bildirim').textContent = d.mesaj;
  $('secim').innerHTML = '';
  if (d.basladi ? d.sira === ben : ben === 0) secenekler(d).forEach(([is, yazi]) => {
    if (is.startsWith('cek:')) dugme('secim', yazi, () => gonder(is), 'kart-kapali ' + d.renk);
    else dugme('secim', yazi, () => gonder(is));
  });
  else $('secim').textContent = 'Bekleniyor…';

  // Sol: tapular
  $('deeds').innerHTML = '<h5>Tapular</h5>' + d.ulkeler.map((x, xi) => x.kareler.filter(k => mulk(k) && k.sahip !== null).map(k =>
    `<div class="deed"><div class="deed-ust" style="background:${renk(xi, k)}">TAPU SENEDİ<b>${k.ad}</b></div>
     <div class="deed-alt"><small>${x.ad}</small><br>${piyon(k.sahip)} ${d.oyuncular[k.sahip].ad}<br>${bina(k)}</div></div>`).join('')).join('');

  // Sağ: cüzdan
  $('wallet').innerHTML = `<h5>Cüzdan: ${p.ad}</h5>` +
    p.para.map((m, i) => `<div class="para para${i}"><img class="coin" src="${PARA_RESIM[i]}"><span>${PARA[i].slice(3)}</span><b>${m}</b></div>`).join('') +
    `<div class="senet">📜 Borç: <b>${p.borc}</b><br>İhtar: ${p.ihtar}/3</div><h6>Kart envanteri (${p.kartlar.length}/3)</h6>` +
    [0, 1, 2].map(i => `<div class="slot">${p.kartlar[i]?.yazi || 'Boş slot'}</div>`).join('');

  $('oyuncular').innerHTML = d.oyuncular.map((o, i) => `<span class="badge text-bg-dark m-1">${piyon(i)} ${o.ad} ${o.emote}${o.cikti ? ' (elendi)' : ': ' + d.ulkeler[o.ulke].ad + ', ' + d.ulkeler[o.ulke].kareler[o.yer].ad}</span>`).join('');
  $('emote').innerHTML = '';
  EMOTE.forEach((e, i) => dugme('emote', e, () => gonder('emote:' + i), 'btn btn-dark m-1'));
}

// ====== PİYONU ADIM ADIM YÜRÜTME ======
const ADIM_MS = 250;
let son, adimNo = null, sonYuru = 0, yurumeSayaci;
function goster(d, ben, gonder) {
  son = [d, ben, gonder];
  if (d.yuru && d.yuru.n !== sonYuru) {
    sonYuru = d.yuru.n; adimNo = -1; clearTimeout(yurumeSayaci);
    const ilerlet = () => {
      if (++adimNo >= son[0].yuru.yol.length) adimNo = null; else yurumeSayaci = setTimeout(ilerlet, ADIM_MS);
      sahne();
    };
    yurumeSayaci = setTimeout(ilerlet, 800); // önce zar dönsün
  }
  sahne(); gecisCiz(d);
}
function sahne() {
  const [d, ben, gonder] = son;
  takasCiz(d, ben);
  if (adimNo === null) return ciz(d, ben, gonder);
  const y = d.yuru;
  ciz({ ...d, oyuncular: d.oyuncular.map((o, i) => ({ ...o, ulke: y.once[i][0], yer: i === y.no && adimNo >= 0 ? y.yol[adimNo] : y.once[i][1] })) }, ben, gonder);
  $('secim').textContent = 'Piyon yürüyor…';
}
$('terk').onclick = () => {
  if (!son || !confirm('Maçı terk etmek istiyor musun?')) return;
  const [d, ben, gonder] = son;
  if (!d.basladi) return location.reload();
  gonder('terk');
  if (ben > 0) setTimeout(() => location.reload(), 600);
  else alert('Elendin. Odayı sen kurduğun için diğerleri oynayabilsin diye sekmeyi açık bırak.');
};
