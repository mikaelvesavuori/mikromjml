import { escapeHtml, sanitizeCssUrl } from './escape.js';

/**
 * @description Build a `background` shorthand declaration from an optional
 * `background-url` and `background-color`. The URL is emitted as
 * `url("…")` with quote/parenthesis-breaking characters stripped; the color
 * is HTML-escaped. Returns `''` when neither is set.
 *
 * Output examples:
 * - color only:        `background:#ffffff;`
 * - url only:          `background:url("https://…/bg.png") no-repeat center/cover;`
 * - url + color:       `background:#ffffff url("https://…/bg.png") no-repeat center/cover;`
 */
export function buildBackgroundStyle(bgUrl?: string, bgColor?: string): string {
  const url = bgUrl ? sanitizeCssUrl(bgUrl) : '';
  const color = bgColor ? escapeHtml(bgColor) : '';
  if (url && color) {
    return `background:${color} url("${url}") no-repeat center/cover;`;
  }
  if (url) {
    return `background:url("${url}") no-repeat center/cover;`;
  }
  if (color) {
    return `background:${color};`;
  }
  return '';
}
