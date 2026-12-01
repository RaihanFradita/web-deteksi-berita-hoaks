import React, { useState } from 'react';
import { 
  ShieldCheck, 
  Sparkles, 
  HelpCircle, 
  FileCheck2, 
  Layers, 
  Cpu, 
  AlertTriangle 
} from 'lucide-react';
import NewsInputForm from '../components/NewsInputForm';
import ResultCard from '../components/ResultCard';
import PipelineInspector from '../components/PipelineInspector';
import { detectNewsText, detectNewsImage } from '../services/api';

export default function HomePage() {
  const [detectionResult, setDetectionResult] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  // Submit deteksi teks
  const handleDetectText = async (text) => {
    setIsLoading(true);
    setErrorMessage('');
    setDetectionResult(null);

    try {
      const response = await detectNewsText(text);
      if (response.success) {
        setDetectionResult(response.data);
      }
    } catch (error) {
      setErrorMessage(error.message);
    } finally {
      setIsLoading(false);
    }
  };

  // Submit deteksi gambar (OCR)
  const handleDetectImage = async (file) => {
    setIsLoading(true);
    setErrorMessage('');
    setDetectionResult(null);

    try {
      const response = await detectNewsImage(file);
      if (response.success) {
        setDetectionResult(response.data);
      }
    } catch (error) {
      setErrorMessage(error.message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      
      {/* HERO SECTION */}
      <div className="text-center max-w-3xl mx-auto pt-2 pb-4">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-50 border border-indigo-200 text-indigo-700 text-xs font-semibold mb-4">
          <Sparkles className="w-3.5 h-3.5" />
          <span>Multinomial Naive Bayes & TF-IDF + OCR Tesseract.js</span>
        </div>

        <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight leading-tight">
          Sistem Deteksi Berita Hoaks & Fakta
        </h1>

        <p className="mt-3 text-sm sm:text-base text-slate-600 leading-relaxed">
          Uji keaslian artikel, narasi pesan berantai, atau tangkapan layar berita secara cerdas 
          menggunakan algoritma Naive Bayes dengan pemrosesan bahasa alami (NLP) Bahasa Indonesia.
        </p>
      </div>

      {/* ALERT ERROR JIKA REQUEST GAGAL */}
      {errorMessage && (
        <div className="max-w-4xl mx-auto p-4 bg-rose-50 border border-rose-200 rounded-2xl flex items-start gap-3 text-sm text-rose-800">
          <AlertTriangle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
          <div className="flex-1">
            <strong className="font-semibold block mb-0.5">Proses Deteksi Gagal:</strong>
            <p className="text-rose-700 text-xs">{errorMessage}</p>
          </div>
        </div>
      )}

      {/* FORM INPUT UTAMA */}
      <div className="max-w-4xl mx-auto">
        <NewsInputForm
          onSubmitText={handleDetectText}
          onSubmitImage={handleDetectImage}
          isLoading={isLoading}
        />
      </div>

      {/* HASIL DETEKSI & PIPELINE INSPECTOR */}
      {detectionResult && (
        <div className="max-w-4xl mx-auto space-y-6 animate-fade-in">
          {/* Kartu Hasil Utama */}
          <ResultCard result={detectionResult} />

          {/* Inspektor Pipeline NLP & TF-IDF */}
          <PipelineInspector pipeline={detectionResult.pipeline} />
        </div>
      )}

      {/* ALUR KERJA SISTEM (INFO SECTION) */}
      <div className="max-w-4xl mx-auto pt-6 border-t border-slate-200">
        <h4 className="text-center font-bold text-slate-900 text-base mb-6">
          Bagaimana Sistem Menganalisis Berita?
        </h4>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm text-center">
            <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center mx-auto mb-3">
              <FileCheck2 className="w-5 h-5" />
            </div>
            <h5 className="font-semibold text-slate-900 text-sm mb-1">1. Ekstraksi & Preprocessing</h5>
            <p className="text-xs text-slate-500 leading-relaxed">
              Teks langsung atau hasil OCR gambar dibersihkan melalui Case Folding, Cleaning, Normalisasi kata slang, Stopword removal, dan Stemming.
            </p>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm text-center">
            <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center mx-auto mb-3">
              <Layers className="w-5 h-5" />
            </div>
            <h5 className="font-semibold text-slate-900 text-sm mb-1">2. Pembobotan TF-IDF</h5>
            <p className="text-xs text-slate-500 leading-relaxed">
              Setiap kata dasar dihitung bobot kepentingannya menggunakan Term Frequency - Inverse Document Frequency berbasis korpus data latih.
            </p>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm text-center">
            <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center mx-auto mb-3">
              <Cpu className="w-5 h-5" />
            </div>
            <h5 className="font-semibold text-slate-900 text-sm mb-1">3. Klasifikasi Naive Bayes</h5>
            <p className="text-xs text-slate-500 leading-relaxed">
              Model menghitung probabilitas posterior kelas Hoaks dan Fakta menggunakan Teorema Bayes dan Laplace Smoothing α = 1.0.
            </p>
          </div>
        </div>
      </div>

    </div>
  );
}
