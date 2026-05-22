"""Simple in-memory TTL cache for hotspot data."""

import time
import threading


class TTLCache:
    def __init__(self, ttl: int = 300):
        self._store: dict[str, tuple[float, object]] = {}
        self._ttl = ttl
        self._lock = threading.Lock()

    def get(self, key: str):
        with self._lock:
            entry = self._store.get(key)
            if entry is None:
                return None
            expire_at, value = entry
            if time.time() > expire_at:
                del self._store[key]
                return None
            return value

    def set(self, key: str, value: object, ttl: int | None = None):
        with self._lock:
            self._store[key] = (time.time() + (ttl or self._ttl), value)

    def clear(self):
        with self._lock:
            self._store.clear()


hotspot_cache = TTLCache(ttl=300)
