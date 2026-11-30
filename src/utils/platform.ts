export interface PlatformCapabilities {
  vibration: boolean;
  webAudio: boolean;
  notifications: boolean;
  clipboard: boolean;
  reducedMotion: boolean;
}

export function detectCapabilities(): PlatformCapabilities {
  if (typeof window === 'undefined') {
    return {
      vibration: false,
      webAudio: false,
      notifications: false,
      clipboard: false,
      reducedMotion: false,
    };
  }

  const nav = typeof navigator !== 'undefined' ? navigator : undefined;
  const vibration = Boolean(nav && typeof nav.vibrate === 'function');
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext })
      .webkitAudioContext;
  const webAudio = Boolean(AudioCtx);
  const notifications = typeof Notification !== 'undefined';
  const clipboard = Boolean(nav?.clipboard && typeof nav.clipboard.writeText === 'function');
  const reducedMotion = Boolean(
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  );

  return {
    vibration,
    webAudio,
    notifications,
    clipboard,
    reducedMotion,
  };
}

let sharedAudioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext })
      .webkitAudioContext;
  if (!AudioCtx) return null;
  try {
    if (!sharedAudioCtx) {
      sharedAudioCtx = new AudioCtx();
    }
    if (sharedAudioCtx.state === 'suspended') {
      void sharedAudioCtx.resume();
    }
    return sharedAudioCtx;
  } catch {
    return null;
  }
}

export function playSoftTone(
  frequency = 220,
  durationMs = 240,
  volume = 0.045,
): boolean {
  const ctx = getAudioContext();
  if (!ctx) return false;
  try {
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(frequency, now);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(Math.max(0.001, volume), now + 0.04);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + durationMs / 1000);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + durationMs / 1000 + 0.02);
    return true;
  } catch {
    return false;
  }
}

export function triggerSafeVibration(pattern: number | number[]): boolean {
  if (typeof navigator === 'undefined' || typeof navigator.vibrate !== 'function') {
    return false;
  }
  const navWithActivation = navigator as Navigator & {
    userActivation?: { hasBeenActive: boolean };
  };
  if (
    navWithActivation.userActivation &&
    !navWithActivation.userActivation.hasBeenActive
  ) {
    return false;
  }
  try {
    return navigator.vibrate(pattern);
  } catch {
    return false;
  }
}

export async function requestSafeNotificationPermission(): Promise<
  'granted' | 'denied' | 'default' | 'unsupported'
> {
  if (typeof Notification === 'undefined') return 'unsupported';
  try {
    if (Notification.permission === 'granted') return 'granted';
    const result = await Notification.requestPermission();
    return result;
  } catch {
    return 'unsupported';
  }
}

export function sendSafeNotification(title: string, body: string): boolean {
  if (typeof Notification === 'undefined') return false;
  try {
    if (Notification.permission !== 'granted') return false;
    new Notification(title, {
      body,
      icon: '/ember-icon.svg',
      tag: 'ember-urge-weather',
    });
    return true;
  } catch {
    return false;
  }
}

export async function safeCopyText(text: string): Promise<boolean> {
  if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Fallback below
    }
  }
  if (typeof document === 'undefined') return false;
  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}

export function exportJsonDownload(data: unknown, filename: string): void {
  if (typeof document === 'undefined') return;
  try {
    const blob = new Blob([JSON.stringify(data, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  } catch {
    // Ignore cleanly
  }
}

export function formatCurrency(amount: number, currency = 'USD'): string {
  try {
    return new Intl.NumberFormat(undefined, {
      style: 'currency',
      currency,
      maximumFractionDigits: amount >= 100 ? 0 : 2,
    }).format(amount);
  } catch {
    return `$${amount.toFixed(0)}`;
  }
}

export function formatSmokeFreeDuration(quitDateISO: string): {
  days: number;
  hours: number;
  minutes: number;
  totalHours: number;
  label: string;
} {
  const diffMs = Math.max(0, Date.now() - new Date(quitDateISO).getTime());
  const totalMinutes = Math.floor(diffMs / 60000);
  const totalHours = diffMs / 3600000;
  const days = Math.floor(totalMinutes / (60 * 24));
  const hours = Math.floor((totalMinutes % (60 * 24)) / 60);
  const minutes = totalMinutes % 60;
  const label = days > 0 ? `${days}d ${hours}h` : `${hours}h ${minutes}m`;
  return { days, hours, minutes, totalHours, label };
}
