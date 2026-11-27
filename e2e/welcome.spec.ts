import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import type { Page } from '@playwright/test';

import { createStudent } from './fixtures/accounts';
import { WelcomePage } from './pages/welcome.page';

const audit = async (page: Page) => {
  const results = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
    .analyze();
  expect(results.violations).toEqual([]);
};

test.describe('bienvenue', () => {
  test('se connecte par le lien, choisit son avatar et ses jours', async ({ page }) => {
    const { token } = await createStudent();
    const welcome = new WelcomePage(page);

    await welcome.loginWith(token);
    await expect(welcome.loggedIn).toBeVisible();
    await welcome.continue.click();

    await expect(page).toHaveURL(/\/bienvenue$/);
    await expect(welcome.avatarHeading).toBeVisible();
    await expect(welcome.next).toBeDisabled();
    await welcome.avatar('Dragon').check();
    await welcome.next.click();

    await expect(welcome.daysHeading).toBeVisible();
    await expect(welcome.day('lundi')).toBeChecked();
    await welcome.day('samedi').check();
    await welcome.start.click();

    await expect(page).toHaveURL(/\/aujourdhui$/);
    await expect(
      page.getByRole('heading', { level: 1, name: 'Salut Léo, voici tes séances' }),
    ).toBeVisible();
  });

  test('une page réservée mène à la connexion sans session', async ({ page }) => {
    await page.goto('/bienvenue');

    await expect(page).toHaveURL(/\/connexion$/);
    await expect(page.getByRole('heading', { name: 'Se connecter' })).toBeVisible();
  });

  test('le lien ne sert qu’une fois', async ({ page }) => {
    const { token } = await createStudent();
    const welcome = new WelcomePage(page);
    await welcome.loginWith(token);
    await expect(welcome.loggedIn).toBeVisible();

    await welcome.loginWith(token);

    await expect(page.getByRole('heading', { name: 'Ce lien a déjà servi' })).toBeVisible();
  });
});

test.describe('accessibilité', () => {
  test('la connexion par lien et la bienvenue ne portent aucune violation', async ({ page }) => {
    const { token } = await createStudent();
    const welcome = new WelcomePage(page);

    await welcome.loginWith(token);
    await expect(welcome.loggedIn).toBeVisible();
    await audit(page);

    await welcome.continue.click();
    await expect(welcome.avatarHeading).toBeVisible();
    await audit(page);

    await welcome.avatar('Chat').check();
    await welcome.next.click();
    await expect(welcome.daysHeading).toBeVisible();
    await audit(page);
  });
});
