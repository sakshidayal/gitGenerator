import { useState } from 'react';
import type { GiphyGif } from '../types/giphy';

interface Props {
  gif: GiphyGif;
  onSelect?: (gif: GiphyGif) => void;
}

export default function GifCard({ gif, onSelect }: Props) {
  const [copied, setCopied] = useState(false);
  const [hovered, setHovered] = useState(false);

  const src = gif.images.fixed_width.url;
  const w = parseInt(gif.images.fixed_width.width) || 200;
  const h = parseInt(gif.images.fixed_width.height) || 150;

  function copyLink() {
    navigator.clipboard.writeText(gif.images.original.url);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }

  function download() {
    const a = document.createElement('a');
    a.href = gif.images.original.url;
    a.download = `${gif.title || gif.id}.gif`;
    a.target = '_blank';
    a.click();
  }

  return (
    <div
      className="masonry-item relative rounded-lg overflow-hidden cursor-pointer group"
      style={{ aspectRatio: `${w}/${h}` }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <img
        src={src}
        alt={gif.title}
        className="w-full h-auto block"
        loading="lazy"
      />

      {hovered && (
        <div className="absolute inset-0 bg-black/60 flex flex-col items-center justify-center gap-2 transition-all">
          {gif.title && (
            <p className="text-white text-xs text-center px-2 font-medium line-clamp-2">{gif.title}</p>
          )}
          <div className="flex gap-2">
            <button
              onClick={copyLink}
              className="px-3 py-1 text-xs rounded-md font-semibold transition-colors"
              style={{ background: copied ? '#22c55e' : '#7c3aed', color: '#fff' }}
            >
              {copied ? 'Copied!' : 'Copy Link'}
            </button>
            <button
              onClick={download}
              className="px-3 py-1 text-xs rounded-md font-semibold bg-white/20 text-white hover:bg-white/30 transition-colors"
            >
              Save
            </button>
            {onSelect && (
              <button
                onClick={() => onSelect(gif)}
                className="px-3 py-1 text-xs rounded-md font-semibold transition-colors"
                style={{ background: '#db2777', color: '#fff' }}
              >
                Edit
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
