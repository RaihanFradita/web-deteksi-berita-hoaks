import React from 'react';
import { 
  Target, 
  CheckCircle, 
  AlertCircle, 
  Flame, 
  BrainCircuit, 
  Calendar, 
  BookOpen, 
  Layers, 
  HelpCircle 
} from 'lucide-react';

export default function MetricsDashboard({ data }) {
  if (!data) return null;

  const { meta, evaluation, explanation } = data;
  const { metrics, confusionMatrix: cm } = evaluation;

  return (
    <div className="space-y-8">
      
      {/* 4 CARD METRIK EVALUASI UTAMA */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* Akurasi */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm relative overflow-hidden">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Akurasi (Accuracy)</span>
            <div className="w-8 h-8 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center">
              <Target className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-extrabold text-slate-900 font-mono">{metrics.accuracyPercent}%</span>
            <span className="text-xs text-slate-400 font-mono">({metrics.accuracy})</span>
          </div>
          <p className="text-xs text-slate-500 mt-2 line-clamp-2">
            {explanation?.accuracy}
          </p>
          <div className="w-full bg-slate-100 h-1.5 rounded-full mt-3 overflow-hidden">
            <div className="bg-indigo-600 h-full rounded-full" style={{ width: `${metrics.accuracyPercent}%` }} />
          </div>
        </div>

        {/* Presisi */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm relative overflow-hidden">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Presisi (Precision)</span>
            <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <CheckCircle className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-extrabold text-slate-900 font-mono">{metrics.precisionPercent}%</span>
            <span className="text-xs text-slate-400 font-mono">({metrics.precision})</span>
          </div>
          <p className="text-xs text-slate-500 mt-2 line-clamp-2">
            {explanation?.precision}
          </p>
          <div className="w-full bg-slate-100 h-1.5 rounded-full mt-3 overflow-hidden">
            <div className="bg-emerald-600 h-full rounded-full" style={{ width: `${metrics.precisionPercent}%` }} />
          </div>
        </div>

        {/* Recall */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm relative overflow-hidden">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Recall / Sensitivitas</span>
            <div className="w-8 h-8 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center">
              <AlertCircle className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-extrabold text-slate-900 font-mono">{metrics.recallPercent}%</span>
            <span className="text-xs text-slate-400 font-mono">({metrics.recall})</span>
          </div>
          <p className="text-xs text-slate-500 mt-2 line-clamp-2">
            {explanation?.recall}
          </p>
          <div className="w-full bg-slate-100 h-1.5 rounded-full mt-3 overflow-hidden">
            <div className="bg-amber-500 h-full rounded-full" style={{ width: `${metrics.recallPercent}%` }} />
          </div>
        </div>

        {/* F1-Score */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm relative overflow-hidden">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">F1-Score</span>
            <div className="w-8 h-8 rounded-lg bg-rose-50 text-rose-600 flex items-center justify-center">
              <Flame className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-extrabold text-slate-900 font-mono">{metrics.f1ScorePercent}%</span>
            <span className="text-xs text-slate-400 font-mono">({metrics.f1Score})</span>
          </div>
          <p className="text-xs text-slate-500 mt-2 line-clamp-2">
            {explanation?.f1Score}
          </p>
          <div className="w-full bg-slate-100 h-1.5 rounded-full mt-3 overflow-hidden">
            <div className="bg-rose-500 h-full rounded-full" style={{ width: `${metrics.f1ScorePercent}%` }} />
          </div>
        </div>

      </div>

      {/* CONFUSION MATRIX & PENJELASAN AKADEMIK */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Tabel Confusion Matrix */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h4 className="font-bold text-slate-900 text-base">Tabel Confusion Matrix (Data Uji 20%)</h4>
              <p className="text-xs text-slate-500">Klasifikasi biner: Positif = Hoaks, Negatif = Fakta</p>
            </div>
            <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-indigo-50 text-indigo-700">
              Total Sampel Uji: {cm.total}
            </span>
          </div>

          <div className="overflow-x-auto mt-4">
            <table className="w-full border-collapse text-center text-xs">
              <thead>
                <tr>
                  <th className="p-3 bg-slate-50 border border-slate-200 text-slate-500 font-semibold">Aktual \ Prediksi</th>
                  <th className="p-3 bg-rose-50/70 border border-slate-200 text-rose-700 font-bold">Prediksi Hoaks</th>
                  <th className="p-3 bg-emerald-50/70 border border-slate-200 text-emerald-700 font-bold">Prediksi Fakta</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <th className="p-3 bg-rose-50/40 border border-slate-200 text-rose-800 font-bold text-left">
                    Aktual Hoaks
                  </th>
                  <td className="p-4 bg-emerald-50/40 border border-slate-200">
                    <span className="text-lg font-extrabold text-emerald-700 font-mono block">{cm.TP}</span>
                    <span className="text-[10px] text-slate-500 uppercase font-semibold">True Positive (TP)</span>
                  </td>
                  <td className="p-4 bg-rose-50/40 border border-slate-200">
                    <span className="text-lg font-extrabold text-rose-700 font-mono block">{cm.FN}</span>
                    <span className="text-[10px] text-slate-500 uppercase font-semibold">False Negative (FN)</span>
                  </td>
                </tr>
                <tr>
                  <th className="p-3 bg-emerald-50/40 border border-slate-200 text-emerald-800 font-bold text-left">
                    Aktual Fakta
                  </th>
                  <td className="p-4 bg-rose-50/40 border border-slate-200">
                    <span className="text-lg font-extrabold text-rose-700 font-mono block">{cm.FP}</span>
                    <span className="text-[10px] text-slate-500 uppercase font-semibold">False Positive (FP)</span>
                  </td>
                  <td className="p-4 bg-emerald-50/40 border border-slate-200">
                    <span className="text-lg font-extrabold text-emerald-700 font-mono block">{cm.TN}</span>
                    <span className="text-[10px] text-slate-500 uppercase font-semibold">True Negative (TN)</span>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          <div className="mt-4 p-3 bg-slate-50 rounded-xl text-xs text-slate-600 flex items-center justify-between">
            <span>Formula Akurasi: (TP + TN) / Total Data</span>
            <span className="font-mono font-bold text-slate-800">({cm.TP} + {cm.TN}) / {cm.total} = {metrics.accuracyPercent}%</span>
          </div>
        </div>

        {/* Interpretasi Metrik untuk Bab 4 Skripsi / Tugas Akhir */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-between">
          <div>
            <h4 className="font-bold text-slate-900 text-base mb-1 flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-indigo-600" />
              Interpretasi Akademik Hasil Pengujian (Bab 4)
            </h4>
            <p className="text-xs text-slate-500 mb-4">
              Uraian teoritis hasil Confusion Matrix untuk keperluan penulisan laporan penelitian
            </p>

            <div className="space-y-3 text-xs">
              <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200">
                <strong className="text-emerald-700">True Positive (TP = {cm.TP}):</strong>
                <p className="text-slate-600 mt-0.5">{explanation?.confusionMatrix?.TP}</p>
              </div>

              <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200">
                <strong className="text-emerald-700">True Negative (TN = {cm.TN}):</strong>
                <p className="text-slate-600 mt-0.5">{explanation?.confusionMatrix?.TN}</p>
              </div>

              <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200">
                <strong className="text-rose-700">False Positive (FP = {cm.FP}):</strong>
                <p className="text-slate-600 mt-0.5">{explanation?.confusionMatrix?.FP}</p>
              </div>

              <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200">
                <strong className="text-rose-700">False Negative (FN = {cm.FN}):</strong>
                <p className="text-slate-600 mt-0.5">{explanation?.confusionMatrix?.FN}</p>
              </div>
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-slate-200 text-xs text-slate-500 flex items-center gap-1.5">
            <HelpCircle className="w-4 h-4 text-slate-400" />
            <span>Laplace Smoothing (α = 1.0) digunakan untuk menghindari probabilitas bernilai nol pada kata uji yang belum pernah muncul saat training.</span>
          </div>
        </div>

      </div>

      {/* METADATA MODEL PELATIHAN */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
        <h4 className="font-bold text-slate-900 text-sm mb-4 flex items-center gap-2">
          <BrainCircuit className="w-4 h-4 text-indigo-600" />
          Metadata Parameter Pelatihan Model
        </h4>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4 text-xs">
          <div className="p-3 bg-slate-50 rounded-xl">
            <span className="text-slate-400 block mb-1">Algoritma</span>
            <span className="font-semibold text-slate-800">Multinomial NB</span>
          </div>

          <div className="p-3 bg-slate-50 rounded-xl">
            <span className="text-slate-400 block mb-1">Ekstraksi Fitur</span>
            <span className="font-semibold text-slate-800">TF-IDF Vectorizer</span>
          </div>

          <div className="p-3 bg-slate-50 rounded-xl">
            <span className="text-slate-400 block mb-1">Rasio Pembagian</span>
            <span className="font-semibold text-slate-800">80% Latih : 20% Uji</span>
          </div>

          <div className="p-3 bg-slate-50 rounded-xl">
            <span className="text-slate-400 block mb-1">Jumlah Data Latih</span>
            <span className="font-semibold text-slate-800">{meta?.trainSize} Dokumen</span>
          </div>

          <div className="p-3 bg-slate-50 rounded-xl">
            <span className="text-slate-400 block mb-1">Jumlah Data Uji</span>
            <span className="font-semibold text-slate-800">{meta?.testSize} Dokumen</span>
          </div>

          <div className="p-3 bg-slate-50 rounded-xl">
            <span className="text-slate-400 block mb-1">Vocabulary Unik</span>
            <span className="font-semibold text-slate-800">{meta?.vocabularySize} Kata</span>
          </div>
        </div>

        <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-400">
          <span>Waktu Pelatihan Terakhir: {meta?.trainedAt ? new Date(meta.trainedAt).toLocaleString('id-ID') : '-'}</span>
          <span>Laplace Smoothing α = 1.0</span>
        </div>
      </div>

    </div>
  );
}
