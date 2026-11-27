from fastapi import APIRouter, UploadFile, File, HTTPException, Depends
from app.pdf_parser import extract_text_from_pdf
from app.health_analyzer import analyze_report
from app.rag import chunk_text
from app.vector_store import store_chunks, delete_chunks
from app.database import add_report, delete_reports_for_user
from app.supabase_client import upload_pdf, download_pdf, delete_pdf
from app.auth import get_current_user_id

import os
import uuid
import tempfile

router = APIRouter()


def _cleanup_report(report_id, storage_path):
    """
    Remove everything tied to a single report: the PDF in Supabase Storage
    and the report's chunks in Chroma Cloud. Best-effort — a failure here
    must not block a new upload or a delete request.
    """

    if storage_path:
        try:
            delete_pdf(storage_path)
        except Exception:
            # A missing/already-deleted object is fine.
            pass

    try:
        delete_chunks(report_id)
    except Exception:
        # Don't block on a chunk-cleanup hiccup.
        pass


def _purge_previous_reports(user_id):
    """
    Delete everything tied to the user's earlier report(s): DB entries,
    the stored PDFs, and the Chroma Cloud chunks. Keeps only the latest upload.
    """

    old_reports = delete_reports_for_user(user_id)

    for old in old_reports:
        _cleanup_report(
            old.get("report_id"),
            old.get("storage_path"),
        )


def _content_type_for(filename):
    return "application/pdf" if filename.endswith(".pdf") else "text/plain"


@router.post("/upload-report")
async def upload_report(
    file: UploadFile = File(...),
    user_id: str = Depends(get_current_user_id),
):

    if not file.filename.endswith((".pdf", ".txt")):
        raise HTTPException(
            status_code=400,
            detail="Only PDF and TXT files are allowed"
        )

    report_id = str(uuid.uuid4())

    # Object key inside the private `reports` bucket. This — not a URL — is
    # what we persist in the database.
    storage_path = f"{report_id}_{file.filename}"

    # Empty File Validation
    contents = await file.read()

    if not contents:
        raise HTTPException(
            status_code=400,
            detail="Uploaded file is empty"
        )

    # Upload the raw file straight to Supabase Storage (no local copy).
    try:
        upload_pdf(
            storage_path=storage_path,
            content=contents,
            content_type=_content_type_for(file.filename),
        )
    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Failed to store report: {str(e)}"
        )

    extracted_text = ""
    parameters = {}
    health_summary = []
    total_chunks = 0
    saved_report = None

    if file.filename.endswith(".pdf"):

        # PDF Extraction with Error Handling.
        # We extract from the PDF we just stored in Supabase: download it to a
        # short-lived temp file (the extractor needs a filesystem path), then
        # delete the temp file.
        tmp_path = None

        try:
            pdf_bytes = download_pdf(storage_path)

            with tempfile.NamedTemporaryFile(
                delete=False,
                suffix=".pdf",
            ) as tmp:
                tmp.write(pdf_bytes)
                tmp_path = tmp.name

            extracted_text = extract_text_from_pdf(tmp_path)

            if not extracted_text.strip():
                raise HTTPException(
                    status_code=400,
                    detail="No text could be extracted from the PDF"
                )

        except HTTPException:
            # A stored-but-unextractable PDF would just be an orphan; clean it up.
            _cleanup_report(report_id, storage_path)
            raise

        except Exception as e:
            _cleanup_report(report_id, storage_path)
            raise HTTPException(
                status_code=500,
                detail=f"PDF extraction failed: {str(e)}"
            )

        finally:
            if tmp_path and os.path.exists(tmp_path):
                try:
                    os.remove(tmp_path)
                except OSError:
                    pass

        try:
            from app.ai_extractor import extract_health_parameters_ai

            parameters = extract_health_parameters_ai(extracted_text)
            if not isinstance(parameters, dict) or not isinstance(parameters.get("parameters"), list):
                raise ValueError("Invalid analysis response")
            health_summary = analyze_report(parameters)
        except Exception as exc:
            _cleanup_report(report_id, storage_path)
            raise HTTPException(502, "PDF read successfully, but report analysis failed. Check the analysis service.") from exc

        try:
            chunks = chunk_text(extracted_text)
            store_chunks(report_id=report_id, chunks=chunks)
            total_chunks = len(chunks)
        except Exception as exc:
            _cleanup_report(report_id, storage_path)
            raise HTTPException(503, "PDF analyzed, but search indexing failed. Check the local embedding model and write access to the backend data directory.") from exc

        # Replace any earlier report for this user — we keep only the latest.
        # Done here (after successful extraction/analysis) so a failed upload
        # never destroys the user's existing report.
        _purge_previous_reports(user_id)

        # Save Report History (persists the storage path, not a URL).
        saved_report = add_report(
            report_id=report_id,
            filename=file.filename,
            user_id=user_id,
            storage_path=storage_path,
            analysis={
                "parameters": parameters,
                "health_summary": health_summary
            }
        )

    return {
        "status": "success",
        "message":
        "Health report uploaded and processed successfully",
        "report_id": report_id,
        "history_id": saved_report["id"] if saved_report else None,
        "filename": file.filename,
        "total_chunks": total_chunks,
        "extracted_parameters_count": len(
            parameters.get(
                "parameters",
                []
            )
        ),
        "characters_extracted": len(
            extracted_text
        ),
        "parameters": parameters,
        "health_summary": health_summary
    }
