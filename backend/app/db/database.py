import os
from pathlib import Path

from sqlmodel import SQLModel, Session, create_engine

from sqlalchemy import inspect, text


# Locate the backend directory.
BACKEND_DIR = Path(__file__).resolve().parents[2]

# Store the SQLite database inside the backend directory.
DATABASE_PATH = Path(os.getenv("METRICLENS_DATABASE_PATH", str(BACKEND_DIR / "metriclens.db"))).resolve()

DATABASE_URL = f"sqlite:///{DATABASE_PATH.as_posix()}"

# SQLite configuration.
connect_args = {"check_same_thread": False}

# Create the database engine.
engine = create_engine(
    DATABASE_URL,
    connect_args=connect_args,
    echo=False,
)


def create_db_and_tables() -> None:
    """Create database tables and migrate existing GQM fields."""
    SQLModel.metadata.create_all(engine)
    migrate_measurement_goals()


def get_session():
    """Provide a database session and close it after use."""
    with Session(engine) as session:
        yield session

def migrate_measurement_goals() -> None:
    """Add GQM fields to an existing measurement_goals table."""

    with engine.begin() as connection:
        inspector = inspect(connection)

        if "measurement_goals" not in inspector.get_table_names():
            return

        existing_columns = {
            column["name"]
            for column in inspector.get_columns("measurement_goals")
        }

        new_columns = {
            "question": "VARCHAR(1000) NOT NULL DEFAULT ''",
            "metric_name": "VARCHAR(150) NOT NULL DEFAULT ''",
            "metric_unit": "VARCHAR(50) NOT NULL DEFAULT ''",
        }

        for column_name, column_definition in new_columns.items():
            if column_name not in existing_columns:
                connection.execute(
                    text(
                        f"ALTER TABLE measurement_goals "
                        f"ADD COLUMN {column_name} {column_definition}"
                    )
                )

