declare global {
  interface Window {
    gifshot: {
      createGIF: (options: Record<string, unknown>, callback: (obj: { error: boolean; image: string; errorCode?: string }) => void) => void;
    };
  }
}

export interface CaptionOptions {
  topText: string;
  bottomText: string;
  fontSize: number;
  fontColor: string;
  strokeColor: string;
  animated: boolean;
  animationType: 'typewriter' | 'fade' | 'none';
}

function drawMemeText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  fontSize: number,
  fontColor: string,
  strokeColor: string,
  align: 'top' | 'bottom',
) {
  if (!text) return;
  ctx.font = `bold ${fontSize}px Impact, Arial Black, sans-serif`;
  ctx.textAlign = 'center';
  ctx.fillStyle = fontColor;
  ctx.strokeStyle = strokeColor;
  ctx.lineWidth = fontSize / 10;
  ctx.lineJoin = 'round';

  const words = text.toUpperCase().split(' ');
  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    const test = current ? `${current} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && current) {
      lines.push(current);
      current = word;
    } else {
      current = test;
    }
  }
  if (current) lines.push(current);

  const lineH = fontSize * 1.2;
  const totalH = lines.length * lineH;

  if (align === 'top') {
    lines.forEach((line, i) => {
      const ly = y + fontSize + i * lineH;
      ctx.strokeText(line, x, ly);
      ctx.fillText(line, x, ly);
    });
  } else {
    lines.forEach((line, i) => {
      const ly = y - totalH + (i + 1) * lineH - 8;
      ctx.strokeText(line, x, ly);
      ctx.fillText(line, x, ly);
    });
  }
}

export function drawFrame(
  canvas: HTMLCanvasElement,
  img: HTMLImageElement,
  options: CaptionOptions,
  progress = 1, // 0–1 for animations
) {
  const ctx = canvas.getContext('2d')!;
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

  const { topText, bottomText, fontSize, fontColor, strokeColor, animationType } = options;
  const pad = 12;

  let topAlpha = 1;
  let bottomAlpha = 1;

  if (animationType === 'fade') {
    topAlpha = Math.min(1, progress * 2);
    bottomAlpha = Math.max(0, progress * 2 - 1);
  }

  const topStr = animationType === 'typewriter'
    ? topText.slice(0, Math.floor(topText.length * Math.min(1, progress * 2)))
    : topText;
  const bottomStr = animationType === 'typewriter'
    ? bottomText.slice(0, Math.floor(bottomText.length * Math.max(0, progress * 2 - 1)))
    : bottomText;

  ctx.globalAlpha = topAlpha;
  drawMemeText(ctx, topStr, canvas.width / 2, pad, canvas.width - pad * 2, fontSize, fontColor, strokeColor, 'top');

  ctx.globalAlpha = bottomAlpha;
  drawMemeText(ctx, bottomStr, canvas.width / 2, canvas.height - pad, canvas.width - pad * 2, fontSize, fontColor, strokeColor, 'bottom');

  ctx.globalAlpha = 1;
}

export function downloadCanvas(canvas: HTMLCanvasElement, filename = 'meme.png') {
  const link = document.createElement('a');
  link.download = filename;
  link.href = canvas.toDataURL('image/png');
  link.click();
}

export async function createAnimatedGif(
  canvas: HTMLCanvasElement,
  img: HTMLImageElement,
  options: CaptionOptions,
): Promise<string> {
  const FRAMES = 20;
  const frames: string[] = [];

  for (let i = 0; i <= FRAMES; i++) {
    const progress = i / FRAMES;
    drawFrame(canvas, img, options, progress);
    frames.push(canvas.toDataURL('image/png'));
  }

  return new Promise((resolve, reject) => {
    // gifshot is loaded via script tag — it attaches to window.gifshot
    if (!window.gifshot) {
      reject(new Error('gifshot not loaded'));
      return;
    }
    window.gifshot.createGIF({
      images: frames,
      gifWidth: canvas.width,
      gifHeight: canvas.height,
      interval: 0.08,
      numWorkers: 2,
    }, (obj) => {
      if (obj.error) reject(new Error(obj.errorCode || 'GIF creation failed'));
      else resolve(obj.image);
    });
  });
}
