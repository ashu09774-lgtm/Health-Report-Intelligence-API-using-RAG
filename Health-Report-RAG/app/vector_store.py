"""Local, report-scoped vector search. No database server or credentials."""
import sqlite3
from contextlib import closing
from functools import lru_cache
from pathlib import Path

import numpy as np

DB_PATH = Path(__file__).resolve().parents[1] / "data" / "report_vectors.sqlite3"


@lru_cache(maxsize=1)
def _model():
    from sentence_transformers import SentenceTransformer
    return SentenceTransformer("all-MiniLM-L6-v2")


def _connect():
    DB_PATH.parent.mkdir(parents=True, exist_ok=True)
    db = sqlite3.connect(DB_PATH)
    db.execute("""CREATE TABLE IF NOT EXISTS report_chunks (
        report_id TEXT NOT NULL, chunk_index INTEGER NOT NULL,
        text TEXT NOT NULL, embedding BLOB NOT NULL,
        PRIMARY KEY (report_id, chunk_index))""")
    return db


def store_chunks(report_id, chunks):
    if not chunks:
        raise ValueError("Cannot index a report without text")
    vectors = _model().encode(chunks, normalize_embeddings=True)
    rows = ((report_id, i, text, np.asarray(v, dtype='<f4').tobytes())
            for i, (text, v) in enumerate(zip(chunks, vectors, strict=True)))
    with closing(_connect()) as db, db:
        db.execute("DELETE FROM report_chunks WHERE report_id = ?", (report_id,))
        db.executemany("INSERT INTO report_chunks VALUES (?, ?, ?, ?)", rows)


def delete_chunks(report_id):
    with closing(_connect()) as db, db:
        db.execute("DELETE FROM report_chunks WHERE report_id = ?", (report_id,))


def retrieve_chunks(report_id, question, k=3):
    if k <= 0:
        return []
    with closing(_connect()) as db:
        rows = db.execute("SELECT text, embedding FROM report_chunks WHERE report_id = ? ORDER BY chunk_index",
                          (report_id,)).fetchall()
    if not rows:
        return []
    query = _model().encode(question, normalize_embeddings=True)
    rows.sort(key=lambda row: float(np.frombuffer(row[1], dtype='<f4') @ query), reverse=True)
    return [text for text, _ in rows[:k]]
