import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const BASE_URL = process.env.BASE_URL || 'http://localhost';

test.describe('Accessibility & Keyboard Compliance Gate', () => {
  test('should have zero WCAG 2.1 AA violations on the main listing page', async ({ page }) => {
    await page.goto(BASE_URL);

    // Wait for property cards to finish rendering
    await expect(page.locator('article').first()).toBeVisible();

    // Run automated axe-core scan against WCAG 2.1 Level A & AA rules
    const accessibilityScanResults = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
      .analyze();

    // Fail the build and print exact violations if any exist
    expect(accessibilityScanResults.violations).toEqual([]);
  });

  test('should allow keyboard navigation across filters, sponsor banner, and property cards', async ({ page }) => {
    await page.goto(BASE_URL);
    await expect(page.locator('article').first()).toBeVisible();

    // Focus the search input first, then tab sequentially through the filter bar and sponsor CTA
    const searchInput = page.locator('#search');
    await searchInput.focus();
    await expect(searchInput).toBeFocused();

    // 1. Tab to Minimum price dropdown
    await page.keyboard.press('Tab');
    await expect(page.locator('#min-price')).toBeFocused();

    // 2. Tab to Maximum price dropdown
    await page.keyboard.press('Tab');
    await expect(page.locator('#max-price')).toBeFocused();

    // 3. Tab to Property type dropdown
    await page.keyboard.press('Tab');
    await expect(page.locator('#property-type')).toBeFocused();

    // 4. Tab to Apply filters button
    await page.keyboard.press('Tab');
    await expect(page.getByRole('button', { name: /apply filters/i })).toBeFocused();

    // 5. Tab to Clear filters button, then Sponsor CTA link
    await page.keyboard.press('Tab');
    await expect(page.getByRole('button', { name: /clear filters/i })).toBeFocused();

    await page.keyboard.press('Tab');
    await expect(page.locator('aside a')).toBeFocused();
  });
});
