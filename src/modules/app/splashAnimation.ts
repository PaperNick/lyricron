/**
 * Framework-free controller for the load splash ("Pulse").
 *
 *   0.15 s  waveform draws itself            1.00 s  caret draws
 *   1.10 s  wordmark letters stagger in      1.50 s  waveform starts "breathing",
 *   1.55 s  tagline                                   a spark runs along it, caret blinks
 *   1.90 s  progress bar
 *
 * When the app is ready, the waveform settles flat and the whole splash fades out, revealing the
 * app underneath. Everything is the Web Animations API plus one rAF loop that only touches
 * SVG attributes, so React never re-renders while it runs.
 *
 * With `prefers-reduced-motion`, the mark is shown fully drawn and the exit is a plain fade.
 */

const EASE_OUT = 'cubic-bezier(0.22, 1, 0.36, 1)';
const WAVE_POINTS = [
  [4, 24],
  [11, 24],
  [15, 13],
  [20, 33],
  [25, 19],
  [30, 24],
] as const;

/**
 * Browser automation (Playwright) skips the splash so tests don't wait on it.
 * Add `?splash` to the URL to force it on.
 */
export function shouldShowSplash(): boolean {
  return !navigator.webdriver || new URLSearchParams(window.location.search).has('splash');
}

export interface SplashElements {
  layer: HTMLElement;
  backdrop: HTMLElement;
  markWrap: HTMLElement;
  wave: SVGPathElement;
  caret: SVGPathElement;
  spark: SVGPathElement;
  chars: HTMLElement[];
  tagline: HTMLElement;
  status: HTMLElement;
}

/** @property leave Plays the hand-off; resolves once the splash can be removed. */
export interface SplashAnimation {
  start: () => void;
  leave: () => Promise<void>;
  dispose: () => void;
}

type RunAnimation = (
  element: Element,
  keyframes: Keyframe[],
  options: KeyframeAnimationOptions,
) => void;

type ScheduleTimer = (callback: () => void, ms: number) => void;

/** The waveform's points swing around the centre line; `env` eases the swing in and out. */
function wavePath(env: number, seconds: number): string {
  return (
    'M' +
    WAVE_POINTS.map(([x, y], index) => {
      const swing =
        1 +
        env *
          (0.17 * Math.sin((seconds * 2 * Math.PI) / 1.8 + index * 0.55) +
            0.05 * Math.sin((seconds * 2 * Math.PI) / 0.9 + index));
      return `${x} ${(24 + (y - 24) * swing).toFixed(2)}`;
    }).join(' L')
  );
}

function showFinalState(els: SplashElements): void {
  els.wave.style.strokeDashoffset = '0';
  els.caret.style.strokeDashoffset = '0';
  els.chars.forEach((char) => {
    char.style.opacity = '1';
  });
  els.tagline.style.opacity = '1';
  els.status.style.opacity = '1';
}

function playIntro(
  els: SplashElements,
  run: RunAnimation,
  schedule: ScheduleTimer,
  enableBreathing: () => void,
): void {
  run(els.wave, [{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], {
    duration: 850,
    delay: 150,
    easing: EASE_OUT,
  });
  run(els.caret, [{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], {
    duration: 450,
    delay: 1000,
    easing: EASE_OUT,
  });
  els.chars.forEach((char, index) =>
    run(
      char,
      [
        { opacity: 0, transform: 'translateY(0.28em)', filter: 'blur(8px)' },
        { opacity: 1, transform: 'none', filter: 'blur(0)' },
      ],
      { duration: 520, delay: 1100 + index * 45, easing: EASE_OUT },
    ),
  );
  run(
    els.tagline,
    [
      { opacity: 0, transform: 'translateY(8px)' },
      { opacity: 1, transform: 'none' },
    ],
    { duration: 450, delay: 1550, easing: EASE_OUT },
  );
  run(els.status, [{ opacity: 0 }, { opacity: 1 }], {
    duration: 400,
    delay: 1900,
    easing: EASE_OUT,
  });
  // The caret blinks from 1.5 s: a text cursor waiting for lyrics.
  run(
    els.caret,
    [
      { opacity: 1, easing: 'steps(1)' },
      { opacity: 0, offset: 0.5, easing: 'steps(1)' },
      { opacity: 1 },
    ],
    { duration: 1100, delay: 1500, iterations: Infinity, composite: 'replace' },
  );
  schedule(enableBreathing, 1500);
}

function settleAnimations(animations: Animation[]): void {
  for (const animation of animations) {
    if (animation.effect?.getComputedTiming().iterations === Infinity) {
      animation.cancel();
    } else {
      animation.finish();
    }
  }
}

function fadeOut(layer: HTMLElement, reduceMotion: boolean): Promise<void> {
  return layer
    .animate([{ opacity: 1 }, { opacity: 0 }], {
      duration: reduceMotion ? 200 : 500,
      easing: 'cubic-bezier(0.22, 0.61, 0.36, 1)',
      fill: 'forwards',
    })
    .finished.then(
      () => undefined,
      () => undefined,
    );
}

export function createSplashAnimation(els: SplashElements, reduceMotion: boolean): SplashAnimation {
  const animations: Animation[] = [];
  const timers: number[] = [];
  let raf = 0;
  let startedAt = 0;
  let lastFrame = 0;
  let env = 0;
  let envTarget = 0;

  const run: RunAnimation = (element, keyframes, options) => {
    animations.push(element.animate(keyframes, { fill: 'both', ...options }));
  };
  const schedule: ScheduleTimer = (callback, ms) => {
    timers.push(window.setTimeout(callback, ms));
  };

  const setWave = (d: string) => {
    els.wave.setAttribute('d', d);
    els.spark.setAttribute('d', d);
  };

  const frame = (now: number) => {
    const seconds = (now - startedAt) / 1000;
    env += (envTarget - env) * Math.min(1, (now - lastFrame) / 140);
    lastFrame = now;
    setWave(wavePath(env, seconds));
    if (envTarget > 0) {
      // 0..1 along the wave, then a beat of rest before the next pass.
      const position = (((seconds - 1.5) % 1.8) / 1.8) * 1.25;
      els.spark.style.strokeDashoffset = String(-Math.min(position, 1));
      els.spark.style.opacity =
        position < 1 ? String(Math.sin(Math.PI * Math.min(1, position)) ** 0.5) : '0';
    }
    raf = requestAnimationFrame(frame);
  };

  const stopLoop = () => {
    cancelAnimationFrame(raf);
    raf = 0;
  };

  const start = () => {
    startedAt = lastFrame = performance.now();
    setWave(wavePath(0, 0));

    if (reduceMotion) {
      showFinalState(els);
      return;
    }

    playIntro(els, run, schedule, () => {
      envTarget = 1;
    });
    raf = requestAnimationFrame(frame);
  };

  const leave = (): Promise<void> =>
    new Promise((resolve) => {
      envTarget = 0; // the waveform settles flat before the fade
      settleAnimations(animations);
      els.caret.style.opacity = '1';

      schedule(
        () => {
          stopLoop();
          setWave(wavePath(0, 0));
          els.spark.style.opacity = '0';
          void fadeOut(els.layer, reduceMotion).then(resolve);
        },
        reduceMotion ? 0 : 220,
      );
    });

  const dispose = () => {
    stopLoop();
    timers.forEach((id) => window.clearTimeout(id));
    animations.forEach((animation) => animation.cancel());
  };

  return { start, leave, dispose };
}
