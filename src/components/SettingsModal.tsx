import { useState } from 'react';

interface Props {
  apiKey: string;
  onSave: (key: string) => void;
  onClose: () => void;
}

export default function SettingsModal({ apiKey, onSave, onClose }: Props) {
  const [value, setValue] = useState(apiKey);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center"
      style={{ background: 'rgba(0,0,0,0.75)', backdropFilter: 'blur(4px)' }}
      onClick={e => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div
        className="rounded-2xl p-6 w-full max-w-md space-y-5 shadow-2xl"
        style={{ background: '#13131f', border: '1px solid #1e1e35' }}
      >
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-gray-100">Settings</h2>
          <button onClick={onClose} className="text-gray-500 hover:text-gray-300 transition-colors text-xl leading-none">✕</button>
        </div>

        <div className="space-y-3">
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1">GIPHY API Key</label>
            <input
              value={value}
              onChange={e => setValue(e.target.value)}
              placeholder="Enter your GIPHY API key..."
              className="w-full px-3 py-2 rounded-lg text-sm outline-none font-mono"
              style={{ background: '#1a1a2e', border: '1px solid #2d2d4e', color: '#e2e8f0' }}
              type="password"
              autoComplete="off"
            />
            <p className="text-xs text-gray-600 mt-1">
              Get a free key at{' '}
              <span className="text-purple-400">developers.giphy.com</span>
              {' '}→ Create an App → SDK key
            </p>
          </div>

          <div className="rounded-xl p-3 text-xs space-y-1" style={{ background: '#0f1020', border: '1px solid #1e2040' }}>
            <p className="text-gray-400 font-medium">Free Tier Limits</p>
            <p className="text-gray-600">• 100 API calls / hour</p>
            <p className="text-gray-600">• No credit card required</p>
            <p className="text-gray-600">• Takes ~30 seconds to set up</p>
          </div>
        </div>

        <div className="flex gap-3">
          <button
            onClick={onClose}
            className="flex-1 py-2 rounded-xl text-sm font-medium"
            style={{ background: '#1e1e35', color: '#94a3b8', border: '1px solid #2d2d4e' }}
          >
            Cancel
          </button>
          <button
            onClick={() => { onSave(value.trim()); onClose(); }}
            className="flex-1 py-2 rounded-xl text-sm font-semibold text-white"
            style={{ background: 'linear-gradient(135deg, #7c3aed, #db2777)' }}
          >
            Save Key
          </button>
        </div>
      </div>
    </div>
  );
}
