export interface Env {
  SERAWUNG_KV: KVNamespace;
  AI: Ai;
  ALLOWED_ORIGIN: string;
  JWT_SECRET: string;
  ADMIN_USERNAME: string;
  ADMIN_PASSWORD: string;
  GAS_WEBHOOK_URL: string;
  GAS_SECRET_TOKEN: string;
  GEMINI_API_KEY?: string;
}

export interface GasResponse<T = unknown> {
  ok: boolean;
  data?: T;
  error?: string;
}
