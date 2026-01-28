import test from 'node:test';
import assert from 'node:assert/strict';

import { chatCompletions } from '../src/llm.js';

test('llm client returns content from OpenAI-compatible response', async () => {
  const originalFetch = globalThis.fetch;
  globalThis.fetch = async () => ({
    ok: true,
    async json() {
      return { choices: [{ message: { content: 'hello' } }] };
    },
  });

  try {
    const out = await chatCompletions({
      baseUrl: 'http://example.com/v1',
      apiKey: 'x',
      model: 'test',
      messages: [{ role: 'user', content: 'hi' }],
    });
    assert.equal(out, 'hello');
  } finally {
    globalThis.fetch = originalFetch;
  }
});

