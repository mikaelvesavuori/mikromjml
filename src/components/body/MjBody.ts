import type { ComponentContext } from '../../interfaces/index.js';
import { BodyComponent } from '../Component.js';

/**
 * @description `<mj-body>` — the document body container. Renders the `<body>`
 * tag, the hidden preview-text div (if `<mj-preview>` was set), and the
 * accessibility wrapper `<div aria-roledescription="email" role="article">`
 * around the section children. Sets the container width for descendants.
 */
export class MjBody extends BodyComponent {
  public render(): string {
    const bgColor = this.getAttribute('background-color');
    const cssClass = this.getAttribute('css-class');
    const bodyStyle = `word-spacing:normal;${bgColor ? `background-color:${bgColor};` : ''}`;
    const divStyle = `word-spacing:normal;${bgColor ? `background-color:${bgColor};` : ''}`;
    const classAttr = cssClass ? ` class="${cssClass}"` : '';

    const preview = this.globalData.preview;
    const previewDiv = preview
      ? `<div style="display:none;font-size:1px;color:#ffffff;line-height:1px;max-height:0px;max-width:0px;opacity:0;overflow:hidden;">${preview}</div>`
      : '';

    const content = this.renderChildren();

    const ariaLabel = this.globalData.title ? ` aria-label="${this.globalData.title}"` : '';

    return `      <body${classAttr} style="${bodyStyle}">
        ${previewDiv}
        <div${ariaLabel} aria-roledescription="email" role="article" lang="${this.globalData.lang}" dir="${this.globalData.dir}" style="${divStyle}">
        ${content}
      </div>
      </body>`;
  }

  protected getChildContext(): ComponentContext {
    return {
      ...this.context,
      containerWidth: this.getAttribute('width', '600px')
    };
  }
}
