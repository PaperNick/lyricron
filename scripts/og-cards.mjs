/**
 * Renders the social cards (1200 x 630) from scripts/og/card.html:
 *   website/card.png                  the home page card
 *   website/assets/cards/<slug>.webp  one card per page and article (also the blog thumbnails)
 *
 * Usage: node scripts/og-cards.mjs [slug ...]   (no arguments renders everything)
 *
 * Needs the Chromium that Playwright already installs for the e2e tests. The WebP files are
 * encoded by the browser itself, so no image library is required.
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { chromium } from '@playwright/test';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const template = pathToFileURL(path.join(root, 'scripts/og/card.html')).href;
const cardsDir = path.join(root, 'website/assets/cards');

/** slug -> [eyebrow, title]. Titles match each page's og:title, without the "- Lyricron" suffix. */
const PAGES = {
  blog: ['Blog', 'LRC & Synced Lyrics Guides'],
  faq: ['FAQ', 'LRC Files, Privacy & Offline Use'],
  'how-it-works': ['How it works', 'How to Sync Lyrics to a Song'],
  'lrc-format': ['Reference', 'What Is an LRC File? The Lyric Sync Format, Explained'],
  privacy: ['Privacy', 'Your Files Never Leave Your Device'],
  'fix-out-of-sync-lyrics': ['Troubleshooting', 'How to Fix Out-of-Sync Lyrics in 5 Minutes'],
  'foobar2000-lyrics-lrc': ['Player setup', 'foobar2000 Lyrics: Set Up LRC with OpenLyrics'],
  'how-lyricron-decodes-audio-browser': [
    'Under the hood',
    'How Lyricron Decodes Audio in Your Browser',
  ],
  'how-to-sync-lyrics-methods-compared': [
    'Comparison',
    'How to Sync Lyrics to a Song: 5 Methods Compared',
  ],
  'keyboard-first-lyric-timing': ['Workflow', 'The Keyboard-First Lyric Timing Workflow'],
  'lrc-metadata-tags': ['Reference', 'LRC Metadata Tags Explained: [ar:], [ti:], [offset:]'],
  'lrc-vs-srt': ['Comparison', 'LRC vs SRT: Which Format Do You Need?'],
  'make-karaoke-files-at-home': ['Guide', 'How to Make Karaoke Files at Home'],
  'minilyrics-alternatives': ['Alternatives', 'MiniLyrics Alternatives in 2026: What Works Now'],
  'musicolet-synced-lyrics-lrc': ['Player setup', 'Synced Lyrics in Musicolet: LRC Setup Guide'],
  'poweramp-lyrics-lrc': ['Player setup', 'Poweramp Lyrics: How to Add Synced LRC Files'],
  'vlc-lyrics-lrc': ['Player setup', 'VLC Lyrics: Why LRC Does Not Work in VLC (and 3 Fixes)'],
  'why-lyrics-tool-shouldnt-need-song-files': [
    'Opinion',
    "Why a Lyrics Tool Shouldn't Need Your Song Files",
  ],
};

const wanted = process.argv.slice(2);
const jobs = [];
if (wanted.length === 0 || wanted.includes('home')) {
  jobs.push({
    name: 'home',
    url: `${template}?kind=home`,
    png: path.join(root, 'website/card.png'),
  });
}
for (const [slug, [eyebrow, title]] of Object.entries(PAGES)) {
  if (wanted.length === 0 || wanted.includes(slug)) {
    const query = new URLSearchParams({ kind: 'page', eyebrow, title });
    jobs.push({
      name: slug,
      url: `${template}?${query}`,
      webp: path.join(cardsDir, `${slug}.webp`),
    });
  }
}

mkdirSync(cardsDir, { recursive: true });
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });

for (const job of jobs) {
  await page.goto(job.url);
  await page.evaluate(() => document.fonts.ready);
  const png = await page.screenshot({ type: 'png' });
  if (job.png) {
    writeFileSync(job.png, png);
  } else {
    const dataUrl = `data:image/png;base64,${png.toString('base64')}`;
    const webp = await page.evaluate(async (src) => {
      const img = new Image();
      img.src = src;
      await img.decode();
      const canvas = document.createElement('canvas');
      canvas.width = img.width;
      canvas.height = img.height;
      canvas.getContext('2d').drawImage(img, 0, 0);
      return canvas.toDataURL('image/webp', 0.82);
    }, dataUrl);
    writeFileSync(job.webp, Buffer.from(webp.split(',')[1], 'base64'));
  }
  console.log('rendered', job.name);
}

await browser.close();
