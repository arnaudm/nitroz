import type { Locator, Page } from '@playwright/test';

export class SessionPage {
  readonly currentStep: Locator;
  readonly lesson: Locator;
  readonly read: Locator;
  readonly quit: Locator;
  readonly submit: Locator;
  readonly counter: Locator;
  readonly outline: Locator;

  constructor(private readonly page: Page) {
    this.currentStep = page.getByRole('listitem').and(page.locator('[aria-current="step"]'));
    this.lesson = page.getByRole('article');
    this.read = page.getByRole('button', { name: 'J’ai lu, à la feuille' });
    this.quit = page.getByRole('link', { name: 'Quitter, je reprendrai plus tard' });
    this.submit = page.getByRole('button', { name: 'Valider ma feuille' });
    this.counter = page.getByText(/réponses? sur \d+/);
    this.outline = page.getByRole('navigation', { name: 'Plan de la fiche' });
  }

  field(name: string) {
    return this.lesson.getByRole('textbox', { name });
  }

  // une option d'un choix unique : « a) La Première Guerre mondiale commence en 1916. : Faux »
  option(name: string) {
    return this.lesson.getByRole('radio', { name });
  }

  // Remplit chaque champ de la feuille, et coche la première option de chaque groupe
  async fillAll() {
    for (const box of await this.lesson.getByRole('textbox').all()) {
      await box.fill('12');
    }
    const checked = new Set<string>();
    const options = this.lesson.getByRole('checkbox').or(this.lesson.getByRole('radio'));
    for (const box of await options.all()) {
      const group = (await box.getAttribute('aria-label'))?.split(' : ')[0] ?? '';
      if (!checked.has(group)) {
        checked.add(group);
        await box.check();
      }
    }
  }

  heading(name: string) {
    return this.page.getByRole('heading', { name });
  }
}
