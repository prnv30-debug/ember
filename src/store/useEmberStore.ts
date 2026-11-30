import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import {
  EMBER_COLLECTIBLES,
  SWAP_CATALOG,
  TRIGGER_META,
  buildSeedPactMembers,
  buildSeedSwapStats,
  buildSeedUrgeLogs,
} from '../data/mockData';
import type {
  AppSettings,
  BonfireState,
  DailyRitualState,
  EmberCollectible,
  PactMember,
  PledgePot,
  RouteId,
  SubscriptionTier,
  SwapDefinition,
  SwapId,
  SwapStat,
  TriggerId,
  UrgeForecast,
  UrgeLogEntry,
  UserProfile,
} from '../types/ember';

function getTodayKey(): string {
  return new Date().toISOString().slice(0, 10);
}

function getDefaultQuitDateISO(): string {
  const daysAgo = 9;
  return new Date(Date.now() - daysAgo * 24 * 3600 * 1000).toISOString();
}

export interface SurfCompletionPayload {
  completedFull: boolean;
  durationSeconds: number;
  trigger: TriggerId;
  intensity: 1 | 2 | 3 | 4 | 5;
}

export interface SurfRewardSummary {
  logId: string;
  completedFull: boolean;
  calmPointsEarned: number;
  comebackBonusEarned: number;
  unlockedEmber: EmberCollectible;
  insightText: string;
}

interface EmberState {
  onboardingCompleted: boolean;
  activeRoute: RouteId;
  profile: UserProfile;
  resilienceScore: number;
  calmPoints: number;
  comebackBonusReady: boolean;
  urgeLogs: UrgeLogEntry[];
  swapStats: Record<SwapId, SwapStat>;
  collectibles: EmberCollectible[];
  pactMembers: PactMember[];
  pactInviteCode: string;
  userStrugglingPing: boolean;
  liveHoldOnPulseCount: number;
  bonfire: BonfireState;
  dailyRitual: DailyRitualState;
  tier: SubscriptionTier;
  pledgePot: PledgePot;
  settings: AppSettings;
  preemptiveBannerDismissed: boolean;
  screenPulseTick: number;
  lastSurfSummary: SurfRewardSummary | null;

  // Navigation & UI pulses
  setRoute: (route: RouteId) => void;
  triggerScreenPulse: () => void;
  dismissPreemptiveBanner: () => void;

  // Onboarding
  completeOnboarding: (payload: {
    profile: UserProfile;
    joinedPactName?: string;
  }) => void;
  reopenOnboarding: () => void;

  // Core Urge Surf & Swaps
  recordSurfSession: (payload: SurfCompletionPayload) => SurfRewardSummary;
  clearLastSurfSummary: () => void;
  rateSwapOutcome: (
    swapId: SwapId,
    rating: 1 | 2 | 3 | 4 | 5,
    logId?: string,
  ) => void;
  toggleActiveSwap: (swapId: SwapId) => void;

  // Urge Logging & Slip Debrief
  logQuickUrge: (intensity: 1 | 2 | 3 | 4 | 5, trigger: TriggerId) => void;
  logSlipDebrief: (trigger: TriggerId, note?: string) => SwapId;

  // Retention Rituals
  acknowledgeMorningForecast: () => void;
  toggleDailyCheckIn: () => void;
  submitEveningReflection: (mood: 'calm' | 'tested' | 'proud') => void;

  // Pocket Pact
  sendStrugglingPing: () => void;
  sendHeartbeatToMember: (memberId: string, message: string) => void;
  sendLiveHoldOnPulse: () => void;
  simulatePactMemberJoin: (name: string) => void;

  // Monetization (Mock UI)
  setSubscriptionTier: (tier: SubscriptionTier) => void;
  togglePledgePot: (stakeAmount?: number) => void;

  // Settings & Data
  updateSettings: (patch: Partial<AppSettings>) => void;
  resetDemoData: () => void;
}

