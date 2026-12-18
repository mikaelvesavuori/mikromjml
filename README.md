# MikroMJML

![Build Status](https://github.com/mikaelvesavuori/mikromjml/workflows/main/badge.svg)
[![npm version](https://img.shields.io/npm/v/mikromjml.svg)](https://www.npmjs.com/package/mikromjml)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](https://opensource.org/licenses/MIT)

**MikroMJML is an ultralight, zero-dependency MJML renderer that turns the most-used MJML tags into responsive email HTML — in kilobytes, not megabytes.**

- **Tiny (~11 KB gzipped)** — a 600x size reduction over the full `mjml` package (~7.2 MB bundled)
- **Zero dependencies** — pure TypeScript, Node.js native APIs only
- **Has 100% test coverage** — 115 tests covering parser, validator, renderer, and full integration
- **Drop-in compatible** with upstream `mjml2html(input)` — same `{ html, errors }` contract, same throw-on-malformed behaviour
- **Responsive** — table-based layout with Outlook conditional comments, media queries, and VML namespace support

## Usage

### Basic importing and usage

```ts
// ES5 format
const { mjml2html, MikroMjml } = require('mikromjml');

// ES6 format
import { mjml2html, MikroMjml } from 'mikromjml';

const result = await mjml2html('<mjml><mj-body><mj-section><mj-column><mj-text>Hello {{name}}</mj-text></mj-column></mj-section></mj-body></mjml>');

console.log(result.html);  // responsive HTML string
console.log(result.errors); // [] (empty when valid)
```

### Default export

```ts
import mjml2html from 'mikromjml';
const { html, errors } = await mjml2html(input);
```

### Class-based API

```ts
import { MikroMjml } from 'mikromjml';

const renderer = new MikroMjml();
const result = await renderer.render(input);
```

### With options

```ts
const result = await mjml2html(input, {
  validationLevel: 'soft',  // 'skip' | 'soft' | 'strict' (default: 'soft')
  keepComments: true,       // preserve HTML comments (default: true)
  fonts: {                  // custom font injection map
    Inter: 'https://fonts.googleapis.com/css?family=Inter:wght@400;700'
  }
});
```

### JSON MJML

MikroMJML also accepts a pre-parsed AST object, skipping the XML parser entirely:

```ts
const result = await mjml2html({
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
                { tagName: 'mj-text', attributes: {}, content: 'Hello World' }
              ]
            }
          ]
        }
      ]
    }
  ]
});
```

## Supported MJML tags

### Body components

`mj-body`, `mj-section` (incl. `full-width`, `background-color`, `background-url`), `mj-column` (auto-width, explicit width, `background-color`), `mj-text`, `mj-button`, `mj-image`, `mj-divider`, `mj-spacer`, `mj-raw`, `mj-wrapper` (incl. `full-width`)

### Head components

`mj-head`, `mj-attributes` (incl. `mj-all`, `mj-class`, per-tag defaults), `mj-style`, `mj-title`, `mj-preview`, `mj-font`, `mj-breakpoint`, `mj-raw`

## Error handling

MikroMJML matches upstream MJML 5's throw-on-malformed contract:

| Input | Behaviour |
|---|---|
| Valid MJML | Returns `{ html, json, errors: [] }` |
| Invalid XML / plain text | Throws `ParseError` ("Parsing failed. Check your mjml.") |
| Non-`<mjml>` root or no `<mj-body>` | Throws `MalformedMjmlError` ("Malformed MJML...") |
| Validation errors (`soft` mode) | Returned in `errors[]`, document still renders |
| Validation errors (`strict` mode) | Throws `ValidationError` |

## What's intentionally not included (v1)

- **`mj-image`** — renders without `width`/`height` attributes or responsive `fluid-on-mobile` CSS; image alignment and padding differ from upstream
- **`mj-style inline="inline">`** — CSS inlining onto elements (all `<mj-style>` emits as a head `<style>` block)
- **`minify` / `beautify`** — output is the clean merged form
- **`mj-include`** — matches MJML 5's `ignoreIncludes: true` default
- **Deferred tags**: `mj-group`, `mj-hero`, `mj-social`, `mj-navbar`, `mj-table`, `mj-accordion`, `mj-carousel`, `mj-html-attributes` (planned for v1.1+)

## License

MIT. See LICENSE file.
