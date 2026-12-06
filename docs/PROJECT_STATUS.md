# Crown of Ashes — Proje Durumu, Kalan Görevler ve Geliştirme Fikirleri

**Sürüm Hedefi:** `v1.0.0` | **Veri Şeması:** `SCHEMA_VERSION = 2` | **Kapsam:** 8 Perde · 40 Sahne · 154 Seçenek · 13 Final

---

## 1. Yapılanlar (Tamamlanan Aşamalar)

### Çekirdek Altyapı & Arayüz (`dev-a` + `Ortak`)

- Kokpit arayüzü, `100dvh` ekran yerleşimi, klavye kısayolları (`1–6`, `M`) ve Web Audio ses/parçacık altyapısı kuruldu.
- Prizmatik Codex (`secret: true`), 8 duraklı `map_realm.webp` harita desteği, yeni eşya ikonları ve final epilog (`extraText`) desteği entegre edilip `dev-b` ile hizalandı.
- GitHub Actions CI hattı kuruldu.

### 8 Perdelik Senaryo & Veri Katmanı (`dev-b`)

- **Act I – Act VIII** arasında dallanan **40 oynanabilir sahne**, **154 seçenek**, **8 eşya** ve **39 bayrak** yazıldı.
- **13 farklı final** tamamlandı: 6 erken/alternatif final (`end_exile`, `end_chains`, `end_vow`, `end_warden`, `end_mercenary`, `end_martyr`), 5 standart büyük final (`end_shadow`, `end_lord`, `end_blade`, `end_balance`, `end_ashes`) ve 2 prizmatik gizli final (`end_dawn`, `end_usurper`).
- `SCHEMA_VERSION = 2` cilası uygulandı: 40 sahnenin tamamına mekan bazlı `sound` profilleri eklendi, 7 büyük finale dinamik Diyar Epilogları (`extraText`) yazıldı ve `smuggler_pass` tüketim mekaniği eklendi.

### Test, Denge & Otomasyon (`dev-b`)

- `js/validate.js`: Veri sözleşmesi, kırık düğüm ve diskteki görsel varlık kontrolü sıfır hatayla çalışıyor.
- `tests/simulate_endings.js`: **16/16 E2E rota `PASS`** (13 finalin tamamı doğrulanıyor).
- `tests/analyze_balance.js`: 64 başlangıç build'i üzerinde **6.912 simülasyon** çalıştırılıyor (**0 kritik denge uyarısı**, sıfır stat enflasyonu).
- `scripts/generate_graph.js`: Tüm 8 perdelik hikâye akışını `docs/STORY_GRAPH.md` içine otomatik Mermaid diyagramı olarak üretiyor.
- `scripts/check_assets.js`: Tüm `.webp` (`< 150 KB`) ve `og_preview.png` (`< 350 KB`) görsellerinin format, oran ve boyut bütçesini denetliyor.

### Görsel Varlıklar (`dev-b`)

- **12 Ana Görsel (`< 150 KB` doğrulandı):** `bg_cover.webp`, `ch_create.webp`, `map_realm.webp` ve 9 mekan görseli (`loc_road`, `loc_tavern`, `loc_camp`, `loc_forest`, `loc_harbor`, `loc_ruins`, `loc_pass`, `loc_castle`, `loc_throne`).
- **5 Ek Sahne & Final Görseli (`js/story_data.js` içine bağlandı):**
  - `loc_council.webp` (`82.6 KB`) → `s6_01`, `s6_03`, `s6_04`
  - `end_dawn.webp` (`59.0 KB`) → `end_dawn`
  - `end_usurper.webp` (`54.7 KB`) → `end_usurper`
  - `end_ashes.webp` (`46.6 KB`) → `end_ashes`
  - `end_exile.webp` (üretildi; sıkıştırma/doğrulama sonrası aktif) → `end_exile`

---

## 2. Kalan Görevler (`v1.0.0` Yayını İçin)

