import type { Locator, Page } from '@playwright/test';

export class SignUpPage {
  readonly heading: Locator;
  readonly firstName: Locator;
  readonly email: Locator;
  readonly parentEmail: Locator;
  readonly dataNoticeRead: Locator;
  readonly dataNoticeLink: Locator;
  readonly dataNotice: Locator;
  readonly closeDataNotice: Locator;
  readonly submit: Locator;
  readonly checkEmail: Locator;
  readonly code: Locator;
  readonly login: Locator;
  readonly errors: Locator;

  constructor(private readonly page: Page) {
    this.heading = page.getByRole('heading', { name: 'Créer mon compte' });
    this.firstName = page.getByLabel('Ton prénom');
    this.email = page.getByLabel('Ton adresse e-mail');
    this.parentEmail = page.getByLabel('L’adresse e-mail d’un parent');
    this.dataNoticeRead = page.getByRole('checkbox');
    this.dataNoticeLink = page.getByRole('button', { name: 'ce qu’on fait de mes données' });
    this.dataNotice = page.getByRole('dialog', { name: 'Tes données' });
    this.closeDataNotice = page.getByRole('button', { name: 'J’ai compris' });
    this.submit = page.getByRole('button', { name: 'Recevoir mon lien' });
    this.checkEmail = page.getByRole('heading', { name: 'Regarde ta boîte mail' });
    this.code = page.getByLabel(/tape le code/i);
    this.login = page.getByRole('button', { name: 'Me connecter' });
    this.errors = page.getByRole('alert');
  }

  // une carte par classe ouverte, nommée par sa classe (« 3ème Brevet 2027 »)
  track(programme: string) {
    return this.page.getByRole('radio', { name: new RegExp(`^${programme}`) });
  }

  async goto() {
    await this.page.goto('/inscription/eleve');
  }

  async fill({
    firstName,
    email,
    parentEmail,
  }: Record<'firstName' | 'email' | 'parentEmail', string>) {
    await this.firstName.fill(firstName);
    await this.email.fill(email);
    await this.track('3ème').check();
    await this.parentEmail.fill(parentEmail);
    await this.dataNoticeRead.check();
  }
}
