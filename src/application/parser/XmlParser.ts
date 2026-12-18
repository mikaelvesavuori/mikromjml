import { ParseError } from '../../errors/errors.js';
import type { MjmlNode } from '../../interfaces/index.js';

/**
 * @description Tags whose inner content is captured verbatim as a string and
 * not re-parsed as MJML. Mirrors upstream MJML's "ending tags". This preserves
 * template tokens like `{{name}}` and embedded HTML exactly as written.
 */
const ENDING_TAGS = new Set([
  'mj-accordion-text',
  'mj-accordion-title',
  'mj-button',
  'mj-navbar-link',
  'mj-raw',
  'mj-social-element',
  'mj-text',
  'mj-table',
  'mj-style',
  'mj-title',
  'mj-preview'
]);

export interface ParseOptions {
  keepComments: boolean;
}

const XML_ENTITIES: Record<string, string> = {
  amp: '&',
  lt: '<',
  gt: '>',
  quot: '"',
  apos: "'"
};

/**
 * @description Decode the five predefined XML entities and numeric character
 * references (`&#NN;` / `&#xHH;`) in an attribute value. Unknown entities are
 * left untouched. Decoded values are re-escaped by the renderer on output, so
 * the round trip is lossless.
 */
export function decodeXmlEntities(value: string): string {
  return value.replace(/&(#x?[0-9a-fA-F]+|[a-zA-Z][a-zA-Z0-9]*);/g, (match, body: string) => {
    if (body.startsWith('#')) {
      const isHex = body[1] === 'x' || body[1] === 'X';
      const codePoint = Number.parseInt(body.slice(isHex ? 2 : 1), isHex ? 16 : 10);
      if (Number.isNaN(codePoint) || codePoint > 0x10ffff) return match;
      return String.fromCodePoint(codePoint);
    }
    return XML_ENTITIES[body] ?? match;
  });
}

/**
 * @description Parse an MJML string into an AST tree of `MjmlNode`s.
 * Throws `ParseError` if the XML cannot be tokenised at all.
 */
export function parseMjml(xml: string, options: ParseOptions): MjmlNode {
  const parser = new XmlParser(xml, options.keepComments);
  return parser.parse();
}

/**
 * @description A minimal hand-written XML parser specialised for MJML. It is
 * intentionally tiny: it understands elements, attributes (quoted/unquoted),
 * self-closing tags, comments, and ending-tag raw capture. It does not support
 * CDATA, processing instructions, or namespaces — none of which appear in
 * valid MJML documents.
 */
class XmlParser {
  private readonly xml: string;
  private readonly keepComments: boolean;
  private pos = 0;
  private line = 1;

  constructor(xml: string, keepComments: boolean) {
    this.xml = xml;
    this.keepComments = keepComments;
  }

  public parse(): MjmlNode {
    this.skipBom();
    const root = this.parseRoot();
    if (root === null) {
      throw new ParseError();
    }
    return root;
  }

  private skipBom(): void {
    if (this.xml.startsWith('\uFEFF')) {
      this.pos += 1;
    }
  }

  /**
   * Parse the root level — top-level elements and comments. Returns the
   * first element node found (skipping any leading comments), which becomes
   * the document root.
   */
  private parseRoot(): MjmlNode | null {
    let firstNode: MjmlNode | null = null;
    const discard: MjmlNode[] = [];

    while (this.pos < this.xml.length) {
      this.skipWhitespace();
      if (this.pos >= this.xml.length) break;

      if (this.peek() === '<') {
        if (this.startsWith('<!--')) {
          this.parseComment(discard);
          continue;
        }
        if (this.startsWith('</')) {
          this.parseClosingTag();
          continue;
        }
        if (this.startsWith('<!') || this.startsWith('<?')) {
          this.skipDeclaration();
          continue;
        }
        const node = this.parseElement();
        if (node !== null && firstNode === null) {
          firstNode = node;
        }
      } else {
        this.skipText();
      }
    }

    return firstNode;
  }

