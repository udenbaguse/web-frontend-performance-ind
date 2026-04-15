# Changelog

Semua perubahan penting pada project ini akan didokumentasikan di file ini.

Format ini berdasarkan [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
dan project ini mengikuti [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Planned
- Support untuk mobile emulation di Lighthouse
- Analisis font loading performance
- Deteksi penggunaan CDN yang tidak optimal
- Export hasil ke HTML report
- Integration dengan CI/CD pipeline
- Integrasi dengan bundler untuk mengecek konfigurasi vite/webpack (sudah enable code splitting, tree shaking, dll)
- Mode team yang menyimpan baseline performance untuk membandingkan hasil pemerikaan terbaru dengan baseline.
- Plugin untuk framework seperti React, Vue , Svelte yang bisa menjalankan pemeriksaan otomatis saat build.
- Database saran yang lengkap berdasarkan teknologi yang digunakan (misal: saran khusus untuk Next.js, Nuxt.js, Gatsby.js)

## [1.0.0] - 2026-04-16

### 🎉 Initial Release

#### ✨ Fitur Utama
- **CLI Tool dengan 1 Perintah**
  - Support mode Local (http://localhost)
  - Support mode Production (https://public-url)
  - Export hasil ke JSON dan CSV
  - Output CLI dengan warna (chalk + cli-table3)

- **Parameter Performa yang Diperiksa**
  - ⏱️ **Load Time** - Pengukuran waktu load dengan Lighthouse + fallback HTTP
  - 📦 **Total Requests** - Jumlah request HTTP yang dilakukan
  - 📏 **Total File Size** - Ukuran total semua resources
  - 🗑️ **Unused Resources** - Deteksi CSS/JS yang tidak digunakan
  - 🖼️ **Image Optimization** - Cek format gambar, lazy loading, dan dimensi
  - 🚧 **Render Blocking** - Deteksi CSS/JS yang blocking render

- **Saran Perbaikan yang Actionable**
  - Database saran dalam Bahasa Indonesia
  - Saran spesifik berdasarkan masalah yang terdeteksi
  - Tips praktis yang langsung bisa diterapkan

- **Fallback Method**
  - HTTP-based measurement ketika Lighthouse tidak tersedia
  - Graceful degradation untuk berbagai environment

#### 🛠️ Teknologi
- **lighthouse** - Performance auditing dari Google
- **axios** - HTTP client untuk fetch halaman & resources
- **chalk** - Terminal output berwarna
- **cli-table3** - Tabel formatting untuk CLI
- **commander** - CLI framework
- **image-size** - Image dimension checking

#### 📦 NPM Scripts
- `npm run check` - Cek URL custom
- `npm run check:local` - Cek localhost:3000
- `npm run check:prod` - Cek production URL
- `npm run check:export-json` - Export ke JSON
- `npm run check:export-csv` - Export ke CSV
- `npm start` - Tampilkan bantuan
- `npm test` - Test dengan example.com

#### 📝 Dokumentasi
- README.md lengkap dengan contoh penggunaan
- NPM_SCRIPTS.md dokumentasi semua npm scripts
- PROMPT.txt spesifikasi project
- .gitignore untuk version control

---

<!-- ## Template untuk Release Masa Depan

## [x.y.z] - YYYY-MM-DD

### ✨ Added
- Fitur baru yang ditambahkan

### 🔧 Changed
- Perubahan pada fitur yang sudah ada

### 🗑️ Deprecated
- Fitur yang akan dihapus di versi mendatang

### ❌ Removed
- Fitur yang dihapus

### 🐛 Fixed
- Bug yang diperbaiki

### ⚠️ Security
- Perbaikan keamanan

[Unreleased]: https://github.com/udenbaguse/web-frontend-performance-ind/compare/v1.0.0...HEAD
[1.0.0]: https://github.com/udenbaguse/web-frontend-performance-ind/releases/tag/v1.0.0 -->
