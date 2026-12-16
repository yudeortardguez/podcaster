import type { RequestHandler } from 'msw';

/**
 * Default API handlers shared by tests and the mock mode.
 * Each feature adds its own handlers here as it is built.
 */
export const handlers: RequestHandler[] = [];
