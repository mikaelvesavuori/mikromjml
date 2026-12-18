/**
 * @description Output-encoding helpers for the renderer. Any value that lands
 * in the generated HTML must go through one of these — text nodes, HTML
 * attribute values, comments, or URLs. This is what keeps untrusted attribute
 * values (e.g. `href`, `alt`, `css-class`) from breaking out of their
 * attribute context and injecting markup.
 */

const HTML_ESCAPES: Record<string, string> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;'
};

/**
 * @description Escape a value for use in HTML text and in double-quoted HTML
 * attribute values. Covers the five XML predefined entities.
 */
export function escapeHtml(value: string): string {
  return String(value).replace(/[&<>"']/g, (ch) => HTML_ESCAPES[ch]!);
}

/**
 * @description Sanitise an `<!-- ... -->` comment body. HTML comments may not
 * contain `--`, and an abrupt `<!-->` close must be avoided.
 */
export function escapeComment(value: string): string {
  return String(value).replace(/--+/g, '- -').replace(/^>/, '');
}

/**
 * @description Strip characters that could terminate a `<style>` element or
 * break CSS string parsing. Used for values interpolated into raw `<style>`
 * blocks where HTML-escaping is not appropriate (the block content is CSS,
 * not HTML).
 */
export function sanitizeStyleValue(value: string): string {
  return String(value).replace(/[<>&]/g, '');
}

/**
 * @description Sanitise a URL for use inside a CSS `@import url(...)`. Removes
 * characters that could break out of the parentheses or the stylesheet.
 */
export function sanitizeCssUrl(value: string): string {
  return String(value).replace(/["'()\\\n\r\t]/g, '');
}

const SAFE_SCHEMES = new Set(['http', 'https', 'mailto', 'tel', 'cid', 'ftp']);
const SAFE_DATA_IMAGE = /^data:image\/(png|gif|jpe?g|webp|svg\+xml);base64,[a-z0-9+/=\s]+$/i;
const SCHEME_PATTERN = /^([a-z][a-z0-9+.-]*):/i;

const SAFE_CSS_LENGTH = /^\d+(\.\d+)?(px|pt|em|rem|%|cm|mm|in|q|pc)?$/i;

/**
 * @description Validate a CSS length (e.g. `600px`, `50%`, `1.5em`). Returns
 * `fallback` when the value is anything else — including strings that could
 * break CSS or HTML contexts.
 */
export function sanitizeCssLength(value: string, fallback = ''): string {
  const trimmed = String(value).trim();
  return SAFE_CSS_LENGTH.test(trimmed) ? trimmed : fallback;
}

/**
 * @description Validate and escape a URL for use in an HTML attribute.
 * Allows relative URLs, fragment identifiers, and protocol-relative URLs;
 * allows `http`, `https`, `mailto`, `tel`, `cid`, and `ftp` absolute URLs.
 * Disallows `javascript:`, `vbscript:` and non-image `data:` URLs, which have
 * no legitimate use in transactional email markup. Returns `#` for rejected
 * URLs. The returned value is safe to interpolate into a double-quoted
 * attribute.
 */
export function safeUrl(value: string, options?: { allowDataImage?: boolean }): string {
  const trimmed = String(value).trim();
  const scheme = SCHEME_PATTERN.exec(trimmed)?.[1]?.toLowerCase();
  const isSafe =
    scheme === undefined ||
    SAFE_SCHEMES.has(scheme) ||
    (options?.allowDataImage === true && SAFE_DATA_IMAGE.test(trimmed));
  return escapeHtml(isSafe ? trimmed : '#');
}
