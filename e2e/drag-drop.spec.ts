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
  buffer.writeUInt16LE(1, 20); // PCM
  buffer.writeUInt16LE(1, 22); // mono
  buffer.writeUInt32LE(SAMPLE_RATE, 24);
  buffer.writeUInt32LE(SAMPLE_RATE * 2, 28); // byte rate
  buffer.writeUInt16LE(2, 32); // block align
  buffer.writeUInt16LE(16, 34); // bits per sample
  buffer.write('data', 36);
  buffer.writeUInt32LE(dataSize, 40);
  return buffer;
}

const AUDIO = { name: 'sample.wav', mimeType: 'audio/wav', buffer: silentWav(5) };

interface DropFile {
  name: string;
  mimeType: string;
  content: string;
}

/** Simulates dropping a file anywhere on the page. */
async function dropFile(page: Page, file: DropFile): Promise<void> {
  await page.evaluate(({ name, mimeType, content }) => {
    const dataTransfer = new DataTransfer();
    dataTransfer.items.add(new File([content], name, { type: mimeType }));
    window.dispatchEvent(new DragEvent('drop', { dataTransfer, bubbles: true, cancelable: true }));
  }, file);
}

/** Simulates dragging a file over the page without dropping it. */
async function dragOverPage(page: Page, name = 'anything.bin'): Promise<void> {
  await page.evaluate((fileName) => {
    const dataTransfer = new DataTransfer();
    dataTransfer.items.add(new File(['x'], fileName, { type: 'application/octet-stream' }));
    window.dispatchEvent(
      new DragEvent('dragenter', { dataTransfer, bubbles: true, cancelable: true }),
    );
  }, name);
}

/** Loads audio and stops on the add-lyrics screen. */
async function loadAudio(page: Page): Promise<void> {
  await page.goto('/');
  await page.setInputFiles('input[type="file"][accept*="audio"]', AUDIO);
  await expect(page.getByRole('dialog', { name: 'Add lyrics' })).toBeVisible();
}

/** Loads audio, chooses manual entry and puts one line in the editor. */
async function loadEditor(page: Page): Promise<void> {
  await loadAudio(page);
  await page.getByText('Type or paste').click();
  await page.locator('textarea:not([readonly])').first().fill('My own line');
  await expect(page.getByRole('heading', { name: 'Timing' })).toBeVisible();
}

