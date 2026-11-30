import { type ReactNode, useEffect, useRef, useState } from 'react';

const TRAIL_TOKENS = [
  '#2370E8',
  '#D873B3',
  '#2BA676',
  '#A98BF7',
  '#22C98A',
  '#FF5A5A',
];

function isMotionActive(): boolean {
  if (typeof window === 'undefined') return false;
  const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  return !reduced && document.documentElement.classList.contains('motion-on');
}

export function PixelCursorTrail() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const particles: Array<{
      x: number;
      y: number;
      color: string;
      life: number;
      size: number;
    }> = [];

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    let tick = 0;
    const onMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch' || !isMotionActive()) return;
      tick += 1;
      if (tick % 2 !== 0) return;
      const size = 10;
      particles.push({
        x: Math.floor(e.clientX / size) * size,
        y: Math.floor(e.clientY / size) * size,
        color: TRAIL_TOKENS[tick % TRAIL_TOKENS.length],
        life: 6,
        size,
      });
      if (particles.length > 24) particles.shift();
    };

    window.addEventListener('pointermove', onMove, { passive: true });

    const interval = window.setInterval(() => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      if (!isMotionActive()) {
        particles.length = 0;
        return;
      }
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        ctx.fillStyle = p.color;
        ctx.globalAlpha = p.life / 6;
        ctx.fillRect(p.x, p.y, p.size, p.size);
        p.life -= 1;
        if (p.life <= 0) particles.splice(i, 1);
      }
      ctx.globalAlpha = 1;
    }, 45);

    return () => {
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onMove);
      window.clearInterval(interval);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="fixed inset-0 pointer-events-none z-30 w-full h-full"
    />
  );
}

export function PixelRouteWipe({ routeKey }: { routeKey: string }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const firstRender = useRef(true);

  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    if (!isMotionActive()) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const cell = 32;
    const cols = Math.ceil(canvas.width / cell);
    const rows = Math.ceil(canvas.height / cell);
    let step = 0;
    const maxSteps = 5;

    const timer = window.setInterval(() => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      if (step >= maxSteps) {
        window.clearInterval(timer);
        return;
      }
      const density = (maxSteps - step) / maxSteps;
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          if (((r * 17 + c * 31 + step * 7) % 10) / 10 < density * 0.55) {
            ctx.fillStyle =
              (r + c + step) % 4 === 0 ? '#2370E8' : '#0A0A0A';
            ctx.fillRect(c * cell, r * cell, cell, cell);
          }
        }
      }
      step += 1;
    }, 42);

    return () => {
      window.clearInterval(timer);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    };
  }, [routeKey]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="fixed inset-0 pointer-events-none z-[120] w-full h-full"
    />
  );
}

export function RevealText({
  children,
  className = '',
}: {
  children: ReactNode;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [revealed, setRevealed] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setRevealed(true);
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setRevealed(true);
          io.disconnect();
        }
      },
      { threshold: 0.1 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      data-revealed={revealed ? 'true' : 'false'}
      className={`reveal-text ${className}`}
    >
      {children}
    </div>
  );
}

export function RevealBlock({
  children,
  className = '',
}: {
  children: ReactNode;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [revealed, setRevealed] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setRevealed(true);
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setRevealed(true);
          io.disconnect();
        }
      },
      { threshold: 0.08 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      data-revealed={revealed ? 'true' : 'false'}
      className={`reveal-block ${className}`}
    >
      {children}
    </div>
  );
}
