import type {
  EmberCollectible,
  HealthMilestone,
  PactMember,
  SwapDefinition,
  SwapId,
  SwapStat,
  TriggerId,
  UrgeLogEntry,
} from '../types/ember';

export const TRIGGER_META: Record<
  TriggerId,
  { label: string; short: string; description: string }
> = {
  coffee: {
    label: 'Morning or Afternoon Coffee',
    short: 'Coffee',
    description: 'Paired ritual with caffeine or warm cup breaks',
  },
  break: {
    label: 'Work or Study Break',
    short: 'Break',
    description: 'Stepping away from screens for a pause',
  },
  drive: {
    label: 'Commute & Driving',
    short: 'Drive',
    description: 'Hands-on-wheel autopilot cues',
  },
  alcohol: {
    label: 'Social Drinks',
    short: 'Alcohol',
    description: 'Evening gatherings and lowered guardrails',
  },
  stress: {
    label: 'Acute Stress Spike',
    short: 'Stress',
    description: 'Tension, deadlines, or emotional overload',
  },
};

export const ALL_TRIGGERS: TriggerId[] = [
  'coffee',
  'break',
  'drive',
  'alcohol',
  'stress',
];

export const SWAP_CATALOG: SwapDefinition[] = [
  {
    id: 'tap_rhythm',
    title: 'Tap-Rhythm Cadence',
    subtitle: '60s tactile beat pattern to occupy restless hands',
    durationSeconds: 60,
    bestFor: ['drive', 'stress', 'break'],
    steps: [
      'Tap the glowing pads in sequence as they illuminate.',
      'Keep your shoulders loose and breathe naturally.',
      'Let the motor urge discharge through fingertips.',
    ],
  },
  {
    id: 'hand_squeeze',
    title: 'Isometric Hand Squeeze',
    subtitle: '60s tension-and-release grip cycle',
    durationSeconds: 60,
    bestFor: ['stress', 'coffee'],
    steps: [
      'Clench both fists gently for 5 seconds.',
      'Release slowly for 5 seconds, feeling warmth return.',
      'Repeat 6 cycles until jaw and forearms soften.',
    ],
  },
  {
    id: 'cold_water',
    title: 'Cold-Water Reset',
    subtitle: '60s vagal dive-reflex cue to cool craving spikes',
    durationSeconds: 60,
    bestFor: ['alcohol', 'stress'],
    steps: [
      'Pour a cold glass of water or splash wrists/cheeks.',
      'Take three slow sips, noticing the temperature shift.',
      'Stay with the cool sensation until the timer completes.',
    ],
  },
  {
    id: 'straw_breath',
    title: 'Straw-Breath Pacer',
    subtitle: '60s pursed-lip resistance mimicking the hand-to-mouth arc',
    durationSeconds: 60,
    bestFor: ['coffee', 'alcohol', 'drive'],
    steps: [
      'Inhale gently through your nose for 3 seconds.',
      'Exhale slowly through pursed lips as if through a narrow straw (6s).',
      'Keep hands resting on a glass, pen, or steering wheel.',
    ],
  },
  {
    id: 'window_walk',
    title: 'Window Walk & Horizon',
    subtitle: '60s posture shift and distant-focus reset',
    durationSeconds: 60,
    bestFor: ['break', 'coffee'],
    steps: [
      'Stand up and move toward a window or doorway.',
      'Soften your gaze onto the farthest point you can see.',
      'Roll your shoulders back and take 5 unhurried breaths.',
    ],
  },
];

export const HEARTBEAT_PRESETS: string[] = [
  'Breathing with you right now.',
  'Two more minutes. Hold steady.',
  'Sending warmth to our bonfire.',
  'No reset. Keep your momentum.',
];

export const EMBER_COLLECTIBLES: EmberCollectible[] = [
  {
    id: 'dawn-spark',
    name: 'Dawn Spark',
    rarity: 'Common',
    lore: 'The first quiet breath before an automatic habit takes over.',
    hue: '#FF7A2F',
  },
  {
    id: 'copper-hearth',
    name: 'Copper Hearth',
    rarity: 'Warm',
    lore: 'Forged by replacing a morning coffee cue with steady hands.',
    hue: '#E8854A',
  },
  {
    id: 'amber-tide',
    name: 'Amber Tide',
    rarity: 'Warm',
    lore: 'Proof that every craving crests and recedes like a wave.',
    hue: '#FFB36B',
  },
  {
    id: 'cedar-glow',
    name: 'Cedar Glow',
    rarity: 'Rare',
    lore: 'Slow-burning resolve that outlasts an afternoon slump.',
    hue: '#F0944D',
  },
  {
    id: 'night-watch',
    name: 'Night Watch',
    rarity: 'Rare',
    lore: 'Earned when evening tension passes without lighting up.',
    hue: '#FF975B',
  },
  {
    id: 'solstice-coal',
    name: 'Solstice Coal',
    rarity: 'Radiant',
    lore: 'Deep warmth shared across the pact when everyone holds the line.',
    hue: '#FFC785',
  },
];

