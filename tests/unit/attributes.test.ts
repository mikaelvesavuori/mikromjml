import { describe, expect, test } from 'vitest';
import { expandShorthand, resolveAttributes } from '../../src/application/render/attributes.js';
import type { GlobalData, MjmlNode } from '../../src/interfaces/index.js';

function makeGlobalData(): GlobalData {
  return {
    breakpoint: '480px',
    classes: {},
    classesDefault: {},
    defaultAttributes: {},
    fonts: {},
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

describe('expandShorthand', () => {
  test('It expands a single value to all sides', () => {
    const result = expandShorthand('10px');
    expect(result).toEqual({ top: '10px', right: '10px', bottom: '10px', left: '10px' });
  });

  test('It expands two values to top/bottom and left/right', () => {
    const result = expandShorthand('10px 20px');
    expect(result).toEqual({ top: '10px', right: '20px', bottom: '10px', left: '20px' });
  });

  test('It expands three values', () => {
    const result = expandShorthand('10px 20px 30px');
    expect(result).toEqual({ top: '10px', right: '20px', bottom: '30px', left: '20px' });
  });

  test('It expands four values', () => {
    const result = expandShorthand('10px 20px 30px 40px');
    expect(result).toEqual({ top: '10px', right: '20px', bottom: '30px', left: '40px' });
  });

  test('It returns null for empty string', () => {
    expect(expandShorthand('')).toBeNull();
  });
});

describe('resolveAttributes', () => {
  test('It uses inline attributes', () => {
    const node: MjmlNode = {
      tagName: 'mj-text',
      attributes: { color: 'red' }
    };
    const result = resolveAttributes(node, makeGlobalData());
    expect(result.color).toBe('red');
  });

  test('It applies mj-all as a base layer', () => {
    const globalData = makeGlobalData();
    globalData.defaultAttributes['mj-all'] = { 'font-family': 'Arial' };
    const node: MjmlNode = { tagName: 'mj-text', attributes: {} };
    const result = resolveAttributes(node, globalData);
    expect(result['font-family']).toBe('Arial');
  });

  test('It applies per-tag defaults from mj-attributes', () => {
    const globalData = makeGlobalData();
    globalData.defaultAttributes['mj-text'] = { 'font-size': '16px' };
    const node: MjmlNode = { tagName: 'mj-text', attributes: {} };
    const result = resolveAttributes(node, globalData);
    expect(result['font-size']).toBe('16px');
  });

  test('It applies mj-class bundles', () => {
    const globalData = makeGlobalData();
    globalData.classes.blue = { color: 'blue' };
    const node: MjmlNode = { tagName: 'mj-text', attributes: { 'mj-class': 'blue' } };
    const result = resolveAttributes(node, globalData);
    expect(result.color).toBe('blue');
  });

  test('Inline attributes override defaults', () => {
    const globalData = makeGlobalData();
    globalData.defaultAttributes['mj-text'] = { color: 'red' };
    const node: MjmlNode = { tagName: 'mj-text', attributes: { color: 'green' } };
    const result = resolveAttributes(node, globalData);
    expect(result.color).toBe('green');
  });

  test('It strips mj-class from the final attributes', () => {
    const globalData = makeGlobalData();
    globalData.classes.blue = { color: 'blue' };
    const node: MjmlNode = { tagName: 'mj-text', attributes: { 'mj-class': 'blue' } };
    const result = resolveAttributes(node, globalData);
    expect(result['mj-class']).toBeUndefined();
  });

  test('It merges multiple mj-class bundles', () => {
    const globalData = makeGlobalData();
    globalData.classes.blue = { color: 'blue' };
    globalData.classes.bold = { 'font-weight': 'bold' };
    const node: MjmlNode = { tagName: 'mj-text', attributes: { 'mj-class': 'blue bold' } };
    const result = resolveAttributes(node, globalData);
    expect(result.color).toBe('blue');
    expect(result['font-weight']).toBe('bold');
  });
});
