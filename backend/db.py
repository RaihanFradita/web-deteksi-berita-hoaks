import pymysql
from pymysql.cursors import DictCursor
from werkzeug.security import generate_password_hash
from config import Config


def get_connection(use_db=True):
    """Membuka koneksi baru ke MySQL menggunakan PyMySQL dengan DictCursor."""
    params = {
        "host": Config.DB_HOST,
        "port": Config.DB_PORT,
        "user": Config.DB_USER,
        "password": Config.DB_PASSWORD,
        "charset": "utf8mb4",
        "cursorclass": DictCursor,
        "autocommit": False,
    }
    if use_db:
        params["database"] = Config.DB_NAME
    return pymysql.connect(**params)


def init_db():
    """
    Inisialisasi otomatis database db_deteksi_hoaks, tabel pengguna,
    tabel riwayat_deteksi, serta akun seed default Admin jika belum tersedia.
    """
    conn = get_connection(use_db=False)
    try:
        with conn.cursor() as cursor:
            cursor.execute(
                f"CREATE DATABASE IF NOT EXISTS `{Config.DB_NAME}` "
                "CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci"
            )
            cursor.execute(f"USE `{Config.DB_NAME}`")

            cursor.execute(
                """
                CREATE TABLE IF NOT EXISTS `pengguna` (
                    `id_pengguna` INT AUTO_INCREMENT PRIMARY KEY,
                    `nama_lengkap` VARCHAR(100) NOT NULL,
                    `email` VARCHAR(100) NOT NULL UNIQUE,
                    `password` VARCHAR(255) NOT NULL,
                    `role` ENUM('user', 'admin') DEFAULT 'user',
                    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
                ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
                """
            )

            cursor.execute(
                """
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
                ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
                """
            )

            # Seed default admin: admin@hoaxdetect.id / admin123
            cursor.execute(
                "SELECT id_pengguna FROM pengguna WHERE email = %s",
                ("admin@hoaxdetect.id",),
            )
            existing_admin = cursor.fetchone()
            if not existing_admin:
                hashed_pw = generate_password_hash("admin123")
                cursor.execute(
                    """
                    INSERT INTO pengguna (nama_lengkap, email, password, role)
                    VALUES (%s, %s, %s, %s)
                    """,
                    ("Administrator Sistem", "admin@hoaxdetect.id", hashed_pw, "admin"),
                )
                print("[Database] Akun seed Admin dibuat: admin@hoaxdetect.id / admin123")

        conn.commit()
        print(f"[Database] Terhubung dan siap: {Config.DB_HOST}:{Config.DB_PORT}/{Config.DB_NAME}")
    except Exception as exc:
        conn.rollback()
        print(f"[Database Warning] Gagal inisialisasi MySQL: {exc}")
    finally:
        conn.close()
