import { useEffect, useRef } from 'react';
import { getBitmapRects } from '../data/bitmapGlyphs';

interface BitmapWordmarkProps {
  text?: string;
  className?: string;
  fullWidth?: boolean;
  label?: string;
}

export function BitmapWordmark({
  text = 'CLEARLY/27',
  className = '',
  fullWidth = false,
  label,
}: BitmapWordmarkProps) {
  const { rects, cols, rows } = getBitmapRects(text);

  return (
    <svg
      viewBox={`0 0 ${cols} ${rows}`}
      preserveAspectRatio={fullWidth ? 'xMidYMid meet' : 'xMinYMid meet'}
      role="img"
      aria-label={label ?? text}
      className={
        fullWidth
          ? `w-full h-auto block ${className}`
          : `w-[168px] sm:w-[210px] md:w-[262.5px] h-auto block ${className}`
      }
      shapeRendering="crispEdges"
    >
      {rects.map((pt, idx) => (
        <rect
          key={idx}
          x={pt.x}
          y={pt.y}
          width={1}
          height={1}
          fill="currentColor"
        />
      ))}
    </svg>
  );
}

interface BitmapCanvasDisplayProps {
  text: string;
  aspectClass?: string;
  accentColor?: string;
  onClick?: () => void;
  ariaLabel?: string;
}

export function BitmapCanvasDisplay({
  text,
  aspectClass = 'aspect-[31/16] md:aspect-[39/7.2]',
  accentColor,
  onClick,
  ariaLabel,
}: BitmapCanvasDisplayProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const render = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const w = parent.clientWidth || 600;
      const h = parent.clientHeight || 180;
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);

      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);

      const styles = getComputedStyle(parent);
      const fg = accentColor || styles.color || '#0A0A0A';

      const { rects, cols, rows } = getBitmapRects(text);
      const cell = Math.max(2, Math.floor(Math.min(w / cols, h / rows)));
      const drawW = cols * cell;
      const drawH = rows * cell;
      const ox = Math.floor((w - drawW) / 2);
      const oy = Math.floor((h - drawH) / 2);

      // Subtle low-res pixel matrix backdrop grid
      ctx.fillStyle = fg;
      ctx.globalAlpha = 0.08;
      for (let gx = ox; gx < ox + drawW; gx += cell) {
        for (let gy = oy; gy < oy + drawH; gy += cell) {
          ctx.fillRect(gx, gy, Math.max(1, cell - 1), Math.max(1, cell - 1));
        }
      }

      ctx.globalAlpha = 1;
      ctx.fillStyle = fg;
      for (const pt of rects) {
        ctx.fillRect(
          ox + pt.x * cell,
          oy + pt.y * cell,
          Math.max(1, cell - 1),
          Math.max(1, cell - 1),
        );
      }
    };

    render();
    const ro = new ResizeObserver(render);
    if (canvas.parentElement) ro.observe(canvas.parentElement);
    return () => ro.disconnect();
  }, [text, accentColor]);

  if (onClick) {
    return (
      <button
        type="button"
        onClick={onClick}
        aria-label={ariaLabel ?? `Display ${text}, activate to cycle`}
        className={`w-full ${aspectClass} block bg-transparent border-0 p-0 cursor-pointer relative hover:opacity-90 active:translate-y-px`}
      >
        <canvas ref={canvasRef} className="w-full h-full block" />
      </button>
    );
  }

  return (
    <div className={`w-full ${aspectClass} relative`} aria-label={ariaLabel ?? text}>
      <canvas ref={canvasRef} className="w-full h-full block" />
    </div>
  );
}