- **`end_exile.webp` Doğrulaması (`dev-b`):** Dosyayı `assets/images/end_exile.webp` olarak kaydedip `1280x720` `< 150 KB` `.webp` formatına sıkıştırmak, `npm test` ve `npm run check:assets` çıktısında `0 WARN / 0 FAIL` görmek.
- **`dev-b` Commit & Push (`dev-b`):** Tüm yeni görselleri, güncel `js/story_data.js` dosyasını ve `docs/PROJECT_STATUS.md` belgesini `dev-b` dalına göndermek.
- **`engine.js` İçin 2 Küçük Düzeltme (`dev-a`):**
  - `node.sound === "ambient"` olduğunda sahne görseli/mekan ipucunun ezilmemesini sağlamak (`rain` ve `siege` parçacık eşleşmeleri dahil).
  - `renderEnding` içinde `end_vow` ve `end_chains` finalleri için açık atmosfer/ses eşleşmesi kullanmak.
- **Birleşik Tarayıcı QA (`Ortak`):** Yerel sunucuda masaüstü (`1440px+`, `1366x768`) ve mobil (`375px`) görünümleri, F5 sonrası `SCHEMA_VERSION = 2` kayıt göçünü, 8 duraklı harita geçişini, `1–6` kısayollarını, Web Audio seslerini ve 13 finalin Codex kartlarını test etmek.
- **Portföy Dokümantasyonu (`dev-b` + `Ortak`):**
  - `CREDITS.md` (roller, araçlar, görsel/ses bileşenleri)
  - `docs/ARCHITECTURE.md` (8 perde · 40 sahne · 13 final mimarisi, veri sözleşmesi, test/otomasyon hattı)
  - `CHANGELOG.md` (faz ve sürüm bazlı değişiklik günlüğü)
  - `README.md` (hikâye, mekanikler, kısayollar, komutlar ve canlı vitrin)
- **Vitrin Görseli (`Ortak`):** Sosyal paylaşımlar için `assets/images/og_preview.png` (`1200x630`, `< 350 KB`) ve isteğe bağlı kısa oynanış GIF/WebP kaydı üretmek.
- **Temizlik & `v1.0.0` Yayını (`Ortak`):** Geçici/artık dosyaları temizlemek, `main` dalına birleştirmek, GitHub Pages kontrolünü yapmak ve `v1.0.0` etiketini yayınlamak.

---

## 3. Yapılabilecekler (Bonus & `v1.1` Fikirleri)

### Hızlı Görsel Akış Cilaları (Yeni Görsel Gerektirmez)

- `s7_01` (_Eve of the Siege_) sahnesini `loc_camp.webp` yaparak Act VI sonu + Act VII'deki 6 sahnelik üst üste `loc_castle.webp` bloğunu kırmak.
- `end_shadow` finalini `loc_council.webp` yaparak Act VIII'deki `loc_throne.webp` akışından final anında görsel olarak ayırmak.

### Oynanış & Arayüz Deneyimi

- **Tek Tıkla Chronicle / Yolculuk Karnesi Kopyalama (`dev-a`):** Final ekranında karakter adı, arketip, ulaşılan final, statlar, eşyalar ve kritik bayrakları tek tıkla panoya kopyalanabilir özet olarak sunmak.
- **Daktilo Hızı & Hareket Azaltma (`dev-a`):** Tekrar oynayanlar için anında metin gösterimi (`instant` mod) ve `prefers-reduced-motion` desteği eklemek.
- **Gizli Final İpuçları (`dev-a` + `dev-b`):** `end_dawn` ve `end_usurper` prizmatik kartları kilitliyken spoiler vermeden yön gösteren kısa ipuçları eklemek.
- **Anlık Kazanım Vurgusu (`dev-a`):** Yeni stat, eşya veya bayrak kazanıldığında oyuncuya daha belirgin görsel geri bildirim vermek.

### Canlılık, Görsel Zenginleştirme & Altyapı (`v1.1`)

- **İnce Parallax & Nefes Alan Sahne Hareketi:** Sahne görsellerine hafif CSS ölçek/kaydırma hareketi ve sahne ruhuna duyarlı parçacık yoğunluğu eklemek.
- **Kalan Finallere Özel Görseller:** `end_lord`, `end_chains`, `end_blade` ve `end_balance` için özel bitiş illüstrasyonları üretmek.
- **CI `--strict` Görsel Kontrolü:** `og_preview.png` eklendikten sonra CI hattında `npm run check:assets -- --strict` çalıştırmak.
- **EN / TR Çift Dil Desteği:** Veri odaklı `story_data.js` yapısını kullanarak tek tıkla İngilizce ve Türkçe arasında geçiş sağlayan dil katmanı eklemek.
