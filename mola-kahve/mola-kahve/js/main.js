/* =====================================================
   main.js - Tüm sayfalarda çalışan ortak kodlar
   1. localStorage yardımcıları
   2. Tema (açık / koyu)
   3. Mobil menü
   4. Sepet işlemleri ve sepet sayacı
   5. Ürün kartı oluşturma, bildirim (toast)
   6. "Şu an açık mı?" bilgisi
   ===================================================== */

/* 1. localStorage yardımcıları ---------------------- */
// Tarayıcı depolamayı engellediğinde site bozulmasın diye try/catch kullanılır.
function guvenliOku(anahtar, varsayilan) {
  try {
    const kayit = localStorage.getItem(anahtar);
    return kayit ? JSON.parse(kayit) : varsayilan;
  } catch (hata) {
    return varsayilan;
  }
}

function guvenliYaz(anahtar, deger) {
  try {
    localStorage.setItem(anahtar, JSON.stringify(deger));
  } catch (hata) {
    /* Depolama kapalıysa sessizce devam et */
  }
}

function paraYaz(sayi) {
  return sayi.toLocaleString("tr-TR") + " ₺";
}

/* 2. Tema -------------------------------------------- */
const TEMA_ANAHTARI = "mola-tema";

function temaUygula(tema) {
  document.documentElement.setAttribute("data-theme", tema);
  const dugme = document.getElementById("tema-btn");
  if (dugme) {
    dugme.textContent = tema === "dark" ? "☀" : "☾";
    dugme.setAttribute("aria-pressed", String(tema === "dark"));
    dugme.setAttribute("aria-label", tema === "dark" ? "Açık temaya geç" : "Karanlık temaya geç");
  }
}

function temaBaslat() {
  // Önce kullanıcının kaydettiği tercih, yoksa cihazın tercihi.
  const kayitli = guvenliOku(TEMA_ANAHTARI, null);
  const cihazKoyu = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
  temaUygula(kayitli || (cihazKoyu ? "dark" : "light"));

  const dugme = document.getElementById("tema-btn");
  if (dugme) {
    dugme.addEventListener("click", function () {
      const yeni = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
      temaUygula(yeni);
      guvenliYaz(TEMA_ANAHTARI, yeni);
    });
  }
}

/* 3. Mobil menü -------------------------------------- */
function menuBaslat() {
  const dugme = document.getElementById("menu-btn");
  const liste = document.getElementById("ana-menu");
  if (!dugme || !liste) return;

  dugme.addEventListener("click", function () {
    const acik = liste.classList.toggle("acik");
    dugme.setAttribute("aria-expanded", String(acik));
    dugme.setAttribute("aria-label", acik ? "Menüyü kapat" : "Menüyü aç");
  });

  // Esc tuşu menüyü kapatır (klavye erişilebilirliği).
  document.addEventListener("keydown", function (olay) {
    if (olay.key === "Escape" && liste.classList.contains("acik")) {
      liste.classList.remove("acik");
      dugme.setAttribute("aria-expanded", "false");
      dugme.focus();
    }
  });
}

/* 4. Sepet ------------------------------------------- */
const SEPET_ANAHTARI = "mola-sepet";

// Sepet: [{ id: 2, adet: 1 }, ...] biçiminde bir dizidir.
function sepetOku() {
  return guvenliOku(SEPET_ANAHTARI, []);
}

function sepetKaydet(sepet) {
  guvenliYaz(SEPET_ANAHTARI, sepet);
  // Diğer kodlara "sepet değişti" haberi gönder.
  document.dispatchEvent(new CustomEvent("sepet-degisti"));
}

function sepeteEkle(urunId) {
  const sepet = sepetOku();
  const varOlan = sepet.find(function (satir) { return satir.id === urunId; });
  if (varOlan) {
    varOlan.adet += 1;
  } else {
    sepet.push({ id: urunId, adet: 1 });
  }
  sepetKaydet(sepet);
}

function sepetToplamAdet() {
  let toplam = 0;
  for (const satir of sepetOku()) {
    toplam += satir.adet;
  }
  return toplam;
}

function sayaciGuncelle() {
  const sayac = document.getElementById("sepet-sayac");
  if (sayac) sayac.textContent = sepetToplamAdet();
  const fab = document.getElementById("fab-sayac");
  if (fab) fab.textContent = sepetToplamAdet();
}

