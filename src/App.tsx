import { useEffect } from 'react';
import { AppShell } from './components/AppShell';
import { ErrorBoundary } from './components/ErrorBoundary';
import { HomeView } from './features/home/HomeView';
import { InsightsView } from './features/insights/InsightsView';
import { LogView } from './features/log/LogView';
import { OnboardingFlow } from './features/onboarding/OnboardingFlow';
import { PactView } from './features/pact/PactView';
import { SettingsView } from './features/settings/SettingsView';
import { SurfView } from './features/surf/SurfView';
import { useEmberStore } from './store/useEmberStore';

export function App() {
  const { onboardingCompleted, activeRoute, settings, setRoute } =
    useEmberStore();

  useEffect(() => {
    const motionOn = !settings.reducedMotionOverride;
    document.documentElement.classList.toggle('motion-on', motionOn);
  }, [settings.reducedMotionOverride]);

  // Focus route H1 on navigation for keyboard/screen-reader A11y
  useEffect(() => {
    const t = window.setTimeout(() => {
      const h1 = document.querySelector('main h1');
      if (h1 instanceof HTMLElement) {
        h1.setAttribute('tabindex', '-1');
        h1.focus({ preventScroll: true });
      }
    }, 30);
    return () => window.clearTimeout(t);
  }, [activeRoute, onboardingCompleted]);

  const renderRoute = () => {
    switch (activeRoute) {
      case 'home':
        return <HomeView />;
      case 'surf':
        return <SurfView />;
      case 'log':
        return <LogView />;
      case 'insights':
        return <InsightsView />;
      case 'pact':
        return <PactView />;
      case 'settings':
        return <SettingsView />;
      default:
        return <HomeView />;
    }
  };

  return (
    <ErrorBoundary routeName="root" onReset={() => setRoute('home')}>
      {!onboardingCompleted ? (
        <ErrorBoundary routeName="onboarding">
          <OnboardingFlow />
        </ErrorBoundary>
      ) : (
        <AppShell>
          <ErrorBoundary
            routeName={activeRoute}
            onReset={() => setRoute('home')}
          >
            {renderRoute()}
          </ErrorBoundary>
        </AppShell>
      )}
    </ErrorBoundary>
  );
}

export default App;
