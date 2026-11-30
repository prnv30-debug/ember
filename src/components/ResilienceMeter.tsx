import { useEmberStore } from '../store/useEmberStore';
import { formatCurrency, formatSmokeFreeDuration } from '../utils/platform';

interface ResilienceMeterProps {
  compact?: boolean;
}

export function ResilienceMeter({ compact = false }: ResilienceMeterProps) {
  const {
    resilienceScore,
    profile,
    urgeLogs,
    comebackBonusReady,
    calmPoints,
    settings,
  } = useEmberStore();

  const duration = formatSmokeFreeDuration(profile.quitDateISO);
  const surfedCount = urgeLogs.filter(
    (l) => l.outcome === 'surfed_full' || l.outcome === 'surfed_partial',
  ).length;
  const slipCount = urgeLogs.filter((l) => l.outcome === 'slip').length;
  const estimatedDays = Math.max(0, duration.totalHours / 24);
  const cigarettesAvoided = Math.max(
    0,
    Math.round(estimatedDays * profile.cigarettesPerDay - slipCount),
  );
  const costPerCig =
    profile.cigarettesPerPack > 0
      ? profile.packCost / profile.cigarettesPerPack
      : 0.55;
  const moneySaved = Math.max(0, cigarettesAvoided * costPerCig);

  const clamped = Math.max(0, Math.min(100, resilienceScore));
  const segments = 20;
  const filledSegments = Math.round((clamped / 100) * segments);
  const maskValue = (val: string) => (settings.privacyMaskMode ? '---' : val);

  if (compact) {
    return (
      <div className="border border-[var(--rule-color)] p-4 space-y-3">
        <div className="flex items-baseline justify-between gap-2">
          <span className="t-micro">(Resilience meter)</span>
          <span className="t-h2 t-num">{clamped}%</span>
        </div>
        <div
          className="grid gap-1"
          style={{ gridTemplateColumns: `repeat(${segments}, minmax(0, 1fr))` }}
          aria-hidden="true"
        >
          {Array.from({ length: segments }).map((_, i) => (
            <span
              key={i}
              className="h-3 border border-[var(--rule-color)]"
              style={{
                backgroundColor:
                  i < filledSegments ? 'var(--fg)' : 'transparent',
              }}
            />
          ))}
        </div>
        <div className="grid grid-cols-2 border-t border-[var(--rule-color)] pt-3 gap-3 t-small t-num">
          <div>
            <span className="t-micro block opacity-75">(Smoke-free)</span>
            <span>{maskValue(duration.label)}</span>
          </div>
          <div>
            <span className="t-micro block opacity-75">(Saved)</span>
            <span>{maskValue(formatCurrency(moneySaved, profile.currency))}</span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-2">
          <h2 className="t-h1 t-num">{clamped}% Resilience</h2>
          <p className="t-body">
            Replaces brittle streaks. A slip softens the meter slightly and arms a comeback bonus—earned days and surfs never reset to zero.
          </p>
        </div>
        <div className="t-lead t-num shrink-0">{calmPoints} CALM PTS</div>
      </div>

      {/* Stepped 20-block pixel meter */}
      <div
        role="img"
        aria-label={`Resilience meter at ${clamped} percent`}
        className="grid gap-1.5"
        style={{ gridTemplateColumns: `repeat(${segments}, minmax(0, 1fr))` }}
      >
        {Array.from({ length: segments }).map((_, i) => (
          <span
            key={i}
            className="h-6 border border-[var(--rule-color)]"
            style={{
              backgroundColor:
                i < filledSegments
                  ? i >= 16
                    ? 'var(--mint)'
                    : 'var(--fg)'
                  : 'transparent',
            }}
          />
        ))}
      </div>

      {comebackBonusReady && (
        <div className="border border-[var(--coral)] bg-[var(--coral)] text-[var(--ink)] px-4 py-3 flex flex-wrap items-center justify-between gap-2">
          <span className="t-small font-semibold">
            (Comeback bonus armed) Next surf or check-in awards +25 Calm Points.
          </span>
          <span className="track-chip" data-track="coral">
            NO RESET
          </span>
        </div>
      )}

      <div className="grid grid-cols-2 lg:grid-cols-4 border-t border-[var(--rule-color)]">
        <div className="py-5 pr-4 border-b lg:border-b-0 border-r border-[var(--rule-color)]">
          <span className="t-micro block opacity-80">(Smoke-free time)</span>
          <span className="t-h2 t-num mt-2 block">{maskValue(duration.label)}</span>
        </div>
        <div className="py-5 px-4 border-b lg:border-b-0 lg:border-r border-[var(--rule-color)]">
          <span className="t-micro block opacity-80">(Urges surfed)</span>
          <span className="t-h2 t-num mt-2 block">{surfedCount}</span>
        </div>
        <div className="py-5 pr-4 lg:px-4 border-r border-[var(--rule-color)]">
          <span className="t-micro block opacity-80">(Cigarettes avoided)</span>
          <span className="t-h2 t-num mt-2 block">{maskValue(`${cigarettesAvoided}`)}</span>
        </div>
        <div className="py-5 pl-4">
          <span className="t-micro block opacity-80">(Money saved)</span>
          <span className="t-h2 t-num mt-2 block">
            {maskValue(formatCurrency(moneySaved, profile.currency))}
          </span>
        </div>
      </div>
    </div>
  );
}
