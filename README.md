# Clearly — Calm Urge Regulation PWA

Clearly is a mobile-first, installable Progressive Web App (PWA) for smoking cessation built around **zero-shame progress**: regulating cravings in the moment, swapping the smoking ritual, and sharing quiet accountability with a 2–4 person Pocket Pact.

## Stack

- **React 19 + TypeScript + Vite**
- **Tailwind CSS v4** (`@tailwindcss/vite`)
- **Framer Motion** (spring transitions, shared-element route tabs, breathing orb)
- **Zustand** (`localStorage` persistence with resilient fallback)
- **Lucide React** (consistent line icons)
- **vite-plugin-pwa** (manifest, offline precaching, installable on iOS/Android/Desktop)

## Core Features

1. **Urge Surf (SOS):** Hold-to-breathe orb (`4s` inhale, `2s` hold, `6s` exhale, ~3 minutes) with accessible hands-free auto-guide. Feature-detects `navigator.vibrate`, falling back to a visual screen-pulse aura + optional soft Web Audio tone (muted by default). Early release logs a partial surf; completion awards Calm Points and unlocks a collectible ember.
2. **Ritual Swap:** Choose top 3 triggers and practice 60-second physical substitutes (*Tap-Rhythm Cadence*, *Isometric Hand Squeeze*, *Cold-Water Reset*, *Straw-Breath Pacer*, *Window Walk*). Rate 1–5 to dynamically re-rank swaps.
3. **Urge Weather:** 2-tap urge logging (intensity + trigger), forecast card, and a 10-minute pre-emptive nudge via in-app banner or browser `Notification` when permitted.
4. **Resilience Meter:** Replaces brittle streaks—a slip gently trims the meter without resetting progress to zero and activates a Comeback Bonus + Swap Debrief.
5. **Pocket Pact:** Invite 2–4 trusted allies via invite code/link (local mock), 1-tap "I'm struggling" ping, preset Heartbeat replies (no noisy chat feed), daily 1-tap check-in, live "Hold On" pulse, and a shared Bonfire.

## Local Development

```bash
npm install
npm run dev
```

## Typecheck, Lint & Production Build

```bash
npm run typecheck
npm run lint
npm run build
npm run preview
```

## Deploy

### Vercel

1. Connect your repository in Vercel or run `npx vercel`.
2. Framework preset: **Vite**.
3. Build command: `npm run build` · Output directory: `dist`.

### Netlify

1. Connect your repository in Netlify or run `npx netlify-cli deploy --prod --dir=dist`.
2. Build command: `npm run build` · Publish directory: `dist`.

## Medical Disclaimer

Clearly provides behavioral self-regulation tools and is not a medical device or substitute for clinical smoking cessation care. Links to national and international quitlines (`1-800-QUIT-NOW`, `smokefree.gov`, `findahelpline.com`) are available in Onboarding and Settings.
