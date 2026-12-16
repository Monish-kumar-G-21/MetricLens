from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.routes.goals import router as goals_router
from app.api.routes.workspace import router as workspace_router
from app.api.routes.analysis import router as analysis_router
from app.api.routes.studies import router as studies_router
from app.api.routes.results import router as results_router
from app.api.routes.reports import router as reports_router

from app.db.database import create_db_and_tables


@asynccontextmanager
async def lifespan(app: FastAPI):
    create_db_and_tables()
    yield


app = FastAPI(
    title="MetricLens API",
    description="An Explainable GQM-Based Software Measurement & Empirical Investigation Platform",
    version="1.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/")
def home():
    return {
        "message": "Welcome to MetricLens!",
        "description": "Software Measurement and Empirical Investigation Platform",
        "status": "running",
    }


@app.get("/api/v1/health")
def health_check():
    return {
        "status": "ok",
        "application": "MetricLens",
        "api_version": "v1",
    }


app.include_router(goals_router)
app.include_router(workspace_router)
app.include_router(analysis_router)
app.include_router(studies_router)
app.include_router(results_router)
app.include_router(reports_router)
