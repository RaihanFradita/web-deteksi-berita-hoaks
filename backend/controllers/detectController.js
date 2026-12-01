import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';
import pool from '../config/db.js';
import { preprocess } from '../ml/preprocessing.js';
import { TFIDFVectorizer } from '../ml/tfidf.js';
import { NaiveBayesClassifier } from '../ml/naiveBayes.js';
import { extractTextFromImage } from '../services/ocrService.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Cache memori untuk model terlatih
let cachedModel = null;
let lastModelLoad = 0;

/**
 * Memuat model terlatih dari backend/models/trained_model.json
 */
async function loadTrainedModel() {
  const modelPath = path.join(__dirname, '../models/trained_model.json');

  // Cache selama 5 menit kecuali model belum dimuat
  const now = Date.now();
  if (cachedModel && now - lastModelLoad < 300000) {
    return cachedModel;
  }

  try {
    const rawData = await fs.readFile(modelPath, 'utf-8');
    const parsed = JSON.parse(rawData);

    const vectorizer = new TFIDFVectorizer();
    vectorizer.fromJSON(parsed.tfidf);

    const classifier = new NaiveBayesClassifier();
    classifier.fromJSON(parsed.naiveBayes);

    cachedModel = {
      vectorizer,
      classifier,
      meta: parsed.meta,
      evaluation: parsed.evaluation
    };
    lastModelLoad = now;
    return cachedModel;
  } catch (error) {
    throw new Error('Model belum dilatih atau file trained_model.json tidak ditemukan. Silakan jalankan: npm run train di folder backend.');
  }
}

/**
 * Simpan riwayat pengujian ke database MySQL (dengan fallback non-blocking jika DB offline)
 */
async function saveDetectionHistory({ inputTeks, metodeInput, labelPrediksi, probHoaks, probFakta, teksHasilOcr }) {
  try {
    const query = `
      INSERT INTO deteksi_history 
        (input_teks, metode_input, label_prediksi, prob_hoaks, prob_fakta, teks_hasil_ocr, waktu_deteksi)
      VALUES (?, ?, ?, ?, ?, ?, NOW())
    `;
    const [result] = await pool.execute(query, [
      inputTeks,
      metodeInput,
      labelPrediksi,
      probHoaks,
      probFakta,
      teksHasilOcr || null
    ]);
    return result.insertId;
  } catch (error) {
    console.warn(`[History DB Warning] Tidak dapat menyimpan riwayat ke MySQL: ${error.message}`);
    return null;
  }
}

/**
 * Handler POST: Klasifikasi Berita berbasis Input Teks
 */
export async function detectText(req, res) {
  try {
    const { text } = req.body;

    if (!text || typeof text !== 'string' || text.trim().length < 10) {
      return res.status(400).json({
        success: false,
        message: 'Teks berita wajib diisi minimal 10 karakter untuk dianalisis.'
      });
    }

    const trimmedText = text.trim();

    // 1. Jalankan 6-stage Preprocessing
    const preprocessResult = preprocess(trimmedText);
    const { tokens, steps } = preprocessResult;

    if (tokens.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Teks yang dimasukkan hanya memuat kata tugas/stopword dan tidak mengandung kata bermakna untuk dianalisis.'
      });
    }

    // 2. Muat Model Naive Bayes & TF-IDF
    const { vectorizer, classifier } = await loadTrainedModel();

    // 3. Klasifikasi Menggunakan Naive Bayes
    const prediction = classifier.predict(tokens);

    // 4. Pembobotan TF-IDF untuk Top 10 Kata
    const topTfidfWords = vectorizer.getTopN(tokens, 10);

    // 5. Simpan ke database MySQL
    const savedId = await saveDetectionHistory({
      inputTeks: trimmedText,
      metodeInput: 'teks',
      labelPrediksi: prediction.label,
      probHoaks: prediction.probabilities.Hoaks,
      probFakta: prediction.probabilities.Fakta,
      teksHasilOcr: null
    });

    return res.status(200).json({
      success: true,
      data: {
        id: savedId,
        input: trimmedText,
        metode: 'teks',
        label: prediction.label,
        probabilities: prediction.probabilities,
        confidence: Math.round(Math.max(prediction.probabilities.Hoaks, prediction.probabilities.Fakta) * 100),
        pipeline: {
          totalTokens: tokens.length,
          tokens,
          steps,
          topTfidfWords
        },
        disclaimer: 'Hasil prediksi dihasilkan secara probabilistik oleh Algoritma Naive Bayes dan pembobotan TF-IDF. Sistem ini berfungsi sebagai instrumen pendukung analisis dan tidak menggantikan verifikasi fakta resmi.'
      }
    });

  } catch (error) {
    console.error(`[Detect Text Error] ${error.message}`);
    return res.status(500).json({
      success: false,
      message: error.message || 'Terjadi kesalahan internal server saat memproses deteksi teks.'
    });
  }
}

/**
 * Handler POST: Klasifikasi Berita berbasis Upload Gambar (OCR + Naive Bayes)
 */
export async function detectImage(req, res) {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'File gambar berita wajib diunggah (format JPG, JPEG, PNG, atau WEBP).'
      });
    }

    const imagePath = req.file.path;

    // 1. Ekstraksi Teks dari Gambar via Tesseract.js (otomatis delete file di service)
    const { extractedText, confidence: ocrConfidence } = await extractTextFromImage(imagePath);

    if (!extractedText || extractedText.length < 10) {
      return res.status(400).json({
        success: false,
        message: 'OCR tidak menemukan teks yang cukup jelas pada gambar (minimal 10 karakter). Pastikan gambar tidak buram dan tulisan terbaca dengan baik.'
      });
    }

    // 2. Jalankan 6-stage Preprocessing
    const preprocessResult = preprocess(extractedText);
    const { tokens, steps } = preprocessResult;

    if (tokens.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Teks hasil ekstraksi gambar tidak mengandung kata dasar yang cukup untuk dianalisis.'
      });
    }

    // 3. Muat Model Naive Bayes & TF-IDF
    const { vectorizer, classifier } = await loadTrainedModel();

    // 4. Prediksi Naive Bayes
    const prediction = classifier.predict(tokens);

    // 5. Pembobotan TF-IDF untuk Top 10 Kata
    const topTfidfWords = vectorizer.getTopN(tokens, 10);

    // 6. Simpan ke database MySQL
    const savedId = await saveDetectionHistory({
      inputTeks: extractedText,
      metodeInput: 'gambar',
      labelPrediksi: prediction.label,
      probHoaks: prediction.probabilities.Hoaks,
      probFakta: prediction.probabilities.Fakta,
      teksHasilOcr: extractedText
    });

    return res.status(200).json({
      success: true,
      data: {
        id: savedId,
        input: extractedText,
        metode: 'gambar',
        ocrConfidence,
        label: prediction.label,
        probabilities: prediction.probabilities,
        confidence: Math.round(Math.max(prediction.probabilities.Hoaks, prediction.probabilities.Fakta) * 100),
        pipeline: {
          totalTokens: tokens.length,
          tokens,
          steps,
          topTfidfWords
        },
        disclaimer: 'Hasil prediksi dihasilkan dari teks hasil ekstraksi OCR Tesseract.js yang diproses oleh Naive Bayes. Verifikasi selalu melalui lembaga pemeriksa fakta terpercaya.'
      }
    });

  } catch (error) {
    console.error(`[Detect Image Error] ${error.message}`);
    return res.status(500).json({
      success: false,
      message: error.message || 'Terjadi kesalahan saat memproses gambar berita.'
    });
  }
}

export default {
  detectText,
  detectImage
};
