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

function Fiche({
  onStillConfused,
}: {
  onStillConfused?: (box: number, level: number) => Promise<unknown>;
}) {
  const ref = useRef<HTMLDivElement>(null);
  return (
    <>
      <div ref={ref} className="fiche" dangerouslySetInnerHTML={{ __html: HTML }} />
      <ExplainBoxes contentRef={ref} html={HTML} onStillConfused={onStillConfused} />
    </>
  );
}

const LABEL = 'Explique-moi comme si j’avais 5 ans';

describe('ExplainBoxes', () => {
  it('met une bulle sur chaque encadré expliqué, pas sur « À retenir »', () => {
    render(<Fiche />);

    const bubbles = screen.getAllByRole('button', { name: LABEL });
    expect(bubbles).toHaveLength(1);
    // son infobulle, à côté d'elle
    expect(bubbles[0].parentElement).toHaveTextContent(LABEL);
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

  it('note « Toujours pas compris » pour le parent, avec l’encadré et le niveau', async () => {
    const calls: [number, number][] = [];
    render(
      <Fiche
        onStillConfused={(box, level) => {
          calls.push([box, level]);
          return Promise.resolve();
        }}
      />,
    );
    await userEvent.click(screen.getByRole('button', { name: LABEL }));
    await userEvent.click(screen.getByRole('button', { name: 'Encore plus simple' }));

    await userEvent.click(screen.getByRole('button', { name: 'Toujours pas compris' }));

    expect(
      await screen.findByText('Noté : ton parent verra que ce point est à reprendre ensemble.'),
    ).toBeInTheDocument();
    expect(calls).toEqual([[1, 2]]);
    expect(screen.queryByRole('button', { name: 'Toujours pas compris' })).not.toBeInTheDocument();
  });

  it('dit quand le signalement n’a pas pu partir', async () => {
    render(<Fiche onStillConfused={() => Promise.reject(new Error('réseau'))} />);
    await userEvent.click(screen.getByRole('button', { name: LABEL }));

    await userEvent.click(screen.getByRole('button', { name: 'Toujours pas compris' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('Ça n’a pas marché');
  });
});
