import { autoColumnWidth } from '../../application/render/mediaQueries.js';
import type { ComponentContext } from '../../interfaces/index.js';
import { BodyComponent } from '../Component.js';

/**
 * @description `<mj-section>` — a row container holding one or more
 * `<mj-column>`s. Renders the responsive table structure with Outlook
 * conditional comment wrappers that fuse (after merging) into one clean
 * Outlook-only table. Supports `full-width`, `background-color`,
 * `background-url`, `padding`, `border`, `direction`, and `gutter`.
 */
export class MjSection extends BodyComponent {
  public render(): string {
    const isFullWidth = this.getAttribute('full-width') === 'full-width';
    const containerWidth = this.context.containerWidth || '600px';
    const cssClass = this.getAttribute('css-class');

    if (isFullWidth) {
      return this.renderFullWidth();
    }

    const bgColor = this.getAttribute('background-color');
    const bgUrl = this.getAttribute('background-url');

    const padding = this.sectionPadding();
    const border = this.sectionBorder();
    const direction = this.getAttribute('direction', 'ltr');
    const textAlign = this.getAttribute('text-align', 'center');

    const innerDivStyle = this.buildInnerStyle();
    const tableStyle = `width:100%;${bgColor || bgUrl ? this.buildBgStyle() : ''}`;
    const tdStyle = `direction:${direction};font-size:0px;padding:${padding};text-align:${textAlign};${border}`;

    const classAttr = cssClass ? ` ${cssClass}` : '';

    const columnsHtml = this.renderColumns();

    return `<!--[if mso | IE]><table align="center" border="0" cellpadding="0" cellspacing="0" class="${cssClass ?? ''}" role="presentation" style="width:${containerWidth};" width="${containerWidth.replace('px', '')}" ><tr><td style="line-height:0px;font-size:0px;mso-line-height-rule:exactly;"><![endif]-->
      <div${classAttr ? ` class="${cssClass}"` : ''} style="${innerDivStyle}">
        <table align="center" border="0" cellpadding="0" cellspacing="0" role="presentation" style="${tableStyle}">
          <tbody>
            <tr>
              <td style="${tdStyle}">
                <!--[if mso | IE]><table role="presentation" border="0" cellpadding="0" cellspacing="0"><tr><![endif]-->
                ${columnsHtml}
                <!--[if mso | IE]></tr></table><![endif]-->
              </td>
            </tr>
          </tbody>
        </table>
      </div>
      <!--[if mso | IE]></td></tr></table><![endif]-->`;
  }

  /**
   * Render each column wrapped in its Outlook `<td>` conditional. The
   * column's width determines the Outlook `<td>` width.
   */
  private renderColumns(): string {
    const nodes = this.children;
    const nonRaw = nodes.filter((n) => n.tagName !== '' || n.comment === undefined).length;
    const gutter = this.getAttribute('gutter', '0');
    const childContext: ComponentContext = {
      ...this.context,
      gutter
    };
    const parts: string[] = [];
    for (let i = 0; i < nodes.length; i++) {
      const child = nodes[i]!;
      if (child.tagName === '' && child.comment !== undefined) continue;
      const childProps = {
        first: i === 0,
        last: i === nodes.length - 1,
        index: i,
        sibling: nodes.length,
        nonRawSiblings: nonRaw
      };
      const colWidth = this.getColumnWidth(child, nonRaw);
      const vAlign = this.getAttribute('vertical-align', 'top');
      const gutterPad = gutter !== '0' ? this.gutterPadding(gutter, nonRaw, i) : '';

      parts.push(
        `<!--[if mso | IE]><td class="" style="vertical-align:${vAlign};width:${colWidth}px;${gutterPad}" ><![endif]-->
          ${this.renderNode(child, childContext, this.globalData, childProps)}
        <!--[if mso | IE]></td><![endif]-->`
      );
    }
    return parts.join('\n');
  }

