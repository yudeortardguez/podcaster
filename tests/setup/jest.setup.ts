import '@testing-library/jest-dom/jest-globals';

import { afterAll, afterEach, beforeAll } from '@jest/globals';
import { cleanup } from '@testing-library/react';

import { server } from '@mocks/server';

// Any request without a handler fails the test, so nothing reaches the real network.
beforeAll(() => {
  server.listen({ onUnhandledRequest: 'error' });
});

afterEach(() => {
  server.resetHandlers();
  // eslint-disable-next-line no-restricted-globals -- every test starts with an empty cache
  localStorage.clear();
  cleanup();
});

afterAll(() => {
  server.close();
});
