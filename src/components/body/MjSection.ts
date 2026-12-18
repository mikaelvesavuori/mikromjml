import { buildBackgroundStyle } from '../../application/render/background.js';
import { escapeHtml, sanitizeCssLength } from '../../application/render/escape.js';
import { autoColumnWidth } from '../../application/render/mediaQueries.js';
import type { ComponentContext, MjmlNode } from '../../interfaces/index.js';
import {
  BodyComponent,
  buildChildProps,
  isRenderableNode,
  renderCommentNode
} from '../Component.js';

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

    if (isFullWidth) {
      return this.renderFullWidth();
    }

    const containerWidth = this.containerWidth();
    const cssClass = this.getAttribute('css-class');
    const bgColor = this.getAttribute('background-color');
    const bgUrl = this.getAttribute('background-url');

    const padding = this.sectionPadding();
    const border = this.sectionBorder();
    const direction = this.direction();
    const textAlign = this.getAttribute('text-align', 'center');

    const innerDivStyle = this.buildInnerStyle(bgColor, bgUrl);
    const background = buildBackgroundStyle(bgUrl, bgColor);
    const tableStyle = `width:100%;${background}`;
    const tdStyle = `direction:${direction};font-size:0px;padding:${escapeHtml(padding)};text-align:${escapeHtml(textAlign)};${border}`;

    const columnsHtml = this.renderColumns();

    return `<!--[if mso | IE]><table align="center" border="0" cellpadding="0" cellspacing="0" class="${escapeHtml(cssClass)}" role="presentation" style="width:${escapeHtml(containerWidth)};" width="${this.outlookWidth(containerWidth)}" ><tr><td style="line-height:0px;font-size:0px;mso-line-height-rule:exactly;"><![endif]-->
      <div${cssClass ? ` class="${escapeHtml(cssClass)}"` : ''} style="${innerDivStyle}">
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
    const gutter = sanitizeCssLength(this.getAttribute('gutter', '0'), '0');
    const renderableCount = nodes.filter(isRenderableNode).length;
    const childContext: ComponentContext = {
      ...this.context,
      gutter
    };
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
      const colWidth = this.getColumnWidth(child, renderableCount);
      const vAlign = this.getAttribute('vertical-align', 'top');
      const gutterPad = gutter !== '0' ? this.gutterPadding(gutter) : '';

      parts.push(
        `<!--[if mso | IE]><td class="" style="vertical-align:${escapeHtml(vAlign)};width:${escapeHtml(colWidth)}px;${gutterPad}" ><![endif]-->
          ${this.renderNode(child, childContext, this.globalData, childProps)}
        <!--[if mso | IE]></td><![endif]-->`
      );
    }
    return parts.join('\n');
  }

  private containerWidth(): string {
    return sanitizeCssLength(this.context.containerWidth, '600px');
  }

  private outlookWidth(containerWidth: string): string {
    const numeric = Number.parseFloat(containerWidth);
    return Number.isNaN(numeric) ? '600' : String(Math.round(numeric));
  }

  private direction(): 'ltr' | 'rtl' {
    return this.getAttribute('direction', 'ltr') === 'rtl' ? 'rtl' : 'ltr';
  }

  private getColumnWidth(child: MjmlNode, nonRaw: number): string {
    const container = Number.parseFloat(this.containerWidth());
    const base = Number.isNaN(container) ? 600 : container;
    // Subtract uniform 4-sided border width from the content box.
    const border = this.getAttribute('border');
    let usable = base;
    if (border) {
      const bw = Number.parseInt(border, 10);
      if (!Number.isNaN(bw)) usable = base - bw * 2;
    }
    if (nonRaw === 0) return String(Math.round(usable));
    const explicitWidth = child.attributes.width?.trim();
    if (explicitWidth) {
      const num = Number.parseFloat(explicitWidth);
      if (!Number.isNaN(num)) {
        if (explicitWidth.endsWith('%')) {
          return String(Math.round((usable * num) / 100));
        }
        return String(Math.round(num));
      }
    }
    const pct = Number.parseFloat(autoColumnWidth(nonRaw));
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
    if (border) parts.push(`border:${escapeHtml(border)}`);
    for (const side of ['top', 'right', 'bottom', 'left']) {
      const v = this.getAttribute(`border-${side}`);
      if (v) parts.push(`border-${side}:${escapeHtml(v)}`);
    }
    return parts.join(';');
  }

  private buildInnerStyle(bgColor: string, bgUrl: string): string {
    const parts = ['margin:0px auto', `max-width:${escapeHtml(this.containerWidth())}`];
    const background = buildBackgroundStyle(bgUrl, bgColor).replace(/;$/, '');
    if (background) parts.push(background);
    return `${parts.join(';')};`;
  }

  private gutterPadding(gutter: string): string {
    const g = escapeHtml(gutter);
    return `padding-left:${g};padding-right:${g};`;
  }

  private renderFullWidth(): string {
    const containerWidth = this.containerWidth();
    const cssClass = this.getAttribute('css-class');
    const direction = this.direction();
    const textAlign = this.getAttribute('text-align', 'center');
    const padding = this.sectionPadding();
    const border = this.sectionBorder();
    const bgColor = this.getAttribute('background-color');
    const bgUrl = this.getAttribute('background-url');

    const background = buildBackgroundStyle(bgUrl, bgColor);
    const bgStyle = background ? `${background}` : '';
    const innerDivStyle = `margin:0px auto;max-width:${escapeHtml(containerWidth)};`;
    const tableStyle = `width:100%;${bgStyle}`;
    const tdStyle = `direction:${direction};font-size:0px;padding:${escapeHtml(padding)};text-align:${escapeHtml(textAlign)};${border}`;
    const columnsHtml = this.renderColumns();

    return `<table align="center" border="0" cellpadding="0" cellspacing="0" role="presentation" style="width:100%;${bgStyle}"${cssClass ? ` class="${escapeHtml(cssClass)}"` : ''}>
      <tbody>
        <tr>
          <td>
            <!--[if mso | IE]><table align="center" border="0" cellpadding="0" cellspacing="0" class="" role="presentation" style="width:${escapeHtml(containerWidth)};" width="${this.outlookWidth(containerWidth)}" ><tr><td style="line-height:0px;font-size:0px;mso-line-height-rule:exactly;"><![endif]-->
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
