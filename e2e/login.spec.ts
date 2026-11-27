import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

test.describe('connexion', () => {
  test('mène de l’accueil à la connexion, puis à la boîte mail', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('link', { name: 'J’ai déjà un compte' }).click();
    await expect(page.getByRole('heading', { name: 'Se connecter' })).toBeVisible();

    // Une adresse inconnue reçoit la même réponse : on ne révèle pas qui a un compte
    await page.getByLabel('Adresse e-mail').fill(`personne-${Date.now()}@nitroz.test`);
    await page.getByRole('button', { name: 'Recevoir mon lien' }).click();

    await expect(page.getByRole('heading', { name: 'Regarde ta boîte mail' })).toBeVisible();
  });

  test('ne porte aucune violation d’accessibilité', async ({ page }) => {
    await page.goto('/connexion');
    await expect(page.getByRole('heading', { name: 'Se connecter' })).toBeVisible();

    const results = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
      .analyze();

    expect(results.violations).toEqual([]);
  });
});
