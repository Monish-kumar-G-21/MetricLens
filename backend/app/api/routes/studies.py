
from datetime import datetime, timezone
from typing import Annotated
from uuid import uuid4

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field
from sqlmodel import Session

from app.db.database import get_session

router = APIRouter(
    prefix="/api/v1/studies",
    tags=["Empirical Studies"],
)

SessionDep = Annotated[Session, Depends(get_session)]


class StudyRequest(BaseModel):
    name: str = Field(min_length=1, max_length=200)
    metric: str = Field(min_length=1, max_length=150)
    before: float
    after: float
    direction: str = "lower"
    hypothesis: str = ""
    repository_name: str = ""


# Temporary in-memory storage. Records reset when the backend restarts.
study_records: list[dict] = []


@router.post("")
def create_study(data: StudyRequest):
    direction = data.direction.lower().strip()

    if direction not in {"lower", "higher"}:
        raise HTTPException(
            status_code=422,
            detail="Direction must be 'lower' or 'higher'.",
        )

    change = (
        ((data.after - data.before) / abs(data.before)) * 100
        if data.before != 0
        else None
    )

    improved = (
        data.after < data.before
        if direction == "lower"
        else data.after > data.before
    )

    record = {
        "id": str(uuid4()),
        "name": data.name,
        "metric": data.metric,
        "before": data.before,
        "after": data.after,
        "change_percent": round(change, 2) if change is not None else None,
        "direction": direction,
        "improved": improved,
        "conclusion": (
            "Observed change aligns with the expected direction."
            if improved
            else "Observed change does not align with the expected direction."
        ),
        "hypothesis": data.hypothesis,
        "repository_name": data.repository_name,
        "created_at": datetime.now(timezone.utc).isoformat(),
    }

    study_records.insert(0, record)
    del study_records[100:]

    return record


@router.get("")
def list_studies():
    return study_records


@router.get("/{study_id}")
def get_study(study_id: str):
    record = next(
        (item for item in study_records if item["id"] == study_id),
        None,
    )

    if record is None:
        raise HTTPException(status_code=404, detail="Study not found")

    return record


@router.delete("/{study_id}")
def delete_study(study_id: str):
    for index, item in enumerate(study_records):
        if item["id"] == study_id:
            del study_records[index]
            return {"message": "Study deleted", "id": study_id}

    raise HTTPException(status_code=404, detail="Study not found")
