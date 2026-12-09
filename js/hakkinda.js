/* hakkinda.js - Çalışma saatleri tablosunda bugünün satırını vurgular */

function bugunuIsaretle() {
  const bugun = new Date().getDay(); // 0 = Pazar ... 6 = Cumartesi
  const satirlar = document.querySelectorAll("#saat-tablosu tbody tr");

  satirlar.forEach(function (satir) {
    // data-gun="1,2" gibi virgülle ayrılmış gün numaraları
    const gunler = satir.dataset.gun.split(",").map(Number);
    satir.classList.toggle("bugun", gunler.includes(bugun));
  });
}

document.addEventListener("DOMContentLoaded", bugunuIsaretle);
