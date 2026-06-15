import json
import os
import google.generativeai as genai

genai.configure(
    api_key=os.getenv("GEMINI_API_KEY")
)

model = genai.GenerativeModel("gemini-2.5-flash")


def extract_health_parameters_ai(report_text):

    prompt = f"""
You are an expert medical report parser.

Extract ALL health parameters from the report.

Return ONLY valid JSON.

Structure:

{{
  "patient_info": {{
    "name": null,
    "age": null,
    "gender": null,
    "report_date": null
  }},
  "parameters": [
    {{
      "parameter": "Hemoglobin",
      "value": "13.2",
      "unit": "g/dL",
      "reference_range": "13.0 - 17.0",
      "status": "normal"
    }}
  ],
  "abnormal_parameters": [],
  "ai_summary": "",
  "recommendations": []
}}

Rules:

1. Extract every laboratory parameter found.
2. Extract value.
3. Extract unit if available.
4. Extract reference range if available.
5. Determine status:
   - low
   - normal
   - high
   - unknown
6. Include all detected parameters inside "parameters".
7. Return only valid JSON.
8. No markdown.
9. No explanations.

Medical Report:

{report_text}
"""

    response = model.generate_content(prompt)

    cleaned = (
        response.text
        .replace("```json", "")
        .replace("```", "")
        .strip()
    )

    try:
        return json.loads(cleaned)

    except Exception as e:
        print("JSON Parsing Error:", e)

        return {
            "error": str(e),
            "raw_response": response.text
        }