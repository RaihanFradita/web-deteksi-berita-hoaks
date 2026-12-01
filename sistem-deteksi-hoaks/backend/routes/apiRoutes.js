import express from 'express';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

import { detectText, detectImage } from '../controllers/detectController.js';
import { getModelEvaluation } from '../controllers/evaluateController.js';
import { 
  getHistory, 
  getHistoryStats, 
  getHistoryById, 
  deleteHistory, 
  clearAllHistory 
} from '../controllers/historyController.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const router = express.Router();

// Pastikan folder backend/uploads tersedia
const uploadsDir = path.join(__dirname, '../uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

// Konfigurasi Multer untuk penyimpanan file sementara gambar OCR
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadsDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    const ext = path.extname(file.originalname).toLowerCase();
    cb(null, 'ocr-' + uniqueSuffix + ext);
  }
});

const fileFilter = (req, file, cb) => {
  const allowedExtensions = ['.jpg', '.jpeg', '.png', '.webp'];
  const ext = path.extname(file.originalname).toLowerCase();
  
  if (allowedExtensions.includes(ext)) {
    cb(null, true);
  } else {
    cb(new Error('Format file gambar tidak didukung. Harap unggah gambar JPG, JPEG, PNG, atau WEBP.'), false);
  }
};

const upload = multer({
  storage,
  limits: {
    fileSize: 5 * 1024 * 1024 // Batas maksimal 5 Megabytes
  },
  fileFilter
});

// Middleware penanganan error Multer (misal ukuran melebihi batas)
const handleUpload = (req, res, next) => {
  upload.single('image')(req, res, (err) => {
    if (err instanceof multer.MulterError) {
      if (err.code === 'LIMIT_FILE_SIZE') {
        return res.status(400).json({
          success: false,
          message: 'Ukuran file gambar melebihi batas maksimal 5MB.'
        });
      }
      return res.status(400).json({ success: false, message: `Upload error: ${err.message}` });
    } else if (err) {
      return res.status(400).json({ success: false, message: err.message });
    }
    next();
  });
};

/* ====================================================================
 * ENDPOINT KLASIFIKASI & DETEKSI
 * ==================================================================== */
router.post('/detect/text', detectText);
router.post('/detect/image', handleUpload, detectImage);

/* ====================================================================
 * ENDPOINT EVALUASI MODEL
 * ==================================================================== */
router.get('/evaluate', getModelEvaluation);

/* ====================================================================
 * ENDPOINT RIWAYAT DETEKSI (CRUD)
 * ==================================================================== */
router.get('/history/stats', getHistoryStats);
router.get('/history', getHistory);
router.get('/history/:id', getHistoryById);
router.delete('/history/all', clearAllHistory);
router.delete('/history/:id', deleteHistory);

export default router;
