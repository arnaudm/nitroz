import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

import { createStudent } from './fixtures/accounts';
import { TodayPage } from './pages/today.page';

const audit = async (page: import('@playwright/test').Page) => {
  const results = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
    .analyze();
  expect(results.violations).toEqual([]);
};

test.describe('réglages et compte', () => {
  test('l’élève change son prénom depuis ses réglages', async ({ page }) => {
    const { token } = await createStudent({ onboarded: true });
    const today = new TodayPage(page);
    await today.loginWith(token);

    await page.getByRole('link', { name: 'Mes réglages' }).click();
    await expect(page.getByRole('heading', { name: 'Tes réglages' })).toBeVisible();
    await audit(page);
    await page.getByRole('textbox', { name: /Prénom/ }).fill('Léon');
    await page.getByRole('switch', { name: /Animations réduites/ }).check();
    await page.getByRole('button', { name: 'Enregistrer' }).click();
    await expect(page.getByText('Enregistré')).toBeVisible();
    await expect(page.locator('html')).toHaveAttribute('data-reduced-motion', '');

    await page.getByRole('link', { name: 'Aujourd’hui' }).first().click();
    await expect(today.heading).toHaveText('Salut Léon, voici tes séances');
  });

  test('l’élève se déconnecte depuis son compte', async ({ page }) => {
    const { token } = await createStudent({ onboarded: true });
    await new TodayPage(page).loginWith(token);

    await page.getByRole('link', { name: 'Mes réglages' }).click();
    await page.getByRole('link', { name: /Mon compte/ }).click();
    await expect(page.getByRole('heading', { name: 'Ton compte' })).toBeVisible();
    await audit(page);
    await page.getByRole('button', { name: 'Me déconnecter' }).click();

    await expect(page).toHaveURL(/\/$/);
    await page.goto('/aujourdhui');
    await expect(page).toHaveURL(/\/connexion$/);
  });

  test('l’élève supprime son compte', async ({ page }) => {
    const { token } = await createStudent({ onboarded: true });
    await new TodayPage(page).loginWith(token);
    await page.goto('/compte');

    await page.getByRole('button', { name: 'Supprimer mon compte' }).click();
    await page.getByRole('button', { name: 'Confirmer : tout supprimer' }).click();

    await expect(page).toHaveURL(/\/$/);
    await page.goto('/aujourdhui');
    await expect(page).toHaveURL(/\/connexion$/);
  });
});
