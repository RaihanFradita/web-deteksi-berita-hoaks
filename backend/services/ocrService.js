import Tesseract from 'tesseract.js';
import fs from 'fs/promises';
import path from 'path';

/**
 * =====================================================================
 * OCR SERVICE: EKSTRAKSI TEKS DARI GAMBAR MENGGUNAKAN TESSERACT.JS
 * =====================================================================
 * Menggunakan model bahasa gabungan 'ind+eng' untuk menangani teks
 * berita Indonesia yang sering memuat istilah serapan / singkatan.
 */

/**
 * Membersihkan teks hasil OCR dari noise dan artefak simbolik
 * @param {string} rawText 
 * @returns {string}
 */
export function cleanOCRText(rawText) {
  if (!rawText || typeof rawText !== 'string') return '';
  
  let cleaned = rawText;
  // Hapus baris kosong berlebih
  cleaned = cleaned.replace(/\r\n/g, '\n');
  cleaned = cleaned.replace(/\n{3,}/g, '\n\n');
  // Hapus karakter non-printable / noise OCR umum
  cleaned = cleaned.replace(/[|~_`^§©®™°•·]/g, ' ');
  // Hapus spasi berulang
  cleaned = cleaned.replace(/[ \t]{2,}/g, ' ');
  return cleaned.trim();
}

/**
 * Ekstraksi teks dari file gambar dan hapus file sementara setelahnya
 * @param {string} filePath - Path absolut/relatif ke file gambar di folder uploads
 * @returns {Promise<{ extractedText: string, confidence: number }>}
 */
export async function extractTextFromImage(filePath) {
  try {
    console.log(`[OCR] Memulai pengenalan teks pada file: ${path.basename(filePath)}`);

    // Inisialisasi pengenalan teks menggunakan bahasa Indonesia dan Inggris
    const result = await Tesseract.recognize(
      filePath,
      'ind+eng',
      {
        logger: (progress) => {
          if (progress.status === 'recognizing text' && Math.round(progress.progress * 100) % 25 === 0) {
            console.log(`[OCR Progress] ${Math.round(progress.progress * 100)}%`);
          }
        }
      }
    );

    const rawText = result?.data?.text || '';
    const confidence = parseFloat((result?.data?.confidence || 0).toFixed(2));
    const cleanedText = cleanOCRText(rawText);

    console.log(`[OCR] Selesai. Karakter: ${cleanedText.length}, Confidence: ${confidence}%`);

    return {
      extractedText: cleanedText,
      confidence
    };
  } catch (error) {
    console.error(`[OCR Error] Gagal memproses gambar: ${error.message}`);
    throw new Error(`Gagal mengekstrak teks dari gambar: ${error.message}`);
  } finally {
    // Selalu hapus file upload sementara untuk menghemat ruang penyimpanan
    try {
      await fs.unlink(filePath);
      console.log(`[OCR Cleanup] File sementara berhasil dihapus: ${path.basename(filePath)}`);
    } catch (cleanupError) {
      // Abaikan jika file sudah terhapus
    }
  }
}

export default {
  extractTextFromImage,
  cleanOCRText
};
