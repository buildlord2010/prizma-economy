// ====== PROFİL: piyon rengi ve aksesuar ======
// Her satır: [dosya adı, yer]. Yerler: 'kafa', 'yuz', 'gogus', 'sol', 'sag'
// Görsel değiştirmek: images/aksesuar içine aynı adla kendi PNG'ni koy.
// Yeni eklemek: PNG'yi klasöre at, buraya bir satır yaz.
const AKSESUAR = [
  ['silindir', 'kafa'],
  ['tac', 'kafa'],
  ['sapka', 'kafa'],
  ['mezuniyet', 'kafa'],
  ['baret', 'kafa'],
  ['hasir', 'kafa'],
  ['kurdele', 'kafa'],
  ['cicek', 'kafa'],
  ['yildiz', 'kafa'],
  ['ates', 'kafa'],
  ['ampul', 'kafa'],
  ['mantar', 'kafa'],
  ['kurbaga', 'kafa'],
  ['civciv', 'kafa'],
  ['kelebek', 'kafa'],
  ['palyaco', 'yuz'],
  ['uzayli', 'yuz'],
  ['robot', 'yuz'],
  ['kurukafa', 'yuz'],
  ['maymun', 'yuz'],
  ['kedi', 'yuz'],
  ['kopek', 'yuz'],
  ['tilki', 'yuz'],
  ['panda', 'yuz'],
  ['aslan', 'yuz'],
  ['canavar', 'yuz'],
  ['balkabagi', 'yuz'],
  ['havali', 'yuz'],
  ['atki', 'gogus'],
  ['kravat', 'gogus'],
  ['madalya', 'gogus'],
  ['elmas', 'gogus'],
  ['zil', 'gogus'],
  ['kalp', 'gogus'],
  ['altinmadalya', 'gogus'],
  ['rozet', 'gogus'],
  ['gitar', 'sol'],
  ['kalkan', 'sol'],
  ['kahve', 'sol'],
  ['pizza', 'sol'],
  ['balon', 'sol'],
  ['canta', 'sol'],
  ['kitap', 'sol'],
  ['ayicik', 'sol'],
  ['kilic', 'sag'],
  ['asa', 'sag'],
  ['futbol', 'sag'],
  ['basket', 'sag'],
  ['kupa', 'sag'],
  ['mikrofon', 'sag'],
  ['anahtar', 'sag'],
  ['roket', 'sag'],
  ['dondurma', 'sag'],
  ['kaktus', 'sag'],
];
let profil = { renk: '#e5484d', aks: '' };

const aksBul = ad => AKSESUAR.find(a => a[0] === ad);
// İnternetten gelen profil de buradan geçer (güvenlik)
const temizProfil = x => ({ renk: /^#[0-9a-f]{6}$/i.test(x?.renk) ? x.renk : '#e5484d', aks: aksBul(x?.aks) ? x.aks : '' });
const rastgeleProfil = () => ({ renk: '#' + Math.floor(Math.random() * 16777216).toString(16).padStart(6, '0'), aks: AKSESUAR[Math.floor(Math.random() * AKSESUAR.length)][0] });
const aksResim = (ad, sinif) => `<img class="${sinif}" src="images/aksesuar/${ad}.png" alt="${ad}">`;

function avatar(o, buyuk) {
  const { renk, aks } = temizProfil(o), a = aksBul(aks);
  return `<span class="avatar${buyuk ? ' buyuk' : ''}"><svg viewBox="0 0 40 52"><path fill="${renk}" stroke="#fff" stroke-width="2.5" d="M20 8a10 10 0 0 1 6 18c5 5 8 12 9 18h2v6H3v-6h2c1-6 4-13 9-18A10 10 0 0 1 20 8z"/></svg>${a ? aksResim(a[0], a[1]) : ''}</span>`;
}

function profilCiz() {
  const kutu = document.getElementById('profil');
  kutu.innerHTML = `<div>${avatar(profil, true)}</div>Renk <input type="color" id="renk" value="${profil.renk}"><br>
    <button data-aks="">Aksesuarsız</button><br>` + AKSESUAR.map(([ad]) => `<button class="btn m-1 ${ad === profil.aks ? 'btn-light' : 'btn-outline-light'}" data-aks="${ad}">${aksResim(ad, 'secenek')}</button>`).join('');
  document.getElementById('renk').onchange = e => { profil.renk = e.target.value; profilKaydet(); };
  kutu.querySelectorAll('[data-aks]').forEach(b => b.onclick = () => { profil.aks = b.dataset.aks; profilKaydet(); });
}
function profilKaydet() {
  const hepsi = oku('u2'), k = 'k:' + ben_adi.toLowerCase();
  if (hepsi[k]) { hepsi[k].profil = profil; yaz('u2', hepsi); }
  profilCiz();
}
