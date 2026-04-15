/**
 * Database saran perbaikan berdasarkan masalah yang terdeteksi
 */

export const suggestionsDB = {
  // Load Time
  'slow-load': {
    title: 'Load Time Lambat',
    suggestions: [
      'Kompres gambar atau gunakan format modern seperti WebP/AVIF',
      'Aktifkan lazy loading untuk gambar di bawah viewport',
      'Gunakan CDN untuk mendistribusikan konten lebih cepat',
      'Minify file CSS, JS, dan HTML',
      'Pertimbangkan server-side rendering (SSR) atau static site generation (SSG)',
    ],
  },

  // Total Requests
  'too-many-requests': {
    title: 'Terlalu Banyak Request',
    suggestions: [
      'Gabungkan file CSS/JS kecil menjadi satu file',
      'Gunakan CSS sprites untuk gambar kecil',
      'Implementasikan HTTP/2 untuk multiplexing',
      'Inline CSS/JS kritis langsung ke HTML',
      'Gunakan teknik code splitting untuk memecah bundle',
    ],
  },

  // Total File Size
  'large-file-size': {
    title: 'Ukuran File Terlalu Besar',
    suggestions: [
      'Kompres semua gambar (gunakan TinyPNG, Squoosh, atau plugin build)',
      'Hapus CSS/JS yang tidak digunakan dengan tree-shaking',
      'Gunakan gzip atau Brotli compression di server',
      'Pertimbangkan untuk menggunakan library yang lebih ringan',
    ],
  },

  // Unused CSS
  'unused-css': {
    title: 'CSS Tidak Digunakan',
    suggestions: [
      'Gunakan PurgeCSS atau UnCSS untuk menghapus CSS yang tidak terpakai',
      'Pisahkan critical CSS dan inline di <head>',
      'Load CSS non-kritis dengan cara async (gunakan media="print")',
      'Pertimbangkan CSS-in-JS untuk styling yang lebih terkontrol',
    ],
  },

  // Unused JS
  'unused-js': {
    title: 'JavaScript Tidak Digunakan',
    suggestions: [
      'Ganti import penuh dengan import spesifik (misal: lodash → lodash.debounce)',
      'Gunakan dynamic import() untuk code splitting',
      'Aktifkan tree-shaking di bundler (Webpack/Vite/Rollup)',
      'Hapus library yang tidak digunakan atau cari alternatif yang lebih ringan',
      'Gunakan lazy loading untuk komponen yang tidak langsung tampil',
    ],
  },

  // Image Format
  'image-format': {
    title: 'Format Gambar Tidak Optimal',
    suggestions: [
      'Konversi JPG/PNG ke WebP atau AVIF untuk menghemat 50-80% ukuran',
      'Gunakan Squoosh CLI atau plugin Vite/Webpack untuk konversi otomatis',
      'Gunakan tag <picture> untuk memberikan fallback format',
      'Pastikan ukuran gambar sesuai dengan display (jangan lebih besar dari yang diperlukan)',
    ],
  },

  // Lazy Loading
  'lazy-loading': {
    title: 'Tidak Ada Lazy Loading',
    suggestions: [
      'Tambahkan atribut loading="lazy" pada tag <img>',
      'Gunakan Intersection Observer API untuk lazy loading custom',
      'Pastikan gambar di atas fold (hero, banner) tetap load normal',
      'Untuk background image, gunakan teknik lazy load dengan JavaScript',
    ],
  },

  // Missing Dimensions
  'missing-dimensions': {
    title: 'Dimensi Gambar Tidak Ditentukan',
    suggestions: [
      'Selalu tentukan atribut width dan height pada <img>',
      'Gunakan CSS aspect-ratio untuk menjaga proporsi',
      'Hal ini mencegah Cumulative Layout Shift (CLS) yang buruk untuk UX',
    ],
  },

  // Render Blocking CSS
  'render-blocking-css': {
    title: 'CSS Blocking Render',
    suggestions: [
      'Inline critical CSS langsung di <head>',
      'Load CSS non-kritis dengan media="print" lalu swap dengan JavaScript',
      'Gunakan teknik critical CSS extraction',
      'Pertimbangkan untuk menggunakan link preload untuk font penting',
    ],
  },

  // Render Blocking JS
  'render-blocking-js': {
    title: 'JavaScript Blocking Render',
    suggestions: [
      'Tambahkan atribut async atau defer pada tag <script>',
      'Pindahkan script ke bawah halaman (sebelum </body>)',
      'Gunakan dynamic import() untuk script yang tidak kritis',
      'Inline script kecil yang diperlukan untuk render awal',
    ],
  },
};

