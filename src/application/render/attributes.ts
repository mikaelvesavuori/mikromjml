import type { GlobalData, MjmlNode } from '../../interfaces/index.js';

const SIDES = ['top', 'right', 'bottom', 'left'] as const;
export type Side = (typeof SIDES)[number];

/** Attributes that support CSS shorthand expansion to per-side values. */
const SHORTHAND_ATTRS = new Set(['padding', 'margin']);

/**
 * @description Expand a CSS shorthand value into per-side values. Returns
 * `null` if the value is empty. Handles 1–4 space-separated terms.
 * - `10px`           → all sides 10px
 * - `10px 20px`      → top/bottom 10px, left/right 20px
 * - `10px 20px 30px` → top 10px, left/right 20px, bottom 30px
 * - `10 20 30 40`    → top, right, bottom, left
 */
export function expandShorthand(value: string): Record<Side, string> | null {
  if (value === undefined || value === null || value === '') return null;
  const parts = value.trim().split(/\s+/);
  if (parts.length === 0 || parts[0] === '') return null;
  const result: Record<Side, string> = { top: '', right: '', bottom: '', left: '' };
  if (parts.length === 1) {
    result.top = result.right = result.bottom = result.left = parts[0]!;
  } else if (parts.length === 2) {
    result.top = result.bottom = parts[0]!;
    result.right = result.left = parts[1]!;
  } else if (parts.length === 3) {
    result.top = parts[0]!;
    result.right = result.left = parts[1]!;
    result.bottom = parts[2]!;
  } else {
    result.top = parts[0]!;
    result.right = parts[1]!;
    result.bottom = parts[2]!;
    result.left = parts[3]!;
  }
  return result;
}

/**
 * @description Resolve the final attribute set for a node by merging layers in
 * precedence order (lowest to highest):
 *   1. `defaultAttributes['mj-all']` (from `<mj-all .../>`)
 *   2. `defaultAttributes[tagName]` (from `<mj-text .../>` inside `<mj-attributes>`)
 *   3. `mj-class` bundles (from `classes[name]` for each class in `mj-class`)
 *   4. `classesDefault[mjClass][tagName]` (per-tag defaults inside `<mj-class>` children)
 *   5. inline attributes on the tag (minus `mj-class`)
 */
export function resolveAttributes(node: MjmlNode, globalData: GlobalData): Record<string, string> {
  const tagName = node.tagName;
  const allDefaults = globalData.defaultAttributes['mj-all'] ?? {};
  const tagDefaults = globalData.defaultAttributes[tagName] ?? {};

  const mjClass = node.attributes['mj-class'] ?? '';
  const classNames = mjClass.split(/\s+/).filter((c) => c.length > 0);

  let classBundle: Record<string, string> = {};
  for (const cn of classNames) {
    classBundle = { ...classBundle, ...(globalData.classes[cn] ?? {}) };
  }

  let classTagDefaults: Record<string, string> = {};
  for (const cn of classNames) {
    const cd = globalData.classesDefault[cn];
    if (cd?.[tagName]) {
      classTagDefaults = { ...classTagDefaults, ...cd[tagName] };
    }
  }

  const inline = { ...node.attributes };
  delete inline['mj-class'];

  return {
    ...allDefaults,
    ...tagDefaults,
    ...classBundle,
    ...classTagDefaults,
    ...inline
  };
}

/**
 * @description Get a directional attribute value (e.g. `padding-top`), falling
 * back to the shorthand form (`padding`) if the directional one is not set.
 * This mirrors MJML's `getShorthandAttrValue` behaviour.
 */
export function getDirectional(attrs: Record<string, string>, base: string, side: Side): string {
  const directional = attrs[`${base}-${side}`];
  if (directional !== undefined && directional !== '') return directional;
  const shorthand = attrs[base];
  if (shorthand !== undefined && shorthand !== '' && SHORTHAND_ATTRS.has(base)) {
    const expanded = expandShorthand(shorthand);
    if (expanded) return expanded[side];
  }
  return '';
}
