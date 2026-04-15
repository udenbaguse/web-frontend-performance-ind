import axios from 'axios';

/**
 * Mendeteksi file CSS/JS yang blocking render
 * @param {string} url - URL halaman yang akan diperiksa
 * @param {object} lighthouseData - Data dari Lighthouse (opsional)
 * @returns {array} - Daftar render-blocking resources
 */
export async function checkRenderBlocking(url, lighthouseData = null) {
  try {
    console.log('🔍 Memeriksa render-blocking resources...');

    const issues = [];

    // Jika ada data Lighthouse, gunakan untuk hasil lebih akurat
    if (lighthouseData?.raw?.audits) {
      const audits = lighthouseData.raw.audits;

      if (audits['render-blocking-resources']?.details?.items) {
        const blockingResources = audits['render-blocking-resources'].details.items;
        
        for (const resource of blockingResources) {
          issues.push({
            url: resource.url || 'Unknown',
            wastedMs: resource.wastedMs || 0,
            type: resource.type || 'Unknown',
          });
        }
      }
    }

    // Fallback: cek manual dari HTML
    if (issues.length === 0) {
      try {
        const response = await axios.get(url, { timeout: 10000 });
        const html = response.data;

        // Cek CSS di <head> tanpa async/defer
        const headMatch = html.match(/<head[^>]*>([\s\S]*?)<\/head>/i);
        if (headMatch) {
          const headContent = headMatch[1];

          // Cari link CSS yang tidak memiliki media="print" atau preload
          const cssLinks = headContent.match(/<link[^>]*rel=["']stylesheet["'][^>]*>/gi) || [];
          for (const cssLink of cssLinks) {
            if (!cssLink.includes('media="print"') && !cssLink.includes("media='print'")) {
              const hrefMatch = cssLink.match(/href=["']([^"']+)["']/i);
              if (hrefMatch) {
                issues.push({
                  url: hrefMatch[1],
                  wastedMs: null,
                  type: 'CSS',
                  note: 'CSS file ini blocking render, pertimbangkan untuk critical CSS inline',
                });
              }
            }
          }

          // Cari script JS di <head> tanpa async/defer
          const jsScripts = headContent.match(/<script[^>]*src=["']([^"']+)["'][^>]*>/gi) || [];
          for (const script of jsScripts) {
            if (!script.includes('async') && !script.includes('defer')) {
              const srcMatch = script.match(/src=["']([^"']+)["']/i);
              if (srcMatch) {
                issues.push({
                  url: srcMatch[1],
                  wastedMs: null,
                  type: 'JS',
                  note: 'JS file ini blocking render, tambahkan async atau defer',
                });
              }
            }
          }
        }
      } catch (err) {
        console.warn(`⚠️ Gagal fetch HTML manual: ${err.message}`);
      }
    }

    return issues;
  } catch (error) {
    console.warn(`⚠️ Gagal memeriksa render-blocking resources: ${error.message}`);
    return [];
  }
}