export const HEALTH_MILESTONES: HealthMilestone[] = [
  {
    id: '1d',
    label: '1 Day',
    hoursRequired: 24,
    title: 'Carbon Monoxide Clears',
    detail: 'Blood oxygen returns toward normal and heart workload eases.',
  },
  {
    id: '1w',
    label: '1 Week',
    hoursRequired: 24 * 7,
    title: 'Senses & Airways Awaken',
    detail: 'Taste, smell, and bronchial cilia recovery noticeably improve.',
  },
  {
    id: '1m',
    label: '1 Month',
    hoursRequired: 24 * 30,
    title: 'Circulation & Lung Reserve',
    detail: 'Walking endurance rises and coughing/shortness of breath taper.',
  },
];

export const QUITLINE_RESOURCES = [
  {
    label: 'US National Quitline (1-800-QUIT-NOW)',
    href: 'https://smokefree.gov/tools-tips/speak-to-an-expert',
  },
  {
    label: 'Smokefree.gov Evidence-Based Guides',
    href: 'https://smokefree.gov/',
  },
  {
    label: 'International Quitlines (WHO / Find a Helpline)',
    href: 'https://findahelpline.com/',
  },
];

export function buildSeedUrgeLogs(): UrgeLogEntry[] {
  const now = Date.now();
  const hour = 3600 * 1000;
  const day = 24 * hour;

  const setTime = (daysAgo: number, targetHour: number): string => {
    const d = new Date(now - daysAgo * day);
    d.setHours(targetHour, 15, 0, 0);
    return d.toISOString();
  };

  return [
    {
      id: 'seed-1',
      timestampISO: setTime(6, 9),
      intensity: 4,
      trigger: 'coffee',
      outcome: 'surfed_full',
      swapUsed: 'straw_breath',
      swapRating: 5,
    },
    {
      id: 'seed-2',
      timestampISO: setTime(5, 15),
      intensity: 4,
      trigger: 'coffee',
      outcome: 'surfed_full',
      swapUsed: 'window_walk',
      swapRating: 4,
    },
    {
      id: 'seed-3',
      timestampISO: setTime(4, 15),
      intensity: 3,
      trigger: 'break',
      outcome: 'surfed_partial',
      swapUsed: 'tap_rhythm',
      swapRating: 4,
    },
    {
      id: 'seed-4',
      timestampISO: setTime(3, 18),
      intensity: 5,
      trigger: 'drive',
      outcome: 'surfed_full',
      swapUsed: 'straw_breath',
      swapRating: 5,
    },
    {
      id: 'seed-5',
      timestampISO: setTime(2, 15),
      intensity: 4,
      trigger: 'coffee',
      outcome: 'slip',
      swapUsed: 'hand_squeeze',
      note: 'Rushed meeting; stepped out before pacing.',
    },
    {
      id: 'seed-6',
      timestampISO: setTime(2, 20),
      intensity: 3,
      trigger: 'stress',
      outcome: 'surfed_full',
      swapUsed: 'cold_water',
      swapRating: 5,
    },
    {
      id: 'seed-7',
      timestampISO: setTime(1, 15),
      intensity: 4,
      trigger: 'coffee',
      outcome: 'surfed_full',
      swapUsed: 'window_walk',
      swapRating: 5,
    },
    {
      id: 'seed-8',
      timestampISO: setTime(0, Math.max(8, new Date(now).getHours() - 2)),
      intensity: 3,
      trigger: 'break',
      outcome: 'surfed_full',
      swapUsed: 'tap_rhythm',
      swapRating: 4,
    },
  ];
}

export function buildSeedSwapStats(): Record<SwapId, SwapStat> {
  return {
    tap_rhythm: { uses: 4, ratingSum: 17, avgRating: 4.25 },
    hand_squeeze: { uses: 2, ratingSum: 7, avgRating: 3.5 },
    cold_water: { uses: 3, ratingSum: 14, avgRating: 4.67 },
    straw_breath: { uses: 5, ratingSum: 24, avgRating: 4.8 },
    window_walk: { uses: 4, ratingSum: 18, avgRating: 4.5 },
  };
}

export function buildSeedPactMembers(): PactMember[] {
  const now = Date.now();
  return [
    {
      id: 'pact-maya',
      name: 'Maya Lin',
      initials: 'ML',
      role: 'Day 11 · Coffee swapper',
      checkedInToday: true,
      surfedToday: true,
      status: 'steady',
      lastPulseISO: new Date(now - 38 * 60000).toISOString(),
      lastHeartbeat: 'Breathing with you right now.',
    },
    {
      id: 'pact-julian',
      name: 'Julian Vance',
      initials: 'JV',
      role: 'Day 6 · Commute reset',
      checkedInToday: true,
      surfedToday: false,
      status: 'struggling',
      lastPulseISO: new Date(now - 14 * 60000).toISOString(),
    },
    {
      id: 'pact-priya',
      name: 'Priya Nair',
      initials: 'PN',
      role: 'Day 19 · Evening anchor',
      checkedInToday: true,
      surfedToday: true,
      status: 'steady',
      lastPulseISO: new Date(now - 95 * 60000).toISOString(),
    },
  ];
}
