import { escapeHtml } from '../../application/render/escape.js';
import {
  addMediaQuery,
  autoColumnWidth,
  getColumnClass,
  parseWidth
} from '../../application/render/mediaQueries.js';
import {
  BodyComponent,
  buildChildProps,
  isRenderableNode,
  renderCommentNode
} from '../Component.js';

/**
 * @description `<mj-column>` — the responsive layout unit. Auto-splits the
 * section width equally among siblings (e.g. two columns → 50% each), or
 * uses an explicit `width` attribute. Renders an inline-block `<div>` with
 * the `mj-column-per-X` / `mj-outlook-group-fix` classes, whose inline
 * `width:100%` (stacking) is overridden by a media query at the breakpoint
 * to restore desktop widths. Each child is rendered in its own `<tr><td>`.
 */
export class MjColumn extends BodyComponent {
  public render(): string {
    const { value: widthValue, unit } = this.computeWidth();
    const className = getColumnClass(widthValue, unit);

    // Register the media query for this column class (desktop width override).
    addMediaQuery(className, widthValue, unit, this.globalData);

    const cssClass = this.getAttribute('css-class');
    const vAlign = this.getAttribute('vertical-align', 'top');
    const direction =
      this.getAttribute('direction', this.context.direction) === 'rtl' ? 'rtl' : 'ltr';
    const bgColor = this.getAttribute('background-color');
    const classes = [className, 'mj-outlook-group-fix'];
    if (cssClass) classes.push(cssClass);

    const divStyle = [
      'font-size:0px',
      'text-align:left',
      `direction:${direction}`,
      'display:inline-block',
      `vertical-align:${escapeHtml(vAlign)}`,
      'width:100%',
      bgColor ? `background-color:${escapeHtml(bgColor)}` : ''
    ]
      .filter(Boolean)
      .join(';');

    const tableStyle = `vertical-align:top;${bgColor ? `background-color:${escapeHtml(bgColor)};` : ''}`;

    const rowsHtml = this.renderRows();

    return `<div class="${classes.map(escapeHtml).join(' ')}" style="${divStyle};">
      <table border="0" cellpadding="0" cellspacing="0" role="presentation" style="${tableStyle}" width="100%">
        <tbody>
          ${rowsHtml}
        </tbody>
      </table>
    </div>`;
  }

  /**
   * Render each child in its own `<tr><td>`. The td padding comes from the
   * column's padding attribute (default `10px 25px`). Comment nodes are
   * emitted verbatim as HTML comments when kept; they never affect the
   * `first`/`last`/`index` props of the element children.
   */
  private renderRows(): string {
    const nodes = this.children;
    const propsList = buildChildProps(nodes);
    const parts: string[] = [];
    let propIndex = 0;
    for (const child of nodes) {
      if (!isRenderableNode(child)) {
        if (this.globalData.keepComments && child.comment !== undefined) {
          parts.push(renderCommentNode(child));
        }
        continue;
      }
      const childProps = propsList[propIndex]!;
      propIndex += 1;
      const childHtml = this.renderNode(child, this.getChildContext(), this.globalData, childProps);
      // mj-raw is a passthrough — insert without the padded <td> wrapper.
      if (child.tagName === 'mj-raw') {
        parts.push(`<tr><td style="font-size:0px;word-break:break-word;">${childHtml}</td></tr>`);
        continue;
      }
      const padTop = this.getShorthandAttrValue('padding', 'top') || '10px';
      const padRight = this.getShorthandAttrValue('padding', 'right') || '25px';
      const padBottom = this.getShorthandAttrValue('padding', 'bottom') || '10px';
      const padLeft = this.getShorthandAttrValue('padding', 'left') || '25px';
      const tdStyle = `font-size:0px;padding:${escapeHtml(padTop)} ${escapeHtml(padRight)} ${escapeHtml(padBottom)} ${escapeHtml(padLeft)};word-break:break-word;`;
      parts.push(`<tr><td align="left" style="${tdStyle}">
          ${childHtml}
        </td></tr>`);
    }
    return parts.join('\n');
  }

  /**
   * Compute the column width: explicit `width` attribute, or auto-split
   * (`100 / nonRawSiblings` percent).
   */
  private computeWidth(): { value: string; unit: 'px' | '%' } {
    const explicit = this.getAttribute('width');
    if (explicit) return parseWidth(explicit);
    const auto = autoColumnWidth(this.props.nonRawSiblings || 1);
    return { value: auto, unit: '%' };
  }
}
