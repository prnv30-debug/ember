import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { BitmapCanvasDisplay } from '../../components/BitmapFont';
import { BreathingOrb, type BreathPhase } from '../../components/BreathingOrb';
import { ALL_TRIGGERS, TRIGGER_META } from '../../data/mockData';
import {
  computeUrgeForecast,
  type SurfRewardSummary,
  useEmberStore,
} from '../../store/useEmberStore';
import type { TriggerId } from '../../types/ember';
import {
  detectCapabilities,
  playSoftTone,
  triggerSafeVibration,
} from '../../utils/platform';
import { RitualSwapRunner } from '../swaps/RitualSwapRunner';

const TARGET_SURF_SECONDS = 180;
const CYCLE_SECONDS = 12;

const TRIGGER_TRACK: Record<TriggerId, string> = {
  coffee: 'pink',
  break: 'green',
  drive: 'lavender',
  alcohol: 'blue',
  stress: 'coral',
};

function getPhaseAtSecond(elapsedSec: number): {
  phase: BreathPhase;
  phaseLabel: string;
  phaseRemaining: number;
} {
  const pos = elapsedSec % CYCLE_SECONDS;
  if (pos < 4) {
    return { phase: 'inhale', phaseLabel: 'Inhale', phaseRemaining: 4 - pos };
  }
  if (pos < 6) {
    return { phase: 'hold', phaseLabel: 'Hold', phaseRemaining: 6 - pos };
  }
  return { phase: 'exhale', phaseLabel: 'Exhale', phaseRemaining: 12 - pos };
}

