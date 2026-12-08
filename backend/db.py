import psycopg2
from psycopg2.extras import RealDictCursor
from werkzeug.security import generate_password_hash
from config import Config


def get_connection():
    """Membuka koneksi baru ke PostgreSQL (Supabase) menggunakan psycopg2 dengan RealDictCursor."""
    if Config.DATABASE_URL:
        dsn = Config.DATABASE_URL
        if "sslmode=" not in dsn and "localhost" not in dsn and "127.0.0.1" not in dsn:
            separator = "&" if "?" in dsn else "?"
            dsn = f"{dsn}{separator}sslmode=require"
        return psycopg2.connect(dsn, cursor_factory=RealDictCursor)

    if not Config.DB_HOST:
        raise RuntimeError(
            "Konfigurasi Supabase belum diisi. Isi DATABASE_URL (atau DB_HOST) pada file backend/.env."
        )

    ssl_mode = "disable" if Config.DB_HOST in ("localhost", "127.0.0.1") else "require"
    return psycopg2.connect(
        host=Config.DB_HOST,
        port=Config.DB_PORT,
        user=Config.DB_USER,
        password=Config.DB_PASSWORD,
        dbname=Config.DB_NAME,
        sslmode=ssl_mode,
        cursor_factory=RealDictCursor,
    )


def init_db():
    """
    Inisialisasi otomatis tabel pengguna dan riwayat_deteksi di Supabase PostgreSQL,
    serta akun seed default Admin jika belum tersedia.
    """
    if not Config.DATABASE_URL and not Config.DB_HOST:
        print("[Database Warning] DATABASE_URL di backend/.env masih kosong.")
        print("[Database Warning] Isi DATABASE_URL dengan Connection String Supabase Anda, lalu restart server.")
        return

    conn = None
    try:
        conn = get_connection()
        with conn.cursor() as cursor:
            cursor.execute(
                """
                CREATE TABLE IF NOT EXISTS pengguna (
                    id_pengguna SERIAL PRIMARY KEY,
                    nama_lengkap VARCHAR(100) NOT NULL,
                    email VARCHAR(100) NOT NULL UNIQUE,
                    password VARCHAR(255) NOT NULL,
                    role VARCHAR(20) NOT NULL DEFAULT 'user' CHECK (role IN ('user', 'admin')),
                    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
                )
                """
            )

            cursor.execute(
                """
                CREATE TABLE IF NOT EXISTS riwayat_deteksi (
                    id_deteksi SERIAL PRIMARY KEY,
                    id_pengguna INT NOT NULL REFERENCES pengguna(id_pengguna) ON DELETE CASCADE,
                    teks_berita TEXT NOT NULL,
                    metode_input VARCHAR(20) NOT NULL CHECK (metode_input IN ('teks', 'gambar')),
                    hasil_klasifikasi VARCHAR(20) NOT NULL CHECK (hasil_klasifikasi IN ('Hoaks', 'Fakta')),
                    probabilitas_hoaks NUMERIC(5, 2) NOT NULL,
                    probabilitas_fakta NUMERIC(5, 2) NOT NULL,
                    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
                )
                """
            )

            cursor.execute("CREATE INDEX IF NOT EXISTS idx_riwayat_pengguna ON riwayat_deteksi (id_pengguna)")
            cursor.execute("CREATE INDEX IF NOT EXISTS idx_riwayat_created ON riwayat_deteksi (created_at DESC)")

            # Seed default admin: admin@hoaxdetect.id / admin123
            cursor.execute("SELECT id_pengguna FROM pengguna WHERE email = %s", ("admin@hoaxdetect.id",))
            if not cursor.fetchone():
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
        print("[Database] Terhubung ke Supabase PostgreSQL dan tabel siap.")
    except Exception as exc:
        if conn:
            conn.rollback()
        print(f"[Database Warning] Gagal menghubungkan ke Supabase: {exc}")
    finally:
        if conn:
            conn.close()
