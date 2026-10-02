import { describe, expect, test } from 'vitest';
import { parseMjml } from '../../src/application/parser/XmlParser.js';
import { ParseError } from '../../src/errors/errors.js';

describe('XmlParser', () => {
  describe('basic parsing', () => {
    test('It parses a simple MJML document', () => {
      const ast = parseMjml('<mjml><mj-body></mj-body></mjml>', { keepComments: true });
      expect(ast.tagName).toBe('mjml');
      expect(ast.children).toHaveLength(1);
      expect(ast.children![0].tagName).toBe('mj-body');
    });

    test('It parses self-closing tags', () => {
      const ast = parseMjml(
        '<mjml><mj-body><mj-section><mj-column><mj-spacer /></mj-column></mj-section></mj-body></mjml>',
        { keepComments: true }
      );
      expect(ast.tagName).toBe('mjml');
      const section = ast.children![0].children![0];
      expect(section.tagName).toBe('mj-section');
      const column = section.children![0];
      const spacer = column.children![0];
      expect(spacer.tagName).toBe('mj-spacer');
      expect(spacer.children).toBeUndefined();
    });

    test('It parses attributes with double quotes', () => {
      const ast = parseMjml('<mjml><mj-body width="600px"></mj-body></mjml>', {
        keepComments: true
      });
      expect(ast.children![0].attributes.width).toBe('600px');
    });

    test('It parses attributes with single quotes', () => {
      const ast = parseMjml("<mjml><mj-body width='600px'></mj-body></mjml>", {
        keepComments: true
      });
      expect(ast.children![0].attributes.width).toBe('600px');
    });

    test('It parses boolean-like attributes', () => {
      const ast = parseMjml(
        '<mjml><mj-body><mj-section full-width></mj-section></mj-body></mjml>',
        { keepComments: true }
      );
      expect(ast.children![0].children![0].attributes['full-width']).toBe('full-width');
    });

    test('It lowercases tag names', () => {
      const ast = parseMjml('<MJML><MJ-BODY></MJ-BODY></MJML>', { keepComments: true });
      expect(ast.tagName).toBe('mjml');
      expect(ast.children![0].tagName).toBe('mj-body');
    });

    test('It lowercases attribute names', () => {
      const ast = parseMjml('<mjml><mj-body Background-Color="#fff"></mj-body></mjml>', {
        keepComments: true
      });
      expect(ast.children![0].attributes['background-color']).toBe('#fff');
    });
  });

  describe('ending tag capture', () => {
    test('It captures mj-text content verbatim', () => {
      const ast = parseMjml(
        '<mjml><mj-body><mj-section><mj-column><mj-text>Hello {{name}}</mj-text></mj-column></mj-section></mj-body></mjml>',
        { keepComments: true }
      );
      const text = ast.children![0].children![0].children![0].children![0];
      expect(text.tagName).toBe('mj-text');
      expect(text.content).toBe('Hello {{name}}');
    });

    test('It preserves HTML inside ending tags', () => {
      const ast = parseMjml(
        '<mjml><mj-body><mj-section><mj-column><mj-text><b>Bold</b> <i>italic</i></mj-text></mj-column></mj-section></mj-body></mjml>',
        { keepComments: true }
      );
      const text = ast.children![0].children![0].children![0].children![0];
      expect(text.content).toBe('<b>Bold</b> <i>italic</i>');
    });

    test('It captures content until the first matching close tag', () => {
      const ast = parseMjml(
        '<mjml><mj-body><mj-section><mj-column><mj-text><b>Bold</b></mj-text></mj-column></mj-section></mj-body></mjml>',
        { keepComments: true }
      );
      const text = ast.children![0].children![0].children![0].children![0];
      expect(text.content).toBe('<b>Bold</b>');
    });

    test('It captures mj-raw content verbatim', () => {
      const ast = parseMjml(
        '<mjml><mj-body><mj-raw><script>alert(1)</script></mj-raw></mj-body></mjml>',
        { keepComments: true }
      );
      const raw = ast.children![0].children![0];
      expect(raw.tagName).toBe('mj-raw');
      expect(raw.content).toContain('<script>alert(1)</script>');
    });
  });

  describe('comments', () => {
    test('It preserves comments when keepComments is true', () => {
      const ast = parseMjml('<mjml><!-- hello --><mj-body></mj-body></mjml>', {
        keepComments: true
      });
      const commentNode = ast.children!.find((c) => c.comment !== undefined);
      expect(commentNode).toBeDefined();
      expect(commentNode!.comment).toBe(' hello ');
    });

    test('It strips comments when keepComments is false', () => {
      const ast = parseMjml('<mjml><!-- hello --><mj-body></mj-body></mjml>', {
        keepComments: false
      });
      const commentNode = ast.children!.find((c) => c.comment !== undefined);
      expect(commentNode).toBeUndefined();
    });
  });

  describe('error handling', () => {
    test('It throws ParseError for empty input', () => {
      expect(() => parseMjml('', { keepComments: true })).toThrow(ParseError);
    });

    test('It throws ParseError for whitespace-only input', () => {
      expect(() => parseMjml('   ', { keepComments: true })).toThrow(ParseError);
    });

    test('It throws ParseError for plain text', () => {
      expect(() => parseMjml('just text', { keepComments: true })).toThrow(ParseError);
    });

    test('It throws ParseError for unclosed tag', () => {
      expect(() => parseMjml('<mjml><mj-body>', { keepComments: true })).toThrow(ParseError);
    });
  });

  describe('line tracking', () => {
    test('It tracks line numbers', () => {
      const ast = parseMjml(
        '<mjml>\n  <mj-body>\n    <mj-section>\n      <mj-column>\n        <mj-text>Hi</mj-text>\n      </mj-column>\n    </mj-section>\n  </mj-body>\n</mjml>',
        { keepComments: true }
      );
      const body = ast.children![0];
      expect(body.line).toBe(2);
      const section = body.children![0];
      expect(section.line).toBe(3);
      const text = section.children![0].children![0];
      expect(text.line).toBe(5);
    });
  });

  describe('edge cases', () => {
    test('It skips a comment before <mjml> and returns the root element', () => {
      const ast = parseMjml('<!-- hello --><mjml><mj-body></mj-body></mjml>', {
        keepComments: true
      });
      expect(ast.tagName).toBe('mjml');
      expect(ast.children).toHaveLength(1);
      expect(ast.children![0].tagName).toBe('mj-body');
    });

    test('It handles nested same-name ending tags', () => {
      const ast = parseMjml(
        '<mjml><mj-body><mj-section><mj-column><mj-raw><mj-raw>inner</mj-raw></mj-raw></mj-column></mj-section></mj-body></mjml>',
        { keepComments: true }
      );
      const raw = ast.children![0].children![0].children![0].children![0];
      expect(raw.tagName).toBe('mj-raw');
      expect(raw.content).toBe('<mj-raw>inner</mj-raw>');
    });

    test('It handles cross-tag nesting in ending tags', () => {
      const ast = parseMjml(
        '<mjml><mj-body><mj-section><mj-column><mj-raw><mj-text>inner</mj-text></mj-raw></mj-column></mj-section></mj-body></mjml>',
        { keepComments: true }
      );
      const raw = ast.children![0].children![0].children![0].children![0];
      expect(raw.content).toBe('<mj-text>inner</mj-text>');
    });
  });
});
