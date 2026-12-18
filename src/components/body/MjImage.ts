import { escapeHtml, safeUrl } from '../../application/render/escape.js';
import { BodyComponent } from '../Component.js';

/**
 * @description `<mj-image>` — a responsive image. Supports src, alt, href,
 * target, rel, align, border, border-radius, padding, title, and css-class.
 * Per the documented v1 scope it renders without `width`/`height` attributes
 * or `fluid-on-mobile` handling.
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
      padding ? `padding:${escapeHtml(padding)}` : '',
      'word-break:break-word',
      `text-align:${escapeHtml(align)}`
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
      borderRadius ? `border-radius:${escapeHtml(borderRadius)}` : '',
      border ? `border:${escapeHtml(border)}` : ''
    ]
      .filter(Boolean)
      .join(';');

    const img = `<img src="${safeUrl(src, { allowDataImage: true })}" alt="${escapeHtml(alt)}"${title ? ` title="${escapeHtml(title)}"` : ''} style="${imgStyle}" />`;

    const inner = href
      ? `<a href="${safeUrl(href)}"${target ? ` target="${escapeHtml(target)}"` : ''}${rel ? ` rel="${escapeHtml(rel)}"` : ''} style="text-decoration:none;">${img}</a>`
      : img;

    return `<table border="0" cellpadding="0" cellspacing="0" role="presentation" style="border-collapse:collapse;border-spacing:0;"${cssClass ? ` class="${escapeHtml(cssClass)}"` : ''}>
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
