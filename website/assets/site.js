(() => {
  'use strict';

  const DEMO_TIMES = [8, 23, 38, 53, 66, 74, 89, 104];
  const DEMO_DURATION = 171;
  const DEMO_START_COUNT = 3;
  const DEMO_INTERVAL_MS = 1500;
  const DEMO_PRESSED_MS = 160;

  const pad = (value) => String(Math.floor(value)).padStart(2, '0');
  const formatStamp = (seconds) =>
    `${pad(seconds / 60)}:${pad(seconds % 60)}.00`;
  const formatClock = (seconds) => `${Math.floor(seconds / 60)}:${pad(seconds % 60)}`;

  function initNavToggle() {
    const navToggle = document.getElementById('nav-toggle');
    const navLinks = document.getElementById('nav-links');
    if (!navToggle || !navLinks) {
      return;
    }

    const setOpen = (open) => {
      navLinks.classList.toggle('open', open);
      navToggle.setAttribute('aria-expanded', String(open));
    };

    navToggle.addEventListener('click', () => {
      setOpen(!navLinks.classList.contains('open'));
    });
    navLinks.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => setOpen(false));
    });
  }

  /** Stamps one lyric line at a time, like the Annotate button in the app. */
  function initDemo() {
    const demo = document.getElementById('demo');
    if (!demo || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return;
    }

    const fill = document.getElementById('demo-fill');
    const knob = document.getElementById('demo-knob');
    const clock = document.getElementById('demo-clock');
    const nextLabel = document.getElementById('demo-next');
    const annotate = document.getElementById('demo-annot');
    if (!fill || !knob || !clock || !nextLabel || !annotate) {
      return;
    }

    const rows = Array.from(demo.querySelectorAll('.row.timing'), (row) => ({
      row,
      stamp: row.querySelector('.ts'),
      text: row.querySelector('.txt')?.textContent ?? '',
    }));
    if (rows.length === 0 || rows.some(({ stamp }) => !stamp)) {
      return;
    }

    let count = DEMO_START_COUNT;
    let timer = null;
    let pressTimer = null;

    function render(nextCount, flash) {
      const done = nextCount >= DEMO_TIMES.length;
      rows.forEach(({ row, stamp }, index) => {
        const timed = index < nextCount;
        row.classList.toggle('timed', timed);
        row.classList.toggle('active', index === nextCount - 1);
        row.classList.toggle('next', index === nextCount);
        stamp.textContent = timed ? formatStamp(DEMO_TIMES[index]) : '--:--.--';
        row.classList.remove('stamp');
        if (!flash || index !== nextCount - 1) {
          return;
        }
        void row.offsetWidth; // Restart the stamp animation.
        row.classList.add('stamp');
      });

      const now = nextCount > 0 ? DEMO_TIMES[nextCount - 1] + 1 : 0;
      const percentage = (now / DEMO_DURATION) * 100;
      fill.style.width = `${percentage}%`;
      knob.style.left = `${percentage}%`;
      clock.textContent = formatClock(now);
      nextLabel.textContent = done ? 'All lines timed' : rows[nextCount].text;
      annotate.classList.toggle('off', done);
    }

    function step() {
      if (count >= DEMO_TIMES.length) {
        count = DEMO_START_COUNT;
        render(count, false);
        return;
      }
      annotate.classList.add('pressed');
      window.clearTimeout(pressTimer);
      pressTimer = window.setTimeout(() => annotate.classList.remove('pressed'), DEMO_PRESSED_MS);
      count += 1;
      render(count, true);
    }

    function start() {
      if (timer !== null) {
        return;
      }
      timer = window.setInterval(step, DEMO_INTERVAL_MS);
    }

    function stop() {
      if (timer === null) {
        return;
      }
      window.clearInterval(timer);
      timer = null;
      window.clearTimeout(pressTimer);
      annotate.classList.remove('pressed');
    }

    render(count, false);

    if (!('IntersectionObserver' in window)) {
      start();
      return;
    }
    new IntersectionObserver((entries) => {
      if (entries[0]?.isIntersecting) {
        start();
      } else {
        stop();
      }
    }).observe(demo);
  }

  initNavToggle();
  initDemo();
})();
