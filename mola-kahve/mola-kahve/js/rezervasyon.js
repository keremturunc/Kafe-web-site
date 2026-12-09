/* =====================================================
   rezervasyon.js - Rezervasyon formu
   - Her alan için ayrı doğrulama fonksiyonu (nesne içinde)
   - Boş / hatalı girişte alanın altında ve üstte özet mesaj
   - Başarılı kayıtlar localStorage'da saklanır, sayfa yenilense de kaybolmaz
   ===================================================== */

const REZERVASYON_ANAHTARI = "mola-rezervasyonlar";
const form = document.getElementById("rezervasyon-formu");

// Alan adı -> kural fonksiyonu. Fonksiyon hata mesajı döndürür; "" ise alan geçerlidir.
const kurallar = {
  ad: function (deger) {
    const d = deger.trim();
    if (d === "") return "Ad soyad boş bırakılamaz.";
    if (!/^[A-Za-zÇĞİÖŞÜçğıöşü\s]+$/.test(d)) return "Ad soyadda yalnızca harf kullanın.";
    if (d.split(/\s+/).length < 2 || d.length < 5) return "Lütfen adınızı ve soyadınızı birlikte yazın.";
    return "";
  },

  telefon: function (deger) {
    const sade = deger.replace(/[\s()-]/g, "");
    if (sade === "") return "Telefon numarası boş bırakılamaz.";
    if (!/^0?5\d{9}$/.test(sade)) return "Geçerli bir cep telefonu girin (örn. 0532 000 00 00).";
    return "";
  },

  eposta: function (deger) {
    const d = deger.trim();
    if (d === "") return "E-posta adresi boş bırakılamaz.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(d)) return "Geçerli bir e-posta girin (örn. ad@site.com).";
    return "";
  },

  tarih: function (deger) {
    if (deger === "") return "Lütfen bir tarih seçin.";
    const secilen = new Date(deger + "T00:00:00");
    const bugun = new Date();
    bugun.setHours(0, 0, 0, 0);
    const enGec = new Date(bugun);
    enGec.setDate(enGec.getDate() + 60);

    if (secilen < bugun) return "Geçmiş bir tarih seçemezsiniz.";
    if (secilen > enGec) return "En fazla 60 gün sonrasına rezervasyon yapılabilir.";
    if (calismaSaatleri[secilen.getDay()] === null) return "Pazartesi günleri kapalıyız. Başka bir gün seçin.";
    return "";
  },

  saat: function (deger) {
    if (deger === "") return "Lütfen bir saat seçin.";
    // Bugün için geçmiş saati engelle
    const tarih = form.elements.tarih.value;
    if (tarih !== "") {
      const secilen = new Date(tarih + "T" + deger + ":00");
      if (secilen < new Date()) return "Seçtiğiniz saat geçmişte kaldı.";
    }
    return "";
  },

  kisi: function (deger) {
    if (deger === "") return "Kişi sayısı boş bırakılamaz.";
    const sayi = Number(deger);
    if (!Number.isInteger(sayi)) return "Kişi sayısı tam sayı olmalıdır.";
    if (sayi < 1 || sayi > 10) return "Kişi sayısı 1 ile 10 arasında olmalıdır.";
    return "";
  },

  alan: function (deger) {
    return deger === "" ? "Lütfen oturma alanı tercihinizi seçin." : "";
  },

  not: function (deger) {
    return deger.length > 200 ? "Not en fazla 200 karakter olabilir." : "";
  },

  kvkk: function (isaretli) {
    return isaretli ? "" : "Devam etmek için onay kutusunu işaretleyin.";
  }
};

// Alanın değerini okur (checkbox ve radio için özel durum).
function degerOku(ad) {
  const alan = form.elements[ad];
  if (ad === "kvkk") return alan.checked;
  return alan.value; // radyo grubunda seçili değeri, yoksa "" döndürür
}

// Tek bir alanı doğrular, hata mesajını gösterir. true = geçerli.
function alaniDogrula(ad) {
  const mesaj = kurallar[ad](degerOku(ad));
  const hataKutusu = document.getElementById(ad + "-hata");
  hataKutusu.textContent = mesaj;

  const alan = form.elements[ad];
  const girisler = alan.length !== undefined && ad !== "kvkk" && alan.tagName !== "SELECT" ? Array.from(alan) : [alan];
  girisler.forEach(function (g) {
    g.setAttribute("aria-invalid", mesaj ? "true" : "false");
  });
  return mesaj === "";
}

function ozetGoster(metin, tur) {
  const ozet = document.getElementById("form-ozet");
  ozet.textContent = metin;
  ozet.className = "form-ozet " + (tur || "");
}

/* Kayıtlar (localStorage) ---------------------------- */
function kayitlariOku() {
  return guvenliOku(REZERVASYON_ANAHTARI, []);
}

function tarihiYaz(tarih) {
  return new Date(tarih + "T00:00:00").toLocaleDateString("tr-TR", {
    weekday: "long", day: "numeric", month: "long", year: "numeric"
  });
}

