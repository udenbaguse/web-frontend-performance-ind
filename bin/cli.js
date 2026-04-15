#!/usr/bin/env node

import { program } from 'commander';
import { checkPerformance } from '../src/index.js';

program
  .name('web-frontend-performance-ind')
  .description('Periksa performa frontend web dengan mudah dalam Bahasa Indonesia!')
  .version('1.0.0');

program
  .command('check <url>')
  .description('Periksa performa halaman dari URL yang diberikan')
  .option('-e, --export <path>', 'Ekspor hasil ke file (CSV/JSON)')
  .action(async (url, options) => {
    try {
      await checkPerformance(url, options);
    } catch (error) {
      console.error(`❌ Error: ${error.message}`);
      process.exit(1);
    }
  });

program.parse(process.argv);
