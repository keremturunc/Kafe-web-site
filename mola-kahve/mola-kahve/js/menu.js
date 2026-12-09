/* =====================================================
   menu.js - Menü sayfası
   1. Arama, kategori filtresi ve sıralama (click + input + change olayları)
   2. Sepet paneli (ekleme, artırma, azaltma, silme, toplam)
   ===================================================== */

// Sayfanın o anki seçimlerini tutan nesne.
const secim = { kategori: "hepsi", arama: "", siralama: "varsayilan" };

/* 1. Filtre ve sıralama ------------------------------ */
function urunleriHazirla() {
  const aranan = secim.arama.trim().toLocaleLowerCase("tr");

  let liste = urunler.filter(function (urun) {
    const kategoriUygun = secim.kategori === "hepsi" || urun.kategori === secim.kategori;
    const metin = (urun.ad + " " + urun.aciklama).toLocaleLowerCase("tr");
    return kategoriUygun && metin.includes(aranan);
  });

  if (secim.siralama === "ucuz") {
    liste.sort(function (a, b) { return a.fiyat - b.fiyat; });
  } else if (secim.siralama === "pahali") {
    liste.sort(function (a, b) { return b.fiyat - a.fiyat; });
  } else if (secim.siralama === "ad") {
    liste.sort(function (a, b) { return a.ad.localeCompare(b.ad, "tr"); });
  }
  return liste;
}

function listeyiCiz() {
  const alan = document.getElementById("urun-listesi");
  const sayi = document.getElementById("sonuc-sayisi");
  const liste = urunleriHazirla();

  alan.replaceChildren();
  for (const urun of liste) {
    alan.appendChild(urunKartiOlustur(urun));
  }

  if (liste.length === 0) {
    alan.appendChild(olustur("p", "bos-mesaj",
      "Aramanıza uygun ürün bulunamadı. Başka bir kelime deneyin veya filtreyi temizleyin."));
  }
  sayi.textContent = liste.length + " ürün gösteriliyor";
}

function filtreleriBaslat() {
  // Yazdıkça arama (input olayı)
  document.getElementById("arama").addEventListener("input", function (olay) {
    secim.arama = olay.target.value;
    listeyiCiz();
  });

  // Sıralama listesi (change olayı)
  document.getElementById("siralama").addEventListener("change", function (olay) {
    secim.siralama = olay.target.value;
    listeyiCiz();
  });

  // Kategori düğmeleri (click olayı)
  const dugmeler = document.querySelectorAll(".kategori-dugmeleri button");
  dugmeler.forEach(function (dugme) {
    dugme.addEventListener("click", function () {
      secim.kategori = dugme.dataset.kategori;
      dugmeler.forEach(function (d) {
        d.setAttribute("aria-pressed", String(d === dugme));
      });
      listeyiCiz();
    });
  });
}

/* 2. Sepet paneli ------------------------------------ */
function sepetiCiz() {
  const liste = document.getElementById("sepet-liste");
  const bos = document.getElementById("sepet-bos");
  const toplamAlani = document.getElementById("sepet-toplam");
  const sepet = sepetOku();

  liste.replaceChildren();
  let toplam = 0;

  // Sepetteki her satır için döngü
  for (const satir of sepet) {
    const urun = urunler.find(function (u) { return u.id === satir.id; });
    if (!urun) continue;
    const tutar = urun.fiyat * satir.adet;
    toplam += tutar;

    const li = olustur("li", "sepet-satir");
    li.appendChild(olustur("span", "ad", urun.ad));
    li.appendChild(olustur("span", "tutar", paraYaz(tutar)));

    const kontrol = olustur("div", "adet-kontrol");
    kontrol.appendChild(adetDugmesi("−", "azalt", urun, "azalt"));
    kontrol.appendChild(olustur("span", "", String(satir.adet)));
    kontrol.appendChild(adetDugmesi("+", "artir", urun, "artır"));
    li.appendChild(kontrol);

    const sil = olustur("button", "sil-dugmesi", "Kaldır");
    sil.type = "button";
    sil.dataset.id = urun.id;
    sil.dataset.islem = "sil";
    sil.setAttribute("aria-label", urun.ad + " ürününü sepetten kaldır");
    li.appendChild(sil);

    liste.appendChild(li);
  }

  bos.hidden = sepet.length > 0;
  toplamAlani.textContent = paraYaz(toplam);
}

function adetDugmesi(isaret, islem, urun, eylem) {
  const d = olustur("button", "", isaret);
  d.type = "button";
  d.dataset.id = urun.id;
  d.dataset.islem = islem;
  d.setAttribute("aria-label", urun.ad + " adedini " + eylem);
  return d;
}

function sepetIslemi(id, islem) {
  let sepet = sepetOku();
  const satir = sepet.find(function (s) { return s.id === id; });
  if (!satir) return;

  if (islem === "artir") satir.adet += 1;
  if (islem === "azalt") satir.adet -= 1;
  if (islem === "sil" || satir.adet <= 0) {
    sepet = sepet.filter(function (s) { return s.id !== id; });
  }
  sepetKaydet(sepet);
}

function sepetiBaslat() {
  // Olay delegasyonu: tek dinleyici ile tüm +, − ve Kaldır düğmeleri
  document.getElementById("sepet-liste").addEventListener("click", function (olay) {
    const dugme = olay.target.closest("button[data-islem]");
    if (dugme) sepetIslemi(Number(dugme.dataset.id), dugme.dataset.islem);
  });

  const mesaj = document.getElementById("siparis-mesaji");

  document.getElementById("siparis-btn").addEventListener("click", function () {
    const sepet = sepetOku();
    if (sepet.length === 0) {
      bildirimGoster("Sepetiniz boş. Önce bir ürün ekleyin.");
      return;
    }
    const toplam = document.getElementById("sepet-toplam").textContent;
    sepetKaydet([]);
    mesaj.hidden = false;
    mesaj.textContent = "Teşekkürler! Siparişiniz alındı (demo). Toplam: " + toplam;
  });

  document.getElementById("bosalt-btn").addEventListener("click", function () {
    sepetKaydet([]);
    mesaj.hidden = true;
  });

  // Sepet her değiştiğinde paneli yeniden çiz.
  document.addEventListener("sepet-degisti", function () {
    sepetiCiz();
    if (sepetToplamAdet() > 0) mesaj.hidden = true;
  });
}

document.addEventListener("DOMContentLoaded", function () {
  filtreleriBaslat();
  listeyiCiz();
  sepetiBaslat();
  sepetiCiz();
});
