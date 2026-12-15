import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

import { HomePage } from './pages/home.page';

test.describe('accueil', () => {
  test('présente le site et mène à l’inscription', async ({ page }) => {
    const home = new HomePage(page);
    await home.goto();

    await expect(home.heading).toHaveText('Ton programme, une petite séance à la fois.');
    await expect(page).toHaveTitle('Ton programme, une petite séance à la fois · Nitroz');
    await expect(home.classLine).toHaveText('Du CM1 à la 2nde.');
    await expect(home.signUp).toHaveAttribute('href', '/inscription');
    await expect(home.signIn).toHaveAttribute('href', '/connexion');
  });

  test('liste les matières lues dans les chapitres par l’API', async ({ page }) => {
    const home = new HomePage(page);
    await home.goto();

    await expect(home.classChoice).toHaveText(['CM1', '4ème', '3ème', '2nde']);
    // la 2nde, qui a le plus de chapitres, est montrée d'abord : ses neuf matières
    await expect(home.subjects).toHaveCount(9);
    await expect(page.getByText('Mathématiques')).toBeVisible();
    await expect(page.getByText('SNT', { exact: true })).toBeVisible();
  });

  test('ne défile pas horizontalement sur téléphone', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    const home = new HomePage(page);
    await home.goto();
    await expect(home.subjects).toHaveCount(9);

    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBe(0);
  });
});

// Un écran ajouté au parcours s'ajoute ici.
test.describe('accessibilité', () => {
  test('les écrans ne portent aucune violation', async ({ page }) => {
    const home = new HomePage(page);
    await home.goto();
    await expect(home.subjects).toHaveCount(9);

    const results = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
      .analyze();

    expect(results.violations).toEqual([]);
  });
});
