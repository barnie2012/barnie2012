from __future__ import annotations

from dataclasses import dataclass, field
from io import BytesIO
from typing import Any, Iterable, Mapping
from xml.sax.saxutils import escape as xml_escape

import re
import zipfile


__all__ = [
    "RenderStats",
    "render_docx_template",
    "TemplateParseError",
]


MISSING = object()


@dataclass
class RenderStats:
    total_placeholders: int = 0
    replaced: int = 0
    skipped: int = 0
    unresolved: set[str] = field(default_factory=set)

    def merge(self, other: RenderStats) -> None:
        self.total_placeholders += other.total_placeholders
        self.replaced += other.replaced
        self.skipped += other.skipped
        self.unresolved.update(other.unresolved)


class TemplateParseError(RuntimeError):
    pass


class _Node:
    __slots__ = ()


@dataclass
class _TextNode(_Node):
    text: str


@dataclass
class _VariableNode(_Node):
    name: str
    original: str


@dataclass
class _SectionNode(_Node):
    name: str
    children: list[_Node]
    original: str
    variable_count: int = 0
    variable_names: list[str] = field(default_factory=list)


class _Template:
    __slots__ = ("_root",)

    def __init__(self, xml: str) -> None:
        self._root = _parse_template(xml)
        _compute_metadata(self._root)

    def render(self, context: Mapping[str, Any], stats: RenderStats) -> str:
        return _render_nodes(self._root.children, [context], stats)


def render_docx_template(docx_bytes: bytes, context: Mapping[str, Any]) -> tuple[bytes, RenderStats]:
    stats = RenderStats()
    input_buffer = BytesIO(docx_bytes)
    output_buffer = BytesIO()

    with zipfile.ZipFile(input_buffer) as source_zip, zipfile.ZipFile(
        output_buffer, "w", compression=zipfile.ZIP_DEFLATED
    ) as target_zip:
        for item in source_zip.infolist():
            data = source_zip.read(item.filename)
            if _should_render_part(item.filename):
                xml_text = data.decode("utf-8")
                template = _Template(xml_text)
                rendered = template.render(context, stats)
                rendered = _strip_empty_paragraphs(rendered)
                target_zip.writestr(item, rendered.encode("utf-8"))
            else:
                target_zip.writestr(item, data)

    return output_buffer.getvalue(), stats


def _should_render_part(name: str) -> bool:
    if not name.startswith("word/"):
        return False
    if name == "word/document.xml":
        return True
    if name.startswith("word/header") and name.endswith(".xml"):
        return True
    if name.startswith("word/footer") and name.endswith(".xml"):
        return True
    return False


def _parse_template(xml: str) -> _SectionNode:
    tokens: list[_Node] = []
    stack: list[tuple[str | None, list[_Node], int]] = [(None, tokens, 0)]
    pos = 0

    while True:
        start = xml.find("{{", pos)
        if start == -1:
            trailing = xml[pos:]
            if trailing:
                stack[-1][1].append(_TextNode(trailing))
            break

        if start > pos:
            stack[-1][1].append(_TextNode(xml[pos:start]))

        end = xml.find("}}", start)
        if end == -1:
            raise TemplateParseError("Unclosed mustache tag")

        raw_tag = xml[start : end + 2]
        inner = raw_tag[2:-2]
        content = inner.strip()
        sigil = content[:1]
        payload = content[1:].strip() if sigil in {"#", "/", "^", "!"} else content

        if sigil == "!":
            # comment - drop entirely
            pos = end + 2
            continue

        if sigil == "#":
            frame_children: list[_Node] = []
            stack.append((payload, frame_children, start))
            stack[-2][1].append(_SectionNode(payload, frame_children, ""))
        elif sigil == "/":
            if len(stack) == 1:
                raise TemplateParseError("Unexpected closing tag")
            name, children, start_index = stack.pop()
            if name != payload:
                raise TemplateParseError(f"Mismatched closing tag for {payload}")
            section_node = stack[-1][1][-1]
            assert isinstance(section_node, _SectionNode)
            section_node.original = xml[start_index : end + 2]
        else:
            name = content
            section_children = stack[-1][1]
            section_children.append(_VariableNode(name=name, original=raw_tag))

        pos = end + 2

    if len(stack) != 1:
        raise TemplateParseError("Unclosed section tag")

    root_section_nodes = stack[0][1]
    return _SectionNode(name="__root__", children=root_section_nodes, original="")


