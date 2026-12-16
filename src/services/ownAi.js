// "Minha chave de IA": the student's own API key talks straight from this browser to the
// provider they chose. The key never goes to the Future Academy server, to sync or to backups.

export const OWN_AI_PROVIDERS = [
  { value: 'openai', short: 'ChatGPT', subscription: 'ChatGPT Plus', model: 'gpt-5-mini', keyHint: 'sk-…', keysUrl: 'https://platform.openai.com/api-keys' },
  { value: 'anthropic', short: 'Claude', subscription: 'Claude Pro', model: 'claude-haiku-5-5', keyHint: 'sk-ant-…', keysUrl: 'https://console.anthropic.com/settings/keys' },
  { value: 'gemini', short: 'Gemini', tip: 'O Google oferece uma chave gratuita, com limite de uso.', model: 'gemini-flash-latest', keyHint: 'AIza…', keysUrl: 'https://aistudio.google.com/app/apikey' },
  { value: 'openrouter', short: 'OpenRouter', tip: 'Uma chave para vários modelos.', model: 'openrouter/auto', keyHint: 'sk-or-…', keysUrl: 'https://openrouter.ai/keys' },
  { value: 'groq', short: 'Groq', tip: 'Tem plano gratuito, com limite de uso.', model: 'llama-3.3-70b-versatile', keyHint: 'gsk_…', keysUrl: 'https://console.groq.com/keys' }
];

/** Keeps the chosen model if the key offers it, else a sensible light one from the list. */
export function pickModel(provider, models, current) {
  if (!models.length) return current || providerInfo(provider).model;
  if (models.includes(current)) return current;
  const fallback = providerInfo(provider).model;
  if (models.includes(fallback)) return fallback;
  const light = { openai: /mini/, anthropic: /haiku/, gemini: /flash/ }[provider];
  return (light && models.filter(m => light.test(m)).sort().at(-1)) || models[0];
}

const OPENAI_COMPATIBLE = {
  openai: 'https://api.openai.com/v1',
  openrouter: 'https://openrouter.ai/api/v1',
  groq: 'https://api.groq.com/openai/v1'
};

export const providerInfo = id => OWN_AI_PROVIDERS.find(p => p.value === id) || OWN_AI_PROVIDERS[0];

const STORAGE_PREFIX = 'fa-own-ai:';
const storageKey = uid => `${STORAGE_PREFIX}${uid || 'anon'}`;

export function loadOwnAiSettings(uid) {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey(uid)) || 'null');
    if (saved && typeof saved.apiKey === 'string' && providerInfo(saved.provider).value === saved.provider) {
      return { provider: saved.provider, model: String(saved.model || providerInfo(saved.provider).model), apiKey: saved.apiKey, remember: true };
    }
  } catch { /* corrupted entry: ignore */ }
  return null;
}

export function saveOwnAiSettings(uid, { provider, model, apiKey, remember }) {
  try {
    if (remember && apiKey) localStorage.setItem(storageKey(uid), JSON.stringify({ provider, model, apiKey }));
    else localStorage.removeItem(storageKey(uid));
  } catch { /* storage full or blocked: key stays only in memory */ }
}

export function forgetAllOwnAiKeys() {
  try { Object.keys(localStorage).filter(k => k.startsWith(STORAGE_PREFIX)).forEach(k => localStorage.removeItem(k)); } catch { /* ignore */ }
}

function friendlyError(status, detail) {
  if (status === 401 || status === 403) return 'A chave foi recusada pelo provedor. Confira se ela está correta e ativa.';
  if (status === 404) return 'O provedor não encontrou esse modelo. Escolha outro em Modelo.';
  if (status === 429) return 'O provedor recusou por limite de uso ou falta de crédito na sua conta. Confira seu saldo no site do provedor.';
  return `O provedor de IA respondeu com erro${detail ? `: ${String(detail).slice(0, 200)}` : '.'}`;
}

async function request(url, options) {
  let response;
  try {
    response = await fetch(url, { ...options, cache: 'no-store', credentials: 'omit', referrerPolicy: 'no-referrer' });
  } catch (error) {
    if (error.name === 'AbortError' || error.name === 'TimeoutError') throw error;
    throw new Error('Não foi possível falar com o provedor de IA. Verifique sua conexão.');
  }
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(friendlyError(response.status, data?.error?.message || data?.error));
  return data;
}

