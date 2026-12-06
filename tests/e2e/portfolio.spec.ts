import { expect, test, type Page } from '@playwright/test';

const cards = (page: Page) => page.locator('.card');

test.describe('work grid', () => {
  test('shows every project as a button, with no purchase or sign-in UI', async ({ page }) => {
    await page.goto('/');
    await expect(cards(page)).toHaveCount(6);
    await expect(
      page.getByRole('button', { name: /Play Placeholder film 1/ }).first(),
    ).toBeVisible();
    for (const word of ['cart', 'checkout', 'buy', 'sign up', 'log in', 'newsletter', 'cookie']) {
      await expect(page.locator('body')).not.toContainText(new RegExp(`\\b${word}\\b`, 'i'));
    }
  });

  test('desktop: hovering lifts a card above its neighbours', async ({ page }, info) => {
    test.skip(info.project.name !== 'desktop', 'hover is a desktop behaviour');
    await page.goto('/');
    const card = cards(page).nth(1);
    await card.scrollIntoViewIfNeeded();
    const before = await card.boundingBox();
    await card.hover();
    await page.waitForTimeout(400);
    const after = await card.boundingBox();
    expect(after && before && after.width > before.width).toBe(true);
    expect(after && before && after.y < before.y).toBe(true);
    const z = await card.evaluate((el) => Number(getComputedStyle(el.parentElement ?? el).zIndex));
    expect(z).toBeGreaterThan(0);
  });

  test('desktop: keyboard focus gives the same lift', async ({ page }, info) => {
    test.skip(info.project.name !== 'desktop', 'desktop layout');
    await page.goto('/');
    const card = cards(page).nth(2);
    const before = await card.boundingBox();
    await card.focus();
    await page.waitForTimeout(400);
    const after = await card.boundingBox();
    expect(after && before && after.width > before.width).toBe(true);
  });

  test('mobile: cards stack in one column without overlap', async ({ page }, info) => {
    test.skip(info.project.name !== 'mobile', 'mobile layout');
    await page.goto('/');
    const a = await cards(page).nth(0).boundingBox();
    const b = await cards(page).nth(1).boundingBox();
    expect(a && b && b.y >= a.y + a.height).toBe(true);
  });

  test('reduced motion removes the lift', async ({ page }, info) => {
    test.skip(info.project.name !== 'desktop', 'hover');
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/');
    const card = cards(page).nth(1);
    const before = await card.boundingBox();
    await card.hover();
    await page.waitForTimeout(300);
    const after = await card.boundingBox();
    expect(after?.width).toBeCloseTo(before?.width ?? 0, 0);
  });
});

