import { describe, expect, it } from '@jest/globals';

import { formatDate, formatDuration } from './format';

describe('formatDate', () => {
  it('shows day/month/year in UTC', () => {
    expect(formatDate('2026-12-16T10:12:00Z')).toBe('16/12/2026');
    expect(formatDate('2016-03-01T23:30:00Z')).toBe('1/3/2016');
  });
});

describe('formatDuration', () => {
  it('shows minutes and seconds', () => {
    expect(formatDuration(1_830_000)).toBe('30:30');
    expect(formatDuration(65_000)).toBe('01:05');
  });

  it('adds the hours when there are any', () => {
    expect(formatDuration(3_723_000)).toBe('1:02:03');
  });
});
