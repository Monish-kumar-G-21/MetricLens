
from datetime import datetime

from sqlmodel import SQLModel


class MeasurementGoalCreate(SQLModel):
    """Fields required to create a complete GQM measurement plan."""

    title: str
    description: str
    quality_attribute: str
    measurement_object: str
    viewpoint: str
    purpose: str
    question: str
    metric_name: str
    metric_unit: str


class MeasurementGoalRead(SQLModel):
    """Fields returned when reading a saved GQM measurement plan."""

    id: int
    title: str
    description: str
    quality_attribute: str
    measurement_object: str
    viewpoint: str
    purpose: str
    question: str
    metric_name: str
    metric_unit: str
    created_at: datetime

