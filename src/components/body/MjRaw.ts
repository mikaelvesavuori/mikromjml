import { BodyComponent } from '../Component.js';

/**
 * @description `<mj-raw>` — an ending-tag component that passes its inner
 * content through verbatim. No wrapping element is added. Used for injecting
 * raw HTML, tracking pixels, or custom code.
 */
export class MjRaw extends BodyComponent {
  public render(): string {
    return this.content || '';
  }
}
