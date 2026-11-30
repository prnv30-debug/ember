import { useRef, useState } from 'react';
import {
  ALL_TRIGGERS,
  SWAP_CATALOG,
  TRIGGER_META,
} from '../../data/mockData';
import { computeUrgeForecast, useEmberStore } from '../../store/useEmberStore';
import type { SwapId, TriggerId } from '../../types/ember';

const TRIGGER_TRACK: Record<TriggerId, string> = {
  coffee: 'pink',
  break: 'green',
  drive: 'lavender',
  alcohol: 'blue',
  stress: 'coral',
};

export function LogView() {
  const { urgeLogs, profile, logQuickUrge, logSlipDebrief, setRoute } =
    useEmberStore();

  const [selectedIntensity, setSelectedIntensity] = useState<
    1 | 2 | 3 | 4 | 5 | null
  >(null);
  const [justLoggedMsg, setJustLoggedMsg] = useState<string | null>(null);

  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const [slipTrigger, setSlipTrigger] = useState<TriggerId>('coffee');
  const [slipNote, setSlipNote] = useState('');
  const [suggestedSwap, setSuggestedSwap] = useState<SwapId | null>(null);

  const [filter, setFilter] = useState<'all' | 'surfed' | 'slip'>('all');

  const forecast = computeUrgeForecast(urgeLogs, profile.topTriggers);

  const handleSecondTapTrigger = (trigger: TriggerId) => {
    if (!selectedIntensity) return;
    logQuickUrge(selectedIntensity, trigger);
    setJustLoggedMsg(
      `Logged intensity ${selectedIntensity}/5 (${TRIGGER_META[trigger].short}). Forecast updated.`,
    );
    setSelectedIntensity(null);
    window.setTimeout(() => setJustLoggedMsg(null), 4000);
  };

  const openSlipDialog = () => {
    setSuggestedSwap(null);
    dialogRef.current?.showModal();
  };

  const handleSubmitSlip = () => {
    const swapId = logSlipDebrief(slipTrigger, slipNote);
    setSuggestedSwap(swapId);
    setSlipNote('');
  };

  const filteredLogs = urgeLogs.filter((entry) => {
    if (filter === 'surfed') {
      return (
        entry.outcome === 'surfed_full' || entry.outcome === 'surfed_partial'
      );
    }
    if (filter === 'slip') return entry.outcome === 'slip';
    return true;
  });

  const recommendedSwapObj = suggestedSwap
    ? SWAP_CATALOG.find((s) => s.id === suggestedSwap)
    : null;

  return (
    <section data-surface="paper" className="sub-sec space-y-12">
      {/* 2-Tap Logger */}
      <div className="grid-swiss gap-y-8">
        <div className="col-1-3 space-y-2">
          <span className="t-micro block">(Urge Weather · Log)</span>
          <p className="t-small t-num">{forecast.windowLabel}</p>
        </div>

        <div className="col-5-12 space-y-6">
          <h1 className="t-h1" tabIndex={-1}>
            Capture an urge in two taps
          </h1>

          {/* Tap 1: Intensity */}
          <div className="space-y-2">
            <span className="t-micro block">
              (1. Intensity: 1 mild – 5 intense)
            </span>
            <div className="seg-group" role="group" aria-label="Intensity">
              {([1, 2, 3, 4, 5] as const).map((lvl) => (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => setSelectedIntensity(lvl)}
                  aria-pressed={selectedIntensity === lvl}
                  className="chip-toggle t-num px-5"
                >
                  {lvl}
                </button>
              ))}
            </div>
          </div>

          {/* Tap 2: Trigger */}
          <div className="space-y-2">
            <span className="t-micro block">
              (2. Trigger to save &amp; recalibrate forecast)
            </span>
            <div className="seg-group" role="group" aria-label="Trigger">
              {ALL_TRIGGERS.map((t) => (
                <button
                  key={t}
                  type="button"
                  data-track={TRIGGER_TRACK[t]}
                  disabled={!selectedIntensity}
                  onClick={() => handleSecondTapTrigger(t)}
                  aria-pressed={false}
                  className="chip-toggle disabled:opacity-40"
                >
                  {TRIGGER_META[t].short}
                </button>
              ))}
            </div>
          </div>

          {justLoggedMsg && (
            <div
              role="status"
              className="border border-[var(--ink)] bg-[var(--mint)] text-[var(--ink)] px-4 py-3 t-small font-semibold"
            >
              {justLoggedMsg}
            </div>
          )}

          {/* Zero-shame Slip Debrief trigger */}
          <div className="border-t border-[var(--ink)] pt-6 flex flex-wrap items-center justify-between gap-4">
            <div>
              <span className="t-micro block">(Zero-shame debrief)</span>
              <p className="t-small mt-1">
                Had a slip? Softens resilience slightly—never resets to zero.
              </p>
            </div>
            <button
              type="button"
              onClick={openSlipDialog}
              className="btn-outline btn-sm"
            >
              Log Slip Debrief
            </button>
          </div>
        </div>
      </div>

      {/* Native <dialog> for Slip Debrief */}
      <dialog
        ref={dialogRef}
        className="raster-dialog"
        aria-labelledby="slip-dialog-title"
      >
        <div className="p-6 space-y-6">
          <div className="flex items-center justify-between border-b border-[var(--ink)] pb-3">
            <h2 id="slip-dialog-title" className="t-h2">
              Zero-Shame Slip Debrief
            </h2>
            <button
              type="button"
              onClick={() => dialogRef.current?.close()}
              className="btn-text t-micro"
            >
              (Close)
            </button>
          </div>

          {!recommendedSwapObj ? (
            <div className="space-y-5">
              <p className="t-body">
                Your progress does not reset. Log the trigger to get an adaptive swap and activate a +25 Comeback Bonus on your next surf.
              </p>

              <div className="space-y-2">
                <span className="t-micro block">(Trigger cue)</span>
                <div className="seg-group">
                  {ALL_TRIGGERS.map((t) => (
                    <button
                      key={t}
                      type="button"
                      data-track={TRIGGER_TRACK[t]}
                      onClick={() => setSlipTrigger(t)}
                      aria-pressed={slipTrigger === t}
                      className="chip-toggle"
                    >
                      {TRIGGER_META[t].short}
                    </button>
                  ))}
                </div>
              </div>

              <label className="block space-y-1.5">
                <span className="t-micro block">(Optional 1-line note)</span>
                <input
                  type="text"
                  value={slipNote}
                  onChange={(e) => setSlipNote(e.target.value)}
                  placeholder="Back-to-back calls, skipped cold water"
                  className="input-swiss"
                />
              </label>

              <button
                type="button"
                onClick={handleSubmitSlip}
                className="btn-primary"
              >
                Save Debrief &amp; Suggest Swap
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              <span className="track-chip" data-track="coral">
                COMEBACK BONUS ACTIVE (+25 PTS)
              </span>
              <p className="t-lead">
                Next time {TRIGGER_META[slipTrigger].short} hits, use{' '}
                {recommendedSwapObj.title}.
              </p>
              <p className="t-small">{recommendedSwapObj.subtitle}</p>
              <div className="flex flex-wrap gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    dialogRef.current?.close();
                    setRoute('surf');
                  }}
                  className="btn-primary btn-sm"
                >
                  Practice in Surf
                </button>
                <button
                  type="button"
                  onClick={() => dialogRef.current?.close()}
                  className="btn-outline btn-sm"
                >
                  Done
                </button>
              </div>
            </div>
          )}
        </div>
      </dialog>

      {/* Moments Table (1px ink rules) */}
      <div className="rule-t pt-12">
        <div className="grid-swiss gap-y-6">
          <div className="col-1-3 space-y-3">
            <span className="t-micro block">(History)</span>
            <div className="seg-group">
              {(['all', 'surfed', 'slip'] as const).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setFilter(tab)}
                  aria-pressed={filter === tab}
                  className="chip-toggle capitalize"
                >
                  {tab}
                </button>
              ))}
            </div>
          </div>

          <div className="col-5-12 overflow-x-auto">
            {filteredLogs.length === 0 ? (
              <div className="border border-[var(--ink)] p-8 space-y-4">
                <p className="t-lead">No entries in this filter yet.</p>
                <p className="t-small t-muted">
                  Try switching back to all logs or capture an urge above in two taps.
                </p>
                {filter !== 'all' && (
                  <button
                    type="button"
                    onClick={() => setFilter('all')}
                    className="btn-outline btn-sm"
                  >
                    Show all entries
                  </button>
                )}
              </div>
            ) : (
              <table className="w-full border-collapse border-t border-[var(--ink)] text-left">
                <thead>
                  <tr className="border-b border-[var(--ink)] t-micro">
                    <th className="py-3 pr-4">Time</th>
                    <th className="py-3 pr-4">Trigger</th>
                    <th className="py-3 pr-4">Intensity</th>
                    <th className="py-3">Outcome</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredLogs.slice(0, 14).map((entry) => {
                    const timeStr = new Date(entry.timestampISO).toLocaleString(
                      undefined,
                      {
                        weekday: 'short',
                        hour: 'numeric',
                        minute: '2-digit',
                      },
                    );
                    const outcomeLabel =
                      entry.outcome === 'surfed_full'
                        ? 'FULL SURF'
                        : entry.outcome === 'surfed_partial'
                          ? 'PARTIAL SURF'
                          : entry.outcome === 'slip'
                            ? 'SLIP DEBRIEF'
                            : 'LOGGED';

                    return (
                      <tr
                        key={entry.id}
                        className="border-b border-[var(--ink)] t-small"
                      >
                        <td className="py-3 pr-4 t-num whitespace-nowrap">
                          {timeStr}
                        </td>
                        <td className="py-3 pr-4">
                          <span
                            className="track-chip"
                            data-track={TRIGGER_TRACK[entry.trigger]}
                          >
                            {TRIGGER_META[entry.trigger].short.toUpperCase()}
                          </span>
                        </td>
                        <td className="py-3 pr-4 t-num">{entry.intensity}/5</td>
                        <td className="py-3">
                          <span
                            className="track-chip"
                            data-track={
                              entry.outcome === 'slip' ? 'coral' : 'mint'
                            }
                          >
                            {outcomeLabel}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
