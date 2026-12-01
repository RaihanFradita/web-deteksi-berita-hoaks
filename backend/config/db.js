import mysql from 'mysql2/promise';
import dotenv from 'dotenv';

dotenv.config();

/**
 * Konfigurasi Pool Koneksi MySQL menggunakan mysql2/promise
 */
const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '3306', 10),
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'db_deteksi_hoaks',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  enableKeepAlive: true,
  keepAliveInitialDelay: 0
});

/**
 * Fungsi uji konektivitas ke database saat inisialisasi aplikasi
 */
export async function testDbConnection() {
  try {
    const connection = await pool.getConnection();
    console.log(`[Database] Terhubung ke MySQL: ${process.env.DB_HOST || 'localhost'}:${process.env.DB_PORT || 3306}/${process.env.DB_NAME || 'db_deteksi_hoaks'}`);
    connection.release();
    return true;
  } catch (error) {
    console.warn(`[Database Warning] Gagal menghubungkan ke MySQL: ${error.message}`);
    console.warn('[Database Warning] Fitur riwayat database akan dinonaktifkan sementara sampai koneksi pulih.');
    return false;
  }
}

export default pool;
