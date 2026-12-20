import { chat, list } from '@forge/llm';

export const run = async () => {
  const started = Date.now();
  try {
    const models = await list();
    const res = await chat({
      model: 'claude-haiku-5-5',
      max_completion_tokens: 60,
      messages: [{ role: 'user', content: 'Reply with the single word: ready' }],
    });
    const body = { ok: true, ms: Date.now() - started, models: models.models.map((m) => m.model), reply: res.choices?.[0]?.message?.content, usage: res.usage };
    console.log('spike-llm', JSON.stringify(body));
    return { statusCode: 200, headers: { 'Content-Type': ['application/json'] }, body: JSON.stringify(body) };
  } catch (err) {
    const body = { ok: false, ms: Date.now() - started, error: String(err), context: err?.context?.responseText };
    console.error('spike-llm failed', JSON.stringify(body));
    return { statusCode: 500, headers: { 'Content-Type': ['application/json'] }, body: JSON.stringify(body) };
  }
};
