import { useState } from 'react';
import { BitmapWordmark } from '../../components/BitmapFont';
import {
  ALL_TRIGGERS,
  QUITLINE_RESOURCES,
  SWAP_CATALOG,
  TRIGGER_META,
} from '../../data/mockData';
import { useEmberStore } from '../../store/useEmberStore';
import type { SwapId, TriggerId } from '../../types/ember';
import { safeCopyText } from '../../utils/platform';

const TRIGGER_TRACK: Record<TriggerId, string> = {
  coffee: 'pink',
  break: 'green',
  drive: 'lavender',
  alcohol: 'blue',
  stress: 'coral',
};

export function OnboardingFlow() {
  const { profile, pactInviteCode, completeOnboarding } = useEmberStore();

  const [step, setStep] = useState(0);
  const [name, setName] = useState(profile.name);
  const [goalLabel, setGoalLabel] = useState(profile.goalLabel);
  const [quitDateInput, setQuitDateInput] = useState(
    profile.quitDateISO.slice(0, 10),
  );
  const [cigsPerDay, setCigsPerDay] = useState(profile.cigarettesPerDay);
  const [packCost, setPackCost] = useState(profile.packCost);
  const [rewardGoalName, setRewardGoalName] = useState(profile.rewardGoalName);
  const [rewardGoalAmount, setRewardGoalAmount] = useState(
    profile.rewardGoalAmount,
  );
  const [selectedTriggers, setSelectedTriggers] = useState<TriggerId[]>(
    profile.topTriggers,
  );
  const [selectedSwaps, setSelectedSwaps] = useState<SwapId[]>(
    profile.activeSwaps,
  );
  const [friendName, setFriendName] = useState('');
  const [copiedCode, setCopiedCode] = useState(false);

  const totalSteps = 5;

  const toggleTrigger = (id: TriggerId) => {
    setSelectedTriggers((prev) => {
      if (prev.includes(id)) {
        return prev.length > 1 ? prev.filter((item) => item !== id) : prev;
      }
      if (prev.length >= 3) return [...prev.slice(1), id];
      return [...prev, id];
    });
  };

  const toggleSwap = (id: SwapId) => {
    setSelectedSwaps((prev) => {
      if (prev.includes(id)) {
        return prev.length > 1 ? prev.filter((item) => item !== id) : prev;
      }
      if (prev.length >= 3) return [...prev.slice(1), id];
      return [...prev, id];
    });
  };

  const handleFinish = (skipPact = false) => {
    const parsedDate = quitDateInput
      ? new Date(`${quitDateInput}T08:00:00`).toISOString()
      : new Date().toISOString();

    completeOnboarding({
      profile: {
        ...profile,
        name: name.trim() || 'Pranav',
        goalLabel: goalLabel.trim() || 'Smoke-free & steady',
        quitDateISO: parsedDate,
        cigarettesPerDay: Math.max(1, cigsPerDay),
        packCost: Math.max(1, packCost),
        rewardGoalName: rewardGoalName.trim() || 'Weekend Retreat',
        rewardGoalAmount: Math.max(20, rewardGoalAmount),
        topTriggers: selectedTriggers,
        activeSwaps: selectedSwaps,
      },
      joinedPactName: skipPact ? undefined : friendName,
    });
  };

  const handleCopyInvite = async () => {
    const ok = await safeCopyText(
      `Join my CLEARLY Pocket Pact with code ${pactInviteCode}`,
    );
    if (ok) {
      setCopiedCode(true);
      setTimeout(() => setCopiedCode(false), 2000);
    }
  };

  return (
    <div data-surface="sodium" className="min-h-[100dvh] w-full py-8">
      <div className="grid-swiss gap-y-8">
        <header className="col-full flex items-center justify-between border-b border-[var(--ink)] pb-4">
          <BitmapWordmark text="CLEARLY/27" />
          <span className="t-micro t-num">
            (Step {step + 1}/{totalSteps})
          </span>
        </header>

        <div className="col-1-3 space-y-2">
          <span className="t-micro block">(Setup)</span>
          <div className="grid grid-cols-5 gap-1 max-w-[140px]">
            {Array.from({ length: totalSteps }).map((_, i) => (
              <span
                key={i}
                className="h-3 border border-[var(--ink)]"
                style={{
                  backgroundColor: i <= step ? 'var(--ink)' : 'transparent',
                }}
              />
            ))}
          </div>
        </div>

        <div className="col-5-12 border-2 border-[var(--ink)] bg-[var(--paper)] p-6 space-y-6">
          {step === 0 && (
            <div className="space-y-5">
              <h1 className="t-h1">Set your anchor date</h1>
              <p className="t-body">
                No brittle streaks. Slips trim resilience slightly without resetting progress to zero.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label className="space-y-1 t-micro block">
                  <span>(Name)</span>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full h-11 px-3 border border-[var(--ink)] bg-[var(--paper)] t-small"
                  />
                </label>
                <label className="space-y-1 t-micro block">
                  <span>(Anchor date)</span>
                  <input
                    type="date"
                    value={quitDateInput}
                    onChange={(e) => setQuitDateInput(e.target.value)}
                    className="w-full h-11 px-3 border border-[var(--ink)] bg-[var(--paper)] t-small"
                  />
                </label>
              </div>
              <label className="space-y-1 t-micro block">
                <span>(Intention)</span>
                <input
                  type="text"
                  value={goalLabel}
                  onChange={(e) => setGoalLabel(e.target.value)}
                  className="w-full h-11 px-3 border border-[var(--ink)] bg-[var(--paper)] t-small"
                />
              </label>
              <p className="t-micro border-t border-[var(--ink)] pt-3">
                Not medical advice.{' '}
                <a
                  href={QUITLINE_RESOURCES[0].href}
                  target="_blank"
                  rel="noreferrer"
                  className="btn-text"
                >
                  ({QUITLINE_RESOURCES[0].label})
                </a>
              </p>
            </div>
          )}

          {step === 1 && (
            <div className="space-y-5">
              <h1 className="t-h1">Daily pace &amp; goal</h1>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label className="space-y-1 t-micro block">
                  <span>(Cigarettes per day)</span>
                  <input
                    type="number"
                    min={1}
                    max={80}
                    value={cigsPerDay}
                    onChange={(e) => setCigsPerDay(Number(e.target.value) || 1)}
                    className="w-full h-11 px-3 border border-[var(--ink)] bg-[var(--paper)] t-small t-num"
                  />
                </label>
                <label className="space-y-1 t-micro block">
                  <span>(Pack cost {profile.currency})</span>
                  <input
                    type="number"
                    min={1}
                    max={100}
                    value={packCost}
                    onChange={(e) => setPackCost(Number(e.target.value) || 1)}
                    className="w-full h-11 px-3 border border-[var(--ink)] bg-[var(--paper)] t-small t-num"
                  />
                </label>
                <label className="space-y-1 t-micro block">
                  <span>(Reward goal)</span>
                  <input
                    type="text"
                    value={rewardGoalName}
                    onChange={(e) => setRewardGoalName(e.target.value)}
                    className="w-full h-11 px-3 border border-[var(--ink)] bg-[var(--paper)] t-small"
                  />
                </label>
                <label className="space-y-1 t-micro block">
                  <span>(Reward target {profile.currency})</span>
                  <input
                    type="number"
                    min={20}
                    max={5000}
                    value={rewardGoalAmount}
                    onChange={(e) =>
                      setRewardGoalAmount(Number(e.target.value) || 50)
                    }
                    className="w-full h-11 px-3 border border-[var(--ink)] bg-[var(--paper)] t-small t-num"
                  />
                </label>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-5">
              <h1 className="t-h1">Choose top 3 triggers</h1>
              <div className="seg-group">
                {ALL_TRIGGERS.map((id) => (
                  <button
                    key={id}
                    type="button"
                    data-track={TRIGGER_TRACK[id]}
                    onClick={() => toggleTrigger(id)}
                    aria-pressed={selectedTriggers.includes(id)}
                    className="chip-toggle"
                  >
                    {TRIGGER_META[id].short}
                  </button>
                ))}
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-5">
              <h1 className="t-h1">Pick 3 ritual swaps</h1>
              <div className="border-t border-[var(--ink)]">
                {SWAP_CATALOG.map((swap) => {
                  const selected = selectedSwaps.includes(swap.id);
                  return (
                    <button
                      key={swap.id}
                      type="button"
                      onClick={() => toggleSwap(swap.id)}
                      aria-pressed={selected}
                      className="w-full py-3 px-2 border-b border-[var(--ink)] flex items-center justify-between text-left cursor-pointer"
                      style={{
                        backgroundColor: selected ? 'var(--ink)' : 'transparent',
                        color: selected ? 'var(--paper)' : 'var(--ink)',
                      }}
                    >
                      <span className="t-small font-semibold">{swap.title}</span>
                      <span className="t-micro">{selected ? '[X]' : '[ ]'}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {step === 4 && (
            <div className="space-y-5">
              <h1 className="t-h1">Pocket Pact (optional)</h1>
              <div className="border border-[var(--ink)] p-4 flex items-center justify-between gap-4">
                <span className="t-lead t-num">{pactInviteCode}</span>
                <button
                  type="button"
                  onClick={handleCopyInvite}
                  className="btn-outline btn-sm"
                >
                  {copiedCode ? 'Copied' : 'Copy Code'}
                </button>
              </div>
              <label className="space-y-1 t-micro block">
                <span>(Add demo ally name)</span>
                <input
                  type="text"
                  value={friendName}
                  onChange={(e) => setFriendName(e.target.value)}
                  placeholder="Elena Park"
                  className="w-full h-11 px-3 border border-[var(--ink)] bg-[var(--paper)] t-small"
                />
              </label>
            </div>
          )}

          <div className="border-t border-[var(--ink)] pt-4 flex flex-wrap justify-between gap-3">
            <button
              type="button"
              onClick={() => setStep((s) => Math.max(0, s - 1))}
              disabled={step === 0}
              className="btn-outline btn-sm"
            >
              Back
            </button>
            <div className="flex flex-wrap gap-3">
              {step === totalSteps - 1 && (
                <button
                  type="button"
                  onClick={() => handleFinish(true)}
                  className="btn-text t-small"
                >
                  (Skip Pact)
                </button>
              )}
              {step < totalSteps - 1 ? (
                <button
                  type="button"
                  onClick={() => setStep((s) => Math.min(totalSteps - 1, s + 1))}
                  className="btn-primary btn-sm"
                >
                  Continue
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => handleFinish(false)}
                  className="btn-primary btn-sm"
                >
                  Enter CLEARLY
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
