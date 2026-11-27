import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { AnimatedText } from './animated-text';

describe('AnimatedText', () => {
  it('garde le texte intact quand il apparaît mot à mot', () => {
    render(
      <h1>
        <AnimatedText text="Tout le programme." />
      </h1>,
    );

    expect(screen.getByRole('heading')).toHaveTextContent(/^Tout le programme\.$/);
  });

  it('se lit d’un bloc quand il apparaît lettre à lettre', () => {
    render(
      <h2>
        <AnimatedText text="Ta séance t’attend." by="letter" />
      </h2>,
    );

    expect(screen.getByRole('heading', { name: 'Ta séance t’attend.' })).toBeInTheDocument();
  });

  it('décale chaque lettre de la précédente', () => {
    const { container } = render(
      <AnimatedText text="Ta séance" by="letter" step={25} delay={100} />,
    );
    const letters = container.querySelectorAll<HTMLElement>('[aria-hidden] span span');

    expect([...letters].map((l) => l.style.animationDelay)).toEqual([
      '100ms',
      '125ms',
      '150ms',
      '175ms',
      '200ms',
      '225ms',
      '250ms',
      '275ms',
    ]);
  });
});
