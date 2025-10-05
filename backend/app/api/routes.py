from __future__ import annotations

from datetime import datetime, timezone
from pathlib import Path
from typing import Any

from fastapi import APIRouter, Depends, File, HTTPException, UploadFile, status
from fastapi.responses import JSONResponse, Response

from app.core.config import settings
from app.schemas.template import ExportRequest, PreviewRequest
from app.services.template_service import (
    JsonValidationError,
    PdfGenerationError,
    RenderResult,
    TemplateError,
    TemplateNotFoundError,
    TemplateService,
    TemplateValidationError,
)
from app.utils.event_logger import event_logger
from pydantic import BaseModel


class DebugLogRequest(BaseModel):
    source: str
    action: str
    detail: dict[str, Any] | None = None


def get_template_service() -> TemplateService:
    base_path = Path(settings.templates_path)
    return TemplateService(base_path)


router = APIRouter(prefix="/api")


@router.get("/health")
async def health() -> dict[str, str]:
    return {"status": "healthy"}


@router.post("/template", status_code=status.HTTP_201_CREATED)
async def upload_template(
    file: UploadFile,
    service: TemplateService = Depends(get_template_service),
) -> dict[str, str]:
    if file.content_type not in {
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
    }:
        raise HTTPException(status_code=400, detail="Ожидается .docx")

    data = await file.read()
    try:
        template_id = service.save_template(file.filename, data)
    except TemplateValidationError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc

    event_logger.log("api", "upload_template", {"filename": file.filename})
    return {"templateFileId": template_id}


@router.post("/preview")
async def preview(
    payload: PreviewRequest,
    service: TemplateService = Depends(get_template_service),
) -> JSONResponse:
    try:
        template_bytes = service.load_template_bytes(payload.template_file_id)
    except TemplateNotFoundError as exc:
        raise HTTPException(status_code=404, detail=str(exc)) from exc
    except TemplateValidationError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc

    try:
        context = service.parse_context(payload.json_text)
    except JsonValidationError as exc:
        detail: dict[str, Any] = {"message": str(exc)}
        if exc.line is not None and exc.column is not None:
            detail["line"] = exc.line
            detail["column"] = exc.column
        raise HTTPException(status_code=400, detail=detail) from exc

    render_result = service.render(template_bytes, context)
    html_preview = service.to_html(render_result.docx_bytes)

    response_payload = {
        "htmlPreview": html_preview,
        "stats": {
            "total": render_result.stats.total_placeholders,
            "replaced": render_result.stats.replaced,
            "skipped": render_result.stats.skipped,
        },
        "unresolvedPlaceholders": render_result.stats.unresolved,
    }
    event_logger.log("api", "preview", {
        "templateFileId": payload.template_file_id,
        "stats": response_payload["stats"],
        "unresolved": response_payload["unresolvedPlaceholders"],
    })
    return JSONResponse(response_payload)


def _process_export(
    payload: ExportRequest,
    service: TemplateService,
) -> RenderResult:
    try:
        template_bytes = service.load_template_bytes(payload.template_file_id)
    except TemplateNotFoundError as exc:
        raise HTTPException(status_code=404, detail=str(exc)) from exc
    except TemplateValidationError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc

    try:
        context = service.parse_context(payload.json_text)
    except JsonValidationError as exc:
        detail: dict[str, Any] = {"message": str(exc)}
        if exc.line is not None and exc.column is not None:
            detail["line"] = exc.line
            detail["column"] = exc.column
        raise HTTPException(status_code=400, detail=detail) from exc

    return service.render(template_bytes, context)


@router.post("/export/docx")
async def export_docx(
    payload: ExportRequest,
    service: TemplateService = Depends(get_template_service),
) -> Response:
    result = _process_export(payload, service)
    headers = {"Content-Disposition": "attachment; filename=export.docx"}
    event_logger.log("api", "export_docx", {"templateFileId": payload.template_file_id})
    return Response(
        content=result.docx_bytes,
        media_type="application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        headers=headers,
    )


@router.post("/export/pdf")
async def export_pdf(
    payload: ExportRequest,
    service: TemplateService = Depends(get_template_service),
) -> Response:
    result = _process_export(payload, service)
    try:
        pdf_bytes = service.to_pdf(result.docx_bytes)
    except PdfGenerationError as exc:
        raise HTTPException(status_code=500, detail=str(exc)) from exc

    headers = {"Content-Disposition": "attachment; filename=export.pdf"}
    event_logger.log("api", "export_pdf", {"templateFileId": payload.template_file_id})
    return Response(content=pdf_bytes, media_type="application/pdf", headers=headers)


@router.get("/debug")
async def debug_logs() -> list[dict[str, Any]]:
    logs: list[dict[str, Any]] = []
    for entry in event_logger.dump():
        logs.append(
            {
                "timestamp": datetime.fromtimestamp(entry.timestamp, tz=timezone.utc)
                .isoformat()
                .replace("+00:00", "Z"),
                "source": entry.source,
                "action": entry.action,
                "detail": entry.detail,
            }
        )
    return logs


@router.post("/debug/log")
async def debug_log(request: DebugLogRequest) -> dict[str, str]:
    event_logger.log(request.source, request.action, request.detail or {})
    return {"status": "logged"}


@router.post("/debug/clear")
async def debug_clear() -> dict[str, str]:
    event_logger.clear()
    return {"status": "cleared"}


