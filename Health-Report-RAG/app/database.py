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


def add_report(report_id, filename, analysis, user_id, storage_path=None):
    reports = load_reports()

    report_data = {
    "id": str(uuid.uuid4()),
    "report_id": report_id,
    "user_id": user_id,
    "filename": filename,
    "storage_path": storage_path,
    "uploaded_at": datetime.now().isoformat(),
    "analysis": analysis
}

    reports.append(report_data)
    save_reports(reports)

    return report_data


def load_reports_for_user(user_id):
    """Return only the reports that belong to the given user."""

    return [
        report
        for report in load_reports()
        if report.get("user_id") == user_id
    ]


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


def user_owns_report(user_id, report_id):
    """True if `report_id` belongs to `user_id`."""

    for report in load_reports():
        if report.get("report_id") == report_id:
            return report.get("user_id") == user_id

    return False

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


def delete_reports_for_user(user_id):
    """
    Remove all of a user's reports from the DB.

    Returns a list of dicts, one per deleted report, each with its `report_id`
    and `storage_path`, so the caller can also delete the stored PDF in
    Supabase Storage and the Chroma Cloud chunks tied to each one.
    """

    reports = load_reports()

    deleted = [
        {
            "report_id": report.get("report_id"),
            "storage_path": report.get("storage_path"),
        }
        for report in reports
        if report.get("user_id") == user_id
    ]

    if not deleted:
        return []

    remaining = [
        report
        for report in reports
        if report.get("user_id") != user_id
    ]

    save_reports(remaining)

    return deleted
