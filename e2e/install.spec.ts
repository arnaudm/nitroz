import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import type { Page } from '@playwright/test';

import { createStudent } from './fixtures/accounts';
import { HomePage } from './pages/home.page';
import { TodayPage } from './pages/today.page';

const audit = async (page: Page) => {
  const results = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
    .analyze();
  expect(results.violations).toEqual([]);
};

const themeColor = (page: Page) =>
  page.evaluate(() => document.querySelector('meta[name="theme-color"]')?.getAttribute('content'));

// Chrome ne propose pas l'installation à un navigateur piloté : on rejoue sa proposition
const offerInstall = (page: Page) =>
  page.evaluate(() => {
    const event = Object.assign(new Event('beforeinstallprompt', { cancelable: true }), {
      prompt: () => Promise.resolve(),
      userChoice: Promise.resolve({ outcome: 'accepted' }),
    });
    window.dispatchEvent(event);
  });

test.describe('Nitroz sur l’écran d’accueil', () => {
  test('le build sert le manifeste et ses icônes, et la barre d’état suit l’affichage', async ({
    page,
    request,
  }) => {
    const home = new HomePage(page);
    await home.goto();
    await expect(home.subjects).toHaveCount(9);

    const href = await page.evaluate(
      () => document.querySelector('link[rel="manifest"]')?.getAttribute('href') ?? null,
    );
    expect(href).toBe('/manifest.webmanifest');
    const response = await request.get(href!);
    expect(response.ok()).toBe(true);
    const manifest = await response.json();
    expect(manifest).toMatchObject({ name: 'Nitroz', start_url: '/', display: 'standalone' });
    for (const icon of manifest.icons) {
      const image = await request.get(icon.src);
      expect(image.ok(), icon.src).toBe(true);
      expect(image.headers()['content-type']).toBe('image/png');
    }

    expect(await themeColor(page)).toBe('#12152a');
    await page.getByRole('button', { name: 'Passer en affichage clair' }).click();
    expect(await themeColor(page)).toBe('#f4f2fb');
    await page.reload();
    await expect(home.subjects).toHaveCount(9);
    expect(await themeColor(page)).toBe('#f4f2fb');
  });

  test('l’élève ajoute Nitroz à son écran d’accueil depuis ses réglages', async ({ page }) => {
    const { token } = await createStudent({ onboarded: true });
    await new TodayPage(page).loginWith(token);
    await page.getByRole('link', { name: 'Mes réglages' }).click();
    await expect(page.getByRole('heading', { name: 'Tes réglages' })).toBeVisible();
    // un navigateur qui ne propose rien : pas de carte
    await expect(page.getByRole('heading', { name: 'Nitroz sur ton écran d’accueil' })).toHaveCount(
      0,
    );

    await offerInstall(page);
    const card = page.getByRole('heading', { name: 'Nitroz sur ton écran d’accueil' });
    await expect(card).toBeVisible();
    await audit(page);

    await page.getByRole('button', { name: 'Ajouter à l’écran d’accueil' }).click();
    await expect(card).toHaveCount(0);
  });
});
