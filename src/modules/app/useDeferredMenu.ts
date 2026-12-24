import { useRef, useState } from 'react';
import type { MouseEvent } from 'react';

/**
 * Manages a menu's anchor and queues its selected action until the exit transition finishes.
 * Opening a dialog while the menu is still closing causes competing focus traps, so actions wait
 * for the menu to release focus first.
 */
export function useDeferredMenu() {
  const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null);
  const pendingActionRef = useRef<(() => void) | null>(null);

  const cancelPendingAction = () => {
    pendingActionRef.current = null;
  };

  const openMenu = (event: MouseEvent<HTMLElement>) => {
    cancelPendingAction();
    setAnchorEl(event.currentTarget);
  };

  const closeMenu = () => {
    cancelPendingAction();
    setAnchorEl(null);
  };

  const runAfterClose = (action: () => void) => {
    pendingActionRef.current = action;
    setAnchorEl(null);
  };

  const handleExited = () => {
    const action = pendingActionRef.current;
    if (!action) {
      return;
    }
    pendingActionRef.current = null;
    action();
  };

  return {
    anchorEl,
    open: anchorEl !== null,
    openMenu,
    closeMenu,
    runAfterClose,
    handleExited,
  };
}
