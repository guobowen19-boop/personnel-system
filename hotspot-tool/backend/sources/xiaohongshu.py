"""Xiaohongshu hot topics via third-party APIs + manual CSV import.

Supported third-party data providers:
  - 新榜 (newrank): https://www.newrank.cn/  (requires API key)
  - 千瓜 (qiangua): https://www.qiangua.com/  (requires API key)

Without an API key, returns an empty list. Users can also POST /api/xiaohongshu/import
to upload CSV data manually.
"""

import csv
import io
from pathlib import Path

# In-memory store for manually imported RED data
_imported_data: list[dict] = []

# Path to persisted import data
_DATA_FILE = Path(__file__).parent.parent / "data" / "xiaohongshu_imports.csv"


def _normalize_row(row: dict) -> dict:
    title = (row.get("title") or row.get("标题") or row.get("topic") or "").strip()
    if not title:
        return None
    return {
        "id": f"xhs-{hash(title) & 0x7fffffff}",
        "title": title,
        "url": (row.get("url") or row.get("链接") or row.get("link") or "").strip(),
        "hot_score": int(row.get("hot_score") or row.get("热度") or row.get("hot") or 0),
        "source": "xiaohongshu",
        "category": (row.get("category") or row.get("分类") or row.get("cat") or "综合").strip(),
        "timestamp": (row.get("timestamp") or row.get("时间") or "").strip(),
    }


def import_csv(content: str) -> int:
    """Parse CSV content and store rows. Returns count of rows imported."""
    reader = csv.DictReader(io.StringIO(content))
    if reader.fieldnames is None:
        return 0
    count = 0
    for row in reader:
        normalized = _normalize_row(row)
        if normalized:
            _imported_data.append(normalized)
            count += 1
    return count


def get_imported() -> list[dict]:
    return list(_imported_data)


def clear_imported():
    _imported_data.clear()


async def fetch(api_key: str = "", provider: str = "") -> list[dict]:
    """Fetch RED hot topics. Requires third-party API key (newrank/qiangua).

    If no API key is configured, returns imported CSV data only.
    """
    results = list(_imported_data)

    if not api_key or not provider:
        return results

    # TODO: Implement actual third-party API calls for newrank / qiangua
    # These require the user's own API key and will be added as needed.

    return results
