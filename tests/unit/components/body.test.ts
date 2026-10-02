import { describe, expect, test } from 'vitest';
import { mjml2html } from '../../../src/index.js';

describe('MjText', () => {
  test('It renders text content with default styles', async () => {
    const result = await mjml2html(
      '<mjml><mj-body><mj-section><mj-column><mj-text>Hello</mj-text></mj-column></mj-section></mj-body></mjml>'
    );
    expect(result.html).toContain('Hello');
    expect(result.html).toContain('font-family:Ubuntu, Helvetica, Arial, sans-serif');
    expect(result.html).toContain('font-size:13px');
    expect(result.html).toContain('line-height:1');
    expect(result.html).toContain('text-align:left');
  });

  test('It applies custom styles', async () => {
    const result = await mjml2html(
      '<mjml><mj-body><mj-section><mj-column><mj-text font-weight="bold" text-transform="uppercase" letter-spacing="1px">Hi</mj-text></mj-column></mj-section></mj-body></mjml>'
    );
    expect(result.html).toContain('font-weight:bold');
    expect(result.html).toContain('text-transform:uppercase');
    expect(result.html).toContain('letter-spacing:1px');
  });
});

describe('MjButton', () => {
  test('It renders a button with a link', async () => {
    const result = await mjml2html(
      '<mjml><mj-body><mj-section><mj-column><mj-button href="https://example.com">Click me</mj-button></mj-column></mj-section></mj-body></mjml>'
    );
    expect(result.html).toContain('<a href="https://example.com"');
    expect(result.html).toContain('Click me');
    expect(result.html).toContain('display:inline-block');
  });

  test('It renders a button without a link', async () => {
    const result = await mjml2html(
      '<mjml><mj-body><mj-section><mj-column><mj-button>Just text</mj-button></mj-column></mj-section></mj-body></mjml>'
    );
    expect(result.html).toContain('<span');
    expect(result.html).toContain('Just text');
  });

  test('It applies custom button colors', async () => {
    const result = await mjml2html(
      '<mjml><mj-body><mj-section><mj-column><mj-button background-color="#ff0000" color="#ffffff" border-radius="8px">Go</mj-button></mj-column></mj-section></mj-body></mjml>'
    );
    expect(result.html).toContain('background-color:#ff0000');
    expect(result.html).toContain('color:#ffffff');
    expect(result.html).toContain('border-radius:8px');
  });
});

describe('MjImage', () => {
  test('It renders an image', async () => {
    const result = await mjml2html(
      '<mjml><mj-body><mj-section><mj-column><mj-image src="https://example.com/img.png" alt="Logo" /></mj-column></mj-section></mj-body></mjml>'
    );
    expect(result.html).toContain('src="https://example.com/img.png"');
    expect(result.html).toContain('alt="Logo"');
    expect(result.html).toContain('<img');
  });

  test('It wraps image in a link when href is set', async () => {
    const result = await mjml2html(
      '<mjml><mj-body><mj-section><mj-column><mj-image src="https://example.com/img.png" href="https://example.com" /></mj-column></mj-section></mj-body></mjml>'
    );
    expect(result.html).toContain('<a href="https://example.com"');
    expect(result.html).toContain('<img');
  });
});

describe('MjDivider', () => {
  test('It renders a divider', async () => {
    const result = await mjml2html(
      '<mjml><mj-body><mj-section><mj-column><mj-divider /></mj-column></mj-section></mj-body></mjml>'
    );
    expect(result.html).toContain('border-top');
    expect(result.html).toContain('1px');
    expect(result.html).toContain('solid');
  });

  test('It applies custom border styles', async () => {
    const result = await mjml2html(
      '<mjml><mj-body><mj-section><mj-column><mj-divider border-width="2px" border-color="#ff0000" /></mj-column></mj-section></mj-body></mjml>'
    );
    expect(result.html).toContain('2px');
    expect(result.html).toContain('#ff0000');
  });
});

describe('MjSpacer', () => {
  test('It renders a spacer with default height', async () => {
    const result = await mjml2html(
      '<mjml><mj-body><mj-section><mj-column><mj-spacer /></mj-column></mj-section></mj-body></mjml>'
    );
    expect(result.html).toContain('height:20px');
  });

  test('It renders a spacer with custom height', async () => {
    const result = await mjml2html(
      '<mjml><mj-body><mj-section><mj-column><mj-spacer height="50px" /></mj-column></mj-section></mj-body></mjml>'
    );
    expect(result.html).toContain('height:50px');
  });
});

