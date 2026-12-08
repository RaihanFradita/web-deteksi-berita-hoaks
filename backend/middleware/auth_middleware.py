from functools import wraps
from flask import request, jsonify, g
import jwt
from config import Config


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
    """Middleware khusus admin (mengembalikan HTTP 403 jika role bukan 'admin')."""
    @wraps(f)
    @token_required
    def decorated(*args, **kwargs):
        user = getattr(g, "current_user", {})
        if user.get("role") != "admin":
            return jsonify({
                "success": False,
                "message": "Akses ditolak. Halaman ini khusus untuk Administrator."
            }), 403
        return f(*args, **kwargs)

    return decorated
