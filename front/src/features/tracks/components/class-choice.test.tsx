import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { aFourth, aPrimary, aSecond, aTrack } from '@/test/handlers';

import { ClassChoice } from './class-choice';

describe('ClassChoice', () => {
  it('montre toutes les classes, grise celles qui ne sont pas ouvertes, et dit l’année', async () => {
    const onChange = vi.fn();
    render(
      <ClassChoice
        legend="Ta classe"
        open={[aTrack(), aSecond(), aFourth(), aPrimary()]}
        value=""
        onChange={onChange}
      />,
    );

    const group = screen.getByRole('group', { name: 'Ta classe' });
    expect(group).toHaveAccessibleDescription('Année scolaire 2026-2027');
    expect(screen.getAllByRole('radio').map((r) => r.closest('label')?.textContent)).toEqual([
      'CM1 Programme de CM1',
      'CM2 Pas encore sur Nitroz',
      '6ème Pas encore sur Nitroz',
      '5ème Pas encore sur Nitroz',
      '4ème Programme de 4ème',
      '3ème Brevet 2027',
      '2nde Programme de 2nde',
    ]);
    expect(screen.getByRole('radio', { name: /^CM2/ })).toBeDisabled();
    expect(screen.getByRole('radio', { name: /^4ème/ })).toBeEnabled();

    await userEvent.click(screen.getByRole('radio', { name: /^2nde/ }));
    expect(onChange).toHaveBeenCalledWith('2nde-2026-2027');
  });

  it('donne l’année sur chaque carte quand deux années sont ouvertes', () => {
    render(
      <ClassChoice
        legend="Ta classe"
        open={[aTrack(), aTrack({ code: '3eme-2027-2028', exam: 'Brevet 2028' })]}
        value=""
        onChange={() => {}}
      />,
    );

    expect(screen.queryByText(/^Année scolaire/)).not.toBeInTheDocument();
    expect(screen.getByRole('radio', { name: '3ème Brevet 2028, 2027-2028' })).toBeEnabled();
  });
});
