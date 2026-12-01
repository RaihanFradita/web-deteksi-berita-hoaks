import React, { useState } from 'react';
import { 
  AlertTriangle, 
  CheckCircle2, 
  Percent, 
  Info, 
  ChevronDown, 
  ChevronUp, 
  FileText, 
  Database, 
  Sparkles,
  Share2
} from 'lucide-react';

export default function ResultCard({ result }) {
  const [showOcrText, setShowOcrText] = useState(false);

  if (!result) return null;

  const isHoax = result.label === 'Hoaks';
  const probHoaxPercent = (result.probabilities.Hoaks * 100).toFixed(2);
  const probFactPercent = (result.probabilities.Fakta * 100).toFixed(2);

  return (
    <div className={`rounded-2xl border transition-all duration-300 shadow-sm overflow-hidden ${
      isHoax 
        ? 'bg-rose-50/40 border-rose-200' 
        : 'bg-emerald-50/40 border-emerald-200'
    }`}>
      
      {/* Header Status Klasifikasi */}
      <div className={`p-6 border-b flex items-start justify-between gap-4 ${
        isHoax ? 'bg-rose-100/50 border-rose-200' : 'bg-emerald-100/50 border-emerald-200'
      }`}>
        <div className="flex items-center gap-4">
          <div className={`w-14 h-14 rounded-2xl flex items-center justify-center text-white shadow-md ${
            isHoax 
              ? 'bg-rose-600 shadow-rose-200' 
              : 'bg-emerald-600 shadow-emerald-200'
          }`}>
            {isHoax ? <AlertTriangle className="w-8 h-8" /> : <CheckCircle2 className="w-8 h-8" />}
          </div>

          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Hasil Klasifikasi Model:
              </span>
              {result.id && (
                <span className="text-[11px] bg-white/80 text-slate-600 font-medium px-2 py-0.5 rounded-full border border-slate-200">
                  ID #{result.id}
                </span>
              )}
            </div>

            <h3 className={`text-2xl font-extrabold tracking-tight mt-0.5 ${
              isHoax ? 'text-rose-700' : 'text-emerald-700'
            }`}>
              {isHoax ? 'TERINDIKASI HOAKS' : 'TERINDIKASI FAKTA'}
            </h3>
            
            <p className="text-xs text-slate-600 mt-0.5">
              Tingkat keyakinan posterior model: <strong className="font-semibold text-slate-800">{result.confidence}%</strong>
            </p>
          </div>
        </div>

        {/* Badge Metode */}
        <span className="text-xs font-semibold uppercase px-2.5 py-1 rounded-full bg-white text-slate-700 border border-slate-200 shadow-xs">
          Input {result.metode}
        </span>
      </div>

      <div className="p-6 space-y-6">

        {/* Bar Distribusi Probabilitas Posterior */}
        <div>
          <div className="flex justify-between items-center text-xs font-semibold mb-2">
            <span className="text-slate-600">Distribusi Probabilitas Posterior Naive Bayes:</span>
            <span className="text-slate-500 font-mono">Laplace Smoothing (α=1.0)</span>
          </div>

          <div className="grid grid-cols-2 gap-4">
            
            {/* Kartu Probabilitas Hoaks */}
            <div className={`p-4 rounded-xl border ${
              isHoax ? 'bg-white border-rose-300 shadow-xs' : 'bg-white/60 border-slate-200'
            }`}>
              <div className="flex justify-between items-center mb-1.5">
                <span className="text-xs font-bold text-rose-700 flex items-center gap-1">
                  <AlertTriangle className="w-3.5 h-3.5" /> P(Hoaks|Dokumen)
                </span>
                <span className="text-sm font-extrabold font-mono text-rose-600">{probHoaxPercent}%</span>
              </div>
              <div className="w-full bg-slate-100 rounded-full h-2.5 overflow-hidden">
                <div 
                  className="bg-rose-500 h-2.5 rounded-full transition-all duration-700" 
                  style={{ width: `${probHoaxPercent}%` }}
                />
              </div>
            </div>

            {/* Kartu Probabilitas Fakta */}
            <div className={`p-4 rounded-xl border ${
              !isHoax ? 'bg-white border-emerald-300 shadow-xs' : 'bg-white/60 border-slate-200'
            }`}>
              <div className="flex justify-between items-center mb-1.5">
                <span className="text-xs font-bold text-emerald-700 flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" /> P(Fakta|Dokumen)
                </span>
                <span className="text-sm font-extrabold font-mono text-emerald-600">{probFactPercent}%</span>
              </div>
              <div className="w-full bg-slate-100 rounded-full h-2.5 overflow-hidden">
                <div 
                  className="bg-emerald-500 h-2.5 rounded-full transition-all duration-700" 
                  style={{ width: `${probFactPercent}%` }}
                />
              </div>
            </div>

          </div>
        </div>

        {/* Teks Ekstraksi OCR (Jika Menggunakan Gambar) */}
        {result.metode === 'gambar' && (
          <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
            <button
              type="button"
              onClick={() => setShowOcrText(!showOcrText)}
              className="w-full px-4 py-3 bg-slate-50 hover:bg-slate-100/80 flex items-center justify-between text-left transition"
            >
              <div className="flex items-center gap-2 text-xs font-semibold text-slate-700">
                <FileText className="w-4 h-4 text-indigo-600" />
                <span>Teks Hasil Ekstraksi OCR Tesseract.js</span>
                {result.ocrConfidence && (
                  <span className="text-[10px] bg-indigo-50 text-indigo-700 font-medium px-2 py-0.5 rounded-full">
                    Akurasi OCR: {result.ocrConfidence}%
                  </span>
                )}
              </div>
              {showOcrText ? <ChevronUp className="w-4 h-4 text-slate-500" /> : <ChevronDown className="w-4 h-4 text-slate-500" />}
            </button>

            {showOcrText && (
              <div className="p-4 text-xs font-mono text-slate-800 bg-white border-t border-slate-200 whitespace-pre-wrap max-h-48 overflow-y-auto">
                {result.input}
              </div>
            )}
          </div>
        )}

        {/* Disclaimer Card */}
        <div className="flex items-start gap-3 p-3.5 bg-white/80 border border-slate-200 rounded-xl text-xs text-slate-600">
          <Info className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
          <p className="leading-relaxed">
            {result.disclaimer}
          </p>
        </div>

      </div>
    </div>
  );
}
