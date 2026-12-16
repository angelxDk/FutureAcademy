import { it, expect, vi, afterEach, beforeEach } from 'vitest';
import { askOwnAi, listOwnAiModels, pickModel, saveOwnAiSettings, loadOwnAiSettings, forgetAllOwnAiKeys } from '../src/services/ownAi';
afterEach(() => vi.unstubAllGlobals());
const ok = data => ({ ok: true, status: 200, json: async () => data });
const messages = [{ role: 'system', content: 'Seja tutor.' }, { role: 'user', content: 'Explique' }];
beforeEach(() => { const store = {}; vi.stubGlobal('localStorage', { getItem: k => store[k] ?? null, setItem: (k, v) => { store[k] = String(v); }, removeItem: k => { delete store[k]; }, key: () => null, get length() { return Object.keys(store).length; } }); Object.defineProperty(globalThis.localStorage, 'keys', { value: () => Object.keys(store) }); });

it('sends OpenAI-compatible chats straight to the provider with the student key', async () => {
  const fetch = vi.fn(async () => ok({ choices: [{ message: { content: 'Resposta' } }] })); vi.stubGlobal('fetch', fetch);
  expect(await askOwnAi({ provider: 'openai', model: 'm', apiKey: ' sk-1 ', messages })).toBe('Resposta');
  const [url, options] = fetch.mock.calls[0];
  expect(url).toBe('https://api.openai.com/v1/chat/completions');
  expect(options.headers.Authorization).toBe('Bearer sk-1');
  expect(options.credentials).toBe('omit');
  expect(JSON.parse(options.body).messages[0]).toEqual({ role: 'system', content: 'Seja tutor.' });
});
it('uses the Anthropic and Gemini formats', async () => {
  const fetch = vi.fn(async () => ok({ content: [{ type: 'text', text: 'Oi' }] })); vi.stubGlobal('fetch', fetch);
  expect(await askOwnAi({ provider: 'anthropic', model: 'c', apiKey: 'k', messages })).toBe('Oi');
  expect(fetch.mock.calls[0][1].headers['x-api-key']).toBe('k');
  expect(JSON.parse(fetch.mock.calls[0][1].body).system).toBe('Seja tutor.');
  fetch.mockResolvedValue(ok({ candidates: [{ content: { parts: [{ text: 'Olá' }] } }] }));
  expect(await askOwnAi({ provider: 'gemini', model: 'g', apiKey: 'k', messages })).toBe('Olá');
  expect(fetch.mock.calls[1][0]).toContain('/models/g:generateContent');
  expect(fetch.mock.calls[1][0]).not.toContain('k');
});
it('explains a refused key and never calls without one', async () => {
  const fetch = vi.fn(async () => ({ ok: false, status: 401, json: async () => ({ error: { message: 'bad' } }) })); vi.stubGlobal('fetch', fetch);
  await expect(askOwnAi({ provider: 'groq', apiKey: 'x', messages })).rejects.toThrow('chave foi recusada');
  await expect(askOwnAi({ provider: 'groq', apiKey: '', messages })).rejects.toThrow('Cole sua chave');
  expect(fetch).toHaveBeenCalledTimes(1);
});
it('lists chat models only', async () => {
  vi.stubGlobal('fetch', vi.fn(async () => ok({ data: [{ id: 'gpt-x' }, { id: 'text-embedding-3' }, { id: 'gpt-x-audio' }] })));
  expect(await listOwnAiModels({ provider: 'openai', apiKey: 'k' })).toEqual(['gpt-x']);
});
it('keeps the key on the device only when asked to remember it', () => {
  saveOwnAiSettings('u1', { provider: 'openai', model: 'm', apiKey: 'sk', remember: false });
  expect(loadOwnAiSettings('u1')).toBeNull();
  saveOwnAiSettings('u1', { provider: 'openai', model: 'm', apiKey: 'sk', remember: true });
  expect(loadOwnAiSettings('u1')).toMatchObject({ apiKey: 'sk', remember: true });
  expect(loadOwnAiSettings('u2')).toBeNull();
});
it('picks a light model the key can use', () => {
  expect(pickModel('openai', ['gpt-5', 'gpt-5-mini'], 'x')).toBe('gpt-5-mini');
  expect(pickModel('anthropic', ['claude-opus-9', 'claude-haiku-9'], 'x')).toBe('claude-haiku-9');
  expect(pickModel('gemini', [], 'gemini-flash-latest')).toBe('gemini-flash-latest');
});
