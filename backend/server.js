import express from 'express';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';

import apiRoutes from './routes/apiRoutes.js';
import { testDbConnection } from './config/db.js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 5000;

// Konfigurasi Cross-Origin Resource Sharing (CORS)
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:5173',
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  credentials: true
}));

// Body parser JSON & URL-encoded
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Sajikan folder uploads secara statis jika dibutuhkan
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Root & Health Check Endpoint
app.get('/api/health', (req, res) => {
  res.status(200).json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    service: 'Sistem Deteksi Hoaks Backend API (Express.js & Naive Bayes)',
    version: '1.0.0'
  });
});

// Routing Utama REST API
app.use('/api', apiRoutes);

// 404 Handler untuk endpoint yang tidak terdaftar
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Endpoint ${req.method} ${req.originalUrl} tidak ditemukan pada server API.`
  });
});

// Global Error Handler Middleware
app.use((err, req, res, next) => {
  console.error('[Global Error Handler]', err);
  res.status(err.status || 500).json({
    success: false,
    message: err.message || 'Terjadi kesalahan internal pada server.',
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
  });
});

// Inisialisasi Server Express & Uji Database
app.listen(PORT, async () => {
  console.log('===============================================================');
  console.log(`  SISTEM DETEKSI BERITA HOAKS DAN FAKTA - BACKEND SERVER        `);
  console.log('===============================================================');
  console.log(`  Status    : Aktif dan Siap Menerima Permintaan               `);
  console.log(`  Port      : http://localhost:${PORT}                         `);
  console.log(`  API Base  : http://localhost:${PORT}/api                     `);
  console.log(`  Health    : http://localhost:${PORT}/api/health              `);
  console.log('---------------------------------------------------------------');

  // Uji koneksi MySQL
  await testDbConnection();

  console.log('===============================================================\n');
});

export default app;
