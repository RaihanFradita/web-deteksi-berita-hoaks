# Sistem Deteksi Berita Hoaks dan Berita Fakta Berbasis Website (Naive Bayes & TF-IDF)

Aplikasi web *fullstack* untuk mendeteksi keaslian artikel atau narasi berita Bahasa Indonesia (klasifikasi biner: **Hoaks** vs **Fakta**) menggunakan algoritma **Multinomial Naive Bayes** dengan **Laplace Smoothing ($\alpha = 1.0$)**, pembobotan kata **TF-IDF**, integrasi **Optical Character Recognition (OCR Tesseract.js)** untuk input gambar berita, serta pencatatan riwayat pengujian ke database **MySQL**.

---

## 1. Arsitektur & Teknologi

### Frontend
- **Framework:** React 18 (Vite)
- **Styling:** Tailwind CSS, PostCSS, Autoprefixer
- **Routing:** React Router DOM v6
- **HTTP Client:** Axios
- **Icons:** Lucide React

### Backend & Machine Learning Engine
- **Runtime:** Node.js (ES Module `"type": "module"`)
- **Web Framework:** Express.js
- **OCR Engine:** `tesseract.js` (Model bahasa gabungan `ind+eng`)
- **Upload Middleware:** Multer (Otomatis hapus file sementara setelah OCR)
- **Database:** MySQL dengan driver `mysql2/promise` (Connection Pool)
- **NLP & ML Mandiri:**
  1. **6-Stage NLP Indonesian Preprocessing:** Case Folding, Cleaning (URL, HTML, Email, Simbol), Tokenizing, Normalisasi Kata Slang, Stopword Removal, dan Rule-based Stemming.
  2. **TF-IDF Vectorizer:** Menghitung Term Frequency dan Smooth Inverse Document Frequency ($\text{IDF} = \ln((N+1)/(DF+1)) + 1$). Khusus di-*fit* pada data latih untuk mencegah *data leakage*.
  3. **Multinomial Naive Bayes:** Menghitung prior dan *log-likelihood* dengan Laplace Smoothing ($\alpha = 1.0$) serta normalisasi *Softmax* untuk menghasilkan probabilitas posterior $P(\text{Hoaks})$ dan $P(\text{Fakta})$.
  4. **Confusion Matrix Evaluator:** Menghitung True Positive (TP), True Negative (TN), False Positive (FP), False Negative (FN), Akurasi, Presisi, Recall, dan F1-Score pada data uji (*test set*).

---

## 2. Struktur Direktori Proyek

