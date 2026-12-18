import { escapeHtml, safeUrl } from '../../application/render/escape.js';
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
      `background-color:${escapeHtml(bgColor)}`,
      `border-radius:${escapeHtml(borderRadius)}`,
      border,
      'cursor:auto',
      verticalAlign !== 'middle' ? `vertical-align:${escapeHtml(verticalAlign)}` : '',
      width ? `width:${escapeHtml(width)}` : ''
    ]
      .filter(Boolean)
      .join(';');

    const aStyle = [
      'display:inline-block',
      `text-decoration:${escapeHtml(textDecoration || 'none')}`,
      `text-transform:${escapeHtml(textTransform || 'none')}`,
      `background-color:${escapeHtml(bgColor)}`,
      `border-radius:${escapeHtml(borderRadius)}`,
      `color:${escapeHtml(color)}`,
      `font-family:${escapeHtml(fontFamily)}`,
      `font-size:${escapeHtml(fontSize)}`,
      `font-weight:${escapeHtml(fontWeight)}`,
      letterSpacing ? `letter-spacing:${escapeHtml(letterSpacing)}` : '',
      `line-height:${escapeHtml(lineHeight)}`,
      `padding:${escapeHtml(innerPadding)}`
    ]
      .filter(Boolean)
      .join(';');

    const tableStyle = `border-radius:${escapeHtml(borderRadius)};${width ? `width:${escapeHtml(width)};` : ''}cursor:auto;`;
    const tableAlign = align === 'center' ? 'center' : align === 'right' ? 'right' : 'left';

    const inner = href
      ? `<a href="${safeUrl(href)}"${target ? ` target="${escapeHtml(target)}"` : ''}${rel ? ` rel="${escapeHtml(rel)}"` : ''} style="${aStyle}">${this.content}</a>`
      : `<span style="${aStyle}">${this.content}</span>`;

    return `<table border="0" cellpadding="0" cellspacing="0" role="presentation" style="${tableStyle}" align="${tableAlign}"${cssClass ? ` class="${escapeHtml(cssClass)}"` : ''}>
      <tr><td align="${escapeHtml(align)}" bgcolor="${escapeHtml(bgColor)}" style="${tdStyle}">${inner}</td></tr>
    </table>`;
  }

  private buildBorder(): string {
    const parts: string[] = [];
    const border = this.getAttribute('border');
    if (border) parts.push(`border:${escapeHtml(border)}`);
    for (const side of ['top', 'right', 'bottom', 'left']) {
      const v = this.getAttribute(`border-${side}`);
      if (v) parts.push(`border-${side}:${escapeHtml(v)}`);
    }
    return parts.join(';');
  }
}
