import { screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { renderWithProviders } from '@/test/render';

import { SiteShell } from './site-shell';

describe('SiteShell', () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it('a pour logo la tête du renard', () => {
    renderWithProviders(<SiteShell brandTo="/" />);

    expect(document.querySelector('header [data-mascot="tete"]')).toHaveAttribute('alt', '');
  });

  it('propose de passer en affichage clair, sauf quand on le lui demande', () => {
    const { unmount } = renderWithProviders(<SiteShell brandTo="/" />);
    expect(screen.getByRole('button', { name: 'Passer en affichage clair' })).toBeVisible();
    unmount();

    renderWithProviders(<SiteShell brandTo="/" themeToggle={false} />);
    expect(screen.queryByRole('button', { name: /Passer en affichage/ })).not.toBeInTheDocument();
  });

  it('donne la version déployée en pied de page, et rien sans elle', () => {
    vi.stubEnv('VITE_APP_VERSION', 'ccf92e12');
    const { unmount } = renderWithProviders(<SiteShell brandTo="/" />);
    expect(screen.getByRole('contentinfo')).toHaveTextContent('Version ccf92e12');
    unmount();

    vi.stubEnv('VITE_APP_VERSION', '');
    renderWithProviders(<SiteShell brandTo="/" />);
    expect(screen.getByRole('contentinfo')).not.toHaveTextContent('Version');
  });
});
