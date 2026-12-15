import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

test.describe('design system', () => {
  test('est servi par le build, sans violation WCAG', async ({ page }) => {
    await page.goto('/ds');

    await expect(page.getByRole('heading', { level: 1, name: 'Design system' })).toBeVisible();
    const results = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
      .analyze();
    expect(results.violations).toEqual([]);
  });
});
