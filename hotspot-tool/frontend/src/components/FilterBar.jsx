import { useEffect, useState } from 'react';
import { fetchCategories } from '../api';

const SOURCES = [
  { key: 'weibo', label: '微博' },
  { key: 'baidu', label: '百度' },
  { key: 'douyin', label: '抖音' },
  { key: 'xiaohongshu', label: '小红书' },
];

export default function FilterBar({
  activeSources,
  onToggleSource,
  category,
  onChangeCategory,
  onRefresh,
}) {
  const [categories, setCategories] = useState([]);

  useEffect(() => {
    fetchCategories()
      .then((data) => setCategories(data.categories || []))
      .catch(() => {});
  }, []);

  return (
    <div className="filter-bar">
      <label>数据源：</label>
      <div className="source-tags">
        {SOURCES.map((s) => (
          <button
            key={s.key}
            className={`source-tag ${activeSources.includes(s.key) ? 'active' : ''}`}
            onClick={() => onToggleSource(s.key)}
          >
            {s.label}
          </button>
        ))}
      </div>

      <label>分类：</label>
      <select value={category} onChange={(e) => onChangeCategory(e.target.value)}>
        <option value="">全部</option>
        {categories.map((c) => (
          <option key={c} value={c}>{c}</option>
        ))}
      </select>

      <button className="btn-refresh" onClick={onRefresh}>
        刷新
      </button>
    </div>
  );
}
