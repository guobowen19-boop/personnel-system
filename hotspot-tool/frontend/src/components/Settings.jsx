import { useState, useEffect } from 'react';
import { importXiaohongshu } from '../api';

const MODEL_OPTIONS = [
  { value: 'gpt-4o-mini', label: 'GPT-4o Mini' },
  { value: 'gpt-4o', label: 'GPT-4o' },
  { value: 'claude-sonnet-4-6', label: 'Claude Sonnet 4.6' },
  { value: 'claude-opus-4-7', label: 'Claude Opus 4.7' },
  { value: 'deepseek-chat', label: 'DeepSeek Chat' },
];

function loadSettings() {
  try {
    return JSON.parse(localStorage.getItem('settings') || '{}');
  } catch {
    return {};
  }
}

export default function Settings({ onClose }) {
  const [settings, setSettings] = useState(loadSettings);
  const [csvText, setCsvText] = useState('');
  const [toast, setToast] = useState('');

  useEffect(() => {
    setSettings(loadSettings());
  }, []);

  const saveSettings = () => {
    localStorage.setItem('settings', JSON.stringify(settings));
    showToast('设置已保存');
  };

  const handleImport = async () => {
    if (!csvText.trim()) return;
    try {
      const res = await importXiaohongshu(csvText);
      showToast(`成功导入 ${res.imported} 条小红书热点`);
      setCsvText('');
    } catch (e) {
      showToast('导入失败: ' + e.message);
    }
  };

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 2500);
  };

  return (
    <div className="settings-overlay" onClick={onClose}>
      {toast && <div className="toast">{toast}</div>}
      <div className="settings-panel" onClick={(e) => e.stopPropagation()}>
        <h2>设置</h2>

        <div className="form-group">
          <label>AI API Key</label>
          <input
            type="password"
            placeholder="sk-... 或 claude key"
            value={settings.aiKey || ''}
            onChange={(e) => setSettings({ ...settings, aiKey: e.target.value })}
          />
        </div>

        <div className="form-group">
          <label>API Base URL（可选，留空用默认）</label>
          <input
            type="text"
            placeholder="https://api.openai.com/v1"
            value={settings.aiBaseUrl || ''}
            onChange={(e) => setSettings({ ...settings, aiBaseUrl: e.target.value })}
          />
        </div>

        <div className="form-group">
          <label>模型</label>
          <select
            value={settings.aiModel || 'gpt-4o-mini'}
            onChange={(e) => setSettings({ ...settings, aiModel: e.target.value })}
          >
            {MODEL_OPTIONS.map((m) => (
              <option key={m.value} value={m.value}>{m.label}</option>
            ))}
          </select>
        </div>

        <button className="btn-save" onClick={saveSettings}>
          保存设置
        </button>

        <hr style={{ margin: '20px 0', borderColor: '#eee' }} />

        <h3 style={{ fontSize: 15, marginBottom: 10 }}>导入小红书数据</h3>
        <p style={{ fontSize: 12, color: '#999', marginBottom: 8 }}>
          粘贴 CSV 内容（表头：title, hot_score, category, url 或 标题, 热度, 分类, 链接）
        </p>
        <div className="form-group">
          <textarea
            placeholder="title,hot_score,category,url&#10;早春穿搭趋势,85000,时尚,https://..."
            value={csvText}
            onChange={(e) => setCsvText(e.target.value)}
          />
        </div>
        <button className="btn-save" onClick={handleImport}>
          导入 CSV
        </button>

        <hr style={{ margin: '20px 0', borderColor: '#eee' }} />

        <div className="form-group">
          <label>第三方数据平台 API Key（新榜/千瓜）</label>
          <input
            type="password"
            placeholder="输入第三方平台 API Key"
            value={settings.xhsApiKey || ''}
            onChange={(e) => setSettings({ ...settings, xhsApiKey: e.target.value })}
          />
          <span style={{ fontSize: 11, color: '#999' }}>
            需要自行在新榜(newrank.cn)或千瓜(qiangua.com)注册获取
          </span>
        </div>

        <button className="btn-save" onClick={saveSettings} style={{ marginTop: 12 }}>
          保存设置
        </button>
      </div>
    </div>
  );
}
