import { useState } from 'react';
import { analyzeTopic } from '../api';

function getSettings() {
  try {
    return JSON.parse(localStorage.getItem('settings') || '{}');
  } catch {
    return {};
  }
}

export default function TopicDetail({ topic, hotspots, onBack }) {
  const [analyzing, setAnalyzing] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');

  const related = hotspots.filter(
    (h) => h.title !== topic
  ).slice(0, 10);

  const handleAnalyze = async () => {
    const settings = getSettings();
    if (!settings.aiKey) {
      setError('请先在设置中配置 AI API Key');
      return;
    }
    setAnalyzing(true);
    setError('');
    try {
      const data = await analyzeTopic({
        topic,
        hotspots,
        category: hotspots[0]?.category || '综合',
        apiKey: settings.aiKey,
        baseUrl: settings.aiBaseUrl || '',
        model: settings.aiModel || 'gpt-4o-mini',
      });
      setResult(data);
    } catch (e) {
      setError('AI 分析失败: ' + e.message);
    } finally {
      setAnalyzing(false);
    }
  };

  return (
    <div>
      <button className="back-btn" onClick={onBack}>
        ← 返回热点列表
      </button>

      <div className="topic-detail">
        {/* Left panel: Topic info + related hotspots */}
        <div className="detail-panel">
          <h2>{topic}</h2>
          {hotspots.length > 0 && (
            <p style={{ color: '#999', fontSize: 13, marginBottom: 12 }}>
              当前热点 · 热度 {hotspots[0]?.hot_score?.toLocaleString() || 'N/A'}
            </p>
          )}

          {!result && (
            <button
              className="btn-analyze"
              onClick={handleAnalyze}
              disabled={analyzing}
            >
              {analyzing ? 'AI 分析中...' : 'AI 选题分析'}
            </button>
          )}
          {error && <p style={{ color: '#e01e3a', marginTop: 8, fontSize: 13 }}>{error}</p>}

          {related.length > 0 && (
            <>
              <h3>相关热点</h3>
              <ul className="related-list">
                {related.map((h) => (
                  <li key={h.id}>
                    <span className={`card-source ${h.source}`} style={{ marginRight: 8 }}>
                      {h.source}
                    </span>
                    {h.title}
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>

        {/* Right panel: AI results */}
        <div className="detail-panel">
          {!result && !analyzing && (
            <div className="empty-state" style={{ padding: 40 }}>
              <p>点击 "AI 选题分析" 获取建议</p>
              <span>需要先在设置中配置 AI API Key</span>
            </div>
          )}

          {analyzing && <div className="loading">AI 正在分析，请稍候...</div>}

          {result && (
            <>
              <div className="analysis-section">
                <h3>趋势分析</h3>
                <p style={{ fontSize: 14, lineHeight: 1.7 }}>{result.trend_analysis}</p>
              </div>

              <div className="analysis-section">
                <h3>爆款标题建议</h3>
                {(result.title_suggestions || []).map((t, i) => (
                  <div key={i} className="title-suggestion">
                    {i + 1}. {t}
                  </div>
                ))}
              </div>

              <div className="analysis-section">
                <h3>笔记大纲</h3>
                <pre style={{
                  fontSize: 13, lineHeight: 1.7, whiteSpace: 'pre-wrap',
                  background: '#fafafa', padding: 12, borderRadius: 8
                }}>
                  {result.outline}
                </pre>
              </div>

              <div className="analysis-section">
                <h3>推荐关键词</h3>
                <div>
                  {(result.keywords || []).map((k, i) => (
                    <span key={i} className="keyword-tag">{k}</span>
                  ))}
                </div>
              </div>

              <div className="analysis-section">
                <h3>差异化切入角度</h3>
                {(result.angle_suggestions || []).map((a, i) => (
                  <div key={i} className="angle-item">
                    {i + 1}. {a}
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
