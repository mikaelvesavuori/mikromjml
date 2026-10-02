import { describe, expect, test } from 'vitest';
import { isKnownTag, validateMjml } from '../../src/application/validate/Validator.js';
import type { MjmlNode } from '../../src/interfaces/index.js';

describe('Validator', () => {
  describe('isKnownTag', () => {
    test('It recognizes standard MJML tags', () => {
      expect(isKnownTag('mjml')).toBe(true);
      expect(isKnownTag('mj-body')).toBe(true);
      expect(isKnownTag('mj-section')).toBe(true);
      expect(isKnownTag('mj-column')).toBe(true);
      expect(isKnownTag('mj-text')).toBe(true);
    });

    test('It rejects unknown tags', () => {
      expect(isKnownTag('mj-unknown')).toBe(false);
      expect(isKnownTag('div')).toBe(false);
      expect(isKnownTag('p')).toBe(false);
    });
  });

  describe('validateMjml', () => {
    test('It returns no errors for a valid document', () => {
      const ast: MjmlNode = {
        tagName: 'mjml',
        attributes: {},
        children: [
          {
            tagName: 'mj-body',
            attributes: {},
            children: [
              {
                tagName: 'mj-section',
                attributes: {},
                children: [
                  {
                    tagName: 'mj-column',
                    attributes: {},
                    children: [{ tagName: 'mj-text', attributes: {}, content: 'Hi' }]
                  }
                ]
              }
            ]
          }
        ]
      };
      const errors = validateMjml(ast);
      expect(errors).toHaveLength(0);
    });

    test('It reports when root is not mjml', () => {
      const ast: MjmlNode = { tagName: 'div', attributes: {}, children: [] };
      const errors = validateMjml(ast);
      expect(errors).toHaveLength(1);
      expect(errors[0].message).toContain('mjml');
    });

    test('It reports unknown tags', () => {
      const ast: MjmlNode = {
        tagName: 'mjml',
        attributes: {},
        children: [
          {
            tagName: 'mj-body',
            attributes: {},
            children: [
              {
                tagName: 'mj-section',
                attributes: {},
                children: [
                  {
                    tagName: 'mj-column',
                    attributes: {},
                    children: [{ tagName: 'mj-unknown', attributes: {}, content: 'x' }]
                  }
                ]
              }
            ]
          }
        ]
      };
      const errors = validateMjml(ast);
      expect(errors.length).toBeGreaterThan(0);
      expect(errors.some((e) => e.tagName === 'mj-unknown')).toBe(true);
    });

    test('It reports when mj-section is outside mj-body', () => {
      const ast: MjmlNode = {
        tagName: 'mjml',
        attributes: {},
        children: [
          {
            tagName: 'mj-section',
            attributes: {},
            children: []
          },
          {
            tagName: 'mj-body',
            attributes: {},
            children: []
          }
        ]
      };
      const errors = validateMjml(ast);
      expect(errors.some((e) => e.tagName === 'mj-section')).toBe(true);
    });

    test('It does not validate inside ending tags', () => {
      const ast: MjmlNode = {
        tagName: 'mjml',
        attributes: {},
        children: [
          {
            tagName: 'mj-body',
            attributes: {},
            children: [
              {
                tagName: 'mj-section',
                attributes: {},
                children: [
                  {
                    tagName: 'mj-column',
                    attributes: {},
                    children: [
                      {
                        tagName: 'mj-text',
                        attributes: {},
                        content: '<mj-unknown>stuff</mj-unknown>'
                      }
                    ]
                  }
                ]
              }
            ]
          }
        ]
      };
      const errors = validateMjml(ast);
      expect(errors).toHaveLength(0);
    });

    test('It produces formatted messages with line numbers', () => {
      const ast: MjmlNode = {
        tagName: 'mjml',
        attributes: {},
        children: [
          {
            tagName: 'mj-body',
            attributes: {},
            children: [{ tagName: 'mj-unknown', attributes: {}, content: 'x', line: 3 }]
          }
        ]
      };
      const errors = validateMjml(ast);
      expect(errors[0].formattedMessage).toContain('Line 3');
    });

    test('It does not report body tags inside mj-attributes as errors', () => {
      const ast: MjmlNode = {
        tagName: 'mjml',
        attributes: {},
        children: [
          {
            tagName: 'mj-head',
            attributes: {},
            children: [
              {
                tagName: 'mj-attributes',
                attributes: {},
                children: [
                  { tagName: 'mj-text', attributes: { color: 'red' } },
                  { tagName: 'mj-button', attributes: { 'background-color': '#fff' } }
                ]
              }
            ]
          },
          { tagName: 'mj-body', attributes: {}, children: [] }
        ]
      };
      const errors = validateMjml(ast);
      expect(errors).toHaveLength(0);
    });

    test('It does not report body tags inside mj-class as errors', () => {
      const ast: MjmlNode = {
        tagName: 'mjml',
        attributes: {},
        children: [
          {
            tagName: 'mj-head',
            attributes: {},
            children: [
              {
                tagName: 'mj-attributes',
                attributes: {},
                children: [
                  {
                    tagName: 'mj-class',
                    attributes: { name: 'blue' },
                    children: [{ tagName: 'mj-text', attributes: { color: 'blue' } }]
                  }
                ]
              }
            ]
          },
          { tagName: 'mj-body', attributes: {}, children: [] }
        ]
      };
      const errors = validateMjml(ast);
      expect(errors).toHaveLength(0);
    });
  });
});
