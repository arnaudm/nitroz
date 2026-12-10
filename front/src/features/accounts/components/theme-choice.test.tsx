import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it } from 'vitest';

import { setTheme } from '@/lib/theme';

import { ThemeChoice } from './theme-choice';

afterEach(() => setTheme('dark'));

describe('ThemeChoice', () => {
  it('montre le sombre coché par défaut', () => {
    render(<ThemeChoice />);

    expect(screen.getByRole('radio', { name: /Sombre/ })).toBeChecked();
    expect(screen.getByRole('radio', { name: /Clair/ })).not.toBeChecked();
  });

  it('bascule le site en clair, et revient', async () => {
    const user = userEvent.setup();
    render(<ThemeChoice />);

    await user.click(screen.getByRole('radio', { name: /Clair/ }));
    expect(document.documentElement.dataset.theme).toBe('light');
    expect(screen.getByRole('radio', { name: /Clair/ })).toBeChecked();

    await user.click(screen.getByRole('radio', { name: /Sombre/ }));
    expect(document.documentElement.dataset.theme).toBeUndefined();
  });

  it('vouvoie l’adulte', () => {
    render(<ThemeChoice formal />);

    expect(screen.getByRole('group', { name: 'Votre affichage' })).toBeInTheDocument();
  });

  it('tutoie l’élève', () => {
    render(<ThemeChoice />);

    expect(screen.getByRole('group', { name: 'Ton affichage' })).toBeInTheDocument();
  });
});
