import { useSyncExternalStore } from 'react';

import { THEME_COLORS, THEME_STORAGE_KEY } from './theme-boot';

// Sombre par défaut ; le clair est un choix de l'appareil (US-55)
export type Theme = 'dark' | 'light';

const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function currentTheme(): Theme {
  return document.documentElement.dataset.theme === 'light' ? 'light' : 'dark';
}

export function setTheme(theme: Theme) {
  const root = document.documentElement;
  if (theme === 'light') {
    root.dataset.theme = 'light';
  } else {
    delete root.dataset.theme;
  }
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', THEME_COLORS[theme]);
  try {
    if (theme === 'light') {
      localStorage.setItem(THEME_STORAGE_KEY, 'light');
    } else {
      localStorage.removeItem(THEME_STORAGE_KEY);
    }
  } catch {
    // stockage refusé (navigation privée stricte) : le choix vaut pour la page
  }
  listeners.forEach((listener) => listener());
}

export function useTheme(): Theme {
  return useSyncExternalStore(subscribe, currentTheme, () => 'dark');
}
