/*!
 * Matomo - free/libre analytics platform
 *
 * @link    https://matomo.org
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */

/**
 * The full stop that ends a sentence this plugin puts together: "。" after a Japanese or Chinese
 * one. The sentence itself decides, not the page's language: a text that is not translated yet is
 * English there.
 */
export function stopOf(sentence: string): string {
  return /[\u3040-\u30ff\u3400-\u9fff]/.test(sentence) ? '\u3002' : '.';
}

/** the sentence with its full stop, unless it ends with a stop of its own ("16. Nov.") */
export function withStop(text: string): string {
  return /[.!?…\u3002\uff01\uff1f]$/.test(text) ? text : `${text}${stopOf(text)}`;
}

/** the sentence without its full stop, where another word follows in it */
export function withoutStop(text: string): string {
  return text.replace(/[.\u3002]$/, '');
}
