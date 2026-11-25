import type { Locator, Page } from '@playwright/test';

export class SessionPage {
  readonly currentStep: Locator;
  readonly lesson: Locator;
  readonly read: Locator;
  readonly quit: Locator;
  readonly outline: Locator;

  constructor(private readonly page: Page) {
    this.currentStep = page.getByRole('listitem').and(page.locator('[aria-current="step"]'));
    this.lesson = page.getByRole('article');
    this.read = page.getByRole('button', { name: 'J’ai lu, à la feuille' });
    this.quit = page.getByRole('link', { name: 'Quitter, je reprendrai plus tard' });
    this.outline = page.getByRole('navigation', { name: 'Plan de la fiche' });
  }

  heading(name: string) {
    return this.page.getByRole('heading', { name });
  }
}
