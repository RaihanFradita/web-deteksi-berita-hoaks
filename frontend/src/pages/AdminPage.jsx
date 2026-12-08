import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ShieldAlert,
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
  Menu,
  UserCog,
  Users,
} from 'lucide-react';
import {
  getAdminEvaluation,
  retrainModel,
  getAdminDataset,
  addAdminDataset,
  deleteAdminDataset,
  getAdminHistory,
  deleteAdminHistory,
  getAdminUsers,
  createAdminUser,
  updateAdminUserRole,
  deleteAdminUser,
} from '../services/api';

export default function AdminPage() {
  const navigate = useNavigate();
  const adminUser = (() => {
    try {
      return JSON.parse(localStorage.getItem('user') || '{}');
    } catch {
      return {};
    }
  })();

  const [activeMenu, setActiveMenu] = useState('evaluation'); // 'evaluation' | 'dataset' | 'history'
  const [sidebarOpen, setSidebarOpen] = useState(false);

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

  // User Account Management
  const [usersList, setUsersList] = useState([]);
  const [isLoadingUsers, setIsLoadingUsers] = useState(false);
  const [userSearch, setUserSearch] = useState('');
  const [userRoleFilter, setUserRoleFilter] = useState('all');
  const [showAddUserModal, setShowAddUserModal] = useState(false);
  const [newUserForm, setNewUserForm] = useState({
    nama_lengkap: '',
    email: '',
    password: '',
    role: 'user',
  });
  const [isSubmittingUser, setIsSubmittingUser] = useState(false);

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

  const loadUsers = async () => {
    setIsLoadingUsers(true);
    try {
      const res = await getAdminUsers({ search: userSearch, role: userRoleFilter });
      setUsersList(res.data || []);
    } catch (err) {
      showBanner('error', err.message);
    } finally {
      setIsLoadingUsers(false);
    }
  };

  useEffect(() => {
    loadEvaluation();
  }, []);

  useEffect(() => {
    if (activeMenu === 'dataset') loadDataset();
    if (activeMenu === 'history') loadAllHistory();
    if (activeMenu === 'users') loadUsers();
  }, [activeMenu, labelFilter, userRoleFilter]);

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

  const handleCreateUser = async (e) => {
    e.preventDefault();
    setIsSubmittingUser(true);
    try {
      await createAdminUser({
        ...newUserForm,
        nama_lengkap: newUserForm.nama_lengkap.trim(),
        email: newUserForm.email.trim(),
      });
      setNewUserForm({ nama_lengkap: '', email: '', password: '', role: 'user' });
      setShowAddUserModal(false);
      showBanner('success', 'Akun pengguna baru berhasil dibuat.');
      loadUsers();
    } catch (err) {
      showBanner('error', err.message);
    } finally {
      setIsSubmittingUser(false);
    }
  };

  const handleChangeUserRole = async (idPengguna, role) => {
    try {
      const res = await updateAdminUserRole(idPengguna, role);
      showBanner('success', res.message || 'Role akun berhasil diperbarui.');
      loadUsers();
    } catch (err) {
      showBanner('error', err.message);
    }
  };

  const handleDeleteUser = async (idPengguna, email) => {
    if (!window.confirm(`Hapus akun "${email}" beserta seluruh riwayat deteksinya?`)) return;
    try {
      const res = await deleteAdminUser(idPengguna);
      showBanner('success', res.message || 'Akun pengguna berhasil dihapus.');
      loadUsers();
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

  const menuItems = [
    { id: 'evaluation', label: 'Ringkasan & Evaluasi Model', icon: BarChart3 },
    { id: 'dataset', label: 'Kelola Dataset Latih', icon: Database },
    { id: 'history', label: 'Semua Riwayat Deteksi', icon: History },
    { id: 'users', label: 'Manajemen Akun User', icon: Users },
  ];

  const activeTitle = menuItems.find((m) => m.id === activeMenu)?.label || 'Admin Panel';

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
    <div className="min-h-screen bg-slate-100 flex">
      {/* Mobile Sidebar Backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-900/60 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Dedicated Dark Admin Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-64 bg-slate-900 text-slate-100 flex flex-col justify-between transition-transform duration-200 lg:static lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div>
          {/* Branding */}
          <div className="h-16 px-5 border-b border-slate-800 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-amber-500 text-slate-950 flex items-center justify-center shadow">
                <ShieldAlert className="w-5 h-5" />
              </div>
              <div>
                <h1 className="font-bold text-sm text-white leading-tight">HoaxDetect</h1>
                <span className="inline-block text-[10px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-300">
                  Admin Console
                </span>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setSidebarOpen(false)}
              className="lg:hidden text-slate-400 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Admin Profile Card */}
          <div className="p-4 mx-3 mt-4 rounded-xl bg-slate-800/80 border border-slate-700/70 flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-blue-600/20 text-blue-400 flex items-center justify-center shrink-0">
              <UserCog className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <p className="text-xs font-bold text-white truncate">
                {adminUser.nama_lengkap || 'Administrator'}
              </p>
              <p className="text-[11px] text-slate-400 truncate">{adminUser.email || 'admin@hoaxdetect.id'}</p>
            </div>
          </div>

          {/* Navigation Menu */}
          <nav className="mt-6 px-3 space-y-1.5">
            <p className="px-3 text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-2">
              Menu Administrator
            </p>
            {menuItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeMenu === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setActiveMenu(item.id);
                    setSidebarOpen(false);
                  }}
                  className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold text-left transition ${
                    isActive
                      ? 'bg-blue-600 text-white shadow-md shadow-blue-950/50'
                      : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Logout Footer */}
        <div className="p-4 border-t border-slate-800">
          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-rose-600/90 hover:bg-rose-600 text-white text-xs font-semibold transition"
          >
            <LogOut className="w-4 h-4" />
            <span>Keluar dari Admin</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Bar */}
        <header className="h-16 bg-white border-b border-slate-200 px-4 sm:px-8 flex items-center justify-between sticky top-0 z-30">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-lg text-slate-600 hover:bg-slate-100"
              aria-label="Buka menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Panel Admin / {activeTitle}
              </p>
              <h2 className="text-sm sm:text-base font-bold text-slate-900">{activeTitle}</h2>
            </div>
          </div>

          <span className="hidden sm:inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            Multinomial Naive Bayes Aktif
          </span>
        </header>

        <main className="flex-1 p-4 sm:p-8 max-w-6xl w-full mx-auto space-y-6">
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
                  <h3 className="text-lg font-bold text-slate-900">Evaluasi Model Multinomial Naive Bayes</h3>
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
                    <h4 className="font-bold text-slate-900 text-sm mb-4">
                      Confusion Matrix 2x2 (Total Sampel Uji: {cm.total})
                    </h4>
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
                  <span>Tambah Data Latih</span>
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
                <h3 className="font-bold text-slate-900 text-sm">Semua Riwayat Deteksi Pengguna</h3>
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

          {/* MENU 4: MANAJEMEN AKUN USER */}
          {activeMenu === 'users' && (
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
              <div className="p-5 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex flex-1 items-center gap-2">
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      loadUsers();
                    }}
                    className="relative flex-1 max-w-md"
                  >
                    <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={userSearch}
                      onChange={(e) => setUserSearch(e.target.value)}
                      placeholder="Cari nama atau email..."
                      className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-slate-200 focus:ring-2 focus:ring-blue-600 outline-none"
                    />
                  </form>

                  <select
                    value={userRoleFilter}
                    onChange={(e) => setUserRoleFilter(e.target.value)}
                    className="text-xs py-2 px-3 rounded-xl border border-slate-200 bg-white font-semibold text-slate-700"
                  >
                    <option value="all">Semua Role</option>
                    <option value="user">User</option>
                    <option value="admin">Admin</option>
                  </select>
                </div>

                <button
                  type="button"
                  onClick={() => setShowAddUserModal(true)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-700 hover:bg-blue-800 text-white text-xs font-semibold transition"
                >
                  <Plus className="w-4 h-4" />
                  <span>Tambah Akun</span>
                </button>
              </div>

              {isLoadingUsers ? (
                <div className="py-16 text-center">
                  <Loader2 className="w-8 h-8 animate-spin text-blue-700 mx-auto" />
                </div>
              ) : usersList.length === 0 ? (
                <div className="py-16 text-center text-xs text-slate-500">Tidak ada akun pengguna ditemukan.</div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead>
                      <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 font-bold uppercase">
                        <th className="py-3 px-4 w-16 text-center">ID</th>
                        <th className="py-3 px-4">Nama Lengkap</th>
                        <th className="py-3 px-4">Email</th>
                        <th className="py-3 px-4 w-32 text-center">Role</th>
                        <th className="py-3 px-4 w-28 text-center">Total Deteksi</th>
                        <th className="py-3 px-4 w-40">Terdaftar</th>
                        <th className="py-3 px-4 w-20 text-center">Aksi</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {usersList.map((u) => {
                        const isSelf = u.id_pengguna === adminUser.id_pengguna;
                        return (
                          <tr key={u.id_pengguna} className="hover:bg-slate-50">
                            <td className="py-3 px-4 text-center font-mono text-slate-500">#{u.id_pengguna}</td>
                            <td className="py-3 px-4 font-semibold text-slate-800">
                              {u.nama_lengkap}
                              {isSelf && (
                                <span className="ml-2 text-[10px] px-1.5 py-0.5 rounded bg-blue-100 text-blue-700 font-bold">
                                  Anda
                                </span>
                              )}
                            </td>
                            <td className="py-3 px-4 text-slate-600">{u.email}</td>
                            <td className="py-3 px-4 text-center">
                              <select
                                value={u.role}
                                disabled={isSelf}
                                onChange={(e) => handleChangeUserRole(u.id_pengguna, e.target.value)}
                                className={`text-[11px] font-bold px-2.5 py-1 rounded-lg border outline-none ${
                                  u.role === 'admin'
                                    ? 'bg-amber-50 border-amber-200 text-amber-800'
                                    : 'bg-slate-50 border-slate-200 text-slate-700'
                                } disabled:opacity-60`}
                              >
                                <option value="user">user</option>
                                <option value="admin">admin</option>
                              </select>
                            </td>
                            <td className="py-3 px-4 text-center font-mono text-slate-700">{u.total_deteksi}</td>
                            <td className="py-3 px-4 text-slate-500">
                              {u.created_at ? new Date(u.created_at).toLocaleDateString('id-ID') : '-'}
                            </td>
                            <td className="py-3 px-4 text-center">
                              <button
                                type="button"
                                disabled={isSelf}
                                onClick={() => handleDeleteUser(u.id_pengguna, u.email)}
                                className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 disabled:opacity-30 disabled:pointer-events-none"
                                title={isSelf ? 'Tidak bisa menghapus akun sendiri' : 'Hapus akun'}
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
            </div>
          )}
        </main>
      </div>

      {/* Modal Tambah Akun User */}
      {showAddUserModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full shadow-2xl border border-slate-200 overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
              <h3 className="font-bold text-slate-900 text-sm">Tambah Akun Pengguna</h3>
              <button
                type="button"
                onClick={() => setShowAddUserModal(false)}
                className="text-slate-400 hover:text-slate-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleCreateUser} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Nama Lengkap</label>
                <input
                  type="text"
                  required
                  value={newUserForm.nama_lengkap}
                  onChange={(e) => setNewUserForm((p) => ({ ...p, nama_lengkap: e.target.value }))}
                  placeholder="Nama lengkap"
                  className="w-full p-2.5 text-sm rounded-xl border border-slate-300 focus:ring-2 focus:ring-blue-600 outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Email</label>
                <input
                  type="email"
                  required
                  value={newUserForm.email}
                  onChange={(e) => setNewUserForm((p) => ({ ...p, email: e.target.value }))}
                  placeholder="nama@email.com"
                  className="w-full p-2.5 text-sm rounded-xl border border-slate-300 focus:ring-2 focus:ring-blue-600 outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Password</label>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={newUserForm.password}
                  onChange={(e) => setNewUserForm((p) => ({ ...p, password: e.target.value }))}
                  placeholder="Minimal 6 karakter"
                  className="w-full p-2.5 text-sm rounded-xl border border-slate-300 focus:ring-2 focus:ring-blue-600 outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Role</label>
                <select
                  value={newUserForm.role}
                  onChange={(e) => setNewUserForm((p) => ({ ...p, role: e.target.value }))}
                  className="w-full p-2.5 text-sm rounded-xl border border-slate-300 focus:ring-2 focus:ring-blue-600 outline-none"
                >
                  <option value="user">user</option>
                  <option value="admin">admin</option>
                </select>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddUserModal(false)}
                  className="px-4 py-2 rounded-xl bg-slate-100 text-slate-700 text-xs font-semibold"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={isSubmittingUser}
                  className="px-5 py-2 rounded-xl bg-blue-700 hover:bg-blue-800 text-white text-xs font-semibold"
                >
                  {isSubmittingUser ? 'Menyimpan...' : 'Simpan Akun'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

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
