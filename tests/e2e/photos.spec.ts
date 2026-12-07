import { expect, test, type Page } from '@playwright/test';

const tiles = (page: Page) => page.locator('#photos li.item');
const shown = (page: Page) => page.locator('#photos li.item:not([hidden])');

test.describe('photographs', () => {
  test('sit after Work, with a header link and buttons for each category', async ({ page }) => {
    await page.goto('/');
    const ids = await page.locator('main > section[id]').evaluateAll((s) => s.map((e) => e.id));
    expect(ids.indexOf('photos')).toBe(ids.indexOf('work') + 1);
    await expect(page.locator('header a[href="#photos"]')).toHaveText('Photos');
    const filters = page.locator('[data-filters] button');
    await expect(filters).toHaveText(['All', 'Travel', 'Product', 'Events']);
    await expect(filters.first()).toHaveAttribute('aria-pressed', 'true');
  });

  test('show 12 first, and "Show more" adds the rest', async ({ page }) => {
    await page.goto('/');
    const total = await tiles(page).count();
    expect(total).toBeGreaterThan(12);
    await expect(shown(page)).toHaveCount(12);
    await page.getByRole('button', { name: 'Show more' }).click();
    await expect(shown(page)).toHaveCount(Math.min(24, total));
    await expect(page.locator('[data-status]')).toHaveText(`Showing ${String(total)} photos`);
    if (total <= 24) await expect(page.getByRole('button', { name: 'Show more' })).toBeHidden();
    // Focus moves to the first newly shown photo.
    await expect(shown(page).nth(12).locator('a')).toBeFocused();
  });

  test('a category button shows only that category', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: 'Product', exact: true }).click();
    await expect(page.getByRole('button', { name: 'Product', exact: true })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    const categories = await shown(page).evaluateAll((li) =>
      li.map((e) => (e as HTMLElement).dataset['category']),
    );
    expect(categories.length).toBeGreaterThan(0);
    expect(new Set(categories)).toEqual(new Set(['Product']));
    await expect(page.locator('[data-status]')).toContainText('product photo');
  });

  test('rows fill the width without overlap, and keep each photo’s shape', async ({ page }) => {
    await page.goto('/');
    const boxes = await shown(page).evaluateAll((li) =>
      li.map((e) => e.getBoundingClientRect().toJSON() as DOMRect),
    );
    const grid = await page.locator('[data-grid]').evaluate((e) => e.getBoundingClientRect().right);
    const rows = new Map<number, DOMRect[]>();
    for (const b of boxes) rows.set(Math.round(b.top), [...(rows.get(Math.round(b.top)) ?? []), b]);
    const ordered = [...rows.values()];
    // Every row but the last ends at the grid's right edge, and photos in a row share one height.
    for (const row of ordered.slice(0, -1)) {
      expect(Math.abs(Math.max(...row.map((b) => b.right)) - grid)).toBeLessThanOrEqual(2);
      for (const b of row)
        expect(Math.abs(b.height - (row[0]?.height ?? 0))).toBeLessThanOrEqual(2);
    }
    for (const [i, a] of boxes.entries()) {
      for (const b of boxes.slice(i + 1)) {
        const apart =
          a.right <= b.left + 0.5 ||
          b.right <= a.left + 0.5 ||
          a.bottom <= b.top + 0.5 ||
          b.bottom <= a.top + 0.5;
        expect(apart).toBe(true);
      }
    }
  });

  test('the viewer opens a photo large, steps with the arrows and closes back to it', async ({
    page,
  }) => {
    await page.goto('/');
    const second = shown(page).nth(1).locator('a');
    await second.click();
    const viewer = page.locator('#viewer');
    await expect(viewer).toBeVisible();
    await expect(viewer.locator('[data-count]')).toHaveText('2 of 12');
    await expect(viewer.locator('[data-image]')).toHaveAttribute(
      'alt',
      (await second.locator('img').getAttribute('alt')) ?? '',
    );
    await page.keyboard.press('ArrowRight');
    await expect(viewer.locator('[data-count]')).toHaveText('3 of 12');
    await page.getByRole('button', { name: 'Previous photo' }).click();
    await page.getByRole('button', { name: 'Previous photo' }).click();
    // Wraps from the first to the last.
    await page.keyboard.press('ArrowLeft');
    await expect(viewer.locator('[data-count]')).toHaveText('12 of 12');
    await page.keyboard.press('Escape');
    await expect(viewer).toBeHidden();
    await expect(second).toBeFocused();
    await second.click();
    await page.getByRole('button', { name: 'Close photo' }).click();
    await expect(viewer).toBeHidden();
  });

  test('hover zooms the picture inside its frame, which does not move', async ({ page }, info) => {
    test.skip(info.project.name !== 'desktop', 'hover is a desktop behaviour');
    await page.goto('/');
    const tile = shown(page).first();
    await tile.scrollIntoViewIfNeeded();
    const before = await tile.boundingBox();
    await tile.hover();
    await page.waitForTimeout(400);
    expect(await tile.boundingBox()).toEqual(before);
    await expect(tile.locator('img')).not.toHaveCSS('transform', 'none');
    await expect(tile).toHaveCSS('overflow', 'hidden');
  });

  for (const theme of ['night', 'day'] as const) {
    test(`the open viewer is accessible in ${theme}`, async ({ page }) => {
      const { default: AxeBuilder } = await import('@axe-core/playwright');
      await page.goto('/');
      await page.evaluate((t) => {
        document.documentElement.dataset['theme'] = t;
      }, theme);
      await shown(page).first().locator('a').click();
      const results = await new AxeBuilder({ page }).include('#viewer').analyze();
      const bad = results.violations.filter(
        (v) => v.impact === 'serious' || v.impact === 'critical',
      );
      expect(bad.map((v) => v.id)).toEqual([]);
    });
  }
});

test.describe('photographs without JavaScript', () => {
  test.use({ javaScriptEnabled: false });
  test('show every photo, each linking to its large file, with no filter buttons', async ({
    page,
  }) => {
    await page.goto('/');
    const total = await tiles(page).count();
    await expect(shown(page)).toHaveCount(total);
    await expect(page.locator('[data-filters]')).toBeHidden();
    await expect(page.getByRole('button', { name: 'Show more' })).toBeHidden();
    const href = await page.locator('#photos a.photo').first().getAttribute('href');
    expect(href).toMatch(/\.(svg|webp|jpe?g|avif)$/);
  });
});
