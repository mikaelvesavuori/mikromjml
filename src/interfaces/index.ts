/**
 * @description A node in the parsed MJML AST. The parser produces a tree of
 * these nodes; the engine also accepts a tree of them directly as JSON MJML.
 */
export interface MjmlNode {
  tagName: string;
  attributes: Record<string, string>;
  content?: string;
  children?: MjmlNode[];
  /** Line number where the opening tag began (1-based). Set by the parser. */
  line?: number;
  /** Preserved HTML comment text, present only for comment pseudo-nodes. */
  comment?: string;
}

/**
 * @description Input accepted by `mjml2html`: either an MJML string or a
 * pre-parsed AST object (JSON MJML).
 */
export type MjmlInput = string | MjmlNode;

/**
 * @description Strictness of the validator.
 * - `skip`  — validation never runs; `errors` is always empty.
 * - `soft`  (default) — validation runs; the document still renders and
 *   errors are returned in `result.errors`.
 * - `strict` — validation runs; any error throws `ValidationError`.
 */
export type ValidationLevel = 'skip' | 'soft' | 'strict';

/**
 * @description Options for `mjml2html`. A deliberately small subset of the
 * upstream MJML options, kept to the ones that affect rendering output.
 */
export interface MjmlOptions {
  validationLevel?: ValidationLevel;
  /** Map of `font-family-name → CSS @import URL`, injected lazily per font used. */
  fonts?: Record<string, string>;
  /** Keep HTML comments in the output (default `true`). */
  keepComments?: boolean;
  /** Base directory for any future include support (unused in v1). */
  filePath?: string;
}

/**
 * @description A single validation error, shape-compatible with upstream MJML
 * so existing `formattedMessage` / `message` consumers keep working.
 */
export interface MjmlError {
  line: number;
  message: string;
  tagName: string;
  formattedMessage: string;
}

/**
 * @description Result of rendering. `json` is the parsed AST (for string input)
 * or the input object (for JSON input).
 */
export interface MjmlOutput {
  html: string;
  json: MjmlNode;
  errors: MjmlError[];
}

/**
 * @description Mutable rendering "world" — the shared bag built up while
 * processing the `<mj-head>` section, then consumed by the document skeleton.
 */
export interface GlobalData {
  breakpoint: string;
  classes: Record<string, Record<string, string>>;
  classesDefault: Record<string, Record<string, Record<string, string>>>;
  defaultAttributes: Record<string, Record<string, string>>;
  fonts: Record<string, string>;
  inlineStyle: string[];
  style: string[];
  headRaw: string[];
  mediaQueries: Record<string, string>;
  preview: string;
  title: string;
  forceOWADesktop: boolean;
  lang: string;
  dir: string;
  keepComments: boolean;
}

/**
 * @description Context passed down through the component tree during rendering.
 * Carries inherited layout values (container width, direction, gutter).
 */
export interface ComponentContext {
  containerWidth: string;
  direction: 'ltr' | 'rtl';
  gutter: string;
}

/**
 * @description Per-child props handed to a component by its parent's
 * `renderChildren`, mirroring the upstream MJML child props.
 */
export interface ChildProps {
  first: boolean;
  last: boolean;
  index: number;
  sibling: number;
  nonRawSiblings: number;
}

/**
 * @description Empty context used at the root before `mj-body` sets the width.
 */
export const emptyContext: ComponentContext = {
  containerWidth: '',
  direction: 'ltr',
  gutter: '0'
};
