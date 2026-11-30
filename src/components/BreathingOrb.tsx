import { useEffect, useRef } from 'react';

export type BreathPhase = 'idle' | 'inhale' | 'hold' | 'exhale' | 'complete';

interface BreathingOrbProps {
  phase: BreathPhase;
  isHolding?: boolean;
  syncLevel?: number;
  size?: 'sm' | 'md' | 'lg';
  reducedMotion?: boolean;
  label?: string;
  sublabel?: string;
}

export function BreathingOrb({
  phase,
  isHolding = false,
  syncLevel = 0,
  size = 'lg',
  reducedMotion = false,
  label,
  sublabel,
}: BreathingOrbProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const boxSize =
    size === 'sm' ? 'w-24 h-24' : size === 'md' ? 'w-44 h-44' : 'w-64 h-64';

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const px = 256;
    canvas.width = px;
    canvas.height = px;

    let stepTick = 0;

    const draw = () => {
      ctx.clearRect(0, 0, px, px);
      const grid = 24;
      const cell = px / grid;
      const center = (grid - 1) / 2;

      const phaseRadius =
        phase === 'inhale'
          ? 10.5
          : phase === 'hold'
            ? 11
            : phase === 'exhale'
              ? 5.5
              : phase === 'complete'
                ? 9
                : isHolding
                  ? 9.5
                  : reducedMotion
                    ? 7.5
                    : stepTick % 2 === 0
                      ? 7.5
                      : 8.5;

      const styles = getComputedStyle(document.documentElement);
      const tok = (name: string, fallback: string) =>
        styles.getPropertyValue(name).trim() || fallback;

      const activeAccent =
        phase === 'inhale'
          ? tok('--blue', '#2370E8')
          : phase === 'hold'
            ? tok('--mint', '#22C98A')
            : phase === 'exhale'
              ? tok('--pink', '#D873B3')
              : tok('--lavender', '#A98BF7');

      const inkColor = tok('--ink', '#0A0A0A');
      const sodiumColor = tok('--sodium', '#F3ACF0');

      for (let y = 0; y < grid; y++) {
        for (let x = 0; x < grid; x++) {
          const dist = Math.max(Math.abs(x - center), Math.abs(y - center));
          if (dist <= phaseRadius) {
            const isBorder = dist > phaseRadius - 1.2;
            const isCore = dist < 3.5 - syncLevel * 0.5;
            ctx.fillStyle = isBorder
              ? inkColor
              : isCore
                ? sodiumColor
                : activeAccent;
            ctx.fillRect(x * cell, y * cell, cell - 1, cell - 1);
          } else if ((x + y) % 4 === 0) {
            ctx.fillStyle = inkColor;
            ctx.globalAlpha = 0.14;
            ctx.fillRect(x * cell, y * cell, cell - 1, cell - 1);
            ctx.globalAlpha = 1;
          }
        }
      }
    };

    draw();
    if (reducedMotion || phase !== 'idle') return;
    const id = window.setInterval(() => {
      stepTick += 1;
      draw();
    }, 640 + Math.round(syncLevel * 280));
    return () => window.clearInterval(id);
  }, [phase, isHolding, syncLevel, reducedMotion]);

  return (
    <div
      className={`relative ${boxSize} border border-[var(--rule-color)] bg-[var(--paper)] flex flex-col items-center justify-center select-none`}
      aria-live="polite"
    >
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="absolute inset-0 w-full h-full block"
      />
      <div className="relative z-10 bg-[var(--ink)] text-[var(--sodium)] px-3 py-1.5 text-center border border-[var(--paper)]">
        {label && (
          <span className="t-small font-semibold block leading-tight">
            {label}
          </span>
        )}
        {sublabel && (
          <span className="t-micro t-num block opacity-90">{sublabel}</span>
        )}
      </div>
    </div>
  );
}