```text
sistem-deteksi-hoaks/
├── database/
│   └── schema.sql                    # DDL database MySQL (db_deteksi_hoaks)
├── backend/
│   ├── config/
│   │   └── db.js                     # Koneksi pool MySQL (mysql2/promise)
│   ├── controllers/
│   │   ├── detectController.js       # Handler klasifikasi teks & gambar (OCR)
│   │   ├── evaluateController.js     # Handler metrik evaluasi model (Confusion Matrix)
│   │   └── historyController.js      # Handler CRUD riwayat deteksi MySQL
│   ├── data/
│   │   └── dataset.json              # Dataset awal berlabel seimbang ("Hoaks" & "Fakta")
│   ├── ml/
│   │   ├── preprocessing.js          # 6-stage NLP Preprocessing bahasa Indonesia
│   │   ├── tfidf.js                  # Pembobotan TF-IDF (fit khusus data latih)
│   │   ├── naiveBayes.js             # Multinomial Naive Bayes + Laplace smoothing
│   │   └── evaluator.js              # Perhitungan TP, FN, FP, TN, Accuracy, Precision, Recall, F1
│   ├── models/
│   │   └── trained_model.json        # Output serialisasi model terlatih & hasil evaluasi
│   ├── routes/
│   │   └── apiRoutes.js              # Routing /api/detect, /api/evaluate, /api/history
│   ├── scripts/
│   │   └── train.js                  # Skrip split 80:20, training model, & simpan trained_model.json
│   ├── services/
│   │   └── ocrService.js             # Ekstraksi teks dari gambar menggunakan Tesseract.js
│   ├── uploads/                      # Direktori sementara file gambar OCR (auto-delete)
│   ├── .env.example                  # Contoh konfigurasi environment backend
│   ├── .env                          # Konfigurasi aktif (PORT, DB_HOST, DB_USER, DB_NAME)
│   ├── package.json
│   └── server.js                     # Entry point Express.js (Port 5000)
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Navbar.jsx            # Navigasi tab: Deteksi Berita, Evaluasi Model, Riwayat
│   │   │   ├── NewsInputForm.jsx     # Form input teks & upload gambar (OCR) + contoh uji
│   │   │   ├── ResultCard.jsx        # Label prediksi, probabilitas posterior, & disclaimer
│   │   │   ├── PipelineInspector.jsx # Visualisasi 6 tahapan preprocessing & top TF-IDF
│   │   │   └── MetricsDashboard.jsx  # Tabel Confusion Matrix & 4 kartu metrik evaluasi
│   │   ├── pages/
│   │   │   ├── HomePage.jsx          # Halaman utama pengujian deteksi berita
│   │   │   ├── EvaluationPage.jsx    # Halaman metrik performa model (dokumentasi Bab 4)
│   │   │   └── HistoryPage.jsx       # Halaman daftar & hapus riwayat deteksi dari MySQL
│   │   ├── services/
│   │   │   └── api.js                # Konfigurasi Axios ke http://localhost:5000/api
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── .env.example
│   ├── .env
│   ├── package.json
│   ├── tailwind.config.js
│   ├── postcss.config.js
│   └── vite.config.js
└── README.md
```

---

## 3. Prasyarat Sistem

1. **Node.js** versi 18.0.0 atau lebih baru.
2. **NPM** versi 9.0.0 atau lebih baru.
3. **MySQL Server** (XAMPP / MySQL Workbench / Docker) yang berjalan pada port `3306`.

---

## 4. Panduan Instalasi & Menjalankan

### Langkah 1: Setup Database MySQL
Buka phpMyAdmin, terminal MySQL, atau MySQL Workbench, lalu jalankan file skrip SQL:
```bash
mysql -u root -p < database/schema.sql
```
Skrip ini akan otomatis membuat database `db_deteksi_hoaks`, tabel `deteksi_history`, dan mengisi beberapa data sampel pengujian awal.

---

### Langkah 2: Setup & Jalankan Backend

1. Masuk ke direktori backend:
   ```bash
   cd backend
   ```
2. Instal dependensi:
   ```bash
   npm install
   ```
3. Sesuaikan konfigurasi database pada file `.env` jika username/password MySQL Anda berbeda:
   ```env
   PORT=5000
   DB_HOST=localhost
   DB_PORT=3306
   DB_USER=root
   DB_PASSWORD=
   DB_NAME=db_deteksi_hoaks
   ```
4. **Jalankan Pelatihan Model (Wajib sebelum server pertama kali dijalankan):**
   ```bash
   npm run train
   ```
   *Skrip ini akan membaca `dataset.json`, menjalankan 6-stage NLP preprocessing, membagi data 80:20 secara acak, menghitung TF-IDF, melatih Naive Bayes, menghitung Confusion Matrix, dan menyimpan model ke `backend/models/trained_model.json`.*

5. Jalankan server backend:
   ```bash
   # Mode pengembangan dengan auto-reload
   npm run dev

   # Atau mode production
   npm start
   ```
   Server backend akan aktif di `http://localhost:5000` (API Base: `http://localhost:5000/api`).

---

### Langkah 3: Setup & Jalankan Frontend (React Vite)

1. Buka terminal baru, masuk ke direktori frontend:
   ```bash
   cd frontend
   ```
2. Instal dependensi:
   ```bash
   npm install
   ```
