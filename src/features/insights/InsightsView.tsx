import { PixelBadgeStudio } from '../../components/PixelBadgeStudio';
import {
  ALL_TRIGGERS,
  HEALTH_MILESTONES,
  TRIGGER_META,
} from '../../data/mockData';
import { getRankedSwaps, useEmberStore } from '../../store/useEmberStore';
import { formatSmokeFreeDuration } from '../../utils/platform';

const DAY_LABELS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const HOUR_SLOTS = [
  { label: '6a', start: 6, end: 9 },
  { label: '9a', start: 9, end: 12 },
  { label: '12p', start: 12, end: 15 },
  { label: '3p', start: 15, end: 18 },
  { label: '6p', start: 18, end: 21 },
  { label: '9p', start: 21, end: 24 },
];

export function InsightsView() {
  const { urgeLogs, swapStats, collectibles, profile } = useEmberStore();

  const rankedSwaps = getRankedSwaps(swapStats);
  const duration = formatSmokeFreeDuration(profile.quitDateISO);

  const matrix: number[][] = Array.from({ length: 7 }, () =>
    new Array<number>(HOUR_SLOTS.length).fill(0),
  );
  let maxCell = 1;

  for (const log of urgeLogs) {
    const d = new Date(log.timestampISO);
    const dayIdx = d.getDay();
    const hour = d.getHours();
    const slotIdx = HOUR_SLOTS.findIndex(
      (s) => hour >= s.start && hour < s.end,
    );
    if (slotIdx >= 0) {
      matrix[dayIdx][slotIdx] += log.intensity;
      if (matrix[dayIdx][slotIdx] > maxCell) {
        maxCell = matrix[dayIdx][slotIdx];
      }
    }
  }

  const triggerStats = ALL_TRIGGERS.map((t) => ({
    id: t,
    label: TRIGGER_META[t].short,
    count: urgeLogs.filter((l) => l.trigger === t).length,
  })).sort((a, b) => b.count - a.count);

  const maxTriggerCount = Math.max(1, triggerStats[0]?.count ?? 1);

  return (
    <div>
      {/* Top Insights (sodium) */}
      <section data-surface="sodium" className="sub-sec space-y-12">
        <div className="grid-swiss gap-y-8">
          <div className="col-1-3">
            <span className="t-micro">(Insights · Heatmap)</span>
          </div>
          <div className="col-5-12 space-y-6">
            <h1 className="t-h1" tabIndex={-1}>
              Hour × Day Urge Telemetry
            </h1>

            {/* Pixel Grid Heatmap */}
            <div className="border border-[var(--ink)] bg-[var(--paper)] p-4 overflow-x-auto">
              <div className="min-w-[290px] space-y-1.5">
                <div className="grid grid-cols-[44px_repeat(6,minmax(0,1fr))] gap-1 t-micro text-center">
                  <span />
                  {HOUR_SLOTS.map((slot) => (
                    <span key={slot.label}>{slot.label}</span>
                  ))}
                </div>
                {DAY_LABELS.map((day, dIdx) => (
                  <div
                    key={day}
                    className="grid grid-cols-[44px_repeat(6,minmax(0,1fr))] gap-1 items-center"
                  >
                    <span className="t-micro font-semibold">{day}</span>
                    {HOUR_SLOTS.map((slot, sIdx) => {
                      const val = matrix[dIdx][sIdx];
                      const ratio = val / maxCell;
                      const bg =
                        val === 0
                          ? 'var(--paper)'
                          : ratio > 0.66
                            ? 'var(--ink)'
                            : ratio > 0.33
                              ? 'var(--accent)'
                              : 'var(--pink)';
                      const fg =
                        val > 0 && ratio > 0.33 ? 'var(--paper)' : 'var(--ink)';
                      return (
                        <div
                          key={slot.label}
                          title={`${day} ${slot.label}: score ${val}`}
                          aria-label={`${day} ${slot.label} intensity ${val}`}
                          className="h-8 border border-[var(--ink)] flex items-center justify-center t-micro t-num"
                          style={{
                            backgroundColor: bg,
                            color: fg,
                          }}
                        >
                          {val > 0 ? val : ''}
                        </div>
                      );
                    })}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Triggers & Best Swaps */}
        <div className="rule-t pt-12">
          <div className="grid-swiss gap-y-8">
            <div className="col-1-3">
              <span className="t-micro">(Triggers &amp; Swaps)</span>
            </div>
            <div className="col-5-12 grid grid-cols-1 md:grid-cols-2 border-t border-l border-[var(--ink)]">
              <div className="p-5 border-r border-b border-[var(--ink)] space-y-4">
                <h2 className="t-h2">Top Triggers</h2>
                <div className="space-y-3">
                  {triggerStats.map((t) => (
                    <div key={t.id} className="space-y-1">
                      <div className="flex justify-between t-small">
                        <span>{t.label}</span>
                        <span className="t-num">{t.count}</span>
                      </div>
                      <div className="h-3 border border-[var(--ink)] bg-[var(--paper)]">
                        <div
                          className="h-full bg-[var(--ink)]"
                          style={{
                            width: `${Math.round((t.count / maxTriggerCount) * 100)}%`,
                          }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="p-5 border-r border-b border-[var(--ink)] space-y-4">
                <h2 className="t-h2">Best Swaps</h2>
                <ul className="border-t border-[var(--ink)]">
                  {rankedSwaps.map((s, idx) => (
                    <li
                      key={s.id}
                      className="py-2.5 border-b border-[var(--ink)] flex justify-between gap-2 t-small"
                    >
                      <span>
                        #{idx + 1} {s.title}
                      </span>
                      <span className="t-num font-semibold">
                        {s.stat.avgRating.toFixed(1)}/5
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>

        {/* Health Milestones & Collectibles */}
        <div className="rule-t pt-12">
          <div className="grid-swiss gap-y-8">
            <div className="col-1-3">
              <span className="t-micro">(Milestones &amp; Embers)</span>
            </div>
            <div className="col-5-12 space-y-8">
              <div className="grid grid-cols-1 md:grid-cols-3 border-t border-l border-[var(--ink)]">
                {HEALTH_MILESTONES.map((m) => {
                  const pct = Math.min(
                    100,
                    Math.round((duration.totalHours / m.hoursRequired) * 100),
                  );
                  return (
                    <div
                      key={m.id}
                      className="p-4 border-r border-b border-[var(--ink)] space-y-2"
                    >
                      <div className="flex justify-between t-micro t-num">
                        <span>({m.label})</span>
                        <span>{pct}%</span>
                      </div>
                      <p className="t-small font-semibold">{m.title}</p>
                      <p className="t-micro opacity-85">{m.detail}</p>
                    </div>
                  );
                })}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 border-t border-l border-[var(--ink)]">
                {collectibles.map((item) => {
                  const unlocked = Boolean(item.unlockedAtISO);
                  return (
                    <div
                      key={item.id}
                      className="p-4 border-r border-b border-[var(--ink)] space-y-2"
                      style={{ opacity: unlocked ? 1 : 0.55 }}
                    >
                      <div className="flex items-center gap-3">
                        <span
                          className="w-6 h-6 border border-[var(--ink)] shrink-0"
                          style={{
                            backgroundColor: unlocked ? item.hue : '#FFFFFF',
                          }}
                        />
                        <span className="t-small font-semibold">{item.name}</span>
                      </div>
                      <span className="t-micro block">
                        ({item.rarity} · {unlocked ? 'Collected' : 'Locked'})
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 16x16 Pixel Badge Studio (ink) */}
      <section data-surface="ink" className="sec-pad rule-t">
        <div className="grid-swiss gap-y-8">
          <div className="col-1-3 space-y-2">
            <span className="t-micro block">(Badge Studio · 16×16)</span>
            <p className="t-small opacity-85">
              Design your personal 16×16 milestone emblem and export SVG.
            </p>
          </div>
          <div className="col-5-12">
            <PixelBadgeStudio />
          </div>
        </div>
      </section>
    </div>
  );
}
