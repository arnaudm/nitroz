import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it } from 'vitest';

import { AnswerField } from '@/features/study-sessions/components/answer-field';
import type { Question } from '@/features/study-sessions/types';

const field: Question = {
  ref: 'S16-f2-ex1-b',
  kind: 'text',
  required: true,
  label: 'b) Le gaz rejeté',
  math: false,
  width: 6,
  formula: true,
};

const zone: Question = {
  ref: 'P04-f1-ex3-c',
  kind: 'writing',
  required: true,
  label: 'Écris l’équation',
  lines: 2,
  math: false,
  formula: true,
};

function Controlled({ question, initial = '' }: { question: Question; initial?: string }) {
  const [value, setValue] = useState(initial);
  return (
    <>
      <AnswerField
        question={question}
        value={value}
        onChange={(v) => setValue(typeof v === 'string' ? v : '')}
      />
      <p data-testid="saved">{value}</p>
      <button type="button">Après</button>
    </>
  );
}

const setup = (question = field, initial = '') => {
  const user = userEvent.setup();
  render(<Controlled question={question} initial={initial} />);
  const box = screen.getByRole('textbox');
  return { user, box, saved: () => screen.getByTestId('saved').textContent };
};

const button = (name: string) => screen.getByRole('button', { name });

describe('FormulaBar', () => {
  it('s’affiche sous le champ quand il a le focus, et disparaît quand il le quitte', async () => {
    const { user, box } = setup();
    expect(screen.queryByRole('toolbar')).not.toBeInTheDocument();

    await user.click(box);
    expect(screen.getByRole('toolbar', { name: 'Exposants et indices' })).toBeInTheDocument();
    expect(box).toHaveAccessibleDescription(
      'Exposants et indices : barre d’outils après le champ.',
    );

    await user.click(button('Après'));
    expect(screen.queryByRole('toolbar')).not.toBeInTheDocument();
  });

  it('écrit un indice, relâché par le premier caractère qui n’en a pas', async () => {
    const { user, box, saved } = setup();
    await user.click(box);
    await user.type(box, 'CO');
    await user.click(button('Indice'));
    expect(button('Indice')).toHaveAttribute('aria-pressed', 'true');
    expect(box).toHaveFocus();

    await user.type(box, '2 ');
    expect(saved()).toBe('CO₂ ');
    expect(button('Indice')).toHaveAttribute('aria-pressed', 'false');
    expect(screen.getByRole('status')).toHaveTextContent('Texte normal');
  });

  it('écrit un exposant et les signes en exposant', async () => {
    const { user, box, saved } = setup();
    await user.click(box);
    await user.type(box, 'Fe');
    await user.click(button('Exposant'));
    await user.type(box, '3+');
    expect(saved()).toBe('Fe³⁺');

    await user.clear(box);
    await user.type(box, 'Na');
    await user.click(button('Plus en exposant'));
    expect(saved()).toBe('Na⁺');
    await user.type(box, 'Cl');
    await user.click(button('Moins en exposant'));
    expect(saved()).toBe('Na⁺Cl⁻');
  });

  it('convertit une sélection, sans rester appuyé', async () => {
    const { user, box, saved } = setup(field, 'CO2');
    await user.click(box);
    (box as HTMLInputElement).setSelectionRange(2, 3);
    await user.click(button('Indice'));
    expect(saved()).toBe('CO₂');
    expect(button('Indice')).toHaveAttribute('aria-pressed', 'false');
  });

  it('se relâche par le même bouton ou par Échap', async () => {
    const { user, box, saved } = setup();
    await user.click(box);
    await user.click(button('Exposant'));
    await user.click(button('Exposant'));
    await user.type(box, '2');
    await user.click(button('Exposant'));
    await user.keyboard('{Escape}');
    await user.type(box, '3');
    expect(saved()).toBe('23');
  });

  it('ne convertit pas un texte collé', async () => {
    const { user, box, saved } = setup();
    await user.click(box);
    await user.click(button('Indice'));
    await user.paste('H2O');
    expect(saved()).toBe('H2O');
  });

  it('au clavier : un seul arrêt de tabulation, les flèches, Entrée rend le focus au champ', async () => {
    const { user, box, saved } = setup();
    await user.click(box);
    await user.type(box, 'H');
    await user.tab();
    expect(button('Exposant')).toHaveFocus();
    await user.keyboard('{ArrowRight}');
    expect(button('Indice')).toHaveFocus();
    await user.keyboard('{Enter}');
    expect(box).toHaveFocus();
    expect(button('Indice')).toHaveAttribute('aria-pressed', 'true');
    await user.type(box, '2O');
    expect(saved()).toBe('H₂O');

    // la barre ne compte qu'un arrêt : Tab en sort
    await user.tab();
    await user.tab();
    expect(button('Après')).toHaveFocus();
  });

  it('s’affiche sous une zone de rédaction', async () => {
    const { user, box, saved } = setup(zone);
    await user.click(box);
    await user.type(box, 'C + O');
    await user.click(button('Indice'));
    await user.type(box, '2');
    expect(saved()).toBe('C + O₂');
  });

  it('n’existe pas en lecture seule, ni sans « formule »', () => {
    render(<AnswerField question={field} value="CO₂" readOnly onChange={() => {}} />);
    expect(screen.getByRole('textbox')).not.toHaveAccessibleDescription();
    render(
      <AnswerField
        question={{ ...field, formula: false, ref: 'x' }}
        value=""
        onChange={() => {}}
      />,
    );
    expect(screen.queryAllByText(/barre d’outils après le champ/)).toHaveLength(0);
  });
});