3. Jalankan server pengembangan Vite:
   ```bash
   npm run dev
   ```
4. Buka peramban (browser) dan akses alamat:
   ```
   http://localhost:5173
   ```

---

## 5. Dokumentasi REST API

| Metode | Endpoint | Deskripsi |
|---|---|---|
| `GET` | `/api/health` | Uji kesehatan server API |
| `POST` | `/api/detect/text` | Klasifikasi berita berbasis input teks langsung |
| `POST` | `/api/detect/image` | Klasifikasi berita berbasis upload gambar berita (OCR Tesseract.js) |
| `GET` | `/api/evaluate` | Mengambil Confusion Matrix & metrik evaluasi model (Akurasi, Presisi, Recall, F1) |
| `GET` | `/api/history` | Mengambil daftar riwayat deteksi dari MySQL (Mendukung `page`, `limit`, `filter`, `search`) |
| `GET` | `/api/history/stats` | Mengambil ringkasan statistik (Total, Hoaks, Fakta, Uji Hari Ini) |
| `GET` | `/api/history/:id` | Mengambil detail riwayat pengujian berdasarkan ID |
| `DELETE` | `/api/history/:id` | Menghapus 1 baris riwayat pengujian |
| `DELETE` | `/api/history/all` | Mengosongkan seluruh isi tabel riwayat pengujian |

### Contoh Request & Response Klasifikasi Teks (`POST /api/detect/text`)

**Request Body (JSON):**
```json
{
  "text": "Minum air rebusan bawang putih campur jahe merah setiap pagi terbukti membunuh seluruh sel kanker dalam tempo dua puluh empat jam."
}
```

**Response (JSON):**
```json
{
  "success": true,
  "data": {
    "id": 6,
    "input": "Minum air rebusan bawang putih campur jahe merah...",
    "metode": "teks",
    "label": "Hoaks",
    "probabilities": {
      "Hoaks": 0.984215,
      "Fakta": 0.015785
    },
    "confidence": 98,
    "pipeline": {
      "totalTokens": 11,
      "tokens": ["minum", "air", "rebus", "bawang", "putih", "campur", "jahe", "merah", "bukti", "bunuh", "kanker"],
      "topTfidfWords": [
        { "word": "bawang", "score": 0.1852 },
        { "word": "rebus", "score": 0.1852 },
        { "word": "kanker", "score": 0.1624 }
      ]
    },
    "disclaimer": "Hasil prediksi dihasilkan secara probabilistik oleh Algoritma Naive Bayes..."
  }
}
```

---

## 6. Fitur Unggulan Sistem

1. **Dua Mode Masukan (Dual Input Mode):** Pengguna dapat menguji narasi artikel secara langsung atau mengunggah gambar/foto berita yang kemudian diekstraksi teksnya secara otomatis via OCR Tesseract.js.
2. **Transparansi Pemrosesan (Pipeline Inspector):** Pengguna dan penguji dapat melihat langsung hasil teks pada setiap tahap pemrosesan (Case Folding, Cleaning, Tokenizing, Normalisasi, Stopword, Stemming) beserta 10 kata berbobot TF-IDF tertinggi.
3. **Dokumentasi Ilmiah Bab 4 (Evaluation Dashboard):** Tersedia halaman khusus yang menyajikan tabel Confusion Matrix (TP, TN, FP, FN), Akurasi, Presisi, Recall, dan F1-Score lengkap beserta uraian teoritis yang siap dikutip untuk laporan akademik/skripsi.
4. **Riwayat Berbasis MySQL:** Seluruh pengujian disimpan ke dalam database, dilengkapi pencarian kata kunci, filter label, dan pagination.
5. **Robust & Fault-Tolerant:** Jika koneksi MySQL belum aktif saat backend dinyalakan, backend tetap dapat memproses deteksi Machine Learning secara penuh tanpa *crash*.

---

## 7. Lisensi
Hak Cipta © 2026. Didistribusikan di bawah lisensi MIT.
