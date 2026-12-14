// Supabase returns OAuth failures (cancelled consent, missing e-mail, provider
// misconfiguration) as ?error=...&error_description=... or in the URL hash.
// Read them once, translate them and remove them from the address bar.
const OAUTH_KEYS = ['error', 'error_code', 'error_description'];

export function oauthErrorMessage(error, description = '') {
  const text = `${error} ${description}`.toLowerCase();
  if (text.includes('email')) return 'Não recebemos seu e-mail do Google/Facebook. Permita o acesso ao e-mail ou entre com e-mail e senha.';
  if (error === 'access_denied') return 'Login cancelado. Tente novamente quando quiser.';
  return 'Não foi possível entrar com essa conta agora. Tente novamente ou use e-mail e senha.';
}

export function readOAuthRedirectError(win = typeof window === 'undefined' ? null : window) {
  if (!win) return null;
  const url = new URL(win.location.href);
  const hash = new URLSearchParams(url.hash.replace(/^#/, ''));
  const source = url.searchParams.has('error') ? url.searchParams : hash.has('error') ? hash : null;
  if (!source) return null;
  const error = source.get('error') || '';
  const description = source.get('error_description') || '';
  for (const key of OAUTH_KEYS) { url.searchParams.delete(key); hash.delete(key); }
  url.hash = hash.toString();
  win.history.replaceState(win.history.state, '', url.pathname + url.search + url.hash);
  return { error, description, message: oauthErrorMessage(error, description) };
}
