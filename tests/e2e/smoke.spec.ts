import { expect, test } from '@playwright/test';

test.describe('shell page', () => {
  test('loads with the right language, title and one h1, and no console errors', async ({
    page,
  }) => {
    const errors: string[] = [];
    page.on('console', (m) => {
      if (m.type() === 'error') errors.push(m.text());
    });
    page.on('pageerror', (e) => errors.push(e.message));
    // Vercel serves the Web Analytics script only on deployments; stand in for it locally.
    let analyticsRequested = false;
    await page.route('**/_vercel/insights/script.js', (route) => {
      analyticsRequested = true;
      return route.fulfill({ contentType: 'text/javascript', body: '' });
    });

    const response = await page.goto('/');
    expect(response?.status()).toBe(200);
    await expect(page.locator('html')).toHaveAttribute('lang', 'en-IN');
    await expect(page).toHaveTitle(/Uttam Yadav.*Vantage Locus/);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Uttam Yadav');
    await expect(page.locator('main#main')).toBeVisible();
    await expect.poll(() => analyticsRequested).toBe(true);
    expect(errors).toEqual([]);
  });

  test('has canonical url, description and favicon', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
      'href',
      'https://vantagelocus.in/',
    );
    await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', /Delhi/);
    await expect(page.locator('link[rel="icon"]')).toHaveAttribute('href', '/favicon.svg');
  });

  test('is indexable, allows large image previews and carries one valid schema graph', async ({
    page,
  }) => {
    await page.goto('/');
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
      'content',
      /index, follow, max-image-preview:large/,
    );
    const blocks = page.locator('script[type="application/ld+json"]');
    await expect(blocks).toHaveCount(1);
    const data = JSON.parse((await blocks.textContent()) ?? '{}') as {
      '@graph': { '@type': string }[];
    };
    expect(data['@graph'].map((n) => n['@type'])).toEqual(['WebSite', 'ProfilePage', 'Person']);
  });

  test('pages kept out of search carry no schema', async ({ page }) => {
    await page.goto('/thanks/');
    await expect(page.locator('script[type="application/ld+json"]')).toHaveCount(0);
  });

  test('skip link is the first tab stop and moves focus to main content', async ({ page }) => {
    await page.goto('/');
    await page.keyboard.press('Tab');
    const skip = page.getByRole('link', { name: 'Skip to content' });
    await expect(skip).toBeFocused();
    await expect(skip).toBeVisible();
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(/#main$/);
  });

  test('unknown routes return 404', async ({ page }) => {
    const response = await page.goto('/does-not-exist');
    expect(response?.status()).toBe(404);
  });

  test('does not scroll sideways at this viewport', async ({ page }) => {
    await page.goto('/');
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth,
    );
    expect(overflow).toBeLessThanOrEqual(0);
  });
});
