from fastapi import APIRouter, HTTPException, Depends
from app.database import (
    load_reports_for_user,
    get_report_by_id,
    get_parameters_by_report_id,
    user_owns_report,
    delete_report
)
from app.upload import _cleanup_report
from app.auth import get_current_user_id

router = APIRouter()


@router.get("/reports")
def get_reports(user_id: str = Depends(get_current_user_id)):

    reports = load_reports_for_user(user_id)

    return {
        "count": len(reports),
        "reports": reports
    }


@router.get("/reports/{report_id}")
def get_single_report(
    report_id: str,
    user_id: str = Depends(get_current_user_id),
):

    report = get_report_by_id(report_id)

    if not report or report.get("user_id") != user_id:
        raise HTTPException(
            status_code=404,
            detail="Report not found"
        )

    return report


@router.get("/reports/{report_id}/parameters")
def get_report_parameters(
    report_id: str,
    user_id: str = Depends(get_current_user_id),
):

    if not user_owns_report(user_id, report_id):
        raise HTTPException(
            status_code=404,
            detail="Report not found"
        )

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
def remove_report(
    report_id: str,
    user_id: str = Depends(get_current_user_id),
):

    # `report_id` here is the history entry id (the `id` field).
    report = get_report_by_id(report_id)

    if not report or report.get("user_id") != user_id:
        raise HTTPException(
            status_code=404,
            detail="Report not found"
        )

    deleted = delete_report(report_id)

    if not deleted:
        raise HTTPException(
            status_code=404,
            detail="Report not found"
        )

    # Also delete the stored PDF (Supabase Storage) and the vector chunks
    # (Chroma Cloud) for this report.
    _cleanup_report(
        report.get("report_id"),
        report.get("storage_path"),
    )

    return {
        "message": "Report deleted successfully"
    }
