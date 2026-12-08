-- =====================================================================
-- DATABASE SCHEMA: SISTEM DETEKSI BERITA HOAKS & FAKTA
-- Database: db_deteksi_hoaks
-- =====================================================================

CREATE DATABASE IF NOT EXISTS `db_deteksi_hoaks`
CHARACTER SET utf8mb4
COLLATE utf8mb4_unicode_ci;

USE `db_deteksi_hoaks`;

-- ---------------------------------------------------------------------
-- Tabel: pengguna
-- Menyimpan data akun pengguna dan admin beserta role autentikasi JWT
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `pengguna` (
  `id_pengguna` INT AUTO_INCREMENT PRIMARY KEY,
  `nama_lengkap` VARCHAR(100) NOT NULL,
  `email` VARCHAR(100) NOT NULL UNIQUE,
  `password` VARCHAR(255) NOT NULL,
  `role` ENUM('user', 'admin') DEFAULT 'user',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ---------------------------------------------------------------------
-- Tabel: riwayat_deteksi
-- Menyimpan hasil deteksi berita oleh pengguna (terhubung ke pengguna)
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `riwayat_deteksi` (
  `id_deteksi` INT AUTO_INCREMENT PRIMARY KEY,
  `id_pengguna` INT NOT NULL,
  `teks_berita` TEXT NOT NULL,
  `metode_input` ENUM('teks', 'gambar') NOT NULL,
  `hasil_klasifikasi` ENUM('Hoaks', 'Fakta') NOT NULL,
  `probabilitas_hoaks` DECIMAL(5, 2) NOT NULL,
  `probabilitas_fakta` DECIMAL(5, 2) NOT NULL,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT `fk_riwayat_pengguna`
    FOREIGN KEY (`id_pengguna`)
    REFERENCES `pengguna`(`id_pengguna`)
    ON DELETE CASCADE,
  INDEX `idx_riwayat_pengguna` (`id_pengguna`),
  INDEX `idx_riwayat_created` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
