import { escapeHtml } from '../../application/render/escape.js';
import { BodyComponent } from '../Component.js';

const DEFAULT_FONT_FAMILY = 'Ubuntu, Helvetica, Arial, sans-serif';
const DEFAULT_FONT_SIZE = '13px';
const DEFAULT_LINE_HEIGHT = '1';
const DEFAULT_TEXT_ALIGN = 'left';
const DEFAULT_COLOR = '#000000';

/**
 * @description `<mj-text>` — an ending-tag component that captures its inner
 * HTML verbatim (preserving template tokens like `{{name}}`) and renders it
 * inside a styled `<div>`. Supports font-family, font-size, line-height,
 * color, text-align, padding, letter-spacing, text-decoration, text-transform,
 * font-weight, font-style, height, and css-class.
 */
export class MjText extends BodyComponent {
  public render(): string {
    const style = this.buildStyle();
    const cssClass = this.getAttribute('css-class');
    const classAttr = cssClass ? ` class="${escapeHtml(cssClass)}"` : '';
    const content = this.content || '';

    return `<div${classAttr} style="${style}">${content}</div>`;
  }

  private buildStyle(): string {
    const parts: Record<string, string> = {
      'font-family': this.getAttribute('font-family', DEFAULT_FONT_FAMILY),
      'font-size': this.getAttribute('font-size', DEFAULT_FONT_SIZE),
      'line-height': this.getAttribute('line-height', DEFAULT_LINE_HEIGHT),
      'text-align': this.getAttribute('text-align', DEFAULT_TEXT_ALIGN),
      color: this.getAttribute('color', DEFAULT_COLOR),
      'letter-spacing': this.getAttribute('letter-spacing'),
      'text-decoration': this.getAttribute('text-decoration'),
      'text-transform': this.getAttribute('text-transform'),
      'font-weight': this.getAttribute('font-weight'),
      'font-style': this.getAttribute('font-style'),
      height: this.getAttribute('height'),
      'padding-top': this.getShorthandAttrValue('padding', 'top'),
      'padding-right': this.getShorthandAttrValue('padding', 'right'),
      'padding-bottom': this.getShorthandAttrValue('padding', 'bottom'),
      'padding-left': this.getShorthandAttrValue('padding', 'left')
    };

    return Object.entries(parts)
      .filter(([, v]) => v !== '')
      .map(([k, v]) => `${k}:${escapeHtml(v)}`)
      .join(';');
  }
}
