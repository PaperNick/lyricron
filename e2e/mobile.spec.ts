import { expect, test } from '@playwright/test';
import type { Page } from '@playwright/test';

const SAMPLE_RATE = 8000;

/** Builds a silent PCM WAV in memory so the suite has no binary fixture. */
function silentWav(seconds: number): Buffer {
  const samples = seconds * SAMPLE_RATE;
  const dataSize = samples * 2;
  const buffer = Buffer.alloc(44 + dataSize);
  buffer.write('RIFF', 0);
  buffer.writeUInt32LE(36 + dataSize, 4);
  buffer.write('WAVE', 8);
  buffer.write('fmt ', 12);
  buffer.writeUInt32LE(16, 16);
  buffer.writeUInt16LE(1, 20);
  buffer.writeUInt16LE(1, 22);
  buffer.writeUInt32LE(SAMPLE_RATE, 24);
  buffer.writeUInt32LE(SAMPLE_RATE * 2, 28);
  buffer.writeUInt16LE(2, 32);
  buffer.writeUInt16LE(16, 34);
  buffer.write('data', 36);
  buffer.writeUInt32LE(dataSize, 40);
  return buffer;
}

const AUDIO = { name: 'sample.wav', mimeType: 'audio/wav', buffer: silentWav(30) };

async function loadAudio(page: Page) {
  await page.goto('/');
  await page.setInputFiles('input[type="file"][accept*="audio"]', AUDIO);
  await page.getByText('Type or paste').click();
  await expect(page.getByRole('tab', { name: 'Lyrics' })).toBeVisible();
}

test.describe('mobile layout', () => {
  test('uses tabbed panes and switches between them', async ({ page }) => {
    await loadAudio(page);

    await expect(page.getByRole('tab', { name: 'Lyrics' })).toHaveAttribute(
      'aria-selected',
      'true',
    );
    await page.locator('textarea:not([readonly])').first().fill('Line one\nLine two');

    await page.getByRole('tab', { name: 'Timing' }).click();
    await expect(page.getByTestId('raw-list')).toBeVisible();
    // Preview is its own tab here, so the pane has no Edit / Preview toggle.
    await expect(page.getByRole('button', { name: 'Edit view' })).toHaveCount(0);

    await page.getByRole('tab', { name: 'Preview' }).click();
    await expect(page.getByRole('heading', { name: 'Preview' })).toBeVisible();
    await expect(page.getByTestId('raw-list')).toHaveCount(0);
  });

  test('keeps the Lyrics rows aligned with the text when a line wraps', async ({ page }) => {
    await loadAudio(page);
    const editor = page.locator('[data-lyrics-editor]');
    await editor.fill(
      "We're chasing the night, chasing the night, chasing the night\nShort\n\nLast line",
    );

    // The visible text (textarea) and the row backgrounds (mirror) wrap lines identically only if
    // their text columns are exactly as wide.
    const widths = await editor.evaluate((textarea) => {
      const style = getComputedStyle(textarea);
      const mirrorText = document.querySelector('[data-line="0"] > div:last-child') as HTMLElement;
      return {
        textarea:
          textarea.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight),
        mirror: mirrorText.getBoundingClientRect().width,
      };
    });
    expect(Math.abs(widths.mirror - widths.textarea)).toBeLessThanOrEqual(1);
  });

  test('opens Add lyrics as a bottom sheet and drags it down to dismiss', async ({ page }) => {
    await page.goto('/');
    await page.setInputFiles('input[type="file"][accept*="audio"]', AUDIO);
    const dialog = page.getByRole('dialog', { name: 'Add lyrics' });
    await expect(dialog).toBeVisible();
    // A sheet is anchored to the bottom edge and spans the full width (once it has slid in).
    const viewport = page.viewportSize()!;
    await expect
      .poll(async () => {
        const rect = (await dialog.boundingBox())!;
        return [Math.round(rect.x), Math.round(rect.width), Math.round(rect.y + rect.height)];
      })
      .toEqual([0, viewport.width, viewport.height]);
    const box = (await dialog.boundingBox())!;

    // Drag the grabber well past the dismiss distance.
    const x = box.x + box.width / 2;
    const y = box.y + 10;
    await page.mouse.move(x, y);
    await page.mouse.down();
    await page.mouse.move(x, y + 60, { steps: 4 });
    await page.mouse.move(x, y + 180, { steps: 4 });
    await page.mouse.up();
    await expect(page.getByRole('dialog')).toHaveCount(0);
  });

  test('long-presses to start a selection and applies a bulk action', async ({ page }) => {
    await loadAudio(page);
    await page.locator('textarea:not([readonly])').first().fill('Line one\nLine two\nLine three');
    await page.getByRole('tab', { name: 'Timing' }).click();

    const stamps = page.locator('button[title="Click to edit the timestamp"]');
    for (const [index, value] of [
      [0, '00:05.00'],
      [1, '00:10.00'],
    ] as const) {
      await stamps.nth(index).click();
      const field = page.locator('input:not([type])').first();
      await field.fill(value);
      await field.press('Enter');
    }

    // A long press enters selection mode and selects the pressed row.
    await page
      .getByTestId('raw-list')
      .getByText('Line one')
      .evaluate((element) => {
        element.dispatchEvent(
          new PointerEvent('pointerdown', { bubbles: true, pointerType: 'touch' }),
        );
      });
    await expect(page.getByTestId('selection-count')).toHaveText('1 selected');

    // Tapping another row adds it to the selection.
    await page.getByTestId('raw-list').getByText('Line two').click();
    await expect(page.getByTestId('selection-count')).toHaveText('2 selected');

    await page.getByRole('button', { name: 'Shift selected +50 ms' }).click();
    await expect(stamps.nth(0)).toHaveText('00:05.05');
    await expect(stamps.nth(1)).toHaveText('00:10.05');

    await page.getByRole('button', { name: 'Deselect lines' }).click();
    await expect(page.getByTestId('selection-count')).toHaveCount(0);
  });

  test('auto-switches to Timing on annotate and opens a per-line dialog', async ({ page }) => {
    await loadAudio(page);
    await page.locator('textarea:not([readonly])').first().fill('Line one\nLine two\nLine three');

    await page.getByRole('button', { name: 'Play', exact: true }).click();
    await page.waitForTimeout(1200);
    await page.getByRole('button', { name: 'Annotate' }).click();

    // Annotating switches to the Timing tab.
    await expect(page.getByTestId('raw-list')).toBeVisible();
    const stamp = page.locator('button[title="Click to edit the timestamp"]').first();
    await expect(stamp).not.toHaveText('--:--.--');

    // Per-line actions live in the Line dialog, opened from ⋮.
    await page.getByRole('button', { name: 'Line actions' }).first().click();
    await page.getByRole('dialog').getByRole('button', { name: 'Clear timestamp' }).click();
    await expect(stamp).toHaveText('--:--.--');
  });
});
