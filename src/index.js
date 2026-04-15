import chalk from 'chalk';
import { getLoadTime } from './analyzers/loadTime.js';
import { checkUnusedResources } from './analyzers/unusedResources.js';
import { checkImages } from './analyzers/imageChecker.js';
import { checkRenderBlocking } from './analyzers/renderBlocking.js';
import { getSuggestions } from './suggestions/suggestionsDB.js';
import { formatOutput, exportResults } from './utils/formatOutput.js';

/**
 * Fungsi utama untuk memeriksa performa web
 * @param {string} url - URL halaman yang akan diperiksa
 * @param {object} options - Opsi tambahan (export path, dll)
 */
export async function checkPerformance(url, options = {}) {
  console.log(chalk.blue('📊 Memulai pemeriksaan performa...'));
  console.log(chalk.gray(`URL: ${url}\n`));

  try {
    // 1. Ambil data load time dari Lighthouse
    const loadTimeData = await getLoadTime(url);

    // 2. Cek unused resources (CSS/JS)
    const unusedResources = await checkUnusedResources(url, loadTimeData);

    // 3. Cek optimasi gambar
    const imageIssues = await checkImages(url);

    // 4. Cek render-blocking resources
    const renderBlocking = await checkRenderBlocking(url, loadTimeData);

    // Kumpulkan semua hasil
    const results = {
      url,
      loadTime: loadTimeData,
      unusedResources,
      imageIssues,
      renderBlocking,
    };

    // 5. Dapatkan saran berdasarkan hasil analisis
    const suggestions = getSuggestions(results);

    // 6. Tampilkan output yang mudah dibaca
    formatOutput(results, suggestions);

    // 7. Ekspor jika diminta
    if (options.export) {
      exportResults(results, suggestions, options.export);
    }

    return results;
  } catch (error) {
    console.error(chalk.red(`❌ Error saat analisis: ${error.message}`));
    throw error;
  }
}

// Export semua fungsi yang dibutuhkan
export { getSuggestions } from './suggestions/suggestionsDB.js';
export { formatOutput, exportResults } from './utils/formatOutput.js';
