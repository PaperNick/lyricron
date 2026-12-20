(() => {
  'use strict';

  const STORAGE_KEY = 'lyricron-brand-theme';
  const THEMES = new Set(['light', 'dark']);
  const root = document.documentElement;

  /** Reads the saved theme, or `null` when nothing valid is stored or storage is unavailable. */
  function readStoredTheme() {
    try {
      const value = window.localStorage.getItem(STORAGE_KEY);
      return THEMES.has(value) ? value : null;
    } catch {
      return null;
    }
  }

  function storeTheme(theme) {
    try {
      window.localStorage.setItem(STORAGE_KEY, theme);
    } catch {
      // Storage can be unavailable (private mode, file://); the toggle still works for this page.
    }
  }

  function systemTheme() {
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }

  function syncThemeButtons(activeTheme) {
    for (const button of document.querySelectorAll('[data-theme-button]')) {
      const pressed = button.dataset.themeButton === activeTheme;
      button.setAttribute('aria-pressed', String(pressed));
    }
  }

  function applyTheme(theme) {
    if (!THEMES.has(theme)) {
      return;
    }
    root.dataset.theme = theme;
    syncThemeButtons(theme);
  }

  function setupThemeToggle() {
    const buttons = document.querySelectorAll('[data-theme-button]');
    if (buttons.length === 0) {
      return;
    }

    applyTheme(readStoredTheme() ?? systemTheme());

    for (const button of buttons) {
      button.addEventListener('click', () => {
        const theme = button.dataset.themeButton;
        if (!theme || !THEMES.has(theme)) {
          return;
        }
        storeTheme(theme);
        applyTheme(theme);
      });
    }
  }

  function setupSystemThemeListener() {
    const media = window.matchMedia('(prefers-color-scheme: dark)');
    media.addEventListener('change', (event) => {
      if (readStoredTheme() !== null) {
        return;
      }
      applyTheme(event.matches ? 'dark' : 'light');
    });
  }

  function announce(message) {
    const status = document.querySelector('[data-copy-status]');
    if (!status) {
      return;
    }
    status.textContent = message;
  }

  /** Fallback for file:// pages, where the async Clipboard API is usually unavailable. */
  function fallbackCopy(value) {
    const field = document.createElement('textarea');
    field.value = value;
    field.setAttribute('readonly', '');
    field.style.position = 'fixed';
    field.style.opacity = '0';
    document.body.append(field);
    field.select();
    try {
      return document.execCommand('copy');
    } catch {
      return false;
    } finally {
      field.remove();
    }
  }

  async function copyText(value) {
    const clipboard = navigator.clipboard;
    if (!clipboard?.writeText) {
      return fallbackCopy(value);
    }
    try {
      await clipboard.writeText(value);
      return true;
    } catch {
      return fallbackCopy(value);
    }
  }

  function showCopiedState(target) {
    target.dataset.copied = 'true';
    window.setTimeout(() => {
      delete target.dataset.copied;
    }, 1200);
  }

  async function handleCopyClick(event) {
    const target = event.target instanceof Element ? event.target.closest('[data-copy]') : null;
    if (!target) {
      return;
    }

    const value = target.dataset.copy;
    if (!value) {
      return;
    }

    const copied = await copyText(value);
    if (!copied) {
      announce(`Could not copy ${value}. Select it and copy manually.`);
      return;
    }

    announce(`Copied ${value}`);
    showCopiedState(target);
  }

  function setupCopyToClipboard() {
    if (!document.querySelector('[data-copy]')) {
      return;
    }
    document.addEventListener('click', handleCopyClick);
  }

  setupThemeToggle();
  setupSystemThemeListener();
  setupCopyToClipboard();
})();
