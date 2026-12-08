-- =====================================================================
-- DATABASE SCHEMA (POSTGRESQL / SUPABASE): SISTEM DETEKSI HOAKS & FAKTA
-- Jalankan di Supabase SQL Editor (atau otomatis via backend/db.py)
-- =====================================================================

-- ---------------------------------------------------------------------
-- Tabel: pengguna
-- Menyimpan data akun pengguna dan admin beserta role autentikasi JWT
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS pengguna (
  id_pengguna SERIAL PRIMARY KEY,
  nama_lengkap VARCHAR(100) NOT NULL,
  email VARCHAR(100) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,
  role VARCHAR(20) NOT NULL DEFAULT 'user' CHECK (role IN ('user', 'admin')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ---------------------------------------------------------------------
-- Tabel: riwayat_deteksi
-- Menyimpan hasil deteksi berita oleh pengguna (terhubung ke pengguna)
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS riwayat_deteksi (
  id_deteksi SERIAL PRIMARY KEY,
  id_pengguna INT NOT NULL REFERENCES pengguna(id_pengguna) ON DELETE CASCADE,
  teks_berita TEXT NOT NULL,
  metode_input VARCHAR(20) NOT NULL CHECK (metode_input IN ('teks', 'gambar')),
  hasil_klasifikasi VARCHAR(20) NOT NULL CHECK (hasil_klasifikasi IN ('Hoaks', 'Fakta')),
  probabilitas_hoaks NUMERIC(5, 2) NOT NULL,
  probabilitas_fakta NUMERIC(5, 2) NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_riwayat_pengguna ON riwayat_deteksi (id_pengguna);
CREATE INDEX IF NOT EXISTS idx_riwayat_created ON riwayat_deteksi (created_at DESC);
