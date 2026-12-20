import { useRef } from 'react';
import type { PointerEvent } from 'react';
import { duration, easing } from '../../theme/motion';

/** Dragging a sheet down past this distance, or faster than this speed (px/ms), dismisses it. */
const DISMISS_DISTANCE = 110;
const DISMISS_VELOCITY = 0.65;
/** Dragging up resists, like a rubber band. */
const RUBBER_BAND = 6;

interface DragState {
  startY: number;
  lastY: number;
  lastTime: number;
  offset: number;
  velocity: number;
}

export interface SheetDragHandlers {
  onPointerDown: (event: PointerEvent<HTMLElement>) => void;
  onPointerMove: (event: PointerEvent<HTMLElement>) => void;
  onPointerUp: (event: PointerEvent<HTMLElement>) => void;
  onPointerCancel: (event: PointerEvent<HTMLElement>) => void;
}

function restoreSheet(paper: HTMLElement): void {
  paper.style.transition = `transform ${duration.dialog}ms ${easing.outCubic}`;
  paper.style.transform = '';
}

/** Pointer drag for a bottom sheet: drag down to dismiss, drag up with rubber-band resistance. */
export function useSheetDrag(enabled: boolean, onDismiss: () => void): SheetDragHandlers {
  const drag = useRef<DragState | null>(null);

  const startDrag = (event: PointerEvent<HTMLElement>) => {
    if (!enabled || !event.isPrimary || event.button !== 0) {
      return;
    }
    const target = event.target as HTMLElement;
    if (!target.closest('[data-sheet-handle]') || target.closest('button')) {
      return;
    }
    drag.current = {
      startY: event.clientY,
      lastY: event.clientY,
      lastTime: performance.now(),
      offset: 0,
      velocity: 0,
    };
    event.currentTarget.style.transition = 'none';
    event.currentTarget.setPointerCapture(event.pointerId);
  };

  const moveDrag = (event: PointerEvent<HTMLElement>) => {
    const state = drag.current;
    if (!state) {
      return;
    }
    const now = performance.now();
    state.offset = event.clientY - state.startY;
    state.velocity = (event.clientY - state.lastY) / Math.max(1, now - state.lastTime);
    state.lastY = event.clientY;
    state.lastTime = now;
    const shown = state.offset > 0 ? state.offset : state.offset / RUBBER_BAND;
    event.currentTarget.style.transform = `translateY(${shown}px)`;
  };

  const endDrag = (event: PointerEvent<HTMLElement>) => {
    const state = drag.current;
    if (!state) {
      return;
    }
    drag.current = null;
    if (state.offset > DISMISS_DISTANCE || state.velocity > DISMISS_VELOCITY) {
      onDismiss();
      return;
    }
    restoreSheet(event.currentTarget);
  };

  const cancelDrag = (event: PointerEvent<HTMLElement>) => {
    if (!drag.current) {
      return;
    }
    drag.current = null;
    restoreSheet(event.currentTarget);
  };

  return {
    onPointerDown: startDrag,
    onPointerMove: moveDrag,
    onPointerUp: endDrag,
    onPointerCancel: cancelDrag,
  };
}
