import type { Locator, Page } from '@playwright/test';

// Un page object expose des locators et les actions qui y mènent. Il ne porte
// aucune assertion : ce qui est correct appartient au test.
export class HomePage {
  readonly heading: Locator;
  readonly signUp: Locator;
  readonly signIn: Locator;
  readonly subjects: Locator;

  constructor(private readonly page: Page) {
    this.heading = page.getByRole('heading', { level: 1 });
    this.signUp = page.getByRole('main').getByRole('link', { name: 'Créer mon compte' }).first();
    this.signIn = page.getByRole('link', { name: 'J’ai déjà un compte' });
    this.subjects = page.getByRole('listitem').filter({ hasText: /\d+ chapitres?$/ });
  }

  async goto() {
    await this.page.goto('/');
  }
}
