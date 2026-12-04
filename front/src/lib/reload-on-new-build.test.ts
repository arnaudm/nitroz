import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { reloadOnNewBuild } from './reload-on-new-build';

// Une fausse fenêtre : jsdom ne laisse pas remplacer location.reload
const fakeWindow = (pendingPath: string | null = null) => {
  const target = new EventTarget();
  const reload = vi.fn();
  const assign = vi.fn();
  const win = Object.assign(target, {
    sessionStorage: window.sessionStorage,
    location: { reload, assign },
  }) as unknown as Window;
  reloadOnNewBuild(() => pendingPath, win);
  const fail = () => {
    const event = new Event('vite:preloadError', { cancelable: true });
    win.dispatchEvent(event);
    return event.defaultPrevented;
  };
  return { reload, assign, fail };
};

describe('reloadOnNewBuild', () => {
  beforeEach(() => {
    window.sessionStorage.clear();
    vi.useFakeTimers({ now: new Date('2026-12-04T10:00:00Z'), toFake: ['Date'] });
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('recharge la page quand un fichier du build manque, sans laisser l’erreur passer', () => {
    const { reload, fail } = fakeWindow();

    expect(fail()).toBe(true);
    expect(reload).toHaveBeenCalledTimes(1);
  });

  it('ouvre la page demandée quand l’échec survient pendant la navigation', () => {
    const { reload, assign, fail } = fakeWindow('/connexion?ami=ABC234');

    fail();

    expect(assign).toHaveBeenCalledWith('/connexion?ami=ABC234');
    expect(reload).not.toHaveBeenCalled();
  });

  it('laisse passer l’erreur si elle revient juste après un rechargement', () => {
    fakeWindow().fail();

    vi.advanceTimersByTime(2_000);
    const second = fakeWindow();

    expect(second.fail()).toBe(false);
    expect(second.reload).not.toHaveBeenCalled();
  });

  it('recharge de nouveau au déploiement suivant', () => {
    fakeWindow().fail();

    vi.setSystemTime(new Date('2026-12-04T15:00:00Z'));
    const later = fakeWindow();

    expect(later.fail()).toBe(true);
    expect(later.reload).toHaveBeenCalledTimes(1);
  });
});
