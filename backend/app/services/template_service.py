from __future__ import annotations

import json
import re
from dataclasses import dataclass
from io import BytesIO
from json import JSONDecodeError
from pathlib import Path
from tempfile import TemporaryDirectory
from typing import Any
from uuid import uuid4

import mammoth

from app.utils.mustache_renderer import render_docx_template


def _clean_contact(value: str) -> str:
    cleaned = value.replace("\n", " ").strip()
    markdown_match = re.match(r"\[([^\]]+)\]\(([^)]+)\)", cleaned)
    if markdown_match:
        text, url = markdown_match.groups()
        if url.startswith("mailto:"):
            return text.strip()
        return url.strip()
    return cleaned


def _normalize_contacts(data: dict[str, Any]) -> None:
    for key in ("Email", "LinkedIn", "GitHub"):
        value = data.get(key)
        if isinstance(value, str):
            cleaned = _clean_contact(value)
            if cleaned:
                data[key] = cleaned
            else:
                data[key] = ""

    github_value = data.get("GitHub")
    data["GitHubLine"] = f"GitHub: {github_value}" if github_value else ""


MAX_TEMPLATE_SIZE_BYTES = 2 * 1024 * 1024


class TemplateError(RuntimeError):
    """Base error for template operations."""


class TemplateValidationError(TemplateError):
    pass


class TemplateNotFoundError(TemplateError):
    pass


class JsonValidationError(TemplateError):
    def __init__(self, message: str, line: int | None = None, column: int | None = None) -> None:
        super().__init__(message)
        self.line = line
        self.column = column


class PdfGenerationError(TemplateError):
    pass


@dataclass
class RenderStats:
    total_placeholders: int
    replaced: int
    skipped: int
    unresolved: list[str]


@dataclass
class RenderResult:
    docx_bytes: bytes
    stats: RenderStats


class TemplateService:
    def __init__(self, templates_dir: Path) -> None:
        self.templates_dir = templates_dir
        self.templates_dir.mkdir(parents=True, exist_ok=True)
        self._template_cache: dict[str, bytes] = {}

    def save_template(self, filename: str, data: bytes) -> str:
        if len(data) > MAX_TEMPLATE_SIZE_BYTES:
            raise TemplateValidationError("Размер шаблона превышает 2 МБ")

        suffix = Path(filename).suffix.lower()
        if suffix != ".docx":
            raise TemplateValidationError("Ожидается .docx")

        template_id = f"{uuid4().hex}{suffix}"
        destination = self.templates_dir / template_id
        destination.write_bytes(data)
        self._template_cache[template_id] = data
        return template_id

    def load_template_bytes(self, template_file_id: str) -> bytes:
        if template_file_id in self._template_cache:
            return self._template_cache[template_file_id]

        template_path = self.templates_dir / template_file_id
        if template_path.suffix.lower() != ".docx":
            raise TemplateValidationError("Ожидается .docx")
        if not template_path.exists():
            raise TemplateNotFoundError("Шаблон не найден")
        data = template_path.read_bytes()
        self._template_cache[template_file_id] = data
        return data

    def parse_context(self, json_text: str) -> dict[str, Any]:
        try:
            parsed = json.loads(json_text) if json_text.strip() else {}
        except JSONDecodeError as exc:
            message = "Ошибка в JSON (строка {line}, символ {col})".format(
                line=exc.lineno, col=exc.colno
            )
            raise JsonValidationError(message, exc.lineno, exc.colno) from exc

        if not isinstance(parsed, dict):
            raise JsonValidationError("JSON должен описывать объект с данными")

        _normalize_contacts(parsed)
        return parsed

    def render(self, template_bytes: bytes, context: dict[str, Any]) -> RenderResult:
        rendered_bytes, stats = render_docx_template(template_bytes, context)
        converted_stats = RenderStats(
            total_placeholders=stats.total_placeholders,
            replaced=stats.replaced,
            skipped=stats.skipped,
            unresolved=sorted(stats.unresolved),
        )
        return RenderResult(docx_bytes=rendered_bytes, stats=converted_stats)

    def to_html(self, docx_bytes: bytes) -> str:
        with BytesIO(docx_bytes) as buffer:
            result = mammoth.convert_to_html(buffer)
        return result.value

    def to_pdf(self, docx_bytes: bytes) -> bytes:
        try:
            from docx2pdf import convert
        except ImportError as exc:
            raise PdfGenerationError(
                "Не удалось создать PDF: убедитесь, что docx2pdf установлена"
            ) from exc

        with TemporaryDirectory() as tmp_dir:
            tmp_path = Path(tmp_dir)
            input_path = tmp_path / "input.docx"
            output_path = tmp_path / "output.pdf"
            input_path.write_bytes(docx_bytes)

            try:
                convert(str(input_path), str(output_path))
            except Exception as exc:  # noqa: BLE001
                raise PdfGenerationError(
                    "Не удалось создать PDF: убедитесь, что docx2pdf поддерживается в вашей ОС"
                ) from exc

            if not output_path.exists():
                raise PdfGenerationError(
                    "Не удалось создать PDF: убедитесь, что docx2pdf поддерживается в вашей ОС"
                )

            return output_path.read_bytes()