function buildInitialState() {
  const todayKey = getTodayKey();
  const initialLogs = buildSeedUrgeLogs();
  const initialCollectibles = EMBER_COLLECTIBLES.map((item, idx) =>
    idx < 3
      ? {
          ...item,
          unlockedAtISO: new Date(
            Date.now() - (idx + 1) * 36 * 3600 * 1000,
          ).toISOString(),
        }
      : item,
  );

  return {
    onboardingCompleted: true,
    activeRoute: 'home' as RouteId,
    profile: {
      name: 'Pranav',
      goalLabel: 'Smoke-free & steady',
      quitDateISO: getDefaultQuitDateISO(),
      cigarettesPerDay: 12,
      packCost: 11,
      cigarettesPerPack: 20,
      currency: 'USD',
      rewardGoalName: 'Ceramic Wheel Weekend',
      rewardGoalAmount: 180,
      topTriggers: ['coffee', 'break', 'stress'] as TriggerId[],
      activeSwaps: ['straw_breath', 'window_walk', 'cold_water'] as SwapId[],
    },
    resilienceScore: 82,
    calmPoints: 340,
    comebackBonusReady: false,
    urgeLogs: initialLogs,
    swapStats: buildSeedSwapStats(),
    collectibles: initialCollectibles,
    pactMembers: buildSeedPactMembers(),
    pactInviteCode: 'EMBR-7429',
    userStrugglingPing: false,
    liveHoldOnPulseCount: 2,
    bonfire: {
      level: 3,
      warmthPoints: 260,
      sharedDays: 6,
      litTodayByAll: false,
    },
    dailyRitual: {
      dateKey: todayKey,
      morningForecastSeen: false,
      checkedInToday: false,
      eveningReflectionDone: false,
    },
    tier: 'free' as SubscriptionTier,
    pledgePot: {
      optedIn: false,
      stakedAmount: 40,
      refundedAmount: 15,
      nextMilestoneLabel: '14-Day Resilience',
      nextRefundAmount: 15,
    },
    settings: {
      theme: 'dark' as const,
      hapticsEnabled: true,
      soundEnabled: false,
      showHapticHint: true,
      reducedMotionOverride: false,
      notificationsEnabled: false,
      privacyMaskMode: false,
    },
    preemptiveBannerDismissed: false,
    screenPulseTick: 0,
    lastSurfSummary: null,
  };
}

export function computeUrgeForecast(
  logs: UrgeLogEntry[],
  topTriggers: TriggerId[],
): UrgeForecast {
  const triggerCounts: Record<TriggerId, number> = {
    coffee: 0,
    break: 0,
    drive: 0,
    alcohol: 0,
    stress: 0,
  };
  const hourBuckets = new Array<number>(24).fill(0);

  for (const entry of logs) {
    triggerCounts[entry.trigger] = (triggerCounts[entry.trigger] || 0) + 1;
    const h = new Date(entry.timestampISO).getHours();
    hourBuckets[h] = (hourBuckets[h] || 0) + entry.intensity;
  }

  let peakHour = 15;
  let peakScore = -1;
  for (let h = 6; h < 23; h++) {
    if (hourBuckets[h] > peakScore) {
      peakScore = hourBuckets[h];
      peakHour = h;
    }
  }

  let topTrigger: TriggerId = topTriggers[0] || 'coffee';
  let maxT = -1;
  for (const [k, v] of Object.entries(triggerCounts) as [TriggerId, number][]) {
    if (v > maxT) {
      maxT = v;
      topTrigger = k;
    }
  }

  const now = new Date();
  const currentMinutes = now.getHours() * 60 + now.getMinutes();
  const targetMinutes = peakHour * 60;
  let delta = targetMinutes - currentMinutes;
  if (delta < -30) {
    delta += 24 * 60;
  }
  const minutesUntilWindow = Math.max(8, Math.min(delta, 720));

  const formattedHour = new Intl.DateTimeFormat(undefined, {
    hour: 'numeric',
  }).format(new Date(2026, 0, 1, peakHour, 0));

  const riskLevel =
    minutesUntilWindow <= 20
      ? 'High'
      : minutesUntilWindow <= 120
        ? 'Elevated'
        : 'Moderate';

  const triggerShort = TRIGGER_META[topTrigger].short.toLowerCase();

  return {
    windowLabel: `High risk ${formattedHour} after ${triggerShort}`,
    trigger: topTrigger,
    riskLevel,
    minutesUntilWindow,
    summary: `Based on your recent logs, cravings peak around ${formattedHour} paired with ${triggerShort}.`,
  };
}