test.describe('dragging files', () => {
  test('imports an .lrc file dropped on the add-lyrics screen', async ({ page }) => {
    await loadAudio(page);

    await dropFile(page, {
      name: 'dragged.lrc',
      mimeType: 'text/plain',
      content: '[00:05.00]Dragged line\n[00:10.00]Second dragged line\n',
    });

    await expect(page.getByRole('heading', { name: 'Timing' })).toBeVisible();
    const list = page.getByTestId('raw-list');
    await expect(list.getByText('Dragged line', { exact: true })).toBeVisible();
    await expect(list.getByText('Second dragged line')).toBeVisible();
    await expect(page.getByRole('button', { name: '00:05.00' })).toBeVisible();
  });

  test('imports a .txt file dropped on the add-lyrics screen', async ({ page }) => {
    await loadAudio(page);

    await dropFile(page, {
      name: 'dragged.txt',
      mimeType: 'text/plain',
      content: 'Plain dragged one\nPlain dragged two',
    });

    await expect(page.getByRole('heading', { name: 'Timing' })).toBeVisible();
    const list = page.getByTestId('raw-list');
    await expect(list.getByText('Plain dragged one')).toBeVisible();
    await expect(list.getByText('Plain dragged two')).toBeVisible();
    await expect(list.getByText('--:--.--').first()).toBeVisible();
  });

  test('swaps the audio without asking when media is dropped before any lyrics', async ({
    page,
  }) => {
    await loadAudio(page);

    await dropFile(page, { name: 'other.mp3', mimeType: 'audio/mpeg', content: 'not audio' });

    // Nothing to lose, so no confirmation: Add lyrics simply opens again for the new file.
    await expect(page.getByText('Start a new project?')).toHaveCount(0);
    await expect(page.getByRole('dialog', { name: 'Add lyrics' })).toBeVisible();
    await expect(page.getByText('other.mp3')).toBeVisible();
    await expect(page.getByText('Drop an audio or video file')).toHaveCount(0);
  });

  test('asks before a dropped media file starts a new project in the editor', async ({ page }) => {
    await loadEditor(page);

    await dropFile(page, { name: 'next-track.mp3', mimeType: 'audio/mpeg', content: 'not audio' });

    const dialog = page.getByRole('dialog');
    await expect(dialog).toBeVisible();
    await expect(dialog.getByText('Start a new project?')).toBeVisible();

    // Cancelling keeps the current project untouched.
    await dialog.getByRole('button', { name: 'Cancel' }).click();
    await expect(page.locator('textarea:not([readonly])').first()).toHaveValue('My own line');

    // Confirming discards it and loads the dropped file as the new project.
    await dropFile(page, { name: 'next-track.mp3', mimeType: 'audio/mpeg', content: 'not audio' });
    await page.getByRole('dialog').getByRole('button', { name: 'Start new project' }).click();

    await expect(page.getByRole('dialog', { name: 'Add lyrics' })).toBeVisible();
    await page.getByText('Type or paste').click();
    await expect(page.getByTestId('raw-list').getByText('My own line')).toHaveCount(0);
  });

  test('asks before a dropped media file starts a new project over a saved one', async ({
    page,
  }) => {
    await page.addInitScript(() => {
      localStorage.setItem(
        'lyricron-v1',
        JSON.stringify({
          audioName: 'saved-song.wav',
          lines: [{ id: 'saved-line', text: 'Saved line', time: 5 }],
        }),
      );
    });
    await page.goto('/');
    await expect(page.getByText('Pick up where you left off')).toBeVisible();

    await dropFile(page, { name: 'next-track.mp3', mimeType: 'audio/mpeg', content: 'not audio' });

    const dialog = page.getByRole('dialog');
    await expect(dialog.getByText('Start a new project?')).toBeVisible();
    await expect(dialog.getByText(/next-track\.mp3/)).toBeVisible();
    await expect(dialog.getByRole('button', { name: 'Use existing' })).toHaveCount(0);

    await dialog.getByRole('button', { name: 'Start new project' }).click();
    await expect(page.getByRole('dialog', { name: 'Add lyrics' })).toBeVisible();
    await page.getByText('Type or paste').click();
    await expect(page.locator('[data-lyrics-editor]')).toHaveValue('');
    await expect(page.getByText('Saved line')).toHaveCount(0);
  });

  test('closes Add lyrics when a lyrics file is dropped onto it', async ({ page }) => {
    await loadAudio(page);

    await dropFile(page, {
      name: 'dragged.lrc',
      mimeType: 'text/plain',
      content: '[00:05.00]Dragged line\n',
    });

    await expect(page.getByRole('dialog')).toHaveCount(0);
    await expect(page.getByTestId('raw-list').getByText('Dragged line')).toBeVisible();
  });

  test('asks before a dropped lyrics file replaces the editor lyrics', async ({ page }) => {
    await loadEditor(page);

    const droppedLyrics = {
      name: 'other.lrc',
      mimeType: 'text/plain',
      content: '[00:01.00]Replaced line\n',
    };
    await dropFile(page, droppedLyrics);

    const dialog = page.getByRole('dialog');
    await expect(dialog.getByText('Replace existing lyrics?')).toBeVisible();

    // Cancelling keeps the current lyrics.
    await dialog.getByRole('button', { name: 'Cancel' }).click();
    await expect(page.locator('textarea:not([readonly])').first()).toHaveValue('My own line');
    await expect(page.getByText('Replaced line')).toHaveCount(0);

    // Confirming swaps in the dropped file's lyrics without leaving the editor.
    await dropFile(page, droppedLyrics);
    await page.getByRole('dialog').getByRole('button', { name: 'Replace' }).click();

    await expect(page.getByRole('heading', { name: 'Timing' })).toBeVisible();
    await expect(page.getByTestId('raw-list').getByText('Replaced line')).toBeVisible();
    await expect(page.locator('textarea:not([readonly])').first()).toHaveValue('Replaced line');
  });

  test('rejects other file types dropped in the editor', async ({ page }) => {
    await loadEditor(page);

    await dropFile(page, { name: 'cover.png', mimeType: 'image/png', content: 'not an image' });

    await expect(
      page.getByText(
        'Drop audio or video to start a new project, or .lrc, .srt, .txt to replace the lyrics',
      ),
    ).toBeVisible();
    await expect(page.locator('textarea:not([readonly])').first()).toHaveValue('My own line');
  });

  test('shows a screen-specific drop hint while dragging', async ({ page }) => {
    await loadAudio(page);

    await dragOverPage(page, 'lyrics.lrc');
    await expect(
      page.getByText('Drop lyrics to import them, or media to change the audio'),
    ).toBeVisible();
    await dropFile(page, { name: 'dragged.lrc', mimeType: 'text/plain', content: 'Hello' });

    await expect(
      page.getByText('Drop lyrics to import them, or media to change the audio'),
    ).toHaveCount(0);
    await expect(page.getByRole('heading', { name: 'Timing' })).toBeVisible();

    await dragOverPage(page, 'song.mp3');
    await expect(
      page.getByText('Drop media for a new project, or lyrics to replace them'),
    ).toBeVisible();
  });
});
