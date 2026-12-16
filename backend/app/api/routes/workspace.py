
from datetime import datetime, timezone
from typing import Annotated

from fastapi import APIRouter, Depends
from pydantic import BaseModel, Field
from sqlmodel import Session

from app.db.database import get_session

router = APIRouter(
    prefix="/api/v1",
    tags=["Workspace"],
)

SessionDep = Annotated[Session, Depends(get_session)]


class RepositoryRequest(BaseModel):
    name: str = Field(min_length=1, max_length=200)
    url: str = ""
    description: str = ""


class ValidationRequest(BaseModel):
    metric_name: str = Field(min_length=1, max_length=150)
    metric_value: float
    expected_direction: str = "lower"
    description: str = ""


# Temporary in-memory records. These are not database-persistent.
repositories: list[dict] = []


@router.get("/repositories")
def list_repositories():
    return repositories


@router.post("/repositories")
def add_repository(data: RepositoryRequest):
    name = data.name.strip()

    if not name:
        from fastapi import HTTPException
        raise HTTPException(status_code=400, detail="Repository name is required.")

    existing = next(
        (item for item in repositories if item["name"].lower() == name.lower()),
        None,
    )

    if existing:
        return existing

    repository = {
        "id": len(repositories) + 1,
        "name": name,
        "url": data.url.strip(),
        "description": data.description.strip(),
        "created_at": datetime.now(timezone.utc).isoformat(),
    }
    repositories.append(repository)
    return repository


@router.post("/validation/check")
def validate_metric(data: ValidationRequest):
    direction = data.expected_direction.lower().strip()

    if direction not in {"lower", "higher", "target"}:
        direction = "lower"

    warnings = []

    if data.metric_value < 0:
        warnings.append("The metric value is negative; verify the measurement.")

    if not data.metric_name.strip():
        warnings.append("A metric name is required.")

    return {
        "valid": not warnings,
        "metric_name": data.metric_name,
        "metric_value": data.metric_value,
        "expected_direction": direction,
        "warnings": warnings,
        "message": (
            "Basic checks passed."
            if not warnings
            else "Review the warnings before accepting this measurement."
        ),
        "note": (
            "This endpoint performs basic input checks, not full "
            "measurement-theory validation."
        ),
    }

