from fastapi import APIRouter, UploadFile, File, HTTPException
from app.pdf_parser import extract_text_from_pdf
from app.health_analyzer import analyze_report
from app.rag import chunk_text
from app.chroma_utils import store_chunks
from app.database import add_report

import uuid
import os
import json

router = APIRouter()

UPLOAD_DIR = "reports"
DATA_DIR = "data"

os.makedirs(UPLOAD_DIR, exist_ok=True)
os.makedirs(DATA_DIR, exist_ok=True)


@router.post("/upload-report")
async def upload_report(file: UploadFile = File(...)):

    if not file.filename.endswith((".pdf", ".txt")):
        raise HTTPException(
            status_code=400,
            detail="Only PDF and TXT files are allowed"
        )

    report_id = str(uuid.uuid4())

    file_path = os.path.join(
        UPLOAD_DIR,
        f"{report_id}_{file.filename}"
    )

    # Empty File Validation
    contents = await file.read()

    if not contents:
        raise HTTPException(
            status_code=400,
            detail="Uploaded file is empty"
        )

    with open(file_path, "wb") as buffer:
        buffer.write(contents)

    extracted_text = ""
    parameters = {}
    health_summary = []
    total_chunks = 0

    if file.filename.endswith(".pdf"):

        # PDF Extraction with Error Handling
        try:
            extracted_text = extract_text_from_pdf(
                file_path
            )

            if not extracted_text.strip():
                raise HTTPException(
                    status_code=400,
                    detail="No text could be extracted from the PDF"
                )

        except HTTPException:
            raise

        except Exception as e:
            raise HTTPException(
                status_code=500,
                detail=f"PDF extraction failed: {str(e)}"
            )

        print("\n===== EXTRACTED TEXT =====")
        print(extracted_text[:3000])

        # Save Raw Text
        text_file = os.path.join(
            DATA_DIR,
            f"{report_id}.txt"
        )

        with open(text_file, "w", encoding="utf-8") as f:
            f.write(extracted_text)

        # AI Parameter Extraction
        from app.ai_extractor import (
            extract_health_parameters_ai
        )

        parameters = extract_health_parameters_ai(
            extracted_text
        )

        # Save Structured JSON
        json_file = os.path.join(
            DATA_DIR,
            f"{report_id}.json"
        )

        with open(
            json_file,
            "w",
            encoding="utf-8"
        ) as f:
            json.dump(
                parameters,
                f,
                indent=4,
                ensure_ascii=False
            )

        # Health Analysis
        health_summary = analyze_report(
            parameters
        )

        # Save Report History
        saved_report = add_report(
            report_id=report_id,
            filename=file.filename,
            analysis={
                "parameters": parameters,
                "health_summary": health_summary
            }
        )

        # ==========================
        # RAG Processing
        # ==========================

        chunks = chunk_text(
            extracted_text
        )

        total_chunks = len(chunks)

        store_chunks(
            report_id=report_id,
            chunks=chunks
        )

        print(
            f"\nStored {total_chunks} chunks in ChromaDB"
        )

        print(
            "\n===== EXTRACTED PARAMETERS ====="
        )
        print(parameters)

        print(
            "\n===== HEALTH SUMMARY ====="
        )
        print(health_summary)

    return {
        "status": "success",
        "message":
        "Health report uploaded and processed successfully",
        "report_id": report_id,
        "history_id": saved_report["id"],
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