/* =====================================================
   veri.js - Sitenin verileri (dizi ve nesneler)
   Bu dosya diğer JS dosyalarından ÖNCE yüklenir.
   ===================================================== */

// Ürün listesi: her ürün bir nesne, tümü bir dizi içinde.
const urunler = [
  { id: 1,  ad: "Espresso",        kategori: "sicak", fiyat: 55,  populer: false, gorsel: "images/espresso.svg",       aciklama: "Yoğun, kısa ve tam kıvamında çift shot." },
  { id: 2,  ad: "Latte",           kategori: "sicak", fiyat: 85,  populer: true,  gorsel: "images/latte.svg",          aciklama: "Espresso ve ipek gibi buharlanmış süt." },
  { id: 3,  ad: "Türk Kahvesi",    kategori: "sicak", fiyat: 60,  populer: true,  gorsel: "images/turk-kahvesi.svg",   aciklama: "Közde pişen, bol köpüklü geleneksel lezzet." },
  { id: 4,  ad: "Filtre Kahve",    kategori: "sicak", fiyat: 70,  populer: false, gorsel: "images/filtre-kahve.svg",   aciklama: "Günün çekirdeğinden, yumuşak içimli demleme." },
  { id: 5,  ad: "Sıcak Çikolata",  kategori: "sicak", fiyat: 80,  populer: false, gorsel: "images/sicak-cikolata.svg", aciklama: "Bitter çikolata ve krema ile soğuk günlerin dostu." },
  { id: 6,  ad: "Buzlu Latte",     kategori: "soguk", fiyat: 90,  populer: true,  gorsel: "images/buzlu-latte.svg",    aciklama: "Bol buzlu, sütlü ve ferah bir mola." },
  { id: 7,  ad: "Cold Brew",       kategori: "soguk", fiyat: 95,  populer: false, gorsel: "images/cold-brew.svg",      aciklama: "12 saat soğuk demlenmiş, tatlı ve yumuşak." },
  { id: 8,  ad: "Limonata",        kategori: "soguk", fiyat: 65,  populer: false, gorsel: "images/limonata.svg",       aciklama: "Taze sıkılmış limon ve nane yaprağı." },
  { id: 9,  ad: "Şeftalili Soğuk Çay", kategori: "soguk", fiyat: 60, populer: false, gorsel: "images/soguk-cay.svg",   aciklama: "Ev yapımı demleme, hafif şeftali aromalı." },
  { id: 10, ad: "Cheesecake",      kategori: "tatli", fiyat: 110, populer: true,  gorsel: "images/cheesecake.svg",     aciklama: "Orman meyveli sos ile servis edilen dilim." },
  { id: 11, ad: "Çikolatalı Kurabiye", kategori: "tatli", fiyat: 45, populer: false, gorsel: "images/kurabiye.svg",    aciklama: "Dışı çıtır, içi yumuşak, parça çikolatalı." },
  { id: 12, ad: "Brownie",         kategori: "tatli", fiyat: 95,  populer: false, gorsel: "images/brownie.svg",        aciklama: "Yoğun çikolatalı, cevizli ve sıcak servis." },
  { id: 13, ad: "Tereyağlı Kruvasan", kategori: "tatli", fiyat: 75, populer: false, gorsel: "images/kruvasan.svg",    aciklama: "Her sabah taze fırınlanan katmanlı hamur." }
];

// Kategori kodlarının ekranda görünen adları (nesne).
const kategoriAdlari = {
  sicak: "Sıcak",
  soguk: "Soğuk",
  tatli: "Tatlı"
};

// Çalışma saatleri: anahtar = JavaScript'in gün numarası (0 = Pazar, 1 = Pazartesi ...).
// null değeri "o gün kapalı" demektir.
const calismaSaatleri = {
  0: { acilis: 9,  kapanis: 23 },
  1: null,
  2: { acilis: 8,  kapanis: 22 },
  3: { acilis: 8,  kapanis: 22 },
  4: { acilis: 8,  kapanis: 22 },
  5: { acilis: 8,  kapanis: 22 },
  6: { acilis: 9,  kapanis: 23 }
};

const gunAdlari = ["Pazar", "Pazartesi", "Salı", "Çarşamba", "Perşembe", "Cuma", "Cumartesi"];
