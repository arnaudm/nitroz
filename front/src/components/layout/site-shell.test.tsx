import { describe, expect, it } from 'vitest';

import { renderWithProviders } from '@/test/render';

import { SiteShell } from './site-shell';

describe('SiteShell', () => {
  it('a pour logo la tête du renard', () => {
    renderWithProviders(<SiteShell brandTo="/" />);

    expect(document.querySelector('header [data-mascot="tete"]')).toHaveAttribute('alt', '');
  });

  it('n’a pas de renard dans l’espace des adultes', () => {
    renderWithProviders(<SiteShell brandTo="/famille" mascot={false} />);

    expect(document.querySelector('[data-mascot]')).toBeNull();
  });
});
