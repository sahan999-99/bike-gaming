# Pedal Macerası — 2D Bisiklet Oyunu (CSK)

Tarayıcıda kurulum gerektirmeden çalışan, fizik tabanlı 2D bisiklet oyunu. **CSK** markalı bisikletini seçip özelleştir, rampalardan uç, altınlarla roket nitronu doldur, sektiren engelleri aş ve geçiş kapılarından farklı mekânlara yolculuk et.

## Özellikler

- **Kişiselleştirme (Canlı Önizlemeli):**
  - Başlangıçta **kullanıcı adı** girilebilir (HUD'da ve kask üstü etikette görünür).
  - **3 bisiklet türü:**
    - **Dağ (`mtb`):** Kalın dişli lastik, ön amortisör, yüksek zıplama ve denge.
    - **Yol (`road`):** İnce lastik, kıvrık (drop) gidon, en yüksek hız.
    - **Gravel (`gravel`):** Orta kalınlıkta lastik, drop gidon, kadro çantası, dengeli hız ve kontrol.
  - **8 farklı kadro rengi:** Turuncu, Kırmızı, Mavi, Yeşil, Mor, Sarı, Siyah, Pembe.
  - Tercihler ve en iyi skor `localStorage` içinde saklanır.
- **Ölümsüz Mod & Dengeli Fizik:**
  - Ters düşüp kafa yere çarptığında oyun bitmez; bisiklet otomatik toparlanıp `DEVAM!` ile yoluna devam eder.
  - Yüksek hız, sönümlü süspansiyon, güçlü dik tutma ve takla ödülleri (`Düz Takla` / `Ters Takla`).
- **Özel `SMY` Altınları & Hız Artışı:**
  - Normal altınlar puan (`+10`), anlık hız artışı, kısa boost ve **`+14%` nitro** verir.
  - Soldan sağa her **8 altından 1'i** büyük parlayan **`SMY`** altınıdır; `+25` puan, daha güçlü hız artışı ve **`+28%` nitro** verir.
- **Roket / Nitro (`F`):**
  - Altınlardan dolan nitro çubuğu **`F`** tuşuyla kullanılır.
  - Arkadaki roket egzozundan alev/duman efekti çıkarır ve güçlü hızlanma sağlar.
  - Aynı engele art arda **8 kez** çarpıldığında o engeli geçmeye yetecek kısa bir **kurtarma nitrosu** (`%28` minimum) verilir (`KURTARMA NİTROSU! [F]`).
- **Geçilebilir & Sektiren Engeller:**
  - **Alt engeller (`↑`):** Üzerinden zıplayarak geçilir; yana çarpınca ters tarafa seker (`SEKTİ!`), üstüne inince yukarı zıplatır (`ZIPLA!`).
  - **Üst engeller (`↓`):** Altından rahatça geçilir; zıplayıp çarpınca aşağı/ters tarafa seker (`SEKTİ!`).
- **Geçiş Kapıları & 6 Farklı Mekân:**
  - Yol boyunca seyrek yerleştirilmiş geçiş kapılarından geçildiğinde **`+100`** bonus, kısa boost ve yumuşak renk/manzara geçişiyle yeni bir mekâna geçilir:
    1. **Yeşil Vadi** — Başlangıç doğa teması
    2. **Mısır** — Büyük Piramitler, Sfenks, palmiye ağaçları, dikilitaşlar ve çöl zemini
    3. **Kapadokya** — Peribacaları, rengârenk sıcak hava balonları ve gün doğumu paleti
    4. **İstanbul** — Boğaz Köprüsü, Galata Kulesi, cami silueti, martılar, selviler ve laleler
    5. **Hatay** — Antakya taş su kemeri, kiremit çatılı taş evler, Asi Nehri yansıması ve zeytin ağaçları
    6. **Kırıkkale** — Çeşnigir Köprüsü, Kızılırmak, sanayi/kule silueti, rüzgâr gülleri, başak demetleri ve gelincikler
- **Ses & Mobil Destek:**
  - Web Audio API ile sentezlenen zil, altın, zıplama, iniş, takla, kapı geçişi, sekme ve roket sesleri.
  - Dokunmatik cihazlarda ekran üstü Sol / Sağ / Zıpla butonları.

## Kontroller

| Tuş | İşlev |
| --- | --- |
| `→` / `D` | Gaz / Havada öne eğil |
| `←` / `A` | Fren / Geri / Havada arkaya eğil |
| `W` | Ön kaldır (Wheelie) |
| `S` | Arka kaldır (Stoppie) |
| `Boşluk` / `↑` | Zıpla |
| `F` | Roket / Nitro kullan |
| `B` | Zil çal |
| `M` | Sesi aç / kapat |
| `P` / `Esc` | Duraklat / Devam et |
| `R` | Yeniden başlat |

## Çalıştırma

Herhangi bir derleme adımı veya paket kurulumu gerekmez.

1. Depoyu klonla veya dosyaları indir:
   ```bash
   git clone https://github.com/sahan999-99/bike-gaming.git
   ```
2. `index.html` dosyasını güncel bir web tarayıcısında aç.

## Proje Yapısı

```text
.
├── index.html   # Oyun arayüzü, HUD, başlangıç özelleştirme ekranı ve kontroller
├── style.css    # Arayüz, nitro barı, seçim kartları ve mobil uyumlu stiller
├── game.js      # Oyun döngüsü, fizik, bisiklet/mekân çizimleri, sesler ve engeller
└── README.md    # Proje dokümantasyonu
```

## Depolama Anahtarları (`localStorage`)

- `pedal_macerasi_best_v1` — Kayıtlı en iyi skor
- `pedal_macerasi_prefs_v1` — Kullanıcı adı, seçili bisiklet türü ve renk tercihi

## Geliştirme Notu

Proje saf HTML5 Canvas, CSS ve JavaScript (IIFE) ile yazılmıştır; harici kütüphane bağımlılığı yoktur.
