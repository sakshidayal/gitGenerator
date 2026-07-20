import { useState, useCallback } from 'react';
import type { GiphyGif } from '../types/giphy';

const GIPHY_BASE = 'https://api.giphy.com/v1/gifs';

export function useGiphy(apiKey: string) {
  const [gifs, setGifs] = useState<GiphyGif[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [total, setTotal] = useState(0);

  const fetchTrending = useCallback(async (offset = 0) => {
    if (!apiKey) { setError('No API key set'); return; }
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`${GIPHY_BASE}/trending?api_key=${apiKey}&limit=24&offset=${offset}&rating=g`);
      if (!res.ok) throw new Error(`GIPHY error: ${res.status}`);
      const json = await res.json();
      setGifs(prev => offset === 0 ? json.data : [...prev, ...json.data]);
      setTotal(json.pagination.total_count);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to fetch');
    } finally {
      setLoading(false);
    }
  }, [apiKey]);

  const search = useCallback(async (query: string, offset = 0) => {
    if (!apiKey) { setError('No API key set'); return; }
    if (!query.trim()) { fetchTrending(); return; }
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`${GIPHY_BASE}/search?api_key=${apiKey}&q=${encodeURIComponent(query)}&limit=24&offset=${offset}&rating=g`);
      if (!res.ok) throw new Error(`GIPHY error: ${res.status}`);
      const json = await res.json();
      setGifs(prev => offset === 0 ? json.data : [...prev, ...json.data]);
      setTotal(json.pagination.total_count);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to fetch');
    } finally {
      setLoading(false);
    }
  }, [apiKey, fetchTrending]);

  const clear = useCallback(() => { setGifs([]); setError(null); setTotal(0); }, []);

  return { gifs, loading, error, total, fetchTrending, search, clear };
}