export function getRankedSwaps(
  swapStats: Record<SwapId, SwapStat>,
): Array<SwapDefinition & { stat: SwapStat }> {
  return [...SWAP_CATALOG]
    .map((swap) => ({
      ...swap,
      stat: swapStats[swap.id] ?? { uses: 0, ratingSum: 0, avgRating: 0 },
    }))
    .sort((a, b) => {
      if (b.stat.avgRating !== a.stat.avgRating) {
        return b.stat.avgRating - a.stat.avgRating;
      }
      return b.stat.uses - a.stat.uses;
    });
}

const safeLocalStorage = {
  getItem: (name: string): string | null => {
    try {
      return window.localStorage.getItem(name);
    } catch {
      return null;
    }
  },
  setItem: (name: string, value: string): void => {
    try {
      window.localStorage.setItem(name, value);
    } catch {
      // Ignore storage quota or private-mode errors
    }
  },
  removeItem: (name: string): void => {
    try {
      window.localStorage.removeItem(name);
    } catch {
      // Ignore
    }
  },
};

export const useEmberStore = create<EmberState>()(
  persist(
    (set, get) => ({
      ...buildInitialState(),

      setRoute: (route) => set({ activeRoute: route }),

      triggerScreenPulse: () =>
        set((state) => ({ screenPulseTick: state.screenPulseTick + 1 })),

      dismissPreemptiveBanner: () => set({ preemptiveBannerDismissed: true }),

      completeOnboarding: ({ profile, joinedPactName }) =>
        set((state) => {
          const nextMembers = [...state.pactMembers];
          if (joinedPactName && joinedPactName.trim()) {
            const trimmed = joinedPactName.trim();
            const initials = trimmed
              .split(/\s+/)
              .map((p) => p[0]?.toUpperCase() ?? '')
              .join('')
              .slice(0, 2);
            nextMembers.unshift({
              id: `pact-${Date.now()}`,
              name: trimmed,
              initials: initials || 'FR',
              role: 'Invited ally',
              checkedInToday: true,
              surfedToday: false,
              status: 'steady',
              lastPulseISO: new Date().toISOString(),
            });
          }
          return {
            onboardingCompleted: true,
            activeRoute: 'home',
            profile,
            pactMembers: nextMembers.slice(0, 4),
          };
        }),

      reopenOnboarding: () => set({ onboardingCompleted: false }),

      recordSurfSession: ({ completedFull, durationSeconds, trigger, intensity }) => {
        const state = get();
        const logId = `urge-${Date.now()}`;
        const basePoints = completedFull
          ? 45
          : Math.max(12, Math.round((durationSeconds / 180) * 35));
        const comebackBonusEarned = state.comebackBonusReady ? 25 : 0;
        const calmPointsEarned = basePoints + comebackBonusEarned;
        const resilienceGain = completedFull ? 4 : 2;

        // Unlock a collectible ember (prefer locked ones, otherwise a random warm ember)
        const locked = state.collectibles.filter((c) => !c.unlockedAtISO);
        const pool = locked.length > 0 ? locked : state.collectibles;
        const chosen = pool[Math.floor(Math.random() * pool.length)];
        const nowISO = new Date().toISOString();

        const updatedCollectibles = state.collectibles.map((c) =>
          c.id === chosen.id && !c.unlockedAtISO
            ? { ...c, unlockedAtISO: nowISO }
            : c,
        );

        const newLog: UrgeLogEntry = {
          id: logId,
          timestampISO: nowISO,
          intensity,
          trigger,
          outcome: completedFull ? 'surfed_full' : 'surfed_partial',
        };

        const allOthersSurfed = state.pactMembers.every((m) => m.surfedToday);
        const nextBonfireLit = allOthersSurfed;
        const nextWarmth = state.bonfire.warmthPoints + (completedFull ? 25 : 12);

        const insightText = completedFull
          ? `Your ${TRIGGER_META[trigger].short.toLowerCase()} wave peaked and dropped in ${Math.max(1, Math.round(durationSeconds / 60))} min. Urges rarely hold intensity past 3 minutes.`
          : `Partial surf logged (${durationSeconds}s). Every pause interrupts the automatic loop—pair it with a 60s ritual swap.`;

        const summary: SurfRewardSummary = {
          logId,
          completedFull,
          calmPointsEarned,
          comebackBonusEarned,
          unlockedEmber: { ...chosen, unlockedAtISO: chosen.unlockedAtISO ?? nowISO },
          insightText,
        };

        set({
          resilienceScore: Math.min(100, state.resilienceScore + resilienceGain),
          calmPoints: state.calmPoints + calmPointsEarned,
          comebackBonusReady: false,
          userStrugglingPing: false,
          urgeLogs: [newLog, ...state.urgeLogs],
          collectibles: updatedCollectibles,
          lastSurfSummary: summary,
          bonfire: {
            ...state.bonfire,
            warmthPoints: nextWarmth,
            level: Math.max(1, Math.floor(nextWarmth / 100) + 1),
            litTodayByAll: nextBonfireLit,
            sharedDays:
              nextBonfireLit && !state.bonfire.litTodayByAll
                ? state.bonfire.sharedDays + 1
                : state.bonfire.sharedDays,
          },
          dailyRitual: {
            ...state.dailyRitual,
            dateKey: getTodayKey(),
            checkedInToday: true,
          },
        });

        return summary;
      },

      clearLastSurfSummary: () => set({ lastSurfSummary: null }),

      rateSwapOutcome: (swapId, rating, logId) =>
        set((state) => {
          const prevStat = state.swapStats[swapId] ?? {
            uses: 0,
            ratingSum: 0,
            avgRating: 0,
          };
          const uses = prevStat.uses + 1;
          const ratingSum = prevStat.ratingSum + rating;
          const avgRating = Number((ratingSum / uses).toFixed(2));

          const updatedLogs = logId
            ? state.urgeLogs.map((l) =>
                l.id === logId ? { ...l, swapUsed: swapId, swapRating: rating } : l,
              )
            : state.urgeLogs;

          return {
            swapStats: {
              ...state.swapStats,
              [swapId]: { uses, ratingSum, avgRating },
            },
            urgeLogs: updatedLogs,
            calmPoints: state.calmPoints + 10,
          };
        }),

      toggleActiveSwap: (swapId) =>
        set((state) => {
          const current = state.profile.activeSwaps;
          const exists = current.includes(swapId);
          const maxAllowed = state.tier === 'free' ? 3 : 5;
          if (exists) {
            if (current.length <= 1) return state;
            return {
              profile: {
                ...state.profile,
                activeSwaps: current.filter((id) => id !== swapId),
              },
            };
          }
          if (current.length >= maxAllowed) {
            return {
              profile: {
                ...state.profile,
                activeSwaps: [...current.slice(1), swapId],
              },
            };
          }
          return {
            profile: {
              ...state.profile,
              activeSwaps: [...current, swapId],
            },
          };
        }),

      logQuickUrge: (intensity, trigger) =>
        set((state) => {
          const entry: UrgeLogEntry = {
            id: `urge-${Date.now()}`,
            timestampISO: new Date().toISOString(),
            intensity,
            trigger,
            outcome: 'logged',
          };
          return {
            urgeLogs: [entry, ...state.urgeLogs],
            calmPoints: state.calmPoints + 5,
          };
        }),

      logSlipDebrief: (trigger, note) => {
        const state = get();
        const ranked = getRankedSwaps(state.swapStats);
        const matchedSwap =
          ranked.find((s) => s.bestFor.includes(trigger)) ?? ranked[0];

        const entry: UrgeLogEntry = {
          id: `slip-${Date.now()}`,
          timestampISO: new Date().toISOString(),
          intensity: 4,
          trigger,
          outcome: 'slip',
          swapUsed: matchedSwap.id,
          note: note?.trim() || undefined,
        };

        // Resilience dips gently; NEVER resets to zero
        const nextResilience = Math.max(25, state.resilienceScore - 9);

        set({
          resilienceScore: nextResilience,
          comebackBonusReady: true,
          urgeLogs: [entry, ...state.urgeLogs],
        });

        return matchedSwap.id;
      },

      acknowledgeMorningForecast: () =>
        set((state) => ({
          dailyRitual: {
            ...state.dailyRitual,
            dateKey: getTodayKey(),
            morningForecastSeen: true,
          },
        })),

      toggleDailyCheckIn: () =>
        set((state) => {
          const nextChecked = !state.dailyRitual.checkedInToday;
          return {
            dailyRitual: {
              ...state.dailyRitual,
              dateKey: getTodayKey(),
              checkedInToday: nextChecked,
            },
            resilienceScore: nextChecked
              ? Math.min(100, state.resilienceScore + 2)
              : state.resilienceScore,
            calmPoints: nextChecked ? state.calmPoints + 15 : state.calmPoints,
          };
        }),

      submitEveningReflection: (mood) =>
        set((state) => ({
          dailyRitual: {
            ...state.dailyRitual,
            dateKey: getTodayKey(),
            eveningReflectionDone: true,
            eveningMood: mood,
          },
          resilienceScore: Math.min(100, state.resilienceScore + 2),
          calmPoints: state.calmPoints + 20,
        })),

      sendStrugglingPing: () =>
        set((state) => ({
          userStrugglingPing: true,
          pactMembers: state.pactMembers.map((m, idx) =>
            idx === 0
              ? {
                  ...m,
                  lastHeartbeat: 'Breathing with you right now.',
                  lastPulseISO: new Date().toISOString(),
                }
              : m,
          ),
        })),

      sendHeartbeatToMember: (memberId, message) =>
        set((state) => ({
          pactMembers: state.pactMembers.map((m) =>
            m.id === memberId
              ? {
                  ...m,
                  lastHeartbeat: message,
                  status: 'steady',
                  surfedToday: true,
                  lastPulseISO: new Date().toISOString(),
                }
              : m,
          ),
          bonfire: {
            ...state.bonfire,
            warmthPoints: state.bonfire.warmthPoints + 10,
          },
          calmPoints: state.calmPoints + 8,
        })),

      sendLiveHoldOnPulse: () =>
        set((state) => ({
          liveHoldOnPulseCount: state.liveHoldOnPulseCount + 1,
          bonfire: {
            ...state.bonfire,
            warmthPoints: state.bonfire.warmthPoints + 5,
          },
        })),

      simulatePactMemberJoin: (name) =>
        set((state) => {
          if (state.pactMembers.length >= 4) return state;
          const clean = name.trim() || 'Sam Rivera';
          const initials = clean
            .split(/\s+/)
            .map((p) => p[0]?.toUpperCase() ?? '')
            .join('')
            .slice(0, 2);
          const newMember: PactMember = {
            id: `pact-${Date.now()}`,
            name: clean,
            initials: initials || 'SR',
            role: 'Day 1 · Fresh ember',
            checkedInToday: true,
            surfedToday: false,
            status: 'steady',
            lastPulseISO: new Date().toISOString(),
          };
          return {
            pactMembers: [...state.pactMembers, newMember],
          };
        }),

      setSubscriptionTier: (tier) => set({ tier }),

      togglePledgePot: (stakeAmount) =>
        set((state) => ({
          pledgePot: {
            ...state.pledgePot,
            optedIn: !state.pledgePot.optedIn,
            stakedAmount: stakeAmount ?? state.pledgePot.stakedAmount,
          },
        })),

      updateSettings: (patch) =>
        set((state) => ({
          settings: { ...state.settings, ...patch },
        })),

      resetDemoData: () => set(buildInitialState()),
    }),
    {
      name: 'ember-storage-v1',
      storage: createJSONStorage(() => safeLocalStorage),
      partialize: (state) => ({
        onboardingCompleted: state.onboardingCompleted,
        profile: state.profile,
        resilienceScore: state.resilienceScore,
        calmPoints: state.calmPoints,
        comebackBonusReady: state.comebackBonusReady,
        urgeLogs: state.urgeLogs,
        swapStats: state.swapStats,
        collectibles: state.collectibles,
        pactMembers: state.pactMembers,
        pactInviteCode: state.pactInviteCode,
        bonfire: state.bonfire,
        dailyRitual: state.dailyRitual,
        tier: state.tier,
        pledgePot: state.pledgePot,
        settings: state.settings,
      }),
    },
  ),
);
