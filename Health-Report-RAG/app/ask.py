from fastapi import APIRouter, HTTPException, Depends
from pydantic import BaseModel
from dotenv import load_dotenv
from app.chroma_utils import retrieve_chunks
from app.database import user_owns_report
from app.auth import get_current_user_id
import google.generativeai as genai
import os

load_dotenv()

router = APIRouter()

genai.configure(
    api_key=os.getenv("GEMINI_API_KEY")
)

model = genai.GenerativeModel(
    "gemini-2.5-flash"
)


class AskRequest(BaseModel):
    report_id: str
    question: str


def generate_answer(question, chunks):

    context = "\n\n".join(chunks)

    prompt = f"""
    You are an AI Medical Report Assistant.

    Analyze the uploaded medical report first.

    Use:
    1. Report findings
    2. Abnormal parameters
    3. Medical knowledge
    4. Retrieved report context

    Rules:

    - Always use report findings as the primary source.
    - Explain results in simple language.
    - If the report does not directly answer the question,
      use medical knowledge to provide a possible explanation.
    - Clearly mention when something is a possibility and not a confirmed diagnosis.
    - Never provide a definitive diagnosis.
    - Never claim a patient has a disease.
    - Use phrases such as:
      "may indicate"
      "could be associated with"
      "requires medical evaluation"
    - If asked whether the patient has a disease,
      explain that only a qualified doctor can diagnose it.
    - Mention relevant abnormal values whenever possible.

    Report Context:
    {context}

    Patient Question:
    {question}

    Provide the response in this format:

    Answer:
    ...

    Medical Explanation:
    ...

    Relevant Findings:
    ...

    Disclaimer:
    This is an AI-generated explanation and not a medical diagnosis.
    Please consult a qualified healthcare professional.
    """

    try:

        response = model.generate_content(
            prompt
        )

        return response.text

    except Exception:
        raise HTTPException(
            status_code=500,
            detail="LLM service temporarily unavailable"
        )


@router.post("/ask-report")
async def ask_report(
    data: AskRequest,
    user_id: str = Depends(get_current_user_id),
):

    if not data.question.strip():
        raise HTTPException(
            status_code=400,
            detail="Question cannot be empty"
        )

    # Only let a user ask about their own report.
    if not user_owns_report(user_id, data.report_id):
        raise HTTPException(
            status_code=404,
            detail="No relevant report data found"
        )

    try:

        chunks = retrieve_chunks(
            report_id=data.report_id,
            question=data.question
        )
        

    except Exception:
        raise HTTPException(
            status_code=500,
            detail="Vector database retrieval failed"
        )

    if not chunks:
        raise HTTPException(
            status_code=404,
            detail="No relevant report data found"
        )

    sources = []

    for idx, chunk in enumerate(
        chunks,
        start=1
    ):
        sources.append(
            {
                "chunk_id": f"chunk_{idx}",
                "text": chunk
            }
        )

    answer = generate_answer(
        data.question,
        chunks
    )

    return {
        "answer": answer,
        "sources": sources,
        "disclaimer": (
            "This is an AI-generated explanation based on the uploaded "
            "report and should not be treated as medical advice. "
            "Please consult a qualified doctor for diagnosis or treatment. "
            "Only a healthcare professional can provide a confirmed diagnosis."
        )
    }