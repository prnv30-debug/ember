import { type ReactNode, useEffect, useRef, useState } from 'react';
import { TRIGGER_META } from '../data/mockData';
import { computeUrgeForecast, useEmberStore } from '../store/useEmberStore';
import type { RouteId } from '../types/ember';
import { sendSafeNotification } from '../utils/platform';
import { BitmapWordmark } from './BitmapFont';
import { PixelCursorTrail, PixelRouteWipe } from './PixelOverlays';

interface AppShellProps {
  children: ReactNode;
}

const NAV_ITEMS: Array<{ id: RouteId; label: string }> = [
  { id: 'home', label: 'Home' },
  { id: 'surf', label: 'Surf' },
  { id: 'log', label: 'Log' },
  { id: 'insights', label: 'Insights' },
  { id: 'pact', label: 'Pact' },
  { id: 'settings', label: 'Settings' },
];

const HOME_SECTIONS = [
  { id: 'sec-hero', label: 'Hero' },
  { id: 'sec-about', label: 'About' },
  { id: 'sec-numbers', label: 'Resilience' },
  { id: 'sec-cadence', label: 'Cadence' },
  { id: 'sec-weather', label: 'Weather & Swaps' },
  { id: 'sec-pact', label: 'Bonfire' },
  { id: 'sec-passes', label: 'Plans' },
];

