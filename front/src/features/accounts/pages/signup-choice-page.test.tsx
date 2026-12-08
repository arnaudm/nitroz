import { render, screen } from '@testing-library/react';
import { createMemoryRouter, RouterProvider, useLocation } from 'react-router';
import { describe, expect, it } from 'vitest';

import { renderWithProviders } from '@/test/render';

import { SignUpChoicePage } from './signup-choice-page';

function Destination() {
  const { pathname, search } = useLocation();
  return <output data-testid="url">{pathname + search}</output>;
}

describe('SignUpChoicePage', () => {
  it('propose les deux chemins avant de demander quoi que ce soit', () => {
    renderWithProviders(<SignUpChoicePage />, { path: '/inscription', route: '/inscription' });

    expect(screen.getByRole('link', { name: /Je suis élève/ })).toHaveAttribute(
      'href',
      '/inscription/eleve',
    );
    expect(screen.getByRole('link', { name: /Je suis un parent/ })).toHaveAttribute(
      'href',
      '/inscription/parent',
    );
    expect(screen.queryByRole('textbox')).not.toBeInTheDocument();
  });

  it('envoie un lien d’ami droit au formulaire élève, avec son code', async () => {
    // le helper partagé n'expose que le chemin : ici c'est le code qui doit survivre
    const router = createMemoryRouter(
      [
        { path: '/inscription', element: <SignUpChoicePage /> },
        { path: '/inscription/eleve', element: <Destination /> },
      ],
      { initialEntries: ['/inscription?ami=ABC123'] },
    );
    render(<RouterProvider router={router} />);

    expect(await screen.findByTestId('url')).toHaveTextContent('/inscription/eleve?ami=ABC123');
  });
});
