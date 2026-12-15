import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { listenForInstall, resetInstall } from '@/lib/install';

import { HomeScreenCard } from './home-screen-card';

const IPHONE =
  'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1';

const FIREFOX_ANDROID = 'Mozilla/5.0 (Android 14; Mobile; rv:133.0) Gecko/133.0 Firefox/133.0';

const offerInstall = (outcome: 'accepted' | 'dismissed') => {
  const event = Object.assign(new Event('beforeinstallprompt', { cancelable: true }), {
    prompt: vi.fn().mockResolvedValue(undefined),
    userChoice: Promise.resolve({ outcome }),
  });
  act(() => {
    window.dispatchEvent(event);
  });
  return event;
};

listenForInstall();

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  act(() => resetInstall());
});

describe('HomeScreenCard', () => {
  it('ne montre rien quand le navigateur ne sait pas installer', () => {
    const { container } = render(<HomeScreenCard />);

    expect(container).toBeEmptyDOMElement();
  });

  it('ne montre rien quand Nitroz est ouvert depuis l’icône', () => {
    vi.spyOn(navigator, 'userAgent', 'get').mockReturnValue(IPHONE);
    vi.stubGlobal('matchMedia', () => ({ matches: true }));

    const { container } = render(<HomeScreenCard />);

    expect(container).toBeEmptyDOMElement();
  });

  it('ouvre la fenêtre du navigateur, puis disparaît une fois installé', async () => {
    const event = offerInstall('accepted');
    render(<HomeScreenCard />);

    expect(
      screen.getByRole('heading', { name: 'Nitroz sur ton écran d’accueil' }),
    ).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Ajouter à l’écran d’accueil' }));

    expect(event.prompt).toHaveBeenCalledOnce();
    expect(screen.queryByRole('heading')).not.toBeInTheDocument();
  });

  it('montre les deux gestes sur iPhone, sans bouton', () => {
    vi.spyOn(navigator, 'userAgent', 'get').mockReturnValue(IPHONE);
    render(<HomeScreenCard />);

    const steps = screen.getAllByRole('listitem');
    expect(steps[0]).toHaveTextContent('Touche Partager');
    expect(steps[1]).toHaveTextContent('puis Sur l’écran d’accueil');
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });

  it('montre le menu de Firefox sur Android, sans bouton', () => {
    vi.spyOn(navigator, 'userAgent', 'get').mockReturnValue(FIREFOX_ANDROID);
    render(<HomeScreenCard />);

    const steps = screen.getAllByRole('listitem');
    expect(steps[0]).toHaveTextContent('Touche le menu');
    expect(steps[1]).toHaveTextContent('puis Installer');
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });

  it('vouvoie l’adulte', () => {
    vi.spyOn(navigator, 'userAgent', 'get').mockReturnValue(IPHONE);
    render(<HomeScreenCard formal />);

    expect(
      screen.getByRole('heading', { name: 'Nitroz sur votre écran d’accueil' }),
    ).toBeInTheDocument();
    expect(screen.getByText('Ouvrez Nitroz d’un geste, comme une appli.')).toBeInTheDocument();
    expect(screen.getAllByRole('listitem')[0]).toHaveTextContent('Touchez Partager');
  });
});