export function AppShell({ children }: AppShellProps) {
  const {
    activeRoute,
    setRoute,
    settings,
    updateSettings,
    urgeLogs,
    profile,
    preemptiveBannerDismissed,
    dismissPreemptiveBanner,
    screenPulseTick,
  } = useEmberStore();

  const [menuOpen, setMenuOpen] = useState(false);
  const [pagerOpen, setPagerOpen] = useState(false);
  const [pulseActive, setPulseActive] = useState(false);
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);
  const menuBtnRef = useRef<HTMLButtonElement | null>(null);

  const motionEnabled = !settings.reducedMotionOverride;
  const forecast = computeUrgeForecast(urgeLogs, profile.topTriggers);
  const showPreemptiveNudge =
    !preemptiveBannerDismissed &&
    forecast.minutesUntilWindow <= 25 &&
    activeRoute !== 'surf';

  useEffect(() => {
    document.documentElement.classList.toggle('motion-on', motionEnabled);
  }, [motionEnabled]);

  useEffect(() => {
    if (
      settings.notificationsEnabled &&
      forecast.minutesUntilWindow <= 15 &&
      !preemptiveBannerDismissed
    ) {
      sendSafeNotification(
        'CLEARLY · 10-minute Urge Weather',
        `${forecast.windowLabel}. Prep a 60s swap.`,
      );
    }
  }, [
    settings.notificationsEnabled,
    forecast.minutesUntilWindow,
    forecast.windowLabel,
    preemptiveBannerDismissed,
  ]);

  useEffect(() => {
    if (screenPulseTick === 0) return;
    setPulseActive(true);
    const t = window.setTimeout(() => setPulseActive(false), 660);
    return () => window.clearTimeout(t);
  }, [screenPulseTick]);

  useEffect(() => {
    if (menuOpen) {
      closeBtnRef.current?.focus();
    }
  }, [menuOpen]);

  useEffect(() => {
    if (!menuOpen && !pagerOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (menuOpen) {
          setMenuOpen(false);
          menuBtnRef.current?.focus();
        }
        if (pagerOpen) setPagerOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [menuOpen, pagerOpen]);

  const navigate = (route: RouteId) => {
    setMenuOpen(false);
    setPagerOpen(false);
    setRoute(route);
    window.scrollTo({ top: 0 });
  };

  const toggleMotion = () => {
    updateSettings({ reducedMotionOverride: !settings.reducedMotionOverride });
  };

  const scrollToSection = (id: string) => {
    setPagerOpen(false);
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'auto' });
    }
  };

  const headerSurface =
    activeRoute === 'surf'
      ? 'ink'
      : activeRoute === 'log' || activeRoute === 'pact'
        ? 'paper'
        : 'sodium';

  return (
    <div
      data-surface={headerSurface}
      className={`min-h-[100dvh] w-full flex flex-col relative ${
        pulseActive ? 'screen-pulse-pixel' : ''
      }`}
    >
      <a href="#main-content" className="skip-link t-small">
        Skip to content
      </a>

      <PixelCursorTrail />
      <PixelRouteWipe routeKey={activeRoute} />

      {/* Fixed Header: 56px mobile, 64px >=768, 12-col alignment >=1200 */}
      <header
        data-surface={headerSurface}
        className="fixed top-0 inset-x-0 z-50 h-[56px] md:h-[64px] border-b border-[var(--rule-color)] safe-top flex items-center"
      >
        <div className="grid-swiss items-center">
          {/* Cols 1-4: SVG Bitmap Wordmark */}
          <div className="col-span-3 md:col-span-4 xl:col-span-4 flex items-center">
            <button
              type="button"
              onClick={() => navigate('home')}
              aria-label="CLEARLY/27 Front Page"
              className="bg-transparent border-0 p-0 cursor-pointer text-[var(--fg)] touch-min flex items-center"
            >
              <BitmapWordmark text="CLEARLY/27" />
            </button>
          </div>

          {/* >=1200px Inline Nav in cols 5-10 */}
          <nav
            aria-label="Primary navigation"
            className="hidden min-[1200px]:flex col-span-6 items-center gap-4"
          >
            {NAV_ITEMS.map((item) => {
              const active = activeRoute === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => navigate(item.id)}
                  aria-current={active ? 'page' : undefined}
                  className={`t-small px-2 py-1 cursor-pointer border-0 ${
                    active
                      ? 'bg-[var(--ink)] text-[var(--sodium)]'
                      : 'btn-text text-[var(--fg)]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* >=1200px Motion toggle + Primary CTA in cols 11-12 */}
          <div className="hidden min-[1200px]:flex col-span-2 items-center justify-end gap-3">
            <button
              type="button"
              onClick={toggleMotion}
              className="btn-text t-micro whitespace-nowrap"
            >
              (Motion: {motionEnabled ? 'on' : 'off'})
            </button>
            <button
              type="button"
              onClick={() => navigate('surf')}
              className="btn-primary btn-sm whitespace-nowrap"
            >
              SOS Surf
            </button>
          </div>

          {/* <1200px (Menu) text button */}
          <div className="flex min-[1200px]:hidden col-span-1 md:col-span-4 justify-end items-center gap-3">
            <button
              ref={menuBtnRef}
              type="button"
              onClick={() => setMenuOpen(true)}
              aria-expanded={menuOpen}
              aria-controls="mobile-menu-overlay"
              className="btn-text t-small"
            >
              (Menu)
            </button>
          </div>
        </div>
      </header>

      {/* <1200px Full-Screen Sodium Overlay Menu */}
      {menuOpen && (
        <div
          id="mobile-menu-overlay"
          role="dialog"
          aria-modal="true"
          aria-label="Navigation menu"
          data-surface="sodium"
          className="fixed inset-0 z-[100] flex flex-col justify-between p-4 sm:p-6 overflow-y-auto"
        >
          <div className="flex items-center justify-between h-[48px] border-b border-[var(--ink)] pb-2">
            <BitmapWordmark text="CLEARLY/27" />
            <button
              ref={closeBtnRef}
              type="button"
              onClick={() => {
                setMenuOpen(false);
                menuBtnRef.current?.focus();
              }}
              className="btn-text t-small"
            >
              (Close)
            </button>
          </div>

          <nav aria-label="Full screen navigation" className="my-8 space-y-2">
            {NAV_ITEMS.map((item) => {
              const active = activeRoute === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => navigate(item.id)}
                  aria-current={active ? 'page' : undefined}
                  className={`block w-full text-left t-h1 py-2 px-3 border-b border-[var(--ink)] cursor-pointer ${
                    active
                      ? 'bg-[var(--ink)] text-[var(--sodium)]'
                      : 'bg-transparent text-[var(--ink)]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          <div className="border-t border-[var(--ink)] pt-4 flex flex-wrap items-center justify-between gap-4">
            <button
              type="button"
              onClick={toggleMotion}
              className="btn-text t-small"
            >
              (Motion: {motionEnabled ? 'on' : 'off'})
            </button>
            <button
              type="button"
              onClick={() => navigate('surf')}
              className="btn-primary"
            >
              SOS Surf now
            </button>
          </div>
        </div>
      )}

      {/* Pre-emptive 10m Urge Weather Nudge Strip */}
      {showPreemptiveNudge && (
        <aside
          role="status"
          data-surface="ink"
          className="fixed top-[56px] md:top-[64px] inset-x-0 z-40 border-b border-[var(--sodium)] px-4 py-2"
        >
          <div className="grid-swiss items-center">
            <div className="col-span-3 md:col-span-6 lg:col-span-9 flex flex-wrap items-center gap-2 t-small">
              <span className="track-chip" data-track="coral">
                10M NUDGE
              </span>
              <span className="t-num">
                {forecast.windowLabel} · Trigger: {TRIGGER_META[forecast.trigger].short}
              </span>
            </div>
            <div className="col-span-1 md:col-span-2 lg:col-span-3 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => navigate('surf')}
                className="btn-text t-micro"
              >
                (Prep surf)
              </button>
              <button
                type="button"
                onClick={dismissPreemptiveBanner}
                aria-label="Dismiss nudge"
                className="btn-text t-micro"
              >
                (Dismiss)
              </button>
            </div>
          </div>
        </aside>
      )}

      {/* Main Content */}
      <main
        id="main-content"
        className={`flex-1 w-full ${showPreemptiveNudge ? 'pt-11' : ''}`}
      >
        {children}
      </main>

      {/* Bottom-left Section Pager (on Home) + Bottom-right (Top) */}
      <div className="fixed bottom-4 left-4 right-4 z-40 pointer-events-none flex items-end justify-between safe-bottom">
        <div className="pointer-events-auto relative">
          {activeRoute === 'home' && (
            <>
              {pagerOpen && (
                <div
                  role="menu"
                  className="mb-2 border border-[var(--ink)] bg-[var(--paper)] text-[var(--ink)] p-2 min-w-[180px] space-y-1"
                >
                  {HOME_SECTIONS.map((sec) => (
                    <button
                      key={sec.id}
                      type="button"
                      role="menuitem"
                      onClick={() => scrollToSection(sec.id)}
                      className="block w-full text-left px-2 py-1.5 t-micro hover:bg-[var(--ink)] hover:text-[var(--paper)] cursor-pointer border-0 bg-transparent"
                    >
                      {sec.label}
                    </button>
                  ))}
                </div>
              )}
              <button
                type="button"
                onClick={() => setPagerOpen((v) => !v)}
                aria-expanded={pagerOpen}
                className="bg-[var(--paper)] text-[var(--ink)] border border-[var(--ink)] px-3 py-1.5 t-micro cursor-pointer touch-min"
              >
                (Home ▾)
              </button>
            </>
          )}
        </div>

        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0 })}
          className="pointer-events-auto bg-[var(--paper)] text-[var(--ink)] border border-[var(--ink)] px-3 py-1.5 t-micro cursor-pointer touch-min"
        >
          (Top)
        </button>
      </div>

      {/* Footer: data-surface="ink", full-width bitmap logo, 4-col link blocks, 8px staircase strip */}
      <footer data-surface="ink" className="rule-strong-t pt-12 pb-16">
        <div className="grid-swiss gap-y-12">
          <div className="col-full">
            <BitmapWordmark
              text="CLEARLY/27"
              fullWidth
              label="CLEARLY/27 full-width wordmark"
            />
          </div>

          {/* 4-column link blocks */}
          <div className="col-full grid grid-cols-2 md:grid-cols-4 gap-6 border-t border-[var(--sodium)] pt-8">
            <div className="space-y-2">
              <span className="t-micro block opacity-75">(Tools)</span>
              <ul className="space-y-1.5 t-small">
                <li>
                  <button
                    type="button"
                    onClick={() => navigate('surf')}
                    className="btn-text"
                  >
                    (Urge Surf SOS)
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => navigate('log')}
                    className="btn-text"
                  >
                    (2-Tap Log)
                  </button>
                </li>
              </ul>
            </div>

            <div className="space-y-2">
              <span className="t-micro block opacity-75">(Telemetry)</span>
              <ul className="space-y-1.5 t-small">
                <li>
                  <button
                    type="button"
                    onClick={() => navigate('insights')}
                    className="btn-text"
                  >
                    (Urge Heatmap)
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => navigate('insights')}
                    className="btn-text"
                  >
                    (16×16 Badge Studio)
                  </button>
                </li>
              </ul>
            </div>

            <div className="space-y-2">
              <span className="t-micro block opacity-75">(Circle)</span>
              <ul className="space-y-1.5 t-small">
                <li>
                  <button
                    type="button"
                    onClick={() => navigate('pact')}
                    className="btn-text"
                  >
                    (Pocket Pact)
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => navigate('pact')}
                    className="btn-text"
                  >
                    (Shared Bonfire)
                  </button>
                </li>
              </ul>
            </div>

            <div className="space-y-2">
              <span className="t-micro block opacity-75">(System)</span>
              <ul className="space-y-1.5 t-small">
                <li>
                  <button
                    type="button"
                    onClick={() => navigate('settings')}
                    className="btn-text"
                  >
                    (Settings &amp; Quitline)
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={toggleMotion}
                    className="btn-text"
                  >
                    (Motion: {motionEnabled ? 'on' : 'off'})
                  </button>
                </li>
              </ul>
            </div>
          </div>

          {/* 8px Staircase pixel strip */}
          <div
            aria-hidden="true"
            className="col-full grid h-4 border-y border-[var(--sodium)]"
            style={{ gridTemplateColumns: 'repeat(16, minmax(0, 1fr))' }}
          >
            {[
              '#F3ACF0',
              '#2370E8',
              '#D873B3',
              '#2BA676',
              '#A98BF7',
              '#22C98A',
              '#FF5A5A',
              '#FFFFFF',
              '#F3ACF0',
              '#2370E8',
              '#D873B3',
              '#2BA676',
              '#A98BF7',
              '#22C98A',
              '#FF5A5A',
              '#FFFFFF',
            ].map((hex, i) => (
              <span
                key={i}
                style={{
                  backgroundColor: hex,
                  height: i % 2 === 0 ? '8px' : '16px',
                  alignSelf: i % 2 === 0 ? 'start' : 'end',
                }}
              />
            ))}
          </div>

          {/* Bottom meta */}
          <div className="col-full flex flex-col sm:flex-row sm:items-center justify-between gap-3 t-micro opacity-85">
            <span>
              Behavioral urge-regulation companion. Local-only storage; not medical advice.
            </span>
            <span className="t-num">Developed by Pranav · © 2026 clearly · v2.0</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
