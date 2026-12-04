import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { renderWithProviders } from '@/test/render';

import { SiteShell } from './site-shell';

describe('SiteShell', () => {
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
});
