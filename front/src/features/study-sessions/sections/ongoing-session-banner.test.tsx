import { screen } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { describe, expect, it } from 'vitest';

import { aStudySession } from '@/test/handlers';
import { server } from '@/test/msw-server';
import { renderWithProviders } from '@/test/render';

import { OngoingSessionBanner } from './ongoing-session-banner';

describe('OngoingSessionBanner', () => {
  it('rappelle la séance en cours et mène à son étape', async () => {
    server.use(
      http.get('/api/study-sessions/current', () =>
        HttpResponse.json(aStudySession({ step: 'answer_key' })),
      ),
    );

    renderWithProviders(<OngoingSessionBanner />);

    expect(await screen.findByText('Séance en cours')).toBeInTheDocument();
    const resume = screen.getByRole('link', { name: /^Reprendre la séance : M01, Corrigé/ });
    expect(resume).toHaveTextContent('Reprendre');
    expect(resume).toHaveAttribute('href', expect.stringMatching(/\/seance\/corrige-1$/));
  });

  it('ne montre rien sans séance en cours', async () => {
    const { container } = renderWithProviders(<OngoingSessionBanner />);

    await new Promise((resolve) => setTimeout(resolve, 50));
    expect(container).not.toHaveTextContent('Séance en cours');
  });
});
