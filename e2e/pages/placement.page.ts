import type { Locator, Page } from '@playwright/test';

export class PlacementPage {
  readonly intro: Locator;
  readonly done: Locator;
  readonly start: Locator;
  readonly next: Locator;
  readonly finish: Locator;
  readonly reassurance: Locator;
  readonly firstChapter: Locator;
  readonly toToday: Locator;
  readonly card: Locator;
  readonly position: Locator;

  constructor(private readonly page: Page) {
    this.intro = page.getByRole('heading', { level: 1, name: 'Faisons le point' });
    this.done = page.getByRole('heading', { level: 1, name: 'C’est noté, merci !' });
    this.start = page.getByRole('button', { name: 'C’est parti' });
    this.next = page.getByRole('button', { name: 'Exercice suivant' });
    this.finish = page.getByRole('button', { name: 'Voir par où commencer' });
    this.reassurance = page.getByText(/laisse les autres/);
    this.firstChapter = page.getByRole('link', { name: 'Voir ma première séance' });
    this.toToday = page.getByRole('link', { name: 'Voir mes séances' });
    // la carte du bilan sur « Aujourd'hui »
    this.card = page.getByRole('link', { name: 'C’est parti' });
    this.position = page.getByText(/^Exercice \d+ sur \d+$/);
  }

  // Les champs de l'exercice affiché
  fields() {
    return this.page.getByRole('textbox');
  }

  async goto() {
    await this.page.goto('/le-point');
  }
}
