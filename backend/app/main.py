from pathlib import Path

from fastapi import FastAPI
from fastapi.responses import HTMLResponse
from fastapi.staticfiles import StaticFiles

from app.api.routes import router as api_router
from app.core.config import settings


app = FastAPI(title="Resume Template Service")

app.include_router(api_router)


@app.get("/ping")
async def ping() -> dict[str, str]:
    return {"status": "ok"}


frontend_build_path = Path(__file__).resolve().parent.parent / "frontend" / "dist"

if frontend_build_path.exists():
    app.mount("/", StaticFiles(directory=frontend_build_path, html=True), name="frontend")
else:

    @app.get("/", response_class=HTMLResponse)
    async def frontend_placeholder() -> HTMLResponse:
        return HTMLResponse(
            """
            <html>
              <head><title>Frontend not built</title></head>
              <body>
                <h1>Frontend build not found</h1>
                <p>Run <code>npm install</code> and <code>npm run build</code> inside <code>backend/frontend</code>.</p>
              </body>
            </html>
            """
        )


@app.get("/ping")
async def ping() -> dict[str, str]:
    return {"status": "ok"}


