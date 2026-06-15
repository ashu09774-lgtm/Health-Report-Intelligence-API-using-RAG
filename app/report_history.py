from fastapi import APIRouter, HTTPException
from app.database import (
    load_reports,
    get_report_by_id,
    get_parameters_by_report_id,
    delete_report
)

router = APIRouter()


@router.get("/reports")
def get_reports():

    reports = load_reports()

    return {
        "count": len(reports),
        "reports": reports
    }


@router.get("/reports/{report_id}")
def get_single_report(report_id: str):

    report = get_report_by_id(report_id)

    if not report:
        raise HTTPException(
            status_code=404,
            detail="Report not found"
        )

    return report


@router.get("/reports/{report_id}/parameters")
def get_report_parameters(report_id: str):

    parameters = get_parameters_by_report_id(
        report_id
    )

    if parameters is None:
        raise HTTPException(
            status_code=404,
            detail="Report not found"
        )

    return {
        "report_id": report_id,
        "parameters": parameters
    }


@router.delete("/reports/{report_id}")
def remove_report(report_id: str):

    deleted = delete_report(report_id)

    if not deleted:
        raise HTTPException(
            status_code=404,
            detail="Report not found"
        )

    return {
        "message": "Report deleted successfully"
    }