import { Env } from '../types';
import { gasGet } from './gasClient';

const GEMINI_CACHE_KEY = 'cache:admin_config:gemini_key';

/**
 * Mengambil GEMINI_API_KEY secara dinamis dari Google Sheets tab Admin_Config
 * (di-cache di KV 10 menit), atau fallback ke Cloudflare Secret GEMINI_API_KEY.
 */
export async function resolveGeminiApiKey(env: Env): Promise<string> {
  const cached = await env.SERAWUNG_KV.get(GEMINI_CACHE_KEY);
  if (cached) return cached;

  try {
    const cfgRes = await gasGet<Array<{ config_key: string; config_value: string }>>(
      env,
      'get_config'
    );
    if (cfgRes.ok && Array.isArray(cfgRes.data)) {
      const found = cfgRes.data.find((item) => item.config_key === 'GEMINI_API_KEY');
      const val = String(found?.config_value || '').trim();
      if (val) {
        await env.SERAWUNG_KV.put(GEMINI_CACHE_KEY, val, { expirationTtl: 600 });
        return val;
      }
    }
  } catch {
    // Fallback ke env secret
  }

  return env.GEMINI_API_KEY || '';
}

/**
 * Mengonversi ArrayBuffer menjadi string base64 secara aman untuk Worker runtime.
 */
export function arrayBufferToBase64(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  let binary = '';
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunkSize));
  }
  return btoa(binary);
}

/**
 * Transkripsi audio menggunakan Gemini API Free Tier (gemini-2.5-flash)
 * dengan akurasi tinggi untuk Bahasa Indonesia.
 */
export async function transcribeWithGemini(
  apiKey: string,
  base64Audio: string,
  mimeType: string
): Promise<string> {
  try {
    const cleanB64 = base64Audio.includes(',') ? base64Audio.split(',')[1] : base64Audio;
    const cleanMime = mimeType.split(';')[0] || 'audio/webm';

    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(apiKey)}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [
            {
              parts: [
                {
                  text: 'Transkripsikan rekaman suara ini dalam Bahasa Indonesia secara akurat apa adanya (termasuk istilah komunitas seperti Serawung Roso atau Toporoso). Jika tidak ada suara manusia yang jelas, balas dengan string kosong.',
                },
                {
                  inlineData: {
                    mimeType: cleanMime,
                    data: cleanB64,
                  },
                },
              ],
            },
          ],
        }),
      }
    );

    if (!res.ok) return '';
    const json = (await res.json()) as {
      candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
    };
    return json.candidates?.[0]?.content?.parts?.[0]?.text?.trim() || '';
  } catch {
    return '';
  }
}
