import { afterEach, describe, expect, it, vi } from 'vitest';

import {
  installMode,
  isStandalone,
  listenForInstall,
  promptInstall,
  resetInstall,
} from './install';

const IPHONE =
  'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1';
const IPAD =
  'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Safari/605.1.15';

const FIREFOX_ANDROID = 'Mozilla/5.0 (Android 14; Mobile; rv:133.0) Gecko/133.0 Firefox/133.0';
const FIREFOX_IPHONE =
  'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) FxiOS/133.0 Mobile/15E148 Safari/605.1.15';
const FIREFOX_DESKTOP =
  'Mozilla/5.0 (Macintosh; Intel Mac OS X 10.15; rv:133.0) Gecko/20100101 Firefox/133.0';

const standalone = (matches: boolean) =>
  vi.stubGlobal('matchMedia', (query: string) => ({
    matches: matches && query.includes('standalone'),
  }));

// le navigateur propose l'installation, et la personne répond `outcome`
const offerInstall = (outcome: 'accepted' | 'dismissed') => {
  const event = Object.assign(new Event('beforeinstallprompt', { cancelable: true }), {
    prompt: vi.fn().mockResolvedValue(undefined),
    userChoice: Promise.resolve({ outcome }),
  });
  window.dispatchEvent(event);
  return event;
};

listenForInstall();

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  resetInstall();
});

describe('install', () => {
  it('ne propose rien sur un navigateur qui ne sait pas installer', () => {
    expect(installMode()).toBe('none');
  });

  it('se sait installé quand il est ouvert depuis l’icône', () => {
    standalone(true);

    expect(isStandalone()).toBe(true);
    expect(installMode()).toBe('installed');
  });

  it('se sait installé sur iPhone, où Safari le dit autrement', () => {
    vi.spyOn(navigator, 'userAgent', 'get').mockReturnValue(IPHONE);
    Object.defineProperty(navigator, 'standalone', { value: true, configurable: true });

    expect(installMode()).toBe('installed');

    Reflect.deleteProperty(navigator, 'standalone');
  });

  it('reconnaît l’iPhone, et l’iPad qui se présente comme un Mac', () => {
    vi.spyOn(navigator, 'userAgent', 'get').mockReturnValue(IPHONE);
    expect(installMode()).toBe('ios');

    vi.spyOn(navigator, 'userAgent', 'get').mockReturnValue(IPAD);
    expect(installMode()).toBe('none');
    // jsdom n'a pas d'écran tactile
    Object.defineProperty(navigator, 'maxTouchPoints', { value: 5, configurable: true });
    expect(installMode()).toBe('ios');
    Reflect.deleteProperty(navigator, 'maxTouchPoints');
  });

  it('passe par le menu de Firefox sur Android ; Firefox sur iPhone suit Safari', () => {
    vi.spyOn(navigator, 'userAgent', 'get').mockReturnValue(FIREFOX_ANDROID);
    expect(installMode()).toBe('firefox');

    vi.spyOn(navigator, 'userAgent', 'get').mockReturnValue(FIREFOX_IPHONE);
    expect(installMode()).toBe('ios');

    // sur ordinateur, rien à proposer : pas de carte
    vi.spyOn(navigator, 'userAgent', 'get').mockReturnValue(FIREFOX_DESKTOP);
    expect(installMode()).toBe('none');
  });

  it('garde la proposition du navigateur, sans la laisser s’afficher seule', () => {
    const event = offerInstall('accepted');

    expect(event.defaultPrevented).toBe(true);
    expect(installMode()).toBe('prompt');
  });

  it('ouvre la fenêtre du navigateur, puis se sait installé', async () => {
    const event = offerInstall('accepted');

    await promptInstall();

    expect(event.prompt).toHaveBeenCalledOnce();
    expect(installMode()).toBe('installed');
  });

  it('refusée, la proposition ne se rouvre pas', async () => {
    offerInstall('dismissed');

    await promptInstall();

    expect(installMode()).toBe('none');
  });

  it('se sait installé quand l’installation passe par le menu du navigateur', () => {
    offerInstall('accepted');

    window.dispatchEvent(new Event('appinstalled'));

    expect(installMode()).toBe('installed');
  });
});
