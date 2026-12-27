// ====== HESAP, HARİTA SEÇİMİ VE EDİTÖR (bu tarayıcıda saklanır) ======
let ben_adi = '', secili, taslak;
const oku = k => { try { return JSON.parse(localStorage.getItem(k)) || (k === 'u2' ? {} : []); } catch { return k === 'u2' ? {} : []; } };
const yaz = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { alert('Kaydedilemedi (görsel büyük olabilir)'); } };
const ozet = async s => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)))].join('.');
async function hesap(is) {
  const ad = temiz($('u').value).trim(), a = $('p1').value, b = $('p2').value, hepsi = oku('u2'), k = 'k:' + ad.toLowerCase(), x = hepsi[k], m = t => $('msg').textContent = t;
  if (!ad || !a) return m('Ad ve şifre gerekli.');
  if (is === 'kayit') { if (x || !b) return m('Ad alınmış ya da ikincil şifre boş.'); hepsi[k] = { a: await ozet(k + a), b: await ozet(k + b) }; }
  else if (is === 'yenile') { if (!x || x.b !== await ozet(k + b)) return m('İkincil şifre yanlış.'); x.a = await ozet(k + a); }
  else if (!x || x.a !== await ozet(k + a)) return m('Ad veya şifre yanlış.');
  yaz('u2', hepsi); ipAl().then(ip => ip && yaz('oturum', { ad, ip })); ben_adi = ad; profil = temizProfil(hepsi[k].profil); profilCiz(); $('hesap').hidden = true; $('giris').hidden = false; listele();
}
$('girisYap').onclick = () => hesap('giris'); $('kayit').onclick = () => hesap('kayit'); $('yenile').onclick = () => hesap('yenile');
$('kod').value = location.hash.slice(1);   // davet linkinden gelen kod

let sadeceBen = false;
function listele() {
  const k = s => s.toLowerCase(), l = [hazirHarita(), ...oku('haritalar')].filter(h => (!h.ozel || h.yapan === ben_adi) && (!sadeceBen || h.yapan === ben_adi));
  $('haritalar').innerHTML = '';
  l.filter(h => k(h.ad).includes(k($('araAd').value)) && k(h.yapan).includes(k($('araKim').value))).forEach(h => {
    const b = document.createElement('button'); b.textContent = `${h.ozel ? '🔒 ' : ''}${h.ad} (${h.yapan})`;
    if (h.logo?.startsWith('data:image/')) { const r = new Image(); r.src = h.logo; r.className = 'logo'; b.prepend(r); }
    b.onclick = () => { secili = h; uyar('Seçilen harita: ' + h.ad); }; $('haritalar').append(b);
  });
}
$('maplerim').onclick = () => { sadeceBen = !sadeceBen; $('maplerim').textContent = sadeceBen ? 'Tüm mapler' : 'Maplerim'; listele(); };
$('araAd').oninput = $('araKim').oninput = listele;

