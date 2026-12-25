/*!
 * Matomo - free/libre analytics platform
 *
 * @link    https://matomo.org
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */

/**
 * the longest a check run is waited for (ms; it takes 25 seconds), and when a screen says that its
 * data take long: these still count whenever they come
 */
export const ANSWER_LIMIT = 60000;

/**
 * the longest a screen waits for an answer it can do without (ms): the request that goes first
 * (api.ts outsideFirst) and what is asked once more for new results, where a later answer still
 * counts, and the last one (outsideNow)
 */
export const SHORT_LIMIT = 5000;

/**
 * The failure of a request that was not answered within ANSWER_LIMIT. Its message is empty: a
 * request that did not go through (errorText); the server may have done it all the same
 */
export const NO_ANSWER = new Error('');

/**
 * The request's answer, or NO_ANSWER after the limit: Matomo's AjaxHelper neither resolves nor
 * rejects a request whose connection was lost or that Matomo aborted, so whoever waits for one
 * alone would wait for good.
 */
export function withinLimit<T>(request: Promise<T>, limit = ANSWER_LIMIT): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const timer = window.setTimeout(() => reject(NO_ANSWER), limit);
    request.then(resolve, reject).finally(() => window.clearTimeout(timer));
  });
}
