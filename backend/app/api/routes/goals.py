from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException, status
from sqlmodel import Session, select

from app.db.database import get_session
from app.db.models import MeasurementGoal
from app.schemas.goals import (
    MeasurementGoalCreate,
    MeasurementGoalRead,
)

router = APIRouter(
    prefix="/api/v1/goals",
    tags=["Measurement Goals"],
)

SessionDep = Annotated[Session, Depends(get_session)]


@router.post(
    "/",
    response_model=MeasurementGoalRead,
    status_code=status.HTTP_201_CREATED,
)
def create_goal(
    goal_data: MeasurementGoalCreate,
    session: SessionDep,
):
    """Create and save a new measurement goal."""

    goal = MeasurementGoal.model_validate(goal_data)

    session.add(goal)
    session.commit()
    session.refresh(goal)

    return goal


@router.get(
    "/",
    response_model=list[MeasurementGoalRead],
)
def list_goals(session: SessionDep):
    """Retrieve all saved measurement goals."""

    statement = select(MeasurementGoal).order_by(
        MeasurementGoal.created_at.desc()
    )

    return session.exec(statement).all()


@router.get(
    "/{goal_id}",
    response_model=MeasurementGoalRead,
)
def get_goal(goal_id: int, session: SessionDep):
    """Retrieve a measurement goal by its ID."""

    goal = session.get(MeasurementGoal, goal_id)

    if goal is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Measurement goal not found",
        )

    return goal

@router.put("/{goal_id}", response_model=MeasurementGoalRead)
def update_goal(
    goal_id: int,
    goal_data: MeasurementGoalCreate,
    session: SessionDep,
):
    """Update an existing measurement goal."""
    goal = session.get(MeasurementGoal, goal_id)

    if goal is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Measurement goal not found",
        )

    goal.title = goal_data.title
    goal.description = goal_data.description
    goal.quality_attribute = goal_data.quality_attribute
    goal.measurement_object = goal_data.measurement_object
    goal.viewpoint = goal_data.viewpoint
    goal.purpose = goal_data.purpose
    goal.question = goal_data.question
    goal.metric_name = goal_data.metric_name
    goal.metric_unit = goal_data.metric_unit

    session.add(goal)
    session.commit()
    session.refresh(goal)

    return goal

