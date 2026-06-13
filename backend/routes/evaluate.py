"""
routes/evaluate.py
──────────────────
POST /api/evaluate

Expects JSON body:
{
  "session_id": "xxx",
  "evaluations": [
    { "question": "...", "answer": "..." },
    ...
  ]
}

Returns evaluation results for all answers.
"""

from flask import Blueprint, request, jsonify
from services.evaluator import evaluate_answer

evaluate_bp = Blueprint("evaluate", __name__)


@evaluate_bp.post("/evaluate")
def evaluate():
    data = request.get_json()

    if not data:
        return jsonify({"error": "Request body must be JSON."}), 400

    session_id  = data.get("session_id")
    evaluations = data.get("evaluations", [])

    if not session_id:
        return jsonify({"error": "session_id is required."}), 400

    if not evaluations:
        return jsonify({"error": "evaluations array is required."}), 400

    results = []
    for item in evaluations:
        question = item.get("question", "")
        answer   = item.get("answer", "")

        if not question or not answer:
            results.append({"error": "Missing question or answer."})
            continue

        try:
            result = evaluate_answer(question, answer)
            results.append(result)
        except ValueError as e:
            results.append({"error": str(e)})

    return jsonify({"results": results}), 200