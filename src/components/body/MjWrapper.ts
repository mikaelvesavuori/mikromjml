import type { ComponentContext } from '../../interfaces/index.js';
import { BodyComponent } from '../Component.js';

/**
 * @description `<mj-wrapper>` — wraps multiple `<mj-section>`s with a shared
 * border, background, and padding. Similar to section but contains sections
 * rather than columns. Supports full-width, background-color, background-url,
 * border, border-radius, padding, direction, text-align, and css-class.
 */
export class MjWrapper extends BodyComponent {
  public render(): string {
    const isFullWidth = this.getAttribute('full-width') === 'full-width';
    if (isFullWidth) {
      return this.renderFullWidth();
    }
    return this.renderFixed();
  }

  private renderFixed(): string {
    const containerWidth = this.context.containerWidth || '600px';
    const bgColor = this.getAttribute('background-color');
    const cssClass = this.getAttribute('css-class');
    const direction = this.getAttribute('direction', 'ltr');
    const textAlign = this.getAttribute('text-align', 'center');
    const padding = this.buildPadding();
    const border = this.buildBorder();

    const divStyle = `margin:0px auto;max-width:${containerWidth};${bgColor ? `background:${bgColor};` : ''}`;
    const tableStyle = `width:100%;${bgColor ? `background:${bgColor};` : ''}`;
    const tdStyle = `direction:${direction};font-size:0px;padding:${padding};text-align:${textAlign};${border}`;

    const content = this.renderChildren();

    return `<!--[if mso | IE]><table align="center" border="0" cellpadding="0" cellspacing="0" class="" role="presentation" style="width:${containerWidth};" width="${containerWidth.replace('px', '')}" ><tr><td style="line-height:0px;font-size:0px;mso-line-height-rule:exactly;"><![endif]-->
      <div${cssClass ? ` class="${cssClass}"` : ''} style="${divStyle}">
        <table align="center" border="0" cellpadding="0" cellspacing="0" role="presentation" style="${tableStyle}">
          <tbody><tr><td style="${tdStyle}">
            ${content}
          </td></tr></tbody>
        </table>
      </div>
      <!--[if mso | IE]></td></tr></table><![endif]-->`;
  }

  private renderFullWidth(): string {
    const containerWidth = this.context.containerWidth || '600px';
    const bgColor = this.getAttribute('background-color');
    const cssClass = this.getAttribute('css-class');
    const direction = this.getAttribute('direction', 'ltr');
    const textAlign = this.getAttribute('text-align', 'center');
    const padding = this.buildPadding();
    const border = this.buildBorder();

    const bgStyle = bgColor ? `background:${bgColor};` : '';
    const tdStyle = `direction:${direction};font-size:0px;padding:${padding};text-align:${textAlign};${border}`;
    const content = this.renderChildren();

    return `<table align="center" border="0" cellpadding="0" cellspacing="0" role="presentation" style="width:100%;${bgStyle}"${cssClass ? ` class="${cssClass}"` : ''}>
      <tbody><tr><td>
        <!--[if mso | IE]><table align="center" border="0" cellpadding="0" cellspacing="0" class="" role="presentation" style="width:${containerWidth};" width="${containerWidth.replace('px', '')}" ><tr><td style="line-height:0px;font-size:0px;mso-line-height-rule:exactly;"><![endif]-->
        <div style="margin:0px auto;max-width:${containerWidth};">
          <table align="center" border="0" cellpadding="0" cellspacing="0" role="presentation" style="width:100%;${bgStyle}">
            <tbody><tr><td style="${tdStyle}">
              ${content}
            </td></tr></tbody>
          </table>
        </div>
        <!--[if mso | IE]></td></tr></table><![endif]-->
      </td></tr></tbody>
    </table>`;
  }

  protected getChildContext(): ComponentContext {
    return this.context;
  }

  private buildPadding(): string {
    const top = this.getShorthandAttrValue('padding', 'top') || '20px';
    const right = this.getShorthandAttrValue('padding', 'right') || '0';
    const bottom = this.getShorthandAttrValue('padding', 'bottom') || '20px';
    const left = this.getShorthandAttrValue('padding', 'left') || '0';
    return `${top} ${right} ${bottom} ${left}`;
  }

  private buildBorder(): string {
    const parts: string[] = [];
    const border = this.getAttribute('border');
    if (border) parts.push(`border:${border}`);
    for (const side of ['top', 'right', 'bottom', 'left']) {
      const v = this.getAttribute(`border-${side}`);
      if (v) parts.push(`border-${side}:${v}`);
    }
    return parts.join(';');
  }
}
