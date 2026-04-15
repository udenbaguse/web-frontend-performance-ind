import lighthouse from "lighthouse";
import * as chromeLauncher from "chrome-launcher";
import axios from "axios";

/**
 * Mengukur waktu load halaman menggunakan Lighthouse
 * @param {string} url - URL halaman yang akan diukur
 * @returns {object} - Data load time
 */
export async function getLoadTime(url) {
  try {
    console.log("🔍 Memeriksa load time...");

    // Launch Chrome
    const chrome = await chromeLauncher.launch({
      chromeFlags: ["--headless", "--no-sandbox"],
    });

    // Run Lighthouse
    const runnerResult = await lighthouse(url, {
      port: chrome.port,
      output: "json",
      onlyCategories: ["performance"],
      formFactor: "desktop",
      screenEmulation: {
        mobile: false,
        width: 1350,
        height: 940,
        deviceScaleFactor: 1,
        disabled: false,
      },
    });

    await chrome.kill();

    // Extract metrics
    const audits = runnerResult.lhr.audits;

    const loadTime = audits["interactive"]?.numericValue ?? null;
    const totalRequests =
      audits["network-requests"]?.details?.items?.length ?? null;
    const totalSize = audits["total-byte-weight"]?.numericValue ?? null;

    return {
      loadTimeSeconds: loadTime,
      totalRequests,
      totalSizeBytes: totalSize,
      score: runnerResult.lhr.categories.performance?.score ?? null,
      raw: runnerResult.lhr,
    };
  } catch (error) {
    console.warn(`⚠️ Gagal mengambil data Lighthouse: ${error.message}`);
    console.log("🔄 Menggunakan fallback method untuk mengukur performa...");

    // Fallback: ukur response time dengan axios
    try {
      const startTime = Date.now();
      const response = await axios.get(url, {
        timeout: 30000,
        maxRedirects: 5,
      });
      const endTime = Date.now();

      const responseTime = (endTime - startTime) / 1000; // dalam detik

      // Perkiraan total size
      const totalSize = response.headers["content-length"]
        ? parseInt(response.headers["content-length"])
        : null;

      // Hitung jumlah request (simplifikasi)
      const estimatedRequests =
        5 + Math.floor(totalSize ? totalSize / 50000 : 10);

      console.log(`✅ Fallback: Load time ~${responseTime.toFixed(1)} detik`);

      return {
        loadTimeSeconds: responseTime,
        totalRequests: estimatedRequests,
        totalSizeBytes: totalSize,
        score: null,
        fallback: true,
        note: "Diukur dengan HTTP request (bukan Lighthouse)",
      };
    } catch (fallbackError) {
      console.warn(`⚠️ Fallback juga gagal: ${fallbackError.message}`);
      return {
        loadTimeSeconds: null,
        totalRequests: null,
        totalSizeBytes: null,
        score: null,
        error: error.message,
      };
    }
  }
}
