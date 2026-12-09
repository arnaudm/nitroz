import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import type { Page } from '@playwright/test';

import { createStudent } from './fixtures/accounts';
import { PlacementPage } from './pages/placement.page';
import { TodayPage } from './pages/today.page';

// Le bilan d'entrée (US-59). Le CM1 en a un par matière : c'est par lui qu'on atteint
// l'écran, pas le sujet du test.
const WITH_PLACEMENT = 'cm1-2026-2027';

const noViolation = async (page: Page) => {
  const { violations } = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa']).analyze();
  return violations;
};

test.describe('faisons le point', () => {
  test('passe avant toute séance, dit par où commencer, sans violation d’accessibilité', async ({
    page,
  }) => {
    const { token } = await createStudent({ onboarded: true, track: WITH_PLACEMENT });
    const today = new TodayPage(page);
    const placement = new PlacementPage(page);

    await today.loginWith(token);

    await expect(today.heading).toHaveText('Salut Léo, on commence par faire le point');
    // aucune séance n'est proposée tant que le bilan n'est pas passé : il ne se saute pas
    await expect(today.start).toBeHidden();
    await placement.card.click();

    await expect(placement.intro).toHaveText('Faisons le point');
    await expect(placement.reassurance).toBeVisible();
    expect(await noViolation(page)).toEqual([]);
    await placement.start.click();

    await expect(placement.next).toBeVisible();
    expect(await noViolation(page)).toEqual([]);

    // les exercices s'enchaînent : on remplit et on avance, jusqu'à celui qui conclut
    for (let seen = 1; await placement.next.isVisible(); seen++) {
      for (const field of await placement.fields().all()) {
        await field.fill('7');
      }
      await placement.next.click();
      // l'exercice suivant a pris la place : son bouton d'envoi est prêt. Le total vient du
      // bilan du parcours, pas du test : son nombre d'exercices se règle dans la fiche.
      await expect(placement.position).toHaveText(new RegExp(`^Exercice ${seen + 1} sur \\d+$`));
      await expect(placement.next.or(placement.finish)).toBeEnabled();
    }
    for (const field of await placement.fields().all()) {
      await field.fill('7');
    }
    await placement.finish.click();

    await expect(placement.done).toHaveText('C’est noté, merci !');
    await expect(placement.firstChapter.or(placement.toToday)).toBeVisible();

    // le CM1 a deux bilans : celui de français entre dans la file à son tour, comme une
    // séance, et s'annonce sans être ouvrable tant que la séance de maths passe devant (US-59)
    await page.goto('/aujourdhui');
    await expect(page.getByText('Faisons le point · Français')).toBeVisible();
    await expect(placement.card).toHaveCount(0);
  });
});
