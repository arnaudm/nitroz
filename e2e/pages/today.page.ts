import type { Locator, Page } from '@playwright/test';

export class TodayPage {
  readonly heading: Locator;
  readonly week: Locator;
  readonly start: Locator;
  readonly next: Locator;
  readonly streak: Locator;
  readonly tab: Locator;

  constructor(private readonly page: Page) {
    this.heading = page.getByRole('heading', { level: 1 });
    this.week = page.getByRole('region', { name: 'Cette semaine' });
    this.start = page.getByRole('button', { name: 'Lancer la séance' });
    this.next = page.getByText('Séance 2 · ensuite');
    this.streak = page.getByRole('heading', { name: 'Ta série' });
    this.tab = page.getByRole('link', { name: 'Aujourd’hui' });
  }

  // Le vrai parcours : le lien du mail, puis « Continuer »
  async loginWith(token: string) {
    await this.page.goto(`/connexion/lien/${token}`);
    await this.page.getByRole('link', { name: 'Continuer' }).click();
  }
}
