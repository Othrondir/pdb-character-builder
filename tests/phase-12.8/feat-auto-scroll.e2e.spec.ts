import { test, expect, type Page } from '@playwright/test';

// Phase 12.8-03 / quick 260702-a1e — Dotes multi-slot UX regression guard.
// F3 (D-04): one unified feat list remains active after each slot fills.
// F4 (D-05 + D-06): per-chip × deselect on FeatSummaryCard.
//
// Fixture helper mirrors tests/phase-12.8/skill-scroll-snap.e2e.spec.ts:
//   - Race + alignment emit `<button role="option">` via <OptionList>.
//   - Each origin step requires an explicit `Aceptar` commit click.
//   - Class picker rows expose a stable `data-class-id` attribute.
//   - Sub-step chips carry `data-substep="class|skills|feats"`.
//
// Elfo + Guerrero L1 is the canonical UAT fixture:
//   - budget.featSlots.total === 2 (class-bonus + general) so the
//     FeatSummaryCard collapses after both picks.
//   - no race-feat bonus slot (unlike Humano), so store capacity
//     matches budget exactly.

async function seedFixtureAndEnterDotes(page: Page): Promise<void> {
  await page.goto('/');
  await page.evaluate(async () => {
    window.localStorage.clear();
    const dbs = ['planner-db', 'character-builder'];
    await Promise.all(
      dbs.map(
        (name) =>
          new Promise<void>((resolve) => {
            const req = indexedDB.deleteDatabase(name);
            req.onsuccess = () => resolve();
            req.onerror = () => resolve();
            req.onblocked = () => resolve();
          }),
      ),
    );
  });
  await page.reload();

  // Race → Elfo (OptionList → button role="option").
  await page.getByRole('option', { name: 'Elfo', exact: true }).click();
  await page.getByRole('button', { name: 'Aceptar', exact: true }).click();

  // Alignment → Neutral puro.
  await page.getByRole('option', { name: 'Neutral puro', exact: true }).click();
  await page.getByRole('button', { name: 'Aceptar', exact: true }).click();

  // Atributos → Aceptar (defaults) → lands on L1 class picker.
  await page.getByRole('button', { name: 'Aceptar', exact: true }).click();

  // Clase L1 → Guerrero (class:fighter).
  await page.locator('[data-class-id="class:fighter"]').click();

  // Switch to Dotes sub-step (data-substep="feats") for L1.
  await page.locator('[data-substep="feats"]').click();
  await page.waitForSelector('[data-slot-section="feats"]');
}

test.describe('F3 — Unified feat list for multi-slot levels', () => {
  test('the single feat section stays mounted after a class-compatible click', async ({
    page,
  }) => {
    await seedFixtureAndEnterDotes(page);

    await expect(page.locator('[data-slot-section]')).toHaveCount(1);
    await expect(page.locator('[data-slot-section="feats"]')).toBeVisible();

    await page.locator('[data-slot-section="feats"] [data-feat-id="feat:carrera"]').click();

    await expect(page.locator('[data-slot-section]')).toHaveCount(1);
    await expect(page.locator('[data-slot-section="feats"]')).toBeVisible();
    await expect(page.locator('[data-slot-section="general"]')).toHaveCount(0);
  });

  test('clicking another row in the same list fills both slots (counter 2/2, distinct chips)', async ({
    page,
  }) => {
    await seedFixtureAndEnterDotes(page);

    const firstClassRow = page.locator(
      '[data-slot-section="feats"] [data-feat-id="feat:carrera"]',
    );
    const classLabelText =
      (await firstClassRow.locator('.feat-picker__label').textContent())?.trim() ?? '';
    await firstClassRow.click();

    const firstGeneralRow = page.locator(
      '[data-slot-section="feats"] [data-feat-id="feat:alertness"]',
    );
    const generalLabelText =
      (await firstGeneralRow.locator('.feat-picker__label').textContent())?.trim() ?? '';
    await firstGeneralRow.click();

    // Elfo + Guerrero L1 budget.featSlots.total === 2 → collapses to
    // <FeatSummaryCard> once both slots fill.
    const summaryCard = page.locator('.feat-summary-card');
    await expect(summaryCard).toBeVisible({ timeout: 2000 });

    const chipLabels = await summaryCard
      .locator('.feat-summary-card__label')
      .allTextContents();
    expect(chipLabels).toHaveLength(2);
    expect(chipLabels.some((l) => l.includes(classLabelText))).toBe(true);
    expect(chipLabels.some((l) => l.includes(generalLabelText))).toBe(true);
  });
});

test.describe('F4 — FeatSummaryCard per-chip × deselect', () => {
  test('class-bonus chip × empties the class slot and re-renders the sheet', async ({
    page,
  }) => {
    await seedFixtureAndEnterDotes(page);
    await page
      .locator(
        '[data-slot-section="feats"] [data-feat-id="feat:carrera"]',
      )
      .click();
    await page
      .locator(
        '[data-slot-section="feats"] [data-feat-id="feat:alertness"]',
      )
      .click();
    await expect(page.locator('.feat-summary-card')).toBeVisible({ timeout: 2000 });

    // Click the × on the class-bonus chip.
    await page.locator('[data-testid="deselect-chip-class-bonus-0"]').click();

    // Card unmounts; the full sheet re-renders.
    await expect(page.locator('.feat-summary-card')).toBeHidden({ timeout: 2000 });
    await expect(page.locator('[data-slot-section="feats"]')).toBeVisible();
  });

  test('general chip × empties the general slot without clearing the class slot', async ({
    page,
  }) => {
    await seedFixtureAndEnterDotes(page);
    await page
      .locator(
        '[data-slot-section="feats"] [data-feat-id="feat:carrera"]',
      )
      .click();
    await page
      .locator(
        '[data-slot-section="feats"] [data-feat-id="feat:alertness"]',
      )
      .click();
    await expect(page.locator('.feat-summary-card')).toBeVisible({ timeout: 2000 });

    const classLabelBefore = (
      await page
        .locator(
          '.feat-summary-card__item[data-slot-kind="class-bonus"] .feat-summary-card__label',
        )
        .textContent()
    )?.trim();

    // Click the × on the general chip.
    await page.locator('[data-testid="deselect-chip-general-0"]').click();

    await expect(page.locator('.feat-summary-card')).toBeHidden({ timeout: 2000 });

    // After re-render, the unified list shows the still-chosen class row.
    const chosenClassRow = page
      .locator('[data-slot-section="feats"] button.feat-picker__row--chosen')
      .first();
    const chosenClassLabel = (
      await chosenClassRow.locator('.feat-picker__label').textContent()
    )?.trim();
    expect(chosenClassLabel).toBe(classLabelBefore);
  });
});
