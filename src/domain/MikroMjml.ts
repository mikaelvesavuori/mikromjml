import { parseMjml } from '../application/parser/XmlParser.js';
import { resolveAttributes } from '../application/render/attributes.js';
import {
  mergeOutlookConditionals,
  minifyOutlookConditionals
} from '../application/render/outlook.js';
import { buildSkeleton } from '../application/render/skeleton.js';
import { validateMjml } from '../application/validate/Validator.js';
import type { RenderNodeFn } from '../components/Component.js';
import { isRenderableNode, renderCommentNode } from '../components/Component.js';
import { bodyComponents, headComponents } from '../components/registry.js';
import { MalformedMjmlError, ValidationError } from '../errors/errors.js';
import type {
  GlobalData,
  MjmlInput,
  MjmlNode,
  MjmlOptions,
  MjmlOutput
} from '../interfaces/index.js';
import { emptyContext } from '../interfaces/index.js';

const DEFAULT_FONTS: Record<string, string> = {
  'Open Sans': 'https://fonts.googleapis.com/css?family=Open+Sans:300,400,500,700',
  'Droid Sans': 'https://fonts.googleapis.com/css?family=Droid+Sans:300,400,500,700',
  Lato: 'https://fonts.googleapis.com/css?family=Lato:300,400,500,700',
  Roboto: 'https://fonts.googleapis.com/css?family=Roboto:300,400,500,700',
  Ubuntu: 'https://fonts.googleapis.com/css?family=Ubuntu:300,400,500,700'
};

function createGlobalData(options?: MjmlOptions): GlobalData {
  return {
    breakpoint: '480px',
    classes: {},
    classesDefault: {},
    defaultAttributes: {},
    fonts: { ...DEFAULT_FONTS, ...(options?.fonts ?? {}) },
    inlineStyle: [],
    style: [],
    headRaw: [],
    mediaQueries: {},
    preview: '',
    title: '',
    forceOWADesktop: false,
    lang: 'und',
    dir: 'auto',
    keepComments: true
  };
}

/**
 * @description The core MJML renderer. Parses MJML input (string or JSON AST),
 * validates it, processes `<mj-head>`, renders `<mj-body>` into responsive
 * table-based HTML, and wraps it in the document skeleton — all in one call.
 *
 * Throws `MalformedMjmlError` (or `ParseError`) when the document is
 * structurally invalid, matching upstream MJML's throw-on-malformed contract.
 * In `strict` validation mode, throws `ValidationError` on validation errors.
 */
export class MikroMjml {
  /**
   * @description Render MJML to responsive HTML. Async for API compatibility
   * with upstream MJML 5 (which is async due to htmlnano); the work itself
   * is synchronous.
   */
  public async render(input: MjmlInput, options?: MjmlOptions): Promise<MjmlOutput> {
    const globalData = createGlobalData(options);
    const validationLevel = options?.validationLevel ?? 'soft';
    const keepComments = options?.keepComments ?? true;
    globalData.keepComments = keepComments;

    // Parse input into AST.
    let ast: MjmlNode;
    if (typeof input === 'string') {
      ast = parseMjml(input, { keepComments });
    } else {
      ast = input;
    }

    // Root must be <mjml>.
    if (ast.tagName !== 'mjml') {
      throw new MalformedMjmlError();
    }

    // Find <mj-head> and <mj-body>.
    const children = ast.children ?? [];
    const mjHead = children.find((c) => c.tagName === 'mj-head');
    const mjBody = children.find((c) => c.tagName === 'mj-body');

    if (!mjBody) {
      throw new MalformedMjmlError();
    }

    // Validate.
    let errors: MjmlOutput['errors'] = [];
    if (validationLevel !== 'skip') {
      errors = validateMjml(ast);
      if (validationLevel === 'strict' && errors.length > 0) {
        throw new ValidationError(
          `ValidationError:\n ${errors.map((e) => e.formattedMessage).join('\n')}`,
          errors
        );
      }
    }

    // Set lang/dir from <mjml> attributes.
    globalData.lang = ast.attributes.lang ?? 'und';
    globalData.dir = ast.attributes.dir ?? 'auto';
    globalData.forceOWADesktop = ast.attributes.owa === 'desktop';

    // Process <mj-head>.
    if (mjHead) {
      this.processHead(mjHead, globalData);
    }

    // Render <mj-body>.
    const renderNode: RenderNodeFn = (node, context, gd, props) => {
      if (!isRenderableNode(node)) {
        return gd.keepComments ? renderCommentNode(node) : '';
      }
      const attrs = resolveAttributes(node, gd);
      const ComponentClass = bodyComponents[node.tagName];
      if (!ComponentClass) return '';
      const component = new ComponentClass({
        node,
        attrs,
        context,
        globalData: gd,
        props,
        renderNode
      });
      return component.render();
    };

    const bodyContent = renderNode(mjBody, emptyContext, globalData, {
      first: true,
      last: true,
      index: 0,
      sibling: 1,
      nonRawSiblings: 1
    });

    // Build the full HTML document.
    let html = buildSkeleton(bodyContent, globalData);

    // Merge and minify Outlook conditionals.
    html = mergeOutlookConditionals(html);
    html = minifyOutlookConditionals(html);

    return { html, json: ast, errors };
  }

  private processHead(mjHead: MjmlNode, globalData: GlobalData): void {
    for (const child of mjHead.children ?? []) {
      if (!isRenderableNode(child)) continue;
      const attrs = resolveAttributes(child, globalData);
      const ComponentClass = headComponents[child.tagName];
      if (!ComponentClass) continue;
      const component = new ComponentClass(child, attrs, globalData);
      component.handler();
    }
  }
}

/** Singleton instance for the default-export function. */
const instance = new MikroMjml();

/**
 * @description Default export — async function compatible with upstream
 * MJML 5's `mjml2html`. Accepts an MJML string or JSON AST plus options,
 * returns `{ html, json, errors }`.
 */
export async function mjml2html(input: MjmlInput, options?: MjmlOptions): Promise<MjmlOutput> {
  return instance.render(input, options);
}

export default mjml2html;
