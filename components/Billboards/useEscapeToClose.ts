import { useEffect, useLayoutEffect, useRef } from 'react';

/** Return true when the key was handled: it is then kept from everything else on the page. */
type KeyHandler = (e: KeyboardEvent) => boolean;

/**
 * Open overlays, innermost last. Only the top one gets keys, so Escape in a screenshot
 * viewer closes the viewer, not the project card under it.
 */
const stack: { current: KeyHandler }[] = [];

function onKey(e: KeyboardEvent) {
  const top = stack[stack.length - 1];
  if (top?.current(e)) {
    e.preventDefault();
    e.stopImmediatePropagation();
  }
}

/**
 * Keyboard handling for a billboard overlay while it is mounted. Listens in the capture
 * phase so the page's own handlers (Escape closes the menu and sends the camera home,
 * arrows switch section) never see a key the overlay handled.
 */
export function useOverlayKeys(handler: KeyHandler) {
  const ref = useRef(handler);
  useLayoutEffect(() => {
    ref.current = handler;
  });

  useEffect(() => {
    const entry = { current: (e: KeyboardEvent) => ref.current(e) };
    stack.push(entry);
    if (stack.length === 1) window.addEventListener('keydown', onKey, true);
    return () => {
      stack.splice(stack.indexOf(entry), 1);
      if (stack.length === 0) window.removeEventListener('keydown', onKey, true);
    };
  }, []);
}

/** Escape closes the overlay, and only the overlay. */
export function useEscapeToClose(onClose: () => void) {
  useOverlayKeys((e) => {
    if (e.key !== 'Escape') return false;
    onClose();
    return true;
  });
}
