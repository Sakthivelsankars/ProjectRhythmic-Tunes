function normalizeBaseUrl(baseUrl) {
  const raw = String(baseUrl || 'https://api.openai.com/v1').trim();
  return raw.endsWith('/') ? raw.slice(0, -1) : raw;
}

export async function chatCompletions({
  baseUrl,
  apiKey,
  model,
  messages,
  temperature = 0.2,
}) {
  const url = `${normalizeBaseUrl(baseUrl)}/chat/completions`;

  const res = await fetch(url, {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      ...(apiKey ? { authorization: `Bearer ${apiKey}` } : {}),
    },
    body: JSON.stringify({
      model,
      messages,
      temperature,
    }),
  });

  if (!res.ok) {
    const text = await res.text().catch(() => '');
    throw new Error(`LLM request failed (${res.status}): ${text || res.statusText}`);
  }

  const data = await res.json();
  const content = data?.choices?.[0]?.message?.content;
  if (!content) throw new Error('LLM response missing message content');
  return content;
}

