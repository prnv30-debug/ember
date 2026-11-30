import { useMemo, useState } from 'react';

const PALETTES: Array<[string, string, string, string]> = [
  ['#0A0A0A', '#F3ACF0', '#2370E8', '#FFFFFF'],
  ['#0A0A0A', '#22C98A', '#D873B3', '#FFFFFF'],
  ['#0A0A0A', '#A98BF7', '#FF5A5A', '#F3ACF0'],
];

interface PixelPortraitProps {
  seed: string;
  name: string;
  size?: number;
}

export function PixelPortrait({ seed, name, size = 96 }: PixelPortraitProps) {
  const [hovered, setHovered] = useState(false);

  const hash = useMemo(() => {
    let h = 2166136261;
    for (let i = 0; i < seed.length; i++) {
      h ^= seed.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return Math.abs(h);
  }, [seed]);

  const baseIdx = hash % PALETTES.length;
  const palette = hovered
    ? PALETTES[(baseIdx + 1) % PALETTES.length]
    : PALETTES[baseIdx];

  // Symmetric 32x32 portrait matrix built in 2x2 pixel blocks (16x16 logical -> 32x32)
  const cells = useMemo(() => {
    const rects: Array<{ x: number; y: number; c: number }> = [];
    for (let y = 0; y < 32; y += 2) {
      for (let x = 0; x < 16; x += 2) {
        const distCenter = Math.abs(x - 14) + Math.abs(y - 14);
        const bit = ((hash >> ((x + y) % 24)) ^ (x * 7 + y * 13)) & 7;
        let colorIdx = 1; // background tint
        if (y >= 4 && y <= 26 && distCenter < 16) {
          colorIdx = bit < 2 ? 0 : bit < 5 ? 3 : 2;
        }
        // Eyes
        if (y === 12 && (x === 10 || x === 12)) {
          colorIdx = 0;
        }
        // Shoulders
        if (y >= 26 && x >= 4) {
          colorIdx = (x + y) % 4 === 0 ? 2 : 0;
        }
        rects.push({ x, y, c: colorIdx });
        rects.push({ x: 30 - x, y, c: colorIdx });
      }
    }
    return rects;
  }, [hash]);

  return (
    <div
      tabIndex={0}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocus={() => setHovered(true)}
      onBlur={() => setHovered(false)}
      className="inline-block border border-[var(--rule-color)] bg-[var(--paper)] shrink-0 cursor-pointer"
      style={{ width: size, height: size }}
    >
      <svg
        viewBox="0 0 32 32"
        width={size}
        height={size}
        role="img"
        aria-label={`32 by 32 pixel portrait of ${name}`}
        shapeRendering="crispEdges"
        className="block w-full h-full"
      >
        {cells.map((cell, idx) => (
          <rect
            key={idx}
            x={cell.x}
            y={cell.y}
            width={2}
            height={2}
            fill={palette[cell.c]}
          />
        ))}
      </svg>
    </div>
  );
}
