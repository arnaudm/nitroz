import { fireEvent, screen, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { renderWithProviders } from '@/test/render';

import { DesignSystemPage } from './design-system-page';

// jsdom ne charge pas MathLive : le champ reste un élément simple
vi.mock('mathlive', () => ({ MathfieldElement: {} }));

// la page est longue : les requêtes par rôle se font section par section
const section = (id: string) => within(document.getElementById(id)!);

describe('page design system', () => {
  it('rend chaque section, avec son ancre dans le sommaire et ses vrais composants', () => {
    renderWithProviders(<DesignSystemPage />, { route: '/ds' });

    expect(document.title).toBe('Design system · Nitroz');
    expect(document.head.querySelector('meta[name="robots"]')).toHaveAttribute(
      'content',
      'noindex',
    );
    expect(document.querySelector('h1')).toHaveTextContent('Design system');
    const titles = [...document.querySelectorAll('section > h2')].map((h) => h.textContent);
    expect(titles).toEqual(
      expect.arrayContaining([
        'Six règles',
        'Couleurs',
        'Typographie',
        'Formes',
        'Boutons et liens',
        'Champs',
        'Aujourd’hui',
        'Progression',
        'Séance',
        'Saisie des réponses',
        'Fiche papier',
        'Icônes',
        'Ton',
      ]),
    );
    const toc = within(screen.getByRole('navigation', { name: 'Sommaire' }));
    expect(toc.getByRole('link', { name: 'Couleurs' })).toHaveAttribute('href', '#couleurs');

    expect(section('aujourdhui').getAllByRole('button', { name: 'Lancer la séance' })).toHaveLength(
      2,
    );
    expect(section('seance').getByRole('link', { name: /Fiche de cours/ })).toHaveAttribute(
      'href',
      '/ds#seance',
    );
    expect(section('boutons').getAllByRole('button', { name: 'Signaler une erreur' })).toHaveLength(
      2,
    );
    expect(section('ton').getByRole('cell', { name: 'Faux, erreur' })).toBeInTheDocument();
  });

  it('garde « Valider ma feuille » gris tant qu’une réponse manque', () => {
    renderWithProviders(<DesignSystemPage />, { route: '/ds' });

    const sheet = section('saisie');
    expect(sheet.getAllByRole('button', { name: 'Valider ma feuille' })[0]).toBeDisabled();
    expect(sheet.getByText('2 réponses sur 8')).toBeInTheDocument();

    fireEvent.click(sheet.getAllByRole('checkbox', { name: /attribut du sujet/ })[0]!);

    expect(sheet.getByText('3 réponses sur 8')).toBeInTheDocument();
  });

  it('montre le choix unique en boutons ronds, avec les états des cases', () => {
    renderWithProviders(<DesignSystemPage />, { route: '/ds' });

    const sheet = section('saisie');
    const rows = (name: RegExp) => sheet.getAllByRole('radio', { name });
    // la feuille à remplir, la feuille corrigée, puis le corrigé de l'élève et de l'adulte
    expect(rows(/^a\) La Première Guerre/)).toHaveLength(8);
    const [, , vrai, faux] = rows(/^c\) L’armistice/);
    expect(faux).toBeChecked();
    expect(faux).toBeEnabled();

    fireEvent.click(vrai!);

    expect(vrai).toBeChecked();
    expect(faux).not.toBeChecked();
    expect(rows(/^b\) Verdun/)[3]).toBeDisabled();
  });

  it('montre un champ et une zone « formule », avec leur barre au focus', () => {
    renderWithProviders(<DesignSystemPage />, { route: '/ds' });

    const sheet = section('saisie');
    const field = sheet.getByRole('textbox', { name: /^b\) Le gaz que les muscles rejettent/ });
    expect(sheet.queryByRole('toolbar')).not.toBeInTheDocument();

    fireEvent.focus(field);

    expect(sheet.getByRole('toolbar', { name: 'Exposants et indices' })).toBeInTheDocument();
    expect(sheet.getByRole('textbox', { name: /combustion du carbone/ })).toHaveValue('C + O₂ → ');
  });
});
