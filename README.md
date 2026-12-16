# MetricLens

**An interactive Goal–Question–Metric (GQM) software measurement and empirical study platform**

MetricLens is a seventh-semester Software Metrics course project from VIT Vellore. It connects software quality goals to measurable questions, source-code indicators, and before/after comparisons in one workspace.

Rather than treating raw metrics as proof of quality, the application helps users interpret measurements against a specific goal and makes the limits of its estimates explicit.

## What it does

- **Measurement Studio & GQM Explorer:** create and save measurement goals, questions, metrics, units and quality attributes.
- **Metric Validation:** run basic input checks and review warnings.
- **Software Analyzer:** paste a source-code snippet to estimate lines of code, non-comment/non-blank lines, functions, branching complexity and a heuristic maintainability score.
- **Empirical Study Lab:** compare baseline and post-change values, calculate percentage change and assess whether the change follows the desired direction.
- **Results & Statistics:** view descriptive summaries and analysis history.
- **Decision Intelligence:** inspect rule-based recommendations and interpretation notes.
- **Repositories & Reports:** register repository metadata, associate analyses with it, and create/export study reports and reproducibility bundles.

## Architecture

```mermaid
flowchart LR
    A[React + TypeScript workspace] -->|HTTP / JSON| B[FastAPI REST API]
    B --> C[SQLModel]
    C --> D[(SQLite: GQM goals)]
    B --> E[In-memory repository, analysis, study and report records]
    B --> F[Heuristic source metrics and before/after comparisons]
    A --> G[Browser local storage and report exports]
```

| Layer | Technologies |
| --- | --- |
| Frontend | React, TypeScript, Vite, Tailwind CSS, Lucide |
| Backend | Python, FastAPI, Pydantic, SQLModel |
| Data | SQLite, in-memory records, browser local storage |
| Tooling | npm, Git, unittest, GitHub Actions |

## Run locally

Prerequisites: Python 3.13, Node.js 24 and npm. Clone the repository, then open two terminals.

**Terminal 1 — Backend**

```bash
cd backend
python -m venv .venv
```

Activate the virtual environment on Windows PowerShell:

```powershell
.\.venv\Scripts\Activate.ps1
```

Or on macOS/Linux: `source .venv/bin/activate`.

```bash
python -m pip install -r requirements.txt
python -m uvicorn app.main:app --reload
```

A fresh SQLite database is created automatically. The API root is <http://127.0.0.1:8000>, interactive Swagger API docs are at <http://127.0.0.1:8000/docs>.

**Terminal 2 — Frontend**

```bash
cd frontend
npm ci
npm run dev
```

Open <http://localhost:5173>. The default API URL is `http://127.0.0.1:8000`; copy `.env.example` to `.env` only if the URL needs to be changed.

## Try a sample workflow

1. Define a maintainability goal, e.g. "Reduce estimated branching complexity."
2. Add a sample repository name and associate a pasted source snippet with it.
3. Analyze the snippet and review the approximate code metrics.
4. In the study lab enter an illustrative baseline of 10 and comparison value of 7, with lower preferred. The change is -30%; this is a directional observation, not a statistical significance test.
5. View results and export a report or reproducibility bundle.

### API overview

| Method | Endpoint | Purpose |
| --- | --- | --- |
| GET | /api/v1/health | API connectivity |
| GET, POST | /api/v1/goals/ | List or create GQM goals |
| GET, PUT | /api/v1/goals/{id} | Read or update a goal |
| GET, POST | /api/v1/repositories | List or register metadata |
| POST | /api/v1/validation/check | Basic metric checks |
| GET, POST | /api/v1/analyses | List or run source analysis |
| GET, POST | /api/v1/studies | List or create a comparison |
| GET | /api/v1/results/statistics | Descriptive summaries |
| GET, POST | /api/v1/reports | List or create report records |

## Tests and project structure

```text
MetricLens/
├── frontend/            React workspace, configuration and static assets
├── backend/
│   ├── app/api/routes/  API endpoints
│   ├── app/db/          SQLModel and SQLite setup
│   ├── app/schemas/     Measurement goal schemas
│   ├── app/main.py      Full FastAPI application
│   ├── main.py          Compatibility entry point
│   └── tests/          API smoke tests
└── .github/workflows/   CI checks
```

Run backend smoke tests from `backend/` using `python -m unittest discover -s tests -v`. Run `npm run build` from `frontend/` to check types and build the UI. CI is configured to run both.

## Scope and limitations

This is an educational prototype, developed with AI-assisted implementation, not an enterprise-grade static analysis service.

- Only GQM goals are persisted in SQLite. The other API records are in memory and are reset on server restart; some UI records are also kept in browser local storage.
- Analysis uses text/regular-expression heuristics. Complexity is a proxy and the maintainability score is custom, not a standardized index or compiler-grade measurement.
- Repository registration is metadata only; the system does **not** automatically clone or scan a complete GitHub repository.
- Empirical comparisons are descriptive and cannot establish statistical significance or causality.
- The app is intended for local demonstration, without production authentication or multi-user isolation.

## Academic team

Integrated M.Tech Software Engineering, VIT Vellore — Software Metrics, October 2026.

Monish Kumar G, Yukesh S, Mukesh Kumar B and Teena C.

Portfolio cleanup adds reproducible setup instructions, API smoke tests and CI while preserving the submitted application's core functionality.
