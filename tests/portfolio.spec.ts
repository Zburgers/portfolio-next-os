import { expect, test } from '@playwright/test';

/** Console errors that come from the environment, not the app. */
const IGNORED_CONSOLE_ERRORS = [/favicon/i, /rate limit/i, /api\.github\.com/i];

test('/work redirects to the homepage selected work section', async ({ page }) => {
  await page.goto('/work');
  await expect(page).toHaveURL(/\/#work$/);
  await expect(page.locator('h1')).toContainText('keep working');
});

test('the full desktop boot can be skipped into the profile', async ({ page }) => {
  await page.goto('/os?mode=os');
  const skip = page.getByRole('button', { name: /Skip boot/ });
  await expect(skip).toBeVisible();
  await skip.click();
  await expect(page.getByRole('textbox', { name: 'Enter a profile terminal command' })).toBeVisible();
});

test('quick settings can replay the full OS boot', async ({ page }) => {
  await page.goto('/os');
  await page.getByRole('button', { name: /Quick settings/ }).click();
  await page.getByRole('button', { name: 'Replay full boot' }).click();
  await expect(page).toHaveURL(/\/os\?mode=os$/);
  await expect(page.getByText('GNU GRUB  version 2.06')).toBeVisible();
});

test('portfolio tabs have shareable URLs and reset their scroll position', async ({ page }) => {
  await page.goto('/os?view=work');
  const tabs = page.getByRole('tablist', { name: 'Profile pages' });
  await expect(tabs.getByRole('tab', { name: 'Selected work' })).toHaveAttribute('aria-selected', 'true');

  const panel = page.locator('.portfolio-content');
  await panel.evaluate((element) => element.scrollTo(0, element.scrollHeight));
  await tabs.getByRole('tab', { name: 'Experience' }).click();
  await expect(page).toHaveURL(/\/os\?view=background$/);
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

  await page.goto('/os?view=work');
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

test.describe('homepage', () => {
  test('exposes every section anchor at desktop size', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/');
    for (const id of ['top', 'work', 'experience', 'open-source', 'signal', 'terminal', 'contact']) {
      await expect(page.locator(`#${id}`)).toHaveCount(1);
    }
  });

  test('h1 carries the brand line', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByRole('heading', { level: 1 })).toContainText('keep working');
  });

  test('loads without console or page errors', async ({ page }) => {
    const errors: string[] = [];
    page.on('console', (message) => {
      if (message.type() !== 'error') return;
      const text = `${message.text()} ${message.location().url}`;
      if (IGNORED_CONSOLE_ERRORS.some((pattern) => pattern.test(text))) return;
      errors.push(message.text());
    });
    page.on('pageerror', (error) => errors.push(error.message));

    await page.goto('/');
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    expect(errors).toEqual([]);
  });

  test('has no horizontal overflow on a phone', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/');
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    const { scrollWidth, innerWidth } = await page.evaluate(() => ({
      scrollWidth: document.documentElement.scrollWidth,
      innerWidth: window.innerWidth,
    }));
    expect(scrollWidth).toBeLessThanOrEqual(innerWidth + 1);
  });

  test('night run toggles, survives a reload and can be switched back', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/');
    const html = page.locator('html');
    const toggle = page.getByRole('button', { name: 'Night run' });
    await expect(html).not.toHaveAttribute('data-nx-theme', 'night');
    await toggle.click();
    await expect(html).toHaveAttribute('data-nx-theme', 'night');
    await expect(toggle).toHaveAttribute('aria-pressed', 'true');

    await page.reload();
    await expect(html).toHaveAttribute('data-nx-theme', 'night');

    await page.keyboard.press('Control+k');
    const search = page.getByRole('combobox', { name: 'Search sections, projects and actions' });
    await expect(search).toBeFocused();
    await search.fill('night');
    await expect(page.getByRole('option', { name: /Toggle night run/ })).toBeVisible();
    await page.keyboard.press('Enter');
    await expect(html).not.toHaveAttribute('data-nx-theme', 'night');
  });
});

test.describe('resume page', () => {
  test('shows the name, links the PDF and never prints the phone number', async ({ page }) => {
    await page.goto('/resume');
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Nakshatra Kundlas');
    await expect(page.locator('a[href="/resume.pdf"]').first()).toBeAttached();

    const html = await page.content();
    expect(html).not.toMatch(/\+91|9962/);
  });
});
