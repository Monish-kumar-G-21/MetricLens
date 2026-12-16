from datetime import datetime, timezone
from uuid import uuid4

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field

router = APIRouter(
prefix="/api/v1/reports",
tags=["Reports"],
)

class ReportRequest(BaseModel):
    title: str = Field(min_length=1, max_length=200)
    summary: str = ""
    findings: list[str] = Field(default_factory=list)
    recommendations: list[str] = Field(default_factory=list)

reports: list[dict] = []

@router.post("")
def create_report(data: ReportRequest):
    title = data.title.strip()

    if not title:
        raise HTTPException(
            status_code=400,
            detail="Report title is required.",
        )

    report = {
        "id": str(uuid4()),
        "title": title,
        "summary": data.summary,
        "findings": data.findings,
        "recommendations": data.recommendations,
        "created_at": datetime.now(timezone.utc).isoformat(),
    }

    reports.insert(0, report)
    del reports[100:]

    return report


@router.get("")
def list_reports():
    return reports

@router.get("/{report_id}")
def get_report(report_id: str):
    report = next(
        (item for item in reports if item["id"] == report_id),
        None,
    )

    if report is None:
        raise HTTPException(
            status_code=404,
            detail="Report not found.",
        )
    return report


@router.delete("/{report_id}")
def delete_report(report_id: str):
    for index, report in enumerate(reports):
        if report["id"] == report_id:
            del reports[index]
            return {
            "message": "Report deleted successfully.",
            "id": report_id,
            }

    raise HTTPException(
        status_code=404,
        detail="Report not found.",
    )

