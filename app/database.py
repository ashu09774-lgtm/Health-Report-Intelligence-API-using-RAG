import json
import uuid
from datetime import datetime

DB_FILE = "database/reports.json"


def load_reports():
    try:
        with open(DB_FILE, "r") as f:
            return json.load(f)
    except:
        return []


def save_reports(reports):
    with open(DB_FILE, "w") as f:
        json.dump(reports, f, indent=4)


def add_report(report_id, filename, analysis):
    reports = load_reports()

    report_data = {
    "id": str(uuid.uuid4()),
    "report_id": report_id,
    "filename": filename,
    "uploaded_at": datetime.now().isoformat(),
    "analysis": analysis
}

    reports.append(report_data)
    save_reports(reports)

    return report_data

def get_report_by_id(report_id):
    reports = load_reports()

    for report in reports:
        if report["id"] == report_id:
            return report

    return None

def get_parameters_by_report_id(report_id):

    reports = load_reports()

    for report in reports:

        if report.get("report_id") == report_id:

            return report["analysis"]["parameters"]

    return None

def delete_report(report_id):

    reports = load_reports()

    updated_reports = [
        report
        for report in reports
        if report["id"] != report_id
    ]

    if len(updated_reports) == len(reports):
        return False

    save_reports(updated_reports)

    return True