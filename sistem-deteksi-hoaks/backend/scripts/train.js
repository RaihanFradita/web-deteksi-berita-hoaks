import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';
import { preprocess } from '../ml/preprocessing.js';
import { TFIDFVectorizer } from '../ml/tfidf.js';
import { NaiveBayesClassifier } from '../ml/naiveBayes.js';
import { evaluate } from '../ml/evaluator.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

/**
 * =====================================================================
 * SKRIP PELATIHAN MODEL NAIVE BAYES & PEMBOBOTAN TF-IDF
 * =====================================================================
 * Tahapan:
 * 1. Muat dataset awal (dataset.json)
 * 2. 6-Stage Preprocessing untuk seluruh sampel
 * 3. Pembagian dataset Latih vs Uji (80% : 20%)
 * 4. Pembobotan TF-IDF (Fit khusus data latih)
 * 5. Pelatihan Multinomial Naive Bayes (Laplace smoothing alpha=1.0)
 * 6. Pengujian performa model pada data uji
 * 7. Perhitungan Confusion Matrix & Metrik Evaluasi
 * 8. Simpan model serialisasi ke backend/models/trained_model.json
 */

async function runTraining() {
  console.log('===============================================================');
  console.log('  PELATIHAN MODEL DETEKSI HOAKS - NAIVE BAYES & TF-IDF (80:20) ');
  console.log('===============================================================\n');

  try {
    // 1. Baca dataset
    const datasetPath = path.join(__dirname, '../data/dataset.json');
    const rawData = await fs.readFile(datasetPath, 'utf-8');
    const dataset = JSON.parse(rawData);

    console.log(`[1/6] Memuat dataset... Ditemukan ${dataset.length} sampel berita.`);

    // 2. Acak dataset (Fisher-Yates Shuffle) untuk distribusi data yang objektif
    const shuffled = [...dataset];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }

    // 3. Preprocessing seluruh teks
    console.log('[2/6] Menjalankan 6-stage NLP preprocessing...');
    const processedDataset = shuffled.map(item => {
      const result = preprocess(item.text);
      return {
        id: item.id,
        label: item.label,
        tokens: result.tokens,
        tokenCount: result.tokens.length
      };
    }).filter(item => item.tokenCount > 0);

    // 4. Pembagian data latih (80%) dan data uji (20%)
    const splitIndex = Math.floor(processedDataset.length * 0.8);
    const trainData = processedDataset.slice(0, splitIndex);
    const testData = processedDataset.slice(splitIndex);

    console.log(`[3/6] Split data: ${trainData.length} sampel latih (80%), ${testData.length} sampel uji (20%).`);

    const trainDocs = trainData.map(d => d.tokens);
    const trainLabels = trainData.map(d => d.label);
    const testDocs = testData.map(d => d.tokens);
    const testLabels = testData.map(d => d.label);

    // 5. Fit TF-IDF khusus pada data latih
    console.log('[4/6] Menghitung pembobotan TF-IDF pada data latih...');
    const vectorizer = new TFIDFVectorizer();
    vectorizer.fit(trainDocs);
    console.log(`      Vocabulary unik terbentuk: ${vectorizer.vocabulary.length} kata dasar.`);

    // 6. Latih Multinomial Naive Bayes
    console.log('[5/6] Melatih model Multinomial Naive Bayes dengan Laplace Smoothing (alpha = 1.0)...');
    const classifier = new NaiveBayesClassifier(1.0);
    classifier.train(trainDocs, trainLabels);

    // 7. Pengujian pada Data Uji (Test Set)
    console.log('[6/6] Menguji model pada data uji yang belum pernah dilihat sebelumnya...');
    const testPredictions = testDocs.map(tokens => {
      const prediction = classifier.predict(tokens);
      return prediction.label;
    });

    // 8. Evaluasi Confusion Matrix & Metrik
    const evaluationResults = evaluate(testLabels, testPredictions);
    const { confusionMatrix: cm, metrics } = evaluationResults;

    console.log('\n---------------------------------------------------------------');
    console.log('                   HASIL EVALUASI MODEL (TEST SET)              ');
    console.log('---------------------------------------------------------------');
    console.log(` Akurasi   : ${metrics.accuracyPercent}% (${metrics.accuracy})`);
    console.log(` Presisi   : ${metrics.precisionPercent}% (${metrics.precision})`);
    console.log(` Recall    : ${metrics.recallPercent}% (${metrics.recall})`);
    console.log(` F1-Score  : ${metrics.f1ScorePercent}% (${metrics.f1Score})`);
    console.log('---------------------------------------------------------------');
    console.log('                   CONFUSION MATRIX                            ');
    console.log('---------------------------------------------------------------');
    console.log(` True Positive  (TP - Aktual Hoaks, Prediksi Hoaks) : ${cm.TP}`);
    console.log(` True Negative  (TN - Aktual Fakta, Prediksi Fakta) : ${cm.TN}`);
    console.log(` False Positive (FP - Aktual Fakta, Prediksi Hoaks) : ${cm.FP}`);
    console.log(` False Negative (FN - Aktual Hoaks, Prediksi Fakta) : ${cm.FN}`);
    console.log(` Total Sampel Uji                                   : ${cm.total}`);
    console.log('---------------------------------------------------------------\n');

    // 9. Serialisasi dan Simpan Model
    const modelPayload = {
      meta: {
        trainedAt: new Date().toISOString(),
        algorithm: 'Multinomial Naive Bayes with Laplace Smoothing (alpha=1.0)',
        featureExtraction: 'TF-IDF Vectorizer (Fit on Train Set)',
        splitRatio: '80:20',
        totalDatasetSize: processedDataset.length,
        trainSize: trainData.length,
        testSize: testData.length,
        vocabularySize: vectorizer.vocabulary.length
      },
      evaluation: evaluationResults,
      tfidf: vectorizer.toJSON(),
      naiveBayes: classifier.toJSON()
    };

    const modelsDir = path.join(__dirname, '../models');
    await fs.mkdir(modelsDir, { recursive: true });

    const outputPath = path.join(modelsDir, 'trained_model.json');
    await fs.writeFile(outputPath, JSON.stringify(modelPayload, null, 2), 'utf-8');

    console.log(`[SUKSES] Model terlatih dan hasil evaluasi tersimpan di:`);
    console.log(`         ${outputPath}\n`);

  } catch (error) {
    console.error(`[ERROR PELATIHAN] ${error.message}`);
    process.exit(1);
  }
}

runTraining();
