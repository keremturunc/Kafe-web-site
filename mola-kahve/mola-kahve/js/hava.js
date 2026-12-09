/* =====================================================
   hava.js - Açık API (Open-Meteo) ile hava durumuna göre içecek önerisi
   - fetch ile İstanbul'un anlık sıcaklığı çekilir (API anahtarı gerekmez).
   - API çalışmazsa kullanıcıya mesaj gösterilir ve site yine çalışır.
   ===================================================== */

const HAVA_ADRESI =
  "https://api.open-meteo.com/v1/forecast?latitude=41.01&longitude=28.98" +
  "&current=temperature_2m,weather_code&timezone=auto";

// Hava durumu kodu -> Türkçe açıklama (nesne)
const havaKodlari = {
  0: "açık",
  1: "çoğunlukla açık",
  2: "parçalı bulutlu",
  3: "kapalı",
  45: "sisli",
  48: "sisli",
  51: "çiseleyen yağmur",
  61: "yağmurlu",
  63: "yağmurlu",
  65: "şiddetli yağmurlu",
  71: "karlı",
  73: "karlı",
  75: "yoğun karlı",
  80: "sağanak yağışlı",
  95: "gök gürültülü"
};

function havaAciklamasi(kod) {
  return havaKodlari[kod] || "değişken";
}

// Sıcaklığa göre öneri üretir: koşullu (if / else if) yapı.
function oneriUret(derece) {
  if (derece < 12) {
    return { kategori: "sicak", mesaj: "Hava serin. Sıcak bir içecek tam zamanı!" };
  } else if (derece < 22) {
    return { kategori: "sicak", mesaj: "Ilıman bir gün. Klasik bir kahveye ne dersiniz?" };
  }
  return { kategori: "soguk", mesaj: "Hava sıcak. Buz gibi bir şeyler iyi gider!" };
}

function oneriKartlariniCiz(kategori, adet) {
  const alan = document.getElementById("hava-oneri");
  alan.replaceChildren();
  const liste = urunler.filter(function (u) { return u.kategori === kategori; }).slice(0, adet);
  for (const urun of liste) {
    alan.appendChild(urunKartiOlustur(urun));
  }
}

function havaHatasiGoster() {
  const kutu = document.getElementById("hava-durum");
  kutu.replaceChildren();
  kutu.appendChild(olustur("p", "hava-metin hava-hata",
    "Hava durumu şu an alınamadı. İnternet bağlantınızı kontrol edip sayfayı yenileyebilirsiniz. " +
    "Bu arada günün favorilerine göz atın:"));
  // API çalışmasa bile kullanıcı boş sayfa görmesin: favori ürünleri göster.
  const alan = document.getElementById("hava-oneri");
  alan.replaceChildren();
  for (const urun of urunler.filter(function (u) { return u.populer; }).slice(0, 3)) {
    alan.appendChild(urunKartiOlustur(urun));
  }
}

async function havaDurumunuGetir() {
  const kutu = document.getElementById("hava-durum");
  if (!kutu) return; // Bu sayfada hava bölümü yoksa çık.

  // 8 saniyede yanıt gelmezse isteği iptal et.
  const iptal = new AbortController();
  const zamanAsimi = setTimeout(function () { iptal.abort(); }, 8000);

  try {
    const yanit = await fetch(HAVA_ADRESI, { signal: iptal.signal });
    if (!yanit.ok) throw new Error("Sunucu hatası: " + yanit.status);

    const veri = await yanit.json();
    const derece = Math.round(veri.current.temperature_2m);
    const oneri = oneriUret(derece);

    kutu.replaceChildren();
    kutu.appendChild(olustur("span", "hava-derece", derece + "°C"));
    const metin = olustur("p", "hava-metin");
    metin.appendChild(olustur("strong", "", "İstanbul şu an " + havaAciklamasi(veri.current.weather_code)));
    metin.appendChild(document.createTextNode(oneri.mesaj));
    kutu.appendChild(metin);

    oneriKartlariniCiz(oneri.kategori, 3);
  } catch (hata) {
    console.warn("Hava durumu alınamadı:", hata.message);
    havaHatasiGoster();
  } finally {
    clearTimeout(zamanAsimi);
  }
}

document.addEventListener("DOMContentLoaded", havaDurumunuGetir);
