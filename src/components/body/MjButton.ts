import { BodyComponent } from '../Component.js';

/**
 * @description `<mj-button>` — an ending-tag component rendering a
 * bulletproof email button as a `<table>` with an `<a>` inside. Supports
 * href, target, rel, background-color, color, border, border-radius,
 * padding, inner-padding, font-family, font-size, font-weight, line-height,
 * letter-spacing, text-decoration, text-transform, align, vertical-align,
 * width, and css-class.
 */
export class MjButton extends BodyComponent {
  public render(): string {
    const bgColor = this.getAttribute('background-color', '#414141');
    const color = this.getAttribute('color', '#ffffff');
    const borderRadius = this.getAttribute('border-radius', '3px');
    const fontFamily = this.getAttribute('font-family', 'Ubuntu, Helvetica, Arial, sans-serif');
    const fontSize = this.getAttribute('font-size', '13px');
    const fontWeight = this.getAttribute('font-weight', 'normal');
    const letterSpacing = this.getAttribute('letter-spacing');
    const lineHeight = this.getAttribute('line-height', '1');
    const textDecoration = this.getAttribute('text-decoration');
    const textTransform = this.getAttribute('text-transform');
    const align = this.getAttribute('align', 'center');
    const verticalAlign = this.getAttribute('vertical-align', 'middle');
    const href = this.getAttribute('href');
    const rel = this.getAttribute('rel');
    const target = this.getAttribute('target');
    const innerPadding = this.getAttribute('inner-padding', '10px 25px');
    const border = this.buildBorder();
    const cssClass = this.getAttribute('css-class');
    const width = this.getAttribute('width');

    const tdStyle = [
      `background-color:${bgColor}`,
      `border-radius:${borderRadius}`,
      border,
      `cursor:auto`,
      verticalAlign !== 'middle' ? `vertical-align:${verticalAlign}` : '',
      width ? `width:${width}` : ''
    ]
      .filter(Boolean)
      .join(';');

    const aStyle = [
      `display:inline-block`,
      `text-decoration:${textDecoration ?? 'none'}`,
      `text-transform:${textTransform ?? 'none'}`,
      `background-color:${bgColor}`,
      `border-radius:${borderRadius}`,
      `color:${color}`,
      `font-family:${fontFamily}`,
      `font-size:${fontSize}`,
      `font-weight:${fontWeight}`,
      `letter-spacing:${letterSpacing}`,
      `line-height:${lineHeight}`,
      `padding:${innerPadding}`
    ]
      .filter((v) => v !== '' && !v.endsWith(':'))
      .join(';');

    const tableStyle = `border-radius:${borderRadius};${width ? `width:${width};` : ''}cursor:auto;`;
    const tableAlign = align === 'center' ? 'center' : align === 'right' ? 'right' : 'left';

    const inner = href
      ? `<a href="${href}"${target ? ` target="${target}"` : ''}${rel ? ` rel="${rel}"` : ''} style="${aStyle}">${this.content}</a>`
      : `<span style="${aStyle}">${this.content}</span>`;

    return `<table border="0" cellpadding="0" cellspacing="0" role="presentation" style="${tableStyle}" align="${tableAlign}"${cssClass ? ` class="${cssClass}"` : ''}>
      <tr><td align="${align}" bgcolor="${bgColor}" style="${tdStyle}">${inner}</td></tr>
    </table>`;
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
