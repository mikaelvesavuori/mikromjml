import type { GlobalData } from '../../interfaces/index.js';

/**
 * @description Derive the responsive column class name from a parsed width.
 * Percentage widths become `mj-column-per-X` (e.g. `50%` → `mj-column-per-50`),
 * pixel widths become `mj-column-px-X`. Decimal points are replaced with
 * hyphens to match upstream MJML's `getColumnClass`.
 */
export function getColumnClass(width: string, unit: 'px' | '%'): string {
  const numeric = unit === '%' ? parseFloat(width).toString() : width;
  const normalised = numeric.replace(/\./g, '-');
  return unit === '%' ? `mj-column-per-${normalised}` : `mj-column-px-${normalised}`;
}

/**
 * @description Register a media query for a column class. The rule applies the
 * desktop width on viewports at or above the breakpoint; the inline `width:100%`
 * (stacking) is the default mobile state.
 */
export function addMediaQuery(
  className: string,
  width: string,
  unit: 'px' | '%',
  globalData: GlobalData
): void {
  if (unit === '%') {
    globalData.mediaQueries[className] = `width:${width}% !important; max-width: ${width}%;`;
  } else {
    globalData.mediaQueries[className] = `width:${width}px !important; max-width: ${width}px;`;
  }
}

/**
 * @description Parse a width attribute value like `50%` or `300px` into its
 * numeric value and unit. Defaults to `100%` when empty.
 */
export function parseWidth(value: string | undefined): { value: string; unit: 'px' | '%' } {
  if (!value || value === '') return { value: '100', unit: '%' };
  const match = value.trim().match(/^([\d.]+)\s*(px|%)?$/);
  if (!match) return { value: '100', unit: '%' };
  const num = match[1]!;
  const unit = (match[2] ?? '%') as 'px' | '%';
  return { value: num, unit };
}

/**
 * @description Compute the auto-width for a column that has no explicit width:
 * `100 / nonRawSiblings` percent. Two columns → `50`, three → `33.333`.
 */
export function autoColumnWidth(nonRawSiblings: number): string {
  return String(100 / nonRawSiblings);
}
