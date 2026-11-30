import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { Mascot, MascotBehindCard } from './mascot';

describe('Mascot', () => {
  it('est une image décorative, à la place réservée', () => {
    const { container } = render(<Mascot pose="bravo" size="medium" />);
    const img = container.querySelector('img')!;

    expect(img).toHaveAttribute('alt', '');
    expect(img).toHaveAttribute('width', '944');
    expect(img).toHaveAttribute('height', '1568');
    expect(img).not.toHaveAttribute('tabindex');
    expect(img).not.toHaveAttribute('title');
    expect(img.getAttribute('src')).toMatch(/renard-bravo/);
  });

  it('se tient derrière la carte qui suit le titre', () => {
    const { container, getByRole, getByText } = render(
      <MascotBehindCard pose="presente" heading={<h1>Se connecter</h1>}>
        <p>Le formulaire</p>
      </MascotBehindCard>,
    );

    expect(getByRole('heading', { name: 'Se connecter' })).toBeInTheDocument();
    expect(getByText('Le formulaire')).toBeInTheDocument();
    expect(container.querySelector('[data-mascot="presente"]')).toHaveAttribute('alt', '');
  });
});
