import React, { useState, useEffect } from 'react';
import { 
  History, 
  Trash2, 
  Search, 
  Filter, 
  RotateCw, 
  AlertTriangle, 
  CheckCircle2, 
  Calendar, 
  Clock, 
  FileText, 
  Image as ImageIcon,
  ChevronLeft,
  ChevronRight,
  Loader2,
  AlertCircle
} from 'lucide-react';
import { 
  fetchHistory, 
  fetchHistoryStats, 
  removeHistoryItem, 
  removeAllHistory 
} from '../services/api';

export default function HistoryPage() {
  const [historyList, setHistoryList] = useState([]);
  const [stats, setStats] = useState({ total: 0, totalHoaks: 0, totalFakta: 0, totalHariIni: 0 });
  const [pagination, setPagination] = useState({ page: 1, limit: 10, totalItems: 0, totalPages: 1 });
  const [filterLabel, setFilterLabel] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isDeleting, setIsDeleting] = useState(false);
  const [feedbackMessage, setFeedbackMessage] = useState('');

  // Load data riwayat & statistik
  const loadData = async (page = 1) => {
    setIsLoading(true);
    try {
      const [historyRes, statsRes] = await Promise.all([
        fetchHistory({ page, limit: 10, filter: filterLabel, search: searchQuery }),
        fetchHistoryStats()
      ]);

      if (historyRes.success) {
        setHistoryList(historyRes.data || []);
        setPagination(historyRes.pagination || { page: 1, limit: 10, totalItems: 0, totalPages: 1 });
      }

      if (statsRes.success) {
        setStats(statsRes.data || { total: 0, totalHoaks: 0, totalFakta: 0, totalHariIni: 0 });
      }
    } catch (error) {
      console.warn('Gagal memuat riwayat:', error.message);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadData(1);
  }, [filterLabel]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    loadData(1);
  };

  // Hapus satu item
  const handleDeleteItem = async (id) => {
    if (!window.confirm(`Apakah Anda yakin ingin menghapus riwayat deteksi ID #${id}?`)) {
      return;
    }

    setIsDeleting(true);
    try {
      await removeHistoryItem(id);
      setFeedbackMessage(`Riwayat ID #${id} berhasil dihapus.`);
      setTimeout(() => setFeedbackMessage(''), 3000);
      loadData(pagination.page);
    } catch (error) {
      alert(`Gagal menghapus: ${error.message}`);
    } finally {
      setIsDeleting(false);
    }
  };

  // Hapus semua riwayat
  const handleClearAll = async () => {
    if (!window.confirm('PERINGATAN: Apakah Anda yakin ingin MENGOSONGKAN SELURUH riwayat deteksi di database?')) {
      return;
    }

    setIsDeleting(true);
    try {
      await removeAllHistory();
      setFeedbackMessage('Seluruh riwayat deteksi berhasil dibersihkan.');
      setTimeout(() => setFeedbackMessage(''), 3000);
      loadData(1);
    } catch (error) {
      alert(`Gagal membersihkan riwayat: ${error.message}`);
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      
      {/* HEADER HALAMAN */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-6 border-b border-slate-200">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-indigo-600 uppercase tracking-wider mb-1">
            <History className="w-4 h-4" />
            <span>Riwayat Pengujian MySQL</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Log Riwayat Deteksi Berita
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Daftar pengujian berita teks dan gambar yang tersimpan pada tabel deteksi_history
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => loadData(pagination.page)}
            disabled={isLoading}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold border border-slate-200 shadow-xs transition"
          >
            <RotateCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
            <span>Segarkan</span>
          </button>

          {historyList.length > 0 && (
            <button
              type="button"
              onClick={handleClearAll}
              disabled={isDeleting}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-semibold border border-rose-200 transition"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Hapus Semua</span>
            </button>
          )}
        </div>
      </div>

      {/* FEEDBACK NOTIFICATION */}
      {feedbackMessage && (
        <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-xs font-semibold text-emerald-800 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          <span>{feedbackMessage}</span>
        </div>
      )}

      {/* 4 STATISTIK KARTU */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 block mb-1">Total Pengujian</span>
          <span className="text-2xl font-extrabold text-slate-900 font-mono">{stats.total}</span>
          <span className="text-xs text-slate-400 block mt-0.5">Semua riwayat</span>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
          <span className="text-[11px] font-bold uppercase tracking-wider text-rose-600 block mb-1">Terindikasi Hoaks</span>
          <span className="text-2xl font-extrabold text-rose-600 font-mono">{stats.totalHoaks}</span>
          <span className="text-xs text-slate-400 block mt-0.5">Klasifikasi Hoaks</span>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
          <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-600 block mb-1">Terindikasi Fakta</span>
          <span className="text-2xl font-extrabold text-emerald-600 font-mono">{stats.totalFakta}</span>
          <span className="text-xs text-slate-400 block mt-0.5">Klasifikasi Fakta</span>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
          <span className="text-[11px] font-bold uppercase tracking-wider text-indigo-600 block mb-1">Uji Hari Ini</span>
          <span className="text-2xl font-extrabold text-indigo-600 font-mono">{stats.totalHariIni}</span>
          <span className="text-xs text-slate-400 block mt-0.5">Siklus 24 Jam</span>
        </div>
      </div>

      {/* SEARCH & FILTER BAR */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-white p-3 rounded-2xl border border-slate-200 shadow-sm">
        
        {/* Form Pencarian */}
        <form onSubmit={handleSearchSubmit} className="relative flex-1 w-full">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari potongan kata dalam teks berita..."
            className="w-full pl-10 pr-4 py-2 text-xs rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 text-slate-800 placeholder-slate-400"
          />
        </form>

        {/* Filter Label Dropdown */}
        <div className="flex items-center gap-2 w-full sm:w-auto">
          <Filter className="w-4 h-4 text-slate-400" />
          <select
            value={filterLabel}
            onChange={(e) => setFilterLabel(e.target.value)}
            className="text-xs py-2 px-3 rounded-xl border border-slate-200 bg-white text-slate-700 font-medium focus:ring-2 focus:ring-indigo-500"
          >
            <option value="all">Semua Label</option>
            <option value="Hoaks">Hanya Hoaks</option>
            <option value="Fakta">Hanya Fakta</option>
          </select>
        </div>

      </div>

      {/* TABEL RIWAYAT */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        {isLoading ? (
          <div className="py-20 text-center">
            <Loader2 className="w-8 h-8 animate-spin text-indigo-600 mx-auto mb-2" />
            <p className="text-xs font-semibold text-slate-600">Memuat riwayat pengujian dari MySQL...</p>
          </div>
        ) : historyList.length === 0 ? (
          <div className="py-16 text-center">
            <History className="w-12 h-12 text-slate-300 mx-auto mb-2" />
            <h5 className="font-bold text-slate-700 text-sm">Belum Ada Riwayat</h5>
            <p className="text-xs text-slate-400 mt-0.5">
              Riwayat deteksi akan otomatis dicatat setiap kali Anda melakukan pengujian di halaman utama.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 font-bold uppercase tracking-wider">
                  <th className="py-3.5 px-4 w-12 text-center">ID</th>
                  <th className="py-3.5 px-4 w-32">Waktu</th>
                  <th className="py-3.5 px-4 w-24">Metode</th>
                  <th className="py-3.5 px-4">Teks Berita</th>
                  <th className="py-3.5 px-4 w-28 text-center">Hasil Label</th>
                  <th className="py-3.5 px-4 w-36 text-center">P(Hoaks) / P(Fakta)</th>
                  <th className="py-3.5 px-4 w-16 text-center">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {historyList.map((row) => {
                  const isHoax = row.label_prediksi === 'Hoaks';
                  const probHoax = (parseFloat(row.prob_hoaks) * 100).toFixed(1);
                  const probFact = (parseFloat(row.prob_fakta) * 100).toFixed(1);

                  return (
                    <tr key={row.id} className="hover:bg-slate-50/70 transition">
                      
                      {/* ID */}
                      <td className="py-3.5 px-4 font-mono font-semibold text-slate-500 text-center">
                        #{row.id}
                      </td>

                      {/* Waktu */}
                      <td className="py-3.5 px-4 text-slate-600">
                        <div className="flex items-center gap-1.5">
                          <Clock className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                          <span>{new Date(row.waktu_deteksi).toLocaleString('id-ID', { dateStyle: 'short', timeStyle: 'short' })}</span>
                        </div>
                      </td>

                      {/* Metode */}
                      <td className="py-3.5 px-4">
                        <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                          row.metode_input === 'gambar'
                            ? 'bg-purple-50 text-purple-700 border border-purple-200'
                            : 'bg-blue-50 text-blue-700 border border-blue-200'
                        }`}>
                          {row.metode_input === 'gambar' ? <ImageIcon className="w-3 h-3" /> : <FileText className="w-3 h-3" />}
                          {row.metode_input}
                        </span>
                      </td>

                      {/* Teks Berita */}
                      <td className="py-3.5 px-4 max-w-xs md:max-w-md">
                        <p className="line-clamp-2 text-slate-800 leading-relaxed" title={row.input_teks}>
                          {row.input_teks}
                        </p>
                      </td>

                      {/* Label Prediksi */}
                      <td className="py-3.5 px-4 text-center">
                        <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold ${
                          isHoax
                            ? 'bg-rose-50 text-rose-700 border border-rose-200'
                            : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                        }`}>
                          {isHoax ? <AlertTriangle className="w-3 h-3" /> : <CheckCircle2 className="w-3 h-3" />}
                          {row.label_prediksi}
                        </span>
                      </td>

                      {/* Probabilitas */}
                      <td className="py-3.5 px-4 text-center font-mono text-[11px]">
                        <span className="text-rose-600 font-bold">{probHoax}%</span>
                        <span className="text-slate-300 mx-1">/</span>
                        <span className="text-emerald-600 font-bold">{probFact}%</span>
                      </td>

                      {/* Aksi Hapus */}
                      <td className="py-3.5 px-4 text-center">
                        <button
                          type="button"
                          onClick={() => handleDeleteItem(row.id)}
                          className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition"
                          title="Hapus baris ini"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>

                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* PAGINATION FOOTER */}
        {pagination.totalPages > 1 && (
          <div className="px-6 py-3 border-t border-slate-200 bg-slate-50 flex items-center justify-between text-xs text-slate-500">
            <span>
              Menampilkan halaman <strong>{pagination.page}</strong> dari <strong>{pagination.totalPages}</strong> ({pagination.totalItems} riwayat)
            </span>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => loadData(pagination.page - 1)}
                disabled={pagination.page <= 1 || isLoading}
                className="p-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-40 transition"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => loadData(pagination.page + 1)}
                disabled={pagination.page >= pagination.totalPages || isLoading}
                className="p-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-40 transition"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

      </div>

    </div>
  );
}
