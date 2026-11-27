# Health Report Intelligence API

## Overview

Health Report Intelligence API is an AI-powered healthcare document analysis system built using FastAPI, Google Gemini, SQLite, and Sentence Transformers.

The system allows users to upload medical reports, automatically extract patient information and laboratory parameters, identify abnormal findings, generate health summaries, and ask natural language questions about their reports using Retrieval-Augmented Generation (RAG).

---

# Features

## Medical Report Processing

* Upload PDF health reports
* Extract text from reports
* Extract patient information
* Extract laboratory parameters
* Detect abnormal values
* Generate AI-powered health summaries
* Generate health recommendations

## Retrieval-Augmented Generation (RAG)

* Chunk medical reports
* Generate semantic embeddings
* Store embeddings in SQLite
* Retrieve relevant report sections
* Answer user questions using report context

## OCR Support

* Supports text-based PDFs
* Supports scanned PDFs using OCR fallback
* Automatic detection of scanned documents

## Safety Features

* Medical disclaimer included in responses
* No definitive diagnosis provided
* Safe handling of diagnosis-related questions
* Robust error handling

## Report Management

* View uploaded reports
* Retrieve report details
* Retrieve extracted parameters
* Delete report records

---

# Technology Stack

## Backend

* FastAPI
* Python

## AI & LLM

* Google Gemini 2.5 Flash

## Embedding Model

* all-MiniLM-L6-v2

## Vector Database

* SQLite

## Text Processing

* LangChain RecursiveCharacterTextSplitter

## PDF Processing

* PyMuPDF
* PDF2Image
* Tesseract OCR

---

# System Architecture

```text
PDF Upload
    │
    ▼
PDF Text Extraction
(PyMuPDF)
    │
    ├── Text Found
    │        ▼
    │   Extracted Text
    │
    └── No Text Found
             ▼
      PDF2Image Conversion
             ▼
        Tesseract OCR
             ▼
       Extracted Text
             ▼
      AI Parameter Extraction
          (Gemini)
             ▼
       Health Analysis
             ▼
          Chunking
             ▼
    Embedding Generation
             ▼
        SQLite
             ▼
      Retrieval (RAG)
             ▼
      Question Answering
             ▼
 AI Response + Sources + Disclaimer
```

---

# Project Structure

```text
Health-Report-RAG/
│
├── app/
│   ├── main.py
│   ├── upload.py
│   ├── ask.py
│   ├── report_history.py
│   ├── ai_extractor.py
│   ├── health_analyzer.py
│   ├── pdf_parser.py
│   ├── rag.py
│   ├── chroma_utils.py
│   └── database.py
│
├── chroma_db/
├── reports/
├── data/
├── database/
│
├── requirements.txt
├── .env
└── README.md
```

---

# Installation

## Clone Repository

```bash
git clone <repository_url>
cd Health-Report-RAG
```

## Create Virtual Environment

```bash
python -m venv .venv
```

## Activate Environment

### Windows

```bash
.venv\Scripts\activate
```

### Linux / Mac

```bash
source .venv/bin/activate
```

## Install Dependencies

```bash
pip install -r requirements.txt
```

## Configure Environment Variables

Create a `.env` file:

```env
GEMINI_API_KEY=your_gemini_api_key
```

## Run Application

```bash
uvicorn app.main:app --reload
```

## Swagger Documentation

```text
http://127.0.0.1:8000/docs
```

---
# Sample Report

A sample medical report for testing the application is included in the repository:

```text
sample_reports/sample_report.pdf
```

You can use this report to:

* Test PDF upload functionality
* Verify parameter extraction
* Test health summary generation
* Test RAG-based question answering
* Validate API responses


# API Endpoints

## Home

### GET /

Response

```json
{
  "message": "Health Report RAG API Running"
}
```

---

## Health Check

### GET /health

Response

```json
{
  "status": "ok"
}
```

---

## Upload Health Report

### POST /upload-report

Uploads and processes a medical report.

Response

