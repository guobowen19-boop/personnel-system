const BASE = '/api';

export async function fetchHotspots({ source = 'all', category = '', limit = 50 } = {}) {
  const params = new URLSearchParams({ source, limit: String(limit) });
  if (category) params.set('category', category);
  const res = await fetch(`${BASE}/hotspots?${params}`);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}

export async function fetchCategories() {
  const res = await fetch(`${BASE}/hotspots/categories`);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}

export async function analyzeTopic({ topic, hotspots, category, apiKey, baseUrl, model }) {
  const res = await fetch(`${BASE}/analyze`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      topic,
      hotspots: hotspots || [],
      category: category || '综合',
      api_key: apiKey || '',
      base_url: baseUrl || '',
      model: model || 'gpt-4o-mini',
    }),
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}

export async function importXiaohongshu(csvContent) {
  const res = await fetch(`${BASE}/xiaohongshu/import`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ csv_content: csvContent }),
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}
