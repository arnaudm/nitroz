import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

import { createStudent } from './fixtures/accounts';
import { SessionPage } from './pages/session.page';
import { TodayPage } from './pages/today.page';

test.describe('expressions mathématiques', () => {
  test('la réponse s’écrit au clavier de maths, est gardée, sans rien que la politique de sécurité bloque', async ({
    page,
  }) => {
    const blocked: string[] = [];
    page.on('console', (message) => {
      if (message.type() === 'error' && /Content Security Policy|Refused/i.test(message.text())) {
        blocked.push(message.text());
      }
    });
    const { token } = await createStudent({
      onboarded: true,
      progress: [{ chapter: 'M05', stars: 1, nextKind: 'worksheet2', dueInDays: 0 }],
    });
    const today = new TodayPage(page);
    const session = new SessionPage(page);
    await today.loginWith(token);
    await today.start.click();

    // MathLive reporte le nom du champ sur sa zone de saisie interne : le premier est le champ
    const field = session.lesson.getByLabel('a) 5(2x+3)=').first();
    await expect(field).toBeVisible();
    // le clavier de maths s'ouvre au toucher, une fois MathLive chargé
    await expect(async () => {
      await field.click();
      await expect(page.getByText('a/b', { exact: true })).toBeVisible({ timeout: 1000 });
    }).toPass();
    const saved = page.waitForResponse(
      (r) => r.url().includes('/answers/') && (r.request().postData() ?? '').includes('10x+15'),
    );
    await page.keyboard.type('10x+15');
    await expect
      .poll(() => field.evaluate((el) => (el as HTMLElement & { value: string }).value))
      .toBe('10x+15');

    const results = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
      .analyze();
    expect(results.violations).toEqual([]);

    // la réponse est gardée : elle revient après un rechargement
    await saved;
    await page.reload();
    await expect
      .poll(() =>
        session.lesson
          .getByLabel('a) 5(2x+3)=')
          .first()
          .evaluate((el) => (el as HTMLElement & { value: string }).value),
      )
      .toBe('10x+15');
    expect(blocked).toEqual([]);
  });
});
