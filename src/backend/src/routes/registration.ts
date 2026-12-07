import { Hono } from 'hono';
import { Env } from '../types';
import { gasPost } from '../services/gasClient';

const registration = new Hono<{ Bindings: Env }>();

function decodeBase64ToUint8Array(base64Str: string): Uint8Array {
  const clean = base64Str.includes(',') ? base64Str.split(',')[1] : base64Str;
  const binary = atob(clean);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

/**
 * Transkripsi audio menggunakan Gemini API Free Tier (gemini-2.5-flash)
 * jika GEMINI_API_KEY tersedia (sangat akurat untuk Bahasa Indonesia).
 */
async function transcribeWithGemini(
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

/**
 * Fallback transkripsi audio menggunakan Cloudflare Workers AI (@cf/openai/whisper).
 */
async function transcribeAudioWithAI(ai: Ai, base64Audio: string): Promise<string> {
  try {
    const audioBytes = decodeBase64ToUint8Array(base64Audio);
    const result = await ai.run('@cf/openai/whisper', {
      audio: [...audioBytes],
    });
    return (result as { text?: string })?.text?.trim() || '';
  } catch {
    return '';
  }
}

registration.post('/join', async (c) => {
  const body = await c.req.json<{
    member?: Record<string, unknown>;
    doodle_kesan_base64?: string;
    doodle_tujuan_base64?: string;
    voice_audio_base64?: string;
    voice_mime_type?: string;
  }>();

  const member = body.member || {};
  if (!member.nama_lengkap || !member.no_whatsapp) {
    return c.json({ ok: false, error: 'Nama lengkap dan nomor WhatsApp wajib diisi' }, 400);
  }

  // Prioritaskan Gemini Free Tier jika GEMINI_API_KEY diset, fallback ke Workers AI Whisper
  if (body.voice_audio_base64 && !member.transkrip_audio) {
    if (c.env.GEMINI_API_KEY) {
      member.transkrip_audio = await transcribeWithGemini(
        c.env.GEMINI_API_KEY,
        body.voice_audio_base64,
        body.voice_mime_type || 'audio/webm'
      );
    }
    if (!member.transkrip_audio) {
      member.transkrip_audio = await transcribeAudioWithAI(c.env.AI, body.voice_audio_base64);
    }
  }

  const res = await gasPost(c.env, 'register_member', {
    ...body,
    member,
  });

  if (!res.ok) {
    return c.json({ ok: false, error: res.error || 'Gagal menyimpan pendaftaran' }, 502);
  }

  return c.json({
    ok: true,
    data: {
      ...(res.data as Record<string, unknown>),
      transkrip_audio: member.transkrip_audio || '',
    },
  });
});

export default registration;
