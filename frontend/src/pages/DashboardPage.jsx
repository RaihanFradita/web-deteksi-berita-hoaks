import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import Tesseract from 'tesseract.js';
import {
  ShieldCheck,
  LogOut,
  FileText,
  Image as ImageIcon,
  UploadCloud,
  ScanText,
  RotateCcw,
  Search,
  AlertTriangle,
  CheckCircle2,
  Info,
  Loader2,
  History,
  Hash,
  X,
} from 'lucide-react';
import { detectNews, getUserHistory } from '../services/api';

const ACADEMIC_DISCLAIMER =
  'Catatan Akademik: Hasil klasifikasi ini merupakan indikasi awal berdasarkan pola data latih algoritma Multinomial Naive Bayes dan bukan penetapan kebenaran mutlak. Harap tetap melakukan verifikasi ke sumber berita resmi.';

export default function DashboardPage() {
  const navigate = useNavigate();
  const user = (() => {
    try {
      return JSON.parse(localStorage.getItem('user') || '{}');
    } catch {
      return {};
    }
  })();

  const [activeNavTab, setActiveNavTab] = useState('detect'); // 'detect' | 'history'
  const [inputMode, setInputMode] = useState('text'); // 'text' | 'image'

  // Input Teks
  const [textInput, setTextInput] = useState('');

  // Input Gambar / OCR
  const fileInputRef = useRef(null);
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [ocrText, setOcrText] = useState('');
  const [isExtractingOcr, setIsExtractingOcr] = useState(false);
  const [ocrProgress, setOcrProgress] = useState(0);

  // Analisis & Hasil
  const [isDetecting, setIsDetecting] = useState(false);
  const [detectError, setDetectError] = useState('');
  const [result, setResult] = useState(null);

  // Riwayat User
  const [historyRows, setHistoryRows] = useState([]);
  const [isLoadingHistory, setIsLoadingHistory] = useState(false);
  const [historyError, setHistoryError] = useState('');

  const activeText = inputMode === 'text' ? textInput : ocrText;
  const wordCount = activeText.trim() ? activeText.trim().split(/\s+/).length : 0;
  const isTextValid = wordCount >= 3;

  const loadHistory = async () => {
    if (!user.id_pengguna) return;
    setIsLoadingHistory(true);
    setHistoryError('');
    try {
      const res = await getUserHistory(user.id_pengguna);
      setHistoryRows(res.data || []);
    } catch (err) {
      setHistoryError(err.message);
    } finally {
      setIsLoadingHistory(false);
    }
  };

  useEffect(() => {
    if (activeNavTab === 'history') {
      loadHistory();
    }
  }, [activeNavTab]);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login', { replace: true });
  };

  const handleFileSelect = (file) => {
    if (!file) return;
    if (!['image/jpeg', 'image/png', 'image/jpg'].includes(file.type)) {
      setDetectError('Format file harus JPG atau PNG.');
      return;
    }
    setDetectError('');
    if (imagePreview) URL.revokeObjectURL(imagePreview);
    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
    setOcrText('');
    setResult(null);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    const file = e.dataTransfer.files?.[0];
    if (file) handleFileSelect(file);
  };

  const handleExtractOcr = async () => {
    if (!imageFile) return;
    setIsExtractingOcr(true);
    setOcrProgress(0);
    setDetectError('');

    try {
      const { data } = await Tesseract.recognize(imageFile, 'ind', {
        logger: (m) => {
          if (m.status === 'recognizing text') {
            setOcrProgress(Math.round(m.progress * 100));
          }
        },
      });
      const extracted = (data?.text || '').trim();
      if (!extracted) {
        setDetectError('OCR tidak mendeteksi teks pada gambar. Pastikan tulisan pada gambar terlihat jelas.');
      } else {
        setOcrText(extracted);
      }
    } catch (err) {
      setDetectError(`Gagal mengekstrak teks OCR: ${err.message}`);
    } finally {
      setIsExtractingOcr(false);
    }
  };

  const handleReset = () => {
    setTextInput('');
    setOcrText('');
    setImageFile(null);
    if (imagePreview) URL.revokeObjectURL(imagePreview);
    setImagePreview(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
    setDetectError('');
    setResult(null);
  };

  const handleDetect = async () => {
    if (!isTextValid) {
      setDetectError('Masukkan minimal 3 kata berita sebelum melakukan analisis.');
      return;
    }
    setIsDetecting(true);
    setDetectError('');
    setResult(null);

    try {
      const metode = inputMode === 'image' ? 'gambar' : 'teks';
      const res = await detectNews(activeText.trim(), metode);
      if (res.success) {
        setResult(res.data);
      }
    } catch (err) {
      setDetectError(err.message);
    } finally {
      setIsDetecting(false);
    }
  };

  const isHoaks = result?.hasil_klasifikasi === 'Hoaks';

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      {/* Navbar Atas */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-40 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          {/* Logo & Nama Aplikasi */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-700 text-white flex items-center justify-center shadow-sm">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <h1 className="font-bold text-slate-900 text-base leading-tight">
                Sistem Deteksi Hoaks &amp; Fakta
              </h1>
              <p className="text-[11px] text-slate-500">Multinomial Naive Bayes</p>
            </div>
          </div>

          {/* Tab Navigasi */}
          <nav className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl">
            <button
              type="button"
              onClick={() => setActiveNavTab('detect')}
              className={`flex items-center gap-2 px-4 py-1.5 rounded-lg text-xs sm:text-sm font-semibold transition ${
                activeNavTab === 'detect'
                  ? 'bg-white text-blue-700 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Search className="w-4 h-4" />
              <span>Deteksi Berita</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveNavTab('history')}
              className={`flex items-center gap-2 px-4 py-1.5 rounded-lg text-xs sm:text-sm font-semibold transition ${
                activeNavTab === 'history'
                  ? 'bg-white text-blue-700 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <History className="w-4 h-4" />
              <span>Riwayat Deteksi Saya</span>
            </button>
          </nav>

          {/* User Info & Logout */}
          <div className="flex items-center gap-3">
            <div className="hidden sm:block text-right">
              <p className="text-xs font-semibold text-slate-800">{user.nama_lengkap || 'Pengguna'}</p>
              <p className="text-[11px] text-slate-500">{user.email}</p>
            </div>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-semibold border border-rose-200 transition"
            >
              <LogOut className="w-4 h-4" />
              <span>Keluar</span>
            </button>
          </div>
        </div>
      </header>

      {/* Konten Utama */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {activeNavTab === 'detect' ? (
          <div className="space-y-6">
            {/* Panel Input Berita */}
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
              <div className="flex border-b border-slate-200 bg-slate-50 p-1.5 gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    setInputMode('text');
                    setDetectError('');
                  }}
                  className={`flex-1 flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl text-sm font-semibold transition ${
                    inputMode === 'text'
                      ? 'bg-white text-blue-700 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <FileText className="w-4 h-4" />
                  <span>Input Teks Langsung</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setInputMode('image');
                    setDetectError('');
                  }}
                  className={`flex-1 flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl text-sm font-semibold transition ${
                    inputMode === 'image'
                      ? 'bg-white text-blue-700 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <ImageIcon className="w-4 h-4" />
                  <span>Unggah Gambar / OCR</span>
                </button>
              </div>

              <div className="p-6 space-y-4">
                {detectError && (
                  <div className="flex items-start gap-2.5 p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium">
                    <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600" />
                    <span>{detectError}</span>
                  </div>
                )}

                {inputMode === 'text' ? (
                  <div>
                    <div className="flex justify-between items-center mb-2">
                      <label htmlFor="berita-teks" className="text-xs font-semibold text-slate-600 uppercase tracking-wider">
                        Teks Berita
                      </label>
                      <span className={`text-xs font-medium ${isTextValid ? 'text-emerald-600' : 'text-slate-500'}`}>
                        {wordCount} kata {wordCount < 3 ? '(minimal 3 kata)' : '✓'}
                      </span>
                    </div>
                    <textarea
                      id="berita-teks"
                      rows={7}
                      value={textInput}
                      onChange={(e) => setTextInput(e.target.value)}
                      placeholder="Tempel atau ketik isi berita yang ingin diperiksa kebenarannya..."
                      className="w-full p-4 rounded-xl border border-slate-300 focus:ring-2 focus:ring-blue-600 focus:border-blue-600 text-sm text-slate-800 outline-none resize-y"
                      disabled={isDetecting}
                    />
                  </div>
                ) : (
                  <div className="space-y-4">
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/jpeg,image/png"
                      className="hidden"
                      onChange={(e) => handleFileSelect(e.target.files?.[0])}
                    />

                    {!imageFile ? (
                      <div
                        onClick={() => fileInputRef.current?.click()}
                        onDragOver={(e) => e.preventDefault()}
                        onDrop={handleDrop}
                        className="border-2 border-dashed border-slate-300 hover:border-blue-500 bg-slate-50 hover:bg-blue-50/30 rounded-2xl p-8 text-center cursor-pointer transition"
                      >
                        <UploadCloud className="w-10 h-10 text-blue-600 mx-auto mb-2" />
                        <p className="text-sm font-semibold text-slate-800">
                          Tarik &amp; lepas gambar atau klik untuk memilih file
                        </p>
                        <p className="text-xs text-slate-500 mt-1">
                          Mendukung tangkapan layar berita berformat JPG atau PNG
                        </p>
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-start">
                        <div className="relative border border-slate-200 rounded-xl p-2 bg-slate-50">
                          <button
                            type="button"
                            onClick={handleReset}
                            className="absolute top-3 right-3 p-1.5 rounded-lg bg-white/90 text-slate-600 hover:text-rose-600 shadow"
                            title="Hapus gambar"
                          >
                            <X className="w-4 h-4" />
                          </button>
                          <img
                            src={imagePreview}
                            alt="Preview Berita"
                            className="w-full max-h-64 object-contain rounded-lg"
                          />
                        </div>

                        <div className="space-y-3">
                          <button
                            type="button"
                            onClick={handleExtractOcr}
                            disabled={isExtractingOcr}
                            className="w-full py-2.5 px-4 rounded-xl bg-slate-800 hover:bg-slate-900 disabled:bg-slate-300 text-white text-sm font-semibold flex items-center justify-center gap-2 transition"
                          >
                            {isExtractingOcr ? (
                              <>
                                <Loader2 className="w-4 h-4 animate-spin" />
                                <span>Mengekstrak Teks (OCR)... {ocrProgress}%</span>
                              </>
                            ) : (
                              <>
                                <ScanText className="w-4 h-4" />
                                <span>Ekstrak Teks (OCR)</span>
                              </>
                            )}
                          </button>

                          <div>
                            <div className="flex justify-between items-center mb-1">
                              <label className="text-xs font-semibold text-slate-600">
                                Hasil Ekstraksi OCR (Dapat Diedit)
                              </label>
                              <span className={`text-xs font-medium ${isTextValid ? 'text-emerald-600' : 'text-slate-500'}`}>
                                {wordCount} kata
                              </span>
                            </div>
                            <textarea
                              rows={6}
                              value={ocrText}
                              onChange={(e) => setOcrText(e.target.value)}
                              placeholder="Klik 'Ekstrak Teks (OCR)' untuk membaca teks dari gambar..."
                              className="w-full p-3 rounded-xl border border-slate-300 focus:ring-2 focus:ring-blue-600 text-xs text-slate-800 outline-none"
                            />
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* Tombol Aksi */}
                <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={handleReset}
                    disabled={isDetecting || isExtractingOcr}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs sm:text-sm font-semibold transition"
                  >
                    <RotateCcw className="w-4 h-4" />
                    <span>Reset / Hapus Masukan</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleDetect}
                    disabled={!isTextValid || isDetecting || isExtractingOcr}
                    className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-blue-700 hover:bg-blue-800 disabled:bg-slate-200 disabled:text-slate-400 text-white text-sm font-semibold shadow-md shadow-blue-100 transition"
                  >
                    {isDetecting ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>Menganalisis Berita...</span>
                      </>
                    ) : (
                      <>
                        <Search className="w-4 h-4" />
                        <span>Deteksi Sekarang</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>

            {/* Panel Hasil Klasifikasi */}
            {result && (
              <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                <div
                  className={`p-6 border-b flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                    isHoaks ? 'bg-rose-50 border-rose-200' : 'bg-emerald-50 border-emerald-200'
                  }`}
                >
                  <div className="flex items-center gap-4">
                    <div
                      className={`w-14 h-14 rounded-2xl flex items-center justify-center text-white shadow ${
                        isHoaks ? 'bg-rose-600' : 'bg-emerald-600'
                      }`}
                    >
                      {isHoaks ? <AlertTriangle className="w-8 h-8" /> : <CheckCircle2 className="w-8 h-8" />}
                    </div>
                    <div>
                      <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                        Hasil Klasifikasi Multinomial Naive Bayes
                      </span>
                      <div className="mt-1">
                        <span
                          className={`inline-block px-4 py-1.5 rounded-xl text-lg font-extrabold tracking-wide text-white ${
                            isHoaks ? 'bg-rose-600' : 'bg-emerald-600'
                          }`}
                        >
                          {isHoaks ? 'TERINDIKASI HOAKS' : 'TERINDIKASI FAKTA'}
                        </span>
                      </div>
                    </div>
                  </div>
                  <span className="text-xs font-semibold px-3 py-1 rounded-full bg-white border border-slate-200 text-slate-700 self-start sm:self-center">
                    Metode: {result.metode_input === 'gambar' ? 'Gambar (OCR)' : 'Teks Langsung'}
                  </span>
                </div>

                <div className="p-6 space-y-6">
                  {/* Perbandingan Probabilitas Posterior */}
                  <div className="space-y-3">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate-600">
                      Perbandingan Probabilitas Posterior
                    </h3>

                    <div className="space-y-2">
                      <div>
                        <div className="flex justify-between text-xs font-semibold mb-1">
                          <span className="text-rose-700">Probabilitas Hoaks (%)</span>
                          <span className="font-mono text-rose-700">{result.probabilitas_hoaks}%</span>
                        </div>
                        <div className="w-full bg-slate-100 rounded-full h-3 overflow-hidden">
                          <div
                            className="bg-rose-500 h-3 rounded-full transition-all duration-500"
                            style={{ width: `${result.probabilitas_hoaks}%` }}
                          />
                        </div>
                      </div>

                      <div>
                        <div className="flex justify-between text-xs font-semibold mb-1">
                          <span className="text-emerald-700">Probabilitas Fakta (%)</span>
                          <span className="font-mono text-emerald-700">{result.probabilitas_fakta}%</span>
                        </div>
                        <div className="w-full bg-slate-100 rounded-full h-3 overflow-hidden">
                          <div
                            className="bg-emerald-500 h-3 rounded-full transition-all duration-500"
                            style={{ width: `${result.probabilitas_fakta}%` }}
                          />
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Daftar Kata Kunci TF-IDF */}
                  <div>
                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate-600 flex items-center gap-1.5 mb-2.5">
                      <Hash className="w-4 h-4 text-blue-600" />
                      Kata Kunci Berpengaruh (Preprocessing &amp; TF-IDF)
                    </h3>
                    <div className="flex flex-wrap gap-2">
                      {(result.keywords?.length ? result.keywords : result.tokens.map((w) => ({ word: w, score: null }))).map(
                        (item, idx) => (
                          <span
                            key={idx}
                            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 border border-blue-200 text-blue-800 text-xs font-medium"
                          >
                            <span>{item.word}</span>
                            {item.score !== null && (
                              <span className="text-[10px] font-mono text-blue-600">
                                ({Number(item.score).toFixed(3)})
                              </span>
                            )}
                          </span>
                        )
                      )}
                    </div>
                  </div>

                  {/* Kotak Disclaimer Akademik */}
                  <div className="flex items-start gap-3 p-4 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900">
                    <Info className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                    <p className="leading-relaxed">{ACADEMIC_DISCLAIMER}</p>
                  </div>
                </div>
              </div>
            )}
          </div>
        ) : (
          /* Tab Riwayat Deteksi Saya */
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
              <div>
                <h2 className="text-base font-bold text-slate-900">Riwayat Deteksi Saya</h2>
                <p className="text-xs text-slate-500">Daftar berita yang telah Anda uji</p>
              </div>
              <button
                type="button"
                onClick={loadHistory}
                disabled={isLoadingHistory}
                className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                Segarkan
              </button>
            </div>

            {historyError && (
              <div className="m-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs">
                {historyError}
              </div>
            )}

            {isLoadingHistory ? (
              <div className="py-16 text-center">
                <Loader2 className="w-8 h-8 animate-spin text-blue-700 mx-auto mb-2" />
                <p className="text-xs text-slate-500">Memuat riwayat deteksi...</p>
              </div>
            ) : historyRows.length === 0 ? (
              <div className="py-16 text-center text-xs text-slate-500">
                Belum ada riwayat deteksi. Silakan uji berita di tab Deteksi Berita.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 font-bold uppercase">
                      <th className="py-3 px-4 w-12 text-center">No</th>
                      <th className="py-3 px-4 w-40">Waktu</th>
                      <th className="py-3 px-4 w-28">Metode Input</th>
                      <th className="py-3 px-4">Cuplikan Teks Berita</th>
                      <th className="py-3 px-4 w-32 text-center">Hasil Klasifikasi</th>
                      <th className="py-3 px-4 w-40 text-center">Probabilitas</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {historyRows.map((row, index) => {
                      const rowHoaks = row.hasil_klasifikasi === 'Hoaks';
                      return (
                        <tr key={row.id_deteksi} className="hover:bg-slate-50">
                          <td className="py-3 px-4 text-center font-mono text-slate-500">{index + 1}</td>
                          <td className="py-3 px-4 text-slate-600">
                            {new Date(row.created_at).toLocaleString('id-ID')}
                          </td>
                          <td className="py-3 px-4">
                            <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-slate-100 text-slate-700 uppercase">
                              {row.metode_input}
                            </span>
                          </td>
                          <td className="py-3 px-4 max-w-md">
                            <p className="line-clamp-2 text-slate-800" title={row.teks_berita}>
                              {row.teks_berita}
                            </p>
                          </td>
                          <td className="py-3 px-4 text-center">
                            <span
                              className={`inline-block px-2.5 py-1 rounded-full text-[11px] font-bold ${
                                rowHoaks ? 'bg-rose-100 text-rose-700' : 'bg-emerald-100 text-emerald-700'
                              }`}
                            >
                              {row.hasil_klasifikasi}
                            </span>
                          </td>
                          <td className="py-3 px-4 text-center font-mono text-[11px]">
                            <span className="text-rose-600 font-semibold">H: {row.probabilitas_hoaks}%</span>
                            <span className="text-slate-300 mx-1">|</span>
                            <span className="text-emerald-600 font-semibold">F: {row.probabilitas_fakta}%</span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
