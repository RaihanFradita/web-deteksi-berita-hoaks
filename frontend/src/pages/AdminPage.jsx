import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ShieldCheck,
  BarChart3,
  Database,
  History,
  LogOut,
  RefreshCw,
  Plus,
  Trash2,
  Search,
  Loader2,
  AlertCircle,
  CheckCircle2,
  X,
} from 'lucide-react';
import {
  getAdminEvaluation,
  retrainModel,
  getAdminDataset,
  addAdminDataset,
  deleteAdminDataset,
  getAdminHistory,
  deleteAdminHistory,
} from '../services/api';

export default function AdminPage() {
  const navigate = useNavigate();
  const [activeMenu, setActiveMenu] = useState('evaluation'); // 'evaluation' | 'dataset' | 'history'

  // Evaluation & Summary
  const [evalData, setEvalData] = useState(null);
  const [isLoadingEval, setIsLoadingEval] = useState(true);
  const [isRetraining, setIsRetraining] = useState(false);

  // Dataset CRUD
  const [datasetList, setDatasetList] = useState([]);
  const [isLoadingDataset, setIsLoadingDataset] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [labelFilter, setLabelFilter] = useState('all');
  const [showAddModal, setShowAddModal] = useState(false);
  const [newText, setNewText] = useState('');
  const [newLabel, setNewLabel] = useState('Hoaks');
  const [isSubmittingDataset, setIsSubmittingDataset] = useState(false);

  // History Management
  const [allHistory, setAllHistory] = useState([]);
  const [isLoadingHistory, setIsLoadingHistory] = useState(false);

  const [banner, setBanner] = useState({ type: '', text: '' });

  const showBanner = (type, text) => {
    setBanner({ type, text });
    setTimeout(() => setBanner({ type: '', text: '' }), 4000);
  };

  const loadEvaluation = async () => {
    setIsLoadingEval(true);
    try {
      const res = await getAdminEvaluation();
      setEvalData(res.data);
    } catch (err) {
      showBanner('error', err.message);
    } finally {
      setIsLoadingEval(false);
    }
  };

  const loadDataset = async () => {
    setIsLoadingDataset(true);
    try {
      const res = await getAdminDataset({ search: searchQuery, label: labelFilter });
      setDatasetList(res.data || []);
    } catch (err) {
      showBanner('error', err.message);
    } finally {
      setIsLoadingDataset(false);
    }
  };

  const loadAllHistory = async () => {
    setIsLoadingHistory(true);
    try {
      const res = await getAdminHistory();
      setAllHistory(res.data || []);
    } catch (err) {
      showBanner('error', err.message);
    } finally {
      setIsLoadingHistory(false);
    }
  };

  useEffect(() => {
    loadEvaluation();
  }, []);

  useEffect(() => {
    if (activeMenu === 'dataset') loadDataset();
    if (activeMenu === 'history') loadAllHistory();
  }, [activeMenu, labelFilter]);

  const handleRetrain = async () => {
    setIsRetraining(true);
    try {
      const res = await retrainModel();
      showBanner('success', res.message || 'Model berhasil dilatih ulang.');
      await loadEvaluation();
    } catch (err) {
      showBanner('error', err.message);
    } finally {
      setIsRetraining(false);
    }
  };

  const handleAddDataset = async (e) => {
    e.preventDefault();
    setIsSubmittingDataset(true);
    try {
      await addAdminDataset({ text: newText.trim(), label: newLabel });
      setNewText('');
      setNewLabel('Hoaks');
      setShowAddModal(false);
      showBanner('success', 'Data latih baru berhasil ditambahkan.');
      loadDataset();
      loadEvaluation();
    } catch (err) {
      showBanner('error', err.message);
    } finally {
      setIsSubmittingDataset(false);
    }
  };

  const handleDeleteDataset = async (id) => {
    if (!window.confirm('Hapus data latih ini?')) return;
    try {
      await deleteAdminDataset(id);
      showBanner('success', 'Data latih berhasil dihapus.');
      loadDataset();
      loadEvaluation();
    } catch (err) {
      showBanner('error', err.message);
    }
  };

  const handleDeleteHistory = async (idDeteksi) => {
    if (!window.confirm(`Hapus riwayat deteksi #${idDeteksi}?`)) return;
    try {
      await deleteAdminHistory(idDeteksi);
      showBanner('success', 'Riwayat deteksi berhasil dihapus.');
      loadAllHistory();
      loadEvaluation();
    } catch (err) {
      showBanner('error', err.message);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login', { replace: true });
  };

  const summary = evalData?.summary || {
    totalDataset: 0,
    hoaksCount: 0,
    faktaCount: 0,
    totalPengujian: 0,
    accuracyPercent: 0,
  };
  const cm = evalData?.evaluation?.confusionMatrix || { TP: 0, FP: 0, FN: 0, TN: 0, total: 0 };
  const metrics = evalData?.evaluation?.metrics || {
    accuracyPercent: 0,
    precisionPercent: 0,
    recallPercent: 0,
    f1ScorePercent: 0,
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      {/* Top Admin Navigation */}
      <header className="bg-slate-900 text-white border-b border-slate-800 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-blue-600 flex items-center justify-center">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h1 className="font-bold text-sm sm:text-base">Admin Panel — HoaxDetect</h1>
              <p className="text-[11px] text-slate-400">Manajemen Model &amp; Dataset</p>
            </div>
          </div>

          <nav className="flex items-center gap-1 bg-slate-800 p-1 rounded-xl overflow-x-auto">
            <button
              type="button"
              onClick={() => setActiveMenu('evaluation')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition ${
                activeMenu === 'evaluation' ? 'bg-blue-600 text-white' : 'text-slate-300 hover:text-white'
              }`}
            >
              <BarChart3 className="w-4 h-4" />
              <span>Ringkasan &amp; Evaluasi Model</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveMenu('dataset')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition ${
                activeMenu === 'dataset' ? 'bg-blue-600 text-white' : 'text-slate-300 hover:text-white'
              }`}
            >
              <Database className="w-4 h-4" />
              <span>Kelola Dataset Latih</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveMenu('history')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition ${
                activeMenu === 'history' ? 'bg-blue-600 text-white' : 'text-slate-300 hover:text-white'
              }`}
            >
              <History className="w-4 h-4" />
              <span>Semua Riwayat Deteksi</span>
            </button>
          </nav>

          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold transition"
          >
            <LogOut className="w-4 h-4" />
            <span className="hidden sm:inline">Keluar</span>
          </button>
        </div>
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        {banner.text && (
          <div
            className={`flex items-center gap-2.5 p-3.5 rounded-xl border text-xs font-semibold ${
              banner.type === 'error'
                ? 'bg-rose-50 border-rose-200 text-rose-700'
                : 'bg-emerald-50 border-emerald-200 text-emerald-700'
            }`}
          >
            {banner.type === 'error' ? <AlertCircle className="w-4 h-4" /> : <CheckCircle2 className="w-4 h-4" />}
            <span>{banner.text}</span>
          </div>
        )}

        {/* Summary Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
            <span className="text-xs font-bold uppercase text-slate-500">Total Dataset Latih</span>
            <p className="text-3xl font-extrabold text-slate-900 mt-1 font-mono">{summary.totalDataset}</p>
            <p className="text-xs text-slate-500 mt-1">
              <span className="text-rose-600 font-semibold">{summary.hoaksCount} Hoaks</span> vs{' '}
              <span className="text-emerald-600 font-semibold">{summary.faktaCount} Fakta</span>
            </p>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
            <span className="text-xs font-bold uppercase text-slate-500">Total Pengujian Pengguna</span>
            <p className="text-3xl font-extrabold text-blue-700 mt-1 font-mono">{summary.totalPengujian}</p>
            <p className="text-xs text-slate-500 mt-1">Tercatat pada tabel riwayat_deteksi</p>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
            <span className="text-xs font-bold uppercase text-slate-500">Akurasi Model Terakhir</span>
            <p className="text-3xl font-extrabold text-emerald-600 mt-1 font-mono">{summary.accuracyPercent}%</p>
            <p className="text-xs text-slate-500 mt-1">Evaluasi 20% Test Set (80:20 Split)</p>
          </div>
        </div>

        {/* MENU 1: RINGKASAN & EVALUASI MODEL */}
        {activeMenu === 'evaluation' && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold text-slate-900">Evaluasi Model Multinomial Naive Bayes</h2>
                <p className="text-xs text-slate-500">
                  Confusion Matrix 2x2 dan metrik klasifikasi pada data uji (20%)
                </p>
              </div>
              <button
                type="button"
                onClick={handleRetrain}
                disabled={isRetraining}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-blue-700 hover:bg-blue-800 disabled:bg-slate-300 text-white text-xs sm:text-sm font-semibold shadow-sm transition"
              >
                {isRetraining ? <Loader2 className="w-4 h-4 animate-spin" /> : <RefreshCw className="w-4 h-4" />}
                <span>{isRetraining ? 'Melatih Ulang...' : 'Latih Ulang Model (Retrain)'}</span>
              </button>
            </div>

            {isLoadingEval ? (
              <div className="bg-white rounded-2xl border border-slate-200 p-16 text-center">
                <Loader2 className="w-8 h-8 animate-spin text-blue-700 mx-auto" />
              </div>
            ) : (
              <>
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                  <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
                    <span className="text-xs font-bold text-slate-500 uppercase">Accuracy</span>
                    <p className="text-2xl font-extrabold text-blue-700 font-mono mt-1">{metrics.accuracyPercent}%</p>
                  </div>
                  <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
                    <span className="text-xs font-bold text-slate-500 uppercase">Precision</span>
                    <p className="text-2xl font-extrabold text-emerald-700 font-mono mt-1">{metrics.precisionPercent}%</p>
                  </div>
                  <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
                    <span className="text-xs font-bold text-slate-500 uppercase">Recall</span>
                    <p className="text-2xl font-extrabold text-amber-600 font-mono mt-1">{metrics.recallPercent}%</p>
                  </div>
                  <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
                    <span className="text-xs font-bold text-slate-500 uppercase">F1-Score</span>
                    <p className="text-2xl font-extrabold text-rose-600 font-mono mt-1">{metrics.f1ScorePercent}%</p>
                  </div>
                </div>

                <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
                  <h3 className="font-bold text-slate-900 text-sm mb-4">
                    Confusion Matrix 2x2 (Total Sampel Uji: {cm.total})
                  </h3>
                  <div className="overflow-x-auto">
                    <table className="w-full border-collapse text-center text-xs">
                      <thead>
                        <tr>
                          <th className="p-3 bg-slate-50 border border-slate-200 text-slate-600">Aktual \ Prediksi</th>
                          <th className="p-3 bg-rose-50 border border-slate-200 text-rose-700 font-bold">Prediksi Hoaks</th>
                          <th className="p-3 bg-emerald-50 border border-slate-200 text-emerald-700 font-bold">Prediksi Fakta</th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr>
                          <th className="p-3 bg-rose-50/50 border border-slate-200 text-rose-800 text-left">Aktual Hoaks</th>
                          <td className="p-4 bg-emerald-50/60 border border-slate-200">
                            <span className="text-xl font-extrabold text-emerald-700 font-mono block">{cm.TP}</span>
                            <span className="text-[11px] text-slate-600 font-semibold">True Positive (TP)</span>
                          </td>
                          <td className="p-4 bg-rose-50/60 border border-slate-200">
                            <span className="text-xl font-extrabold text-rose-700 font-mono block">{cm.FN}</span>
                            <span className="text-[11px] text-slate-600 font-semibold">False Negative (FN)</span>
                          </td>
                        </tr>
                        <tr>
                          <th className="p-3 bg-emerald-50/50 border border-slate-200 text-emerald-800 text-left">Aktual Fakta</th>
                          <td className="p-4 bg-rose-50/60 border border-slate-200">
                            <span className="text-xl font-extrabold text-rose-700 font-mono block">{cm.FP}</span>
                            <span className="text-[11px] text-slate-600 font-semibold">False Positive (FP)</span>
                          </td>
                          <td className="p-4 bg-emerald-50/60 border border-slate-200">
                            <span className="text-xl font-extrabold text-emerald-700 font-mono block">{cm.TN}</span>
                            <span className="text-[11px] text-slate-600 font-semibold">True Negative (TN)</span>
                          </td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                </div>
              </>
            )}
          </div>
        )}

        {/* MENU 2: KELOLA DATASET LATIH */}
        {activeMenu === 'dataset' && (
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="p-5 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex flex-1 items-center gap-2">
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    loadDataset();
                  }}
                  className="relative flex-1 max-w-md"
                >
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Cari teks berita latih..."
                    className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-slate-200 focus:ring-2 focus:ring-blue-600 outline-none"
                  />
                </form>

                <select
                  value={labelFilter}
                  onChange={(e) => setLabelFilter(e.target.value)}
                  className="text-xs py-2 px-3 rounded-xl border border-slate-200 bg-white font-semibold text-slate-700"
                >
                  <option value="all">Semua Kelas</option>
                  <option value="Hoaks">Hoaks</option>
                  <option value="Fakta">Fakta</option>
                </select>
              </div>

              <button
                type="button"
                onClick={() => setShowAddModal(true)}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-700 hover:bg-blue-800 text-white text-xs font-semibold transition"
              >
                <Plus className="w-4 h-4" />
                <span>+ Tambah Data Latih</span>
              </button>
            </div>

            {isLoadingDataset ? (
              <div className="py-16 text-center">
                <Loader2 className="w-8 h-8 animate-spin text-blue-700 mx-auto" />
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 font-bold uppercase">
                      <th className="py-3 px-4 w-16 text-center">ID</th>
                      <th className="py-3 px-4 w-28 text-center">Label</th>
                      <th className="py-3 px-4">Teks Berita Latih</th>
                      <th className="py-3 px-4 w-20 text-center">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {datasetList.map((item) => (
                      <tr key={item.id} className="hover:bg-slate-50">
                        <td className="py-3 px-4 text-center font-mono text-slate-500">#{item.id}</td>
                        <td className="py-3 px-4 text-center">
                          <span
                            className={`inline-block px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                              item.label === 'Hoaks' ? 'bg-rose-100 text-rose-700' : 'bg-emerald-100 text-emerald-700'
                            }`}
                          >
                            {item.label}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-slate-800">
                          <p className="line-clamp-2" title={item.text}>
                            {item.text}
                          </p>
                        </td>
                        <td className="py-3 px-4 text-center">
                          <button
                            type="button"
                            onClick={() => handleDeleteDataset(item.id)}
                            className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50"
                            title="Hapus"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* MENU 3: SEMUA RIWAYAT DETEKSI */}
        {activeMenu === 'history' && (
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
              <h2 className="font-bold text-slate-900 text-sm">Semua Riwayat Deteksi Pengguna</h2>
              <button
                type="button"
                onClick={loadAllHistory}
                className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                Segarkan
              </button>
            </div>

            {isLoadingHistory ? (
              <div className="py-16 text-center">
                <Loader2 className="w-8 h-8 animate-spin text-blue-700 mx-auto" />
              </div>
            ) : allHistory.length === 0 ? (
              <div className="py-16 text-center text-xs text-slate-500">Belum ada riwayat pengujian pengguna.</div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 font-bold uppercase">
                      <th className="py-3 px-4">Nama Pengguna</th>
                      <th className="py-3 px-4">Teks Berita</th>
                      <th className="py-3 px-4 w-24">Metode</th>
                      <th className="py-3 px-4 w-28 text-center">Hasil</th>
                      <th className="py-3 px-4 w-36 text-center">Probabilitas</th>
                      <th className="py-3 px-4 w-36">Waktu</th>
                      <th className="py-3 px-4 w-16 text-center">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {allHistory.map((row) => (
                      <tr key={row.id_deteksi} className="hover:bg-slate-50">
                        <td className="py-3 px-4 font-semibold text-slate-800">{row.nama_lengkap}</td>
                        <td className="py-3 px-4 max-w-sm">
                          <p className="line-clamp-2 text-slate-700" title={row.teks_berita}>
                            {row.teks_berita}
                          </p>
                        </td>
                        <td className="py-3 px-4 uppercase text-[11px] font-semibold text-slate-600">
                          {row.metode_input}
                        </td>
                        <td className="py-3 px-4 text-center">
                          <span
                            className={`inline-block px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                              row.hasil_klasifikasi === 'Hoaks'
                                ? 'bg-rose-100 text-rose-700'
                                : 'bg-emerald-100 text-emerald-700'
                            }`}
                          >
                            {row.hasil_klasifikasi}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-center font-mono text-[11px]">
                          <span className="text-rose-600">H:{row.probabilitas_hoaks}%</span>{' '}
                          <span className="text-emerald-600">F:{row.probabilitas_fakta}%</span>
                        </td>
                        <td className="py-3 px-4 text-slate-500">
                          {new Date(row.created_at).toLocaleString('id-ID')}
                        </td>
                        <td className="py-3 px-4 text-center">
                          <button
                            type="button"
                            onClick={() => handleDeleteHistory(row.id_deteksi)}
                            className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50"
                            title="Hapus"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </main>

      {/* Modal Tambah Data Latih */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full shadow-2xl border border-slate-200 overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
              <h3 className="font-bold text-slate-900 text-sm">Tambah Data Latih Baru</h3>
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="text-slate-400 hover:text-slate-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleAddDataset} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">Label Kelas</label>
                <select
                  value={newLabel}
                  onChange={(e) => setNewLabel(e.target.value)}
                  className="w-full p-2.5 text-sm rounded-xl border border-slate-300 focus:ring-2 focus:ring-blue-600 outline-none"
                >
                  <option value="Hoaks">Hoaks</option>
                  <option value="Fakta">Fakta</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">Teks Berita Latih</label>
                <textarea
                  rows={5}
                  required
                  value={newText}
                  onChange={(e) => setNewText(e.target.value)}
                  placeholder="Masukkan teks berita latih minimal 10 karakter..."
                  className="w-full p-3 text-sm rounded-xl border border-slate-300 focus:ring-2 focus:ring-blue-600 outline-none"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 rounded-xl bg-slate-100 text-slate-700 text-xs font-semibold"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={isSubmittingDataset}
                  className="px-5 py-2 rounded-xl bg-blue-700 hover:bg-blue-800 text-white text-xs font-semibold"
                >
                  {isSubmittingDataset ? 'Menyimpan...' : 'Simpan Data Latih'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
