"""AI analysis module — calls LLM to generate content suggestions."""

import json
from openai import AsyncOpenAI

SYSTEM_PROMPT = """你是一个资深的小红书内容运营专家，擅长热点追踪和爆款笔记策划。
你需要根据用户提供的热点信息，为小红书平台生成专业的选题建议。
回复必须是严格的 JSON 格式，不要包含 markdown 代码块标记或其他文字。"""

USER_PROMPT_TEMPLATE = """根据以下热点信息，为小红书笔记提供选题建议。

热点话题：{topic}
相关热点数据：
{hotspots_text}
目标平台：小红书
目标领域：{category}

请提供以下内容（JSON 格式）：
{{
  "trend_analysis": "趋势分析（150字以内，分析该热点的传播潜力和生命周期）",
  "title_suggestions": ["5个爆款标题建议，每个15-30字，要有吸引力"],
  "outline": "笔记内容大纲（包含开头钩子、核心内容分3-4点、结尾互动引导）",
  "keywords": ["10个推荐关键词，精准且搜索量大"],
  "angle_suggestions": ["3个差异化切入角度，每个一句话描述"]
}}"""


async def analyze(
    topic: str,
    hotspots: list[dict],
    category: str = "综合",
    api_key: str = "",
    base_url: str = "",
    model: str = "gpt-4o-mini",
) -> dict:
    """Call LLM to analyze a hot topic and return structured suggestions."""
    if not api_key:
        return {
            "trend_analysis": "请先在设置页面配置 AI API Key",
            "title_suggestions": [],
            "outline": "",
            "keywords": [],
            "angle_suggestions": [],
        }

    hotspots_text = "\n".join(
        f"- [{h.get('source', '')}] {h.get('title', '')} (热度: {h.get('hot_score', 0)})"
        for h in hotspots[:20]
    )

    user_prompt = USER_PROMPT_TEMPLATE.format(
        topic=topic,
        hotspots_text=hotspots_text,
        category=category,
    )

    client_kwargs = {"api_key": api_key}
    if base_url:
        client_kwargs["base_url"] = base_url

    client = AsyncOpenAI(**client_kwargs)

    resp = await client.chat.completions.create(
        model=model,
        messages=[
            {"role": "system", "content": SYSTEM_PROMPT},
            {"role": "user", "content": user_prompt},
        ],
        temperature=0.8,
        max_tokens=2048,
    )

    raw = resp.choices[0].message.content.strip()
    # Remove markdown code fences if present
    if raw.startswith("```"):
        raw = raw.split("\n", 1)[-1]
        if raw.endswith("```"):
            raw = raw[:-3]
        raw = raw.strip()

    try:
        result = json.loads(raw)
    except json.JSONDecodeError:
        # Fallback: return raw text as trend_analysis
        result = {
            "trend_analysis": raw[:500],
            "title_suggestions": [],
            "outline": "",
            "keywords": [],
            "angle_suggestions": [],
        }

    return result
