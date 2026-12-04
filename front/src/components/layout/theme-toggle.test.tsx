import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it } from 'vitest';

import { THEME_STORAGE_KEY } from '@/lib/theme-boot';
import { setTheme } from '@/lib/theme';

import { ThemeToggle } from './theme-toggle';

describe('ThemeToggle', () => {
  afterEach(() => setTheme('dark'));

  it('propose le clair tant que rien n’est choisi', () => {
    render(<ThemeToggle />);

    expect(screen.getByRole('button', { name: 'Passer en affichage clair' })).toBeVisible();
    expect(document.documentElement).not.toHaveAttribute('data-theme');
  });

  it('passe en clair et l’appareil s’en souvient', async () => {
    render(<ThemeToggle />);

    await userEvent.click(screen.getByRole('button', { name: 'Passer en affichage clair' }));

    expect(document.documentElement).toHaveAttribute('data-theme', 'light');
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe('light');
    expect(screen.getByRole('button', { name: 'Passer en affichage sombre' })).toBeVisible();
  });

  it('revient au sombre, la valeur par défaut, sans rien garder', async () => {
    setTheme('light');
    render(<ThemeToggle />);

    await userEvent.click(screen.getByRole('button', { name: 'Passer en affichage sombre' }));

    expect(document.documentElement).not.toHaveAttribute('data-theme');
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBeNull();
  });
});
