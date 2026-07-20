import { useState, useEffect } from 'react';
import SearchTab from './components/SearchTab';
import CreatorTab from './components/CreatorTab';
import SettingsModal from './components/SettingsModal';
import type { GiphyGif } from './types/giphy';

const STORAGE_KEY = 'giphy_api_key';
type Tab = 'discover' | 'create';

export default function App() {
  const [tab, setTab] = useState<Tab>('discover');
  const [apiKey, setApiKey] = useState(() => localStorage.getItem(STORAGE_KEY) ?? '');
  const [showSettings, setShowSettings] = useState(false);
  const [selectedGif, setSelectedGif] = useState<GiphyGif | null>(null);

  useEffect(() => {
    if (!apiKey) setShowSettings(true);
  }, []);

  function saveKey(key: string) {
    localStorage.setItem(STORAGE_KEY, key);
    setApiKey(key);
  }

  function handleSelectGif(gif: GiphyGif) {
    setSelectedGif(gif);
    setTab('create');
  }

  return (
    <div className="min-h-screen" style={{ background: '#0d0d14' }}>
      {/* Header */}
      <header
        className="sticky top-0 z-40 flex items-center justify-between px-6 py-3"
        style={{ background: 'rgba(13,13,20,0.9)', backdropFilter: 'blur(10px)', borderBottom: '1px solid #1e1e35' }}
      >
        <div className="flex items-center gap-3">
          <div
            className="w-8 h-8 rounded-lg flex items-center justify-center text-base font-bold"
            style={{ background: 'linear-gradient(135deg, #7c3aed, #db2777)' }}
          >
            G
          </div>
          <span className="font-bold text-white tracking-tight">GIF Studio</span>
        </div>

        <nav className="flex rounded-xl p-1 gap-1" style={{ background: '#111124' }}>
          {(['discover', 'create'] as const).map(t => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className="px-4 py-1.5 rounded-lg text-sm font-medium transition-all capitalize"
              style={{
                background: tab === t ? 'linear-gradient(135deg, #7c3aed, #db2777)' : 'transparent',
                color: tab === t ? '#fff' : '#64748b',
              }}
            >
              {t === 'discover' ? '🔥 Discover' : '✏️ Create'}
            </button>
          ))}
        </nav>

        <button
          onClick={() => setShowSettings(true)}
          className="flex items-center gap-2 px-3 py-1.5 rounded-xl text-sm transition-all"
          style={{
            background: apiKey ? '#111124' : 'linear-gradient(135deg, #7c3aed44, #db287744)',
            border: apiKey ? '1px solid #1e1e35' : '1px solid #7c3aed66',
            color: apiKey ? '#64748b' : '#c4b5fd',
          }}
        >
          <span>{apiKey ? '⚙️' : '🔑'}</span>
          <span>{apiKey ? 'Settings' : 'Add API Key'}</span>
        </button>
      </header>

      {/* Main */}
      <main className="max-w-6xl mx-auto px-4 py-6">
        {tab === 'discover' ? (
          <SearchTab apiKey={apiKey} onSelectGif={handleSelectGif} />
        ) : (
          <CreatorTab selectedGif={selectedGif} onClearGif={() => setSelectedGif(null)} />
        )}
      </main>

      {showSettings && (
        <SettingsModal
          apiKey={apiKey}
          onSave={saveKey}
          onClose={() => setShowSettings(false)}
        />
      )}
    </div>
  );
}
