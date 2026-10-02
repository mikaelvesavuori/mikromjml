import type { MjmlError, MjmlNode } from '../../interfaces/index.js';

/**
 * @description Map of `tagName → array of allowed parent tag names`.
 * A tag not in this map is unknown; a tag whose parent isn't in its allowed list
 * is misplaced. This is a pragmatic subset of upstream MJML's rules covering
 * the Pareto component set.
 */
const ALLOWED_PARENTS: Record<string, string[]> = {
  'mj-body': ['mjml'],
  'mj-head': ['mjml'],
  'mj-section': ['mj-body', 'mj-wrapper'],
  'mj-column': ['mj-section'],
  'mj-wrapper': ['mj-body'],
  'mj-text': ['mj-column'],
  'mj-button': ['mj-column'],
  'mj-image': ['mj-column'],
  'mj-divider': ['mj-column'],
  'mj-spacer': ['mj-column'],
  'mj-raw': ['mj-column', 'mj-body', 'mj-head', 'mj-section'],
  'mj-attributes': ['mj-head'],
  'mj-style': ['mj-head'],
  'mj-title': ['mj-head'],
  'mj-preview': ['mj-head'],
  'mj-font': ['mj-head'],
  'mj-breakpoint': ['mj-head'],
  'mj-class': ['mj-attributes'],
  'mj-all': ['mj-attributes']
};

/** Tags that are valid in MJML documents. */
const KNOWN_TAGS = new Set(['mjml', ...Object.keys(ALLOWED_PARENTS)]);

/** Tags whose children are not validated (content is opaque or declarative). */
const SKIP_VALIDATION = new Set([
  'mj-raw',
  'mj-text',
  'mj-button',
  'mj-table',
  'mj-attributes',
  'mj-class'
]);

/**
 * @description Walk the AST and collect validation errors. Returns an array
 * of `MjmlError`. Does not throw — the caller decides what to do based on
 * `validationLevel`.
 */
export function validateMjml(node: MjmlNode): MjmlError[] {
  const errors: MjmlError[] = [];
  if (node.tagName !== 'mjml') {
    errors.push(makeError(node, 'Document must be enclosed in <mjml> tags'));
    return errors;
  }
  if (node.children) {
    for (const child of node.children) {
      walk(child, 'mjml', errors);
    }
  }
  return errors;
}

function walk(node: MjmlNode, parentTag: string, errors: MjmlError[]): void {
  // Skip comment pseudo-nodes.
  if (node.tagName === '' && node.comment !== undefined) return;

  const allowedParents = ALLOWED_PARENTS[node.tagName];
  if (!allowedParents) {
    errors.push(makeError(node, `<${node.tagName}> is not a recognised MJML tag`));
    return;
  }
  if (!allowedParents.includes(parentTag)) {
    errors.push(
      makeError(node, `<${node.tagName}> must be inside <${allowedParents.join(' or ')}>`)
    );
  }

  if (SKIP_VALIDATION.has(node.tagName)) return;

  if (node.children) {
    for (const child of node.children) {
      walk(child, node.tagName, errors);
    }
  }
}

function makeError(node: MjmlNode, message: string): MjmlError {
  const line = node.line ?? 0;
  return {
    line,
    message,
    tagName: node.tagName,
    formattedMessage: line > 0 ? `Line ${line} — ${message}` : message
  };
}

/** Exported for the registry to test tag recognition. */
export function isKnownTag(tag: string): boolean {
  return KNOWN_TAGS.has(tag);
}
