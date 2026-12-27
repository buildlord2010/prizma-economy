// ====== TAPU TİCARETİ VE ÜLKE GEÇİŞİ: ekran ======
const kutuEkle = id => { const e = document.createElement('div'); e.id = id; e.hidden = true; document.body.append(e); return e; };
const takasKutu = kutuEkle('takas'), menu = kutuEkle('menu'), gecisKutu = kutuEkle('gecis');
let takasAnahtar = '', sonGecis = 0, gecisSayaci;
const gonderTk = is => son[2](is);
function tus(kutu, yazi, tikla) { const b = document.createElement('button'); b.textContent = yazi; b.onclick = tikla; kutu.append(b); return b; }
function secKutusu(kutu, liste) {
  const s = document.createElement('select');
  liste.forEach(([v, yazi]) => s.add(new Option(yazi, v)));
  kutu.append(s); return s;
}
function yazi(kutu, metin) { const p = document.createElement('p'); p.textContent = metin; kutu.append(p); }

// Piyona sağ tık (telefonda dokunma) → "Ticaret yap"
function menuAc(e) {
  const hedef = e.target.closest('[data-oyuncu]');
  if (!hedef) { if (!menu.contains(e.target)) menu.hidden = true; return; }
  if (!son) return;
  const [d, ben] = son, no = +hedef.dataset.oyuncu;
  if (!d.basladi || no === ben || d.oyuncular[no].cikti) return;
  e.preventDefault();
  menu.innerHTML = ''; menu.hidden = false;
  menu.style.left = Math.min(e.clientX, innerWidth - 180) + 'px'; menu.style.top = e.clientY + 'px';
  tus(menu, '🤝 Ticaret yap', () => {
    menu.hidden = true;
    const liste = tapulari(son[0], no);
    takasKutu.innerHTML = ''; takasKutu.hidden = false; takasAnahtar = 'secim';
    yazi(takasKutu, liste.length ? `${d.oyuncular[no].ad} oyuncusundan hangi tapuyu istiyorsun?` : 'Bu oyuncunun satılabilir tapusu yok.');
    if (liste.length) { const s = secKutusu(takasKutu, liste); tus(takasKutu, 'İste', () => { takasAnahtar = ''; takasKutu.hidden = true; gonderTk(`tk:ac:${no}:${s.value}`); }); }
    tus(takasKutu, 'Kapat', () => { takasAnahtar = ''; takasKutu.hidden = true; });
  });
}
document.addEventListener('contextmenu', menuAc);
document.addEventListener('click', menuAc);

function takasCiz(d, ben) {
  const t = d.takas, benim = t && (ben === t.a || ben === t.b);
  if (!benim) { if (takasAnahtar !== 'secim') { takasKutu.hidden = true; takasAnahtar = ''; } return; }
  const anahtar = JSON.stringify(t) + ben;
  if (anahtar === takasAnahtar) return;   // yazdıkların silinmesin
  takasAnahtar = anahtar; takasKutu.innerHTML = ''; takasKutu.hidden = false;
  const ad = id => `${tapuBul(d, id).ad} tapusu`;
  yazi(takasKutu, `🤝 ${d.oyuncular[t.a].ad} istiyor: ${ad(t.ister)} (sahibi ${d.oyuncular[t.b].ad})`);
  yazi(takasKutu, t.bedel ? `Karşılığı: ${t.bedel.tapu ? ad(t.bedel.tapu) : t.bedel.miktar + ' ' + PARA[t.bedel.birim]}` : `${d.oyuncular[t.b].ad} karşılığını söyleyecek…`);
  if (ben === t.b) {
    const liste = tapulari(d, t.a);
    if (liste.length) { const s = secKutusu(takasKutu, liste); tus(takasKutu, 'Bu tapuyu iste', () => gonderTk('tk:tapu:' + s.value)); }
    takasKutu.append(document.createElement('br'));
    const m = document.createElement('input'); m.type = 'number'; m.min = 0; m.value = 100; takasKutu.append(m);
    const p = secKutusu(takasKutu, PARA.map((x, i) => [i, x]));
    tus(takasKutu, 'Bu parayı iste', () => gonderTk(`tk:para:${p.value}:${m.value}`));
    takasKutu.append(document.createElement('br'));
  }
  if (t.bedel) tus(takasKutu, t.onay.includes(ben) ? 'Diğer oyuncu bekleniyor…' : '✅ Anlaştık', () => gonderTk('tk:onay')).disabled = t.onay.includes(ben);
  tus(takasKutu, '❌ Vazgeç', () => gonderTk('tk:iptal'));
}

// Liman: gemi, havalimanı: uçak
function gecisCiz(d) {
  const g = d.gecis;
  if (!g || g.n === sonGecis) return;
  sonGecis = g.n;
  const gemi = g.tip === 'liman';
  gecisKutu.className = gemi ? 'deniz' : 'gok';
  gecisKutu.innerHTML = `<div class="tasit">${gemi ? '🚢' : '✈️'}</div><h2></h2>`;
  gecisKutu.querySelector('h2').textContent = `${d.oyuncular[g.no].ad} → ${d.ulkeler[g.ulke].ad}`;
  gecisKutu.hidden = false; clearTimeout(gecisSayaci);
  gecisSayaci = setTimeout(() => { gecisKutu.hidden = true; gorunen = g.ulke; sahne(); }, 2600);
}
