import { describe, expect, it } from '@jest/globals';

import { toSafeHtml } from './safe-html';

describe('toSafeHtml', () => {
  it('keeps formatting and links', () => {
    const html = '<p>Sponsored by <a href="https://example.com">Example</a> and <b>more</b></p>';

    expect(toSafeHtml(html)).toBe(html);
  });

  it('removes scripts and event handlers', () => {
    expect(toSafeHtml('<p>Hi<script>alert(1)</script></p><img src="x" onerror="alert(1)">')).toBe(
      '<p>Hi</p><img src="x">',
    );
  });
});
