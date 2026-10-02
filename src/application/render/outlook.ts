/**
 * @description Strip whitespace inside Outlook conditional comment blocks
 * (`<!--[if mso | IE]>...<![endif]-->`). This collapses the multi-line
 * fragments MJML emits into compact single-line blocks, matching upstream's
 * `minifyOutlookConditionnals`.
 */
export function minifyOutlookConditionals(content: string): string {
  return content.replace(/<!--\[if mso \| IE]>([\s\S]*?)<!\[endif]-->/g, (match) =>
    match.replace(/\s+/g, ' ').replace(/>\s+</g, '><').trim()
  );
}

/**
 * @description Merge adjacent Outlook conditional blocks by deleting the
 * boundary between a closing `<![endif]-->` and an immediately following
 * opening `<!--[if mso | IE]>`. This is how MJML fuses the fragmented
 * section/column wrappers into one clean Outlook-only table structure.
 * Matches upstream's `mergeOutlookConditionnals`.
 */
export function mergeOutlookConditionals(content: string): string {
  return content.replace(/<!\[endif]-->\s*?<!--\[if mso \| IE]>/g, '');
}
