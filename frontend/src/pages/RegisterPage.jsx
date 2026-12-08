import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShieldCheck, User, Mail, Lock, Eye, EyeOff, AlertCircle, CheckCircle2, Loader2, UserPlus } from 'lucide-react';
import { registerUser } from '../services/api';

export default function RegisterPage() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    nama_lengkap: '',
    email: '',
    password: '',
    konfirmasi_password: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleChange = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (form.password.length < 6) {
      setError('Password minimal harus 6 karakter.');
      return;
    }
    if (form.password !== form.konfirmasi_password) {
      setError('Konfirmasi password tidak cocok dengan password.');
      return;
    }

    setIsLoading(true);
    try {
      const res = await registerUser({
        nama_lengkap: form.nama_lengkap.trim(),
        email: form.email.trim(),
        password: form.password,
      });
      setSuccess(res.message || 'Registrasi berhasil! Mengalihkan ke halaman masuk...');
      setTimeout(() => navigate('/login', { replace: true }), 1500);
    } catch (err) {
      setError(err.message || 'Registrasi gagal.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-950 to-slate-900 flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-700 to-slate-800 px-6 py-6 text-center text-white">
          <div className="w-12 h-12 rounded-xl bg-white/15 backdrop-blur flex items-center justify-center mx-auto mb-3">
            <ShieldCheck className="w-7 h-7 text-blue-200" />
          </div>
          <h1 className="text-xl font-bold tracking-tight">Buat Akun Baru</h1>
          <p className="text-xs text-blue-200 mt-1">
            Sistem Deteksi Berita Hoaks &amp; Fakta
          </p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 sm:p-8 space-y-4">
          {error && (
            <div className="flex items-start gap-2.5 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600" />
              <span>{error}</span>
            </div>
          )}

          {success && (
            <div className="flex items-start gap-2.5 p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-medium">
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-600" />
              <span>{success}</span>
            </div>
          )}

          <div>
            <label htmlFor="nama_lengkap" className="block text-xs font-semibold text-slate-700 mb-1.5">
              Nama Lengkap
            </label>
            <div className="relative">
              <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                id="nama_lengkap"
                type="text"
                required
                value={form.nama_lengkap}
                onChange={handleChange('nama_lengkap')}
                placeholder="Nama lengkap Anda"
                className="w-full pl-10 pr-4 py-2.5 text-sm rounded-xl border border-slate-300 focus:ring-2 focus:ring-blue-600 focus:border-blue-600 outline-none transition"
                disabled={isLoading}
              />
            </div>
          </div>

          <div>
            <label htmlFor="reg_email" className="block text-xs font-semibold text-slate-700 mb-1.5">
              Email
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                id="reg_email"
                type="email"
                required
                value={form.email}
                onChange={handleChange('email')}
                placeholder="nama@email.com"
                className="w-full pl-10 pr-4 py-2.5 text-sm rounded-xl border border-slate-300 focus:ring-2 focus:ring-blue-600 focus:border-blue-600 outline-none transition"
                disabled={isLoading}
              />
            </div>
          </div>

          <div>
            <label htmlFor="reg_password" className="block text-xs font-semibold text-slate-700 mb-1.5">
              Password
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                id="reg_password"
                type={showPassword ? 'text' : 'password'}
                required
                value={form.password}
                onChange={handleChange('password')}
                placeholder="Minimal 6 karakter"
                className="w-full pl-10 pr-11 py-2.5 text-sm rounded-xl border border-slate-300 focus:ring-2 focus:ring-blue-600 focus:border-blue-600 outline-none transition"
                disabled={isLoading}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 p-1"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <div>
            <label htmlFor="konfirmasi_password" className="block text-xs font-semibold text-slate-700 mb-1.5">
              Konfirmasi Password
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                id="konfirmasi_password"
                type={showPassword ? 'text' : 'password'}
                required
                value={form.konfirmasi_password}
                onChange={handleChange('konfirmasi_password')}
                placeholder="Ulangi password"
                className="w-full pl-10 pr-4 py-2.5 text-sm rounded-xl border border-slate-300 focus:ring-2 focus:ring-blue-600 focus:border-blue-600 outline-none transition"
                disabled={isLoading}
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full py-2.5 px-4 rounded-xl bg-blue-700 hover:bg-blue-800 disabled:bg-slate-300 text-white font-semibold text-sm flex items-center justify-center gap-2 shadow-md shadow-blue-100 transition mt-2"
          >
            {isLoading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Mendaftarkan...</span>
              </>
            ) : (
              <>
                <UserPlus className="w-4 h-4" />
                <span>Daftar</span>
              </>
            )}
          </button>

          <p className="text-center text-xs text-slate-600 pt-1">
            Sudah punya akun?{' '}
            <Link to="/login" className="text-blue-700 hover:text-blue-800 font-semibold hover:underline">
              Masuk di sini
            </Link>
          </p>
        </form>
      </div>
    </div>
  );
}
