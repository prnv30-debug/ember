export type RouteId = 'home' | 'surf' | 'log' | 'insights' | 'pact' | 'settings';

export type TriggerId = 'coffee' | 'break' | 'drive' | 'alcohol' | 'stress';

export type SwapId =
  | 'tap_rhythm'
  | 'hand_squeeze'
  | 'cold_water'
  | 'straw_breath'
  | 'window_walk';

export type ThemeMode = 'dark' | 'light';

export type SubscriptionTier = 'free' | 'plus' | 'pact_pass';

export interface UserProfile {
  name: string;
  goalLabel: string;
  quitDateISO: string;
  cigarettesPerDay: number;
  packCost: number;
  cigarettesPerPack: number;
  currency: string;
  rewardGoalName: string;
  rewardGoalAmount: number;
  topTriggers: TriggerId[];
  activeSwaps: SwapId[];
}

export interface UrgeLogEntry {
  id: string;
  timestampISO: string;
  intensity: 1 | 2 | 3 | 4 | 5;
  trigger: TriggerId;
  outcome: 'logged' | 'surfed_full' | 'surfed_partial' | 'slip';
  swapUsed?: SwapId;
  swapRating?: 1 | 2 | 3 | 4 | 5;
  note?: string;
}

export interface SwapDefinition {
  id: SwapId;
  title: string;
  subtitle: string;
  durationSeconds: number;
  bestFor: TriggerId[];
  steps: string[];
  plusOnly?: boolean;
}

export interface SwapStat {
  uses: number;
  ratingSum: number;
  avgRating: number;
}

export interface EmberCollectible {
  id: string;
  name: string;
  rarity: 'Common' | 'Warm' | 'Rare' | 'Radiant';
  lore: string;
  hue: string;
  unlockedAtISO?: string;
}

export interface PactMember {
  id: string;
  name: string;
  initials: string;
  role: string;
  checkedInToday: boolean;
  surfedToday: boolean;
  status: 'steady' | 'struggling' | 'surfing';
  lastPulseISO: string;
  lastHeartbeat?: string;
}

export interface BonfireState {
  level: number;
  warmthPoints: number;
  sharedDays: number;
  litTodayByAll: boolean;
}

export interface PledgePot {
  optedIn: boolean;
  stakedAmount: number;
  refundedAmount: number;
  nextMilestoneLabel: string;
  nextRefundAmount: number;
}

export interface DailyRitualState {
  dateKey: string;
  morningForecastSeen: boolean;
  checkedInToday: boolean;
  eveningReflectionDone: boolean;
  eveningMood?: 'calm' | 'tested' | 'proud';
}

export interface AppSettings {
  theme: ThemeMode;
  hapticsEnabled: boolean;
  soundEnabled: boolean;
  showHapticHint: boolean;
  reducedMotionOverride: boolean;
  notificationsEnabled: boolean;
  privacyMaskMode: boolean;
}

export interface UrgeForecast {
  windowLabel: string;
  trigger: TriggerId;
  riskLevel: 'Elevated' | 'High' | 'Moderate';
  minutesUntilWindow: number;
  summary: string;
}

export interface HealthMilestone {
  id: string;
  label: string;
  hoursRequired: number;
  title: string;
  detail: string;
}
