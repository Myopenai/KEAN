// KEAN Spaceship - Critical E2E Tests
// Based on TESTING-SETUP-GUIDE.md - 10 Critical User Journeys

import { test, expect } from '@playwright/test';

test.describe('Critical User Journeys', () => {
  
  // Journey 1: Search & Discovery
  test('User can search for companies and view details', async ({ page }) => {
    await page.goto('/');
    
    // Open search (keyboard shortcut)
    await page.keyboard.press('/');
    
    // Type query
    const searchInput = page.locator('input[placeholder*="durchsuchen"]');
    await searchInput.fill('cleantech');
    
    // Wait for results
    await expect(page.locator('text=/EcoTech/i')).toBeVisible({ timeout: 5000 });
    
    // Click result
    await page.click('text=/EcoTech/i');
    
    // Verify details page
    await expect(page.locator('h1')).toContainText(/EcoTech/i);
  });

  // Journey 2: Vendor Registration → Dashboard
  test('Vendor can register and access dashboard', async ({ page }) => {
    await page.goto('/auth/register');
    
    const timestamp = Date.now();
    
    // Fill registration form
    await page.fill('[name="entrepreneur_id"]', `E2E${timestamp}`);
    await page.fill('[name="email"]', `e2e${timestamp}@example.com`);
    await page.fill('[name="password"]', 'E2ETest123!');
    await page.fill('[name="company_name"]', 'E2E Test GmbH');
    
    // Submit
    await page.click('button[type="submit"]');
    
    // Should redirect to dashboard or show success
    await expect(
      page.locator('text=/Dashboard|Erfolgreich|Success/i')
    ).toBeVisible({ timeout: 10000 });
  });

  // Journey 3: Event Calendar → iCal Export
  test('User can view events calendar and download iCal', async ({ page }) => {
    await page.goto('/');
    
    // Navigate to events
    await page.click('text=/Events|Veranstaltungen/i');
    
    // Check calendar visible
    await expect(page.locator('text=/Kalender|Calendar/i')).toBeVisible();
    
    // Download iCal
    const downloadPromise = page.waitForEvent('download');
    await page.click('button:has-text("iCal")');
    const download = await downloadPromise;
    
    expect(download.suggestedFilename()).toMatch(/\.ics$/);
  });

  // Journey 4: Multi-Language Switching
  test('User can switch between German and Dutch', async ({ page }) => {
    await page.goto('/');
    
    // Default German
    await expect(page.locator('text=/Gemeinsam über Grenzen/i')).toBeVisible();
    
    // Switch to Dutch
    await page.click('button:has-text("NL")');
    
    // Check Dutch content
    await expect(page.locator('text=/Samen over grenzen/i')).toBeVisible();
  });

  // Journey 5: Geo-Nearest Search
  test('User can find nearest companies by location', async ({ page }) => {
    await page.goto('/geo');
    
    // Enter location
    await page.fill('[name="lat"]', '51.85');
    await page.fill('[name="lon"]', '6.15');
    await page.fill('[name="radius"]', '10');
    
    // Search
    await page.click('button:has-text("Suchen")');
    
    // Check results with distance
    await expect(page.locator('text=/km/i').first()).toBeVisible({ timeout: 5000 });
  });

  // Journey 6: Business Matchmaking
  test('Business can filter and view potential partners', async ({ page }) => {
    await page.goto('/business');
    
    // Filter by sector
    await page.click('text=/Cleantech/i');
    
    // View company details
    await page.click('text=/EcoTech/i');
    
    // Check profile loaded
    await expect(page.locator('text=/Sucht|Seeking/i')).toBeVisible();
    await expect(page.locator('text=/Bietet|Offering/i')).toBeVisible();
  });

  // Journey 7: Funding Database Search
  test('User can search and filter funding programs', async ({ page }) => {
    await page.goto('/funding');
    
    // Filter by quadrant
    await page.click('button:has-text("Energie")');
    
    // Check filtered results
    await expect(page.locator('text=/Wasserstoff|Interreg/i')).toBeVisible();
    
    // View details
    await page.click('text=/Mehr erfahren|More info/i');
  });

  // Journey 8: WebSocket Livefeed
  test('Livefeed WebSocket connects and receives messages', async ({ page }) => {
    await page.goto('/livefeed');
    
    // Start livefeed
    await page.click('button:has-text("Start")');
    
    // Wait for connection message
    await expect(page.locator('text=/Verbunden|Connected/i')).toBeVisible({ timeout: 5000 });
    
    // Wait for first message (demo sends every 10-30s)
    await expect(
      page.locator('[data-testid="livefeed-message"]').first()
    ).toBeVisible({ timeout: 35000 });
  });

  // Journey 9: Mobile Responsive
  test('Mobile navigation works correctly', async ({ page }) => {
    // Set mobile viewport
    await page.setViewportSize({ width: 375, height: 667 });
    await page.goto('/');
    
    // Open mobile menu
    await page.click('button:has-text("Menü")');
    
    // Navigate
    await page.click('text=/Portale/i');
    
    // Check URL changed
    await expect(page).toHaveURL(/portale|stakeholders/i);
  });

  // Journey 10: Accessibility - Keyboard Navigation
  test('Complete keyboard navigation works', async ({ page }) => {
    await page.goto('/');
    
    // Tab to search button
    await page.keyboard.press('Tab');
    await page.keyboard.press('Tab');
    await page.keyboard.press('Tab');
    
    // Open search with /
    await page.keyboard.press('/');
    
    // Input should be focused
    const searchInput = page.locator('input[placeholder*="durchsuchen"]');
    await expect(searchInput).toBeFocused();
    
    // Close with Escape
    await page.keyboard.press('Escape');
    
    await expect(searchInput).not.toBeVisible();
  });
});

test.describe('Performance & Accessibility', () => {
  
  test('Page loads within performance budget', async ({ page }) => {
    const startTime = Date.now();
    await page.goto('/');
    const loadTime = Date.now() - startTime;
    
    // Target: < 3 seconds on 3G
    expect(loadTime).toBeLessThan(3000);
  });

  test('All images have alt text', async ({ page }) => {
    await page.goto('/');
    
    const images = await page.locator('img').all();
    
    for (const img of images) {
      const alt = await img.getAttribute('alt');
      expect(alt).toBeTruthy();
    }
  });

  test('Links have descriptive text', async ({ page }) => {
    await page.goto('/');
    
    const links = await page.locator('a').all();
    
    for (const link of links) {
      const text = await link.textContent();
      // No "click here" or "read more" without context
      expect(text?.toLowerCase()).not.toBe('click here');
      expect(text?.toLowerCase()).not.toBe('hier klicken');
    }
  });
});

