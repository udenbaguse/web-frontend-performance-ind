import chalk from 'chalk';
import Table from 'cli-table3';
import { writeFileSync } from 'fs';
import { extname } from 'path';

/**
 * Format bytes ke human-readable format
 */
function formatBytes(bytes) {
  if (!bytes || bytes === null) return 'N/A';
  if (bytes === 0) return '0 Bytes';
  
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  
  return Math.round((bytes / k) * 100) / 100 + ' ' + sizes[i];
}

/**
 * Format seconds ke human-readable format
 */
function formatSeconds(seconds) {
  if (!seconds || seconds === null) return 'N/A';
  return seconds.toFixed(1) + ' detik';
}

/**
 * Mendapatkan status icon berdasarkan kondisi
 */
function getStatusIcon(isGood, isWarning) {
  if (isGood) return chalk.green('✅');
  if (isWarning) return chalk.yellow('⚠️');
  return chalk.red('❌');
}

/**
 * Format dan tampilkan output hasil analisis
 */
export function formatOutput(results, suggestions) {
  console.log('\n');
  console.log(chalk.blue('═'.repeat(80)));
  console.log(chalk.blue('📊 Web Frontend Performance -> Indonesia'));
  console.log(chalk.blue('═'.repeat(80)));
  console.log(chalk.blue('URL yang diperiksa: ') + chalk.white(results.url));
  console.log(chalk.blue('─'.repeat(80)));

  // Load Time
  const loadTime = results.loadTime?.loadTimeSeconds;
  if (loadTime !== null && loadTime !== undefined) {
    const isGood = loadTime < 2;
    const isWarning = loadTime >= 2 && loadTime < 3;
    const icon = getStatusIcon(isGood, isWarning);
    const statusText = isGood ? '(ideal)' : isWarning ? '(perlu perhatian)' : '(bermasalah)';
    console.log(`${icon} ${chalk.bold('Load Time:')} ${formatSeconds(loadTime)} ${chalk.gray(statusText)}`);
    
    if (!isGood) {
      console.log(chalk.gray('   💡 Saran: Kompres gambar, gunakan lazy loading, atau optimasi critical rendering path'));
    }
  } else {
    console.log(`${chalk.yellow('⚠️')} ${chalk.bold('Load Time:')} ${chalk.yellow('Tidak dapat diukur')}`);
  }

  // Total Requests
  const totalRequests = results.loadTime?.totalRequests;
  if (totalRequests !== null && totalRequests !== undefined) {
    const isGood = totalRequests < 20;
    const isWarning = totalRequests >= 20 && totalRequests < 50;
    const icon = getStatusIcon(isGood, isWarning);
    const statusText = isGood ? '(ideal)' : isWarning ? '(perlu perhatian)' : '(bermasalah)';
    console.log(`${icon} ${chalk.bold('Total Requests:')} ${totalRequests} ${chalk.gray(statusText)}`);
    
    if (!isGood) {
      console.log(chalk.gray('   💡 Saran: Gabungkan file CSS/JS, gunakan sprites, atau implementasikan code splitting'));
    }
  }

  // Total File Size
  const totalSize = results.loadTime?.totalSizeBytes;
  if (totalSize !== null && totalSize !== undefined) {
    const isGood = totalSize < 500000; // 500KB
    const isWarning = totalSize >= 500000 && totalSize < 1000000; // 500KB - 1MB
    const icon = getStatusIcon(isGood, isWarning);
    const statusText = isGood ? '(ideal)' : isWarning ? '(perlu diperkecil)' : '(terlalu besar)';
    console.log(`${icon} ${chalk.bold('Total File Size:')} ${formatBytes(totalSize)} ${chalk.gray(statusText)}`);
    
    if (!isGood) {
      console.log(chalk.gray('   💡 Saran: Kompres gambar & hapus CSS/JS yang tidak terpakai'));
    }
  }

  // Unused Resources
  if (results.unusedResources && results.unusedResources.length > 0) {
    console.log(`\n${chalk.red('❌')} ${chalk.bold('Unused Resources:')}`);
    
    const unusedCSS = results.unusedResources.filter(r => r.type === 'CSS');
    const unusedJS = results.unusedResources.filter(r => r.type === 'JS');

    if (unusedCSS.length > 0) {
      for (const css of unusedCSS.slice(0, 3)) {
        const wastedInfo = css.wastedBytes ? ` (${formatBytes(css.wastedBytes)}, ${css.wastedPercent}% tidak terpakai)` : '';
        console.log(chalk.gray(`   - CSS: ${css.url}${wastedInfo}`));
      }
      console.log(chalk.gray('   💡 Saran: Gunakan PurgeCSS atau pisahkan critical CSS'));
    }

    if (unusedJS.length > 0) {
      for (const js of unusedJS.slice(0, 3)) {
        const wastedInfo = js.wastedBytes ? ` (${formatBytes(js.wastedBytes)}, ${js.wastedPercent}% tidak terpakai)` : '';
        console.log(chalk.gray(`   - JS: ${js.url}${wastedInfo}`));
      }
      console.log(chalk.gray('   💡 Saran: Gunakan import spesifik atau aktifkan tree-shaking'));
    }
  }

  // Image Issues
  if (results.imageIssues && results.imageIssues.length > 0) {
    console.log(`\n${chalk.red('❌')} ${chalk.bold('Image Optimization:')}`);
    
    const formatIssues = results.imageIssues.filter(i => i.type === 'format');
    const lazyIssues = results.imageIssues.filter(i => i.type === 'lazy-loading');

    if (formatIssues.length > 0) {
      for (const img of formatIssues.slice(0, 3)) {
        console.log(chalk.gray(`   - ${img.url.split('/').pop()} (${img.currentFormat}) -> bisa dikonversi ke ${img.suggestedFormat} (${img.potentialSavings})`));
      }
      console.log(chalk.gray('   💡 Saran: Gunakan Squoosh CLI atau plugin bundler untuk konversi otomatis'));
    }

    if (lazyIssues.length > 0) {
      console.log(chalk.gray(`   - ${lazyIssues.length} gambar tidak menggunakan lazy loading`));
      console.log(chalk.gray('   💡 Saran: Tambahkan loading="lazy" pada tag <img>'));
    }
  }

  // Render Blocking
  if (results.renderBlocking && results.renderBlocking.length > 0) {
    console.log(`\n${chalk.red('❌')} ${chalk.bold('Render Blocking Resources:')}`);
    
    for (const resource of results.renderBlocking.slice(0, 5)) {
      const wastedInfo = resource.wastedMs ? ` (memblokir ${resource.wastedMs}ms)` : '';
      console.log(chalk.gray(`   - ${resource.type}: ${resource.url}${wastedInfo}`));
    }
    
    const hasCSS = results.renderBlocking.some(r => r.type === 'CSS');
    const hasJS = results.renderBlocking.some(r => r.type === 'JS');
    
    if (hasCSS) {
      console.log(chalk.gray('   💡 Saran: Inline critical CSS, load CSS non-kritis dengan media="print"'));
    }
    if (hasJS) {
      console.log(chalk.gray('   💡 Saran: Tambahkan async atau defer pada tag <script>'));
    }
  }

  // Saran Perbaikan
  if (suggestions && suggestions.length > 0) {
    console.log(`\n${chalk.blue('─'.repeat(80))}`);
    console.log(chalk.blue('💡 Saran Perbaikan:'));
    console.log(chalk.blue('─'.repeat(80)));

    let suggestionNumber = 1;
    for (const suggestion of suggestions) {
      console.log(chalk.yellow(`\n${suggestionNumber}. ${suggestion.title}`));
      for (const tip of suggestion.suggestions.slice(0, 2)) {
        console.log(chalk.gray(`   • ${tip}`));
      }
      suggestionNumber++;
    }
  }

  console.log(`\n${chalk.blue('═'.repeat(80))}`);
  console.log('\n');
}