/* 5. Ürün kartı ve bildirim -------------------------- */
// Küçük yardımcı: etiket oluştur, sınıf ve metin ver.
function olustur(etiket, sinif, metin) {
  const e = document.createElement(etiket);
  if (sinif) e.className = sinif;
  if (metin !== undefined) e.textContent = metin;
  return e;
}

function urunKartiOlustur(urun) {
  const kart = olustur("article", "urun-karti");

  const resim = document.createElement("img");
  resim.src = urun.gorsel;
  resim.alt = urun.ad + " çizimi";
  resim.width = 400;
  resim.height = 400;
  resim.loading = "lazy";

  const icerik = olustur("div", "urun-icerik");
  icerik.appendChild(olustur("span", "etiket", kategoriAdlari[urun.kategori]));
  icerik.appendChild(olustur("h3", "", urun.ad));
  icerik.appendChild(olustur("p", "urun-aciklama", urun.aciklama));

  const alt = olustur("div", "urun-alt");
  alt.appendChild(olustur("span", "fiyat", paraYaz(urun.fiyat)));

  const dugme = olustur("button", "btn btn-kucuk", "Sepete ekle");
  dugme.type = "button";
  dugme.setAttribute("aria-label", urun.ad + " ürününü sepete ekle");
  dugme.addEventListener("click", function () {
    sepeteEkle(urun.id);
    bildirimGoster(urun.ad + " sepete eklendi");
  });
  alt.appendChild(dugme);

  icerik.appendChild(alt);
  kart.appendChild(resim);
  kart.appendChild(icerik);
  return kart;
}

let bildirimZamanlayici;
function bildirimGoster(mesaj) {
  let kutu = document.getElementById("toast");
  if (!kutu) {
    kutu = olustur("div", "toast");
    kutu.id = "toast";
    kutu.setAttribute("role", "status");
    kutu.setAttribute("aria-live", "polite");
    document.body.appendChild(kutu);
  }
  kutu.textContent = mesaj;
  kutu.classList.add("goster");
  clearTimeout(bildirimZamanlayici);
  bildirimZamanlayici = setTimeout(function () { kutu.classList.remove("goster"); }, 2200);
}

/* 6. Şu an açık mı? --------------------------------- */
function saatYaz(saat) {
  return String(saat).padStart(2, "0") + ":00";
}

// Verilen andaki duruma göre { acik: true/false, mesaj: "..." } döndürür.
function acikMiDurumu(an) {
  const bugun = calismaSaatleri[an.getDay()];
  const saat = an.getHours() + an.getMinutes() / 60;

  if (bugun && saat >= bugun.acilis && saat < bugun.kapanis) {
    return { acik: true, mesaj: "Şu an açığız · " + saatYaz(bugun.kapanis) + "'e kadar" };
  }
  // Bugün henüz açılmadıysa
  if (bugun && saat < bugun.acilis) {
    return { acik: false, mesaj: "Şu an kapalıyız · bugün " + saatYaz(bugun.acilis) + "'de açılıyoruz" };
  }
  // Değilse, önümüzdeki ilk açık günü bul.
  for (let i = 1; i <= 7; i++) {
    const gun = (an.getDay() + i) % 7;
    if (calismaSaatleri[gun]) {
      const ne = i === 1 ? "yarın" : gunAdlari[gun];
      return { acik: false, mesaj: "Şu an kapalıyız · " + ne + " " + saatYaz(calismaSaatleri[gun].acilis) + "'de açılıyoruz" };
    }
  }
  return { acik: false, mesaj: "Şu an kapalıyız" };
}

function durumRozetiniGuncelle() {
  const rozet = document.getElementById("acik-durum");
  if (!rozet) return;
  const durum = acikMiDurumu(new Date());
  rozet.textContent = durum.mesaj;
  rozet.classList.add(durum.acik ? "acik" : "kapali");
}

/* Başlat ---------------------------------------------- */
document.addEventListener("DOMContentLoaded", function () {
  temaBaslat();
  menuBaslat();
  sayaciGuncelle();
  durumRozetiniGuncelle();

  const yil = document.getElementById("yil");
  if (yil) yil.textContent = new Date().getFullYear();

  // Sepet başka sayfada/sekmede değişirse sayaç güncel kalsın.
  document.addEventListener("sepet-degisti", sayaciGuncelle);
  window.addEventListener("storage", sayaciGuncelle);
});