def _compute_metadata(node: _SectionNode) -> int:
    total = 0
    variable_names: list[str] = []
    for child in node.children:
        if isinstance(child, _VariableNode):
            total += 1
            variable_names.append(child.name)
        elif isinstance(child, _SectionNode):
            subtotal = _compute_metadata(child)
            total += subtotal
            variable_names.extend(child.variable_names)
    node.variable_count = total
    node.variable_names = variable_names
    return total


def _render_nodes(
    nodes: Iterable[_Node],
    context_stack: list[Any],
    stats: RenderStats,
) -> str:
    parts: list[str] = []
    for node in nodes:
        if isinstance(node, _TextNode):
            parts.append(node.text)
        elif isinstance(node, _VariableNode):
            parts.append(_render_variable(node, context_stack, stats))
        elif isinstance(node, _SectionNode):
            parts.append(_render_section(node, context_stack, stats))
        else:
            raise TemplateParseError("Unknown node type")
    return "".join(parts)


def _render_variable(
    node: _VariableNode,
    context_stack: list[Any],
    stats: RenderStats,
) -> str:
    stats.total_placeholders += 1
    value = _resolve_path(node.name, context_stack)
    if _is_empty_value(value):
        stats.skipped += 1
        stats.unresolved.add(node.name)
        return node.original

    stats.replaced += 1
    return xml_escape(str(value))


def _render_section(
    node: _SectionNode,
    context_stack: list[Any],
    stats: RenderStats,
) -> str:
    value = _resolve_path(node.name, context_stack)
    if _is_empty_section(value):
        stats.total_placeholders += node.variable_count
        stats.skipped += node.variable_count
        stats.unresolved.update(node.variable_names)
        if node.name:
            stats.unresolved.add(node.name)
        return node.original

    rendered_blocks: list[str] = []

    if isinstance(value, (list, tuple)):
        for item in value:
            rendered_blocks.append(
                _render_nodes(node.children, context_stack + [item], stats)
            )
        return "".join(rendered_blocks)

    if isinstance(value, Mapping):
        return _render_nodes(node.children, context_stack + [value], stats)

    if isinstance(value, (str, bytes)):
        if isinstance(value, bytes):
            coerced: Any = value.decode("utf-8", errors="ignore")
        else:
            coerced = value
        if coerced == "":
            stats.skipped += node.variable_count
            stats.unresolved.update(node.variable_names)
            return node.original
        return _render_nodes(node.children, context_stack + [coerced], stats)

    if value is True:
        return _render_nodes(node.children, context_stack, stats)

    return _render_nodes(node.children, context_stack + [value], stats)


def _resolve_path(name: str, context_stack: list[Any]) -> Any:
    if name == ".":
        return context_stack[-1] if context_stack else MISSING

    parts = name.split(".") if name else []
    for ctx in reversed(context_stack):
        value = ctx
        missing = False
        for part in parts:
            value = _get_value(value, part)
            if value is MISSING:
                missing = True
                break
        if not missing:
            return value
    return MISSING


def _get_value(value: Any, key: str) -> Any:
    if value is MISSING:
        return MISSING

    if isinstance(value, Mapping):
        return value.get(key, MISSING)

    if isinstance(value, (list, tuple)):
        if key.isdigit():
            index = int(key)
            if 0 <= index < len(value):
                return value[index]
        return MISSING

    if hasattr(value, key):
        return getattr(value, key)

    return MISSING


def _is_empty_value(value: Any) -> bool:
    if value is MISSING:
        return True
    if value is None:
        return True
    if isinstance(value, str):
        return value == ""
    if isinstance(value, (list, tuple, set, frozenset)):
        return False
    return False


def _is_empty_section(value: Any) -> bool:
    if value is MISSING:
        return True
    if value is None:
        return True
    if value is False:
        return True
    if isinstance(value, str):
        return value == ""
    if isinstance(value, (bytes, bytearray)):
        return len(value) == 0
    if isinstance(value, (list, tuple, set, frozenset)):
        return len(value) == 0
    if isinstance(value, Mapping):
        return len(value) == 0
    return False


_PARAGRAPH_PATTERN = re.compile(r"<w:p(?:[^>]*)>.*?</w:p>", re.DOTALL)
_NON_EMPTY_TEXT_PATTERN = re.compile(r"<w:t[^>]*>\s*([^<\s]|&[^;]+;)")


def _strip_empty_paragraphs(xml: str) -> str:
    def replacer(match: re.Match[str]) -> str:
        block = match.group(0)
        if _NON_EMPTY_TEXT_PATTERN.search(block):
            return block
        return ""

    return _PARAGRAPH_PATTERN.sub(replacer, xml)


