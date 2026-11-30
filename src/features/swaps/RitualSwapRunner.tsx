import { useEffect, useState } from 'react';
import { SWAP_CATALOG } from '../../data/mockData';
import { getRankedSwaps, useEmberStore } from '../../store/useEmberStore';
import type { SwapId } from '../../types/ember';
import { playSoftTone, triggerSafeVibration } from '../../utils/platform';

interface RitualSwapRunnerProps {
  initialSwapId?: SwapId;
  logId?: string;
  onComplete?: (swapId: SwapId, rating: 1 | 2 | 3 | 4 | 5) => void;
}

export function RitualSwapRunner({
  initialSwapId,
  logId,
  onComplete,
}: RitualSwapRunnerProps) {
  const { swapStats, settings, rateSwapOutcome, triggerScreenPulse } =
    useEmberStore();
  const rankedSwaps = getRankedSwaps(swapStats);

  const [selectedId, setSelectedId] = useState<SwapId>(
    initialSwapId ?? rankedSwaps[0].id,
  );
  const [phase, setPhase] = useState<'pick' | 'active' | 'rate' | 'done'>('pick');
  const [secondsLeft, setSecondsLeft] = useState(60);
  const [activePad, setActivePad] = useState(0);
  const [tapScore, setTapScore] = useState(0);
  const [coldChecklist, setColdChecklist] = useState([false, false, false]);
  const [chosenRating, setChosenRating] = useState<1 | 2 | 3 | 4 | 5 | null>(null);

  const activeSwap =
    SWAP_CATALOG.find((s) => s.id === selectedId) ?? SWAP_CATALOG[0];

  useEffect(() => {
    if (phase !== 'active') return;
    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(timer);
          setPhase('rate');
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [phase]);

  useEffect(() => {
    if (phase !== 'active' || selectedId !== 'tap_rhythm') return;
    const beat = window.setInterval(() => {
      setActivePad((prev) => (prev + 1) % 4);
    }, 950);
    return () => window.clearInterval(beat);
  }, [phase, selectedId]);

  const startSwap = (id: SwapId) => {
    setSelectedId(id);
    setSecondsLeft(60);
    setTapScore(0);
    setColdChecklist([false, false, false]);
    setChosenRating(null);
    setPhase('active');
  };

  const handlePadTap = (idx: number) => {
    const hit = idx === activePad;
    if (hit) {
      setTapScore((s) => s + 1);
      setActivePad((prev) => (prev + 1 + Math.floor(Math.random() * 2)) % 4);
    }
    if (settings.hapticsEnabled) {
      const ok = triggerSafeVibration(hit ? 20 : 10);
      if (!ok) triggerScreenPulse();
    }
    if (settings.soundEnabled) {
      playSoftTone(hit ? 330 : 220, 120, 0.035);
    }
  };

  const handleRate = (rating: 1 | 2 | 3 | 4 | 5) => {
    setChosenRating(rating);
    rateSwapOutcome(selectedId, rating, logId);
    setPhase('done');
    onComplete?.(selectedId, rating);
  };

  const squeezePhase =
    Math.floor((60 - secondsLeft) / 5) % 2 === 0
      ? 'Squeeze gently (5s)'
      : 'Release & soften (5s)';
  const strawPhase =
    (60 - secondsLeft) % 9 < 3
      ? 'Inhale through nose (3s)'
      : 'Exhale through straw (6s)';

  return (
    <div className="border border-[var(--rule-color)] p-5 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--rule-color)] pb-3">
        <div>
          <span className="t-micro block">(60s Physical Substitute)</span>
          <h2 className="t-h2 mt-1">
            {phase === 'pick' ? 'Ranked Ritual Swaps' : activeSwap.title}
          </h2>
        </div>
        {phase === 'active' && (
          <span className="t-h2 t-num border border-[var(--rule-color)] px-3 py-1">
            {secondsLeft}s
          </span>
        )}
      </div>

      {phase === 'pick' && (
        <div className="border-t border-[var(--rule-color)]">
          {rankedSwaps.map((swap, index) => (
            <button
              key={swap.id}
              type="button"
              onClick={() => startSwap(swap.id)}
              className="w-full py-3.5 px-2 border-b border-[var(--rule-color)] flex items-center justify-between gap-4 text-left bg-transparent text-[var(--fg)] hover:bg-[var(--fg)] hover:text-[var(--bg)] cursor-pointer"
            >
              <div>
                <span className="t-small font-semibold block">
                  #{index + 1} · {swap.title}
                </span>
                <span className="t-micro opacity-80">{swap.subtitle}</span>
              </div>
              <span className="t-small t-num shrink-0">
                {swap.stat.avgRating > 0 ? `${swap.stat.avgRating.toFixed(1)}/5` : 'NEW'}
              </span>
            </button>
          ))}
        </div>
      )}

      {phase === 'active' && (
        <div className="space-y-5">
          {selectedId === 'tap_rhythm' && (
            <div className="space-y-3">
              <div className="flex items-center justify-between t-micro">
                <span>Tap the lit square pad</span>
                <span className="t-num">BEATS: {tapScore}</span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {[0, 1, 2, 3].map((idx) => {
                  const isLit = idx === activePad;
                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => handlePadTap(idx)}
                      className="h-20 border border-[var(--rule-color)] t-small font-semibold cursor-pointer"
                      style={{
                        backgroundColor: isLit ? 'var(--blue)' : 'transparent',
                        color: isLit ? 'var(--paper)' : 'var(--fg)',
                      }}
                    >
                      {isLit ? 'TAP' : `PAD ${idx + 1}`}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {selectedId === 'hand_squeeze' && (
            <div className="border border-[var(--rule-color)] p-6 text-center space-y-2">
              <p className="t-h2">{squeezePhase}</p>
              <p className="t-small">
                5s clench · 5s release. Keep jaw and shoulders loose.
              </p>
            </div>
          )}

          {selectedId === 'cold_water' && (
            <div className="space-y-2">
              {activeSwap.steps.map((stepText, idx) => {
                const done = coldChecklist[idx];
                return (
                  <button
                    key={stepText}
                    type="button"
                    onClick={() =>
                      setColdChecklist((prev) =>
                        prev.map((v, i) => (i === idx ? !v : v)),
                      )
                    }
                    aria-pressed={done}
                    className="w-full chip-toggle justify-start text-left py-3 h-auto"
                  >
                    [{done ? 'X' : ' '}] {stepText}
                  </button>
                );
              })}
            </div>
          )}

          {selectedId === 'straw_breath' && (
            <div className="border border-[var(--rule-color)] p-6 text-center space-y-2">
              <p className="t-h2">{strawPhase}</p>
              <p className="t-small">
                Exhale gently through pursed lips to lengthen vagal tone.
              </p>
            </div>
          )}

          {selectedId === 'window_walk' && (
            <ul className="border-t border-[var(--rule-color)]">
              {activeSwap.steps.map((s) => (
                <li key={s} className="py-3 border-b border-[var(--rule-color)] t-small">
                  {s}
                </li>
              ))}
            </ul>
          )}

          <div className="flex flex-wrap justify-between gap-3">
            <button
              type="button"
              onClick={() => setPhase('pick')}
              className="btn-outline btn-sm"
            >
              Switch Swap
            </button>
            <button
              type="button"
              onClick={() => setPhase('rate')}
              className="btn-primary btn-sm"
            >
              Finish &amp; Rate
            </button>
          </div>
        </div>
      )}

      {phase === 'rate' && (
        <div className="space-y-4">
          <p className="t-body">
            Rate <strong>{activeSwap.title}</strong> (1–5). Rankings update automatically.
          </p>
          <div className="seg-group">
            {([1, 2, 3, 4, 5] as const).map((star) => (
              <button
                key={star}
                type="button"
                onClick={() => handleRate(star)}
                className="chip-toggle t-num px-5"
              >
                {star} / 5
              </button>
            ))}
          </div>
        </div>
      )}

      {phase === 'done' && (
        <div className="border border-[var(--rule-color)] p-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="t-small font-semibold">
              Rated {chosenRating}/5 · +10 Calm Points
            </p>
            <p className="t-micro opacity-80">Swap ranking updated.</p>
          </div>
          <button
            type="button"
            onClick={() => setPhase('pick')}
            className="btn-outline btn-sm"
          >
            Run Another
          </button>
        </div>
      )}
    </div>
  );
}
