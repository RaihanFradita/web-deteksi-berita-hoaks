from functools import wraps
from flask import request, jsonify, g
import jwt
from config import Config
from db import get_connection


def token_required(f):
    """Middleware JWT untuk memverifikasi header Authorization: Bearer <token>."""
    @wraps(f)
    def decorated(*args, **kwargs):
        auth_header = request.headers.get("Authorization", "")
        if not auth_header.startswith("Bearer "):
            return jsonify({"success": False, "message": "Token autentikasi tidak ditemukan."}), 401

        token = auth_header.split(" ", 1)[1].strip()
        if not token:
            return jsonify({"success": False, "message": "Token autentikasi kosong."}), 401

        try:
            payload = jwt.decode(token, Config.JWT_SECRET_KEY, algorithms=["HS256"])
            g.current_user = payload
        except jwt.ExpiredSignatureError:
            return jsonify({"success": False, "message": "Sesi token telah berakhir. Silakan login kembali."}), 401
        except jwt.InvalidTokenError:
            return jsonify({"success": False, "message": "Token autentikasi tidak valid."}), 401

        return f(*args, **kwargs)

    return decorated


def admin_required(f):
    """Middleware admin yang memeriksa role akun terbaru di database."""
    @wraps(f)
    @token_required
    def decorated(*args, **kwargs):
        user = getattr(g, "current_user", {})
        user_id = user.get("id_pengguna")
        if not user_id:
            return jsonify({
                "success": False,
                "message": "Akses ditolak. Halaman ini khusus untuk Administrator."
            }), 403

        conn = None
        try:
            conn = get_connection()
            with conn.cursor() as cursor:
                cursor.execute(
                    "SELECT role FROM pengguna WHERE id_pengguna = %s",
                    (user_id,),
                )
                account = cursor.fetchone()
        except Exception:
            return jsonify({
                "success": False,
                "message": "Tidak dapat memverifikasi hak akses saat ini."
            }), 503
        finally:
            if conn:
                conn.close()

        if not account or account["role"] != "admin":
            return jsonify({
                "success": False,
                "message": "Akses ditolak. Halaman ini khusus untuk Administrator."
            }), 403
        return f(*args, **kwargs)

    return decorated
