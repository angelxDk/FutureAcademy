import { it, expect, vi } from 'vitest';
const { signInWithOAuth } = vi.hoisted(() => ({ signInWithOAuth: vi.fn() }));
vi.mock('../src/services/supabase', () => ({ supabase: null, requireSupabase: () => ({ auth: { signInWithOAuth } }) }));
import { signInWithPopup } from '../src/auth';
import { readOAuthRedirectError, oauthErrorMessage } from '../src/utils/oauthRedirect';
it('starts google login and returns to the current origin', async () => {
  signInWithOAuth.mockResolvedValue({ error: null });
  await expect(signInWithPopup(null, 'google')).resolves.toEqual({ redirected: true });
  expect(signInWithOAuth).toHaveBeenLastCalledWith({ provider: 'google', options: {
    redirectTo: `${window.location.origin}/`
  } });
});
it('starts facebook login asking for the e-mail explicitly', async () => {
  signInWithOAuth.mockResolvedValue({ error: null });
  await expect(signInWithPopup(null, 'facebook')).resolves.toEqual({ redirected: true });
  expect(signInWithOAuth).toHaveBeenLastCalledWith({ provider: 'facebook', options: {
    redirectTo: `${window.location.origin}/`, scopes: 'email public_profile'
  } });
});
it('propagates provider errors instead of reporting a successful redirect', async () => {
  signInWithOAuth.mockResolvedValue({ error: new Error('Provider unavailable') });
  await expect(signInWithPopup(null, 'google')).rejects.toThrow('Provider unavailable');
});
it('reads, translates and removes an OAuth error returned in the query string', () => {
  window.history.replaceState(null, '', '/?error=access_denied&error_code=x&error_description=User+denied&tab=1');
  expect(readOAuthRedirectError()).toMatchObject({ error: 'access_denied', message: expect.stringContaining('Login cancelado') });
  expect(window.location.search).toBe('?tab=1');
  expect(readOAuthRedirectError()).toBeNull();
});
it('reads an OAuth error returned in the hash', () => {
  window.history.replaceState(null, '', '/#error=server_error&error_description=Error+getting+user+email+from+external+provider');
  expect(readOAuthRedirectError()?.message).toContain('e-mail');
  expect(window.location.hash).toBe('');
});
it('falls back to a generic message for unknown OAuth errors', () => {
  expect(oauthErrorMessage('server_error', 'Unable to exchange external code')).toContain('Não foi possível entrar');
});
