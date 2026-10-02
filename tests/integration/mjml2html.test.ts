import { describe, expect, test } from 'vitest';
import { MalformedMjmlError, mjml2html, ParseError } from '../../src/index.js';

describe('mjml2html — compatibility contract', () => {
  test('It compiles valid MJML to responsive HTML', async () => {
    const result = await mjml2html(
      '<mjml><mj-body><mj-section><mj-column><mj-text>Hello {{name}}</mj-text></mj-column></mj-section></mj-body></mjml>'
    );
    expect(result.html).toBeTruthy();
    expect(result.html).toContain('<table');
    expect(result.errors).toHaveLength(0);
  });

  test('It returns substituted tokens unchanged (substitution happens before compile)', async () => {
    const result = await mjml2html(
      '<mjml><mj-body><mj-section><mj-column><mj-text>Hi {{name}}</mj-text></mj-column></mj-section></mj-body></mjml>'
    );
    expect(result.html).toContain('{{name}}');
  });

  test('It throws MalformedMjmlError for non-MJML input', async () => {
    await expect(mjml2html('<p>not mjml</p>')).rejects.toThrow(/mjml/i);
  });

  test('It throws ParseError for plain text input', async () => {
    await expect(mjml2html('just text')).rejects.toThrow(ParseError);
  });

  test('It throws ParseError for empty string input', async () => {
    await expect(mjml2html('')).rejects.toThrow(ParseError);
  });

  test('It throws ParseError for whitespace-only input', async () => {
    await expect(mjml2html('   ')).rejects.toThrow(ParseError);
  });

  test('It throws MalformedMjmlError for empty <mjml> with no body', async () => {
    await expect(mjml2html('<mjml></mjml>')).rejects.toThrow(MalformedMjmlError);
  });

  test('It throws MalformedMjmlError when mj-section is outside mj-body', async () => {
    await expect(
      mjml2html('<mjml><mj-section><mj-column><mj-text>x</mj-text></mj-column></mj-section></mjml>')
    ).rejects.toThrow(MalformedMjmlError);
  });
});