const TIPLER = ['sehir','baskent','basla','liman','ucak','gar','banka','kodes','kopru','hazine','cark','gumruk','mola'];
const kare = tip => ({ tip, ad: ADLAR[tip] || 'Yeni şehir', fiyat: 150, kira: 25, set: 0 });
const sec = (liste, v, d) => `<select ${d}>${liste.map(x => `<option ${x === v ? 'selected' : ''}>${x}</option>`).join('')}</select>`;
function editor() {
  const renk = renkBul(taslak.ulkeler);
  const alan = (d, f, yazi, v) => `<label>${yazi}<input type="number" min="0" ${d} data-f="${f}" value="${v}"></label>`;
  $('editor').innerHTML = `Harita adı <input data-f="ad" value="${taslak.ad}"><br>
  Map logosu (PNG) <input type="file" accept="image/png" data-logo="1">${taslak.logo ? `<img class="onizleme" src="${taslak.logo}">` : ''}<br>
  <label><input type="checkbox" data-ozel="1" ${taslak.ozel ? 'checked' : ''}> Özel Map (sadece ben kullanabilirim)</label><br>
  Kapalı renkler: ${['kırmızı','mavi','yeşil'].map(r => `<label><input type="checkbox" data-kapali="${r}" ${taslak.kapali.includes(r) ? 'checked' : ''}>${r}</label>`).join(' ')}` +
  taslak.ulkeler.map((u, i) => `<hr>Ülke <input data-u="${i}" data-f="ad" value="${u.ad}"> Para (0,1,2) <input type="number" min="0" max="2" data-u="${i}" data-f="para" value="${u.para}">
    <br>Ülke görseli (PNG) <input type="file" accept="image/png" data-gorsel="${i}">${u.gorsel ? `<img class="onizleme" src="${u.gorsel}">` : ''}<div class="liste">` +
    u.kareler.map((k, j) => {
      const d = `data-u="${i}" data-k="${j}"`, tapu = k.tip === 'sehir' || k.tip === 'baskent';
      let ek = '';
      if (mulk(k)) ek = alan(d, 'fiyat', 'fiyat', k.fiyat) + alan(d, 'kira', 'kira', k.kira) + (tapu ? alan(d, 'set', 'set', k.set) : '');
      if (k.tip === 'ucak') ek = alan(d, 'ucret', 'uçuş ücreti', k.ucret ?? 100);
      if (k.tip === 'kopru') ek = alan(d, 'sinir', 'çökme: kişi sayısı', k.sinir ?? 3);
      if (k.tip === 'mola') ek = sec(MOLA_IKON, k.ikon, d + ' data-f="ikon"');
      return `<div class="satir ${tapu ? 'tapu' : 'ozel'}" style="--r:${renk(i, k)}">${sec(TIPLER, k.tip, d + ' data-f="tip"')}<input ${d} data-f="ad" value="${k.ad}"><div class="alanlar">${ek}</div>
        <div class="tuslar"><button ${d} data-a="yukari">▲</button><button ${d} data-a="asagi">▼</button><button ${d} data-a="sil">✕</button></div></div>`;
    }).join('') + `</div><button data-u="${i}" data-a="ekle">+ Kare</button>`).join('') +
  '<hr><button data-a="ulke">+ Ülke</button><button data-a="kaydet">Kaydet</button><button data-a="vazgec">Vazgeç</button>';
}
$('yeniMap').onclick = () => { taslak = hazirHarita(); taslak.ad = 'Haritam'; taslak.yapan = ben_adi; $('giris').hidden = true; $('editor').hidden = false; editor(); };
$('editor').onchange = e => {
  const t = e.target, { u, k, f, kapali } = t.dataset;
  if (t.dataset.ozel) { taslak.ozel = t.checked; return; }
  if (t.dataset.gorsel !== undefined || t.dataset.logo) {
    const logo = !!t.dataset.logo, hedefUlke = logo ? taslak : taslak.ulkeler[t.dataset.gorsel], boy = logo ? 96 : 400;
    const im = new Image();
    im.onload = () => { const o = Math.min(1, boy / Math.max(im.width, im.height)), c = document.createElement('canvas'); c.width = im.width * o; c.height = im.height * o; c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); hedefUlke[logo ? 'logo' : 'gorsel'] = c.toDataURL(); editor(); };
    im.src = URL.createObjectURL(t.files[0]); return;
  }
  if (kapali) { taslak.kapali = t.checked ? [...taslak.kapali, kapali] : taslak.kapali.filter(x => x !== kapali); return; }
  const hedef = u === undefined ? taslak : k === undefined ? taslak.ulkeler[u] : taslak.ulkeler[u].kareler[k];
  hedef[f] = t.value.replace(/[<>&"]/g, '');
  if (f === 'tip') hedef.ad = ADLAR[t.value] || 'Yeni şehir';
  if (f === 'tip' || f === 'set') editor();
};
$('editor').onclick = e => {
  const { a, u, k } = e.target.dataset; if (!a) return;
  const l = taslak.ulkeler[u]?.kareler, j = +k;
  if (a === 'sil') l.splice(j, 1);
  if (a === 'ekle') l.push(kare('sehir'));
  if (a === 'yukari' && j > 1) [l[j - 1], l[j]] = [l[j], l[j - 1]];
  if (a === 'asagi' && j > 0 && j < l.length - 1) [l[j + 1], l[j]] = [l[j], l[j + 1]];
  if (a === 'ulke') taslak.ulkeler.push({ ad: 'Yeni ülke', para: 0, kareler: [kare('basla'), kare('banka'), kare('kodes')] });
  if (a === 'kaydet') {
    taslak.ulkeler.forEach(x => ['banka','kodes'].forEach(t => { if (!x.kareler.some(k => k.tip === t)) x.kareler.push(kare(t)); }));
    yaz('haritalar', [...oku('haritalar'), taslak]); secili = taslak;
  }
  if (a === 'kaydet' || a === 'vazgec') { $('editor').hidden = true; $('giris').hidden = false; listele(); } else editor();
};
$('profilAc').onclick = () => $('profil').hidden = !$('profil').hidden;

// ---- Aynı tarayıcı + aynı IP ise şifre sorma ----
function ipAl() { return fetch('https://api.ipify.org').then(r => r.ok ? r.text() : null).catch(() => null); }
(async () => {
  const o = oku('oturum');
  if (!o.ad || o.ip !== await ipAl() || ben_adi) return;
  const kayitli = oku('u2')['k:' + o.ad.toLowerCase()];
  if (!kayitli) return;
  ben_adi = o.ad; profil = temizProfil(kayitli.profil); profilCiz();
  $('hesap').hidden = true; $('giris').hidden = false; listele();
})();
$('cikis').onclick = () => { try { localStorage.removeItem('oturum'); } catch {} location.reload(); };
