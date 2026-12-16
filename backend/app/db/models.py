
from datetime import datetime, timezone

from sqlmodel import Field, SQLModel


class MeasurementGoal(SQLModel, table=True):
    """Database model representing a complete GQM measurement plan."""

    __tablename__ = "measurement_goals"

    id: int | None = Field(default=None, primary_key=True)

    title: str = Field(
        min_length=3,
        max_length=150,
        index=True,
    )

    description: str = Field(
        min_length=10,
        max_length=2000,
    )

    quality_attribute: str = Field(
        max_length=100,
        index=True,
    )

    measurement_object: str = Field(max_length=200)

    viewpoint: str = Field(max_length=200)

    purpose: str = Field(max_length=100)

    question: str = Field(
        min_length=5,
        max_length=1000,
    )

    metric_name: str = Field(
        min_length=2,
        max_length=150,
    )

    metric_unit: str = Field(
        min_length=1,
        max_length=50,
    )

    created_at: datetime = Field(
        default_factory=lambda: datetime.now(timezone.utc),
        nullable=False,
    )

