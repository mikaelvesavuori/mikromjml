import { BodyComponent } from '../Component.js';

/**
 * @description `<mj-spacer>` — empty vertical space. Supports height,
 * css-class, vertical-align, container-background-color, and padding.
 */
export class MjSpacer extends BodyComponent {
  public render(): string {
    const height = this.getAttribute('height', '20px');
    const cssClass = this.getAttribute('css-class');
    const vAlign = this.getAttribute('vertical-align', 'top');
    const padding = this.buildPadding();

    return `<div${cssClass ? ` class="${cssClass}"` : ''} style="height:${height};line-height:${height};vertical-align:${vAlign};padding:${padding};">&nbsp;</div>`;
  }

  private buildPadding(): string {
    const top = this.getShorthandAttrValue('padding', 'top') || '0';
    const right = this.getShorthandAttrValue('padding', 'right') || '0';
    const bottom = this.getShorthandAttrValue('padding', 'bottom') || '0';
    const left = this.getShorthandAttrValue('padding', 'left') || '0';
    return `${top} ${right} ${bottom} ${left}`;
  }
}
