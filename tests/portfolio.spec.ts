import { expect, test } from '@playwright/test';

test('the /work route opens the direct portfolio', async ({ page }) => {
  await page.goto('/work');
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Build the parts');
  await expect(page.locator('#work h2')).toHaveText('Built to be useful.');
  await expect(page.getByRole('link', { name: 'Open workstation' })).toHaveAttribute('href', '/?mode=os');
  await expect(page.getByRole('link', { name: /Résumé/ }).first()).toHaveAttribute('href', '/resume.pdf');
});

test('the full desktop boot can be skipped into the profile', async ({ page }) => {
  await page.goto('/?mode=os');
  const skip = page.getByRole('button', { name: /Skip boot/ });
  await expect(skip).toBeVisible();
  await skip.click();
  await expect(page.getByRole('textbox', { name: 'Enter a profile terminal command' })).toBeVisible();
});

test('quick settings can replay the full OS boot', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: /Quick settings/ }).click();
  await page.getByRole('button', { name: 'Replay full boot' }).click();
  await expect(page).toHaveURL(/\?mode=os$/);
  await expect(page.getByText('GNU GRUB  version 2.06')).toBeVisible();
});

test('the direct portfolio fits a phone viewport', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/work');
  await expect(page.locator('#work h2')).toBeVisible();
  await expect(page.getByRole('link', { name: 'Open workstation' })).toBeHidden();
});

test('portfolio tabs have shareable URLs and reset their scroll position', async ({ page }) => {
  await page.goto('/?view=work');
  const tabs = page.getByRole('tablist', { name: 'Profile pages' });
  await expect(tabs.getByRole('tab', { name: 'Selected work' })).toHaveAttribute('aria-selected', 'true');

  const panel = page.locator('.portfolio-content');
  await panel.evaluate((element) => element.scrollTo(0, element.scrollHeight));
  await tabs.getByRole('tab', { name: 'Experience' }).click();
  await expect(page).toHaveURL(/\?view=background$/);
  await expect(page.getByRole('heading', { level: 1, name: /Production work/ })).toBeVisible();
  await expect(panel).toHaveJSProperty('scrollTop', 0);
});

test('source browser follows the repository selected after launch', async ({ page }) => {
  await page.route('**/api/github/tree?*', async (route) => {
    const requestUrl = new URL(route.request().url());
    const repository = requestUrl.searchParams.get('url')?.endsWith('/agent-os') ? 'Zburgers/agent-os' : 'Zburgers/SandlabsX';
    await route.fulfill({
      contentType: 'application/json',
      body: JSON.stringify({ repository, branch: 'main', defaultBranch: 'main', tree: [], truncated: false, fetchedAt: new Date().toISOString() }),
    });
  });
  await page.route('**/api/github/repos?*', async (route) => route.fulfill({
    contentType: 'application/json',
    body: JSON.stringify({ repos: [{ id: 7, name: 'agent-os', fullName: 'Zburgers/agent-os', description: 'Portfolio source', language: 'TypeScript', stargazersCount: 0, forksCount: 0, pushedAt: '2026-09-01T00:00:00Z', updatedAt: '2026-09-01T00:00:00Z', htmlUrl: 'https://github.com/Zburgers/agent-os' }] }),
  }));

  await page.goto('/?view=work');
  await page.getByRole('button', { name: 'Browse source' }).first().click();
  const editor = page.getByRole('dialog', { name: 'SandLabX · Source' });
  await expect(editor.locator('.window-content header')).toContainText('SandLabX');
  await editor.getByRole('button', { name: 'Choose repository' }).click();
  await editor.getByRole('button', { name: /agent-os/ }).click();
  await expect(editor.locator('.window-content header')).toContainText('Zburgers/agent-os');
});

test('GitHub proxy rejects repositories outside the portfolio', async ({ request }) => {
  const response = await request.get(`/api/github/tree?url=${encodeURIComponent('https://github.com/octocat/Hello-World')}`);
  expect(response.status()).toBe(403);
});
