import { useSyncExternalStore } from 'react';

// Ce que l'appareil permet pour mettre Nitroz sur l'écran d'accueil (US-70) :
// - `installed` : ouvert depuis l'icône, ou installation acceptée à l'instant
// - `prompt` : le navigateur a proposé l'installation (Chrome, Edge), un bouton peut l'ouvrir
// - `ios` : iPhone, iPad, où l'on passe par le menu Partager
// - `firefox` : Firefox sur Android, qui ne propose rien mais installe depuis son menu ⋮
// - `none` : rien à proposer
export type InstallMode = 'installed' | 'prompt' | 'ios' | 'firefox' | 'none';

// `beforeinstallprompt` n'est pas dans les types du DOM : Chrome et Edge seulement
type InstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
};

let deferred: InstallPromptEvent | null = null;
let installedNow = false;
const listeners = new Set<() => void>();

const notify = () => listeners.forEach((listener) => listener());

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function isStandalone(win: Window = window): boolean {
  return (
    win.matchMedia?.('(display-mode: standalone)').matches === true ||
    (win.navigator as Navigator & { standalone?: boolean }).standalone === true
  );
}

// iPadOS se présente comme un Mac : on le reconnaît à l'écran tactile
const isIos = (nav: Navigator) =>
  /iPhone|iPad|iPod/.test(nav.userAgent) ||
  (/Macintosh/.test(nav.userAgent) && nav.maxTouchPoints > 1);

const isFirefoxAndroid = (nav: Navigator) =>
  /Android/.test(nav.userAgent) && /Firefox\//.test(nav.userAgent);

export function installMode(win: Window = window): InstallMode {
  if (installedNow || isStandalone(win)) {
    return 'installed';
  }
  if (deferred) {
    return 'prompt';
  }
  if (isIos(win.navigator)) {
    return 'ios';
  }
  return isFirefoxAndroid(win.navigator) ? 'firefox' : 'none';
}

// Au démarrage, avant tout écran : le navigateur ne propose l'installation qu'une fois par page
export function listenForInstall(win: Window = window) {
  win.addEventListener('beforeinstallprompt', (event) => {
    event.preventDefault();
    deferred = event as InstallPromptEvent;
    notify();
  });
  win.addEventListener('appinstalled', () => {
    deferred = null;
    installedNow = true;
    notify();
  });
}

// La fenêtre du navigateur ne s'ouvre qu'une fois par proposition : refusée, le bouton disparaît
export async function promptInstall() {
  const event = deferred;
  if (!event) {
    return;
  }
  deferred = null;
  await event.prompt();
  const { outcome } = await event.userChoice;
  if (outcome === 'accepted') {
    installedNow = true;
  }
  notify();
}

export function useInstallMode(): InstallMode {
  return useSyncExternalStore(
    subscribe,
    () => installMode(),
    () => 'none',
  );
}

// pour les tests
export function resetInstall() {
  deferred = null;
  installedNow = false;
  notify();
}
