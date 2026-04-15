# NPM Scripts - Web Frontend Performance Indicator

Dokumen ini menjelaskan semua perintah `npm run` yang tersedia setelah instalasi.

## 📋 Daftar Perintah

### 1. `npm run check -- <url>`
Menjalankan pemeriksaan performa pada URL yang kamu tentukan.

**Contoh:**
```bash
npm run check -- https://example.com
npm run check -- http://localhost:3000
npm run check -- https://mywebsite.com
```

### 2. `npm run check:local`
Menjalankan pemeriksaan pada server local development (default: `http://localhost:3000`).

**Contoh:**
```bash
# Pastikan server lokal kamu berjalan dulu di port 3000
npm run check:local
```

**Custom Port:**
Jika server lokal kamu berjalan di port yang berbeda, edit `package.json`:
```json
"check:local": "node bin/cli.js check http://localhost:<port-kamu>"
```

### 3. `npm run check:prod`
Menjalankan pemeriksaan pada URL production (default: `https://example.com`).

**Contoh:**
```bash
# Edit package.json untuk mengubah URL default
npm run check:prod
```

**Custom URL:**
Edit `package.json`:
```json
"check:prod": "node bin/cli.js check https://your-production-url.com"
```

### 4. `npm run check:export-json`
Menjalankan pemeriksaan dan mengekspor hasil ke file JSON (`result.json`).

**Contoh:**
```bash
npm run check:export-json
```

**Output:**
File `result.json` akan dibuat di root directory dengan format:
```json
{
  "url": "https://example.com",
  "timestamp": "2026-04-15T...",
  "metrics": {
    "loadTime": {...},
    "unusedResources": [...],
    "imageIssues": [...],
    "renderBlocking": [...]
  },
  "suggestions": [...]
}
```

### 5. `npm run check:export-csv`
Menjalankan pemeriksaan dan mengekspor hasil ke file CSV (`result.csv`).

**Contoh:**
```bash
npm run check:export-csv
```

**Output:**
File `result.csv` akan dibuat dengan format spreadsheet yang mudah dibaca.

### 6. `npm start`
Menampilkan bantuan CLI (help message) untuk melihat semua command yang tersedia.

**Contoh:**
```bash
npm start
```

**Output:**
```
Usage: web-frontend-performance-ind [options] [command]

Periksa performa frontend web dengan mudah dalam Bahasa Indonesia!

Options:
  -V, --version          output the version number
  -h, --help             display help for command

Commands:
  check [options] <url>  Periksa performa halaman dari URL yang diberikan
  help [command]         display help for command
```

### 7. `npm test`
Menjalankan test dengan URL contoh (`https://example.com`).

**Contoh:**
```bash
npm test
```

Sama dengan `npm run check:prod` tapi digunakan untuk testing purposes.

## 🎯 Workflow Contoh

### Development Workflow:
```bash
# 1. Pastikan server lokal berjalan
# 2. Cek performa lokal
npm run check:local

# 3. Fix issues yang terdeteksi

# 4. Cek lagi setelah fix
npm run check:local
```

### Production Workflow:
```bash
# 1. Cek performa production
npm run check:prod

# 2. Ekspor hasil untuk dokumentasi
npm run check:export-json

# 3. Fix issues berdasarkan saran

# 4. Cek lagi setelah fix
npm run check:prod
```

### Custom URL Workflow:
```bash
# Cek URL tertentu
npm run check -- https://staging.myapp.com

# Ekspor dengan nama file custom
npx web-frontend-performance-ind check https://staging.myapp.com --export=staging-result.json
```

## 📝 Tips

1. **Tambahkan ke package.json project kamu:**
   ```json
   {
     "scripts": {
       "perf:check": "web-frontend-performance-ind check",
       "perf:local": "web-frontend-performance-ind check http://localhost:3000",
       "perf:prod": "web-frontend-performance-ind check https://myapp.com"
     }
   }
   ```

2. **Gunakan di CI/CD:**
   ```bash
   npm run check:prod -- --export=performance-report.json
   ```

3. **Kombinasikan dengan pre-deploy hook:**
   ```json
   {
     "scripts": {
       "predeploy": "npm run check:prod"
     }
   }
   ```

## ❓ Troubleshooting

### Command tidak ditemukan:
Pastikan sudah install dependencies:
```bash
npm install
```

### Port localhost salah:
Edit `package.json` bagian `check:local` untuk menyesuaikan port.

### Hasil export tidak muncul:
Cek apakah ada write permission di directory project.

---

**Happy Performance Testing! 🚀**
