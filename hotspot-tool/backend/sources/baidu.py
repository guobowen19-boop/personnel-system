"""Baidu hot search — parse public HTML page."""

import re
import httpx
from bs4 import BeautifulSoup

URL = "https://top.baidu.com/board?tab=realtime"
CATEGORY_TABS = {
    "realtime": "综合",
    "novel": "小说",
    "movie": "电影",
    "teleplay": "电视剧",
    "car": "汽车",
    "game": "游戏",
}


async def fetch() -> list[dict]:
    headers = {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
        "Accept": "text/html,application/xhtml+xml",
    }
    async with httpx.AsyncClient(timeout=15) as client:
        resp = await client.get(URL, headers=headers)
        resp.raise_for_status()

    soup = BeautifulSoup(resp.text, "lxml")
    results = []

    for item in soup.select(".category-wrap_iQLoo")[:30]:
        title_el = item.select_one(".c-single-text-ellipsis")
        if not title_el:
            continue
        title = title_el.get_text(strip=True)
        hot_el = item.select_one(".hot-index_1Bl1a")
        hot_score = 0
        if hot_el:
            hot_text = hot_el.get_text(strip=True)
            hot_match = re.search(r"[\d.]+", hot_text)
            if hot_match:
                hot_score = int(float(hot_match.group()) * 10000)

        link_el = item.select_one("a")
        url = link_el.get("href", "") if link_el else ""

        results.append({
            "id": f"bd-{hash(title) & 0x7fffffff}",
            "title": title,
            "url": url if url.startswith("http") else f"https://top.baidu.com{url}",
            "hot_score": hot_score,
            "source": "baidu",
            "category": "综合",
            "timestamp": "",
        })
    return results
