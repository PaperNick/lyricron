import { useEffect, useRef } from 'react';
import { useLatest } from '../../hooks/useLatest';
import { createSplashAnimation } from './splashAnimation';
import type { SplashAnimation } from './splashAnimation';
import {
  Backdrop,
  DrawPath,
  Layer,
  Letter,
  MarkWrap,
  SparkPath,
  Stage,
  Status,
  Tagline,
  Track,
  Wordmark,
} from './SplashScreen.styles';

/**
 * Shortest time on screen, measured from mount. Long enough for the mark, wordmark and tagline to
 * finish drawing, so leaving early never snaps an animation to its end state.
 */
const MIN_VISIBLE_MS = 1600;

const WORDMARK = 'Lyricron';
const WAVE_D = 'M4 24 L11 24 L15 13 L20 33 L25 19 L30 24';
const CARET_D = 'M30 24 L30 6 L30 40';

/** @property ready True once the app has finished restoring; the splash then plays its exit. */
interface Props {
  ready: boolean;
  statusText: string;
  onDone: () => void;
}

export function SplashScreen({ ready, statusText, onDone }: Props) {
  const layerRef = useRef<HTMLDivElement>(null);
  const backdropRef = useRef<HTMLDivElement>(null);
  const markWrapRef = useRef<HTMLDivElement>(null);
  const waveRef = useRef<SVGPathElement>(null);
  const caretRef = useRef<SVGPathElement>(null);
  const sparkRef = useRef<SVGPathElement>(null);
  const wordRef = useRef<HTMLHeadingElement>(null);
  const taglineRef = useRef<HTMLParagraphElement>(null);
  const statusRef = useRef<HTMLDivElement>(null);
  const animationRef = useRef<SplashAnimation | null>(null);
  const mountedAt = useRef(0);
  const onDoneRef = useLatest(onDone);

  useEffect(() => {
    const layer = layerRef.current;
    const backdrop = backdropRef.current;
    const markWrap = markWrapRef.current;
    const wave = waveRef.current;
    const caret = caretRef.current;
    const spark = sparkRef.current;
    const word = wordRef.current;
    const tagline = taglineRef.current;
    const status = statusRef.current;
    if (
      !layer ||
      !backdrop ||
      !markWrap ||
      !wave ||
      !caret ||
      !spark ||
      !word ||
      !tagline ||
      !status
    ) {
      return;
    }

    const animation = createSplashAnimation(
      {
        layer,
        backdrop,
        markWrap,
        wave,
        caret,
        spark,
        chars: Array.from(word.children) as HTMLElement[],
        tagline,
        status,
      },
      window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    );
    animationRef.current = animation;
    mountedAt.current = performance.now();
    animation.start();

    return () => {
      animation.dispose();
      animationRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (!ready) {
      return;
    }

    let cancelled = false;
    const wait = Math.max(0, MIN_VISIBLE_MS - (performance.now() - mountedAt.current));
    const timer = window.setTimeout(() => {
      void animationRef.current?.leave().then(() => {
        if (!cancelled) {
          onDoneRef.current();
        }
      });
    }, wait);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [ready, onDoneRef]);

  return (
    <Layer ref={layerRef}>
      <Backdrop ref={backdropRef} />
      <Stage role="status" aria-live="polite" aria-label="Loading Lyricron">
        <MarkWrap ref={markWrapRef}>
          <svg viewBox="1 3 32 40" aria-hidden="true">
            <DrawPath ref={waveRef} pathLength={1} d={WAVE_D} />
            <DrawPath ref={caretRef} pathLength={1} d={CARET_D} />
            <SparkPath ref={sparkRef} pathLength={1} d={WAVE_D} />
          </svg>
        </MarkWrap>
        <Wordmark ref={wordRef} aria-label={WORDMARK}>
          {[...WORDMARK].map((char, index) => (
            <Letter key={index} aria-hidden="true">
              {char}
            </Letter>
          ))}
        </Wordmark>
        <Tagline ref={taglineRef}>Every line, right on time.</Tagline>
        <Status ref={statusRef}>
          <Track />
          <span>{statusText}</span>
        </Status>
      </Stage>
    </Layer>
  );
}
