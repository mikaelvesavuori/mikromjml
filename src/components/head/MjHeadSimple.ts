import { decodeXmlEntities } from '../../application/parser/XmlParser.js';
import { sanitizeCssLength } from '../../application/render/escape.js';
import { HeadComponent } from '../Component.js';

/**
 * @description `<mj-title>` — sets the email's title (used for the document
 * `<title>` tag and as the accessibility `aria-label` on the wrapper div).
 * The content is plain text: XML entities are decoded here and the value is
 * HTML-escaped again by the skeleton / body renderer on output.
 */
export class MjTitle extends HeadComponent {
  public handler(): void {
    this.globalData.title = decodeXmlEntities(this.content);
  }
}

/**
 * @description `<mj-preview>` — sets the inbox preview text, rendered as a
 * hidden div at the top of the body. Plain text like `<mj-title>`.
 */
export class MjPreview extends HeadComponent {
  public handler(): void {
    this.globalData.preview = decodeXmlEntities(this.content);
  }
}

/**
 * @description `<mj-breakpoint>` — sets the responsive breakpoint width
 * (default `480px`). Media queries target `min-width:{breakpoint}`.
 */
export class MjBreakpoint extends HeadComponent {
  public handler(): void {
    const width = sanitizeCssLength(this.getAttribute('width', '480px'), '480px');
    this.globalData.breakpoint = width;
  }
}

/**
 * @description `<mj-font>` — registers a web font URL for lazy injection.
 * The font `<link>` is only emitted if the font-family is actually used in
 * the rendered output.
 */
export class MjFont extends HeadComponent {
  public handler(): void {
    const name = this.getAttribute('name');
    const href = this.getAttribute('href');
    if (name && href) {
      this.globalData.fonts[name] = href;
    }
  }
}

/**
 * @description `<mj-style>` — emits a `<style>` block in the document head.
 * The `inline="inline"` variant (CSS inlining onto elements via juice) is
 * not supported in v1; all styles are emitted as a head `<style>` block.
 */
export class MjStyle extends HeadComponent {
  public handler(): void {
    const content = this.content || '';
    if (content) {
      this.globalData.style.push(content);
    }
  }
}

/**
 * @description `<mj-raw>` inside `<mj-head>` — passes its inner content
 * verbatim into the document `<head>`. Used for meta tags, tracking code,
 * or custom markup that must live in the head.
 */
export class MjRawHead extends HeadComponent {
  public handler(): void {
    const content = this.content || '';
    if (content) {
      this.globalData.headRaw.push(content);
    }
  }
}
