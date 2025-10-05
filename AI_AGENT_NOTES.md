# AI Agent Notes

## Overview

Project: Resume template generator and renderer.

Structure:
- `backend/` – FastAPI service (Python 3.11). Main modules:
  - `app/main.py` – FastAPI app; auto-serves built frontend from `backend/frontend/dist` if present.
  - `app/api/routes.py` – REST API endpoints.
  - `app/services/template_service.py` – core logic: template storage, JSON parsing, docx rendering, PDF export.
  - `app/utils/mustache_renderer.py` – custom Mustache/Jinja-like renderer operating on docx XML.
  - `app/utils/event_logger.py` – simple in-memory event log used by debug endpoints.
- `backend/frontend/` – colocated Vite+React TypeScript SPA bundled with backend.
- `frontend/` – separate Vite+React project (original workspace version). Keep in sync with backend/frontend when possible.
- `storage/templates/` – default template storage; includes `resume_template_times.docx` generator output.
- `scripts/` – utilities, e.g., `generate_resume_template.py` builds the docx template.

Key dependencies:
- Backend: FastAPI, pydantic/pydantic-settings, docxtpl (not currently used in rendering but installed), mammoth (HTML preview), docx2pdf (PDF export), custom renderer.
- Frontend: React 18 + MUI v6, axios, react-dropzone, TypeScript.

## Backend APIs

- `POST /api/template` – upload .docx template;
  - stores file under `storage/templates/<uuid>.docx`.
  - logs via event_logger.
- `POST /api/preview` – accepts `templateFileId`, `jsonText`; returns HTML preview and stats.
- `POST /api/export/docx` / `POST /api/export/pdf` – return generated file.
- Debug endpoints:
  - `GET /api/debug` – fetch log entries.
  - `POST /api/debug/log` – append custom log entry.
  - `POST /api/debug/clear` – clear log buffer.

Service logic notes:
- `TemplateService.save_template` checks extension `.docx`, file size ≤2 MB.
- `parse_context` JSON loads text, expects top-level dict; cleans contact fields (plain email/URLs) and builds derived `GitHubLine`.
- Rendering: `render_docx_template` uses Mustache-like syntax, loops, respects skip rules; also strips empty paragraphs.
- PDF export: docx2pdf requires MS Word; errors returned as 500 with message.

## Frontend (backend/frontend)

- Vite project compiled for production; output served by backend.
- `src/App.tsx` states:
  - `templateId`, JSON editor content, preview data, stats, debug logs.
- Buttons: Generate preview, download docx/pdf, Debug log panel (fetch+clear) in same header stack.
- Components:
  - `TemplateDropzone` – file drag-and-drop for .docx (react-dropzone).
  - `JsonEditor` – multiline editor with upload .json.
  - `PreviewPane` – shows Mammoth HTML + unresolved placeholders.
  - `StatsPanel` – totals and chip list for unresolved fields.
  - `DebugDrawer` – right-side drawer listing debug entries.
- API wrapper `src/api.ts` defines axios instance and debug calls.

Build commands: `cd backend/frontend && npm install && npm run build`. Root frontend has similar setup (`frontend/`).

## Template generation

- Run `python scripts/generate_resume_template.py` (with .venv active) to regenerate Times New Roman docx at `storage/templates/resume_template_times.docx`.
- Script ensures GitHub info optional, summary/experience justified, consistent bullet formatting.

## Debug tooling

- Event logger collects API invocations for debugging (e.g., double template upload issue).
- Frontend Debug drawer fetches from `/api/debug` and allows clearing (`/api/debug/clear`).

## Known behaviors

- PDF export requires Windows/macOS host with Word (docx2pdf). Provide fallback messaging if unavailable.
- HTML preview from Mammoth may require additional CSS to mimic Word styling.
- Mustache renderer leaves template text intact if JSON missing keys or values empty (per business rules).

