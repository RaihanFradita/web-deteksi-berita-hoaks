/**
 * =====================================================================
 * ALGORITMA MULTINOMIAL NAIVE BAYES DENGAN LAPLACE SMOOTHING (alpha = 1.0)
 * =====================================================================
 * 
 * Teorema Bayes:
 * P(C|D) = [ P(C) * P(D|C) ] / P(D)
 * 
 * 1. Prior Probability:
 *    P(C) = Jumlah Dokumen Kelas C / Total Dokumen
 * 
 * 2. Likelihood dengan Laplace Smoothing (alpha = 1.0):
 *    P(w|C) = (count(w, C) + alpha) / (total_kata_C + alpha * |V|)
 *    di mana |V| adalah ukuran vocabulary gabungan seluruh kelas latih.
 * 
 * 3. Log-Posterior (Mencegah Underflow):
 *    log P(C|D) = log P(C) + sum( log P(w_i|C) )
 * 
 * 4. Normalisasi Probabilitas (Softmax):
 *    Mengonversi nilai log ke skala probabilitas posterior 0.0 - 1.0
 */

export class NaiveBayesClassifier {
  constructor(alpha = 1.0) {
    this.alpha = alpha;                     // Parameter Laplace smoothing (default 1.0)
    this.classes = ['Hoaks', 'Fakta'];      // Label target biner
    this.classDocCounts = {};               // Jumlah dokumen per kelas
    this.classWordCounts = {};              // Frekuensi kemunculan tiap kata per kelas { kelas: { kata: frekuensi } }
    this.classTotalTokens = {};             // Total token kata per kelas
    this.classLogPriors = {};               // ln(P(C))
    this.vocabulary = new Set();            // Kumpulan kata unik dalam data latih
    this.totalDocs = 0;
    this.isTrained = false;
  }

  /**
   * Melatih model Naive Bayes menggunakan data dokumen latih dan labelnya
   * @param {Array<Array<string>>} documents - Kumpulan token dokumen
   * @param {Array<string>} labels - Array label ('Hoaks' atau 'Fakta')
   */
  train(documents, labels) {
    if (!Array.isArray(documents) || !Array.isArray(labels) || documents.length !== labels.length) {
      throw new Error('Panjang array dokumen latih dan label harus sama.');
    }

    this.totalDocs = documents.length;
    this.vocabulary.clear();

    // Inisialisasi struktur penyimpanan
    for (const c of this.classes) {
      this.classDocCounts[c] = 0;
      this.classWordCounts[c] = {};
      this.classTotalTokens[c] = 0;
      this.classLogPriors[c] = 0;
    }

    // Hitung frekuensi kemunculan dokumen dan kata per kelas
    for (let i = 0; i < documents.length; i++) {
      const label = labels[i];
      const tokens = documents[i];

      if (!this.classes.includes(label)) {
        continue;
      }

      this.classDocCounts[label] = (this.classDocCounts[label] || 0) + 1;

      for (const token of tokens) {
        this.vocabulary.add(token);
        this.classWordCounts[label][token] = (this.classWordCounts[label][token] || 0) + 1;
        this.classTotalTokens[label] = (this.classTotalTokens[label] || 0) + 1;
      }
    }

    // Hitung Prior Probability: ln(P(C))
    for (const c of this.classes) {
      const docCount = this.classDocCounts[c] || 0;
      this.classLogPriors[c] = Math.log((docCount + 1) / (this.totalDocs + this.classes.length));
    }

    this.isTrained = true;
    return this;
  }

  /**
   * Memprediksi label kelas dan probabilitas posterior dari sekumpulan token
   * @param {Array<string>} tokens - Array token berita uji
   * @returns {{ label: string, probabilities: { Hoaks: number, Fakta: number } }}
   */
  predict(tokens) {
    if (!this.isTrained) {
      throw new Error('Model Naive Bayes belum dilatih.');
    }

    const vocabSize = this.vocabulary.size;
    const logPosteriors = {};

    // Hitung log posterior untuk masing-masing kelas
    for (const c of this.classes) {
      let logScore = this.classLogPriors[c];
      const totalTokensInClass = this.classTotalTokens[c] || 0;
      const wordCountsInClass = this.classWordCounts[c] || {};

      // Penyebut Laplace smoothing: total_kata_kelas + (alpha * |V|)
      const denominator = totalTokensInClass + (this.alpha * vocabSize);

      for (const token of tokens) {
        // Pembilang Laplace smoothing: frekuensi kata di kelas + alpha
        const wordCount = wordCountsInClass[token] || 0;
        const likelihood = (wordCount + this.alpha) / denominator;
        logScore += Math.log(likelihood);
      }

      logPosteriors[c] = logScore;
    }

    // Normalisasi log-posteriors menggunakan teknik numerik stabil Softmax
    const maxLog = Math.max(logPosteriors['Hoaks'], logPosteriors['Fakta']);
    const expHoaks = Math.exp(logPosteriors['Hoaks'] - maxLog);
    const expFakta = Math.exp(logPosteriors['Fakta'] - maxLog);
    const sumExp = expHoaks + expFakta;

    const probHoaks = parseFloat((expHoaks / sumExp).toFixed(8));
    const probFakta = parseFloat((expFakta / sumExp).toFixed(8));

    // Keputusan kelas berdasarkan probabilitas tertinggi
    const label = probHoaks >= probFakta ? 'Hoaks' : 'Fakta';

    return {
      label,
      probabilities: {
        Hoaks: probHoaks,
        Fakta: probFakta
      }
    };
  }

  /**
   * Serialisasi seluruh parameter model ke JSON
   */
  toJSON() {
    return {
      alpha: this.alpha,
      classes: this.classes,
      classDocCounts: this.classDocCounts,
      classWordCounts: this.classWordCounts,
      classTotalTokens: this.classTotalTokens,
      classLogPriors: this.classLogPriors,
      vocabulary: Array.from(this.vocabulary),
      totalDocs: this.totalDocs,
      isTrained: this.isTrained
    };
  }

  /**
   * Memuat parameter model dari objek serialisasi JSON
   */
  fromJSON(data) {
    if (!data) return this;
    this.alpha = data.alpha || 1.0;
    this.classes = data.classes || ['Hoaks', 'Fakta'];
    this.classDocCounts = data.classDocCounts || {};
    this.classWordCounts = data.classWordCounts || {};
    this.classTotalTokens = data.classTotalTokens || {};
    this.classLogPriors = data.classLogPriors || {};
    this.vocabulary = new Set(data.vocabulary || []);
    this.totalDocs = data.totalDocs || 0;
    this.isTrained = Boolean(data.isTrained);
    return this;
  }
}

export default NaiveBayesClassifier;
