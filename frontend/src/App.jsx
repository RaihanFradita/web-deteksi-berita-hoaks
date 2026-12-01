import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Navbar from './components/Navbar';
import HomePage from './pages/HomePage';
import EvaluationPage from './pages/EvaluationPage';
import HistoryPage from './pages/HistoryPage';

export default function App() {
  return (
    <BrowserRouter>
      <div className="min-h-screen bg-slate-50 flex flex-col font-sans text-slate-900 selection:bg-indigo-100 selection:text-indigo-900">
        
        {/* Navigasi Utama */}
        <Navbar />

        {/* Konten Halaman */}
        <main className="flex-1">
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/evaluasi" element={<EvaluationPage />} />
            <Route path="/riwayat" element={<HistoryPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>

        {/* Footer */}
        <footer className="bg-white border-t border-slate-200 py-6 mt-12">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center text-xs text-slate-500 space-y-1">
            <p className="font-semibold text-slate-700">
              Sistem Deteksi Berita Hoaks dan Berita Fakta Menggunakan Algoritma Naive Bayes Berbasis Website
            </p>
            <p>
              Dibangun dengan React (Vite), Tailwind CSS, Express.js, MySQL, TF-IDF, Naive Bayes, dan OCR Tesseract.js.
            </p>
          </div>
        </footer>

      </div>
    </BrowserRouter>
  );
}
