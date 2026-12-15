import { readFileSync } from 'node:fs';

import { afterEach, describe, expect, it } from 'vitest';

import { setTheme } from './theme';
import { THEME_COLORS, THEME_STORAGE_KEY, themeBootScript } from './theme-boot';

const read = (path: string) => readFileSync(new URL(path, import.meta.url), 'utf8');

// la valeur de --night dans le bloc qui suit `selector`
const night = (css: string, selector: string) =>
  css.slice(css.indexOf(selector)).match(/--night:\s*(#[0-9a-f]{6})/i)?.[1];

const themeColor = () =>
  document.querySelector('meta[name="theme-color"]')?.getAttribute('content');

const boot = () => new Function(themeBootScript)();

afterEach(() => {
  setTheme('dark');
  document.querySelectorAll('meta[name="theme-color"]').forEach((meta) => meta.remove());
});

describe('la couleur de la barre d’état', () => {
  it('reprend le fond de tokens.css, dans les deux affichages', () => {
    const tokens = read('../tokens.css');

    expect(night(tokens, ':root {')).toBe(THEME_COLORS.dark);
    expect(night(tokens, ":root[data-theme='light']")).toBe(THEME_COLORS.light);
  });

  it('est celle du manifeste, ouvert en sombre', () => {
    const manifest = JSON.parse(read('../../public/manifest.webmanifest'));

    expect(manifest.background_color).toBe(THEME_COLORS.dark);
    expect(manifest.theme_color).toBe(THEME_COLORS.dark);
  });

  it('est posée au démarrage, en clair si on l’a choisi', () => {
    localStorage.setItem(THEME_STORAGE_KEY, 'light');
    boot();

    expect(document.documentElement.dataset.theme).toBe('light');
    expect(themeColor()).toBe(THEME_COLORS.light);
  });

  it('suit le changement d’affichage', () => {
    boot();
    expect(themeColor()).toBe(THEME_COLORS.dark);

    setTheme('light');
    expect(themeColor()).toBe(THEME_COLORS.light);

    setTheme('dark');
    expect(themeColor()).toBe(THEME_COLORS.dark);
  });
});
