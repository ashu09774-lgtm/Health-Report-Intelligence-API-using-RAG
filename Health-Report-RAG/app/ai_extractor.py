import json
import os
import google.generativeai as genai

genai.configure(
    api_key=os.getenv("GEMINI_API_KEY")
)

model = genai.GenerativeModel("gemini-2.5-flash")


def extract_health_parameters_ai(report_text):

    prompt = f"""
You are an expert medical report parser and clinical analyst.

Extract ALL health parameters from the report AND enrich them using
established medical knowledge.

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
      "status": "normal",
      "is_clinical": true,
      "range_source": "report"
    }}
  ],
  "abnormal_parameters": [],
  "ai_summary": "",
  "recommendations": []
}}

Rules:

1. Extract every laboratory parameter found (name, value, unit).

2. reference_range:
   - If the report prints a reference range, use it exactly and set
     "range_source": "report".
   - If the report does NOT print a range but the parameter is a standard
     clinical test, fill the TYPICAL adult reference range from medical
     knowledge, adjusted for the patient's age and gender when relevant,
     and set "range_source": "estimated".
   - If no meaningful range exists, use null and set "range_source": "none".

3. status: compare the value against the reference_range and set one of:
   - "low"      (below range)
   - "normal"   (within range)
   - "high"     (above range)
   - "unknown"  (cannot be determined)

4. is_clinical: true for real diagnostic tests that a patient/doctor would
   interpret (e.g. Hemoglobin, Glucose, Cholesterol, LDL, HDL, Creatinine,
   TSH, ratios like CHOL/HDL and LDL/HDL, etc.).
   Set is_clinical: false for non-diagnostic instrument / technical readings
   such as HPLC chromatogram peaks, retention times and peak areas
   (parameters ending in "-AREA" or "-TIME", "TOTAL-AREA", "P3-AREA",
   "A0-TIME", window/peak identifiers, etc.). For these, use
   "range_source": "none" and "status": "unknown".

5. Put every parameter whose status is "high" or "low" AND is_clinical is true
   into "abnormal_parameters" as well (same object shape).

6. ai_summary: write 2-4 plain-language sentences summarizing the overall
   health picture and the main abnormal findings. No diagnosis.

7. recommendations: 3-6 short, general, non-prescriptive lifestyle or
   follow-up suggestions based on the abnormal findings.

8. Return only valid JSON. No markdown. No explanations.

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