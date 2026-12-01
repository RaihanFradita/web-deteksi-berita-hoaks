import React, { useState, useRef } from 'react';
import { 
  FileText, 
  Image as ImageIcon, 
  UploadCloud, 
  Sparkles, 
  AlertCircle, 
  X, 
  Check, 
  Loader2, 
  ArrowRight 
} from 'lucide-react';

const SAMPLE_HOAX = "Minum air rebusan bawang putih campur jahe merah dan perasan jeruk nipis setiap pagi terbukti membunuh seluruh sel kanker dan melenyapkan virus berbahaya dalam tempo dua puluh empat jam tanpa bantuan medis.";
const SAMPLE_FACT = "Kementerian Kesehatan Republik Indonesia mengimbau masyarakat untuk melengkapi dosis vaksinasi di fasilitas kesehatan terdekat guna meningkatkan kekebalan imunitas komunal terhadap infeksi menular.";

export default function NewsInputForm({ onSubmitText, onSubmitImage, isLoading }) {
  const [activeTab, setActiveTab] = useState('text'); // 'text' | 'image'
  const [inputText, setInputText] = useState('');
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [errorValidation, setErrorValidation] = useState('');
  const fileInputRef = useRef(null);

  // Ganti tab
  const handleTabChange = (tab) => {
    setActiveTab(tab);
    setErrorValidation('');
  };

  // Set contoh berita cepat
  const handleUseSample = (type) => {
    if (type === 'hoax') {
      setInputText(SAMPLE_HOAX);
    } else {
      setInputText(SAMPLE_FACT);
    }
    setErrorValidation('');
  };

  // Tangani submit teks
  const handleTextSubmit = (e) => {
    e.preventDefault();
    if (!inputText || inputText.trim().length < 10) {
      setErrorValidation('Teks berita minimal harus 10 karakter agar dapat diproses.');
      return;
    }
    setErrorValidation('');
    onSubmitText(inputText.trim());
  };

  // Tangani pemilihan file gambar
  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validasi tipe file
    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];
    if (!allowedTypes.includes(file.type)) {
      setErrorValidation('Hanya file gambar berekstensi JPG, JPEG, PNG, atau WEBP yang diperbolehkan.');
      return;
    }

    // Validasi ukuran file (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      setErrorValidation('Ukuran gambar maksimal 5MB.');
      return;
    }

    setErrorValidation('');
    setSelectedFile(file);
    setPreviewUrl(URL.createObjectURL(file));
  };

  // Hapus file gambar yang dipilih
  const handleClearFile = () => {
    setSelectedFile(null);
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
      setPreviewUrl(null);
    }
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  // Tangani submit gambar OCR
  const handleImageSubmit = (e) => {
    e.preventDefault();
    if (!selectedFile) {
      setErrorValidation('Silakan pilih atau unggah file gambar berita terlebih dahulu.');
      return;
    }
    setErrorValidation('');
    onSubmitImage(selectedFile);
  };

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
      
      {/* Tab Switcher Header */}
      <div className="flex border-b border-slate-200 bg-slate-50/70 p-1.5 gap-1.5">
        <button
          type="button"
          onClick={() => handleTabChange('text')}
          className={`flex-1 flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl text-sm font-semibold transition ${
            activeTab === 'text'
              ? 'bg-white text-indigo-700 shadow-sm'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/80'
          }`}
        >
          <FileText className="w-4 h-4" />
          <span>Input Teks Berita</span>
        </button>

        <button
          type="button"
          onClick={() => handleTabChange('image')}
          className={`flex-1 flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl text-sm font-semibold transition ${
            activeTab === 'image'
              ? 'bg-white text-indigo-700 shadow-sm'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/80'
          }`}
        >
          <ImageIcon className="w-4 h-4" />
          <span className="flex items-center gap-1.5">
            Unggah Gambar Berita
            <span className="text-[10px] bg-indigo-100 text-indigo-700 px-1.5 py-0.2 rounded font-bold">OCR</span>
          </span>
        </button>
      </div>

      <div className="p-6">
        
        {/* Pesan Validasi Error */}
        {errorValidation && (
          <div className="mb-4 flex items-center gap-2 p-3 text-sm text-rose-700 bg-rose-50 border border-rose-200 rounded-xl">
            <AlertCircle className="w-4 h-4 shrink-0 text-rose-500" />
            <span>{errorValidation}</span>
          </div>
        )}

        {/* ===================== TAB 1: INPUT TEKS ===================== */}
        {activeTab === 'text' && (
          <form onSubmit={handleTextSubmit}>
            <div className="mb-2 flex justify-between items-center">
              <label htmlFor="newsText" className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Konten / Paragraf Berita
              </label>
              
              {/* Tombol Contoh Cepat */}
              <div className="flex items-center gap-1.5 text-xs">
                <span className="text-slate-400">Contoh Uji:</span>
                <button
                  type="button"
                  onClick={() => handleUseSample('hoax')}
                  className="px-2 py-0.5 rounded bg-rose-50 hover:bg-rose-100 text-rose-700 font-medium transition"
                >
                  Contoh Hoaks
                </button>
                <button
                  type="button"
                  onClick={() => handleUseSample('fact')}
                  className="px-2 py-0.5 rounded bg-emerald-50 hover:bg-emerald-100 text-emerald-700 font-medium transition"
                >
                  Contoh Fakta
                </button>
              </div>
            </div>

            <div className="relative">
              <textarea
                id="newsText"
                rows={6}
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                placeholder="Ketik atau tempelkan narasi, artikel, atau pesan berantai berita yang ingin diuji keasliannya di sini..."
                className="w-full p-4 rounded-xl border border-slate-300 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 text-sm text-slate-800 placeholder-slate-400 transition resize-y"
                disabled={isLoading}
              />
              <div className="absolute right-3 bottom-3 text-xs text-slate-400 pointer-events-none">
                {inputText.length} karakter
              </div>
            </div>

            <div className="mt-4 flex items-center justify-between">
              <p className="text-xs text-slate-500">
                Teks akan diproses melalui 6 tahapan NLP & model Naive Bayes
              </p>

              <button
                type="submit"
                disabled={isLoading || inputText.trim().length === 0}
                className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-200 disabled:text-slate-400 text-white font-semibold text-sm shadow-md shadow-indigo-100 transition"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Menganalisis...</span>
                  </>
                ) : (
                  <>
                    <span>Deteksi Sekarang</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </div>
          </form>
        )}

        {/* ===================== TAB 2: UNGGAH GAMBAR (OCR) ===================== */}
        {activeTab === 'image' && (
          <form onSubmit={handleImageSubmit}>
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileChange}
              accept="image/jpeg,image/png,image/webp"
              className="hidden"
            />

            {!selectedFile ? (
              <div
                onClick={() => fileInputRef.current?.click()}
                className="border-2 border-dashed border-slate-300 hover:border-indigo-500 bg-slate-50/50 hover:bg-indigo-50/20 rounded-2xl p-8 text-center cursor-pointer transition group"
              >
                <div className="w-14 h-14 rounded-2xl bg-indigo-100 text-indigo-600 flex items-center justify-center mx-auto mb-3 group-hover:scale-105 transition">
                  <UploadCloud className="w-7 h-7" />
                </div>
                <h4 className="font-semibold text-slate-800 text-sm mb-1">
                  Pilih atau Tarik File Gambar Berita
                </h4>
                <p className="text-xs text-slate-500 max-w-sm mx-auto mb-3">
                  Mendukung tangkapan layar (screenshot) berita, brosur, atau foto artikel dalam format JPG, PNG, atau WEBP (Maksimal 5MB).
                </p>
                <span className="inline-block text-xs font-semibold text-indigo-600 bg-white border border-slate-200 px-3 py-1.5 rounded-lg shadow-sm">
                  Jelajahi File
                </span>
              </div>
            ) : (
              <div className="p-4 border border-slate-200 rounded-2xl bg-slate-50 flex items-center justify-between gap-4">
                <div className="flex items-center gap-3 overflow-hidden">
                  {previewUrl && (
                    <img
                      src={previewUrl}
                      alt="Preview Gambar"
                      className="w-16 h-16 object-cover rounded-xl border border-slate-300 shrink-0"
                    />
                  )}
                  <div className="truncate">
                    <p className="text-sm font-semibold text-slate-900 truncate">
                      {selectedFile.name}
                    </p>
                    <p className="text-xs text-slate-500">
                      {(selectedFile.size / (1024 * 1024)).toFixed(2)} MB • Siap dipindai dengan OCR
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleClearFile}
                  disabled={isLoading}
                  className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition"
                  title="Hapus pilihan"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            )}

            <div className="mt-4 flex items-center justify-between">
              <p className="text-xs text-slate-500">
                Ekstraksi teks otomatis menggunakan Tesseract.js Optical Character Recognition
              </p>

              <button
                type="submit"
                disabled={isLoading || !selectedFile}
                className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-200 disabled:text-slate-400 text-white font-semibold text-sm shadow-md shadow-indigo-100 transition"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Mengekstrak OCR & Menganalisis...</span>
                  </>
                ) : (
                  <>
                    <span>Proses Gambar OCR</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </div>
          </form>
        )}

      </div>
    </div>
  );
}