describe('mjml2html — output structure', () => {
  test('It produces the doctype and html shell', async () => {
    const result = await mjml2html(
      '<mjml><mj-body><mj-section><mj-column><mj-text>x</mj-text></mj-column></mj-section></mj-body></mjml>'
    );
    expect(result.html).toContain('<!doctype html>');
    expect(result.html).toContain('xmlns:v="urn:schemas-microsoft-com:vml"');
    expect(result.html).toContain('xmlns:o="urn:schemas-microsoft-com:office:office"');
  });

  test('It emits the OfficeDocumentSettings block', async () => {
    const result = await mjml2html(
      '<mjml><mj-body><mj-section><mj-column><mj-text>x</mj-text></mj-column></mj-section></mj-body></mjml>'
    );
    expect(result.html).toContain('OfficeDocumentSettings');
    expect(result.html).toContain('AllowPNG');
    expect(result.html).toContain('PixelsPerInch');
  });

  test('It emits the mj-outlook-group-fix rule', async () => {
    const result = await mjml2html(
      '<mjml><mj-body><mj-section><mj-column><mj-text>x</mj-text></mj-column></mj-section></mj-body></mjml>'
    );
    expect(result.html).toContain('mj-outlook-group-fix');
    expect(result.html).toContain('width:100% !important');
  });

  test('It emits mj-column-per-100 for a single column', async () => {
    const result = await mjml2html(
      '<mjml><mj-body><mj-section><mj-column><mj-text>x</mj-text></mj-column></mj-section></mj-body></mjml>'
    );
    expect(result.html).toContain('mj-column-per-100');
  });

  test('It emits mj-column-per-50 for two columns', async () => {
    const result = await mjml2html(
      '<mjml><mj-body><mj-section><mj-column><mj-text>A</mj-text></mj-column><mj-column><mj-text>B</mj-text></mj-column></mj-section></mj-body></mjml>'
    );
    expect(result.html).toContain('mj-column-per-50');
  });

  test('It emits a media query at the default breakpoint', async () => {
    const result = await mjml2html(
      '<mjml><mj-body><mj-section><mj-column><mj-text>x</mj-text></mj-column></mj-section></mj-body></mjml>'
    );
    expect(result.html).toContain('@media only screen and (min-width:480px)');
    expect(result.html).toContain('.moz-text-html .mj-column-per-100');
  });

  test('It injects the Ubuntu font link by default', async () => {
    const result = await mjml2html(
      '<mjml><mj-body><mj-section><mj-column><mj-text>x</mj-text></mj-column></mj-section></mj-body></mjml>'
    );
    expect(result.html).toContain('Ubuntu:300,400,500,700');
  });

  test('It emits Outlook conditional comments around sections', async () => {
    const result = await mjml2html(
      '<mjml><mj-body><mj-section><mj-column><mj-text>x</mj-text></mj-column></mj-section></mj-body></mjml>'
    );
    expect(result.html).toContain('<!--[if mso | IE]>');
    expect(result.html).toContain('<![endif]-->');
  });

  test('It computes Outlook column width in pixels (1 col → 600px)', async () => {
    const result = await mjml2html(
      '<mjml><mj-body><mj-section><mj-column><mj-text>x</mj-text></mj-column></mj-section></mj-body></mjml>'
    );
    expect(result.html).toContain('width:600px');
  });

  test('It computes Outlook column width in pixels (2 cols → 300px each)', async () => {
    const result = await mjml2html(
      '<mjml><mj-body><mj-section><mj-column><mj-text>A</mj-text></mj-column><mj-column><mj-text>B</mj-text></mj-column></mj-section></mj-body></mjml>'
    );
    expect(result.html).toContain('width:300px');
  });

  test('It emits mso-table-rspace in the reset CSS', async () => {
    const result = await mjml2html(
      '<mjml><mj-body><mj-section><mj-column><mj-text>x</mj-text></mj-column></mj-section></mj-body></mjml>'
    );
    expect(result.html).toContain('mso-table-rspace:0pt');
    expect(result.html).not.toContain('mso-table-lspace:0pt;mso-table-lspace');
  });

  test('It adds aria-label to the wrapper div when mj-title is set', async () => {
    const result = await mjml2html(
      '<mjml><mj-head><mj-title>My Email</mj-title></mj-head><mj-body><mj-section><mj-column><mj-text>x</mj-text></mj-column></mj-section></mj-body></mjml>'
    );
    expect(result.html).toContain('aria-label="My Email"');
  });

  test('It omits aria-label when no mj-title is set', async () => {
    const result = await mjml2html(
      '<mjml><mj-body><mj-section><mj-column><mj-text>x</mj-text></mj-column></mj-section></mj-body></mjml>'
    );
    expect(result.html).not.toContain('aria-label=');
  });
});

describe('mjml2html — attributes and styling', () => {
  test('It applies text color and font-size attributes', async () => {
    const result = await mjml2html(
      '<mjml><mj-body><mj-section><mj-column><mj-text color="#1e293b" font-size="16px">Hello</mj-text></mj-column></mj-section></mj-body></mjml>'
    );
    expect(result.html).toContain('color:#1e293b');
    expect(result.html).toContain('font-size:16px');
  });

  test('It applies section padding defaults (20px 0)', async () => {
    const result = await mjml2html(
      '<mjml><mj-body><mj-section><mj-column><mj-text>x</mj-text></mj-column></mj-section></mj-body></mjml>'
    );
    expect(result.html).toContain('padding:20px 0');
  });

  test('It applies column padding defaults (10px 25px)', async () => {
    const result = await mjml2html(
      '<mjml><mj-body><mj-section><mj-column><mj-text>x</mj-text></mj-column></mj-section></mj-body></mjml>'
    );
    expect(result.html).toContain('padding:10px 25px');
  });

  test('It applies custom section background-color', async () => {
    const result = await mjml2html(
      '<mjml><mj-body><mj-section background-color="#f0f0f0"><mj-column><mj-text>x</mj-text></mj-column></mj-section></mj-body></mjml>'
    );
    expect(result.html).toContain('#f0f0f0');
  });
});

