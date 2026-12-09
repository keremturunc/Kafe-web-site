/* index.js - Ana sayfa: "Öne çıkanlar" bölümünü diziden oluşturur */

function oneCikanlariGoster() {
  const alan = document.getElementById("one-cikanlar");
  if (!alan) return;

  // filter(): yalnızca populer değeri true olan ürünleri seçer.
  const secilenler = urunler.filter(function (urun) {
    return urun.populer;
  });

  for (const urun of secilenler) {
    alan.appendChild(urunKartiOlustur(urun));
  }
}

document.addEventListener("DOMContentLoaded", oneCikanlariGoster);
