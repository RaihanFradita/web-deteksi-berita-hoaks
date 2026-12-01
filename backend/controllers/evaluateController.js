import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

/**
 * =====================================================================
 * CONTROLLER: EVALUASI PERFORMA MODEL KLASIFIKASI NAIVE BAYES
 * =====================================================================
 * Menyajikan metrik evaluasi ilmiah untuk pelaporan akademik dan Bab 4:
 * - Confusion Matrix (TP, TN, FP, FN)
 * - Akurasi, Presisi, Recall, F1-Score
 * - Metadata Pelatihan Model
 */

export async function getModelEvaluation(req, res) {
  try {
    const modelPath = path.join(__dirname, '../models/trained_model.json');

    try {
      await fs.access(modelPath);
    } catch {
      return res.status(404).json({
        success: false,
        message: 'Model belum dilatih. Silakan jalankan perintah `npm run train` pada direktori backend terlebih dahulu.'
      });
    }

    const rawData = await fs.readFile(modelPath, 'utf-8');
    const parsed = JSON.parse(rawData);

    return res.status(200).json({
      success: true,
      data: {
        meta: parsed.meta,
        evaluation: parsed.evaluation,
        explanation: {
          accuracy: 'Proporsi total prediksi benar (TP + TN) terhadap keseluruhan data uji.',
          precision: 'Tingkat ketepatan model ketika memprediksi kelas Hoaks (TP / (TP + FP)). Menghindari alarm palsu pada berita fakta.',
          recall: 'Kemampuan model dalam menjaring seluruh berita hoaks yang sesungguhnya (TP / (TP + FN)).',
          f1Score: 'Nilai rata-rata harmonis antara Presisi dan Recall untuk mengukur keseimbangan performa.',
          confusionMatrix: {
            TP: 'True Positive: Berita Hoaks aktual berhasil diprediksi sebagai Hoaks.',
            TN: 'True Negative: Berita Fakta aktual berhasil diprediksi sebagai Fakta.',
            FP: 'False Positive: Berita Fakta salah diprediksi sebagai Hoaks (False Alarm).',
            FN: 'False Negative: Berita Hoaks terlewat dan keliru diprediksi sebagai Fakta.'
          }
        }
      }
    });

  } catch (error) {
    console.error(`[Evaluation Controller Error] ${error.message}`);
    return res.status(500).json({
      success: false,
      message: 'Gagal mengambil data evaluasi model: ' + error.message
    });
  }
}

export default {
  getModelEvaluation
};
