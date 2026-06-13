from flask import Flask
from flask_cors import CORS
from routes.upload import upload_bp
from routes.questions import questions_bp
from routes.evaluate import evaluate_bp
from services.session_store import init_db


def create_app():
    app = Flask(__name__)
    CORS(app, resources={r"/api/*": {"origins": "http://localhost:5173"}})

    init_db()

    app.register_blueprint(upload_bp,    url_prefix="/api")
    app.register_blueprint(questions_bp, url_prefix="/api")
    app.register_blueprint(evaluate_bp,  url_prefix="/api")

    @app.get("/api/health")
    def health():
        return {"status": "ok"}

    return app


if __name__ == "__main__":
    app = create_app()
    app.run(debug=True, port=8000)