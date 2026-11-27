from supabase import create_client
from dotenv import load_dotenv
import os

load_dotenv()

# Read the real environment variables (these live in .env).
SUPABASE_URL = os.getenv("SUPABASE_URL")
SUPABASE_KEY = os.getenv("SUPABASE_KEY")

if not SUPABASE_URL or not SUPABASE_KEY:
    raise RuntimeError(
        "Supabase is not configured: set SUPABASE_URL and SUPABASE_KEY in .env"
    )

supabase = create_client(
    SUPABASE_URL,
    SUPABASE_KEY
)

# Private bucket that stores the raw report PDFs.
BUCKET_NAME = "Report"


def upload_pdf(storage_path, content, content_type="application/pdf"):
    """
    Upload raw file bytes to the private `reports` bucket.

    Returns the storage path (the object key inside the bucket) — this is what
    gets persisted in the database, never a public URL.
    """

    supabase.storage.from_(BUCKET_NAME).upload(
        path=storage_path,
        file=content,
        file_options={
            "content-type": content_type,
            # Overwrite if an object with the same key already exists.
            "upsert": "true",
        },
    )

    return storage_path


def download_pdf(storage_path):
    """
    Download an object from the private `reports` bucket and return its bytes.
    """

    return supabase.storage.from_(BUCKET_NAME).download(storage_path)


def delete_pdf(storage_path):
    """
    Delete an object from the private `reports` bucket. No-op for empty paths.
    """

    if not storage_path:
        return

    supabase.storage.from_(BUCKET_NAME).remove([storage_path])
