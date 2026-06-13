"""
session_store.py
────────────────
Stores session metadata in SQLite.
Tracks: session_id, created_at, and current question index.

Why SQLite and not just in-memory?
  Flask runs with a reloader in debug mode — in-memory state gets wiped
  on every file save. SQLite persists across restarts.
"""

import sqlite3
from datetime import datetime
from config import DB_PATH


def _connect():
    conn = sqlite3.connect(str(DB_PATH))
    conn.row_factory = sqlite3.Row  # lets us access columns by name
    return conn


def init_db():
    """Create the sessions table if it doesn't exist. Called on app startup."""
    with _connect() as conn:
        conn.execute("""
            CREATE TABLE IF NOT EXISTS sessions (
                session_id   TEXT PRIMARY KEY,
                created_at   TEXT NOT NULL,
                current_q    INTEGER DEFAULT 0
            )
        """)
        conn.commit()


def create_session(session_id: str):
    """Insert a new session row."""
    with _connect() as conn:
        conn.execute(
            "INSERT OR IGNORE INTO sessions (session_id, created_at) VALUES (?, ?)",
            (session_id, datetime.utcnow().isoformat())
        )
        conn.commit()


def get_session(session_id: str) -> dict | None:
    """Return session row as a dict, or None if not found."""
    with _connect() as conn:
        row = conn.execute(
            "SELECT * FROM sessions WHERE session_id = ?", (session_id,)
        ).fetchone()
    return dict(row) if row else None


def update_question_index(session_id: str, index: int):
    """Track which question the user is currently on."""
    with _connect() as conn:
        conn.execute(
            "UPDATE sessions SET current_q = ? WHERE session_id = ?",
            (index, session_id)
        )
        conn.commit()
    