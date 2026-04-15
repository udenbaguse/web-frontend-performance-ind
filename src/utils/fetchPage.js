import axios from 'axios';

/**
 * Fetch halaman web dan return HTML content
 * @param {string} url - URL yang akan di-fetch
 * @returns {string} - HTML content
 */
export async function fetchPage(url) {
  try {
    const response = await axios.get(url, {
      timeout: 15000,
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
      },
    });
    return response.data;
  } catch (error) {
    throw new Error(`Gagal mengambil halaman ${url}: ${error.message}`);
  }
}

/**
 * Fetch file (CSS/JS/Image) dan return buffer
 * @param {string} url - URL file yang akan di-fetch
 * @returns {Buffer} - File buffer
 */
export async function fetchFile(url) {
  try {
    const response = await axios.get(url, {
      responseType: 'arraybuffer',
      timeout: 10000,
    });
    return Buffer.from(response.data);
  } catch (error) {
    console.warn(`⚠️ Gagal mengambil file ${url}: ${error.message}`);
    return null;
  }
}
