import json
import os
from flask import Blueprint, request, jsonify

from db import get_connection
from middleware.auth_middleware import admin_required
from ml.trainer import DATASET_PATH, MODEL_PATH, train_and_save_model
from routes.detect_routes import clear_model_cache

admin_bp = Blueprint("admin", __name__)


def _load_dataset():
    if not os.path.exists(DATASET_PATH):
        return []
    with open(DATASET_PATH, "r", encoding="utf-8") as f:
        return json.load(f)


def _save_dataset(dataset):
    with open(DATASET_PATH, "w", encoding="utf-8") as f:
        json.dump(dataset, f, indent=2, ensure_ascii=False)


@admin_bp.route("/api/admin/evaluate", methods=["GET"])
@admin_required
def get_admin_evaluation():
    if not os.path.exists(MODEL_PATH):
        train_and_save_model()

    with open(MODEL_PATH, "r", encoding="utf-8") as f:
        model_data = json.load(f)

    dataset = _load_dataset()
    hoaks_count = sum(1 for d in dataset if d.get("label") == "Hoaks")
    fakta_count = sum(1 for d in dataset if d.get("label") == "Fakta")

    total_history = 0
    conn = get_connection()
    try:
        with conn.cursor() as cursor:
            cursor.execute("SELECT COUNT(*) AS total FROM riwayat_deteksi")
            row = cursor.fetchone()
            total_history = int(row["total"]) if row else 0
    except Exception:
        total_history = 0
    finally:
        conn.close()

    return jsonify({
        "success": True,
        "data": {
            "meta": model_data.get("meta", {}),
            "evaluation": model_data.get("evaluation", {}),
            "summary": {
                "totalDataset": len(dataset),
                "hoaksCount": hoaks_count,
                "faktaCount": fakta_count,
                "totalPengujian": total_history,
                "accuracyPercent": model_data.get("evaluation", {}).get("metrics", {}).get("accuracyPercent", 0),
            },
        },
    }), 200


@admin_bp.route("/api/admin/retrain", methods=["POST"])
@admin_required
def retrain_model():
    try:
        result = train_and_save_model()
        clear_model_cache()
        return jsonify({
            "success": True,
            "message": "Model TF-IDF & Multinomial Naive Bayes berhasil dilatih ulang.",
            "data": {
                "meta": result["meta"],
                "evaluation": result["evaluation"],
            },
        }), 200
    except Exception as exc:
        return jsonify({"success": False, "message": f"Gagal melatih ulang model: {exc}"}), 500


@admin_bp.route("/api/admin/dataset", methods=["GET"])
@admin_required
def get_dataset():
    search = (request.args.get("search") or "").strip().lower()
    label_filter = request.args.get("label", "all")

    dataset = _load_dataset()
    if label_filter in ("Hoaks", "Fakta"):
        dataset = [d for d in dataset if d.get("label") == label_filter]
    if search:
        dataset = [d for d in dataset if search in (d.get("text") or "").lower()]

    return jsonify({
        "success": True,
        "data": list(reversed(dataset)),
        "total": len(dataset),
    }), 200


@admin_bp.route("/api/admin/dataset", methods=["POST"])
@admin_required
def add_dataset_item():
    body = request.get_json(silent=True) or {}
    text = (body.get("text") or "").strip()
    label = body.get("label")

    if label not in ("Hoaks", "Fakta"):
        return jsonify({"success": False, "message": "Label harus 'Hoaks' atau 'Fakta'."}), 400
    if len(text) < 10:
        return jsonify({"success": False, "message": "Teks berita latih minimal 10 karakter."}), 400

    dataset = _load_dataset()
    next_id = max((int(d.get("id", 0)) for d in dataset), default=0) + 1
    new_item = {
        "id": next_id,
        "label": label,
        "text": text,
        "source": "admin_manual",
    }
    dataset.append(new_item)
    _save_dataset(dataset)

    return jsonify({
        "success": True,
        "message": "Data latih berhasil ditambahkan.",
        "data": new_item,
    }), 201


@admin_bp.route("/api/admin/dataset/<int:item_id>", methods=["DELETE"])
@admin_required
def delete_dataset_item(item_id):
    dataset = _load_dataset()
    filtered = [d for d in dataset if int(d.get("id", -1)) != item_id]
    if len(filtered) == len(dataset):
        return jsonify({"success": False, "message": "Data latih tidak ditemukan."}), 404

    _save_dataset(filtered)
    return jsonify({"success": True, "message": "Data latih berhasil dihapus."}), 200
