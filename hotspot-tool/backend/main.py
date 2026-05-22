"""Hotspot analysis tool — FastAPI backend."""

import asyncio
from fastapi import FastAPI, Query, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

from cache import hotspot_cache
from sources import weibo, baidu, douyin, xiaohongshu
from ai import analyzer

app = FastAPI(title="热点选题工具", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

SOURCE_FETCHERS = {
    "weibo": weibo.fetch,
    "baidu": baidu.fetch,
    "douyin": douyin.fetch,
    "xiaohongshu": xiaohongshu.fetch,
}


async def fetch_all_sources(sources: list[str]) -> list[dict]:
    tasks = []
    names = []
    for name, fetcher in SOURCE_FETCHERS.items():
        if name in sources:
            tasks.append(fetcher())
            names.append(name)

    results = await asyncio.gather(*tasks, return_exceptions=True)
    hotspots = []
    for name, result in zip(names, results):
        if isinstance(result, Exception):
            print(f"[{name}] fetch error: {result}")
            continue
        hotspots.extend(result)
    return hotspots


@app.get("/api/hotspots")
async def get_hotspots(
    source: str = Query(default="all"),
    category: str = Query(default=""),
    limit: int = Query(default=50, ge=1, le=200),
):
    sources = list(SOURCE_FETCHERS.keys()) if source == "all" else [s.strip() for s in source.split(",")]

    cache_key = f"hotspots:{source}:{category}"
    cached = hotspot_cache.get(cache_key)
    if cached is not None:
        hotspots = cached
    else:
        hotspots = await fetch_all_sources(sources)
        hotspot_cache.set(cache_key, hotspots, ttl=180)

    if category:
        hotspots = [h for h in hotspots if h.get("category", "") == category]

    hotspots.sort(key=lambda h: h.get("hot_score", 0), reverse=True)
    return {"count": len(hotspots[:limit]), "hotspots": hotspots[:limit]}


@app.get("/api/hotspots/categories")
async def get_categories():
    return {
        "categories": [
            "综合", "美妆", "时尚", "美食", "旅游", "娱乐",
            "科技", "体育", "财经", "教育", "健康", "情感", "汽车", "游戏",
        ]
    }


@app.get("/api/hotspots/{hotspot_id}")
async def get_hotspot(hotspot_id: str):
    cache_key = f"hotspots:all:"
    cached = hotspot_cache.get(cache_key)
    if cached:
        for h in cached:
            if h.get("id") == hotspot_id:
                return h
    raise HTTPException(status_code=404, detail="Hotspot not found or cache expired")


class AnalyzeRequest(BaseModel):
    topic: str
    hotspots: list[dict] = []
    category: str = "综合"
    api_key: str = ""
    base_url: str = ""
    model: str = "gpt-4o-mini"


@app.post("/api/analyze")
async def analyze_topic(req: AnalyzeRequest):
    return await analyzer.analyze(
        topic=req.topic,
        hotspots=req.hotspots,
        category=req.category,
        api_key=req.api_key,
        base_url=req.base_url,
        model=req.model,
    )


class ImportRequest(BaseModel):
    csv_content: str


@app.post("/api/xiaohongshu/import")
async def import_xiaohongshu(req: ImportRequest):
    count = xiaohongshu.import_csv(req.csv_content)
    return {"status": "ok", "imported": count}


@app.get("/api/xiaohongshu/imported")
async def get_imported():
    return {"data": xiaohongshu.get_imported()}


if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8001, reload=True)
