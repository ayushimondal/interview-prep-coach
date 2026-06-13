"""
routes/questions.py
───────────────────
GET /api/questions?session_id=xxx
  → generates and returns 5 interview questions for the session
"""

from flask import Blueprint, request, jsonify
from services.question_generator import generate_questions
from services.session_store import get_session, create_session

questions_bp = Blueprint("questions", __name__)


@questions_bp.get("/questions")
def questions():
    session_id = request.args.get("session_id")

    if not session_id:
        return jsonify({"error": "session_id is required."}), 400

    # Create session in SQLite if it doesn't exist yet
    create_session(session_id)

    session = get_session(session_id)
    if not session:
        return jsonify({"error": "Session not found."}), 404

    try:
        qs = generate_questions(session_id)
    except ValueError as e:
        return jsonify({"error": str(e)}), 500

    return jsonify({"questions": qs}), 200