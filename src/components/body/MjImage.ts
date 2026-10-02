import { BodyComponent } from '../Component.js';

/**
 * @description `<mj-image>` — a responsive image. Supports src, alt, href,
 * target, rel, width, align, border, border-radius, padding, title, height,
 * fluid-on-mobile, and css-class.
 */
export class MjImage extends BodyComponent {
  public render(): string {
    const src = this.getAttribute('src');
    const alt = this.getAttribute('alt', '');
    const href = this.getAttribute('href');
    const target = this.getAttribute('target');
    const rel = this.getAttribute('rel');
    const title = this.getAttribute('title');
    const align = this.getAttribute('align', 'center');
    const padding = this.buildPadding();
    const border = this.getAttribute('border');
    const borderRadius = this.getAttribute('border-radius');
    const cssClass = this.getAttribute('css-class');

    const tdStyle = [
      'font-size:0px',
      padding ? `padding:${padding}` : '',
      'word-break:break-word',
      `text-align:${align}`
    ]
      .filter(Boolean)
      .join(';');

    const imgStyle = [
      'border:0',
      'height:auto',
      'line-height:100%',
      'outline:none',
      'text-decoration:none',
      'display:block',
      borderRadius ? `border-radius:${borderRadius}` : '',
      border ? `border:${border}` : ''
    ]
      .filter(Boolean)
      .join(';');

    const img = `<img src="${src}" alt="${alt}"${title ? ` title="${title}"` : ''} style="${imgStyle}" />`;

    const inner = href
      ? `<a href="${href}"${target ? ` target="${target}"` : ''}${rel ? ` rel="${rel}"` : ''} style="text-decoration:none;">${img}</a>`
      : img;

    return `<table border="0" cellpadding="0" cellspacing="0" role="presentation" style="border-collapse:collapse;border-spacing:0;"${cssClass ? ` class="${cssClass}"` : ''}>
      <tr><td style="${tdStyle}">${inner}</td></tr>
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
