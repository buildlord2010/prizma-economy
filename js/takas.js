// ====== TAPU TİCARETİ: kurallar ======
const tapuBul = (d, id) => { const [u, k] = String(id).split('-'); return d.ulkeler[u]?.kareler[k]; };
// Setinde bina olan tapu satılamaz
const satilir = (d, id, sahip) => {
  const k = tapuBul(d, id); if (!k || !mulk(k) || k.sahip !== sahip) return false;
  return k.tip === 'gar' || !d.ulkeler[String(id).split('-')[0]].kareler.some(x => x.tip === k.tip && x.set === k.set && x.ev);
};
const tapulari = (d, no) => d.ulkeler.flatMap((u, i) => u.kareler.map((k, j) => [`${i}-${j}`, `${k.ad} (${u.ad})`])).filter(([id]) => satilir(d, id, no));

// is: tk:ac:oyuncu:tapu | tk:tapu:id | tk:para:birim:miktar | tk:onay | tk:iptal
function takasIslem(d, kim, is) {
  const [, tur, x, y] = is.split(':'), t = d.takas;
  if (!d.basladi || d.asama === 'bitti' || d.oyuncular[kim].cikti) return;
  if (tur === 'ac') {
    const b = +x;
    if (t || b === kim || !d.oyuncular[b] || d.oyuncular[b].cikti || !satilir(d, y, b)) return;
    d.takas = { a: kim, b, ister: y, bedel: null, onay: [] };
    if (d.oyuncular[b].bot) {   // bot: fiyatın 2 katını ister
      const k = tapuBul(d, y);
      d.takas.bedel = { birim: d.ulkeler[y.split('-')[0]].para, miktar: k.fiyat * 2 }; d.takas.onay = [b];
    }
    return;
  }
  if (!t || (kim !== t.a && kim !== t.b)) return;
  if (tur === 'iptal') { d.takas = null; return; }
  if (tur === 'tapu' && kim === t.b && satilir(d, x, t.a)) { t.bedel = { tapu: x }; t.onay = []; }
  if (tur === 'para' && kim === t.b && PARA[x] && +y >= 0) { t.bedel = { birim: +x, miktar: Math.floor(+y) }; t.onay = []; }
  if (tur === 'onay' && t.bedel && !t.onay.includes(kim)) t.onay.push(kim);
  if (t.onay.length < 2) return;
  // İki taraf da anlaştı: son kontrol ve takas
  const a = d.oyuncular[t.a], b = d.oyuncular[t.b], { tapu, birim, miktar } = t.bedel;
  const uygun = satilir(d, t.ister, t.b) && (tapu ? satilir(d, tapu, t.a) : a.para[birim] >= miktar);
  if (uygun) {
    tapuBul(d, t.ister).sahip = t.a;
    if (tapu) tapuBul(d, tapu).sahip = t.b;
    else { a.para[birim] -= miktar; b.para[birim] += miktar; }
  }
  d.mesaj = uygun ? `${a.ad} ve ${b.ad} ticaret yaptı` : 'Ticaret olmadı: para ya da tapu yetersiz';
  d.takas = null;
}
