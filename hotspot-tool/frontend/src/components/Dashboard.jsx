import { useState, useEffect, useCallback } from 'react';
import FilterBar from './FilterBar';
import HotspotCard from './HotspotCard';
import { fetchHotspots } from '../api';

export default function Dashboard({ onSelectTopic }) {
  const [sources, setSources] = useState(['weibo', 'baidu', 'douyin']);
  const [category, setCategory] = useState('');
  const [hotspots, setHotspots] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const sourceStr = sources.length > 0 ? sources.join(',') : 'all';
      const data = await fetchHotspots({ source: sourceStr, category, limit: 60 });
      setHotspots(data.hotspots || []);
    } catch (e) {
      setError('加载失败: ' + e.message);
    } finally {
      setLoading(false);
    }
  }, [sources, category]);

  useEffect(() => {
    load();
  }, [load]);

  const toggleSource = (key) => {
    setSources((prev) =>
      prev.includes(key) ? prev.filter((s) => s !== key) : [...prev, key]
    );
  };

  return (
    <div>
      <FilterBar
        activeSources={sources}
        onToggleSource={toggleSource}
        category={category}
        onChangeCategory={setCategory}
        onRefresh={load}
      />

      {loading && <div className="loading">加载中...</div>}
      {error && <div className="empty-state"><p>{error}</p></div>}

      {!loading && !error && hotspots.length === 0 && (
        <div className="empty-state">
          <p>暂无热点数据</p>
          <span>请选择一个数据源后点击刷新</span>
        </div>
      )}

      {!loading && hotspots.length > 0 && (
        <div className="hotspot-grid">
          {hotspots.map((h, i) => (
            <HotspotCard
              key={h.id}
              hotspot={h}
              rank={i + 1}
              onClick={() => onSelectTopic(h.title, hotspots)}
            />
          ))}
        </div>
      )}
    </div>
  );
}
