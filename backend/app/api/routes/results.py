
from fastapi import APIRouter

from app.api.routes.analysis import analysis_records
from app.api.routes.studies import study_records

router = APIRouter(
    prefix="/api/v1/results",
    tags=["Results & Statistics"],
)


@router.get("/statistics")
def get_statistics():
    analyses = analysis_records
    studies = study_records

    scores = [
        item["maintainability_score"]
        for item in analyses
        if "maintainability_score" in item
    ]

    improvements = sum(
        1 for item in studies if item.get("improved", False)
    )

    changes = [
        item["change_percent"]
        for item in studies
        if item.get("change_percent") is not None
    ]

    return {
        "total_analyses": len(analyses),
        "total_studies": len(studies),
        "improvements_observed": improvements,
        "average_maintainability_score": (
            round(sum(scores) / len(scores), 2) if scores else None
        ),
        "average_change_percent": (
            round(sum(changes) / len(changes), 2) if changes else None
        ),
        "note": (
            "Descriptive summaries of in-memory records; "
            "these are not statistical significance tests."
        ),
    }


@router.get("/analyses")
def get_analysis_results():
    return analysis_records


@router.get("/studies")
def get_study_results():
    return study_records
