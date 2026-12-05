import { expect, test } from '@playwright/test';

test.describe('live telemetry and command palette', () => {
  test('palette opens with Control+K, filters to a project, Enter opens a window', async ({ page }) => {
    await page.goto('/os');
    const dialog = page.getByRole('dialog', { name: 'Command palette' });
    await expect(async () => {
      await page.keyboard.press('Control+k');
      await expect(dialog).toBeVisible({ timeout: 1000 });
    }).toPass({ timeout: 15_000 });
    const input = page.getByLabel('Search apps, projects and actions');
    await expect(input).toBeFocused();
    await input.fill('vib');
    await expect(dialog.getByRole('option').first()).toContainText(/vibevoice/i);
    await page.keyboard.press('Enter');
    await expect(dialog).toBeHidden();
    await expect(page.getByText('Selected work').first()).toBeVisible();
  });

  test('Escape closes the palette', async ({ page }) => {
    await page.goto('/os');
    const dialog = page.getByRole('dialog', { name: 'Command palette' });
    await expect(async () => {
      await page.keyboard.press('Control+k');
      await expect(dialog).toBeVisible({ timeout: 1000 });
    }).toPass({ timeout: 15_000 });
    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();
  });

  test('/api/github/activity returns the documented shape', async ({ request }) => {
    const response = await request.get('/api/github/activity');
    expect(response.status()).toBe(200);
    const body = await response.json();
    expect(typeof body.fetchedAt).toBe('string');
    expect(typeof body.stale).toBe('boolean');
    expect(Array.isArray(body.repos)).toBe(true);
    expect(Array.isArray(body.events)).toBe(true);
    expect(body.daily).toHaveLength(30);
    for (const d of body.daily) {
      expect(d.date).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(Number.isInteger(d.count)).toBe(true);
    }
    for (const r of body.repos) {
      expect(r).toEqual(expect.objectContaining({ name: expect.any(String), fullName: expect.any(String), stars: expect.any(Number), pushedAt: expect.any(String), url: expect.any(String) }));
    }
    expect(JSON.stringify(body)).not.toMatch(/ghp_|github_pat_|Bearer /);
  });

  test('System Monitor renders mocked activity as processes', async ({ page }) => {
    await page.route('**/api/github/activity', (route) => route.fulfill({
      json: {
        fetchedAt: new Date().toISOString(), stale: false,
        repos: [{ name: 'vibevoice', fullName: 'Zburgers/vibevoice', description: 'd', language: 'Rust', stars: 3, pushedAt: new Date().toISOString(), url: 'https://github.com/Zburgers/vibevoice' }],
        events: [], daily: Array.from({ length: 30 }, (_, i) => ({ date: `2026-11-${String(i + 1).padStart(2, '0')}`, count: i % 4 })),
      },
    }));
    await page.goto('/os');
    await expect(async () => {
      await page.keyboard.press('Control+k');
      await expect(page.getByRole('dialog', { name: 'Command palette' })).toBeVisible({ timeout: 1000 });
    }).toPass({ timeout: 15_000 });
    await page.getByLabel('Search apps, projects and actions').fill('monitor');
    await page.keyboard.press('Enter');
    await expect(page.getByRole('button', { name: 'vibevoice' })).toBeVisible();
    await expect(page.getByText('R running')).toBeVisible();
  });
});
