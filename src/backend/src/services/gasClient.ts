import { Env, GasResponse } from '../types';

/**
 * Mengirim request GET ke Google Apps Script Engine dengan secret token.
 */
export async function gasGet<T = unknown>(
  env: Env,
  action: string,
  extraParams: Record<string, string> = {}
): Promise<GasResponse<T>> {
  const url = new URL(env.GAS_WEBHOOK_URL);
  url.searchParams.set('action', action);
  url.searchParams.set('secret', env.GAS_SECRET_TOKEN);

  for (const [k, v] of Object.entries(extraParams)) {
    url.searchParams.set(k, v);
  }

  const res = await fetch(url.toString(), { method: 'GET' });
  if (!res.ok) {
    return { ok: false, error: `GAS HTTP ${res.status}` };
  }
  return (await res.json()) as GasResponse<T>;
}

/**
 * Mengirim request POST ke Google Apps Script Engine dengan secret token di body.
 */
export async function gasPost<T = unknown>(
  env: Env,
  action: string,
  payload: Record<string, unknown> = {}
): Promise<GasResponse<T>> {
  const res = await fetch(env.GAS_WEBHOOK_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      action,
      secret: env.GAS_SECRET_TOKEN,
      ...payload,
    }),
  });

  if (!res.ok) {
    return { ok: false, error: `GAS HTTP ${res.status}` };
  }
  return (await res.json()) as GasResponse<T>;
}
