/**
 * =====================================================================
 * MODUL EVALUASI MODEL KLASIFIKASI (CONFUSION MATRIX & METRIK UJI)
 * =====================================================================
 * Kelas Target:
 * - Positif = 'Hoaks'
 * - Negatif = 'Fakta'
 * 
 * Formula:
 * - True Positive (TP) : Aktual = Hoaks, Prediksi = Hoaks
 * - True Negative (TN) : Aktual = Fakta, Prediksi = Fakta
 * - False Positive (FP): Aktual = Fakta, Prediksi = Hoaks (Salah Deteksi / False Alarm)
 * - False Negative (FN): Aktual = Hoaks, Prediksi = Fakta (Gagal Deteksi / Missed)
 * 
 * Metrik:
 * - Accuracy  = (TP + TN) / (TP + TN + FP + FN)
 * - Precision = TP / (TP + FP)
 * - Recall    = TP / (TP + FN)
 * - F1-Score  = 2 * (Precision * Recall) / (Precision + Recall)
 */

/**
 * Menghitung matriks konfusi dari array label aktual dan prediksi
 * @param {Array<string>} actualLabels - Label aktual ('Hoaks' atau 'Fakta')
 * @param {Array<string>} predictedLabels - Label hasil prediksi ('Hoaks' atau 'Fakta')
 * @returns {{ TP: number, TN: number, FP: number, FN: number, total: number }}
 */
export function buildConfusionMatrix(actualLabels, predictedLabels) {
  if (!Array.isArray(actualLabels) || !Array.isArray(predictedLabels) || actualLabels.length !== predictedLabels.length) {
    throw new Error('Panjang array label aktual dan prediksi harus sama.');
  }

  let TP = 0;
  let TN = 0;
  let FP = 0;
  let FN = 0;

  for (let i = 0; i < actualLabels.length; i++) {
    const actual = actualLabels[i];
    const predicted = predictedLabels[i];

    if (actual === 'Hoaks' && predicted === 'Hoaks') {
      TP++;
    } else if (actual === 'Fakta' && predicted === 'Fakta') {
      TN++;
    } else if (actual === 'Fakta' && predicted === 'Hoaks') {
      FP++;
    } else if (actual === 'Hoaks' && predicted === 'Fakta') {
      FN++;
    }
  }

  return {
    TP,
    TN,
    FP,
    FN,
    total: actualLabels.length
  };
}

/**
 * Menghitung Akurasi
 */
export function computeAccuracy(cm) {
  const total = cm.TP + cm.TN + cm.FP + cm.FN;
  if (total === 0) return 0;
  return (cm.TP + cm.TN) / total;
}

/**
 * Menghitung Presisi (Positive Predictive Value)
 */
export function computePrecision(cm) {
  const denominator = cm.TP + cm.FP;
  if (denominator === 0) return 0;
  return cm.TP / denominator;
}

/**
 * Menghitung Recall / Sensitivitas (True Positive Rate)
 */
export function computeRecall(cm) {
  const denominator = cm.TP + cm.FN;
  if (denominator === 0) return 0;
  return cm.TP / denominator;
}

/**
 * Menghitung F1-Score (Harmonic Mean dari Presisi dan Recall)
 */
export function computeF1Score(precision, recall) {
  const denominator = precision + recall;
  if (denominator === 0) return 0;
  return (2 * precision * recall) / denominator;
}

/**
 * Evaluasi Komprehensif Performa Model
 * @param {Array<string>} actualLabels - Label aktual
 * @param {Array<string>} predictedLabels - Label prediksi
 * @returns {Object} Hasil evaluasi lengkap termasuk confusion matrix dan metrik persentase
 */
export function evaluate(actualLabels, predictedLabels) {
  const cm = buildConfusionMatrix(actualLabels, predictedLabels);
  const accuracy = computeAccuracy(cm);
  const precision = computePrecision(cm);
  const recall = computeRecall(cm);
  const f1 = computeF1Score(precision, recall);

  return {
    confusionMatrix: {
      TP: cm.TP,
      TN: cm.TN,
      FP: cm.FP,
      FN: cm.FN,
      total: cm.total
    },
    metrics: {
      accuracy: parseFloat(accuracy.toFixed(4)),
      precision: parseFloat(precision.toFixed(4)),
      recall: parseFloat(recall.toFixed(4)),
      f1Score: parseFloat(f1.toFixed(4)),
      // Nilai persentase siap pakai untuk tampilan UI
      accuracyPercent: parseFloat((accuracy * 100).toFixed(2)),
      precisionPercent: parseFloat((precision * 100).toFixed(2)),
      recallPercent: parseFloat((recall * 100).toFixed(2)),
      f1ScorePercent: parseFloat((f1 * 100).toFixed(2))
    }
  };
}

export default {
  buildConfusionMatrix,
  computeAccuracy,
  computePrecision,
  computeRecall,
  computeF1Score,
  evaluate
};
