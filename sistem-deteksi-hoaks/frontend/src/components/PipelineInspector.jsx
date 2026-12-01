import React, { useState } from 'react';
import { 
  Cpu, 
  Layers, 
  BarChart, 
  ChevronDown, 
  ChevronUp, 
  Hash, 
  ArrowRight, 
  Filter, 
  Scissors, 
  Check 
} from 'lucide-react';

export default function PipelineInspector({ pipeline }) {
  const [isOpen, setIsOpen] = useState(true);
  const [activeStepTab, setActiveStepTab] = useState('stem');

  if (!pipeline) return null;

  const { steps, tokens, topTfidfWords = [] } = pipeline;

  const stages = [
    { key: 'caseFolding', label: '1. Case Folding', icon: Filter, data: steps?.afterCaseFolding },
    { key: 'cleaning', label: '2. Cleaning', icon: Scissors, data: steps?.afterCleaning },
    { key: 'tokenize', label: '3. Tokenizing', icon: Layers, data: steps?.afterTokenize?.join(', ') },
    { key: 'normalize', label: '4. Normalisasi', icon: Check, data: steps?.afterNormalize?.join(', ') },
    { key: 'stopword', label: '5. Stopword', icon: Filter, data: steps?.afterStopword?.join(', ') },
    { key: 'stem', label: '6. Stemming (Final)', icon: Cpu, data: steps?.afterStem?.join(', ') }
  ];

  const maxTfidfScore = topTfidfWords.length > 0 ? Math.max(...topTfidfWords.map(w => w.score), 0.001) : 1;

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
      
      {/* Header Inspector */}
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="w-full px-6 py-4 flex items-center justify-between bg-slate-50/80 hover:bg-slate-100/80 border-b border-slate-200 transition text-left"
      >
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold">
            <Cpu className="w-5 h-5" />
          </div>
          <div>
            <h4 className="font-bold text-slate-900 text-sm flex items-center gap-2">
              Pipeline Inspector: NLP Preprocessing & TF-IDF
              <span className="text-[10px] bg-slate-200 text-slate-700 font-semibold px-2 py-0.5 rounded-full">
                {pipeline.totalTokens} kata dasar
              </span>
            </h4>
            <p className="text-xs text-slate-500">
              Visualisasi tahapan transformasi teks dan distribusi bobot kata penting
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 text-slate-400">
          <span className="text-xs font-medium text-slate-500">{isOpen ? 'Tutup Rincian' : 'Buka Rincian'}</span>
          {isOpen ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
        </div>
      </button>

      {isOpen && (
        <div className="p-6 space-y-8">
          
          {/* SECTION 1: VISUALISASI 6 TAHAPAN PREPROCESSING */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <h5 className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
                <Layers className="w-4 h-4 text-indigo-600" />
                Tahapan 6-Stage NLP Preprocessing
              </h5>
              <span className="text-xs text-slate-400">Klik tab untuk melihat perubahan teks</span>
            </div>

            {/* Stepper Tabs */}
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-1.5 mb-3">
              {stages.map((stage) => (
                <button
                  key={stage.key}
                  type="button"
                  onClick={() => setActiveStepTab(stage.key)}
                  className={`px-3 py-2 text-xs font-semibold rounded-xl text-center transition ${
                    activeStepTab === stage.key
                      ? 'bg-indigo-600 text-white shadow-sm'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {stage.label}
                </button>
              ))}
            </div>

            {/* Snapshot Box */}
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-800 font-mono max-h-36 overflow-y-auto whitespace-pre-wrap leading-relaxed">
              {stages.find(s => s.key === activeStepTab)?.data || 'Tidak ada data untuk tahapan ini.'}
            </div>
          </div>

          {/* SECTION 2: CHIPS TOKEN KATA DASAR AKHIR */}
          <div>
            <h5 className="text-xs font-bold uppercase tracking-wider text-slate-700 mb-2.5 flex items-center gap-1.5">
              <Hash className="w-4 h-4 text-indigo-600" />
              Token Kata Dasar Masukan Model ({tokens.length} Token)
            </h5>
            <div className="flex flex-wrap gap-1.5 max-h-32 overflow-y-auto p-3 rounded-xl bg-slate-50/70 border border-slate-200">
              {tokens.map((token, idx) => (
                <span
                  key={idx}
                  className="px-2.5 py-1 rounded-lg bg-white border border-slate-200 text-xs font-medium text-slate-700 shadow-xs"
                >
                  {token}
                </span>
              ))}
            </div>
          </div>

          {/* SECTION 3: TOP 10 KATA DENGAN BOBOT TF-IDF TERTINGGI */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <h5 className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
                <BarChart className="w-4 h-4 text-indigo-600" />
                Top 10 Kata Berbobot Tertinggi (TF-IDF)
              </h5>
              <span className="text-xs text-slate-400">Kata dengan daya diskriminatif tertinggi</span>
            </div>

            {topTfidfWords.length === 0 ? (
              <p className="text-xs text-slate-400 italic">Kata tidak terdaftar dalam vocabulary data latih.</p>
            ) : (
              <div className="space-y-2">
                {topTfidfWords.map((item, idx) => {
                  const percentage = Math.min(100, Math.round((item.score / maxTfidfScore) * 100));
                  return (
                    <div key={idx} className="flex items-center gap-3 text-xs">
                      <span className="w-24 font-mono font-medium text-slate-700 truncate text-right">
                        {item.word}
                      </span>
                      <div className="flex-1 bg-slate-100 rounded-full h-3 overflow-hidden">
                        <div
                          className="bg-indigo-600 h-3 rounded-full transition-all duration-500"
                          style={{ width: `${percentage}%` }}
                        />
                      </div>
                      <span className="w-14 font-mono text-slate-500 text-right">
                        {item.score.toFixed(4)}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

        </div>
      )}
    </div>
  );
}
