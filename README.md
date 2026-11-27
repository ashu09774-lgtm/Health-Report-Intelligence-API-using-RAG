# Health Report Intelligence API

## Overview

Health Report Intelligence API is an AI-powered healthcare document analysis system built using FastAPI, Google Gemini, ChromaDB, Sentence Transformers, and Supabase.

The system allows users to upload medical reports, automatically extract patient information and laboratory parameters, identify abnormal findings, generate health summaries, and ask natural language questions about their reports using Retrieval-Augmented Generation (RAG).

The project includes a Next.js frontend for user interaction, authentication, report uploads, report management, and AI-powered question answering.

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
* Store embeddings in ChromaDB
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
* Store uploaded PDF reports in Supabase Storage
* Store report metadata in Supabase PostgreSQL

## Authentication

* User authentication through Supabase
* JWT-based authentication and backend authorization
* Report ownership verification

## Frontend

* Next.js-based user interface
* Login and authentication pages
* Dashboard for report management
* Medical report upload interface
* AI-powered report question-answering interface

---

# Technology Stack

## Frontend

* Next.js
* React.js
* TypeScript
* Tailwind CSS
* Supabase Authentication

## Backend

* FastAPI
* Python
* REST APIs
* JWT Authentication

## AI & LLM

* Google Gemini 2.5 Flash

## Embedding Model

* all-MiniLM-L6-v2

## Vector Database

* ChromaDB

## Text Processing

* LangChain RecursiveCharacterTextSplitter

## PDF Processing

* PyMuPDF
* PDF2Image
* Tesseract OCR

## Database & Storage

* Supabase PostgreSQL
* Supabase Storage

---

# System Architecture

```text
                 User
                  │
                  ▼
            Next.js Frontend
                  │
          Authentication
                  │
                  ▼
            FastAPI Backend
                  │
             PDF Upload
                  │
          ┌───────┴────────┐
          ▼                ▼
    Supabase Storage   PDF Text Extraction
    (Original PDF)     (PyMuPDF / OCR)
                           │
                           ▼
                    Extracted Text
                           │
                           ▼
                  AI Parameter Extraction
                       (Gemini)
                           │
                           ▼
                     Health Analysis
                           │
                           ▼
                        Chunking
                           │
                           ▼
                  Embedding Generation
                           │
                           ▼
                       ChromaDB
                           │
                           ▼
                     Retrieval (RAG)
                           │
                           ▼
                   Question Answering
                           │
                           ▼
                AI Response + Sources
                     + Disclaimer
                           │
                           ▼
                    Next.js Frontend
```

---

# Project Structure

```text
AI-Health-System/
│
├── .env.example
├── .gitignore
├── README.md
│
├── Health-Report-RAG/
│   ├── .env.example
│   ├── requirements.txt
│   │
│   └── app/
│       ├── main.py
│       ├── upload.py
│       ├── ask.py
│       ├── auth.py
│       ├── database.py
│       ├── supabase_client.py
│       ├── report_history.py
│       ├── ai_extractor.py
│       ├── health_extractor.py
│       ├── health_analyzer.py
│       ├── pdf_parser.py
│       ├── rag.py
│       ├── chroma_utils.py
│       └── vector_store.py
│
└── health-report-ui/
    ├── app/
    │   ├── auth/
    │   ├── chat/
    │   ├── dashboard/
    │   ├── login/
    │   ├── upload/
    │   ├── layout.tsx
    │   └── page.tsx
    │
    ├── components/
    ├── lib/
    │   └── supabase/
    ├── services/
    ├── types/
    ├── public/
    ├── package.json
    └── next.config.ts
```

---

# Installation

## Clone Repository

```bash
git clone https://github.com/ashu09774-lgtm/Health-Report-Intelligence-API-using-RAG.git

cd Health-Report-Intelligence-API-using-RAG
```

## Backend Setup

Navigate to the backend:

```bash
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

Create a `.env` file inside `Health-Report-RAG/` using `.env.example` as a reference.

Configure the required credentials, including:

* GEMINI_API_KEY
* Supabase project URL
* Supabase credentials
* Supabase Storage configuration
* Authentication configuration, if required

Use the exact variable names defined in the backend configuration.

## Run Backend Application

```bash
python -m uvicorn app.main:app --reload
```

## Frontend Setup

Open another terminal from the repository root:

```bash
cd health-report-ui
```

Install dependencies:

```bash
npm install
```

Create a `.env.local` file using the frontend environment configuration as a reference.

Configure the required Supabase URL, Supabase public key, and backend API URL using the variable names expected by the frontend.

## Run Frontend Application

```bash
npm run dev
```

## Application URLs

Frontend:

```text
http://localhost:3000
```

Backend:

```text
http://127.0.0.1:8000
```

## Swagger Documentation

```text
http://127.0.0.1:8000/docs
```

---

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
ChromaDB
```

Collection:

```text
health_reports
```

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
* Advanced citation tracking
* Production cloud deployment and scaling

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
* ChromaDB
* Sentence Transformers
* LangChain Text Splitters
* PyMuPDF
* Tesseract OCR
* PDF2Image
* PyTorch
* Supabase
* Next.js
* React.js
* TypeScript

---

# Deployment

The application can be deployed using separate frontend and backend hosting services.

* Frontend: Vercel
* Backend: Render
* Database: Supabase PostgreSQL
* PDF Storage: Supabase Storage
* Vector Database: ChromaDB

For production deployment, configure environment variables, CORS, OCR dependencies, and persistent ChromaDB storage appropriately.

---

# Disclaimer

This project is intended for educational and informational purposes only. The generated responses are AI-assisted interpretations of medical reports and should not be considered medical advice, diagnosis, or treatment recommendations. Always consult a qualified healthcare professional for medical decisions.