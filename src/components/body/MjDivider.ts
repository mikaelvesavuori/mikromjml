import { escapeHtml } from '../../application/render/escape.js';
import { BodyComponent } from '../Component.js';

/**
 * @description `<mj-divider>` — a horizontal rule. Supports border-width,
 * border-style, border-color, width, align, border, padding, and css-class.
 */
export class MjDivider extends BodyComponent {
  public render(): string {
    const borderWidth = this.getAttribute('border-width', '1px');
    const borderStyle = this.getAttribute('border-style', 'solid');
    const borderColor = this.getAttribute('border-color', '#000000');
    const width = this.getAttribute('width', '100%');
    const align = this.getAttribute('align', 'center');
    const padding = this.buildPadding();
    const cssClass = this.getAttribute('css-class');

    const tableStyle = `border-top:${escapeHtml(borderWidth)} ${escapeHtml(borderStyle)} ${escapeHtml(borderColor)};width:${escapeHtml(width)};`;
    const alignStyle =
      align === 'center' ? 'margin:0 auto;' : align === 'right' ? 'margin:0 0 0 auto;' : '';

    return `<table border="0" cellpadding="0" cellspacing="0" role="presentation" style="width:100%;${alignStyle}"${cssClass ? ` class="${escapeHtml(cssClass)}"` : ''}>
      <tr><td style="font-size:0px;padding:${escapeHtml(padding)};word-break:break-word;">
        <table border="0" cellpadding="0" cellspacing="0" role="presentation" style="${tableStyle}">
          <tbody><tr><td style="font-size:0;line-height:0;">&nbsp;</td></tr></tbody>
        </table>
      </td></tr>
    </table>`;
  }

  private buildPadding(): string {
    const top = this.getShorthandAttrValue('padding', 'top') || '10px';
    const right = this.getShorthandAttrValue('padding', 'right') || '25px';
    const bottom = this.getShorthandAttrValue('padding', 'bottom') || '10px';
    const left = this.getShorthandAttrValue('padding', 'left') || '25px';
    return `${top} ${right} ${bottom} ${left}`;
  }
}
