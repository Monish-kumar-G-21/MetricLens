
from datetime import datetime, timezone
from typing import Annotated
from uuid import uuid4

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field
from sqlmodel import Session

from app.db.database import get_session

router = APIRouter(
    prefix="/api/v1/analyses",
    tags=["Software Analysis"],
)

SessionDep = Annotated[Session, Depends(get_session)]


class AnalysisRequest(BaseModel):
    source_code: str = Field(min_length=1)
    repository_name: str = "Unassigned"
    language: str = "python"


def analyze_source(source: str) -> dict:
    lines = source.splitlines()
    loc = len(lines)
    blank_lines = sum(not line.strip() for line in lines)
    comment_lines = sum(
        line.lstrip().startswith(("#", "//", "/*", "*"))
        for line in lines
    )
    nloc = loc - blank_lines - comment_lines

    import re

    functions = len(
        re.findall(r"\bdef\s+\w+|\bfunction\s+\w+|\b\w+\s*=\s*\([^)]*\)\s*=>", source)
    )

    decisions = len(
        re.findall(
            r"\b(if|elif|for|while|except|case|catch)\b|&&|\|\||\?",
            source,
        )
    )
    complexity = decisions + 1

    score = max(0, min(100, round(100 - complexity * 3 - max(0, nloc - 100) * 0.1)))

    return {
        "loc": loc,
        "blank_lines": blank_lines,
        "comment_lines": comment_lines,
        "nloc": nloc,
        "functions": functions,
        "cyclomatic_complexity": complexity,
        "maintainability_score": score,
        "insights": [
            "Metrics are heuristic estimates, not compiler-grade measurements.",
            (
                "Review complex branching."
                if complexity > 10
                else "Estimated branching complexity is relatively low."
            ),
        ],
    }


# Temporary in-memory storage. Results reset when the backend restarts.
analysis_records: list[dict] = []


@router.post("")
def create_analysis(data: AnalysisRequest):
    result = analyze_source(data.source_code)

    record = {
        "id": str(uuid4()),
        "repository_name": data.repository_name,
        "language": data.language,
        "created_at": datetime.now(timezone.utc).isoformat(),
        **result,
    }

    analysis_records.insert(0, record)
    del analysis_records[100:]

    return record


@router.get("")
def list_analyses():
    return analysis_records


@router.get("/{analysis_id}")
def get_analysis(analysis_id: str):
    record = next(
        (item for item in analysis_records if item["id"] == analysis_id),
        None,
    )

    if record is None:
        raise HTTPException(status_code=404, detail="Analysis not found")

    return record


@router.get("/{analysis_id}/observations")
def get_analysis_observations(analysis_id: str):
    record = next(
        (item for item in analysis_records if item["id"] == analysis_id),
        None,
    )

    if record is None:
        raise HTTPException(status_code=404, detail="Analysis not found")

    return {
        "analysis_id": analysis_id,
        "observations": record["insights"],
    }


@router.get("/{analysis_id}/statistics")
def get_analysis_statistics(analysis_id: str):
    record = next(
        (item for item in analysis_records if item["id"] == analysis_id),
        None,
    )

    if record is None:
        raise HTTPException(status_code=404, detail="Analysis not found")

    return {
        "analysis_id": analysis_id,
        "loc": record["loc"],
        "nloc": record["nloc"],
        "complexity": record["cyclomatic_complexity"],
        "functions": record["functions"],
        "maintainability_score": record["maintainability_score"],
    }

