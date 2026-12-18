import type { MjmlNode } from '../../interfaces/index.js';
import { HeadComponent } from '../Component.js';

/**
 * @description `<mj-attributes>` — populates the default-attributes stores
 * from its children. Supports three child types:
 * - `<mj-all font-family="Arial" />` → applies as a base layer to all components
 * - `<mj-class name="blue" color="blue" />` → defines a reusable class bundle
 * - `<mj-text padding="0" />` → per-tag defaults
 * Resolution order (lowest to highest precedence):
 *   mj-all defaults < per-tag defaults < mj-class bundles < inline attributes.
 */
export class MjAttributes extends HeadComponent {
  public handler(): void {
    for (const child of this.children) {
      if (child.tagName === '' && child.comment !== undefined) continue;
      switch (child.tagName) {
        case 'mj-all':
          this.handleAll(child);
          break;
        case 'mj-class':
          this.handleClass(child);
          break;
        default:
          this.handleTagDefault(child);
          break;
      }
    }
  }

  private handleAll(node: MjmlNode): void {
    const existing = this.globalData.defaultAttributes['mj-all'] ?? {};
    this.globalData.defaultAttributes['mj-all'] = { ...existing, ...node.attributes };
  }

  private handleClass(node: MjmlNode): void {
    const name = node.attributes.name;
    if (!name) return;
    const { name: _name, ...attrs } = node.attributes;
    void _name;
    const existing = this.globalData.classes[name] ?? {};
    this.globalData.classes[name] = { ...existing, ...attrs };

    // Handle mj-class children: per-tag defaults within this class.
    if (node.children) {
      for (const childTag of node.children) {
        if (childTag.tagName === '' && childTag.comment !== undefined) continue;
        const tagName = childTag.tagName;
        if (!this.globalData.classesDefault[name]) {
          this.globalData.classesDefault[name] = {};
        }
        const classDefaults = this.globalData.classesDefault[name]!;
        if (!classDefaults[tagName]) {
          classDefaults[tagName] = {};
        }
        classDefaults[tagName] = {
          ...classDefaults[tagName],
          ...childTag.attributes
        };
      }
    }
  }

  private handleTagDefault(node: MjmlNode): void {
    const tagName = node.tagName;
    const existing = this.globalData.defaultAttributes[tagName] ?? {};
    this.globalData.defaultAttributes[tagName] = { ...existing, ...node.attributes };
  }
}
