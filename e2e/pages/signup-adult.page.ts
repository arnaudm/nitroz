import type { Locator, Page } from '@playwright/test';

// « Je suis un parent », depuis /inscription (US-58)
export class SignUpAdultPage {
  readonly heading: Locator;
  readonly firstName: Locator;
  readonly email: Locator;
  readonly dataNoticeRead: Locator;
  readonly submit: Locator;
  readonly checkEmail: Locator;
  readonly code: Locator;
  readonly login: Locator;

  constructor(private readonly page: Page) {
    this.heading = page.getByRole('heading', { name: 'Créer mon compte' });
    this.firstName = page.getByLabel('Votre prénom');
    this.email = page.getByLabel('Votre adresse e-mail');
    this.dataNoticeRead = page.getByRole('checkbox');
    this.submit = page.getByRole('button', { name: 'Recevoir mon lien' });
    this.checkEmail = page.getByRole('heading', { name: 'Regardez votre boîte mail' });
    this.code = page.getByLabel(/tapez le code/i);
    this.login = page.getByRole('button', { name: 'Me connecter' });
  }

  async goto() {
    await this.page.goto('/inscription/parent');
  }

  async fill(firstName: string, email: string) {
    await this.firstName.fill(firstName);
    await this.email.fill(email);
    await this.dataNoticeRead.check();
  }
}