describe('mjml2html — head components', () => {
  test('It sets the title from <mj-title>', async () => {
    const result = await mjml2html(
      '<mjml><mj-head><mj-title>Test Email</mj-title></mj-head><mj-body><mj-section><mj-column><mj-text>x</mj-text></mj-column></mj-section></mj-body></mjml>'
    );
    expect(result.html).toContain('<title>Test Email</title>');
  });

  test('It sets the preview from <mj-preview>', async () => {
    const result = await mjml2html(
      '<mjml><mj-head><mj-preview>Preview text here</mj-preview></mj-head><mj-body><mj-section><mj-column><mj-text>x</mj-text></mj-column></mj-section></mj-body></mjml>'
    );
    expect(result.html).toContain('display:none');
    expect(result.html).toContain('Preview text here');
  });

  test('It applies default attributes from <mj-attributes>', async () => {
    const result = await mjml2html(
      '<mjml><mj-head><mj-attributes><mj-text color="red" /></mj-attributes></mj-head><mj-body><mj-section><mj-column><mj-text>x</mj-text></mj-column></mj-section></mj-body></mjml>'
    );
    expect(result.html).toContain('color:red');
  });

  test('It applies mj-all attributes as a base layer', async () => {
    const result = await mjml2html(
      '<mjml><mj-head><mj-attributes><mj-all font-family="Arial" /></mj-attributes></mj-head><mj-body><mj-section><mj-column><mj-text>x</mj-text></mj-column></mj-section></mj-body></mjml>'
    );
    expect(result.html).toContain('font-family:Arial');
  });

  test('It applies mj-class bundles', async () => {
    const result = await mjml2html(
      '<mjml><mj-head><mj-attributes><mj-class name="blue" color="blue" /></mj-attributes></mj-head><mj-body><mj-section><mj-column><mj-text mj-class="blue">x</mj-text></mj-column></mj-section></mj-body></mjml>'
    );
    expect(result.html).toContain('color:blue');
  });

  test('It overrides default with inline attributes', async () => {
    const result = await mjml2html(
      '<mjml><mj-head><mj-attributes><mj-text color="red" /></mj-attributes></mj-head><mj-body><mj-section><mj-column><mj-text color="green">x</mj-text></mj-column></mj-section></mj-body></mjml>'
    );
    expect(result.html).toContain('color:green');
    expect(result.html).not.toContain('color:red');
  });

  test('It emits <mj-style> contents in head', async () => {
    const result = await mjml2html(
      '<mjml><mj-head><mj-style>.my-class { color: red; }</mj-style></mj-head><mj-body><mj-section><mj-column><mj-text>x</mj-text></mj-column></mj-section></mj-body></mjml>'
    );
    expect(result.html).toContain('.my-class { color: red; }');
  });

  test('It sets a custom breakpoint from <mj-breakpoint>', async () => {
    const result = await mjml2html(
      '<mjml><mj-head><mj-breakpoint width="600px" /></mj-head><mj-body><mj-section><mj-column><mj-text>x</mj-text></mj-column></mj-section></mj-body></mjml>'
    );
    expect(result.html).toContain('min-width:600px');
  });

  test('It registers a custom font from <mj-font>', async () => {
    const result = await mjml2html(
      '<mjml><mj-head><mj-font name="MyFont" href="https://example.com/font.css" /></mj-head><mj-body><mj-section><mj-column><mj-text font-family="MyFont">x</mj-text></mj-column></mj-section></mj-body></mjml>'
    );
    expect(result.html).toContain('https://example.com/font.css');
  });
});

describe('mjml2html — JSON input', () => {
  test('It accepts a JSON AST as input', async () => {
    const ast = {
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
                  children: [{ tagName: 'mj-text', attributes: {}, content: 'Hello World' }]
                }
              ]
            }
          ]
        }
      ]
    };
    const result = await mjml2html(ast);
    expect(result.html).toContain('Hello World');
    expect(result.errors).toHaveLength(0);
  });
});

describe('mjml2html — validation', () => {
  test('soft mode reports errors but still renders', async () => {
    const result = await mjml2html(
      '<mjml><mj-body><mj-section><mj-column><mj-unknown-tag>x</mj-unknown-tag></mj-column></mj-section></mj-body></mjml>',
      { validationLevel: 'soft' }
    );
    expect(result.errors.length).toBeGreaterThan(0);
    expect(result.html).toBeTruthy();
  });

  test('skip mode produces no errors', async () => {
    const result = await mjml2html(
      '<mjml><mj-body><mj-section><mj-column><mj-unknown-tag>x</mj-unknown-tag></mj-column></mj-section></mj-body></mjml>',
      { validationLevel: 'skip' }
    );
    expect(result.errors).toHaveLength(0);
  });

  test('strict mode throws on validation errors', async () => {
    await expect(
      mjml2html(
        '<mjml><mj-body><mj-section><mj-column><mj-unknown-tag>x</mj-unknown-tag></mj-column></mj-section></mj-body></mjml>',
        { validationLevel: 'strict' }
      )
    ).rejects.toThrow(/ValidationError/);
  });
});
