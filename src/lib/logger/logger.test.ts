import { describe, expect, it, jest } from '@jest/globals';

import { logger } from './logger';

describe('logger', () => {
  it('sends errors to console.error with the error object', () => {
    const consoleError = jest.spyOn(console, 'error').mockImplementation(() => undefined);
    const error = new Error('boom');

    logger.error('Request failed', error);

    expect(consoleError).toHaveBeenCalledWith('Request failed', error);
  });
});
