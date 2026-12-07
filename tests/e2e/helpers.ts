import { expect, type Page } from '@playwright/test';

/**
 * Brings the Work films to their final state: scrolls Work into view so the reveal runs, waits for it
 * to finish (700 ms plus up to 400 ms of stagger), then returns to the top. Audits and measurements
 * should see the page at rest, not mid-animation.
 */
export async function revealWork(page: Page): Promise<void> {
  const work = page.locator('#work');
  if ((await work.count()) === 0 || (await work.getAttribute('data-reveal')) !== 'armed') return;
  await work.scrollIntoViewIfNeeded();
  await expect(work).toHaveAttribute('data-reveal', 'shown');
  await page.waitForTimeout(1200);
  await page.evaluate(() => {
    window.scrollTo(0, 0);
  });
}
