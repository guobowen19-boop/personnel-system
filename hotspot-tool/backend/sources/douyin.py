"""Douyin hot topics — public trending API."""

import httpx

URL = "https://www.douyin.com/aweme/v1/web/hot/search/list/"


async def fetch() -> list[dict]:
    headers = {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
        "Referer": "https://www.douyin.com/",
    }
    async with httpx.AsyncClient(timeout=15) as client:
        resp = await client.get(URL, headers=headers)
        resp.raise_for_status()
        data = resp.json()

    results = []
    for item in data.get("data", {}).get("word_list", [])[:30]:
        word = item.get("word", "")
        if not word:
            continue
        results.append({
            "id": f"dy-{hash(word) & 0x7fffffff}",
            "title": word,
            "url": f"https://www.douyin.com/search/{word}",
            "hot_score": item.get("hot_value", 0),
            "source": "douyin",
            "category": "综合",
            "timestamp": "",
        })
    return results
