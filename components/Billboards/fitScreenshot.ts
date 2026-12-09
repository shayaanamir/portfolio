import type { SyntheticEvent } from 'react';

/**
 * onLoad for a screenshot shown with `object-fit: cover`: a portrait one (a phone screen)
 * would be cropped to its top strip, so show it whole instead.
 */
export function fitTallScreenshot(e: SyntheticEvent<HTMLImageElement>) {
  const img = e.currentTarget;
  if (img.naturalHeight > img.naturalWidth) {
    img.style.objectFit = 'contain';
    img.style.objectPosition = 'center';
  }
}
