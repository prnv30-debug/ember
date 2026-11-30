import { useCallback, useState } from 'react';

const BADGE_PALETTE = [
  { name: 'Ink', hex: '#0A0A0A' },
  { name: 'Paper', hex: '#FFFFFF' },
  { name: 'Sodium', hex: '#F3ACF0' },
  { name: 'Blue', hex: '#2370E8' },
  { name: 'Pink', hex: '#D873B3' },
  { name: 'Green', hex: '#2BA676' },
  { name: 'Lavender', hex: '#A98BF7' },
  { name: 'Coral', hex: '#FF5A5A' },
  { name: 'Mint', hex: '#22C98A' },
];

type ToolMode = 'pen' | 'erase' | 'fill' | 'mirror';

function createInitialGrid(): number[] {
  const grid = new Array<number>(256).fill(1); // Paper
  for (let y = 3; y < 13; y++) {
    for (let x = 3; x < 13; x++) {
      if (x === 3 || x === 12 || y === 3 || y === 12) {
        grid[y * 16 + x] = 0; // Ink frame
      } else if ((x + y) % 2 === 0) {
        grid[y * 16 + x] = 2; // Sodium
      } else {
        grid[y * 16 + x] = 3; // Blue
      }
    }
  }
  return grid;
}

export function PixelBadgeStudio() {
  const [grid, setGrid] = useState<number[]>(createInitialGrid);
  const [history, setHistory] = useState<number[][]>([]);
  const [selectedColor, setSelectedColor] = useState(0);
  const [tool, setTool] = useState<ToolMode>('pen');
  const [cursor, setCursor] = useState<{ x: number; y: number }>({ x: 7, y: 7 });

  const commitGrid = useCallback((next: number[]) => {
    setGrid((prev) => {
      setHistory((h) => [...h.slice(-19), prev]);
      return next;
    });
  }, []);

  const paintAt = (x: number, y: number) => {
    const idx = y * 16 + x;
    if (tool === 'fill') {
      const targetColor = grid[idx];
      if (targetColor === selectedColor) return;
      const next = [...grid];
      const queue: Array<[number, number]> = [[x, y]];
      const seen = new Set<number>();
      while (queue.length > 0) {
        const [cx, cy] = queue.shift()!;
        const cIdx = cy * 16 + cx;
        if (seen.has(cIdx) || next[cIdx] !== targetColor) continue;
        seen.add(cIdx);
        next[cIdx] = selectedColor;
        if (cx > 0) queue.push([cx - 1, cy]);
        if (cx < 15) queue.push([cx + 1, cy]);
        if (cy > 0) queue.push([cx, cy - 1]);
        if (cy < 15) queue.push([cx, cy + 1]);
      }
      commitGrid(next);
      return;
    }

    const colorToSet = tool === 'erase' ? 1 : selectedColor;
    const next = [...grid];
    next[idx] = colorToSet;
    if (tool === 'mirror') {
      next[y * 16 + (15 - x)] = colorToSet;
    }
    commitGrid(next);
  };

  const handleUndo = () => {
    if (history.length === 0) return;
    const prev = history[history.length - 1];
    setHistory((h) => h.slice(0, -1));
    setGrid(prev);
  };

  const handleRandom = () => {
    const next = new Array<number>(256).fill(1);
    for (let y = 0; y < 16; y++) {
      for (let x = 0; x < 8; x++) {
        const c = Math.random() > 0.45 ? Math.floor(Math.random() * 9) : 1;
        next[y * 16 + x] = c;
        next[y * 16 + (15 - x)] = c;
      }
    }
    commitGrid(next);
  };

  const handleClear = () => {
    commitGrid(new Array<number>(256).fill(1));
  };

  const handleDownloadSvg = () => {
    const rects = grid
      .map((colorIdx, i) => {
        const x = i % 16;
        const y = Math.floor(i / 16);
        return `<rect x="${x * 16}" y="${y * 16}" width="16" height="16" fill="${BADGE_PALETTE[colorIdx].hex}"/>`;
      })
      .join('');
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" shape-rendering="crispEdges">${rects}</svg>`;
    const blob = new Blob([svg], { type: 'image/svg+xml' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'clearly-badge-16x16.svg';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 500);
  };

  const handleGridKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      setCursor((c) => ({ ...c, x: Math.min(15, c.x + 1) }));
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      setCursor((c) => ({ ...c, x: Math.max(0, c.x - 1) }));
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      setCursor((c) => ({ ...c, y: Math.min(15, c.y + 1) }));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setCursor((c) => ({ ...c, y: Math.max(0, c.y - 1) }));
    } else if (e.key === ' ' || e.key === 'Enter') {
      e.preventDefault();
      paintAt(cursor.x, cursor.y);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_240px] gap-6 items-start">
      <div className="space-y-4">
        {/* Palette */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="t-micro mr-1">(Palette)</span>
          {BADGE_PALETTE.map((swatch, idx) => (
            <button
              key={swatch.name}
              type="button"
              onClick={() => setSelectedColor(idx)}
              aria-label={`Color ${swatch.name}`}
              aria-pressed={selectedColor === idx}
              className="w-8 h-8 border border-[var(--rule-color)] cursor-pointer"
              style={{
                backgroundColor: swatch.hex,
                outline:
                  selectedColor === idx ? '3px solid var(--fg)' : 'none',
                outlineOffset: '2px',
              }}
            />
          ))}
        </div>

        {/* Tools & Actions */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="seg-group" role="group" aria-label="Pixel editor tools">
            {(['pen', 'erase', 'fill', 'mirror'] as ToolMode[]).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setTool(t)}
                aria-pressed={tool === t}
                className="chip-toggle capitalize"
              >
                {t}
              </button>
            ))}
          </div>
          <button type="button" onClick={handleUndo} className="chip-toggle">
            Undo
          </button>
          <button type="button" onClick={handleRandom} className="chip-toggle">
            Random
          </button>
          <button type="button" onClick={handleClear} className="chip-toggle">
            Clear
          </button>
        </div>

        {/* 16x16 Grid */}
        <div
          tabIndex={0}
          onKeyDown={handleGridKeyDown}
          aria-label="16 by 16 pixel badge editor. Use arrow keys and Space to paint."
          className="inline-grid grid-cols-16 border-2 border-[var(--rule-color)] bg-[var(--paper)] select-none"
          style={{
            gridTemplateColumns: 'repeat(16, minmax(0, 1fr))',
            width: 'min(100%, 352px)',
          }}
        >
          {grid.map((colorIdx, i) => {
            const x = i % 16;
            const y = Math.floor(i / 16);
            const isCursor = cursor.x === x && cursor.y === y;
            return (
              <button
                key={i}
                type="button"
                tabIndex={-1}
                onClick={() => {
                  setCursor({ x, y });
                  paintAt(x, y);
                }}
                aria-label={`Cell ${x + 1},${y + 1}`}
                className="aspect-square border-r border-b border-[#0A0A0A]/15 p-0 cursor-crosshair"
                style={{
                  backgroundColor: BADGE_PALETTE[colorIdx].hex,
                  outline: isCursor ? '2px solid #2370E8' : 'none',
                  outlineOffset: '-2px',
                }}
              />
            );
          })}
        </div>
        <p className="t-micro opacity-80">
          Keyboard: Arrow keys move cursor · Space/Enter paints pixel.
        </p>
      </div>

      {/* Live SVG Preview + Download */}
      <div className="border border-[var(--rule-color)] p-4 space-y-4">
        <span className="t-micro block">(Live Emblem Preview)</span>
        <svg
          viewBox="0 0 16 16"
          className="w-40 h-40 border border-[var(--rule-color)] block"
          shapeRendering="crispEdges"
          role="img"
          aria-label="Live 16 by 16 pixel ember emblem"
        >
          {grid.map((colorIdx, i) => (
            <rect
              key={i}
              x={i % 16}
              y={Math.floor(i / 16)}
              width={1}
              height={1}
              fill={BADGE_PALETTE[colorIdx].hex}
            />
          ))}
        </svg>
        <button
          type="button"
          onClick={handleDownloadSvg}
          className="btn-primary btn-sm w-full"
        >
          Download .svg
        </button>
      </div>
    </div>
  );
}