  private getColumnWidth(
    child: { tagName: string; attributes: Record<string, string> },
    nonRaw: number
  ): string {
    const container = parseInt(this.context.containerWidth || '600px', 10);
    // Subtract uniform 4-sided border width from the content box.
    const border = this.getAttribute('border');
    let usable = container;
    if (border) {
      const bw = parseInt(border, 10);
      if (!Number.isNaN(bw)) usable = container - bw * 2;
    }
    if (nonRaw === 0) return String(usable);
    const explicitWidth = child.attributes['width'];
    if (explicitWidth) {
      if (explicitWidth.endsWith('px')) return explicitWidth.replace('px', '');
      if (explicitWidth.endsWith('%')) {
        return String(Math.round((usable * parseFloat(explicitWidth)) / 100));
      }
      return explicitWidth;
    }
    const pct = parseFloat(autoColumnWidth(nonRaw));
    return String(Math.round((usable * pct) / 100));
  }

  private sectionPadding(): string {
    const top = this.getShorthandAttrValue('padding', 'top') || '20px';
    const right = this.getShorthandAttrValue('padding', 'right') || '0';
    const bottom = this.getShorthandAttrValue('padding', 'bottom') || '20px';
    const left = this.getShorthandAttrValue('padding', 'left') || '0';
    return `${top} ${right} ${bottom} ${left}`;
  }

  private sectionBorder(): string {
    const parts: string[] = [];
    const border = this.getAttribute('border');
    if (border) parts.push(`border:${border}`);
    for (const side of ['top', 'right', 'bottom', 'left']) {
      const v = this.getAttribute(`border-${side}`);
      if (v) parts.push(`border-${side}:${v}`);
    }
    return parts.join(';');
  }

  private buildInnerStyle(): string {
    const containerWidth = this.context.containerWidth || '600px';
    const bgColor = this.getAttribute('background-color');
    const bgUrl = this.getAttribute('background-url');
    const parts = ['margin:0px auto', `max-width:${containerWidth}`];
    if (bgColor) parts.push(`background:${bgColor}`);
    if (bgUrl) parts.push(`background:${bgUrl}`);
    return `${parts.join(';')};`;
  }

  private buildBgStyle(): string {
    const bgColor = this.getAttribute('background-color');
    const bgUrl = this.getAttribute('background-url');
    if (bgUrl) {
      return `background:${bgUrl} ${bgColor ?? ''} no-repeat center / cover;`;
    }
    return bgColor ? `background:${bgColor};` : '';
  }

  private gutterPadding(gutter: string, _nonRaw: number, _index: number): string {
    return `padding-left:${gutter};padding-right:${gutter};`;
  }

  private renderFullWidth(): string {
    const containerWidth = this.context.containerWidth || '600px';
    const bgColor = this.getAttribute('background-color');
    const cssClass = this.getAttribute('css-class');
    const direction = this.getAttribute('direction', 'ltr');
    const textAlign = this.getAttribute('text-align', 'center');
    const padding = this.sectionPadding();
    const border = this.sectionBorder();

    const bgStyle = bgColor ? `background:${bgColor};` : '';
    const innerDivStyle = `margin:0px auto;max-width:${containerWidth};`;
    const tableStyle = `width:100%;${bgStyle}`;
    const tdStyle = `direction:${direction};font-size:0px;padding:${padding};text-align:${textAlign};${border}`;
    const columnsHtml = this.renderColumns();

    return `<table align="center" border="0" cellpadding="0" cellspacing="0" role="presentation" style="width:100%;${bgStyle}"${cssClass ? ` class="${cssClass}"` : ''}>
      <tbody>
        <tr>
          <td>
            <!--[if mso | IE]><table align="center" border="0" cellpadding="0" cellspacing="0" class="" role="presentation" style="width:${containerWidth};" width="${containerWidth.replace('px', '')}" ><tr><td style="line-height:0px;font-size:0px;mso-line-height-rule:exactly;"><![endif]-->
            <div style="${innerDivStyle}">
              <table align="center" border="0" cellpadding="0" cellspacing="0" role="presentation" style="${tableStyle}">
                <tbody>
                  <tr>
                    <td style="${tdStyle}">
                      <!--[if mso | IE]><table role="presentation" border="0" cellpadding="0" cellspacing="0"><tr><![endif]-->
                      ${columnsHtml}
                      <!--[if mso | IE]></tr></table><![endif]-->
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
            <!--[if mso | IE]></td></tr></table><![endif]-->
          </td>
        </tr>
      </tbody>
    </table>`;
  }
}
