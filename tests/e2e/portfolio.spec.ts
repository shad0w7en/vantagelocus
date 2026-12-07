import { expect, test, type Page } from '@playwright/test';
import { revealWork } from './helpers';

/** Each film once: leaves out the repeats that keep the slider's last page full, and the loop's copy. */
const cards = (page: Page) =>
  page.locator('[data-page]:not([data-clone]) li:not([data-repeat]) .card');

test.describe('work grid', () => {
  test('shows every project as a button, with no purchase or sign-in UI', async ({ page }) => {
    await page.goto('/');
    await expect(cards(page)).toHaveCount(8);
    await expect(cards(page).first()).toHaveAccessibleName(/Play Black Musk/);
    await expect(cards(page).first()).toBeVisible();
    for (const word of ['cart', 'checkout', 'buy', 'sign up', 'log in', 'newsletter', 'cookie']) {
      await expect(page.locator('body')).not.toContainText(new RegExp(`\\b${word}\\b`, 'i'));
    }
  });

  type Box = {
    left: number;
    right: number;
    top: number;
    bottom: number;
    width: number;
    height: number;
  };
  const frames = (page: Page) =>
    page
      .locator('.card .frame')
      .evaluateAll((els) => els.map((el) => el.getBoundingClientRect().toJSON() as Box));
  const visibleIn = (b: Box, width: number) => b.left >= -1 && b.right <= width + 1;

  for (const { width, height } of [
    { width: 768, height: 1024 },
    { width: 1440, height: 900 },
    { width: 2560, height: 1440 },
  ]) {
    test(`at ${String(width)} px: 6 equal films per page, 3 across and 2 rows, no overlap`, async ({
      page,
    }, info) => {
      test.skip(info.project.name !== 'desktop', 'viewport is set explicitly; run once');
      await page.setViewportSize({ width, height });
      await page.goto('/');
      // Measure after the films have risen into place: mid-reveal they sit at staggered heights.
      await revealWork(page);
      const all = await frames(page);
      const shown = all.filter((b) => visibleIn(b, width));
      expect(shown).toHaveLength(6);
      const first = shown[0];
      if (!first) throw new Error('no frames');
      for (const b of shown) {
        expect(b.width).toBeCloseTo(first.width, 0);
        expect(b.height).toBeCloseTo(first.height, 0);
      }
      expect(first.width / first.height).toBeCloseTo(16 / 9, 1);
      expect(new Set(shown.map((b) => Math.round(b.left))).size).toBe(3);
      expect(new Set(shown.map((b) => Math.round(b.top))).size).toBe(2);
      for (const [i, a] of shown.entries()) {
        for (const b of shown.slice(i + 1)) {
          const apart =
            a.right <= b.left + 0.5 ||
            b.right <= a.left + 0.5 ||
            a.bottom <= b.top + 0.5 ||
            b.bottom <= a.top + 0.5;
          expect(apart).toBe(true);
        }
      }
      // Almost the full width: the outer frames sit within 25 px of the window edges.
      expect(first.left).toBeLessThanOrEqual(25);
      expect(width - Math.max(...shown.map((b) => b.right))).toBeLessThanOrEqual(25);
    });
  }

  test('desktop: the arrows and dots loop through full pages of six', async ({ page }, info) => {
    test.skip(info.project.name !== 'desktop', 'desktop layout');
    await page.goto('/');
    const prev = page.getByRole('button', { name: 'Previous films' });
    const next = page.getByRole('button', { name: 'Next films' });
    const dots = page.locator('[data-dots] button');
    await expect(dots).toHaveCount(2);
    await expect(dots.first()).toHaveAttribute('aria-current', 'true');
    await expect(dots.first()).toHaveAccessibleName('Show films 1 to 6 of 8');
    await expect(prev).toBeEnabled();
    await next.click();
    await expect(dots.nth(1)).toHaveAttribute('aria-current', 'true');
    // Page 2 is full: films 7 and 8, then films 1 to 4 again.
    await expect(async () => {
      const all = await frames(page);
      expect(all[6] && visibleIn(all[6], 1440)).toBe(true);
      expect(all[7] && visibleIn(all[7], 1440)).toBe(true);
      expect(all.filter((f) => visibleIn(f, 1440))).toHaveLength(6);
    }).toPass();
    // Next from the last page wraps to the first, landing on the real page 1.
    await next.click();
    await expect(dots.first()).toHaveAttribute('aria-current', 'true');
    await expect
      .poll(() => page.locator('[data-viewport]').evaluate((el) => el.scrollLeft))
      .toBeLessThan(2);
    // Previous from the first page wraps to the last.
    await prev.click();
    await expect(dots.nth(1)).toHaveAttribute('aria-current', 'true');
    await dots.first().click();
    await expect(dots.first()).toHaveAttribute('aria-current', 'true');
  });

  test('moves on its own every 6 seconds, and stops when paused', async ({ page }, info) => {
    test.skip(info.project.name !== 'desktop', 'desktop layout');
    await page.clock.install();
    await page.goto('/');
    await page.locator('#work').scrollIntoViewIfNeeded();
    await page.mouse.move(5, 5);
    const dots = page.locator('[data-dots] button');
    await expect(dots.first()).toHaveAttribute('aria-current', 'true');
    await page.clock.runFor(6500);
    await expect(dots.nth(1)).toHaveAttribute('aria-current', 'true');
    // Pausing stops it for good, even after the pointer and focus leave.
    await page.getByRole('button', { name: 'Pause slideshow' }).click();
    const play = page.getByRole('button', { name: 'Play slideshow' });
    await expect(play).toBeVisible();
    await play.blur();
    await page.mouse.move(5, 5);
    await page.clock.runFor(20000);
    await expect(dots.nth(1)).toHaveAttribute('aria-current', 'true');
  });

  test('does not move while the pointer is over the films', async ({ page }, info) => {
    test.skip(info.project.name !== 'desktop', 'desktop layout');
    await page.clock.install();
    await page.goto('/');
    await page.locator('#work').scrollIntoViewIfNeeded();
    await cards(page).first().hover();
    await page.clock.runFor(20000);
    await expect(page.locator('[data-dots] button').first()).toHaveAttribute(
      'aria-current',
      'true',
    );
  });

  test('phone: one film at a time with the next one peeking, and Next moves one film', async ({
    page,
  }, info) => {
    test.skip(info.project.name !== 'mobile', 'phone layout');
    await page.goto('/');
    const width = page.viewportSize()?.width ?? 0;
    const [a, b] = await frames(page);
    if (!a || !b) throw new Error('no frames');
    expect(visibleIn(a, width)).toBe(true);
    expect(b.left).toBeLessThan(width);
    expect(b.right).toBeGreaterThan(width);
    await expect(page.locator('[data-dots] button')).toHaveCount(8);
    await page.getByRole('button', { name: 'Next films' }).click();
    await expect(async () => {
      const second = (await frames(page))[1];
      expect(second && visibleIn(second, width)).toBe(true);
    }).toPass();
    await expect(page.locator('[data-dots] button').nth(1)).toHaveAttribute('aria-current', 'true');
  });

  test('films rise into view once when Work is reached', async ({ page }) => {
    await page.goto('/');
    const work = page.locator('#work');
    await expect(work).toHaveAttribute('data-reveal', 'armed');
    await expect(page.locator('.page-grid > li').first()).toHaveCSS('opacity', '0');
    await work.scrollIntoViewIfNeeded();
    await expect(work).toHaveAttribute('data-reveal', 'shown');
    await expect(page.locator('.page-grid > li').first()).toHaveCSS('opacity', '1');
  });

  test('with reduced motion nothing is hidden or animated', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/');
    await expect(page.locator('#work')).not.toHaveAttribute('data-reveal', /.*/);
    await expect(page.locator('.page-grid > li').first()).toHaveCSS('opacity', '1');
    // The slideshow starts paused.
    await expect(page.getByRole('button', { name: 'Play slideshow' })).toBeAttached();
  });

  test('hover and focus zoom the picture and show the title on it, without moving the card', async ({
    page,
  }, info) => {
    test.skip(info.project.name !== 'desktop', 'hover is a desktop behaviour');
    await page.goto('/');
    await revealWork(page);
    const card = cards(page).nth(1);
    await card.scrollIntoViewIfNeeded();
    const before = await card.boundingBox();
    await card.hover();
    await page.waitForTimeout(300);
    expect(await card.boundingBox()).toEqual(before);
    await expect(card.locator('.play')).toHaveCSS('opacity', '1');
    await expect(card.locator('.caption')).toHaveCSS('opacity', '1');
    await expect(card.locator('.caption')).toContainText('Maggi');
    await expect(card.locator('img')).not.toHaveCSS('transform', 'none');
    // The zoom stays inside the frame.
    await expect(card.locator('.frame')).toHaveCSS('overflow', 'hidden');
    await cards(page).nth(2).focus();
    await page.waitForTimeout(300);
    await expect(cards(page).nth(2).locator('.caption')).toHaveCSS('opacity', '1');
    const z = await cards(page)
      .nth(2)
      .evaluate((el) => getComputedStyle(el.parentElement ?? el).zIndex);
    expect(z).toBe('auto');
  });
});