/**
 * Ekspor hasil ke file CSV atau JSON
 */
export function exportResults(results, suggestions, filePath) {
  const ext = extname(filePath).toLowerCase();

  try {
    if (ext === '.json') {
      const jsonData = JSON.stringify({
        url: results.url,
        timestamp: new Date().toISOString(),
        metrics: {
          loadTime: results.loadTime,
          unusedResources: results.unusedResources,
          imageIssues: results.imageIssues,
          renderBlocking: results.renderBlocking,
        },
        suggestions: suggestions.map(s => ({
          category: s.category,
          title: s.title,
          tips: s.suggestions,
        })),
      }, null, 2);
      
      writeFileSync(filePath, jsonData, 'utf8');
      console.log(chalk.green(`✅ Hasil berhasil diekspor ke ${filePath}`));
    } else if (ext === '.csv') {
      let csv = 'Metric,Value,Status\n';
      
      if (results.loadTime?.loadTimeSeconds !== null) {
        csv += `Load Time,${results.loadTime.loadTimeSeconds}s,${results.loadTime.loadTimeSeconds < 2 ? 'Good' : 'Needs Improvement'}\n`;
      }
      if (results.loadTime?.totalRequests !== null) {
        csv += `Total Requests,${results.loadTime.totalRequests},${results.loadTime.totalRequests < 20 ? 'Good' : 'Needs Improvement'}\n`;
      }
      if (results.loadTime?.totalSizeBytes !== null) {
        csv += `Total File Size,${results.loadTime.totalSizeBytes} bytes,${results.loadTime.totalSizeBytes < 500000 ? 'Good' : 'Needs Improvement'}\n`;
      }
      
      csv += '\nUnused Resources\n';
      if (results.unusedResources) {
        for (const resource of results.unusedResources) {
          csv += `${resource.type},${resource.url},${resource.wastedBytes || 'N/A'} bytes\n`;
        }
      }
      
      csv += '\nImage Issues\n';
      if (results.imageIssues) {
        for (const issue of results.imageIssues) {
          csv += `${issue.type},${issue.url},${issue.message}\n`;
        }
      }
      
      writeFileSync(filePath, csv, 'utf8');
      console.log(chalk.green(`✅ Hasil berhasil diekspor ke ${filePath}`));
    } else {
      console.log(chalk.red('❌ Format file tidak didukung. Gunakan .json atau .csv'));
    }
  } catch (error) {
    console.error(chalk.red(`❌ Gagal mengekspor hasil: ${error.message}`));
  }
}
