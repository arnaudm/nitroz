import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

import { createAdmin, createStudent } from './fixtures/accounts';
import { TodayPage } from './pages/today.page';

test.describe('administration', () => {
  test('l’éditeur ouvre le tableau de bord depuis son compte', async ({ page }) => {
    const { token } = await createAdmin();
    await new TodayPage(page).loginWith(token);

    await page.goto('/compte');
    await page.getByRole('link', { name: 'Administration' }).click();

    await expect(page).toHaveURL(/\/admin$/);
    await expect(page.getByRole('heading', { name: 'Administration', level: 1 })).toBeVisible();
    await expect(page.getByText('Élèves inscrits')).toBeVisible();
    const results = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
      .analyze();
    expect(results.violations).toEqual([]);

    // les erreurs signalées dans les fiches, à traiter
    await page.getByRole('link', { name: /^Signalements à traiter/ }).click();
    await expect(page.getByRole('heading', { name: 'Signalements', level: 1 })).toBeVisible();
    const reports = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
      .analyze();
    expect(reports.violations).toEqual([]);
  });

  test('l’éditeur retrouve un compte et lui envoie un lien de connexion', async ({ page }) => {
    const { email } = await createStudent({ onboarded: true });
    const { token } = await createAdmin();
    await new TodayPage(page).loginWith(token);

    await page.goto('/admin');
    await page.getByRole('link', { name: 'Retrouver un compte pour le dépanner' }).click();
    await page.getByRole('searchbox', { name: 'Adresse e-mail ou prénom' }).fill(email);
    await page.getByRole('link', { name: new RegExp(email) }).click();

    await expect(page.getByRole('heading', { name: email, level: 1 })).toBeVisible();
    await page.getByRole('button', { name: 'Envoyer un lien de connexion' }).click();
    const dialog = page.getByRole('dialog', { name: 'Envoyer un lien de connexion' });
    await dialog.getByRole('button', { name: 'Envoyer le lien' }).click();
    await expect(dialog.getByText('C’est fait.')).toBeVisible();
    await dialog.getByRole('button', { name: 'Fermer' }).click();
    const results = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
      .analyze();
    expect(results.violations).toEqual([]);
  });

  test('pour un élève, l’administration n’existe pas', async ({ page }) => {
    const { token } = await createStudent({ onboarded: true });
    await new TodayPage(page).loginWith(token);

    await page.goto('/admin');

    await expect(page.getByRole('heading', { name: 'Cette page n’existe pas' })).toBeVisible();
  });
});
