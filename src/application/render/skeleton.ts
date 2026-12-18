import type { GlobalData } from '../../interfaces/index.js';
import { escapeHtml, sanitizeCssUrl, sanitizeStyleValue } from './escape.js';

/**
 * @description Build the complete HTML document by wrapping rendered body
 * `content` in the doctype/head/body shell. The shell carries the Outlook
 * VML namespace declarations, the email reset styles, OfficeDocumentSettings,
 * the `.mj-outlook-group-fix` rule, lazily-injected font links, media queries,
 * collected `<mj-style>` blocks, and head `<mj-raw>` output — matching the
 * upstream MJML skeleton structure.
 */
export function buildSkeleton(content: string, data: GlobalData): string {
  const fontsTags = buildFontsTags(content, data.inlineStyle, data.fonts);
  const mediaQueriesTags = buildMediaQueriesTags(data.mediaQueries, data.breakpoint);
  const styleTags = buildStyleTags(data.style);
  const headRaw = data.headRaw.length > 0 ? data.headRaw.join('\n') : '';
  const lang = escapeHtml(data.lang);
  const dir = escapeHtml(data.dir);
  const title = escapeHtml(data.title);

  return `<!doctype html>
<html lang="${lang}" dir="${dir}" xmlns="http://www.w3.org/1999/xhtml" xmlns:v="urn:schemas-microsoft-com:vml" xmlns:o="urn:schemas-microsoft-com:office:office">
  <head>
    <title>${title}</title>
    <!--[if !mso]><!-->
    <meta http-equiv="X-UA-Compatible" content="IE=edge">
    <!--<![endif]-->
    <meta http-equiv="Content-Type" content="text/html; charset=UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <style type="text/css">
      #outlook a { padding:0; }
      body { margin:0;padding:0;-webkit-text-size-adjust:100%;-ms-text-size-adjust:100%; }
      table, td { border-collapse:collapse;mso-table-lspace:0pt;mso-table-rspace:0pt; }
      img { border:0;height:auto;line-height:100%; outline:none;text-decoration:none;-ms-interpolation-mode:bicubic; }
      p { display:block;margin:13px 0; }
    </style>
    <!--[if mso]>
    <noscript>
    <xml>
    <o:OfficeDocumentSettings>
      <o:AllowPNG/>
      <o:PixelsPerInch>96</o:PixelsPerInch>
    </o:OfficeDocumentSettings>
    </xml>
    </noscript>
    <![endif]-->
    <!--[if lte mso 11]>
    <style type="text/css">
      .mj-outlook-group-fix { width:100% !important; }
    </style>
    <![endif]-->
    ${fontsTags}
    ${mediaQueriesTags}
    ${styleTags}
    ${headRaw}
  </head>
  ${content}
</html>`;
}

/**
 * @description Emit `<link>` and `@import` tags for fonts actually referenced in
 * the rendered content or inline styles. Wrapped in a non-Outlook conditional
 * since Outlook cannot load web fonts. Matches upstream MJML's `buildFontsTags`.
 */
function buildFontsTags(
  content: string,
  inlineStyle: string[],
  fonts: Record<string, string>
): string {
  const used: string[] = [];
  for (const [name, url] of Object.entries(fonts)) {
    const fontRegex = new RegExp(`font-family:[^;}]*${escapeRegex(name)}`, 'i');
    const attrRegex = new RegExp(`"[^"]*font-family:[^"]*${escapeRegex(name)}[^"]*"`, 'gi');
    if (
      content.match(attrRegex) ||
      content.match(fontRegex) ||
      inlineStyle.some((s) => s.match(fontRegex))
    ) {
      used.push(url);
    }
  }
  if (used.length === 0) return '';
  const links = used
    .map((url) => `      <link href="${escapeHtml(url)}" rel="stylesheet" type="text/css">`)
    .join('\n');
  const imports = used.map((url) => `      @import url(${sanitizeCssUrl(url)});`).join('\n');
  return `<!--[if !mso]><!-->
${links}
      <style type="text/css">
${imports}
      </style>
      <!--<![endif]-->`;
}

/**
 * @description Emit the media query `<style>` blocks for column widths, plus
 * the Thunderbird-specific `.moz-text-html` prefixed copy.
 */
function buildMediaQueriesTags(mediaQueries: Record<string, string>, breakpoint: string): string {
  const classNames = Object.keys(mediaQueries);
  if (classNames.length === 0) return '';
  const bp = sanitizeStyleValue(breakpoint);
  const rules = classNames.map((cn) => `      .${cn} { ${mediaQueries[cn]} }`).join('\n');
  const mozRules = classNames
    .map((cn) => `      .moz-text-html .${cn} { ${mediaQueries[cn]} }`)
    .join('\n');
  return `<style type="text/css">
    @media only screen and (min-width:${bp}) {
${rules}
    }
  </style>
  <style media="screen and (min-width:${bp})">
${mozRules}
  </style>`;
}

/**
 * @description Emit non-inline `<mj-style>` contents inside a `<style>` block.
 */
function buildStyleTags(style: string[]): string {
  if (style.length === 0) return '';
  return `<style type="text/css">
    ${style.join('\n    ')}
  </style>`;
}

function escapeRegex(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}
