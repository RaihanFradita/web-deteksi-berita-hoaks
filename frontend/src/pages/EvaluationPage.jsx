import React, { useState, useEffect } from 'react';
import { 
  BarChart3, 
  RotateCw, 
  AlertCircle, 
  Loader2, 
  BookOpen, 
  CheckCircle2, 
  FileText 
} from 'lucide-react';
import MetricsDashboard from '../components/MetricsDashboard';
import { getModelMetrics } from '../services/api';

export default function EvaluationPage() {
  const [evaluationData, setEvaluationData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');

  const loadMetrics = async () => {
    setIsLoading(true);
    setErrorMessage('');
    try {
      const response = await getModelMetrics();
      if (response.success) {
        setEvaluationData(response.data);
      }
    } catch (error) {
      setErrorMessage(error.message);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadMetrics();
  }, []);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      
      {/* HEADER HALAMAN */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-6 border-b border-slate-200">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-indigo-600 uppercase tracking-wider mb-1">
            <BarChart3 className="w-4 h-4" />
            <span>Dokumentasi Kinerja Model (Bab 4)</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Evaluasi Performa & Confusion Matrix
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Laporan pengujian saintifik model Naive Bayes menggunakan data uji (test set) independen rasio 80:20
          </p>
        </div>

        <div>
          <button
            type="button"
            onClick={loadMetrics}
            disabled={isLoading}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold border border-slate-200 shadow-xs transition"
          >
            <RotateCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
            <span>Segarkan Metrik</span>
          </button>
        </div>
      </div>

      {/* ERROR STATE */}
      {errorMessage && (
        <div className="p-4 bg-rose-50 border border-rose-200 rounded-2xl flex items-start gap-3 text-sm text-rose-800">
          <AlertCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
          <div>
            <strong className="font-semibold block mb-0.5">Gagal Memuat Metrik:</strong>
            <p className="text-rose-700 text-xs">{errorMessage}</p>
          </div>
        </div>
      )}

      {/* LOADING STATE */}
      {isLoading ? (
        <div className="py-24 text-center">
          <Loader2 className="w-10 h-10 animate-spin text-indigo-600 mx-auto mb-3" />
          <p className="text-sm font-semibold text-slate-700">Menghitung metrik performa model...</p>
          <p className="text-xs text-slate-400 mt-1">Membaca serialisasi Confusion Matrix dan data uji</p>
        </div>
      ) : evaluationData ? (
        <MetricsDashboard data={evaluationData} />
      ) : (
        <div className="text-center py-16 bg-white rounded-2xl border border-slate-200 p-8">
          <AlertCircle className="w-12 h-12 text-slate-400 mx-auto mb-3" />
          <h4 className="font-bold text-slate-800 text-base">Model Belum Dilatih</h4>
          <p className="text-xs text-slate-500 max-w-md mx-auto mt-1 mb-4">
            File trained_model.json belum tersedia. Silakan jalankan perintah skrip training di folder backend:
          </p>
          <code className="text-xs bg-slate-100 text-indigo-700 px-3 py-1.5 rounded-lg font-mono">
            npm run train
          </code>
        </div>
      )}

    </div>
  );
}
