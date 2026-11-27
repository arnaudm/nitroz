import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

import { createStudent } from './fixtures/accounts';
import { TodayPage } from './pages/today.page';

const LABEL = 'Explique-moi comme si j’avais 5 ans';

test.describe('explications et autre matière', () => {
  test('réexplique un encadré de la fiche, avec des mots simples', async ({ page }) => {
    const { token } = await createStudent({ onboarded: true });
    const today = new TodayPage(page);
    await today.loginWith(token);
    await today.start.click();

    const bubbles = page.getByRole('button', { name: LABEL });
    await expect(bubbles).toHaveCount(5);
    await bubbles.first().click();

    await expect(page.getByText('Dit autrement')).toBeVisible();
    await expect(page.getByText(/c'est comme une recette/).filter({ visible: true })).toBeVisible();
    await page.getByRole('button', { name: 'Encore plus simple' }).click();
    await expect(
      page.getByText(/d'abord les boîtes, ensuite les ×/).filter({ visible: true }),
    ).toBeVisible();

    const results = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
      .analyze();
    expect(results.violations).toEqual([]);

    // toujours pas compris : le parent le verra
    await page.getByRole('button', { name: 'Toujours pas compris' }).click();
    await expect(
      page.getByText('Noté : ton parent verra que ce point est à reprendre ensemble.'),
    ).toBeVisible();

    await page.getByRole('button', { name: 'J’ai compris' }).click();
    await expect(page.getByText('Dit autrement')).toBeHidden();
  });

  test('choisit une autre matière que celle proposée et la lance', async ({ page }) => {
    const { token } = await createStudent({ onboarded: true });
    const today = new TodayPage(page);
    await today.loginWith(token);

    await page.getByRole('link', { name: 'Plutôt une autre matière ?' }).click();
    await expect(page.getByRole('heading', { name: 'Quelle matière ?' })).toBeVisible();
    await page.getByRole('button', { name: /Français/ }).click();
    await expect(page.getByText('Un autre chapitre de Français')).toBeVisible();

    const results = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
      .analyze();
    expect(results.violations).toEqual([]);

    await page.getByRole('button', { name: 'Lancer la séance' }).click();
    await expect(page).toHaveURL(/\/chapitre\/F01\/seance\/cours$/);
    await expect(page.getByRole('heading', { name: /^F01 · / })).toBeVisible();
  });
});
