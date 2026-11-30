import { useState } from 'react';
import { QUITLINE_RESOURCES } from '../../data/mockData';
import { useEmberStore } from '../../store/useEmberStore';
import {
  detectCapabilities,
  exportJsonDownload,
  formatCurrency,
  requestSafeNotificationPermission,
} from '../../utils/platform';

export function SettingsView() {
  const store = useEmberStore();
  const {
    settings,
    tier,
    pledgePot,
    profile,
    updateSettings,
    setSubscriptionTier,
    togglePledgePot,
    resetDemoData,
    reopenOnboarding,
  } = store;

  const caps = detectCapabilities();
  const [notifStatus, setNotifStatus] = useState<string>(
    typeof Notification !== 'undefined' ? Notification.permission : 'unsupported',
  );
  const [actionStatus, setActionStatus] = useState<string | null>(null);

  const handleToggleNotifications = async () => {
    if (!caps.notifications) {
      setNotifStatus('unsupported');
      return;
    }
    if (settings.notificationsEnabled) {
      updateSettings({ notificationsEnabled: false });
      return;
    }
    const perm = await requestSafeNotificationPermission();
    setNotifStatus(perm);
    if (perm === 'granted') {
      updateSettings({ notificationsEnabled: true });
    }
  };

  const handleExport = () => {
    exportJsonDownload(
      {
        exportedAt: new Date().toISOString(),
        profile: store.profile,
        resilienceScore: store.resilienceScore,
        calmPoints: store.calmPoints,
        urgeLogs: store.urgeLogs,
        swapStats: store.swapStats,
        collectibles: store.collectibles,
      },
      'clearly-export.json',
    );
    setActionStatus('Exported clearly-export.json.');
    window.setTimeout(() => setActionStatus(null), 4000);
  };

  const handleResetDemo = () => {
    resetDemoData();
    setActionStatus('Demo data restored to defaults.');
    window.setTimeout(() => setActionStatus(null), 4000);
  };

  return (
    <section data-surface="sodium" className="sub-sec space-y-12">
      <div className="grid-swiss gap-y-8">
        <div className="col-1-3">
          <span className="t-micro">(Settings &amp; Safety)</span>
        </div>
        <div className="col-5-12 space-y-6">
          <h1 className="t-h1" tabIndex={-1}>
            Sensory, Motion &amp; Guardrails
          </h1>

          <div className="border-t border-[var(--ink)]">
            <div className="py-4 border-b border-[var(--ink)] flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="t-small font-semibold">Stepped Motion</p>
                <p className="t-micro opacity-80">
                  Controls stepped transitions, pixel trail, and route wipe.
                </p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={!settings.reducedMotionOverride}
                onClick={() =>
                  updateSettings({
                    reducedMotionOverride: !settings.reducedMotionOverride,
                  })
                }
                className="chip-toggle"
              >
                Motion: {settings.reducedMotionOverride ? 'Off' : 'On'}
              </button>
            </div>

            <div className="py-4 border-b border-[var(--ink)] flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="t-small font-semibold">Haptic Feedback</p>
                <p className="t-micro opacity-80">
                  {caps.vibration
                    ? 'Vibration supported with screen-pulse fallback.'
                    : 'Vibration unsupported — screen-pulse border fallback active.'}
                </p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={settings.hapticsEnabled}
                onClick={() =>
                  updateSettings({ hapticsEnabled: !settings.hapticsEnabled })
                }
                className="chip-toggle"
              >
                Haptics: {settings.hapticsEnabled ? 'On' : 'Off'}
              </button>
            </div>

            <div className="py-4 border-b border-[var(--ink)] flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="t-small font-semibold">Soft Web Audio Tone</p>
                <p className="t-micro opacity-80">
                  Muted by default. Gentle sine cues during Surf phases.
                </p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={settings.soundEnabled}
                onClick={() =>
                  updateSettings({ soundEnabled: !settings.soundEnabled })
                }
                className="chip-toggle"
              >
                Tone: {settings.soundEnabled ? 'On' : 'Muted'}
              </button>
            </div>

            <div className="py-4 border-b border-[var(--ink)] flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="t-small font-semibold">10-Minute Pre-emptive Alerts</p>
                <p className="t-micro opacity-80">
                  Permission status: {notifStatus}. In-app banner always active.
                </p>
              </div>
              <button
                type="button"
                onClick={handleToggleNotifications}
                className="chip-toggle"
              >
                {settings.notificationsEnabled ? 'Enabled' : 'Enable'}
              </button>
            </div>

            <div className="py-4 border-b border-[var(--ink)] flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="t-small font-semibold">Privacy Mask Mode</p>
                <p className="t-micro opacity-80">
                  Hides savings and cigarette totals on screen.
                </p>
              </div>
              <button
                type="button"
                aria-pressed={settings.privacyMaskMode}
                onClick={() =>
                  updateSettings({ privacyMaskMode: !settings.privacyMaskMode })
                }
                className="chip-toggle"
              >
                Mask: {settings.privacyMaskMode ? 'On' : 'Off'}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Monetization (Mock UI Only) */}
      <div className="rule-t pt-12">
        <div className="grid-swiss gap-y-8">
          <div className="col-1-3">
            <span className="t-micro">(Plans · Mock UI)</span>
          </div>
          <div className="col-5-12 space-y-6">
            <h2 className="t-h2">No ads. No data sales. Mock preview only.</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 border-t border-l border-[var(--ink)]">
              {[
                { id: 'free' as const, name: 'Free Core', price: '$0', desc: 'SOS Surf, 3 swaps, 1 pact.' },
                { id: 'plus' as const, name: 'Clearly Plus', price: '$4/mo', desc: 'Unlimited swaps, predictive weather, custom pulse.' },
                { id: 'pact_pass' as const, name: 'Pact Pass', price: '$7/mo', desc: 'Shared Plus plan for 4 pact allies.' },
              ].map((plan) => {
                const active = tier === plan.id;
                return (
                  <button
                    key={plan.id}
                    type="button"
                    onClick={() => setSubscriptionTier(plan.id)}
                    aria-pressed={active}
                    className="p-5 border-r border-b border-[var(--ink)] text-left flex flex-col justify-between gap-4 cursor-pointer"
                    style={{
                      backgroundColor: active ? 'var(--ink)' : 'transparent',
                      color: active ? 'var(--sodium)' : 'var(--ink)',
                    }}
                  >
                    <div>
                      <div className="flex justify-between t-lead">
                        <span>{plan.name}</span>
                        <span className="t-num">{plan.price}</span>
                      </div>
                      <p className="t-small mt-2 opacity-85">{plan.desc}</p>
                    </div>
                    <span className="t-micro">
                      {active ? '(Selected)' : '(Select mock tier)'}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="border border-[var(--ink)] bg-[var(--paper)] p-5 flex flex-wrap items-center justify-between gap-4">
              <div className="space-y-1 max-w-xl">
                <span className="t-micro block">(Opt-in Pledge Pot · Mock)</span>
                <p className="t-small">
                  Stake {formatCurrency(pledgePot.stakedAmount, profile.currency)} of saved budget, refunded by milestones ({pledgePot.nextMilestoneLabel}). Local simulation only; no real money is charged or held.
                </p>
              </div>
              <button
                type="button"
                onClick={() => togglePledgePot()}
                className="btn-primary btn-sm"
              >
                {pledgePot.optedIn ? 'Pledge Active' : 'Enable Mock Pledge'}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Data, Medical Disclaimer & Quitline */}
      <div className="rule-t pt-12">
        <div className="grid-swiss gap-y-8">
          <div className="col-1-3">
            <span className="t-micro">(Data &amp; Quitline)</span>
          </div>
          <div className="col-5-12 space-y-6">
            <div className="flex flex-wrap gap-3">
              <button type="button" onClick={handleExport} className="btn-primary btn-sm">
                Export JSON
              </button>
              <button type="button" onClick={reopenOnboarding} className="btn-outline btn-sm">
                Re-run Onboarding
              </button>
              <button
                type="button"
                onClick={handleResetDemo}
                className="btn-danger btn-sm"
              >
                Reset Demo Data
              </button>
            </div>

            {actionStatus && (
              <div
                role="status"
                className="border border-[var(--ink)] bg-[var(--success)] text-[var(--ink)] px-4 py-3 t-small font-semibold"
              >
                {actionStatus}
              </div>
            )}

            <div className="border border-[var(--ink)] bg-[var(--paper)] p-5 space-y-3">
              <p className="t-small">
                <strong>Medical Disclaimer:</strong> Clearly is a behavioral urge-regulation tool and is not medical advice or a substitute for clinical cessation care.
              </p>
              <ul className="space-y-1.5 t-small">
                {QUITLINE_RESOURCES.map((res) => (
                  <li key={res.href}>
                    <a
                      href={res.href}
                      target="_blank"
                      rel="noreferrer"
                      className="btn-text"
                    >
                      ({res.label})
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
