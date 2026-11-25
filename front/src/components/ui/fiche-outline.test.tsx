import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { FicheOutline, outlineFiche } from './fiche-outline';

const html =
  '<h2>1. Les priorités</h2><p>Texte.</p>' +
  '<div class="box methode"><div class="box-title">Méthode</div></div>' +
  '<h2>2. Les fractions</h2>' +
  '<div class="box retenir"><div class="box-title">À retenir</div><p>On simplifie.</p></div>';

describe('outlineFiche', () => {
  it('tire le plan des parties et des « À retenir », dans l’ordre de la fiche', () => {
    const { entries } = outlineFiche(html);

    expect(entries).toEqual([
      { id: 'fiche-1', html: '1. Les priorités', kind: 'section' },
      { id: 'fiche-2', html: '2. Les fractions', kind: 'section' },
      { id: 'fiche-3', html: 'À retenir', kind: 'retenir' },
    ]);
  });

  it('pose les ancres dans le HTML de la fiche', () => {
    const fiche = outlineFiche(html).html;

    expect(fiche).toContain('<h2 id="fiche-1" tabindex="-1">1. Les priorités</h2>');
    expect(fiche).toContain('<div class="box retenir" id="fiche-3" tabindex="-1">');
  });
});

describe('FicheOutline', () => {
  it('mène à la partie choisie', async () => {
    const { html: fiche, entries } = outlineFiche(html);
    render(
      <>
        <FicheOutline entries={entries} />
        <div dangerouslySetInnerHTML={{ __html: fiche }} />
      </>,
    );
    const target = screen.getByRole('heading', { name: '2. Les fractions' });
    target.scrollIntoView = vi.fn();

    await userEvent.click(screen.getByRole('link', { name: '2. Les fractions' }));

    expect(target.scrollIntoView).toHaveBeenCalled();
    expect(target).toHaveFocus();
  });

  it('ne rend rien pour une fiche sans partie', () => {
    const { container } = render(<FicheOutline entries={[]} />);

    expect(container).toBeEmptyDOMElement();
  });
});