test.describe('video player', () => {
  test('opens on click and embeds the full video', async ({ page }) => {
    await page.goto('/');
    await cards(page).first().click();
    const dialog = page.getByRole('dialog');
    await expect(dialog).toBeVisible();
    const frame = dialog.locator('iframe');
    await expect(frame).toHaveCount(1);
    expect(await frame.getAttribute('src')).toContain('youtube-nocookie.com/embed/Ruhjqt7rJe0');
    await expect(dialog.getByRole('link', { name: /Watch on YouTube/ })).toBeVisible();
    await expect(page).toHaveURL(/#work\/black-musk$/);
  });

  test('shows "View on Instagram" only for films that have an Instagram link', async ({ page }) => {
    await page.goto('/');
    const count = await cards(page).count();
    for (let i = 0; i < count; i++) {
      const card = cards(page).nth(i);
      const hasInstagram = (await card.getAttribute('data-instagram-url')) !== null;
      await card.click();
      const link = page.getByRole('dialog').getByRole('link', { name: /View on Instagram/ });
      if (hasInstagram) await expect(link).toBeVisible();
      else await expect(link).toBeHidden();
      await page.keyboard.press('Escape');
      await expect(page.getByRole('dialog')).toBeHidden();
    }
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

  test('shows an Instagram QR code in the text colour, with no tile behind it', async ({
    page,
  }) => {
    await page.goto('/');
    const qr = page.locator('#contact .qr svg');
    await expect(qr).toBeVisible();
    await expect(qr).toHaveAttribute('role', 'img');
    await expect(qr.locator('rect')).toHaveCount(0);
    await expect(qr.locator('path')).toHaveCSS('fill', 'rgb(255, 255, 255)');
    await page.evaluate(() => {
      document.documentElement.dataset['theme'] = 'day';
    });
    await expect(qr.locator('path')).toHaveCSS('fill', 'rgb(19, 37, 46)');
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
  test('is Night by default, offers four themes and remembers the choice', async ({ page }) => {
    await page.goto('/');
    const html = page.locator('html');
    await expect(html).toHaveAttribute('data-theme', 'night');
    const button = page.getByRole('button', { name: 'Colour theme' });
    await button.click();
    const menu = page.locator('#theme-menu');
    await expect(menu).toBeVisible();
    await expect(menu.getByRole('button')).toHaveText([
      'Night',
      'Night amber',
      'Night mono',
      'Day',
    ]);
    await expect(menu.getByRole('button', { name: 'Night', exact: true })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    await menu.getByRole('button', { name: 'Day' }).click();
    await expect(html).toHaveAttribute('data-theme', 'day');
    await expect(menu).toBeHidden();
    await expect(button).toBeFocused();
    await page.reload();
    await expect(html).toHaveAttribute('data-theme', 'day');
    await expect(page.locator('meta[name="theme-color"]')).toHaveAttribute('content', '#f3efe8');
  });

  test('works from the keyboard and closes on Escape', async ({ page }) => {
    await page.goto('/');
    const button = page.getByRole('button', { name: 'Colour theme' });
    await button.focus();
    await page.keyboard.press('Enter');
    const night = page.locator('#theme-menu').getByRole('button', { name: 'Night', exact: true });
    await expect(night).toBeFocused();
    await page.keyboard.press('Tab');
    await page.keyboard.press('Enter');
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'amber');
    await button.focus();
    await page.keyboard.press('Enter');
    await expect(page.locator('#theme-menu')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.locator('#theme-menu')).toBeHidden();
  });

  test('maps a choice saved by the old two-theme site', async ({ page }) => {
    await page.addInitScript(() => {
      window.localStorage.setItem('vl-theme', 'light');
    });
    await page.goto('/');
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'day');
  });
});

test.describe('hero', () => {
  test('shows the name, one line and one action over the poster', async ({ page }) => {
    await page.goto('/');
    const hero = page.locator('#top');
    await expect(hero.getByRole('heading', { level: 1 })).toHaveText('Uttam Yadav');
    await expect(hero.locator('img').first()).toBeVisible();
    await expect(hero.getByRole('link', { name: 'View work' })).toHaveAttribute('href', '#work');
  });

  test('loads the background video only after the page, and only when one is set', async ({
    page,
  }) => {
    await page.goto('/');
    const id = await page.locator('#top').getAttribute('data-video-id');
    const frame = page.locator('#top iframe');
    if (!id) {
      await page.waitForTimeout(1500);
      await expect(frame).toHaveCount(0);
      return;
    }
    await expect(frame).toHaveCount(1, { timeout: 10_000 });
    expect(await frame.getAttribute('src')).toContain(`youtube-nocookie.com/embed/${id}`);
    await expect(frame).toHaveAttribute('tabindex', '-1');
  });

  test('never loads the video for reduced motion', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/');
    await page.waitForTimeout(2500);
    await expect(page.locator('#top iframe')).toHaveCount(0);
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
    await expect(page.locator('#theme')).toBeHidden();
    await expect(page.locator('[data-controls]')).toBeHidden();
    await expect(page.locator('[data-clone]')).toBeHidden();
    await expect(page.locator('.page-grid > li').first()).toHaveCSS('opacity', '1');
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

for (const theme of ['night', 'day'] as const) {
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
