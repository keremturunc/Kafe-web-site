# Mola Kahve

Kurgusal bir mahalle kafesi için hazırlanmış, çok sayfalı ve mobil uyumlu web sitesi.
İstanbul Arel Üniversitesi · Bilgisayar Programcılığı · **Web Programlama (MBLP213)** dönem sonu projesidir.

**Canlı site:** https://KULLANICI-ADI.github.io/mola-kahve/
**Depo:** https://github.com/KULLANICI-ADI/mola-kahve

## Amaç ve hedef kullanıcı

Mola Kahve; mahalledeki öğrenci ve çalışanların menüyü incelemesini, sepet oluşturmasını ve masa ayırtmasını kolaylaştırır.
Çözdüğü ihtiyaç: kafeye gitmeden önce menüyü ve fiyatları görmek, yer bulunup bulunmadığını telefonla sormak yerine formdan rezervasyon yapmak.

## Sayfalar

| Sayfa | Dosya | İçerik |
|---|---|---|
| Ana sayfa | `index.html` | Tanıtım, "şu an açık mı?" bilgisi, hava durumuna göre içecek önerisi (API), favori ürünler |
| Menü | `menu.html` | 13 ürün; arama, kategori filtresi, sıralama; sepet paneli |
| Rezervasyon | `rezervasyon.html` | Doğrulamalı rezervasyon formu, kayıtlı rezervasyon listesi |
| Hakkımızda | `hakkinda.html` | Hikâye, çalışma saatleri, sık sorulan sorular, iletişim |

## Kullanılan teknolojiler

- HTML5 (semantik etiketler: `header`, `nav`, `main`, `section`, `article`, `aside`, `footer`)
- CSS3 (harici `style.css`, Flexbox, Grid, CSS değişkenleri, media query, karanlık tema)
- JavaScript (fonksiyonlar, diziler, nesneler, DOM, olaylar, form doğrulama)
- `fetch` ile [Open-Meteo](https://open-meteo.com/) açık hava durumu API'si (anahtar gerekmez)
- `localStorage` (sepet, rezervasyonlar, tema tercihi)
- VS Code, Git ve GitHub Pages

## Klasör yapısı

```
mola-kahve/
├── index.html  menu.html  rezervasyon.html  hakkinda.html
├── css/style.css
├── js/   veri.js  main.js  index.js  hava.js  menu.js  rezervasyon.js  hakkinda.js
├── images/   (SVG çizimler ve ekran/ klasöründe ekran görüntüleri)
└── README.md
```

## Ekran görüntüleri

| Masaüstü | Mobil |
|---|---|
| ![Ana sayfa masaüstü](images/ekran/ana-sayfa-masaustu.png) | ![Ana sayfa mobil](images/ekran/ana-sayfa-mobil.png) |
| ![Menü masaüstü](images/ekran/menu-masaustu.png) | ![Menü mobil](images/ekran/menu-mobil.png) |
| ![Rezervasyon masaüstü](images/ekran/rezervasyon-masaustu.png) | ![Rezervasyon mobil](images/ekran/rezervasyon-mobil.png) |

## Vaka çalışması

**Ne yapmak istedim?** Bir kafe sitesinin yalnızca vitrin değil, gerçekten işe yarayan bir araç olmasını: menüde arama/filtre, sepet ve rezervasyon.

**Hangi zorlukla karşılaştım?** (1) Sepetin tüm sayfalarda aynı sayıyı göstermesi. (2) Rezervasyon formunda geçmiş tarih, Pazartesi (kapalı gün) ve bugün için geçmiş saat gibi kuralların birlikte çalışması. (3) API'ye ulaşılamadığında sayfanın boş kalması.

**Nasıl çözdüm?** (1) Sepeti `localStorage`'da dizi olarak tuttum; her değişiklikte `sepet-degisti` özel olayı gönderiliyor, sayaç bu olayı dinliyor. (2) Her alan için ayrı kural fonksiyonu yazdım; fonksiyonlar boş metin ya da hata mesajı döndürüyor. (3) `fetch` çağrısını `try / catch` ve 8 saniyelik zaman aşımı ile sardım; hata olursa kullanıcıya mesaj ve favori ürünler gösteriliyor.

**Erişilebilirlik:** Görsellere alt metni, "ana içeriğe geç" bağlantısı, klavyeyle gezinme, odak çerçevesi, hata mesajları için `aria-live`, yeterli renk kontrastı.

## Kaynaklar ve etik beyan

- Tüm çizimler (`images/*.svg`) bu proje için özgün olarak hazırlanmıştır; hazır şablon kullanılmamıştır.
- Hava durumu verisi: Open-Meteo (https://open-meteo.com/).
- Kod ve rapor taslağı hazırlanırken **Claude (Anthropic) yapay zekâ asistanından yardım alınmıştır**; kodlar çalıştırılıp test edilmiştir.
- Mekân, adres, telefon ve e-posta bilgileri kurgusaldır.
