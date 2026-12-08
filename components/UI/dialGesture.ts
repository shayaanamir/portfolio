/**
 * Shared between the radial menu's drag-to-turn gesture and other tap handlers:
 * after a drag, the browser still fires a click where the finger lifted, and that
 * click must not also count as a tap (e.g. opening a billboard on phones).
 */
export const dialGesture = {
    suppressNextClick: false,
};
