import { getDirectional, type Side } from '../application/render/attributes.js';
import { escapeComment } from '../application/render/escape.js';
import type { ChildProps, ComponentContext, GlobalData, MjmlNode } from '../interfaces/index.js';

/**
 * @description Function that renders a single MJML node into HTML. Injected
 * into each component so it can delegate child rendering back to the engine
 * without creating circular imports.
 */
export type RenderNodeFn = (
  node: MjmlNode,
  context: ComponentContext,
  globalData: GlobalData,
  props: ChildProps
) => string;

/**
 * @description Data passed to a body component when instantiated.
 */
export interface BodyComponentInit {
  node: MjmlNode;
  attrs: Record<string, string>;
  context: ComponentContext;
  globalData: GlobalData;
  props: ChildProps;
  renderNode: RenderNodeFn;
}

/**
 * @description A node is renderable as an element when it is not a comment
 * pseudo-node. Comment pseudo-nodes carry `comment` and have an empty
 * `tagName`.
 */
export function isRenderableNode(node: MjmlNode): boolean {
  return node.tagName !== '' || node.comment === undefined;
}

/** Render a comment pseudo-node as an HTML comment, safely. */
export function renderCommentNode(node: MjmlNode): string {
  return `<!--${escapeComment(node.comment ?? '')}-->`;
}

/**
 * @description Compute the `ChildProps` for each renderable (non-comment)
 * child of a node list, aligned by index. Comment nodes are skipped so
 * `first`/`last`/`index`/`nonRawSiblings` always describe the element flow.
 */
export function buildChildProps(nodes: MjmlNode[]): ChildProps[] {
  const renderable = nodes.filter(isRenderableNode);
  return renderable.map((_, i) => ({
    first: i === 0,
    last: i === renderable.length - 1,
    index: i,
    sibling: renderable.length,
    nonRawSiblings: renderable.length
  }));
}

/**
 * @description Base class for all body (`<mj-body>` children) components.
 * Provides attribute access, shorthand resolution, style building, and
 * child rendering. Subclasses implement `render()`.
 */
export abstract class BodyComponent {
  protected readonly node: MjmlNode;
  protected readonly attrs: Record<string, string>;
  protected readonly context: ComponentContext;
  protected readonly globalData: GlobalData;
  protected readonly props: ChildProps;
  protected readonly renderNode: RenderNodeFn;

  constructor(init: BodyComponentInit) {
    this.node = init.node;
    this.attrs = init.attrs;
    this.context = init.context;
    this.globalData = init.globalData;
    this.props = init.props;
    this.renderNode = init.renderNode;
  }

  public abstract render(): string;

  protected get content(): string {
    return this.node.content ?? '';
  }

  protected get children(): MjmlNode[] {
    return this.node.children ?? [];
  }

  /**
   * Get a resolved attribute by name, with a fallback default.
   */
  protected getAttribute(name: string, defaultValue = ''): string {
    return this.attrs[name] ?? defaultValue;
  }

  /**
   * Get a directional attribute (e.g. `padding-top`), falling back to the
   * shorthand form (`padding`) — matching MJML's `getShorthandAttrValue`.
   */
  protected getShorthandAttrValue(base: string, side: Side): string {
    return getDirectional(this.attrs, base, side);
  }

  /**
   * Render all children, delegating to the engine's `renderNode` function.
   * Comment nodes are emitted as HTML comments when `keepComments` is set
   * (the default), and never affect the `first`/`last`/`index` props of the
   * element children around them.
   */
  protected renderChildren(children?: MjmlNode[]): string {
    const nodes = children ?? this.children;
    const childContext = this.getChildContext();
    const propsList = buildChildProps(nodes);
    const parts: string[] = [];
    let propIndex = 0;
    for (const child of nodes) {
      if (!isRenderableNode(child)) {
        if (this.globalData.keepComments && child.comment !== undefined) {
          parts.push(renderCommentNode(child));
        }
        continue;
      }
      parts.push(this.renderNode(child, childContext, this.globalData, propsList[propIndex]!));
      propIndex += 1;
    }
    return parts.join('');
  }

  /**
   * Context propagated to children. Override in container components
   * (e.g. `mj-body` sets the container width).
   */
  protected getChildContext(): ComponentContext {
    return this.context;
  }
}

/**
 * @description Base class for all head (`<mj-head>` children) components.
 * Head components don't render HTML — they mutate `globalData` during the
 * head-processing phase. Subclasses implement `handler()`.
 */
export abstract class HeadComponent {
  protected readonly node: MjmlNode;
  protected readonly attrs: Record<string, string>;
  protected readonly globalData: GlobalData;

  constructor(node: MjmlNode, attrs: Record<string, string>, globalData: GlobalData) {
    this.node = node;
    this.attrs = attrs;
    this.globalData = globalData;
  }

  public abstract handler(): void;

  protected get content(): string {
    return this.node.content ?? '';
  }

  protected get children(): MjmlNode[] {
    return this.node.children ?? [];
  }

  protected getAttribute(name: string, defaultValue = ''): string {
    return this.attrs[name] ?? defaultValue;
  }
}
