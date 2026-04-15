import axios from 'axios';

/**
 * Mengecek optimasi gambar
 * @param {string} url - URL halaman yang akan diperiksa
 * @returns {array} - Daftar masalah gambar
 */
export async function checkImages(url) {
  try {
    console.log('🔍 Memeriksa optimasi gambar...');

    const issues = [];
    const baseUrl = new URL(url).origin;

    // Fetch halaman HTML
    const response = await axios.get(url, { timeout: 10000 });
    const html = response.data;

    // Extract semua tag img
    const imgTags = html.match(/<img[^>]+>/gi) || [];

    for (const imgTag of imgTags) {
      const srcMatch = imgTag.match(/src=["']([^"']+)["']/i);
      const altMatch = imgTag.match(/alt=["']([^"']*)["']/i);
      
      if (!srcMatch) continue;

      let src = srcMatch[1];
      const alt = altMatch ? altMatch[1] : '';

      // Resolve relative URL
      if (src.startsWith('/')) {
        src = baseUrl + src;
      } else if (!src.startsWith('http')) {
        src = baseUrl + '/' + src;
      }

      // Cek ekstensi file
      const ext = src.split('.').pop().toLowerCase().split('?')[0];
      const nonOptimizedFormats = ['jpg', 'jpeg', 'png', 'bmp', 'tiff'];

      if (nonOptimizedFormats.includes(ext)) {
        issues.push({
          type: 'format',
          url: src,
          alt,
          currentFormat: ext,
          suggestedFormat: 'WebP',
          potentialSavings: '~60%',
          message: `Gambar ${src.split('/').pop()} (${ext}) bisa dikonversi ke WebP untuk menghemat ~60% ukuran`,
        });
      }

      // Cek apakah ada atribut loading="lazy"
      if (!imgTag.includes('loading="lazy"') && !imgTag.includes("loading='lazy'")) {
        // Cek apakah gambar di atas fold (biasanya gambar pertama atau hero)
        const isAboveFold = imgTags.indexOf(imgTag) === 0 || 
                           imgTag.includes('hero') || 
                           imgTag.includes('banner') ||
                           imgTag.includes('header');

        if (!isAboveFold) {
          issues.push({
            type: 'lazy-loading',
            url: src,
            alt,
            message: `Gambar ${src.split('/').pop()} sebaiknya gunakan lazy loading untuk meningkatkan performa`,
          });
        }
      }

      // Cek apakah ada atribut width dan height
      const hasWidth = imgTag.includes('width=');
      const hasHeight = imgTag.includes('height=');
      
      if (!hasWidth || !hasHeight) {
        issues.push({
          type: 'missing-dimensions',
          url: src,
          alt,
          message: `Gambar ${src.split('/').pop()} tidak memiliki atribut width/height, dapat menyebabkan layout shift`,
        });
      }
    }

    return issues;
  } catch (error) {
    console.warn(`⚠️ Gagal memeriksa gambar: ${error.message}`);
    return [];
  }
}
