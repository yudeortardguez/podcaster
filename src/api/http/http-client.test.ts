import { describe, expect, it } from '@jest/globals';
import { delay, http, HttpResponse } from 'msw';

import { server } from '@mocks/server';

import { createHttpClient } from './http-client';
import { HttpError } from './http-error';

const ITEMS_URL = 'https://api.example.com/items';

const client = createHttpClient({ timeoutMs: 200, retries: 2, retryDelayMs: 1 });

/** Answers with each response in turn (repeating the last one) and counts the calls. */
function respondInSequence(...responses: (() => Response | Promise<Response>)[]) {
  const calls = { count: 0 };
  server.use(
    http.get(ITEMS_URL, () => {
      const respond = responses[Math.min(calls.count, responses.length - 1)];
      calls.count += 1;
      if (!respond) {
        throw new Error('No response configured');
      }
      return respond();
    }),
  );
  return calls;
}

const neverAnswers = async () => {
  await delay('infinite');
  return HttpResponse.json({});
};

describe('createHttpClient', () => {
  it('returns the parsed JSON body', async () => {
    respondInSequence(() => HttpResponse.json({ ok: true }));

    await expect(client.getJson(ITEMS_URL)).resolves.toEqual({ ok: true });
  });

  it('retries server errors and succeeds when the server recovers', async () => {
    const calls = respondInSequence(
      () => new HttpResponse(null, { status: 503 }),
      () => HttpResponse.json({ ok: true }),
    );

    await expect(client.getJson(ITEMS_URL)).resolves.toEqual({ ok: true });
    expect(calls.count).toBe(2);
  });

  it('gives up after the configured retries', async () => {
    const calls = respondInSequence(() => new HttpResponse(null, { status: 500 }));

    await expect(client.getJson(ITEMS_URL)).rejects.toEqual(new HttpError(ITEMS_URL, 500));
    expect(calls.count).toBe(3);
  });

  it('does not retry client errors', async () => {
    const calls = respondInSequence(() => new HttpResponse(null, { status: 404 }));

    await expect(client.getJson(ITEMS_URL)).rejects.toMatchObject({ status: 404 });
    expect(calls.count).toBe(1);
  });

  it('retries network failures', async () => {
    const calls = respondInSequence(
      () => HttpResponse.error(),
      () => HttpResponse.json({ ok: true }),
    );

    await expect(client.getJson(ITEMS_URL)).resolves.toEqual({ ok: true });
    expect(calls.count).toBe(2);
  });

  it('aborts and retries a request that takes too long', async () => {
    const calls = respondInSequence(neverAnswers);
    const fast = createHttpClient({ timeoutMs: 20, retries: 1, retryDelayMs: 1 });

    await expect(fast.getJson(ITEMS_URL)).rejects.toMatchObject({ name: 'TimeoutError' });
    expect(calls.count).toBe(2);
  });

  it('stops when the caller cancels, without retrying', async () => {
    const calls = respondInSequence(neverAnswers);
    const controller = new AbortController();

    const request = client.getJson(ITEMS_URL, { signal: controller.signal });
    controller.abort();

    await expect(request).rejects.toMatchObject({ name: 'AbortError' });
    expect(calls.count).toBeLessThanOrEqual(1);
  });

  it('does not retry a body that is not JSON', async () => {
    const calls = respondInSequence(() => HttpResponse.text('<html>'));

    await expect(client.getJson(ITEMS_URL)).rejects.toMatchObject({ name: 'SyntaxError' });
    expect(calls.count).toBe(1);
  });
});
