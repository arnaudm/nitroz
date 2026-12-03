import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import type { Page } from '@playwright/test';

import { createStudent } from './fixtures/accounts';
import { SessionPage } from './pages/session.page';
import { TodayPage } from './pages/today.page';

const audit = async (page: Page) => {
  const results = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
    .analyze();
  expect(results.violations).toEqual([]);
};

test.describe('mes chapitres', () => {
  test('invite aux séances du jour tant que rien n’est commencé', async ({ page }) => {
    const { token } = await createStudent({ onboarded: true });
    await new TodayPage(page).loginWith(token);

    await page.getByRole('link', { name: 'Mes chapitres' }).click();

    await expect(page.getByText(/apparaissent ici dès ta première séance/)).toBeVisible();
  });

  test('retrouve un chapitre, le relit et le travaille quand on veut', async ({ page }) => {
    const { token } = await createStudent({
      onboarded: true,
      progress: [
        { chapter: 'M01', stars: 1, nextKind: 'worksheet2', dueInDays: 2 },
        { chapter: 'F01', stars: 3, nextKind: null },
      ],
    });
    await new TodayPage(page).loginWith(token);
    await page.getByRole('link', { name: 'Mes chapitres' }).click();

    await expect(page.getByText('Feuille 2, dans 2 jours')).toBeVisible();
    // les chapitres terminés attendent à part, repliés
    await page.getByRole('button', { name: 'Terminés (1)' }).click();
    await expect(page.getByRole('heading', { name: 'Français', level: 3 })).toBeVisible();
    await audit(page);
    await page.getByRole('link', { name: /M01.+Calculs de base/ }).click();

    await expect(page).toHaveURL(/\/chapitre\/M01$/);
    await expect(
      page.getByText('Prochaine étape : feuille 2, dans 2 jours. Elle marche mieux en attendant.'),
    ).toBeVisible();
    await expect(page.getByRole('button', { name: 'Travailler ce chapitre' })).toHaveCount(0);
    const menu = page.getByRole('navigation', { name: 'Menu' });
    await expect(menu.getByRole('link', { name: 'Mes chapitres' })).toHaveAttribute(
      'aria-current',
      'page',
    );
    // les PDF de la fiche et des feuilles, jamais le corrigé
    const pdf = page.getByRole('link', { name: 'PDF : Fiche de cours' });
    const response = await page.request.get((await pdf.getAttribute('href'))!);
    expect(response.headers()['content-type']).toContain('pdf');
    await expect(page.getByRole('link', { name: /corrigé/i })).toHaveCount(0);
    await audit(page);

    await page.getByRole('link', { name: 'Relire le cours' }).click();
    await expect(page.getByRole('heading', { name: '1. Les priorités opératoires' })).toBeVisible();
    await expect(
      page.getByRole('button', { name: 'Explique-moi comme si j’avais 5 ans' }),
    ).toHaveCount(5);
    await audit(page);

    // avant sa date, la feuille 2 se fait quand même, en second
    await page.getByRole('button', { name: 'Faire la feuille 2 maintenant' }).click();

    // la feuille 2 vient sans le cours
    const session = new SessionPage(page);
    await expect(page).toHaveURL(/\/seance\/feuille-2$/);
    await expect(session.currentStep).toContainText('Exercices');
    await expect(page.getByText('Feuille d’exercices 2')).toBeVisible();
  });
});
