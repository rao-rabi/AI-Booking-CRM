import { afterEach, describe, expect, it, vi } from 'vitest';

import { AiUnavailable, callModel, type ModelCall } from './model-client';

const call: ModelCall = {
  system: 'Extract.',
  prompt: 'Hello',
  tool: { name: 'record', description: 'Record it', schema: { type: 'object' } },
  maxTokens: 150,
};

function reply(args: string) {
  return Response.json({
    choices: [{ message: { tool_calls: [{ function: { name: 'record', arguments: args } }] } }],
    usage: { prompt_tokens: 120, completion_tokens: 30 },
  });
}

afterEach(() => vi.unstubAllGlobals());

describe('callModel', () => {
  it('returns the forced function’s arguments and the token counts', async () => {
    const fetchMock = vi.fn<(url: string, init: RequestInit) => Promise<Response>>(async () =>
      reply('{"intent":"book"}'),
    );
    vi.stubGlobal('fetch', fetchMock);

    await expect(
      callModel(call, {
        apiKey: 'test-key',
        model: 'small-model',
        baseUrl: 'https://ai.example/v1/',
      }),
    ).resolves.toEqual({
      model: 'small-model',
      input: { intent: 'book' },
      inputTokens: 120,
      outputTokens: 30,
    });
    expect(fetchMock.mock.calls[0]?.[0]).toBe('https://ai.example/v1/chat/completions');
    const sent = JSON.parse(String(fetchMock.mock.calls[0]?.[1].body));
    expect(sent.tool_choice).toEqual({ type: 'function', function: { name: 'record' } });
    expect(sent.max_completion_tokens).toBe(150);
  });

  it('hands back nothing usable when the arguments are not JSON', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => reply('{not json')),
    );

    await expect(callModel(call, { apiKey: 'test-key' })).resolves.toMatchObject({
      input: undefined,
    });
  });

  it('is unavailable without a key, and never calls out', async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal('fetch', fetchMock);

    await expect(callModel(call, { apiKey: '' })).rejects.toBeInstanceOf(AiUnavailable);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('is unavailable when the service refuses', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => new Response('busy', { status: 429 })),
    );

    await expect(callModel(call, { apiKey: 'test-key' })).rejects.toBeInstanceOf(AiUnavailable);
  });

  it('is unavailable when the service cannot be reached or times out', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => {
        throw new DOMException('The operation timed out.', 'TimeoutError');
      }),
    );

    await expect(callModel(call, { apiKey: 'test-key' })).rejects.toBeInstanceOf(AiUnavailable);
  });
});
