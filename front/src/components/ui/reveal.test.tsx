import { render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { Reveal } from './reveal';

describe('Reveal', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('lance ses animations tout de suite sans IntersectionObserver', () => {
    render(<Reveal>Contenu</Reveal>);

    expect(screen.getByText('Contenu')).toHaveAttribute('data-inview');
  });

  it('attend d’entrer à l’écran pour lancer ses animations', () => {
    let notify: ((entries: Partial<IntersectionObserverEntry>[]) => void) | undefined;
    vi.stubGlobal(
      'IntersectionObserver',
      class {
        constructor(callback: NonNullable<typeof notify>) {
          notify = callback;
        }
        observe() {}
        disconnect() {}
      },
    );

    render(<Reveal>Contenu</Reveal>);
    const section = screen.getByText('Contenu');
    expect(section).not.toHaveAttribute('data-inview');

    notify?.([{ isIntersecting: true }]);
    expect(section).toHaveAttribute('data-inview');
  });
});
