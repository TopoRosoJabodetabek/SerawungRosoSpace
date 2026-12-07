import { Hono } from 'hono';
import { Env } from '../types';
import { gasPost } from '../services/gasClient';
import { resolveGeminiApiKey, transcribeWithGemini } from '../services/geminiTranscribe';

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

  // Prioritaskan Gemini Free Tier (dari GSheet Admin_Config atau Secret), fallback ke Workers AI Whisper
  if (body.voice_audio_base64 && !member.transkrip_audio) {
    const geminiKey = await resolveGeminiApiKey(c.env);
    if (geminiKey) {
      member.transkrip_audio = await transcribeWithGemini(
        geminiKey,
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
