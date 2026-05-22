import { useState, useCallback } from 'react';
import Dashboard from './components/Dashboard';
import TopicDetail from './components/TopicDetail';
import Settings from './components/Settings';

export default function App() {
  const [view, setView] = useState('dashboard');
  const [selectedTopic, setSelectedTopic] = useState(null);
  const [selectedHotspots, setSelectedHotspots] = useState([]);
  const [showSettings, setShowSettings] = useState(false);

  const handleSelectTopic = useCallback((topic, hotspots) => {
    setSelectedTopic(topic);
    setSelectedHotspots(hotspots);
    setView('detail');
  }, []);

  const handleBack = useCallback(() => {
    setView('dashboard');
    setSelectedTopic(null);
  }, []);

  return (
    <div className="app">
      <header className="app-header">
        <h1 onClick={handleBack} style={{ cursor: 'pointer' }}>
          热点选题工具
        </h1>
        <button
          className="btn-settings"
          onClick={() => setShowSettings(!showSettings)}
        >
          {showSettings ? '关闭设置' : '设置'}
        </button>
      </header>

      {showSettings && (
        <Settings onClose={() => setShowSettings(false)} />
      )}

      <main className="app-main">
        {view === 'dashboard' && (
          <Dashboard onSelectTopic={handleSelectTopic} />
        )}
        {view === 'detail' && selectedTopic && (
          <TopicDetail
            topic={selectedTopic}
            hotspots={selectedHotspots}
            onBack={handleBack}
          />
        )}
      </main>
    </div>
  );
}
