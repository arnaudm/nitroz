import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useRef } from 'react';
import { describe, expect, it } from 'vitest';

import { ExplainBoxes } from './explain-boxes';

const HTML = `
<div class="box methode" data-box="1"><div class="box-title">Dans quel ordre calculer ?</div><p>Les parenthèses d’abord.</p></div>
<div class="explication" hidden><div class="niveau" data-niveau="1"><p>Un calcul, c’est comme une recette.</p></div><div class="niveau" data-niveau="2"><p>D’abord les boîtes.</p></div></div>
<div class="box retenir"><div class="box-title">À retenir</div><p>Tout.</p></div>
<div class="explication" hidden><div class="niveau" data-niveau="1"><p>Jamais montrée.</p></div></div>`;

function Fiche() {
  const ref = useRef<HTMLDivElement>(null);
  return (
    <>
      <div ref={ref} className="fiche" dangerouslySetInnerHTML={{ __html: HTML }} />
      <ExplainBoxes contentRef={ref} html={HTML} />
    </>
  );
}

const LABEL = 'Explique-moi comme si j’avais 5 ans';

describe('ExplainBoxes', () => {
  it('met une bulle sur chaque encadré expliqué, pas sur « À retenir »', () => {
    render(<Fiche />);

    const bubbles = screen.getAllByRole('button', { name: LABEL });
    expect(bubbles).toHaveLength(1);
    expect(bubbles[0]).toHaveAttribute('title', LABEL);
    expect(bubbles[0]).toHaveAttribute('aria-expanded', 'false');
  });

  it('ouvre « Dit autrement », puis « Encore plus simple », et « J’ai compris » referme', async () => {
    render(<Fiche />);
    const bubble = screen.getByRole('button', { name: LABEL });

    await userEvent.click(bubble);
    expect(bubble).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByText('Dit autrement')).toBeInTheDocument();
    expect(
      screen.getByText('Un calcul, c’est comme une recette.', { selector: '.eli-box p' }),
    ).toBeVisible();

    await userEvent.click(screen.getByRole('button', { name: 'Encore plus simple' }));
    expect(screen.getByText('D’abord les boîtes.', { selector: '.eli-box p' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Encore plus simple' })).not.toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: 'J’ai compris' }));
    expect(bubble).toHaveAttribute('aria-expanded', 'false');
    expect(screen.queryByText('Dit autrement')).not.toBeInTheDocument();
  });
});
