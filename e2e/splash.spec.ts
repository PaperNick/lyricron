import { expect, test } from '@playwright/test';

// Automation skips the splash by default; `?splash` forces it on.
test('the load splash plays on refresh, then fades out to reveal the app', async ({ page }) => {
  await page.goto('/?splash');

  const splash = page.getByRole('status', { name: 'Loading Lyricron' });
  await expect(splash).toBeVisible();

  await expect(splash).toBeHidden({ timeout: 8000 });
  await expect(page.getByText('Drop an audio or video file')).toBeVisible();
});
