'use client';

import { useEffect, useRef, useState } from 'react';
import { Mic, Square, Trash2 } from 'lucide-react';

interface VoiceRecorderWaveformProps {
  maxSeconds?: number;
  onSave: (audioBase64: string, durationSeconds: number) => void;
}

export function VoiceRecorderWaveform({
  maxSeconds = 120,
  onSave,
}: VoiceRecorderWaveformProps) {
  const [recording, setRecording] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [audioUrl, setAudioUrl] = useState('');
  const [error, setError] = useState('');

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const rafRef = useRef<number>(0);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const durationRef = useRef<number>(0);

  useEffect(() => {
    return () => {
      stopCleanup();
    };
  }, []);

  function stopCleanup() {
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    if (timerRef.current) clearInterval(timerRef.current);
    streamRef.current?.getTracks().forEach((t) => t.stop());
    audioCtxRef.current?.close().catch(() => {});
  }

  function drawWaveform(analyser: AnalyserNode) {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const bufferLength = analyser.frequencyBinCount;
    const dataArray = new Uint8Array(bufferLength);

    const render = () => {
      analyser.getByteTimeDomainData(dataArray);
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      ctx.lineWidth = 2.5;
      ctx.strokeStyle = '#34d399';
      ctx.beginPath();

      const sliceWidth = canvas.width / bufferLength;
      let x = 0;

      for (let i = 0; i < bufferLength; i++) {
        const v = dataArray[i] / 128.0;
        const y = (v * canvas.height) / 2;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
        x += sliceWidth;
      }

      ctx.lineTo(canvas.width, canvas.height / 2);
      ctx.stroke();
      rafRef.current = requestAnimationFrame(render);
    };

    render();
  }

  async function startRecording() {
    setError('');
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;

      const audioCtx = new AudioContext();
      audioCtxRef.current = audioCtx;
      const source = audioCtx.createMediaStreamSource(stream);
      const analyser = audioCtx.createAnalyser();
      analyser.fftSize = 1024;
      source.connect(analyser);
      drawWaveform(analyser);

      const mimeType = MediaRecorder.isTypeSupported('audio/webm;codecs=opus')
        ? 'audio/webm;codecs=opus'
        : 'audio/webm';

      const recorder = new MediaRecorder(stream, { mimeType });
      mediaRecorderRef.current = recorder;
      chunksRef.current = [];
      durationRef.current = 0;
      setSeconds(0);

      recorder.ondataavailable = (ev) => {
        if (ev.data.size > 0) chunksRef.current.push(ev.data);
      };

      recorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: mimeType });
        const url = URL.createObjectURL(blob);
        setAudioUrl(url);

        const reader = new FileReader();
        reader.onloadend = () => {
          onSave(String(reader.result || ''), durationRef.current);
        };
        reader.readAsDataURL(blob);
        stopCleanup();
      };

      recorder.start();
      setRecording(true);

      timerRef.current = setInterval(() => {
        durationRef.current += 1;
        setSeconds(durationRef.current);
        if (durationRef.current >= maxSeconds) {
          stopRecording();
        }
      }, 1000);
    } catch {
      setError('Izin mikrofon ditolak atau perangkat tidak mendukung perekaman suara.');
    }
  }

  function stopRecording() {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
    }
    setRecording(false);
  }

  function resetRecording() {
    setAudioUrl('');
    setSeconds(0);
    durationRef.current = 0;
    onSave('', 0);
  }

  const mm = String(Math.floor(seconds / 60)).padStart(2, '0');
  const ss = String(seconds % 60).padStart(2, '0');

  return (
    <div className="space-y-3 rounded-2xl border border-white/15 bg-white/5 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-300">
          <Mic className="h-4 w-4" aria-hidden="true" />
          Rekam Suara (Maks. 2 Menit • Auto-Transcribe)
        </span>
        <span className="font-mono text-xs font-bold text-slate-200">
          {mm}:{ss} / 02:00
        </span>
      </div>

      <canvas
        ref={canvasRef}
        width={600}
        height={80}
        className="h-20 w-full rounded-xl border border-white/10 bg-slate-900"
      />

      {error && <p className="text-xs text-rose-300">{error}</p>}

      <div className="flex flex-wrap items-center gap-3">
        {!recording && !audioUrl && (
          <button
            type="button"
            onClick={startRecording}
            className="inline-flex items-center gap-2 rounded-xl bg-emerald-400 px-4 py-2 text-xs font-bold text-slate-950 hover:bg-emerald-300"
          >
            <Mic className="h-4 w-4" aria-hidden="true" />
            <span>Mulai Rekam</span>
          </button>
        )}

        {recording && (
          <button
            type="button"
            onClick={stopRecording}
            className="inline-flex items-center gap-2 rounded-xl bg-rose-500 px-4 py-2 text-xs font-bold text-white animate-pulse"
          >
            <Square className="h-4 w-4" aria-hidden="true" />
            <span>Hentikan Rekaman</span>
          </button>
        )}

        {audioUrl && (
          <div className="flex w-full flex-wrap items-center gap-3">
            <audio src={audioUrl} controls className="h-9 flex-1" />
            <button
              type="button"
              onClick={resetRecording}
              className="inline-flex items-center gap-1.5 rounded-xl border border-rose-400/30 bg-rose-500/15 px-3 py-2 text-xs font-semibold text-rose-200 hover:bg-rose-500/25"
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Hapus</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
