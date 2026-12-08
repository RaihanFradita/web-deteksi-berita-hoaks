from flask import Flask, jsonify
from flask_cors import CORS

from config import Config
from db import init_db
from routes.auth_routes import auth_bp
from routes.detect_routes import detect_bp
from routes.history_routes import history_bp
from routes.admin_routes import admin_bp


def create_app():
    app = Flask(__name__)
    CORS(
        app,
        resources={r"/api/*": {"origins": [Config.FRONTEND_URL, "http://localhost:5173", "http://127.0.0.1:5173"]}},
        supports_credentials=True,
    )

    init_db()

    app.register_blueprint(auth_bp)
    app.register_blueprint(detect_bp)
    app.register_blueprint(history_bp)
    app.register_blueprint(admin_bp)

    @app.route("/api/health", methods=["GET"])
    def health():
        return jsonify({
            "status": "healthy",
            "service": "Sistem Deteksi Hoaks & Fakta API (Flask + Multinomial Naive Bayes)",
        }), 200

    return app


app = create_app()

if __name__ == "__main__":
    print("===============================================================")
    print("  SISTEM DETEKSI HOAKS & FAKTA - FLASK API SERVER")
    print(f"  Running on http://localhost:{Config.PORT}")
    print("===============================================================")
    app.run(host="0.0.0.0", port=Config.PORT, debug=True)
