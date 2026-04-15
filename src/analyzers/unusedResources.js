import axios from 'axios';

/**
 * Mendeteksi CSS/JS yang tidak digunakan
 * @param {string} url - URL halaman yang akan diperiksa
 * @param {object} lighthouseData - Data dari Lighthouse (opsional)
 * @returns {array} - Daftar unused resources
 */
export async function checkUnusedResources(url, lighthouseData = null) {
  try {
    console.log('🔍 Memeriksa unused resources...');

    const issues = [];

    // Jika ada data Lighthouse, gunakan untuk analisis lebih akurat
    if (lighthouseData?.raw?.audits) {
      const audits = lighthouseData.raw.audits;

      // Cek unused CSS
      if (audits['unused-css-rules']?.details?.items) {
        const unusedCSS = audits['unused-css-rules'].details.items
          .filter(item => item.wastedBytes > 10000) // Hanya yang > 10KB
          .map(item => ({
            type: 'CSS',
            url: item.url || 'Unknown',
            wastedBytes: item.wastedBytes,
            wastedPercent: Math.round((item.wastedBytes / (item.totalBytes || 1)) * 100),
          }));
        issues.push(...unusedCSS);
      }

      // Cek unused JavaScript
      if (audits['unused-javascript']?.details?.items) {
        const unusedJS = audits['unused-javascript'].details.items
          .filter(item => item.wastedBytes > 10000) // Hanya yang > 10KB
          .map(item => ({
            type: 'JS',
            url: item.url || 'Unknown',
            wastedBytes: item.wastedBytes,
            wastedPercent: Math.round((item.wastedBytes / (item.totalBytes || 1)) * 100),
          }));
        issues.push(...unusedJS);
      }
    }

    // Fallback: cek manual dari HTML
    if (issues.length === 0) {
      try {
        const response = await axios.get(url, { timeout: 10000 });
        const html = response.data;

        // Extract CSS links
        const cssLinks = html.match(/<link[^>]*href=["']([^"']*\.css[^"']*)["']/gi) || [];
        for (const css of cssLinks) {
          const match = css.match(/href=["']([^"']+)["']/i);
          if (match) {
            issues.push({
              type: 'CSS',
              url: match[1],
              wastedBytes: null,
              wastedPercent: null,
              note: 'Perlu analisis manual untuk menentukan CSS yang tidak digunakan',
            });
          }
        }

        // Extract JS scripts
        const jsLinks = html.match(/<script[^>]*src=["']([^"']*\.js[^"']*)["']/gi) || [];
        for (const js of jsLinks) {
          const match = js.match(/src=["']([^"']+)["']/i);
          if (match) {
            // Cek apakah nama file mengandung library besar
            const url = match[1];
            if (url.includes('lodash') || url.includes('moment') || url.includes('jquery')) {
              issues.push({
                type: 'JS',
                url,
                wastedBytes: null,
                wastedPercent: null,
                note: 'Library besar terdeteksi, pertimbangkan untuk menggunakan import spesifik',
              });
            }
          }
        }
      } catch (err) {
        console.warn(`⚠️ Gagal fetch HTML manual: ${err.message}`);
      }
    }

    return issues;
  } catch (error) {
    console.warn(`⚠️ Gagal memeriksa unused resources: ${error.message}`);
    return [];
  }
}