test.describe('video player', () => {
  test('opens on click, embeds the full video, shows Instagram link when present', async ({
    page,
  }) => {
    await page.goto('/');
    await cards(page).first().click();
    const dialog = page.getByRole('dialog');
    await expect(dialog).toBeVisible();
    const frame = dialog.locator('iframe');
    await expect(frame).toHaveCount(1);
    expect(await frame.getAttribute('src')).toContain('youtube-nocookie.com/embed/');
    await expect(dialog.getByRole('link', { name: /View on Instagram/ })).toBeVisible();
    await expect(dialog.getByRole('link', { name: /Watch on YouTube/ })).toBeVisible();
    await expect(page).toHaveURL(/#work\/.+/);
  });

  test('hides the Instagram link for a project without one', async ({ page }) => {
    await page.goto('/');
    await cards(page).nth(3).click();
    await expect(page.getByRole('link', { name: /View on Instagram/ })).toBeHidden();
  });

  test('Escape closes it, removes the video, and returns focus to the card', async ({ page }) => {
    await page.goto('/');
    const card = cards(page).nth(2);
    await card.click();
    await expect(page.getByRole('dialog')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.getByRole('dialog')).toBeHidden();
    await expect(page.locator('#player iframe')).toHaveCount(0);
    await expect(card).toBeFocused();
    await expect(page).not.toHaveURL(/#work/);
  });

  test('the close button works', async ({ page }) => {
    await page.goto('/');
    await cards(page).first().click();
    await page.getByRole('button', { name: /close/i }).click();
    await expect(page.getByRole('dialog')).toBeHidden();
  });

  test('a shared link opens the right film, and Back closes it', async ({ page }) => {
    await page.goto('/');
    const slug = await cards(page).nth(1).getAttribute('data-slug');
    await page.goto(`/#work/${slug ?? ''}`);
    await expect(page.getByRole('dialog')).toBeVisible();
    await page.goBack();
    await expect(page.getByRole('dialog')).toBeHidden();
  });

  test('an unknown deep link is ignored', async ({ page }) => {
    await page.goto('/#work/not-a-film');
    await expect(page.getByRole('dialog')).toBeHidden();
  });

  test('keyboard only: Tab to a card, Enter opens, Escape closes', async ({ page }) => {
    await page.goto('/');
    await cards(page).first().focus();
    await page.keyboard.press('Enter');
    await expect(page.getByRole('dialog')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.getByRole('dialog')).toBeHidden();
  });
});

test.describe('contact', () => {
  test('has working email and Instagram links, and no phone number anywhere', async ({ page }) => {
    await page.goto('/');
    const contact = page.locator('#contact');
    await expect(contact.locator('a[href="mailto:uttamyadav2403@gmail.com"]')).toBeVisible();
    await expect(
      contact.locator('a[href="https://www.instagram.com/vantage_locus/"]'),
    ).toBeVisible();
    await expect(page.locator('a[href^="tel:"], a[href*="wa.me"]')).toHaveCount(0);
    await expect(page.locator('body')).not.toContainText(/\+91|whatsapp/i);
  });

  test('enquiry form posts to the site function and labels every field', async ({ page }) => {
    await page.goto('/');
    const form = page.locator('#contact form[name="enquiry"]');
    await expect(form).toBeVisible();
    await expect(form).toHaveAttribute('method', 'POST');
    await expect(form).toHaveAttribute('action', '/api/enquiry');
    await expect(form.locator('input[name="form-name"]')).toHaveValue('enquiry');
    await expect(form.locator('input[name="bot-field"]')).toBeHidden();
    for (const label of ['Name', 'Email', 'What is the shoot?', 'Shoot date, if known', 'City']) {
      await expect(form.getByLabel(label, { exact: false }).first()).toBeVisible();
    }
    await expect(form.getByLabel('Message')).toBeVisible();
    await expect(form.getByRole('button', { name: 'Send enquiry' })).toBeVisible();
  });

  test('enquiry form will not send without name, a valid email and a message', async ({ page }) => {
    await page.goto('/');
    const form = page.locator('#contact form[name="enquiry"]');
    const valid = () => form.evaluate((f) => (f as HTMLFormElement).checkValidity());
    expect(await valid()).toBe(false);
    await form.getByLabel('Name').fill('Test Person');
    await form.getByLabel('Email').fill('not-an-email');
    await form.getByLabel('Message').fill('Hello');
    expect(await valid()).toBe(false);
    await form.getByLabel('Email').fill('test@example.com');
    expect(await valid()).toBe(true);
  });

  test('shows an Instagram QR code with a text alternative', async ({ page }) => {
    await page.goto('/');
    const qr = page.locator('#contact .qr svg');
    await expect(qr).toBeVisible();
    await expect(qr).toHaveAttribute('role', 'img');
    await expect(page.locator('#contact figcaption')).toContainText('@vantage_locus');
  });

  test('Instagram is one tap from the header, opening in a new tab', async ({ page }) => {
    await page.goto('/');
    const link = page.locator('header a[href="https://www.instagram.com/vantage_locus/"]');
    await expect(link).toBeVisible();
    await expect(link).toHaveAttribute('target', '_blank');
    await expect(link).toHaveAttribute('rel', /noopener/);
  });
});

test.describe('theme', () => {
  test('is dark by default, toggles to light and remembers the choice', async ({ page }) => {
    await page.goto('/');
    const html = page.locator('html');
    await expect(html).toHaveAttribute('data-theme', 'dark');
    const toggle = page.locator('#theme-toggle');
    await toggle.click();
    await expect(html).toHaveAttribute('data-theme', 'light');
    await expect(toggle).toHaveAttribute('aria-pressed', 'true');
    await page.reload();
    await expect(html).toHaveAttribute('data-theme', 'light');
    await page.locator('#theme-toggle').click();
    await expect(html).toHaveAttribute('data-theme', 'dark');
  });
});

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });
  test('films stay reachable on YouTube and the enquiry form and email are there', async ({
    page,
  }) => {
    await page.goto('/');
    await expect(page.locator('#contact form[name="enquiry"]')).toBeVisible();
    await expect(page.locator('#contact a[href^="mailto:"]')).toBeVisible();
    expect(await page.locator('noscript').count()).toBeGreaterThan(0);
    await expect(page.locator('#contact .qr svg')).toBeVisible();
  });
});

test('thank-you page confirms the enquiry, links home and is not indexed', async ({ page }) => {
  await page.goto('/thanks/');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Thank you');
  await expect(page.locator('main')).toContainText('write to uttamyadav2403@gmail.com.');
  await expect(page.getByRole('link', { name: /Back to the portfolio/ })).toBeVisible();
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex');
});

test('enquiry error page offers email and a way back, and is not indexed', async ({ page }) => {
  await page.goto('/enquiry-error/');
  await expect(page.getByRole('heading', { level: 1 })).toContainText('not sent');
  await expect(page.locator('a[href="mailto:uttamyadav2403@gmail.com"]')).toBeVisible();
  await expect(page.locator('main')).toContainText('write to uttamyadav2403@gmail.com.');
  await expect(page.getByRole('link', { name: /Back to the enquiry form/ })).toHaveAttribute(
    'href',
    '/#contact',
  );
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex');
});

test('404 page links back home', async ({ page }) => {
  await page.goto('/nope');
  await expect(page.getByRole('link', { name: /home|back/i }).first()).toBeVisible();
});

for (const theme of ['dark', 'light'] as const) {
  test(`dialog open is accessible in ${theme}`, async ({ page }) => {
    const { default: AxeBuilder } = await import('@axe-core/playwright');
    await page.goto('/');
    await page.evaluate((t) => {
      document.documentElement.dataset['theme'] = t;
    }, theme);
    await cards(page).first().click();
    // Scan our dialog and the iframe element, but not inside YouTube's embedded page:
    // its markup is third-party and loads at a variable speed, which made this test flaky.
    const results = await new AxeBuilder({ page })
      .include('#player')
      .options({ iframes: false })
      .analyze();
    const bad = results.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical');
    expect(bad.map((v) => v.id)).toEqual([]);
  });
}
