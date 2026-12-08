from datetime import datetime, timedelta, timezone
from flask import Blueprint, request, jsonify, g
from werkzeug.security import generate_password_hash, check_password_hash
import jwt

from config import Config
from db import get_connection
from middleware.auth_middleware import token_required

auth_bp = Blueprint("auth", __name__)


@auth_bp.route("/api/auth/register", methods=["POST"])
def register():
    data = request.get_json(silent=True) or {}
    nama_lengkap = (data.get("nama_lengkap") or "").strip()
    email = (data.get("email") or "").strip().lower()
    password = data.get("password") or ""

    if not nama_lengkap or not email or not password:
        return jsonify({
            "success": False,
            "message": "Nama lengkap, email, dan password wajib diisi."
        }), 400

    if len(password) < 6:
        return jsonify({
            "success": False,
            "message": "Password minimal harus 6 karakter."
        }), 400

    conn = get_connection()
    try:
        with conn.cursor() as cursor:
            cursor.execute("SELECT id_pengguna FROM pengguna WHERE email = %s", (email,))
            if cursor.fetchone():
                return jsonify({
                    "success": False,
                    "message": "Email sudah terdaftar. Silakan gunakan email lain."
                }), 409

            hashed_pw = generate_password_hash(password)
            cursor.execute(
                """
                INSERT INTO pengguna (nama_lengkap, email, password, role)
                VALUES (%s, %s, %s, 'user')
                """,
                (nama_lengkap, email, hashed_pw),
            )
        conn.commit()
        return jsonify({
            "success": True,
            "message": "Registrasi berhasil! Silakan masuk dengan akun Anda."
        }), 201
    except Exception as exc:
        conn.rollback()
        return jsonify({"success": False, "message": f"Gagal registrasi: {exc}"}), 500
    finally:
        conn.close()


@auth_bp.route("/api/auth/login", methods=["POST"])
def login():
    data = request.get_json(silent=True) or {}
    email = (data.get("email") or "").strip().lower()
    password = data.get("password") or ""

    if not email or not password:
        return jsonify({
            "success": False,
            "message": "Email dan password wajib diisi."
        }), 400

    conn = get_connection()
    try:
        with conn.cursor() as cursor:
            cursor.execute(
                "SELECT id_pengguna, nama_lengkap, email, password, role FROM pengguna WHERE email = %s",
                (email,),
            )
            user = cursor.fetchone()

        if not user or not check_password_hash(user["password"], password):
            return jsonify({
                "success": False,
                "message": "Email atau password salah"
            }), 401

        now = datetime.now(timezone.utc)
        payload = {
            "id_pengguna": user["id_pengguna"],
            "email": user["email"],
            "role": user["role"],
            "iat": now,
            "exp": now + timedelta(hours=Config.JWT_EXPIRATION_HOURS),
        }
        token = jwt.encode(payload, Config.JWT_SECRET_KEY, algorithm="HS256")

        return jsonify({
            "success": True,
            "token": token,
            "user": {
                "id_pengguna": user["id_pengguna"],
                "nama_lengkap": user["nama_lengkap"],
                "email": user["email"],
                "role": user["role"],
            },
        }), 200
    except Exception as exc:
        return jsonify({"success": False, "message": f"Gagal login: {exc}"}), 500
    finally:
        conn.close()


@auth_bp.route("/api/auth/me", methods=["GET"])
@token_required
def me():
    user_id = g.current_user.get("id_pengguna")
    conn = get_connection()
    try:
        with conn.cursor() as cursor:
            cursor.execute(
                "SELECT id_pengguna, nama_lengkap, email, role, created_at FROM pengguna WHERE id_pengguna = %s",
                (user_id,),
            )
            user = cursor.fetchone()

        if not user:
            return jsonify({"success": False, "message": "Pengguna tidak ditemukan."}), 404

        if user.get("created_at"):
            user["created_at"] = user["created_at"].isoformat()

        return jsonify({"success": True, "user": user}), 200
    finally:
        conn.close()
