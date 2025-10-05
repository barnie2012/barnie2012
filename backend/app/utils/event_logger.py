from __future__ import annotations

from collections import deque
from dataclasses import dataclass, field
from threading import Lock
from time import time
from typing import Deque, List


@dataclass
class LogEntry:
    timestamp: float
    source: str
    action: str
    detail: dict[str, object] = field(default_factory=dict)


class EventLogger:
    def __init__(self, max_entries: int = 200) -> None:
        self._entries: Deque[LogEntry] = deque(maxlen=max_entries)
        self._lock = Lock()

    def log(self, source: str, action: str, detail: dict[str, object] | None = None) -> None:
        entry = LogEntry(time(), source, action, detail or {})
        with self._lock:
            self._entries.append(entry)

    def dump(self) -> List[LogEntry]:
        with self._lock:
            return list(self._entries)

    def clear(self) -> None:
        with self._lock:
            self._entries.clear()


event_logger = EventLogger()


