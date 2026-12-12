from flask import Flask, jsonify
from flask_cors import CORS

from .config import Config
from .db import init_db, is_mock_db
from .seed import seed_database
from .routes import ALL_BLUEPRINTS


def create_app(force_mock_db: bool = False):
    app = Flask(__name__)
    app.config.from_object(Config)
    CORS(app, resources={r"/api/*": {"origins": "*"}})

    init_db(force_mock=force_mock_db)
    seed_database()

    for bp in ALL_BLUEPRINTS:
        app.register_blueprint(bp)

    @app.route("/api/health", methods=["GET"])
    def health():
        return jsonify(
            {
                "status": "ok",
                "service": "SahayaBiz API",
                "database_mode": "mongomock-local" if is_mock_db() else "mongodb",
                "ai_configured": bool(Config.GEMINI_API_KEY),
            }
        )

    return app
