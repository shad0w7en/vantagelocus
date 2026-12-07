import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { THEMES } from '../../src/lib/theme';
import { revealWork } from './helpers';

for (const path of ['/', '/thanks/', '/enquiry-error/']) {
  for (const theme of THEMES) {
    test(`no serious or critical accessibility violations on ${path} in the ${theme} theme`, async ({
      page,
    }) => {
      await page.goto(path);
      await revealWork(page);
      await page.evaluate((t) => {
        document.documentElement.dataset['theme'] = t;
      }, theme);
      const results = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
        .analyze();
      const bad = results.violations.filter(
        (v) => v.impact === 'serious' || v.impact === 'critical',
      );
      expect(bad.map((v) => `${v.id}: ${v.help}`)).toEqual([]);
    });
  }
}
