"""Legacy import path; vector data is now stored in local SQLite."""
from app.vector_store import delete_chunks, retrieve_chunks, store_chunks

__all__ = ["delete_chunks", "retrieve_chunks", "store_chunks"]
