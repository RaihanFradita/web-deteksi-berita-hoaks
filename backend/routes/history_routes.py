from flask import Blueprint, jsonify, g

from db import get_connection
from middleware.auth_middleware import token_required, admin_required

history_bp = Blueprint("history", __name__)


def _serialize_rows(rows):
    for row in rows:
        if row.get("created_at"):
            row["created_at"] = row["created_at"].isoformat()
        if row.get("probabilitas_hoaks") is not None:
            row["probabilitas_hoaks"] = float(row["probabilitas_hoaks"])
        if row.get("probabilitas_fakta") is not None:
            row["probabilitas_fakta"] = float(row["probabilitas_fakta"])
    return rows


@history_bp.route("/api/history/<int:id_pengguna>", methods=["GET"])
@token_required
def get_user_history(id_pengguna):
    current = g.current_user
    if current.get("role") != "admin" and current.get("id_pengguna") != id_pengguna:
        return jsonify({
            "success": False,
            "message": "Anda tidak memiliki izin untuk melihat riwayat pengguna lain."
        }), 403

    conn = get_connection()
    try:
        with conn.cursor() as cursor:
            cursor.execute(
                """
                SELECT id_deteksi, id_pengguna, teks_berita, metode_input,
                       hasil_klasifikasi, probabilitas_hoaks, probabilitas_fakta, created_at
                FROM riwayat_deteksi
                WHERE id_pengguna = %s
                ORDER BY created_at DESC
                """,
                (id_pengguna,),
            )
            rows = cursor.fetchall()

        return jsonify({"success": True, "data": _serialize_rows(rows)}), 200
    except Exception as exc:
        return jsonify({"success": False, "message": f"Gagal mengambil riwayat: {exc}"}), 500
    finally:
        conn.close()


@history_bp.route("/api/admin/history", methods=["GET"])
@admin_required
def get_all_history():
    conn = get_connection()
    try:
        with conn.cursor() as cursor:
            cursor.execute(
                """
                SELECT r.id_deteksi, r.id_pengguna, p.nama_lengkap, p.email,
                       r.teks_berita, r.metode_input, r.hasil_klasifikasi,
                       r.probabilitas_hoaks, r.probabilitas_fakta, r.created_at
                FROM riwayat_deteksi r
                INNER JOIN pengguna p ON r.id_pengguna = p.id_pengguna
                ORDER BY r.created_at DESC
                """
            )
            rows = cursor.fetchall()

        return jsonify({"success": True, "data": _serialize_rows(rows)}), 200
    except Exception as exc:
        return jsonify({"success": False, "message": f"Gagal mengambil semua riwayat: {exc}"}), 500
    finally:
        conn.close()


@history_bp.route("/api/admin/history/<int:id_deteksi>", methods=["DELETE"])
@admin_required
def delete_history(id_deteksi):
    conn = get_connection()
    try:
        with conn.cursor() as cursor:
            cursor.execute("DELETE FROM riwayat_deteksi WHERE id_deteksi = %s", (id_deteksi,))
            affected = cursor.rowcount
        conn.commit()

        if affected == 0:
            return jsonify({"success": False, "message": "Data riwayat tidak ditemukan."}), 404

        return jsonify({"success": True, "message": "Riwayat deteksi berhasil dihapus."}), 200
    except Exception as exc:
        conn.rollback()
        return jsonify({"success": False, "message": f"Gagal menghapus riwayat: {exc}"}), 500
    finally:
        conn.close()
