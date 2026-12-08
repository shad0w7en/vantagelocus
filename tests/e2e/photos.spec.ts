import { expect, test, type Page } from '@playwright/test';

const tiles = (page: Page) => page.locator('#photos li.item');
const shown = (page: Page) => page.locator('#photos li.item:not([hidden])');
/** How many photos and rows show, and how far the last row shown falls short of the right edge. */
const rowsShown = (page: Page) =>
  page.locator('[data-grid]').evaluate((grid) => {
    const boxes = [...grid.querySelectorAll(':scope > li:not([hidden])')].map((li) =>
      li.getBoundingClientRect(),
    );
    const tops = [...new Set(boxes.map((b) => Math.round(b.top)))].sort((a, b) => a - b);
    const last = boxes.filter((b) => Math.round(b.top) === tops.at(-1));
    return {
      count: boxes.length,
      rows: tops.length,
      rightGap: grid.getBoundingClientRect().right - Math.max(...last.map((b) => b.right)),
    };
  });

test.describe('photographs', () => {
  test('sit after Work, with a header link and buttons for each category', async ({ page }) => {
    await page.goto('/');
    const ids = await page.locator('main > section[id]').evaluateAll((s) => s.map((e) => e.id));
    expect(ids.indexOf('photos')).toBe(ids.indexOf('work') + 1);
    await expect(page.locator('header a[href="#photos"]')).toHaveText('Photos');
    const filters = page.locator('[data-filters] button');
    await expect(filters).toHaveText(['All', 'Travel', 'Portraits', 'Sports', 'Food']);
    await expect(filters.first()).toHaveAttribute('aria-pressed', 'true');
  });

  test('show two full rows first, and "Show more" adds two rows at a time', async ({ page }) => {
    await page.goto('/');
    const total = await tiles(page).count();
    const before = await rowsShown(page);
    expect(before.rows).toBe(2);
    expect(before.count).toBeLessThan(total);
    // The second row is cut cleanly: it reaches the right edge like the first.
    expect(before.rightGap).toBeLessThanOrEqual(2);
    await page.getByRole('button', { name: 'Show more' }).click();
    const after = await rowsShown(page);
    expect(after.count).toBeGreaterThan(before.count);
    if (after.count < total) expect(after.rows).toBe(4);
    else await expect(page.getByRole('button', { name: 'Show more' })).toBeHidden();
    // Focus moves to the first newly shown photo.
    await expect(shown(page).nth(before.count).locator('a')).toBeFocused();
    // Pressing until the end shows every photo.
    while (await page.getByRole('button', { name: 'Show more' }).isVisible())
      await page.getByRole('button', { name: 'Show more' }).click();
    await expect(shown(page)).toHaveCount(total);
    await expect(page.locator('[data-status]')).toHaveText(`Showing ${String(total)} photos`);
  });

  test('keep two rows on a resize', async ({ page }, info) => {
    test.skip(info.project.name !== 'desktop', 'viewport is set explicitly; run once');
    await page.goto('/');
    for (const width of [900, 1920]) {
      await page.setViewportSize({ width, height: 900 });
      await expect.poll(async () => (await rowsShown(page)).rows).toBe(2);
    }
  });

  test('a category button shows only that category', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: 'Sports', exact: true }).click();
    await expect(page.getByRole('button', { name: 'Sports', exact: true })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    const categories = await shown(page).evaluateAll((li) =>
      li.map((e) => (e as HTMLElement).dataset['category']),
    );
    expect(categories.length).toBeGreaterThan(0);
    expect(new Set(categories)).toEqual(new Set(['Sports']));
    await expect(page.locator('[data-status]')).toContainText('sports photo');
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

  test('with every photo shown, the last row lines up with the rows above', async ({ page }) => {
    await page.goto('/');
    for (const name of ['Sports', 'Food', 'Portraits']) {
      await page.getByRole('button', { name, exact: true }).click();
      while (await page.getByRole('button', { name: 'Show more' }).isVisible())
        await page.getByRole('button', { name: 'Show more' }).click();
      const boxes = await shown(page).evaluateAll((li) =>
        li.map((e) => e.getBoundingClientRect().toJSON() as DOMRect),
      );
      const grid = await page
        .locator('[data-grid]')
        .evaluate((e) => e.getBoundingClientRect().toJSON() as DOMRect);
      const tops = [...new Set(boxes.map((b) => Math.round(b.top)))].sort((a, b) => a - b);
      if (tops.length < 2) continue;
      const row = (t: number | undefined) => boxes.filter((b) => Math.round(b.top) === t);
      const last = row(tops.at(-1));
      const above = row(tops.at(-2));
      // Starts at the left edge, stays inside the grid, and is as tall as the row above.
      expect(Math.abs(Math.min(...last.map((b) => b.left)) - grid.left)).toBeLessThanOrEqual(2);
      expect(Math.max(...last.map((b) => b.right))).toBeLessThanOrEqual(grid.right + 1);
      for (const b of last)
        expect(Math.abs(b.height - (above[0]?.height ?? 0)) / b.height).toBeLessThan(0.35);
    }
  });

  test('the viewer opens a photo large, steps with the arrows and closes back to it', async ({
    page,
  }) => {
    await page.goto('/');
    const n = await shown(page).count();
    const second = shown(page).nth(1).locator('a');
    await second.click();
    const viewer = page.locator('#viewer');
    await expect(viewer).toBeVisible();
    await expect(viewer.locator('[data-count]')).toHaveText(`2 of ${String(n)}`);
    await expect(viewer.locator('[data-image]')).toHaveAttribute(
      'alt',
      (await second.locator('img').getAttribute('alt')) ?? '',
    );
    await page.keyboard.press('ArrowRight');
    await expect(viewer.locator('[data-count]')).toHaveText(`3 of ${String(n)}`);
    await page.getByRole('button', { name: 'Previous photo' }).click();
    await page.getByRole('button', { name: 'Previous photo' }).click();
    // Wraps from the first to the last.
    await page.keyboard.press('ArrowLeft');
    await expect(viewer.locator('[data-count]')).toHaveText(`${String(n)} of ${String(n)}`);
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
