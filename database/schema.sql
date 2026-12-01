-- =====================================================================
-- DATABASE SCHEMA: SISTEM DETEKSI BERITA HOAKS DAN FAKTA
-- Menggunakan MySQL dengan driver mysql2/promise
-- Database: db_deteksi_hoaks
-- =====================================================================

CREATE DATABASE IF NOT EXISTS `db_deteksi_hoaks` 
CHARACTER SET utf8mb4 
COLLATE utf8mb4_unicode_ci;

USE `db_deteksi_hoaks`;

-- ---------------------------------------------------------------------
-- Tabel: deteksi_history
-- Menyimpan seluruh riwayat pengujian deteksi teks dan gambar (OCR)
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `deteksi_history` (
  `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `input_teks` LONGTEXT NOT NULL COMMENT 'Teks berita masukan pengguna atau hasil ekstraksi OCR',
  `metode_input` ENUM('teks', 'gambar') NOT NULL DEFAULT 'teks' COMMENT 'Metode input: teks langsung atau upload gambar',
  `label_prediksi` ENUM('Hoaks', 'Fakta') NOT NULL COMMENT 'Hasil klasifikasi model Naive Bayes',
  `prob_hoaks` DECIMAL(10, 8) NOT NULL COMMENT 'Probabilitas posterior kelas Hoaks (0 - 1)',
  `prob_fakta` DECIMAL(10, 8) NOT NULL COMMENT 'Probabilitas posterior kelas Fakta (0 - 1)',
  `teks_hasil_ocr` LONGTEXT NULL DEFAULT NULL COMMENT 'Teks mentah hasil OCR sebelum dibersihkan jika metode=gambar',
  `waktu_deteksi` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT 'Waktu pengujian deteksi',
  INDEX `idx_label_prediksi` (`label_prediksi`),
  INDEX `idx_waktu_deteksi` (`waktu_deteksi`),
  INDEX `idx_metode_input` (`metode_input`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Tabel riwayat pengujian deteksi berita hoaks';

-- ---------------------------------------------------------------------
-- Data Sampel Pengujian Awal
-- ---------------------------------------------------------------------
INSERT INTO `deteksi_history` (`input_teks`, `metode_input`, `label_prediksi`, `prob_hoaks`, `prob_fakta`, `teks_hasil_ocr`, `waktu_deteksi`) VALUES
('Kementerian Kesehatan mengimbau seluruh masyarakat untuk melengkapi vaksinasi penguat (booster) di fasilitas pelayanan kesehatan terdekat tanpa dipungut biaya.', 'teks', 'Fakta', 0.04215000, 0.95785000, NULL, NOW() - INTERVAL 2 DAY),
('Beredar kabar bahwa mengonsumsi air rebusan bawang putih secara rutin dapat membasmi virus mematikan dalam waktu 24 jam secara permanen tanpa obat dokter.', 'teks', 'Hoaks', 0.98124000, 0.01876000, NULL, NOW() - INTERVAL 1 DAY),
('Bank Indonesia resmi meluncurkan tujuh pecahan uang rupiah kertas tahun emisi terbaru yang mulai berlaku di seluruh wilayah Negara Kesatuan Republik Indonesia.', 'teks', 'Fakta', 0.02150000, 0.97850000, NULL, NOW() - INTERVAL 12 HOUR),
('Bagi-bagi subsidi kuota internet gratis 100GB dari pemerintah cukup dengan klik link telegram dan masukkan nomor kartu keluarga serta kode OTP.', 'gambar', 'Hoaks', 0.99420000, 0.00580000, 'SUBSIDI KUOTA 100GB KLIK LINK DAFTAR SEGERA', NOW() - INTERVAL 3 HOUR),
('BMKG menyampaikan peringatan dini potensi gelombang tinggi di wilayah perairan selatan Jawa hingga Bali dalam tiga hari ke depan.', 'teks', 'Fakta', 0.05110000, 0.94890000, NULL, NOW() - INTERVAL 30 MINUTE);
