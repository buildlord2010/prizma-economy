// Zar çizimleri
const HEX={kırmızı:'#e5484d',mavi:'#3e63dd',yeşil:'#30a46c',beyaz:'#fff',siyah:'#000'};
// 10 yüzlü sayı zarı
const zar10=(n,don)=>`<svg class="zar${don?' don':''}" viewBox="0 0 100 100" role="img" aria-label="Sayı zarı ${n}">
<g stroke="#6b5520" stroke-width="2" stroke-linejoin="round">
<polygon points="50,3 5,42 24,60" fill="#e8d9ae"/><polygon points="50,3 95,42 76,60" fill="#cdb97f"/>
<polygon points="5,42 24,60 50,97" fill="#c2ad72"/><polygon points="95,42 76,60 50,97" fill="#a8935c"/>
<polygon points="24,60 76,60 50,97" fill="#d8c691"/><polygon points="50,3 76,60 50,72 24,60" fill="#fff6d8"/></g>
<text x="50" y="55" text-anchor="middle" font-size="27" font-weight="700" fill="#2b1d05">${n}</text></svg>`;
// Renk zarı: üst yüz gelen renk
const zarRenk=(r,don)=>{const u=r?HEX[r]:'#bbb';return `<svg class="zar${don?' don':''}" viewBox="0 0 100 100" role="img" aria-label="Renk zarı ${r||''}">
<g stroke="#eee" stroke-width="3" stroke-linejoin="round">
<polygon points="50,5 93,28 50,52 7,28" fill="${u}"/><polygon points="7,28 50,52 50,97 7,73" fill="${u}"/><polygon points="93,28 50,52 50,97 93,73" fill="${u}"/></g>
<polygon points="7,28 50,52 50,97 7,73" fill="#000" opacity=".25"/><polygon points="93,28 50,52 50,97 93,73" fill="#000" opacity=".45"/></svg>`};

