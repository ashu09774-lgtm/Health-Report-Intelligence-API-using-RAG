import re

import re

def extract_health_parameters(text):
    data = {}

    patterns = {
        "Hemoglobin": r"HAEMOGLOBIN\s+(\d+\.?\d*)",
        "WBC": r"(?:TOTAL\s+)?WBC\s+COUNT\s+(\d+\.?\d*)",
        "Neutrophils": r"(\d+)\s*%\s*40\.00\s*-\s*70\.00",
        "Lymphocytes": r"(\d+)\s*%\s*20\.00\s*-\s*45\.00",
        "Eosinophils": r"(\d+)\s*%\s*1\.00\s*-\s*6\.00",
        "Monocytes": r"(\d+)\s*%\s*1\.00\s*-\s*8\.00",
        "Basophils": r"(\d+)\s*%\s*0\.00\s*-\s*1\.00",
        "Platelets": r"(\d+\.\d+)\s*X10",
        "RBC": r"(\d+\.\d+)\s*mill/cumm",
        "Hematocrit": r"(\d+\.\d+)\s*%\s*37\.00\s*-\s*47\.00",
        "MCV": r"(\d+\.\d+)\s*fl"
    }

    for key, pattern in patterns.items():
        match = re.search(pattern, text, re.IGNORECASE)
        if match:
            data[key] = match.group(1)

    return data