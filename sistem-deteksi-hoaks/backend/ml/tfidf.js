/**
 * =====================================================================
 * MODUL PEMBOBOTAN TF-IDF (TERM FREQUENCY - INVERSE DOCUMENT FREQUENCY)
 * =====================================================================
 * Formula:
 * 1. Term Frequency (TF):
 *    TF(t, d) = frekuensi kata t dalam dokumen d / total kata dalam dokumen d
 * 
 * 2. Inverse Document Frequency (IDF) dengan Laplace Smoothing:
 *    IDF(t) = ln((N + 1) / (DF(t) + 1)) + 1
 *    di mana N = total dokumen latih, DF(t) = jumlah dokumen yang mengandung kata t
 * 
 * 3. TF-IDF:
 *    TF-IDF(t, d) = TF(t, d) * IDF(t)
 */

export class TFIDFVectorizer {
  constructor() {
    this.vocabulary = [];    // Daftar term unik terurut
    this.idfMap = {};        // Pemetaan kata -> nilai IDF
    this.docCount = 0;       // Total dokumen saat proses fit
    this.fitted = false;
  }

  /**
   * Fit TF-IDF khusus menggunakan korpus data latih (mencegah data leakage)
   * @param {Array<Array<string>>} documents - Array kumpulan token dokumen latih
   */
  fit(documents) {
    if (!Array.isArray(documents) || documents.length === 0) {
      throw new Error('Dokumen untuk fit TF-IDF harus berupa array token yang tidak kosong.');
    }

    this.docCount = documents.length;
    const documentFrequencies = {};

    // Hitung Document Frequency (DF) untuk setiap kata unik di tiap dokumen
    for (const tokens of documents) {
      const uniqueTokensInDoc = new Set(tokens);
      for (const term of uniqueTokensInDoc) {
        documentFrequencies[term] = (documentFrequencies[term] || 0) + 1;
      }
    }

    // Bangun vocabulary terurut
    this.vocabulary = Object.keys(documentFrequencies).sort();
    this.idfMap = {};

    // Hitung IDF menggunakan formula smooth IDF: ln((N + 1) / (DF + 1)) + 1
    const N = this.docCount;
    for (const term of this.vocabulary) {
      const df = documentFrequencies[term] || 0;
      this.idfMap[term] = Math.log((N + 1) / (df + 1)) + 1.0;
    }

    this.fitted = true;
    return this;
  }

  /**
   * Mengubah array token dokumen menjadi representasi bobot TF-IDF
   * @param {Array<string>} tokens - Array token kata
   * @returns {Object} Pasangan kata dan bobot { [word: string]: number }
   */
  transform(tokens) {
    if (!this.fitted) {
      throw new Error('TFIDFVectorizer belum di-fit dengan data latih.');
    }
    if (!Array.isArray(tokens) || tokens.length === 0) {
      return {};
    }

    const totalTokens = tokens.length;
    const termCounts = {};

    // Hitung frekuensi kata dalam dokumen saat ini
    for (const token of tokens) {
      termCounts[token] = (termCounts[token] || 0) + 1;
    }

    const weights = {};
    for (const [term, count] of Object.entries(termCounts)) {
      // Hanya beri bobot untuk kata yang terdaftar dalam vocabulary data latih
      if (this.idfMap[term] !== undefined) {
        const tf = count / totalTokens;
        const idf = this.idfMap[term];
        weights[term] = parseFloat((tf * idf).toFixed(6));
      }
    }

    return weights;
  }

  /**
   * Mengambil N kata dengan bobot TF-IDF tertinggi untuk visualisasi UI
   * @param {Array<string>} tokens - Array token input
   * @param {number} n - Jumlah kata teratas yang diambil (default 10)
   * @returns {Array<{word: string, score: number}>}
   */
  getTopN(tokens, n = 10) {
    const weights = this.transform(tokens);
    return Object.entries(weights)
      .map(([word, score]) => ({ word, score }))
      .sort((a, b) => b.score - a.score)
      .slice(0, n);
  }

  /**
   * Serialisasi state vectorizer ke objek JSON murni
   */
  toJSON() {
    return {
      vocabulary: this.vocabulary,
      idfMap: this.idfMap,
      docCount: this.docCount,
      fitted: this.fitted
    };
  }

  /**
   * Deserialisasi dan muat state vectorizer dari objek JSON
   */
  fromJSON(data) {
    if (!data) return this;
    this.vocabulary = data.vocabulary || [];
    this.idfMap = data.idfMap || {};
    this.docCount = data.docCount || 0;
    this.fitted = Boolean(data.fitted);
    return this;
  }
}

export default TFIDFVectorizer;
