import { useCallback, useEffect, useRef } from 'react';
import { isEditableTarget } from '../lib/dom';

/** How long the scrollbar lingers after the last manual scroll input. */
const HIDE_DELAY_MS = 1000;

const SCROLL_KEYS = new Set(['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End', ' ']);

/** The transparent scrollbar still occupies this much of the pane's right edge. */
const SCROLLBAR_HIT_WIDTH = 16;

function isScrollKey(event: KeyboardEvent): boolean {
  if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) {
    return false;
  }
  if (isEditableTarget(event.target)) {
    return false;
  }
  return SCROLL_KEYS.has(event.key);
}

function isScrollbarPointer(element: HTMLElement, event: PointerEvent): boolean {
  if (event.target !== element || event.button !== 0) {
    return false;
  }
  const rect = element.getBoundingClientRect();
  return event.clientX >= rect.right - SCROLLBAR_HIT_WIDTH;
}

/**
 * Keeps a scroll container's scrollbar invisible during programmatic scrolling (such as following
 * the playing line) and reveals it briefly after the user wheel-scrolls, swipes, drags the
 * scrollbar or uses scroll keys. Pair with the `data-scrollbar-visible` styles on the container.
 */
export function useAutoHideScrollbar<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const timerRef = useRef<number | null>(null);

  const clearTimer = useCallback(() => {
    if (timerRef.current === null) {
      return;
    }
    window.clearTimeout(timerRef.current);
    timerRef.current = null;
  }, []);

  const armTimer = useCallback(() => {
    clearTimer();
    timerRef.current = window.setTimeout(() => {
      timerRef.current = null;
      ref.current?.removeAttribute('data-scrollbar-visible');
    }, HIDE_DELAY_MS);
  }, [clearTimer]);

  const showScrollbar = useCallback(() => {
    const element = ref.current;
    if (!element) {
      return;
    }
    element.setAttribute('data-scrollbar-visible', '');
    armTimer();
  }, [armTimer]);

  const hideScrollbar = useCallback(() => {
    clearTimer();
    ref.current?.removeAttribute('data-scrollbar-visible');
  }, [clearTimer]);

  useEffect(() => {
    const element = ref.current;
    if (!element) {
      return;
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (!isScrollKey(event)) {
        return;
      }
      showScrollbar();
    };

    const handlePointerDown = (event: PointerEvent) => {
      if (!isScrollbarPointer(element, event)) {
        return;
      }
      showScrollbar();
    };

    const handleScroll = () => {
      // Keep the scrollbar up while a manual drag or momentum scroll is still moving.
      if (!element.hasAttribute('data-scrollbar-visible')) {
        return;
      }
      armTimer();
    };

    element.addEventListener('wheel', showScrollbar, { passive: true });
    element.addEventListener('touchmove', showScrollbar, { passive: true });
    element.addEventListener('keydown', handleKeyDown);
    element.addEventListener('pointerdown', handlePointerDown);
    element.addEventListener('scroll', handleScroll, { passive: true });

    return () => {
      element.removeEventListener('wheel', showScrollbar);
      element.removeEventListener('touchmove', showScrollbar);
      element.removeEventListener('keydown', handleKeyDown);
      element.removeEventListener('pointerdown', handlePointerDown);
      element.removeEventListener('scroll', handleScroll);
      clearTimer();
      element.removeAttribute('data-scrollbar-visible');
    };
  }, [armTimer, clearTimer, showScrollbar]);

  return { ref, hideScrollbar };
}
