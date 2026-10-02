import { describe, expect, test } from 'vitest';
import {
  mergeOutlookConditionals,
  minifyOutlookConditionals
} from '../../src/application/render/outlook.js';

describe('mergeOutlookConditionals', () => {
  test('It merges adjacent conditional blocks', () => {
    const input = '<!--[if mso | IE]><td><![endif]-->   <!--[if mso | IE]><td><![endif]-->';
    const result = mergeOutlookConditionals(input);
    expect(result).toBe('<!--[if mso | IE]><td><td><![endif]-->');
  });

  test('It merges multiple adjacent blocks', () => {
    const input =
      '<!--[if mso | IE]><a><![endif]--> <!--[if mso | IE]><b><![endif]--> <!--[if mso | IE]><c><![endif]-->';
    const result = mergeOutlookConditionals(input);
    expect(result).toBe('<!--[if mso | IE]><a><b><c><![endif]-->');
  });

  test('It does not merge non-adjacent blocks', () => {
    const input =
      '<!--[if mso | IE]><a><![endif]--><div>content</div><!--[if mso | IE]><b><![endif]-->';
    const result = mergeOutlookConditionals(input);
    expect(result).toBe(input);
  });
});

describe('minifyOutlookConditionals', () => {
  test('It strips whitespace inside conditionals', () => {
    const input = `<!--[if mso | IE]>
  <table>
    <tr>
      <td>
  <![endif]-->`;
    const result = minifyOutlookConditionals(input);
    expect(result).toBe('<!--[if mso | IE]><table><tr><td><![endif]-->');
  });

  test('It collapses empty spaces between tags', () => {
    const input = '<!--[if mso | IE]>  <a>  </a>  <![endif]-->';
    const result = minifyOutlookConditionals(input);
    expect(result).toBe('<!--[if mso | IE]><a></a><![endif]-->');
  });
});
