import { useState } from 'react';
import { BitmapCanvasDisplay } from '../../components/BitmapFont';
import { PixelPortrait } from '../../components/PixelPortrait';
import { RevealBlock, RevealText } from '../../components/PixelOverlays';
import { ResilienceMeter } from '../../components/ResilienceMeter';
import {
  ALL_TRIGGERS,
  HEALTH_MILESTONES,
  TRIGGER_META,
} from '../../data/mockData';
import {
  computeUrgeForecast,
  getRankedSwaps,
  useEmberStore,
} from '../../store/useEmberStore';
import type { TriggerId } from '../../types/ember';
import { formatCurrency, formatSmokeFreeDuration } from '../../utils/platform';

const TRIGGER_TRACK: Record<TriggerId, string> = {
  coffee: 'pink',
  break: 'green',
  drive: 'lavender',
  alcohol: 'blue',
  stress: 'coral',
};

export function HomeView() {
  const {
    profile,
    resilienceScore,
    urgeLogs,
    swapStats,
    bonfire,
    pactMembers,
    dailyRitual,
    tier,
    settings,
    setRoute,
    acknowledgeMorningForecast,
    toggleDailyCheckIn,
    submitEveningReflection,
  } = useEmberStore();

  const [heroMode, setHeroMode] = useState(0);
  const [reflectionOpen, setReflectionOpen] = useState(false);

  const duration = formatSmokeFreeDuration(profile.quitDateISO);
  const forecast = computeUrgeForecast(urgeLogs, profile.topTriggers);
  const rankedSwaps = getRankedSwaps(swapStats);
  const topSwap = rankedSwaps[0];

  const heroSlides = [
    {
      value: `${resilienceScore}%`,
      caption: '(Resilience)',
    },
    {
      value: `${String(duration.days).padStart(2, '0')}D`,
      caption: '(Smoke-free)',
    },
    {
      value: '3MIN',
      caption: '(Surf wave)',
    },
  ];
  const currentHero = heroSlides[heroMode % heroSlides.length];

  const slipCount = urgeLogs.filter((l) => l.outcome === 'slip').length;
  const estimatedAvoided = Math.max(
    0,
    Math.round((duration.totalHours / 24) * profile.cigarettesPerDay - slipCount),
  );
  const costPerCig =
    profile.cigarettesPerPack > 0
      ? profile.packCost / profile.cigarettesPerPack
      : 0.55;
  const moneySaved = Math.max(0, estimatedAvoided * costPerCig);

  const quitFormatted = new Date(profile.quitDateISO)
    .toLocaleDateString('en-GB', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    })
    .replace(/\//g, '.');

  return (
    <div>
      {/* 1. HERO (sodium) */}
      <section
        id="sec-hero"
        data-surface="sodium"
        className="pt-[calc(var(--header-h)+24px)] pb-12 min-h-[calc(100svh-var(--header-h))] flex flex-col justify-between"
      >
        {/* Top metadata row */}
        <div className="grid-swiss items-start">
          <div className="col-span-3 md:col-span-5 lg:col-span-8 t-lead">
            <span>{profile.goalLabel}</span>
            <span className="block t-small mt-1 opacity-80">
              {profile.name} · Calm urge regulation
            </span>
          </div>
          <div className="col-span-1 md:col-span-3 lg:col-span-4 text-right t-micro t-num">
            {quitFormatted}
          </div>
        </div>

        {/* Center Full-Width Bitmap Canvas Display */}
        <div className="grid-swiss my-8">
          <div className="col-full border-y border-[var(--ink)] py-4">
            <BitmapCanvasDisplay
              text={currentHero.value}
              onClick={() => setHeroMode((m) => (m + 1) % heroSlides.length)}
              ariaLabel={`Metric ${currentHero.value} ${currentHero.caption}. Click to cycle display.`}
            />
            <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-[var(--ink)] t-micro">
              <span>(Resilience)/(Smoke-free)/(Wave)</span>
              <span>Active: {currentHero.caption} · Click display to cycle</span>
            </div>
          </div>
        </div>

        {/* Bottom Split-Line Copy + Action */}
        <div className="grid-swiss gap-y-6 items-end">
          <div className="col-3-8 flex flex-wrap justify-between gap-4 t-lead">
            <span>Three minutes to ride the crest,</span>
            <span>zero shame if you stumble,</span>
          </div>
          <div className="col-5-8 space-y-6">
            <h1 className="t-h1">Steady, {profile.name}.</h1>
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => setRoute('surf')}
                className="btn-primary"
              >
                SOS · Urge Surf
              </button>
              <button
                type="button"
                onClick={() => setRoute('log')}
                className="btn-outline"
              >
                2-Tap Urge Log
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 2. ABOUT (sodium) */}
      <section id="sec-about" data-surface="sodium" className="sec-pad rule-t">
        <div className="grid-swiss gap-y-8">
          <div className="col-1-3">
            <span className="t-micro">(About)</span>
          </div>
          <div className="col-5-12 space-y-6">
            <RevealText>
              <p className="t-h2">
                Cravings peak inside 180 seconds. Swap the automatic loop without brittle streak resets.
              </p>
            </RevealText>
            <RevealBlock>
              <p className="t-body">
                Clearly pairs stepped 4·2·6 breathing with physical 60-second ritual substitutes and a 2–4 person Pocket Pact. Slips trim your Resilience Meter slightly and arm a comeback bonus instead of wiping your work to zero.
              </p>
            </RevealBlock>
          </div>
        </div>
      </section>

      {/* 3. NUMBERS + RESILIENCE METER (ink) */}
      <section id="sec-numbers" data-surface="ink" className="sec-pad rule-t">
        <div className="grid-swiss gap-y-8">
          <div className="col-1-3">
            <span className="t-micro">(In numbers)</span>
          </div>
          <div className="col-5-12">
            <ResilienceMeter />
          </div>
        </div>
      </section>

      {/* 4. TRACKS / TRIGGERS (ink) */}
      <section id="sec-tracks" data-surface="ink" className="sec-pad rule-t">
        <div className="grid-swiss gap-y-8">
          <div className="col-1-3">
            <span className="t-micro">(Trigger tracks)</span>
          </div>
          <div className="col-5-12 space-y-6">
            <h2 className="t-h2">Five cues mapped to 60s physical swaps</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 border-t border-l border-[var(--sodium)]">
              {ALL_TRIGGERS.map((t) => {
                const track = TRIGGER_TRACK[t];
                const meta = TRIGGER_META[t];
                const isTop = profile.topTriggers.includes(t);
                return (
                  <div
                    key={t}
                    className="p-4 border-r border-b border-[var(--sodium)] flex flex-col justify-between gap-4"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="track-chip" data-track={track}>
                        {meta.short.toUpperCase()}
                      </span>
                      {isTop && <span className="t-micro">(Top 3)</span>}
                    </div>
                    <div className="space-y-1">
                      <p className="t-small font-semibold">{meta.label}</p>
                      <p className="t-micro opacity-80">{meta.description}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* 5. PROGRAMME / TODAY'S CADENCE (paper) */}
      <section id="sec-cadence" data-surface="paper" className="sec-pad rule-t">
        <div className="grid-swiss gap-y-8">
          <div className="col-1-3">
            <span className="t-micro">(Daily cadence)</span>
          </div>
          <div className="col-5-12 space-y-6">
            <h2 className="t-h2">Morning forecast · Check-in · 10s reflection</h2>
            <div className="border-t border-[var(--ink)]">
              {/* Row 1 */}
              <div className="py-5 border-b border-[var(--ink)] grid grid-cols-1 md:grid-cols-[140px_1fr_auto] gap-4 items-center">
                <span className="t-micro">(01 Morning)</span>
                <div>
                  <p className="t-lead">{forecast.windowLabel}</p>
                  <p className="t-micro mt-1">
                    Cue: {TRIGGER_META[forecast.trigger].short} · Swap: {topSwap.title}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={acknowledgeMorningForecast}
                  aria-pressed={dailyRitual.morningForecastSeen}
                  className="chip-toggle"
                >
                  {dailyRitual.morningForecastSeen ? 'Locked In' : 'Acknowledge'}
                </button>
              </div>

              {/* Row 2 */}
              <div className="py-5 border-b border-[var(--ink)] grid grid-cols-1 md:grid-cols-[140px_1fr_auto] gap-4 items-center">
                <span className="t-micro">(02 Check-in)</span>
                <div>
                  <p className="t-lead">
                    {dailyRitual.checkedInToday
                      ? 'Checked in with Pocket Pact'
                      : '1-Tap Daily Presence'}
                  </p>
                  <p className="t-micro mt-1">
                    Quiet accountability · +15 Calm Points
                  </p>
                </div>
                <button
                  type="button"
                  onClick={toggleDailyCheckIn}
                  aria-pressed={dailyRitual.checkedInToday}
                  className="chip-toggle"
                >
                  {dailyRitual.checkedInToday ? 'Checked In' : 'Tap Check-In'}
                </button>
              </div>

              {/* Row 3 */}
              <div className="py-5 border-b border-[var(--ink)] grid grid-cols-1 md:grid-cols-[140px_1fr_auto] gap-4 items-center">
                <span className="t-micro">(03 Evening)</span>
                <div>
                  <p className="t-lead">
                    {dailyRitual.eveningReflectionDone
                      ? `Closed day feeling: ${dailyRitual.eveningMood}`
                      : '10-second evening reflection'}
                  </p>
                  <p className="t-micro mt-1">One tap before sleep · +20 Calm Points</p>
                </div>
                {dailyRitual.eveningReflectionDone ? (
                  <span className="track-chip" data-track="mint">
                    LOGGED
                  </span>
                ) : !reflectionOpen ? (
                  <button
                    type="button"
                    onClick={() => setReflectionOpen(true)}
                    className="chip-toggle"
                  >
                    Reflect
                  </button>
                ) : (
                  <div className="seg-group">
                    {(['calm', 'tested', 'proud'] as const).map((mood) => (
                      <button
                        key={mood}
                        type="button"
                        onClick={() => {
                          submitEveningReflection(mood);
                          setReflectionOpen(false);
                        }}
                        className="chip-toggle capitalize"
                      >
                        {mood}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 6. PACT PREVIEW WITH 32x32 PIXEL PORTRAITS (sodium) */}
      <section id="sec-pact" data-surface="sodium" className="sec-pad rule-t">
        <div className="grid-swiss gap-y-8">
          <div className="col-1-3 space-y-2">
            <span className="t-micro block">(Pocket pact)</span>
            <p className="t-small t-num">
              Bonfire Lv.{bonfire.level} · {bonfire.sharedDays} shared days
            </p>
          </div>
          <div className="col-5-12 space-y-6">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <h2 className="t-h2">
                {pactMembers.filter((m) => m.surfedToday).length} of {pactMembers.length} allies surfed today
              </h2>
              <button
                type="button"
                onClick={() => setRoute('pact')}
                className="btn-text t-small"
              >
                (Open Pocket Pact)
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 border-t border-l border-[var(--ink)]">
              {pactMembers.map((member) => (
                <div
                  key={member.id}
                  className="p-4 border-r border-b border-[var(--ink)] space-y-3"
                >
                  <PixelPortrait seed={member.id} name={member.name} size={88} />
                  <div>
                    <p className="t-small font-semibold">{member.name}</p>
                    <p className="t-micro opacity-80">{member.role}</p>
                  </div>
                  <span
                    className="track-chip"
                    data-track={
                      member.status === 'struggling'
                        ? 'coral'
                        : member.surfedToday
                          ? 'mint'
                          : 'lavender'
                    }
                  >
                    {member.status === 'struggling'
                      ? 'NEEDS PULSE'
                      : member.surfedToday
                        ? 'SURFED'
                        : 'CHECKED IN'}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 7. WEATHER, SWAPS & RECOVERY WALL (paper) */}
      <section id="sec-weather" data-surface="paper" className="sec-pad rule-t">
        <div className="grid-swiss gap-y-8">
          <div className="col-1-3">
            <span className="t-micro">(Weather &amp; Goal)</span>
          </div>
          <div className="col-5-12 grid grid-cols-1 md:grid-cols-2 border-t border-l border-[var(--ink)]">
            <div className="p-5 border-r border-b border-[var(--ink)] space-y-3">
              <span className="track-chip" data-track="blue">
                FORECAST · ~{forecast.minutesUntilWindow}M
              </span>
              <h3 className="t-lead">{forecast.windowLabel}</h3>
              <p className="t-small">{forecast.summary}</p>
              <button
                type="button"
                onClick={() => setRoute('insights')}
                className="btn-text t-micro"
              >
                (View Hour × Day Heatmap)
              </button>
            </div>

            <div className="p-5 border-r border-b border-[var(--ink)] space-y-3">
              <span className="track-chip" data-track="green">
                MONEY TO GOAL
              </span>
              <h3 className="t-lead">{profile.rewardGoalName}</h3>
              <p className="t-small t-num">
                {settings.privacyMaskMode
                  ? 'Savings masked (Privacy Mode)'
                  : `${formatCurrency(moneySaved, profile.currency)} / ${formatCurrency(profile.rewardGoalAmount, profile.currency)}`}
              </p>
              <div className="flex flex-wrap gap-2 pt-1">
                {HEALTH_MILESTONES.map((m) => {
                  const ok = duration.totalHours >= m.hoursRequired;
                  return (
                    <span
                      key={m.id}
                      className="track-chip"
                      data-track={ok ? 'mint' : 'lavender'}
                    >
                      {m.label} {ok ? '✓' : '·'}
                    </span>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 8. PASSES / PLANS (sodium) */}
      <section id="sec-passes" data-surface="sodium" className="sec-pad rule-t">
        <div className="grid-swiss gap-y-8">
          <div className="col-1-3">
            <span className="t-micro">(Plans &amp; Pledge)</span>
          </div>
          <div className="col-5-12 space-y-6">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <h2 className="t-h2">Zero ads. Zero data brokerage.</h2>
              <button
                type="button"
                onClick={() => setRoute('settings')}
                className="btn-text t-small"
              >
                (Manage plan in Settings)
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 border-t border-l border-[var(--ink)]">
              {[
                { id: 'free', name: 'Free Core', price: '$0', desc: 'SOS Surf, 3 swaps, 1 Pocket Pact.' },
                { id: 'plus', name: 'Clearly Plus', price: '$4/mo', desc: 'Unlimited swaps, predictive weather, custom pulse.' },
                { id: 'pact_pass', name: 'Pact Pass', price: '$7/mo', desc: 'Shared Plus tools for up to 4 pact members.' },
              ].map((p) => (
                <div
                  key={p.id}
                  className="p-5 border-r border-b border-[var(--ink)] flex flex-col justify-between gap-4"
                >
                  <div>
                    <div className="flex items-baseline justify-between">
                      <span className="t-lead">{p.name}</span>
                      <span className="t-small t-num">{p.price}</span>
                    </div>
                    <p className="t-small mt-2 opacity-85">{p.desc}</p>
                  </div>
                  <span className="t-micro">
                    {tier === p.id ? '(Current mock plan)' : '(Mock preview)'}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
