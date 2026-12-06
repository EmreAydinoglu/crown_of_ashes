# Crown of Ashes — Proje Durumu ve v1.1 Yol Haritası

**Mevcut Sürüm:** `v1.0.0` (Final Cila Paketi) | **Veri Şeması:** `SCHEMA_VERSION = 2` | **Kapsam:** 8 Perde · 40 Sahne · 154 Seçenek · 13 Final

---

## 1. Tamamlanan Kapsam (`v1.0.0`)

* **8 Perdelik Dallanan Senaryo (`js/story_data.js`):** 40 oynanabilir sahne, 154 seçenek, 8 eşya, 39 bayrak, 6 erken/alternatif final, 5 standart büyük final, 2 prizmatik gizli final (`end_dawn`, `end_usurper`) ve 7 dinamik Diyar Epilogu (`extraText`).
* **Kokpit Motoru, Ses & Atmosfer (`js/engine.js`, `css/style.css`):** `100dvh` duyarlı arayüz, `SCHEMA_VERSION = 2` kayıt göçü, 8 duraklı harita geçişi, Web Audio prosedürel ses motoru, 8 parçacık hava durumu modu (`resolveSceneMood` + `end_vow` / `end_chains` eşleşmeleri dahil), Prizmatik Codex, 12 başarım, Yemin Pusulası ve `?debug=1` QA çekmecesi.
* **16-Bit Görsel Paket (`18/18 STRICT PASS`):** 17 optimize `.webp` (`< 150 KB`) görsel (kapak, karakter oluşturma, 8 duraklı harita, 10 mekan, 4 özel final) + `assets/images/og_preview.png` (`1200x630`, `44.3 KB`).
* **Otomasyon & Test Hattı:** `js/validate.js`, `tests/simulate_endings.js` (16/16 E2E), `tests/analyze_balance.js` (6.912 simülasyon / 0 kritik uyarı), `scripts/generate_graph.js` (`docs/STORY_GRAPH.md`) ve `scripts/check_assets.js --strict`.
* **Portföy Dokümantasyonu & Temizlik:** `README.md`, `docs/ARCHITECTURE.md`, `CHANGELOG.md`, `CREDITS.md` tamamlandı; prototip artıkları (`js/story_data.stub.js`, `.gitkeep`) temizlendi.

---

## 2. Kapanış Kontrolü

* `.github/workflows/ci.yml` içine `node scripts/check_assets.js --strict` adımı kontrolü.
* Yerel tarayıcıda (`?debug=1`) birleşik QA ve GitHub Pages canlı bağlantı doğrulaması.
* `dev-b` → `main` birleştirme ve son sürüm etiketi (`v1.0.1` veya güncel `v1.0.0`).

---

## 3. Gelecek Sürüm Fikirleri (`v1.1+`)

* **İngilizce / Türkçe Çift Dil Desteği:** Veri odaklı `story_data.js` mimarisi üzerine tek tıkla `EN` / `TR` geçiş katmanı.
* **Kalan Büyük Finallere Özel Görseller:** `end_lord`, `end_chains`, `end_blade` ve `end_balance` için özel bitiş illüstrasyonları.
* **CSS Temizliği:** `css/style.css` sonundaki `?debug=1` QA çekmece kurallarının tek seçici setine sadeleştirilmesi.
* **Oynanış Vitrin Kaydı:** `README.md` için kısa oynanış GIF/WebP demosu.