/**
 * Mendapatkan saran berdasarkan hasil analisis
 * @param {object} results - Hasil dari semua analyzer
 * @returns {array} - Daftar saran yang relevan
 */
export function getSuggestions(results) {
  const suggestions = [];

  // Cek Load Time
  if (results.loadTime?.loadTimeSeconds && results.loadTime.loadTimeSeconds > 2) {
    suggestions.push({
      category: 'slow-load',
      data: results.loadTime,
      ...suggestionsDB['slow-load'],
    });
  }

  // Cek Total Requests
  if (results.loadTime?.totalRequests && results.loadTime.totalRequests > 20) {
    suggestions.push({
      category: 'too-many-requests',
      data: results.loadTime,
      ...suggestionsDB['too-many-requests'],
    });
  }

  // Cek Total File Size
  if (results.loadTime?.totalSizeBytes && results.loadTime.totalSizeBytes > 500000) {
    suggestions.push({
      category: 'large-file-size',
      data: results.loadTime,
      ...suggestionsDB['large-file-size'],
    });
  }

  // Cek Unused CSS/JS
  if (results.unusedResources && results.unusedResources.length > 0) {
    const hasUnusedCSS = results.unusedResources.some(r => r.type === 'CSS');
    const hasUnusedJS = results.unusedResources.some(r => r.type === 'JS');

    if (hasUnusedCSS) {
      suggestions.push({
        category: 'unused-css',
        data: results.unusedResources.filter(r => r.type === 'CSS'),
        ...suggestionsDB['unused-css'],
      });
    }

    if (hasUnusedJS) {
      suggestions.push({
        category: 'unused-js',
        data: results.unusedResources.filter(r => r.type === 'JS'),
        ...suggestionsDB['unused-js'],
      });
    }
  }

  // Cek Image Issues
  if (results.imageIssues && results.imageIssues.length > 0) {
    const formatIssues = results.imageIssues.filter(i => i.type === 'format');
    const lazyLoadingIssues = results.imageIssues.filter(i => i.type === 'lazy-loading');
    const dimensionIssues = results.imageIssues.filter(i => i.type === 'missing-dimensions');

    if (formatIssues.length > 0) {
      suggestions.push({
        category: 'image-format',
        data: formatIssues,
        ...suggestionsDB['image-format'],
      });
    }

    if (lazyLoadingIssues.length > 0) {
      suggestions.push({
        category: 'lazy-loading',
        data: lazyLoadingIssues,
        ...suggestionsDB['lazy-loading'],
      });
    }

    if (dimensionIssues.length > 0) {
      suggestions.push({
        category: 'missing-dimensions',
        data: dimensionIssues,
        ...suggestionsDB['missing-dimensions'],
      });
    }
  }

  // Cek Render Blocking
  if (results.renderBlocking && results.renderBlocking.length > 0) {
    const blockingCSS = results.renderBlocking.filter(r => r.type === 'CSS');
    const blockingJS = results.renderBlocking.filter(r => r.type === 'JS');

    if (blockingCSS.length > 0) {
      suggestions.push({
        category: 'render-blocking-css',
        data: blockingCSS,
        ...suggestionsDB['render-blocking-css'],
      });
    }

    if (blockingJS.length > 0) {
      suggestions.push({
        category: 'render-blocking-js',
        data: blockingJS,
        ...suggestionsDB['render-blocking-js'],
      });
    }
  }

  return suggestions;
}
