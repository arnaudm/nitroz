import type { Locator, Page } from '@playwright/test';

// « Ajouter un enfant », depuis l'espace famille (US-58)
export class AddChildPage {
  readonly heading: Locator;
  readonly firstName: Locator;
  readonly submit: Locator;

  constructor(private readonly page: Page) {
    this.heading = page.getByRole('heading', { name: 'Ajouter un enfant', level: 1 });
    this.firstName = page.getByRole('textbox', { name: /Son prénom/ });
    this.submit = page.getByRole('button', { name: 'Créer son compte' });
  }

  track(programme: string) {
    return this.page.getByRole('radio', { name: new RegExp(`^${programme}`) });
  }

  avatar(label: string) {
    return this.page.getByRole('radio', { name: label });
  }

  async goto() {
    await this.page.goto('/famille/enfant/nouveau');
  }

  async fill(firstName: string, programme: string, avatar: string) {
    await this.firstName.fill(firstName);
    await this.track(programme).check();
    await this.avatar(avatar).check();
  }
}
