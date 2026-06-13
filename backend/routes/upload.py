import uuid
from flask import Blueprint, request, jsonify
from config import UPLOAD_DIR, RESUME_COLLECTION, JD_COLLECTION
from services.pdf_parser import extract_text
from services.embedder import embed_and_store

upload_bp = Blueprint("upload", __name__)

@upload_bp.post("/upload")
def upload():
    if "resume" not in request.files or "jd" not in request.files:
        return jsonify({"error": "Both 'resume' and 'jd' PDF files are required."}), 400

    resume_file = request.files["resume"]
    jd_file     = request.files["jd"]

    for f in [resume_file, jd_file]:
        if not f.filename.lower().endswith(".pdf"):
            return jsonify({"error": f"'{f.filename}' is not a PDF."}), 400

    session_id = str(uuid.uuid4())

    session_dir = UPLOAD_DIR / session_id
    session_dir.mkdir(parents=True, exist_ok=True)

    resume_path = session_dir / "resume.pdf"
    jd_path     = session_dir / "jd.pdf"

    resume_file.save(resume_path)
    jd_file.save(jd_path)

    try:
        resume_text = extract_text(str(resume_path))
        jd_text     = extract_text(str(jd_path))
    except ValueError as e:
        return jsonify({"error": str(e)}), 422

    try:
        resume_chunks = embed_and_store(resume_text, RESUME_COLLECTION, session_id)
        jd_chunks     = embed_and_store(jd_text,     JD_COLLECTION,     session_id)
    except Exception as e:
        return jsonify({"error": f"Embedding failed: {str(e)}"}), 500

    return jsonify({
        "session_id":    session_id,
        "resume_chunks": resume_chunks,
        "jd_chunks":     jd_chunks,
        "message":       "Files processed successfully. Ready to generate questions.",
    }), 200
