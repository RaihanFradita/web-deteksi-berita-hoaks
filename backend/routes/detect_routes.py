import json
import os
from flask import Blueprint, request, jsonify, g

from db import get_connection
from middleware.auth_middleware import token_required
from ml.preprocessing import preprocess
from ml.tfidf import TFIDFVectorizer
from ml.naive_bayes import NaiveBayesClassifier
from ml.trainer import MODEL_PATH, train_and_save_model

detect_bp = Blueprint("detect", __name__)

_model_cache = None


def clear_model_cache():
    global _model_cache
    _model_cache = None


def get_model():
    global _model_cache
    if _model_cache is not None:
        return _model_cache

    if not os.path.exists(MODEL_PATH):
        train_and_save_model()

    with open(MODEL_PATH, "r", encoding="utf-8") as f:
        data = json.load(f)

    vectorizer = TFIDFVectorizer().from_json(data["tfidf"])
    classifier = NaiveBayesClassifier().from_json(data["naiveBayes"])
    _model_cache = (vectorizer, classifier, data["meta"], data["evaluation"])
    return _model_cache


@detect_bp.route("/api/detect", methods=["POST"])
@token_required
def detect_news():
    data = request.get_json(silent=True) or {}
    teks_berita = (data.get("teks_berita") or data.get("text") or "").strip()
    metode_input = data.get("metode_input", "teks")
    if metode_input not in ("teks", "gambar"):
        metode_input = "teks"

    words = [w for w in teks_berita.split() if w]
    if len(words) < 3:
        return jsonify({
            "success": False,
            "message": "Teks berita minimal harus terdiri dari 3 kata untuk dianalisis."
        }), 400

    prep = preprocess(teks_berita)
    tokens = prep["tokens"]
    if not tokens:
        return jsonify({
            "success": False,
            "message": "Teks tidak mengandung kata bermakna setelah preprocessing (hanya stopword/simbol)."
        }), 400

    vectorizer, classifier, _, _ = get_model()
    prediction = classifier.predict(tokens)
    top_keywords = vectorizer.get_top_n(tokens, 10)

    hasil_klasifikasi = prediction["label"]
    prob_hoaks = prediction["probabilities"]["Hoaks"]
    prob_fakta = prediction["probabilities"]["Fakta"]
    id_pengguna = g.current_user.get("id_pengguna")

    saved_id = None
    conn = get_connection()
    try:
        with conn.cursor() as cursor:
            cursor.execute(
                """
                INSERT INTO riwayat_deteksi
                    (id_pengguna, teks_berita, metode_input, hasil_klasifikasi, probabilitas_hoaks, probabilitas_fakta)
                VALUES (%s, %s, %s, %s, %s, %s)
                RETURNING id_deteksi
                """,
                (id_pengguna, teks_berita, metode_input, hasil_klasifikasi, prob_hoaks, prob_fakta),
            )
            row = cursor.fetchone()
            saved_id = row["id_deteksi"] if row else None
        conn.commit()
    except Exception as exc:
        conn.rollback()
        print(f"[Detect DB Warning] Gagal menyimpan riwayat: {exc}")
    finally:
        conn.close()

    return jsonify({
        "success": True,
        "data": {
            "id_deteksi": saved_id,
            "teks_berita": teks_berita,
            "metode_input": metode_input,
            "hasil_klasifikasi": hasil_klasifikasi,
            "probabilitas_hoaks": prob_hoaks,
            "probabilitas_fakta": prob_fakta,
            "keywords": top_keywords,
            "tokens": tokens,
            "steps": prep["steps"],
        },
    }), 200