  private parseElement(): MjmlNode | null {
    const startLine = this.line;
    this.pos += 1; // consume '<'
    const tagName = this.readTagName();
    if (tagName === '') {
      throw new ParseError();
    }

    const attributes = this.parseAttributes();

    let selfClosing = false;
    if (this.peek() === '/') {
      this.pos += 1;
      selfClosing = true;
    }
    if (this.peek() !== '>') {
      throw new ParseError();
    }
    this.pos += 1; // consume '>'

    if (selfClosing || ENDING_TAGS.has(tagName)) {
      if (ENDING_TAGS.has(tagName) && !selfClosing) {
        const content = this.captureRawContent(tagName);
        return { tagName, attributes, content, line: startLine };
      }
      return { tagName, attributes, line: startLine };
    }

    // Non-ending container: parse children recursively.
    const children: MjmlNode[] = [];
    let foundClosing = false;
    while (this.pos < this.xml.length) {
      this.skipWhitespace();
      if (this.pos >= this.xml.length) break;

      if (this.startsWith('<!--')) {
        this.parseComment(children);
        continue;
      }
      if (this.startsWith('</')) {
        const closeName = this.parseClosingTag();
        if (closeName === tagName) {
          foundClosing = true;
          break;
        }
        continue;
      }
      if (this.startsWith('<!') || this.startsWith('<?')) {
        this.skipDeclaration();
        continue;
      }
      if (this.peek() === '<') {
        const child = this.parseElement();
        if (child !== null) children.push(child);
      } else {
        this.skipText();
      }
    }

    if (!foundClosing) {
      throw new ParseError();
    }

    return { tagName, attributes, children, line: startLine };
  }

  /**
   * Capture everything between the current position and the matching
   * `</tagName>` as a raw string. Uses depth counting to correctly handle
   * nested same-name ending tags (e.g. `<mj-raw><mj-raw>x</mj-raw></mj-raw>`).
   */
  private captureRawContent(tagName: string): string {
    const openTag = `<${tagName}`;
    const closeTag = `</${tagName}`;
    const start = this.pos;
    let depth = 1;

    while (this.pos < this.xml.length) {
      const nextOpen = this.xml.indexOf(openTag, this.pos);
      const nextClose = this.xml.indexOf(closeTag, this.pos);

      if (nextClose === -1) {
        throw new ParseError();
      }

      // Skip false-close matches like `</mj-raw-foo>` (prefix collision).
      if (!this.isTagBoundary(nextClose + closeTag.length)) {
        this.pos = nextClose + 1;
        continue;
      }

      // Check for a real nested open tag before the close.
      if (
        nextOpen !== -1 &&
        nextOpen < nextClose &&
        this.isTagBoundary(nextOpen + openTag.length)
      ) {
        depth++;
        this.pos = nextOpen + openTag.length;
        continue;
      }

      // Found a real close tag.
      depth--;
      if (depth === 0) {
        const content = this.xml.slice(start, nextClose);
        this.updateLine(content);
        this.pos = nextClose;
        const end = this.xml.indexOf('>', this.pos);
        if (end === -1) {
          throw new ParseError();
        }
        this.updateLine(this.xml.slice(this.pos, end));
        this.pos = end + 1;
        return content;
      }
      this.pos = nextClose + closeTag.length;
    }
    throw new ParseError();
  }

  /** Check if the character after a tag prefix is a valid tag boundary. */
  private isTagBoundary(afterPos: number): boolean {
    if (afterPos >= this.xml.length) return true;
    const ch = this.xml[afterPos]!;
    return ch === ' ' || ch === '\t' || ch === '\n' || ch === '\r' || ch === '>' || ch === '/';
  }

