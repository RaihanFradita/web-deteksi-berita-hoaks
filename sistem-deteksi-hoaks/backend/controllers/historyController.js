import pool from '../config/db.js';

/**
 * =====================================================================
 * CONTROLLER: MANAJEMEN RIWAYAT PENGUJIAN DETEKSI (CRUD MYSQL)
 * =====================================================================
 */

/**
 * Mengambil daftar riwayat deteksi dengan pagination dan pencarian
 */
export async function getHistory(req, res) {
  try {
    const page = Math.max(1, parseInt(req.query.page || '1', 10));
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit || '10', 10)));
    const offset = (page - 1) * limit;
    const filter = req.query.filter || 'all'; // all, Hoaks, Fakta
    const search = req.query.search ? `%${req.query.search.trim()}%` : null;

    let whereClause = '1=1';
    const params = [];

    if (filter === 'Hoaks' || filter === 'Fakta') {
      whereClause += ' AND label_prediksi = ?';
      params.push(filter);
    }

    if (search) {
      whereClause += ' AND input_teks LIKE ?';
      params.push(search);
    }

    // Query total data
    const countQuery = `SELECT COUNT(*) as total FROM deteksi_history WHERE ${whereClause}`;
    const [countRows] = await pool.execute(countQuery, params);
    const totalItems = countRows[0]?.total || 0;
    const totalPages = Math.ceil(totalItems / limit) || 1;

    // Query daftar data
    const dataQuery = `
      SELECT 
        id,
        input_teks,
        metode_input,
        label_prediksi,
        prob_hoaks,
        prob_fakta,
        teks_hasil_ocr,
        waktu_deteksi
      FROM deteksi_history
      WHERE ${whereClause}
      ORDER BY waktu_deteksi DESC
      LIMIT ? OFFSET ?
    `;

    // Limit dan offset harus diteruskan sebagai integer langsung untuk mysql2
    const queryParams = [...params, limit.toString(), offset.toString()];
    const [rows] = await pool.query(dataQuery, queryParams);

    return res.status(200).json({
      success: true,
      data: rows,
      pagination: {
        page,
        limit,
        totalItems,
        totalPages
      }
    });

  } catch (error) {
    console.warn(`[History Warning] Gagal membaca riwayat dari database: ${error.message}`);
    // Kembalikan struktur kosong yang aman agar frontend tidak crash jika MySQL belum menyala
    return res.status(200).json({
      success: true,
      data: [],
      pagination: {
        page: 1,
        limit: 10,
        totalItems: 0,
        totalPages: 1
      },
      warning: 'Koneksi database MySQL belum siap. Riwayat kosong.'
    });
  }
}

/**
 * Mengambil ringkasan statistik deteksi untuk dashboard widget
 */
export async function getHistoryStats(req, res) {
  try {
    const statsQuery = `
      SELECT 
        COUNT(*) AS total,
        SUM(CASE WHEN label_prediksi = 'Hoaks' THEN 1 ELSE 0 END) AS total_hoaks,
        SUM(CASE WHEN label_prediksi = 'Fakta' THEN 1 ELSE 0 END) AS total_fakta,
        SUM(CASE WHEN DATE(waktu_deteksi) = CURDATE() THEN 1 ELSE 0 END) AS total_hari_ini
      FROM deteksi_history
    `;

    const [rows] = await pool.execute(statsQuery);
    const stat = rows[0] || {};

    return res.status(200).json({
      success: true,
      data: {
        total: parseInt(stat.total || 0, 10),
        totalHoaks: parseInt(stat.total_hoaks || 0, 10),
        totalFakta: parseInt(stat.total_fakta || 0, 10),
        totalHariIni: parseInt(stat.total_hari_ini || 0, 10)
      }
    });
  } catch (error) {
    return res.status(200).json({
      success: true,
      data: {
        total: 0,
        totalHoaks: 0,
        totalFakta: 0,
        totalHariIni: 0
      },
      warning: 'Database belum terhubung.'
    });
  }
}

/**
 * Mengambil detail 1 riwayat deteksi berdasarkan ID
 */
export async function getHistoryById(req, res) {
  try {
    const { id } = req.params;
    const [rows] = await pool.execute(
      'SELECT * FROM deteksi_history WHERE id = ?',
      [id]
    );

    if (!rows || rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Data riwayat tidak ditemukan.'
      });
    }

    return res.status(200).json({
      success: true,
      data: rows[0]
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Gagal mengambil detail riwayat: ' + error.message
    });
  }
}

/**
 * Menghapus 1 entri riwayat berdasarkan ID
 */
export async function deleteHistory(req, res) {
  try {
    const { id } = req.params;
    const [result] = await pool.execute(
      'DELETE FROM deteksi_history WHERE id = ?',
      [id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: 'Data riwayat dengan ID tersebut tidak ditemukan.'
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Riwayat deteksi berhasil dihapus.'
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Gagal menghapus riwayat: ' + error.message
    });
  }
}

/**
 * Mengosongkan seluruh riwayat deteksi
 */
export async function clearAllHistory(req, res) {
  try {
    const [result] = await pool.execute('TRUNCATE TABLE deteksi_history');

    return res.status(200).json({
      success: true,
      message: 'Seluruh riwayat deteksi berhasil dibersihkan.'
    });
  } catch (error) {
    // Fallback jika truncate terhalang izin
    try {
      await pool.execute('DELETE FROM deteksi_history');
      return res.status(200).json({
        success: true,
        message: 'Seluruh riwayat deteksi berhasil dibersihkan.'
      });
    } catch (delError) {
      return res.status(500).json({
        success: false,
        message: 'Gagal membersihkan riwayat: ' + delError.message
      });
    }
  }
}

export default {
  getHistory,
  getHistoryStats,
  getHistoryById,
  deleteHistory,
  clearAllHistory
};