export function SurfView() {
  const {
    profile,
    urgeLogs,
    settings,
    liveHoldOnPulseCount,
    updateSettings,
    recordSurfSession,
    sendLiveHoldOnPulse,
    sendStrugglingPing,
    triggerScreenPulse,
  } = useEmberStore();

  const capabilities = useMemo(() => detectCapabilities(), []);
  const forecast = useMemo(
    () => computeUrgeForecast(urgeLogs, profile.topTriggers),
    [urgeLogs, profile.topTriggers],
  );

  const [trigger, setTrigger] = useState<TriggerId>(forecast.trigger);
  const [intensity, setIntensity] = useState<1 | 2 | 3 | 4 | 5>(4);
  const [isHolding, setIsHolding] = useState(false);
  const [autoGuide, setAutoGuide] = useState(false);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [summary, setSummary] = useState<SurfRewardSummary | null>(null);
  const [pactPinged, setPactPinged] = useState(false);
  const [holdOnSent, setHoldOnSent] = useState(false);

  const prevPhaseRef = useRef<BreathPhase>('idle');
  const elapsedRef = useRef(0);
  elapsedRef.current = elapsedSec;

  const isActive = (isHolding || autoGuide) && !summary;
  const syncLevel = Math.min(1, elapsedSec / 90);
  const { phase, phaseLabel, phaseRemaining } = isActive
    ? getPhaseAtSecond(elapsedSec)
    : { phase: 'idle' as BreathPhase, phaseLabel: 'Hold', phaseRemaining: 0 };

  const fireFeedbackCue = useCallback(
    (nextPhase: BreathPhase) => {
      let vibrated = false;
      if (settings.hapticsEnabled) {
        const pattern =
          nextPhase === 'inhale'
            ? [35, 30, 35]
            : nextPhase === 'hold'
              ? 40
              : [60];
        vibrated = triggerSafeVibration(pattern);
      }
      if (!vibrated) {
        triggerScreenPulse();
      }
      if (settings.soundEnabled) {
        const freq =
          nextPhase === 'inhale' ? 240 : nextPhase === 'hold' ? 280 : 196;
        playSoftTone(freq, 260, 0.04);
      }
    },
    [settings.hapticsEnabled, settings.soundEnabled, triggerScreenPulse],
  );

  const finishSurf = useCallback(
    (completedFull: boolean, duration: number) => {
      setIsHolding(false);
      setAutoGuide(false);
      const result = recordSurfSession({
        completedFull,
        durationSeconds: Math.max(1, duration),
        trigger,
        intensity,
      });
      setSummary(result);
    },
    [intensity, recordSurfSession, trigger],
  );

  useEffect(() => {
    if (!isActive) return;

    const interval = window.setInterval(() => {
      setElapsedSec((prev) => {
        const next = prev + 1;
        if (next >= TARGET_SURF_SECONDS) {
          window.clearInterval(interval);
          window.setTimeout(() => finishSurf(true, TARGET_SURF_SECONDS), 0);
          return TARGET_SURF_SECONDS;
        }
        return next;
      });
    }, 1000);

    return () => window.clearInterval(interval);
  }, [isActive, finishSurf]);

  useEffect(() => {
    if (!isActive) {
      prevPhaseRef.current = 'idle';
      return;
    }
    if (phase !== prevPhaseRef.current) {
      prevPhaseRef.current = phase;
      fireFeedbackCue(phase);
    }
  }, [isActive, phase, fireFeedbackCue]);

  const handleReleaseEarly = () => {
    setIsHolding(false);
    if (!autoGuide && elapsedRef.current >= 4 && !summary) {
      finishSurf(false, elapsedRef.current);
    }
  };

  const resetSession = () => {
    setSummary(null);
    setElapsedSec(0);
    setIsHolding(false);
    setAutoGuide(false);
    setPactPinged(false);
    setHoldOnSent(false);
  };

  if (summary) {
    return (
      <section data-surface="ink" className="sub-sec space-y-12">
        <div className="grid-swiss gap-y-8">
          <div className="col-1-3">
            <span className="t-micro">(Surf Result)</span>
          </div>
          <div className="col-5-12 space-y-6">
            <h1 className="t-h1 t-num" tabIndex={-1}>
              +{summary.calmPointsEarned} Calm Points Earned
            </h1>

            <div className="flex flex-wrap gap-2">
              <span className="track-chip" data-track="mint">
                {summary.completedFull ? 'FULL 3M SURF' : 'PARTIAL SURF'}
              </span>
              {summary.comebackBonusEarned > 0 && (
                <span className="track-chip" data-track="coral">
                  +{summary.comebackBonusEarned} COMEBACK BONUS
                </span>
              )}
            </div>

            <p className="t-body">{summary.insightText}</p>

            <div className="border border-[var(--sodium)] p-5 grid grid-cols-[64px_1fr] gap-4 items-center">
              <div
                className="w-16 h-16 border border-[var(--sodium)]"
                style={{ backgroundColor: summary.unlockedEmber.hue }}
                aria-hidden="true"
              />
              <div>
                <span className="t-micro block opacity-80">
                  (Collectible · {summary.unlockedEmber.rarity})
                </span>
                <p className="t-lead mt-1">{summary.unlockedEmber.name}</p>
                <p className="t-small mt-1 opacity-85">
                  {summary.unlockedEmber.lore}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => {
                  sendStrugglingPing();
                  setPactPinged(true);
                }}
                disabled={pactPinged}
                className="btn-primary"
              >
                {pactPinged ? 'Pact Pinged' : 'Ping Pocket Pact'}
              </button>
              <button
                type="button"
                onClick={resetSession}
                className="btn-outline"
              >
                Surf Again
              </button>
            </div>
          </div>
        </div>

        <div className="rule-t pt-12">
          <div className="grid-swiss gap-y-6">
            <div className="col-1-3">
              <span className="t-micro">(Ritual Swap)</span>
            </div>
            <div className="col-5-12">
              <RitualSwapRunner logId={summary.logId} />
            </div>
          </div>
        </div>
      </section>
    );
  }

  const remainingSec = Math.max(0, TARGET_SURF_SECONDS - elapsedSec);
  const mins = Math.floor(remainingSec / 60);
  const secs = remainingSec % 60;
  const timerStr = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;

  return (
    <section data-surface="ink" className="sub-sec space-y-12">
      <div className="grid-swiss gap-y-8">
        <div className="col-1-3 space-y-3">
          <span className="t-micro block">(SOS · Urge Surf)</span>
          <p className="t-small opacity-85">
            4s inhale · 2s hold · 6s exhale
          </p>
          <div className="pt-2 space-y-2">
            <button
              type="button"
              onClick={() =>
                updateSettings({ soundEnabled: !settings.soundEnabled })
              }
              aria-pressed={settings.soundEnabled}
              className="chip-toggle"
            >
              Tone: {settings.soundEnabled ? 'On' : 'Muted'}
            </button>
            <button
              type="button"
              onClick={() => {
                sendLiveHoldOnPulse();
                setHoldOnSent(true);
              }}
              className="chip-toggle ml-2"
            >
              {holdOnSent ? `Hold On (${liveHoldOnPulseCount})` : 'Send Hold On Pulse'}
            </button>
          </div>
        </div>

        <div className="col-5-12 space-y-8">
          <h1 className="t-h1" tabIndex={-1}>
            4s Inhale · 2s Hold · 6s Exhale
          </h1>

          {/* Trigger & Intensity */}
          <div className="border-y border-[var(--sodium)] py-4 flex flex-wrap items-center justify-between gap-4">
            <div className="seg-group" role="group" aria-label="Trigger">
              {ALL_TRIGGERS.map((t) => (
                <button
                  key={t}
                  type="button"
                  data-track={TRIGGER_TRACK[t]}
                  onClick={() => setTrigger(t)}
                  aria-pressed={trigger === t}
                  className="chip-toggle"
                >
                  {TRIGGER_META[t].short}
                </button>
              ))}
            </div>

            <div className="seg-group" role="group" aria-label="Urge intensity">
              {([1, 2, 3, 4, 5] as const).map((lvl) => (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => setIntensity(lvl)}
                  aria-label={`Intensity ${lvl}`}
                  aria-pressed={intensity === lvl}
                  className="chip-toggle t-num"
                >
                  {lvl}
                </button>
              ))}
            </div>
          </div>

          {/* Interactive Hold Matrix + Bitmap Timer */}
          <div className="grid grid-cols-1 md:grid-cols-[256px_1fr] gap-6 items-center">
            <div
              role="button"
              tabIndex={0}
              aria-label="Hold to breathe pixel matrix. Press and hold pointer or Space key."
              onPointerDown={() => setIsHolding(true)}
              onPointerUp={handleReleaseEarly}
              onPointerLeave={() => {
                if (isHolding) handleReleaseEarly();
              }}
              onPointerCancel={() => {
                if (isHolding) handleReleaseEarly();
              }}
              onKeyDown={(e) => {
                if (e.key === ' ' || e.key === 'Enter') {
                  e.preventDefault();
                  setIsHolding(true);
                }
              }}
              onKeyUp={(e) => {
                if (e.key === ' ' || e.key === 'Enter') {
                  e.preventDefault();
                  handleReleaseEarly();
                }
              }}
              className="cursor-pointer inline-block"
            >
              <BreathingOrb
                phase={phase}
                isHolding={isActive}
                syncLevel={syncLevel}
                reducedMotion={settings.reducedMotionOverride}
                label={phaseLabel}
                sublabel={
                  isActive
                    ? `${phaseRemaining}s · ${timerStr}`
                    : 'Hold or Space'
                }
              />
            </div>

            <div className="space-y-4">
              <div className="border border-[var(--sodium)] p-4">
                <BitmapCanvasDisplay
                  text={timerStr}
                  aspectClass="aspect-[39/10]"
                  accentColor="#F3ACF0"
                  ariaLabel={`Surf timer ${timerStr}`}
                />
              </div>

              <div className="flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => setAutoGuide((prev) => !prev)}
                  className="btn-primary"
                >
                  {autoGuide ? 'Pause Auto-Guide' : 'Hands-Free Auto-Guide'}
                </button>

                {elapsedSec >= 4 && (
                  <button
                    type="button"
                    onClick={() => finishSurf(false, elapsedSec)}
                    className="btn-outline"
                  >
                    Log Partial Surf ({elapsedSec}s)
                  </button>
                )}
              </div>

              {!capabilities.vibration && settings.showHapticHint && (
                <p className="t-micro border-t border-[var(--sodium)] pt-3">
                  (Haptic unavailable) Screen-pulse border cue active
                  {settings.soundEnabled ? ' + soft Web Audio tone.' : ' (tone muted).'}
                </p>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Ritual Swap Module */}
      <div className="rule-t pt-12">
        <div className="grid-swiss gap-y-6">
          <div className="col-1-3">
            <span className="t-micro">(60s Ritual Swaps)</span>
          </div>
          <div className="col-5-12">
            <RitualSwapRunner initialSwapId={profile.activeSwaps[0]} />
          </div>
        </div>
      </div>
    </section>
  );
}
