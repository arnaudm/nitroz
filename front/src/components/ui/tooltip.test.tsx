import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { Tooltip } from './tooltip';

// un bouton à `left` px du bord gauche, large de 44 px, et une infobulle large de 260 px
const renderAt = (left: number, align?: 'start' | 'end') => {
  render(
    <span data-testid="anchor">
      <button type="button" aria-label="Signaler une erreur" />
      <Tooltip label="Signaler une erreur" align={align} />
    </span>,
  );
  const anchor = screen.getByTestId('anchor');
  const tip = screen.getByText('Signaler une erreur');
  vi.spyOn(anchor, 'getBoundingClientRect').mockReturnValue({
    left,
    right: left + 44,
  } as DOMRect);
  Object.defineProperty(tip, 'offsetWidth', { value: 260 });
  Object.defineProperty(document.documentElement, 'clientWidth', {
    value: 390,
    configurable: true,
  });
  return { anchor, tip };
};

describe('Tooltip', () => {
  it('reste calée sur le bouton quand elle tient dans la fenêtre', () => {
    const { anchor, tip } = renderAt(300);

    fireEvent.pointerEnter(anchor);

    expect(tip.style.transform).toBe('');
  });

  it('se recale dans la fenêtre près du bord gauche', () => {
    const { anchor, tip } = renderAt(16);

    fireEvent.pointerEnter(anchor);

    // calée à droite, elle commencerait à 16 + 44 − 260 = −200 : elle part de 8
    expect(tip.style.transform).toBe('translateX(208px)');
  });

  it('se recale aussi au clavier, près du bord droit', () => {
    const { anchor, tip } = renderAt(330, 'start');

    fireEvent.focusIn(anchor);

    // calée à gauche, elle finirait à 330 + 260 = 590 : elle s'arrête à 390 − 8
    expect(tip.style.transform).toBe('translateX(-208px)');
  });
});
