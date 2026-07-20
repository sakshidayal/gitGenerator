import { useState, useEffect, useRef } from 'react';
import { useGiphy } from '../hooks/useGiphy';
import GifCard from './GifCard';
import type { GiphyGif } from '../types/giphy';

const TRENDING_TAGS = ['funny', 'cats', 'wow', 'fail', 'dance', 'reaction', 'happy', 'shocked', 'fire', 'yes'];

interface Props {
  apiKey: string;
  onSelectGif: (gif: GiphyGif) => void;
}

export default function SearchTab({ apiKey, onSelectGif }: Props) {
  const [query, setQuery] = useState('');
  const [activeQuery, setActiveQuery] = useState('');
  const [page, setPage] = useState(0);
  const { gifs, loading, error, total, fetchTrending, search } = useGiphy(apiKey);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (apiKey) fetchTrending(0);
  }, [apiKey]);

  function handleSearch(q = query) {
    setActiveQuery(q);
    setPage(0);
    if (!q.trim()) fetchTrending(0);
    else search(q, 0);
  }

  function loadMore() {
    const nextPage = page + 1;
    setPage(nextPage);
    if (!activeQuery.trim()) fetchTrending(nextPage * 24);
    else search(activeQuery, nextPage * 24);
  }

  function pickTag(tag: string) {
    setQuery(tag);
    handleSearch(tag);
  }

  return (
    <div className="space-y-5">
      {/* Search bar */}
      <div className="flex gap-3">
        <div className="relative flex-1">
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-lg">🔍</span>
          <input
            ref={inputRef}
            value={query}
            onChange={e => setQuery(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleSearch()}
            placeholder="Search for viral GIFs..."
            className="w-full pl-10 pr-4 py-3 rounded-xl text-sm outline-none transition-all"
            style={{
              background: '#1a1a2e',
              border: '1.5px solid #2d2d4e',
              color: '#e2e8f0',
            }}
          />
        </div>
        <button
          onClick={() => handleSearch()}
          disabled={loading}
          className="px-6 py-3 rounded-xl font-semibold text-sm text-white transition-all disabled:opacity-50"
          style={{ background: 'linear-gradient(135deg, #7c3aed, #db2777)' }}
        >
          {loading ? '...' : 'Search'}
        </button>
      </div>

      {/* Tag pills */}
      <div className="flex flex-wrap gap-2">
        <span className="text-xs text-gray-500 self-center">Trending:</span>
        {TRENDING_TAGS.map(tag => (
          <button
            key={tag}
            onClick={() => pickTag(tag)}
            className="px-3 py-1 rounded-full text-xs font-medium transition-all hover:scale-105"
            style={{
              background: activeQuery === tag ? 'linear-gradient(135deg, #7c3aed, #db2777)' : '#1e1e35',
              color: activeQuery === tag ? '#fff' : '#94a3b8',
              border: '1px solid #2d2d4e',
            }}
          >
            #{tag}
          </button>
        ))}
        {activeQuery && (
          <button
            onClick={() => { setQuery(''); setActiveQuery(''); fetchTrending(0); setPage(0); }}
            className="px-3 py-1 rounded-full text-xs font-medium transition-all"
            style={{ background: '#2d1b1b', color: '#f87171', border: '1px solid #4d2020' }}
          >
            ✕ Clear
          </button>
        )}
      </div>

      {/* Error */}
      {error && (
        <div className="p-4 rounded-xl text-sm" style={{ background: '#1f1010', border: '1px solid #7f1d1d', color: '#fca5a5' }}>
          <strong>Error:</strong> {error}
          {error.includes('API key') || error.includes('403') || error.includes('401')
            ? ' — Check your GIPHY API key in Settings.'
            : ''}
        </div>
      )}

      {/* Count */}
      {gifs.length > 0 && (
        <p className="text-xs text-gray-500">
          Showing {gifs.length} of {total.toLocaleString()} results
          {activeQuery ? ` for "${activeQuery}"` : ' · Trending'}
        </p>
      )}

      {/* Grid */}
      {gifs.length > 0 ? (
        <>
          <div className="masonry-grid">
            {gifs.map(gif => (
              <GifCard key={gif.id} gif={gif} onSelect={onSelectGif} />
            ))}
          </div>

          {gifs.length < total && (
            <div className="flex justify-center pt-2">
              <button
                onClick={loadMore}
                disabled={loading}
                className="px-8 py-3 rounded-xl font-semibold text-sm text-white transition-all disabled:opacity-50 hover:opacity-90"
                style={{ background: '#1e1e35', border: '1px solid #2d2d4e' }}
              >
                {loading ? 'Loading...' : 'Load More'}
              </button>
            </div>
          )}
        </>
      ) : !loading && !error && (
        <div className="flex flex-col items-center justify-center py-24 text-gray-600">
          <div className="text-5xl mb-4">🎭</div>
          <p className="text-sm">Enter a GIPHY API key in Settings to discover viral GIFs</p>
        </div>
      )}

      {loading && gifs.length === 0 && (
        <div className="flex justify-center items-center py-20">
          <div className="w-10 h-10 rounded-full border-2 border-purple-500 border-t-transparent animate-spin" />
        </div>
      )}
    </div>
  );
}
