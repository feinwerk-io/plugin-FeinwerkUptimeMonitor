/*!
 * Matomo - free/libre analytics platform
 *
 * @link    https://matomo.org
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */

/** below this width (px) a screen takes its phone layout (.fwum-narrow, lists instead of tables) */
export const NARROW_PX = 600;

/**
 * below this width (px) the "Uptime: Matomo" widget shows its key figures as rows, like Matomo's
 * sparkline rows (a dashboard column of a third or a quarter), so its strip and addresses show
 * without scrolling
 */
export const ROWS_PX = 400;

/**
 * below this width (px) the uptime page puts each strip's uptime under its name (is-tiny): a
 * dashboard column of a quarter on a laptop leaves no room for both on one line
 */
export const TINY_PX = 220;

/**
 * below this width (px) a side's values stand under its name in the address list (is-tight): the
 * server's name is the longer one, so its values alone would move there
 */
export const TIGHT_PX = 270;

/**
 * Calls back whether the element is narrower than NARROW_PX, and its width (px), now and whenever
 * its own width changes: a screen follows its own width, not the window's (a dashboard column, a
 * phone). A dashboard reload replaces a widget's HTML without unmounting the app: the observer lets
 * go once the element left the page. Null without ResizeObserver (the media query then decides).
 */
export function observeNarrow(
  element: Element,
  narrow: (isNarrow: boolean, width: number) => void,
): ResizeObserver | null {
  if (typeof ResizeObserver === 'undefined') {
    return null;
  }
  const observer = new ResizeObserver((entries) => {
    if (!element.isConnected) {
      observer.disconnect();
      return;
    }
    const width = entries[0] ? entries[0].contentRect.width : 0;
    if (width > 0) {
      narrow(width < NARROW_PX, width);
    }
  });
  observer.observe(element);
  return observer;
}