```json
{
  "status": "success",
  "report_id": "uuid",
  "filename": "report.pdf",
  "total_chunks": 3,
  "extracted_parameters_count": 13
}
```

---

## Ask Questions About Report

### POST /ask-report

Request

```json
{
  "report_id": "uuid",
  "question": "What abnormalities are present?"
}
```

Response

```json
{
  "answer": "...",
  "sources": [],
  "disclaimer": "AI-generated response"
}
```

---

## Get All Reports

### GET /reports

Returns all uploaded reports.

---

## Get Single Report

### GET /reports/{report_id}

Returns a specific uploaded report.

---

## Get Extracted Parameters

### GET /reports/{report_id}/parameters

Returns extracted health parameters.

Example

```json
{
  "parameter": "Hemoglobin",
  "value": "13.2",
  "unit": "g/dL",
  "reference_range": "13.0 - 17.0",
  "status": "normal"
}
```

---

## Delete Report

### DELETE /reports/{report_id}

Deletes a stored report record.

---

# Health Parameter Extraction

The system extracts:

* Patient Information
* Laboratory Parameters
* Units
* Reference Ranges
* Abnormal Parameters
* AI Summary
* Recommendations

Example:

```json
{
  "parameter": "Neutrophils",
  "value": "74",
  "unit": "%",
  "reference_range": "40.00 - 70.00",
  "status": "high"
}
```

---

# Chunking Strategy

Medical reports are divided into smaller chunks using LangChain's RecursiveCharacterTextSplitter.

Configuration:

```python
chunk_size = 500
chunk_overlap = 100
```

Benefits:

* Preserves medical context
* Improves retrieval quality
* Reduces hallucinations
* Provides accurate source citations

---

# Embedding Strategy

Model Used:

```text
all-MiniLM-L6-v2
```

Why this model?

* Lightweight and fast
* High semantic similarity performance
* Suitable for healthcare documents
* Efficient for RAG pipelines

---

# Vector Database Design

Database:

```text
SQLite
```

SQLite creates `data/report_vectors.sqlite3` on first use. The `report_chunks` table stores extracted text and normalized embeddings on the backend machine. No vector database server, credentials, or migration is required for new uploads. Re-upload older reports to index them locally. The embedding model may need a download on first use; the original PDF still goes to Supabase Storage and report analysis still uses Gemini.

Stored Metadata:

```json
{
  "report_id": "uuid",
  "chunk_index": 0
}
```

The vector database stores report chunks and embeddings for semantic retrieval.

---

# Error Handling

The API handles:

* Invalid report IDs
* Empty file uploads
* Unsupported file formats
* Empty questions
* PDF extraction failures
* OCR failures
* Vector database failures
* LLM service failures
* Missing report content

---

# Medical Safety Measures

* No definitive diagnoses are provided
* No disease confirmation is performed
* Medical disclaimers included in responses
* Report findings prioritized over assumptions
* Users are advised to consult healthcare professionals

---

# Limitations

* OCR accuracy depends on scan quality
* AI-generated responses may contain inaccuracies
* Not a substitute for professional medical consultation
* Depends on report readability and extraction quality

---

# Future Improvements

* Enhanced OCR accuracy
* Multi-language support
* Medical knowledge graph integration
* Longitudinal report comparison
* User authentication and authorization
* Cloud deployment
* Advanced citation tracking

---

# Sample Questions

1. What abnormalities are present in my report?
2. Is my hemoglobin level normal?
3. Explain my CBC report.
4. Which parameters are outside the normal range?
5. What does high neutrophil count indicate?
6. Are there signs of anemia?
7. Summarize my report in simple language.
8. What follow-up tests might be recommended?

---

# Dependencies

* FastAPI
* Google Gemini API
* SQLite
* Sentence Transformers
* LangChain Text Splitters
* PyMuPDF
* Tesseract OCR
* PDF2Image
* PyTorch

---

# Disclaimer

This project is intended for educational and informational purposes only. The generated responses are AI-assisted interpretations of medical reports and should not be considered medical advice, diagnosis, or treatment recommendations. Always consult a qualified healthcare professional for medical decisions.