/** Sends a chat (system/user/assistant messages) and returns the answer text. */
export async function askOwnAi({ provider, model, apiKey, messages, signal }) {
  const key = String(apiKey || '').trim();
  if (!key) throw new Error('Cole sua chave de API para usar sua própria IA.');
  const chosen = String(model || providerInfo(provider).model).trim();
  const timeout = AbortSignal.timeout(90000);
  const combined = signal && AbortSignal.any ? AbortSignal.any([signal, timeout]) : (signal || timeout);
  const system = messages.filter(m => m.role === 'system').map(m => m.content).join('\n\n');
  const turns = messages.filter(m => m.role !== 'system' && m.content);

  if (provider === 'anthropic') {
    const data = await request('https://api.anthropic.com/v1/messages', {
      method: 'POST', signal: combined,
      headers: { 'Content-Type': 'application/json', 'x-api-key': key, 'anthropic-version': '2023-06-01', 'anthropic-dangerous-direct-browser-access': 'true' },
      body: JSON.stringify({ model: chosen, max_tokens: 1024, system, messages: turns.map(m => ({ role: m.role, content: m.content })) })
    });
    return (data.content || []).filter(b => b.type === 'text').map(b => b.text).join('\n').trim();
  }

  if (provider === 'gemini') {
    const data = await request(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(chosen)}:generateContent`, {
      method: 'POST', signal: combined,
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
      body: JSON.stringify({
        ...(system ? { systemInstruction: { parts: [{ text: system }] } } : {}),
        contents: turns.map(m => ({ role: m.role === 'assistant' ? 'model' : 'user', parts: [{ text: m.content }] })),
        generationConfig: { maxOutputTokens: 1024, temperature: 0.5 }
      })
    });
    return (data.candidates?.[0]?.content?.parts || []).map(p => p.text || '').join('').trim();
  }

  const base = OPENAI_COMPATIBLE[provider];
  if (!base) throw new Error('Provedor de IA desconhecido.');
  const data = await request(`${base}/chat/completions`, {
    method: 'POST', signal: combined,
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${key}`, ...(provider === 'openrouter' ? { 'X-Title': 'Future Academy' } : {}) },
    body: JSON.stringify({ model: chosen, messages: [...(system ? [{ role: 'system', content: system }] : []), ...turns.map(m => ({ role: m.role, content: m.content }))] })
  });
  const content = data.choices?.[0]?.message?.content;
  return (Array.isArray(content) ? content.map(c => c.text || '').join('') : String(content || '')).trim();
}

/** Lists the chat models the key can use, to pick one without guessing names. */
export async function listOwnAiModels({ provider, apiKey }) {
  const key = String(apiKey || '').trim();
  if (!key) throw new Error('Cole sua chave de API primeiro.');
  const signal = AbortSignal.timeout(20000);
  if (provider === 'anthropic') {
    const data = await request('https://api.anthropic.com/v1/models?limit=100', { signal, headers: { 'x-api-key': key, 'anthropic-version': '2023-06-01', 'anthropic-dangerous-direct-browser-access': 'true' } });
    return (data.data || []).map(m => m.id);
  }
  if (provider === 'gemini') {
    const data = await request('https://generativelanguage.googleapis.com/v1beta/models?pageSize=200', { signal, headers: { 'x-goog-api-key': key } });
    return (data.models || []).filter(m => (m.supportedGenerationMethods || []).includes('generateContent')).map(m => String(m.name).replace(/^models\//, ''));
  }
  const base = OPENAI_COMPATIBLE[provider];
  const data = await request(`${base}/models`, { signal, headers: { Authorization: `Bearer ${key}` } });
  const ids = (data.data || []).map(m => m.id);
  return provider === 'openai' ? ids.filter(id => /^(gpt|o\d|chatgpt)/.test(id) && !/(audio|realtime|transcribe|tts|image|search|embedding)/.test(id)).sort() : ids.sort();
}
