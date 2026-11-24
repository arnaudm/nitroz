import type { Locator, Page } from '@playwright/test';

export class WelcomePage {
  readonly loggedIn: Locator;
  readonly continue: Locator;
  readonly avatarHeading: Locator;
  readonly next: Locator;
  readonly daysHeading: Locator;
  readonly start: Locator;

  constructor(private readonly page: Page) {
    this.loggedIn = page.getByRole('heading', { name: 'C’est bon, tu es connecté' });
    this.continue = page.getByRole('link', { name: 'Continuer' });
    this.avatarHeading = page.getByText('Salut Léo ! Choisis ton avatar');
    this.next = page.getByRole('button', { name: 'Suivant' });
    this.daysHeading = page.getByText('Quels jours veux-tu réviser ?');
    this.start = page.getByRole('button', { name: 'C’est parti' });
  }

  // Le vrai parcours : le lien du mail, puis « Continuer »
  async loginWith(token: string) {
    await this.page.goto(`/connexion/lien/${token}`);
  }

  avatar(name: string) {
    return this.page.getByRole('radio', { name });
  }

  day(name: string) {
    return this.page.getByRole('checkbox', { name });
  }
}
