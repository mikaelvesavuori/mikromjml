import { describe, expect, test } from 'vitest';
import {
  autoColumnWidth,
  getColumnClass,
  parseWidth
} from '../../src/application/render/mediaQueries.js';

describe('getColumnClass', () => {
  test('It generates percentage class names', () => {
    expect(getColumnClass('50', '%')).toBe('mj-column-per-50');
    expect(getColumnClass('100', '%')).toBe('mj-column-per-100');
    expect(getColumnClass('33.333', '%')).toBe('mj-column-per-33-333');
  });

  test('It generates pixel class names', () => {
    expect(getColumnClass('300', 'px')).toBe('mj-column-px-300');
    expect(getColumnClass('600', 'px')).toBe('mj-column-px-600');
  });
});

describe('parseWidth', () => {
  test('It parses percentage widths', () => {
    expect(parseWidth('50%')).toEqual({ value: '50', unit: '%' });
    expect(parseWidth('33.333%')).toEqual({ value: '33.333', unit: '%' });
  });

  test('It parses pixel widths', () => {
    expect(parseWidth('300px')).toEqual({ value: '300', unit: 'px' });
  });

  test('It defaults to 100% when empty', () => {
    expect(parseWidth('')).toEqual({ value: '100', unit: '%' });
    expect(parseWidth(undefined)).toEqual({ value: '100', unit: '%' });
  });

  test('It defaults to percentage when no unit', () => {
    expect(parseWidth('50')).toEqual({ value: '50', unit: '%' });
  });
});

describe('autoColumnWidth', () => {
  test('It computes equal-width columns', () => {
    expect(autoColumnWidth(1)).toBe('100');
    expect(autoColumnWidth(2)).toBe('50');
    expect(autoColumnWidth(3)).toBe(String(100 / 3));
    expect(autoColumnWidth(4)).toBe('25');
  });
});