describe('MjRaw', () => {
  test('It passes through raw HTML', async () => {
    const result = await mjml2html(
      '<mjml><mj-body><mj-section><mj-column><mj-raw><div class="custom">Hello</div></mj-raw></mj-column></mj-section></mj-body></mjml>'
    );
    expect(result.html).toContain('<div class="custom">Hello</div>');
  });
});

describe('MjWrapper', () => {
  test('It wraps multiple sections with a background', async () => {
    const result = await mjml2html(
      '<mjml><mj-body><mj-wrapper background-color="#f0f0f0"><mj-section><mj-column><mj-text>A</mj-text></mj-column></mj-section><mj-section><mj-column><mj-text>B</mj-text></mj-column></mj-section></mj-wrapper></mj-body></mjml>'
    );
    expect(result.html).toContain('#f0f0f0');
    expect(result.html).toContain('>A<');
    expect(result.html).toContain('>B<');
  });

  test('It renders full-width wrapper', async () => {
    const result = await mjml2html(
      '<mjml><mj-body><mj-wrapper full-width="full-width" background-color="#eee"><mj-section><mj-column><mj-text>x</mj-text></mj-column></mj-section></mj-wrapper></mj-body></mjml>'
    );
    expect(result.html).toContain('#eee');
    expect(result.html).toContain('width:100%');
  });
});

describe('MjSection full-width', () => {
  test('It renders a full-width section', async () => {
    const result = await mjml2html(
      '<mjml><mj-body><mj-section full-width="full-width" background-color="#eee"><mj-column><mj-text>x</mj-text></mj-column></mj-section></mj-body></mjml>'
    );
    expect(result.html).toContain('#eee');
    expect(result.html).toContain('width:100%');
  });

  test('It includes border on full-width sections', async () => {
    const result = await mjml2html(
      '<mjml><mj-body><mj-section full-width="full-width" border="2px solid red"><mj-column><mj-text>x</mj-text></mj-column></mj-section></mj-body></mjml>'
    );
    expect(result.html).toContain('border:2px solid red');
  });
});

describe('MjSection border', () => {
  test('It renders border shorthand as a single declaration', async () => {
    const result = await mjml2html(
      '<mjml><mj-body><mj-section border="2px solid red"><mj-column><mj-text>x</mj-text></mj-column></mj-section></mj-body></mjml>'
    );
    expect(result.html).toContain('border:2px solid red');
    expect(result.html).not.toContain('border:2px;border:');
  });

  test('It renders per-side borders with the correct property name', async () => {
    const result = await mjml2html(
      '<mjml><mj-body><mj-section border-top="1px solid blue"><mj-column><mj-text>x</mj-text></mj-column></mj-section></mj-body></mjml>'
    );
    expect(result.html).toContain('border-top:1px solid blue');
  });
});

describe('MjImage', () => {
  test('It does not emit title as a CSS property', async () => {
    const result = await mjml2html(
      '<mjml><mj-body><mj-section><mj-column><mj-image src="x.png" title="My Logo" /></mj-column></mj-section></mj-body></mjml>'
    );
    expect(result.html).not.toMatch(/title:My Logo/);
    expect(result.html).toContain('title="My Logo"');
  });
});

describe('MjColumn', () => {
  test('It splits width equally for two columns', async () => {
    const result = await mjml2html(
      '<mjml><mj-body><mj-section><mj-column><mj-text>A</mj-text></mj-column><mj-column><mj-text>B</mj-text></mj-column></mj-section></mj-body></mjml>'
    );
    expect(result.html).toContain('mj-column-per-50');
  });

  test('It supports explicit column width', async () => {
    const result = await mjml2html(
      '<mjml><mj-body><mj-section><mj-column width="300px"><mj-text>A</mj-text></mj-column></mj-section></mj-body></mjml>'
    );
    expect(result.html).toContain('mj-column-px-300');
  });

  test('It applies column background-color', async () => {
    const result = await mjml2html(
      '<mjml><mj-body><mj-section><mj-column background-color="#ccc"><mj-text>x</mj-text></mj-column></mj-section></mj-body></mjml>'
    );
    expect(result.html).toContain('#ccc');
  });
});
