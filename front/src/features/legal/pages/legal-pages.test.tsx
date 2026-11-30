import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { renderWithProviders } from '@/test/render';

import { LegalNoticePage } from './legal-notice-page';
import { NotFoundPage } from './not-found-page';
import { PrivacyPage } from './privacy-page';

describe('pages légales', () => {
  it('« Tes données » dit ce qu’on garde, l’IA, la durée et les droits', () => {
    renderWithProviders(<PrivacyPage />);

    expect(screen.getByRole('heading', { name: 'Tes données', level: 1 })).toBeInTheDocument();
    expect(document.title).toBe('Tes données · Nitroz');
    expect(screen.getByText(/un modèle open source, hébergé chez OVH/)).toBeInTheDocument();
    expect(screen.getByText(/Sans venir sur le site pendant 6 mois/)).toBeInTheDocument();
    expect(screen.getByText(/L’éditeur de Nitroz peut consulter/)).toBeInTheDocument();
    expect(screen.getByText(/jamais vendues ni cédées/)).toBeInTheDocument();
    expect(screen.getByText(/hébergées chez Hetzner, en Allemagne/)).toBeInTheDocument();
    expect(screen.queryByText(/Union européenne/)).not.toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'contact@nitroz.fr' })).toBeInTheDocument();
  });

  it('les mentions légales nomment l’hébergeur', () => {
    renderWithProviders(<LegalNoticePage />);

    expect(document.title).toBe('Mentions légales · Nitroz');
    expect(screen.getByText(/Hetzner Online GmbH/)).toBeInTheDocument();
    expect(screen.getByText(/édité par un particulier/)).toBeInTheDocument();
    expect(
      screen.getByText(/rédigées avec l’aide d’une intelligence artificielle\./),
    ).toBeInTheDocument();
    expect(
      screen.getByText(/signalez-la avec le lien « Signaler une erreur »/),
    ).toBeInTheDocument();
    expect(screen.queryByText(/relues/)).not.toBeInTheDocument();
    expect(screen.queryByText(/à compléter/i)).not.toBeInTheDocument();
  });

  it('une page introuvable ramène à l’accueil', () => {
    renderWithProviders(<NotFoundPage />);

    expect(screen.getByRole('heading', { name: 'Cette page n’existe pas' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Retour à l’accueil' })).toHaveAttribute('href', '/');
  });
});
