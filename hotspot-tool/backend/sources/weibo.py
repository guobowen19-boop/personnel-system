"""Weibo hot search — public API, no auth required."""

import httpx

URL = "https://weibo.com/ajax/side/hotSearch"
CATEGORY_MAP = {
    "3": "社会", "4": "科技", "5": "娱乐", "6": "体育", "7": "财经",
    "8": "教育", "11": "健康", "13": "旅游", "14": "美食", "16": "时尚",
    "17": "情感", "38": "美妆",
}


async def fetch() -> list[dict]:
    headers = {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
        "Accept": "application/json",
        "Referer": "https://weibo.com/",
    }
    async with httpx.AsyncClient(timeout=15) as client:
        resp = await client.get(URL, headers=headers)
        resp.raise_for_status()
        data = resp.json()

    results = []
    # realtime hot search
    for item in data.get("data", {}).get("realtime", [])[:30]:
        word = item.get("word", "")
        if not word:
            continue
        category = CATEGORY_MAP.get(item.get("category", ""), "综合")
        results.append({
            "id": f"wb-{item.get('mid', word)}",
            "title": word.strip(),
            "url": f"https://s.weibo.com/weibo?q={word}",
            "hot_score": item.get("raw_hot", item.get("num", 0)),
            "source": "weibo",
            "category": category,
            "timestamp": "",
        })
    return results