  private parseAttributes(): Record<string, string> {
    const attrs: Record<string, string> = {};
    for (;;) {
      this.skipWhitespace();
      if (this.peek() === '>' || this.peek() === '/' || this.peek() === '') break;
      const name = this.readAttrName();
      if (name === '') break;
      this.skipWhitespace();
      if (this.peek() === '=') {
        this.pos += 1;
        this.skipWhitespace();
        const value = this.readAttrValue();
        attrs[name] = value;
      } else {
        attrs[name] = name;
      }
    }
    return attrs;
  }

  private readTagName(): string {
    const start = this.pos;
    while (this.pos < this.xml.length) {
      const ch = this.xml[this.pos]!;
      if (ch === ' ' || ch === '\t' || ch === '\n' || ch === '\r' || ch === '>' || ch === '/') {
        break;
      }
      this.pos += 1;
    }
    return this.xml.slice(start, this.pos).toLowerCase();
  }

  private readAttrName(): string {
    const start = this.pos;
    while (this.pos < this.xml.length) {
      const ch = this.xml[this.pos]!;
      if (
        ch === '=' ||
        ch === ' ' ||
        ch === '\t' ||
        ch === '\n' ||
        ch === '\r' ||
        ch === '>' ||
        ch === '/'
      ) {
        break;
      }
      this.pos += 1;
    }
    return this.xml.slice(start, this.pos).toLowerCase();
  }

  private readAttrValue(): string {
    const ch = this.peek();
    if (ch === '"' || ch === "'") {
      const quote = ch;
      this.pos += 1;
      const start = this.pos;
      while (this.pos < this.xml.length && this.xml[this.pos] !== quote) {
        this.pos += 1;
      }
      const value = this.xml.slice(start, this.pos);
      if (this.pos < this.xml.length) this.pos += 1; // consume closing quote
      return decodeXmlEntities(value);
    }
    // Unquoted value
    const end = this.pos;
    while (this.pos < this.xml.length) {
      const c = this.xml[this.pos]!;
      if (c === ' ' || c === '\t' || c === '\n' || c === '\r' || c === '>') break;
      this.pos += 1;
    }
    return decodeXmlEntities(this.xml.slice(end, this.pos));
  }

  private parseClosingTag(): string {
    this.pos += 2; // consume '</'
    const tagName = this.readTagName().trim();
    const end = this.xml.indexOf('>', this.pos);
    if (end === -1) {
      throw new ParseError();
    }
    this.updateLine(this.xml.slice(this.pos, end));
    this.pos = end + 1;
    return tagName;
  }

  private parseComment(children: MjmlNode[]): void {
    const startLine = this.line;
    this.pos += 4; // consume '<!--'
    const end = this.xml.indexOf('-->', this.pos);
    if (end === -1) {
      throw new ParseError();
    }
    const text = this.xml.slice(this.pos, end);
    this.updateLine(text);
    this.pos = end + 3; // consume '-->'
    if (this.keepComments) {
      children.push({ tagName: '', attributes: {}, comment: text, line: startLine });
    }
  }

  private skipDeclaration(): void {
    const end = this.xml.indexOf('>', this.pos);
    if (end === -1) {
      throw new ParseError();
    }
    this.pos = end + 1;
  }

  private skipWhitespace(): void {
    while (this.pos < this.xml.length) {
      const ch = this.xml[this.pos]!;
      if (ch === ' ' || ch === '\t' || ch === '\n' || ch === '\r') {
        if (ch === '\n') this.line += 1;
        this.pos += 1;
      } else {
        break;
      }
    }
  }

  private skipText(): void {
    while (this.pos < this.xml.length && this.xml[this.pos] !== '<') {
      if (this.xml[this.pos] === '\n') this.line += 1;
      this.pos += 1;
    }
  }

  private peek(): string {
    return this.pos < this.xml.length ? this.xml[this.pos]! : '';
  }

  private startsWith(s: string): boolean {
    return this.xml.startsWith(s, this.pos);
  }

  private updateLine(text: string): void {
    for (const ch of text) {
      if (ch === '\n') this.line += 1;
    }
  }
}
