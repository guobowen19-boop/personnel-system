export default function HotspotCard({ hotspot, rank, onClick }) {
  const sourceClass = hotspot.source || '';

  return (
    <div className="hotspot-card" onClick={onClick}>
      <div className="card-header">
        <span className="card-rank">{rank <= 3 ? ['🔥', '🔥', '🔥'][rank - 1] : rank}</span>
        <span className={`card-source ${sourceClass}`}>
          {sourceLabel(hotspot.source)}
        </span>
      </div>
      <div className="card-title">{hotspot.title}</div>
      <div className="card-footer">
        <span className="card-hot">
          {formatHotScore(hotspot.hot_score)}
        </span>
        <span>{hotspot.category || '综合'}</span>
      </div>
    </div>
  );
}

function sourceLabel(s) {
  const map = { weibo: '微博', baidu: '百度', douyin: '抖音', xiaohongshu: '小红书' };
  return map[s] || s || '未知';
}

function formatHotScore(n) {
  if (n >= 10000) return (n / 10000).toFixed(1) + '万';
  if (n >= 1000) return (n / 1000).toFixed(1) + 'k';
  return String(n);
}