function kayitlariCiz() {
  const liste = document.getElementById("kayit-listesi");
  const bos = document.getElementById("kayit-bos");
  const kayitlar = kayitlariOku();

  liste.replaceChildren();
  for (const kayit of kayitlar) {
    const li = olustur("li", "kayit");
    li.appendChild(olustur("strong", "", kayit.ad));

    const sil = olustur("button", "sil-dugmesi", "İptal et");
    sil.type = "button";
    sil.dataset.id = kayit.id;
    sil.setAttribute("aria-label", kayit.ad + " adına yapılan rezervasyonu iptal et");
    li.appendChild(sil);

    li.appendChild(olustur("span", "",
      tarihiYaz(kayit.tarih) + " · " + kayit.saat + " · " + kayit.kisi + " kişi · " + kayit.alan));
    liste.appendChild(li);
  }
  bos.hidden = kayitlar.length > 0;
}

/* Gönderme ------------------------------------------- */
function formuGonder(olay) {
  olay.preventDefault(); // Sayfanın yenilenmesini engelle

  let hataSayisi = 0;
  let ilkHatali = null;
  for (const ad of Object.keys(kurallar)) {
    if (!alaniDogrula(ad)) {
      hataSayisi += 1;
      if (!ilkHatali) ilkHatali = ad;
    }
  }

  if (hataSayisi > 0) {
    ozetGoster("Formda " + hataSayisi + " hata var. Lütfen işaretli alanları düzeltin.", "hata");
    const alan = form.elements[ilkHatali];
    (alan.focus ? alan : alan[0]).focus();
    return;
  }

  const yeni = {
    id: Date.now(),
    ad: form.elements.ad.value.trim(),
    telefon: form.elements.telefon.value.trim(),
    tarih: form.elements.tarih.value,
    saat: form.elements.saat.value,
    kisi: Number(form.elements.kisi.value),
    alan: form.elements.alan.value
  };

  const kayitlar = kayitlariOku();
  kayitlar.push(yeni);
  guvenliYaz(REZERVASYON_ANAHTARI, kayitlar);

  form.reset();
  form.querySelectorAll("[aria-invalid]").forEach(function (g) { g.removeAttribute("aria-invalid"); });
  document.getElementById("not-sayac").textContent = "0 / 200";
  ozetGoster("Teşekkürler " + yeni.ad.split(" ")[0] + "! Rezervasyonunuz kaydedildi (demo).", "basari");
  kayitlariCiz();
}

/* Başlangıç ------------------------------------------ */
function saatSecenekleriniDoldur() {
  const secici = document.getElementById("saat");
  // 09:00'dan 21:30'a kadar yarım saatlik aralıklar (döngü)
  for (let s = 9; s <= 21; s++) {
    for (const dk of ["00", "30"]) {
      const deger = String(s).padStart(2, "0") + ":" + dk;
      const secenek = document.createElement("option");
      secenek.value = deger;
      secenek.textContent = deger;
      secici.appendChild(secenek);
    }
  }
}

function tarihSiniriniAyarla() {
  const bugun = new Date();
  // yyyy-aa-gg biçimi (yerel saate göre)
  const yaz = function (t) {
    return t.getFullYear() + "-" + String(t.getMonth() + 1).padStart(2, "0") + "-" + String(t.getDate()).padStart(2, "0");
  };
  const enGec = new Date(bugun);
  enGec.setDate(enGec.getDate() + 60);
  const tarih = document.getElementById("tarih");
  tarih.min = yaz(bugun);
  tarih.max = yaz(enGec);
}

function rezervasyonuBaslat() {
  if (!form) return;
  saatSecenekleriniDoldur();
  tarihSiniriniAyarla();
  kayitlariCiz();

  form.addEventListener("submit", formuGonder);

  // Alandan çıkınca (blur) o alanı hemen doğrula; hata varsa yazdıkça düzelt.
  for (const ad of Object.keys(kurallar)) {
    const alan = form.elements[ad];
    const girisler = alan.length !== undefined && alan.tagName !== "SELECT" && ad !== "kvkk" ? Array.from(alan) : [alan];
    girisler.forEach(function (g) {
      g.addEventListener("blur", function () { alaniDogrula(ad); });
      g.addEventListener("change", function () { alaniDogrula(ad); });
      g.addEventListener("input", function () {
        if (g.getAttribute("aria-invalid") === "true") alaniDogrula(ad);
      });
    });
  }

  // Canlı karakter sayacı (input olayı)
  form.elements.not.addEventListener("input", function (olay) {
    document.getElementById("not-sayac").textContent = olay.target.value.length + " / 200";
  });

  // Tarih değişince saat de yeniden kontrol edilsin
  form.elements.tarih.addEventListener("change", function () {
    if (form.elements.saat.value !== "") alaniDogrula("saat");
  });

  // Kayıt iptali (olay delegasyonu)
  document.getElementById("kayit-listesi").addEventListener("click", function (olay) {
    const dugme = olay.target.closest("button[data-id]");
    if (!dugme) return;
    const kalan = kayitlariOku().filter(function (k) { return String(k.id) !== dugme.dataset.id; });
    guvenliYaz(REZERVASYON_ANAHTARI, kalan);
    kayitlariCiz();
    bildirimGoster("Rezervasyon iptal edildi");
  });
}

document.addEventListener("DOMContentLoaded", rezervasyonuBaslat);
