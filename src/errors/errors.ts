import type { MjmlError } from '../interfaces/index.js';

/**
 * @description Thrown by `mjml2html` when `validationLevel` is `strict` and the
 * validator reports errors. Carries the underlying error list so callers can
 * inspect it. Mirrors upstream MJML's `ValidationError`.
 */
export class ValidationError extends Error {
  private readonly errors: MjmlError[];

  constructor(message: string, errors: MjmlError[]) {
    super(message);
    this.name = 'ValidationError';
    this.errors = errors;
  }

  public getErrors(): MjmlError[] {
    return this.errors;
  }

  public getMessages(): string[] {
    return this.errors.map((e) => e.formattedMessage);
  }
}

/**
 * @description Thrown when the MJML document is structurally malformed —
 * either the XML cannot be parsed at all, or it parses but has no `<mjml>`
 * root or no `<mj-body>`. Matches the upstream "Malformed MJML" message.
 */
export class MalformedMjmlError extends Error {
  constructor(
    message = 'Malformed MJML. Check that your structure is correct and enclosed in <mjml> tags.'
  ) {
    super(message);
    this.name = 'MalformedMjmlError';
  }
}

/**
 * @description Thrown when the raw XML string cannot be tokenised at all.
 * Matches the upstream "Parsing failed" message.
 */
export class ParseError extends Error {
  constructor(message = 'Parsing failed. Check your mjml.') {
    super(message);
    this.name = 'ParseError';
  }
}
