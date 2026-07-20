import { useState, useRef, useEffect, useCallback } from 'react';
import { drawFrame, downloadCanvas, createAnimatedGif } from '../utils/gifCreator';
import type { CaptionOptions } from '../utils/gifCreator';
import type { GiphyGif } from '../types/giphy';

interface Props {
  selectedGif?: GiphyGif | null;
  onClearGif: () => void;
}

const DEFAULT_OPTS: CaptionOptions = {
  topText: 'WHEN YOU REALIZE',
  bottomText: 'IT\'S FRIDAY',
  fontSize: 36,
  fontColor: '#ffffff',
  strokeColor: '#000000',
  animated: true,
  animationType: 'typewriter',
};

export default function CreatorTab({ selectedGif, onClearGif }: Props) {
  const [opts, setOpts] = useState<CaptionOptions>(DEFAULT_OPTS);
  const [imgSrc, setImgSrc] = useState<string | null>(null);
  const [imgLoaded, setImgLoaded] = useState(false);
  const [gifOutput, setGifOutput] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [preview, setPreview] = useState(1);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const imgRef = useRef<HTMLImageElement | null>(null);
  const animFrameRef = useRef<number>(0);
  const animProgressRef = useRef(0);
  const animDirRef = useRef(1);
  const animatingRef = useRef(false);

  // Load from selected GIF
  useEffect(() => {
    if (selectedGif) {
      setImgSrc(selectedGif.images.downsized.url);
      setImgLoaded(false);
      setGifOutput(null);
    }
  }, [selectedGif]);

  // Redraw canvas whenever opts or imgLoaded changes
  useEffect(() => {
    if (!imgLoaded || !canvasRef.current || !imgRef.current) return;
    drawFrame(canvasRef.current, imgRef.current, opts, preview);
  }, [opts, imgLoaded, preview]);

  // Animate preview loop
  const startAnim = useCallback(() => {
    if (animatingRef.current) return;
    animatingRef.current = true;
    const tick = () => {
      if (!animatingRef.current) return;
      animProgressRef.current += 0.02 * animDirRef.current;
      if (animProgressRef.current >= 1) { animProgressRef.current = 1; animDirRef.current = -1; }
      if (animProgressRef.current <= 0) { animProgressRef.current = 0; animDirRef.current = 1; }
      setPreview(animProgressRef.current);
      animFrameRef.current = requestAnimationFrame(tick);
    };
    animFrameRef.current = requestAnimationFrame(tick);
  }, []);

  const stopAnim = useCallback(() => {
    animatingRef.current = false;
    cancelAnimationFrame(animFrameRef.current);
    setPreview(1);
    animProgressRef.current = 0;
    animDirRef.current = 1;
  }, []);

  useEffect(() => {
    if (opts.animated && opts.animationType !== 'none' && imgLoaded) startAnim();
    else stopAnim();
    return () => stopAnim();
  }, [opts.animated, opts.animationType, imgLoaded, startAnim, stopAnim]);

  function loadImage(src: string) {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      imgRef.current = img;
      if (canvasRef.current) {
        const maxW = 600;
        const scale = Math.min(1, maxW / img.naturalWidth);
        canvasRef.current.width = img.naturalWidth * scale;
        canvasRef.current.height = img.naturalHeight * scale;
        setImgLoaded(true);
      }
    };
    img.onerror = () => {
      // If CORS fails for GIF URL, try without crossOrigin
      const fallback = new Image();
      fallback.onload = () => {
        imgRef.current = fallback;
        if (canvasRef.current) {
          const maxW = 600;
          const scale = Math.min(1, maxW / fallback.naturalWidth);
          canvasRef.current.width = fallback.naturalWidth * scale;
          canvasRef.current.height = fallback.naturalHeight * scale;
          setImgLoaded(true);
        }
      };
      fallback.src = src;
    };
    img.src = src;
  }

  useEffect(() => {
    if (imgSrc) loadImage(imgSrc);
  }, [imgSrc]);

  function handleFileUpload(file: File) {
    if (!file.type.startsWith('image/')) return;
    setGifOutput(null);
    onClearGif();
    const reader = new FileReader();
    reader.onload = e => {
      setImgSrc(e.target?.result as string);
      setImgLoaded(false);
    };
    reader.readAsDataURL(file);
  }

  function handleDrop(e: React.DragEvent) {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) handleFileUpload(file);
  }

  async function handleCreateGif() {
    if (!canvasRef.current || !imgRef.current) return;
    setCreating(true);
    setGifOutput(null);
    try {
      const url = await createAnimatedGif(canvasRef.current, imgRef.current, opts);
      setGifOutput(url);
    } catch (e) {
      alert('GIF creation failed: ' + (e instanceof Error ? e.message : String(e)));
    } finally {
      setCreating(false);
      if (opts.animated && opts.animationType !== 'none') startAnim();
    }
  }

  function downloadGif() {
    if (!gifOutput) return;
    const a = document.createElement('a');
    a.download = 'caption-gif.gif';
    a.href = gifOutput;
    a.click();
  }

  const set = (k: keyof CaptionOptions) => (v: unknown) =>
    setOpts(prev => ({ ...prev, [k]: v }));

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Left: canvas + upload */}
      <div className="space-y-4">
        {!imgLoaded ? (
          <div
            onDrop={handleDrop}
            onDragOver={e => { e.preventDefault(); setDragging(true); }}
            onDragLeave={() => setDragging(false)}
            onClick={() => document.getElementById('file-input')?.click()}
            className="rounded-2xl border-2 border-dashed flex flex-col items-center justify-center cursor-pointer transition-all select-none"
            style={{
              minHeight: 280,
              borderColor: dragging ? '#7c3aed' : '#2d2d4e',
              background: dragging ? '#1a1040' : '#111124',
            }}
          >
            <div className="text-5xl mb-3">{selectedGif ? '⏳' : '🖼️'}</div>
            <p className="text-gray-300 font-medium text-sm">
              {selectedGif ? 'Loading selected GIF...' : 'Drop an image or click to upload'}
            </p>
            <p className="text-gray-600 text-xs mt-1">PNG, JPG, GIF supported</p>
            <input
              id="file-input"
              type="file"
              accept="image/*"
              className="hidden"
              onChange={e => e.target.files?.[0] && handleFileUpload(e.target.files[0])}
            />
          </div>
        ) : (
          <div className="space-y-3">
            <div className="rounded-xl overflow-hidden" style={{ background: '#111124' }}>
              <canvas ref={canvasRef} className="w-full h-auto block" />
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => document.getElementById('file-input')?.click()}
                className="flex-1 py-2 rounded-xl text-sm font-medium transition-all"
                style={{ background: '#1e1e35', color: '#94a3b8', border: '1px solid #2d2d4e' }}
              >
                Change Image
              </button>
              <button
                onClick={() => { setImgSrc(null); setImgLoaded(false); setGifOutput(null); onClearGif(); stopAnim(); }}
                className="px-4 py-2 rounded-xl text-sm font-medium transition-all"
                style={{ background: '#1f1010', color: '#f87171', border: '1px solid #4d2020' }}
              >
                Clear
              </button>
              <input
                id="file-input"
                type="file"
                accept="image/*"
                className="hidden"
                onChange={e => e.target.files?.[0] && handleFileUpload(e.target.files[0])}
              />
            </div>
          </div>
        )}

        {/* Output GIF */}
        {gifOutput && (
          <div className="space-y-3">
            <div className="rounded-xl overflow-hidden" style={{ background: '#0a0a14' }}>
              <img src={gifOutput} alt="Generated GIF" className="w-full h-auto block" />
            </div>
            <button
              onClick={downloadGif}
              className="w-full py-3 rounded-xl font-semibold text-sm text-white"
              style={{ background: 'linear-gradient(135deg, #16a34a, #15803d)' }}
            >
              Download GIF
            </button>
          </div>
        )}
      </div>

      {/* Right: controls */}
      <div className="space-y-4">
        <h3 className="font-semibold text-gray-200 text-sm uppercase tracking-wider">Caption</h3>

        <div className="space-y-3">
          <div>
            <label className="block text-xs text-gray-500 mb-1">Top Text</label>
            <input
              value={opts.topText}
              onChange={e => set('topText')(e.target.value)}
              placeholder="Top caption..."
              className="w-full px-3 py-2 rounded-lg text-sm outline-none"
              style={{ background: '#1a1a2e', border: '1px solid #2d2d4e', color: '#e2e8f0' }}
            />
          </div>
          <div>
            <label className="block text-xs text-gray-500 mb-1">Bottom Text</label>
            <input
              value={opts.bottomText}
              onChange={e => set('bottomText')(e.target.value)}
              placeholder="Bottom caption..."
              className="w-full px-3 py-2 rounded-lg text-sm outline-none"
              style={{ background: '#1a1a2e', border: '1px solid #2d2d4e', color: '#e2e8f0' }}
            />
          </div>
        </div>

        <div className="grid grid-cols-3 gap-3">
          <div>
            <label className="block text-xs text-gray-500 mb-1">Font Size</label>
            <input
              type="range" min="16" max="72" value={opts.fontSize}
              onChange={e => set('fontSize')(+e.target.value)}
              className="w-full accent-purple-500"
            />
            <span className="text-xs text-gray-600">{opts.fontSize}px</span>
          </div>
          <div>
            <label className="block text-xs text-gray-500 mb-1">Text Color</label>
            <input
              type="color" value={opts.fontColor}
              onChange={e => set('fontColor')(e.target.value)}
              className="w-full h-8 rounded cursor-pointer border-0"
              style={{ background: 'none' }}
            />
          </div>
          <div>
            <label className="block text-xs text-gray-500 mb-1">Outline</label>
            <input
              type="color" value={opts.strokeColor}
              onChange={e => set('strokeColor')(e.target.value)}
              className="w-full h-8 rounded cursor-pointer border-0"
              style={{ background: 'none' }}
            />
          </div>
        </div>

        <div className="rounded-xl p-4 space-y-3" style={{ background: '#111124', border: '1px solid #1e1e35' }}>
          <div className="flex items-center justify-between">
            <label className="text-sm font-medium text-gray-300">Animate Caption</label>
            <button
              onClick={() => set('animated')(!opts.animated)}
              className="relative w-12 h-6 rounded-full transition-all"
              style={{ background: opts.animated ? '#7c3aed' : '#2d2d4e' }}
            >
              <span
                className="absolute top-1 w-4 h-4 bg-white rounded-full transition-all"
                style={{ left: opts.animated ? '26px' : '2px' }}
              />
            </button>
          </div>

          {opts.animated && (
            <div>
              <label className="block text-xs text-gray-500 mb-2">Animation Style</label>
              <div className="flex gap-2">
                {(['typewriter', 'fade', 'none'] as const).map(type => (
                  <button
                    key={type}
                    onClick={() => set('animationType')(type)}
                    className="flex-1 py-2 rounded-lg text-xs font-medium transition-all capitalize"
                    style={{
                      background: opts.animationType === type ? '#7c3aed' : '#1e1e35',
                      color: opts.animationType === type ? '#fff' : '#94a3b8',
                      border: '1px solid #2d2d4e',
                    }}
                  >
                    {type}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="flex gap-3 pt-2">
          <button
            disabled={!imgLoaded}
            onClick={() => { if (canvasRef.current) downloadCanvas(canvasRef.current, 'meme.png'); }}
            className="flex-1 py-3 rounded-xl font-semibold text-sm transition-all disabled:opacity-40"
            style={{ background: '#1e1e35', color: '#e2e8f0', border: '1px solid #2d2d4e' }}
          >
            Save as PNG
          </button>
          <button
            disabled={!imgLoaded || creating}
            onClick={handleCreateGif}
            className="flex-1 py-3 rounded-xl font-semibold text-sm text-white transition-all disabled:opacity-40"
            style={{ background: creating ? '#4c1d95' : 'linear-gradient(135deg, #7c3aed, #db2777)' }}
          >
            {creating ? 'Creating GIF...' : 'Export as GIF'}
          </button>
        </div>

        <p className="text-xs text-gray-600 text-center">
          GIF export uses canvas animation. For best results, use a static image.
        </p>
      </div>
    </div>
  );
}
