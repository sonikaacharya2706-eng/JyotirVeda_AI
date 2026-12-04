/**
 * Audio Narration Engine for Vedic Panchanga
 * Instant-start multilingual human-like Gemini 3.8 Neural TTS (/api/gemini/tts)
 * with synchronous Web Audio API gesture unlocking, background prefetching,
 * sentence-chunked parallel streaming, and natural SpeechSynthesis fallback.
 */

import { getClientTimeContext } from './timeOfDayGreeting';

export const VOICE_SAMPLE_ASSETS: Record<'sa' | 'ml' | 'kn' | 'te' | 'hi' | 'ta' | 'en', string> = {
  sa: '/assets/voice-samples/sent_10_87b7c87d.wav',
  ml: '/assets/voice-samples/mlf_01130_00265871390_e5ba1e1d.wav',
  kn: '/assets/voice-samples/knf_09696_02117259523_51556912.wav',
  te: '/assets/voice-samples/tef_09935_01765757183_a17010c5.wav',
  hi: '/assets/voice-samples/sent_10_87b7c87d.wav',
  ta: '/assets/voice-samples/mlf_01130_00265871390_e5ba1e1d.wav',
  en: '/assets/voice-samples/knf_09696_02117259523_51556912.wav',
};

interface SpeakOptions {
  rate?: number;
  pitch?: number;
  lang?: string; // 'kn-IN', 'ml-IN', 'sa-IN', 'te-IN', 'hi-IN', 'ta-IN', 'en-IN'
  withTanpura?: boolean;
  withOmSound?: boolean; // Gentle, very mild Om resonance during narration (default: true)
  onStart?: () => void;
  onLoadingChange?: (isLoading: boolean) => void;
  onEnd?: () => void;
  onError?: () => void;
}

interface TtsAudioPayload {
  audioBase64: string;
  mimeType: string;
}

class AudioNarrationService {
  private audioCtx: AudioContext | null = null;
  private tanpuraNodes: {
    oscillators: OscillatorNode[];
    gainNode: GainNode;
    sessionId: number;
  } | null = null;
  private tanpuraSessionId = 0;
  private omNodes: {
    oscillators: OscillatorNode[];
    gainNode: GainNode;
    filterNode: BiquadFilterNode;
  } | null = null;
  private isOmActive = false;
  private currentSourceNode: AudioBufferSourceNode | null = null;
  private activeStreamNodes: AudioBufferSourceNode[] = [];
  private activeStreamAbort: AbortController | null = null;
  private currentAudioEl: HTMLAudioElement | null = null;
  private ttsWavCache: Map<string, TtsAudioPayload> = new Map();
  private inFlightTts: Map<string, Promise<TtsAudioPayload | null>> = new Map();
  private playbackToken = 0;
  private isSpeaking = false;
  private isTanpuraActive = false;

  /**
   * Ensures a single persistent AudioContext exists and resumes it synchronously
   * inside a user click gesture so async TTS playback is never blocked by browser autoplay rules.
   */
  private ensureAudioContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    try {
      const AudioContextClass =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioContextClass) return null;

      if (!this.audioCtx || this.audioCtx.state === 'closed') {
        this.audioCtx = new AudioContextClass();
      }
      if (this.audioCtx.state === 'suspended') {
        this.audioCtx.resume().catch(() => {});
      }
      return this.audioCtx;
    } catch {
      return null;
    }
  }

  /**
   * Synchronously unlocks Web Audio inside a user click/tap gesture.
   * Call this at the very start of any Audio/Hear button click handler.
   */
  public unlock(): void {
    const ctx = this.ensureAudioContext();
    if (!ctx) return;
    try {
      if (ctx.state === 'suspended') {
        ctx.resume().catch(() => {});
      }
      // Play a 1-sample silent buffer synchronously to permanently unlock audio output in Chrome/Safari/iframes
      const silentBuffer = ctx.createBuffer(1, 1, 22050);
      const src = ctx.createBufferSource();
      src.buffer = silentBuffer;
      src.connect(ctx.destination);
      src.start(0);
    } catch {
      /* ignore */
    }
  }

  /**
   * Generates a harmonic tanpura acoustic drone using the shared Web Audio API context
   */
  public startTanpuraDrone(masterVolume = 0.045) {
    if (this.isTanpuraActive) return;
    try {
      const ctx = this.ensureAudioContext();
      if (!ctx) return;

      const sessionId = ++this.tanpuraSessionId;
      const baseFreq = 138.59; // C#3
      const frequencies = [
        baseFreq * 1.5, // Pa (Fifth)
        baseFreq * 2.0, // Upper Sa
        baseFreq * 2.01, // Subtle detuned shimmer
        baseFreq, // Kharaj Sa
      ];

      const masterGain = ctx.createGain();
      masterGain.gain.setValueAtTime(0.001, ctx.currentTime);
      masterGain.gain.exponentialRampToValueAtTime(masterVolume, ctx.currentTime + 0.8);
      masterGain.connect(ctx.destination);

      const oscillators: OscillatorNode[] = [];

      frequencies.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const oscGain = ctx.createGain();

        osc.type = idx % 2 === 0 ? 'sine' : 'triangle';
        osc.frequency.setValueAtTime(freq, ctx.currentTime);

        const lfo = ctx.createOscillator();
        const lfoGain = ctx.createGain();
        lfo.frequency.setValueAtTime(0.28 + idx * 0.12, ctx.currentTime);
        lfoGain.gain.setValueAtTime(0.12, ctx.currentTime);
        lfo.connect(lfoGain.gain);
        lfo.start();
        oscillators.push(lfo);

        oscGain.gain.setValueAtTime(0.25, ctx.currentTime);
        osc.connect(oscGain);
        oscGain.connect(masterGain);
        osc.start();
        oscillators.push(osc);
      });

      this.tanpuraNodes = { oscillators, gainNode: masterGain, sessionId };
      this.isTanpuraActive = true;
    } catch (e) {
      console.warn('Tanpura drone audio init issue:', e);
    }
  }

  public stopTanpuraDrone() {
    if (!this.isTanpuraActive || !this.tanpuraNodes) return;
    const nodesToStop = this.tanpuraNodes;
    this.tanpuraNodes = null;
    this.isTanpuraActive = false;

    try {
      if (this.audioCtx && nodesToStop.gainNode) {
        const now = this.audioCtx.currentTime;
        nodesToStop.gainNode.gain.cancelScheduledValues(now);
        nodesToStop.gainNode.gain.setValueAtTime(
          Math.max(0.0001, nodesToStop.gainNode.gain.value),
          now
        );
        nodesToStop.gainNode.gain.exponentialRampToValueAtTime(0.0001, now + 0.35);
      }
      setTimeout(() => {
        nodesToStop.oscillators.forEach((osc) => {
          try {
            osc.stop();
            osc.disconnect();
          } catch {
            /* ignore */
          }
        });
        try {
          nodesToStop.gainNode.disconnect();
        } catch {
          /* ignore */
        }
      }, 400);
    } catch {
      /* ignore */
    }
  }

  /**
   * Generates a gentle, very mild sacred Om resonance (136.1 Hz fundamental + soft harmonics)
   * with slow meditative breathing modulation so narration feels comforting and uplifting.
   */
  public startGentleOmSound(masterVolume = 0.075) {
    if (this.isOmActive) return;
    try {
      const ctx = this.ensureAudioContext();
      if (!ctx) return;

      const now = ctx.currentTime;
      const filterNode = ctx.createBiquadFilter();
      filterNode.type = 'lowpass';
      filterNode.frequency.setValueAtTime(650, now);
      filterNode.Q.setValueAtTime(0.7, now);

      const masterGain = ctx.createGain();
      masterGain.gain.setValueAtTime(0.0001, now);
      masterGain.gain.exponentialRampToValueAtTime(masterVolume, now + 0.7);

      filterNode.connect(masterGain);
      masterGain.connect(ctx.destination);

      const oscillators: OscillatorNode[] = [];
      // Sacred Om (136.1 Hz) + warm audible-yet-mild harmonics for laptop & mobile speakers
      const layers = [
        { freq: 136.1, gain: 0.48 },  // Sacred Om fundamental
        { freq: 204.15, gain: 0.28 }, // Gentle fifth
        { freq: 272.2, gain: 0.22 },  // Soft octave
        { freq: 408.3, gain: 0.08 },  // Mild warm "Ommm" formant overtone
      ];

      // Slow meditative breathing LFO (approx 1 breath every 7 seconds)
      const breathLfo = ctx.createOscillator();
      const breathLfoGain = ctx.createGain();
      breathLfo.type = 'sine';
      breathLfo.frequency.setValueAtTime(0.14, now);
      breathLfoGain.gain.setValueAtTime(masterVolume * 0.22, now);
      breathLfo.connect(breathLfoGain);
      breathLfoGain.connect(masterGain.gain);
      breathLfo.start(now);
      oscillators.push(breathLfo);

      for (const layer of layers) {
        const osc = ctx.createOscillator();
        const oscGain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(layer.freq, now);
        oscGain.gain.setValueAtTime(layer.gain, now);
        osc.connect(oscGain);
        oscGain.connect(filterNode);
        osc.start(now);
        oscillators.push(osc);
      }

      this.omNodes = { oscillators, gainNode: masterGain, filterNode };
      this.isOmActive = true;
    } catch (e) {
      console.warn('Gentle Om sound init issue:', e);
    }
  }

  public stopGentleOmSound() {
    if (!this.isOmActive || !this.omNodes) return;
    const nodesToStop = this.omNodes;
    this.omNodes = null;
    this.isOmActive = false;

    try {
      if (this.audioCtx && nodesToStop.gainNode) {
        const now = this.audioCtx.currentTime;
        nodesToStop.gainNode.gain.cancelScheduledValues(now);
        nodesToStop.gainNode.gain.setValueAtTime(
          Math.max(0.0001, nodesToStop.gainNode.gain.value),
          now
        );
        nodesToStop.gainNode.gain.exponentialRampToValueAtTime(0.0001, now + 0.55);
      }
      setTimeout(() => {
        nodesToStop.oscillators.forEach((osc) => {
          try {
            osc.stop();
            osc.disconnect();
          } catch {
            /* ignore */
          }
        });
        try {
          nodesToStop.filterNode.disconnect();
          nodesToStop.gainNode.disconnect();
        } catch {
          /* ignore */
        }
      }, 600);
    } catch {
      /* ignore */
    }
  }

  /**
   * Formats text for warm, natural voice playback: strips markdown symbols
   * (**, ##, bullet asterisks, raw brackets, links, pipes, URLs) while preserving
   * sentence punctuation and natural pauses.
   */
  public formatForSpeech(text: string): string {
    return String(text || '')
      // Convert explicit <breath> tags into gentle spoken pauses first
      .replace(/<breath>/gi, ', ')
      // Convert markdown links [label](url) -> label
      .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '$1')
      // Strip raw URLs
      .replace(/https?:\/\/\S+/gi, '')
      // Strip markdown headings (e.g., ## Title)
      .replace(/^\s{0,3}#{1,6}\s+/gm, '')
      // Strip bullet markers (*, -, •, numbered lists) at line starts into natural phrasing
      .replace(/^\s*(?:[-*•]+|\d+[.)])\s+/gm, '')
      // Strip bold/italic/code/blockquote/raw bracket characters
      .replace(/\*\*/g, '')
      .replace(/__/g, '')
      .replace(/[\[\]`~<>#*_]/g, '')
      // Convert raw clock ranges like "11:45 AM - 12:33 PM" into smooth spoken phrasing
      .replace(/(\d{1,2}:\d{2}\s*(?:AM|PM))\s*[-–—]\s*(\d{1,2}:\d{2}\s*(?:AM|PM))/gi, '$1 to $2')
      // Convert pipes and line breaks into gentle spoken pauses
      .replace(/\|/g, ', ')
      .replace(/\s*\n+\s*/g, '. ')
      // Clean up redundant punctuation and extra spaces
      .replace(/\.\s*\./g, '.')
      .replace(/,\s*,/g, ',')
      .replace(/\s+([.,!?।॥])/g, '$1')
      .replace(/\s+/g, ' ')
      .trim();
  }

  private cleanForSpeech(text: string): string {
    return this.formatForSpeech(text);
  }

  /**
   * Splits the opening phrase/sentence (<= 120 chars) so the first /api/gemini/tts chunk
   * returns in ~300-500 ms while subsequent chunks fetch in parallel in the background.
   */
  private splitIntoSpeechChunks(text: string): string[] {
    const cleaned = this.cleanForSpeech(text);
    if (!cleaned) return [];
    if (cleaned.length <= 120) return [cleaned];

    const sentences = cleaned
      .split(/(?<=[.!?।॥])\s+/)
      .map((s) => s.trim())
      .filter(Boolean);

    const chunks: string[] = [];
    let firstSentence = sentences[0] || cleaned;
    let remainingStartIdx = 1;

    if (firstSentence.length > 120) {
      // Break long opening sentence on a comma/semicolon/space before 120 chars
      const subSlice = firstSentence.slice(0, 120);
      const breakAt = Math.max(
        subSlice.lastIndexOf(','),
        subSlice.lastIndexOf(';'),
        subSlice.lastIndexOf(':')
      );
      const splitIdx = breakAt >= 36 ? breakAt + 1 : subSlice.lastIndexOf(' ');
      if (splitIdx >= 24) {
        chunks.push(firstSentence.slice(0, splitIdx).trim());
        const leftover = firstSentence.slice(splitIdx).trim();
        if (leftover) {
          sentences[0] = leftover;
          remainingStartIdx = 0;
        }
      } else {
        chunks.push(firstSentence.slice(0, 120).trim());
        sentences[0] = firstSentence.slice(120).trim();
        remainingStartIdx = 0;
      }
    } else {
      chunks.push(firstSentence);
    }

    let buffer = '';
    for (let i = remainingStartIdx; i < sentences.length; i++) {
      const part = sentences[i];
      if (!part) continue;
      const candidate = buffer ? `${buffer} ${part}` : part;
      if (candidate.length <= 650 || !buffer) {
        buffer = candidate;
      } else {
        chunks.push(buffer);
        buffer = part;
      }
    }
    if (buffer) chunks.push(buffer);

    return chunks.filter(Boolean);
  }

  private getCacheKey(shortLang: string, chunk: string): string {
    return `${shortLang}::${chunk}`;
  }

  private async getPersistedTtsAudio(key: string): Promise<TtsAudioPayload | null> {
    if (typeof window === 'undefined' || !('caches' in window)) return null;
    try {
      const cache = await window.caches.open('jyotirveda-tts-audio-v1');
      const reqUrl = `https://jyotirveda.local/tts-cache/${encodeURIComponent(key)}`;
      const res = await cache.match(reqUrl);
      if (!res) return null;
      const data = (await res.json()) as Partial<TtsAudioPayload>;
      if (typeof data?.audioBase64 === 'string' && data.audioBase64) {
        const payload: TtsAudioPayload = {
          audioBase64: data.audioBase64,
          mimeType: typeof data.mimeType === 'string' && data.mimeType ? data.mimeType : 'audio/wav',
        };
        this.ttsWavCache.set(key, payload);
        return payload;
      }
    } catch {
      /* ignore Cache API errors */
    }
    return null;
  }

  private async persistTtsAudio(key: string, payload: TtsAudioPayload): Promise<void> {
    if (typeof window === 'undefined' || !('caches' in window)) return;
    try {
      const cache = await window.caches.open('jyotirveda-tts-audio-v1');
      const reqUrl = `https://jyotirveda.local/tts-cache/${encodeURIComponent(key)}`;
      const response = new Response(JSON.stringify(payload), {
        headers: { 'Content-Type': 'application/json' },
      });
      await cache.put(reqUrl, response);
    } catch {
      /* ignore Cache API quota errors */
    }
  }

  private fetchChunkTts(
    chunk: string,
    shortLang: string,
    timeoutMs = 4000
  ): Promise<TtsAudioPayload | null> {
    const key = this.getCacheKey(shortLang, chunk);
    const cached = this.ttsWavCache.get(key);
    if (cached) return Promise.resolve(cached);

    if (typeof navigator !== 'undefined' && navigator.onLine === false) {
      return this.getPersistedTtsAudio(key);
    }

    const existing = this.inFlightTts.get(key);
    if (existing) return existing;

    const controller = new AbortController();
    const timer = setTimeout(() => {
      try {
        controller.abort();
      } catch {
        /* ignore */
      }
    }, timeoutMs);

    const promise = (async (): Promise<TtsAudioPayload | null> => {
      const persisted = await this.getPersistedTtsAudio(key);
      if (persisted) return persisted;

      try {
        const { timeOfDay, localTimeStr } = getClientTimeContext();
        const res = await fetch('/api/gemini/tts', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            text: chunk,
            language: shortLang,
            timeOfDay,
            localTimeStr,
          }),
          signal: controller.signal,
        });
        const contentType = res.headers.get('content-type') || '';
        if (!res.ok) {
          console.error('[AudioNarration] TTS request failed', {
            status: res.status,
            response: await res.text(),
          });
          return null;
        }
        if (!contentType.toLowerCase().includes('application/json')) {
          console.error('[AudioNarration] TTS returned a non-JSON response', {
            contentType,
          });
          return null;
        }
        const data = await res.json();
        const audioBase64 = typeof data?.audioBase64 === 'string' ? data.audioBase64 : null;
        if (!audioBase64) {
          console.error('[AudioNarration] TTS returned no audio', data?.error || data);
          return null;
        }
        const mimeType = typeof data?.mimeType === 'string' && data.mimeType ? data.mimeType : 'audio/wav';
        const payload: TtsAudioPayload = { audioBase64, mimeType };

        if (this.ttsWavCache.size >= 40) {
          const oldestKey = this.ttsWavCache.keys().next().value;
          if (oldestKey) this.ttsWavCache.delete(oldestKey);
        }
        this.ttsWavCache.set(key, payload);
        void this.persistTtsAudio(key, payload);
        return payload;
      } catch (err: unknown) {
        if (!controller.signal.aborted) {
          console.error('[AudioNarration] TTS request could not reach the server', err);
        }
        return null;
      } finally {
        clearTimeout(timer);
        this.inFlightTts.delete(key);
      }
    })();

    this.inFlightTts.set(key, promise);
    return promise;
  }

  /**
   * Disabled no-op: zero TTS API requests are made until the user explicitly clicks an Audio button.
   */
  public prefetch(_text: string, _lang = 'en-IN'): void {
    // Intentionally disabled to preserve free-tier TTS quota
  }

  private startAmbienceForNarration(options: SpeakOptions): void {
    if (options.withTanpura === true) {
      this.startTanpuraDrone(0.035);
    } else if (options.withOmSound !== false) {
      this.startGentleOmSound(0.06);
    }
  }

  /**
   * Plays an uploaded native human sample clip for a given short language code ('sa' | 'ml' | 'kn' | 'te')
   */
  public playReferenceSample(
    langCode: string,
    callbacks: { onStart?: () => void; onEnd?: () => void; onError?: () => void } = {}
  ): boolean {
    const shortCode = langCode.toLowerCase().slice(0, 2) as keyof typeof VOICE_SAMPLE_ASSETS;
    const assetUrl = VOICE_SAMPLE_ASSETS[shortCode];
    if (!assetUrl) return false;

    this.unlock();
    this.stop();
    const token = ++this.playbackToken;
    const audio = new Audio(assetUrl);
    this.currentAudioEl = audio;
    this.isSpeaking = true;
    callbacks.onStart?.();

    audio.onended = () => {
      if (this.playbackToken !== token) return;
      this.currentAudioEl = null;
      this.isSpeaking = false;
      callbacks.onEnd?.();
    };

    audio.onerror = () => {
      if (this.playbackToken !== token) return;
      this.currentAudioEl = null;
      this.isSpeaking = false;
      callbacks.onError?.();
    };

    audio.play().catch(() => {
      if (this.playbackToken !== token) return;
      this.currentAudioEl = null;
      this.isSpeaking = false;
      callbacks.onError?.();
    });

    return true;
  }

  /**
   * Decodes and plays a base64 audio payload (WAV/MP3/PCM) via the unlocked shared AudioContext,
   * falling back to HTMLAudioElement if Web Audio decoding is unavailable.
   */
  private async playWavBase64Promise(
    base64Audio: string,
    options: SpeakOptions,
    token: number,
    isFirstChunk: boolean,
    mimeType = 'audio/wav'
  ): Promise<boolean> {
    if (this.playbackToken !== token) return false;

    const binary = atob(base64Audio);
    const rawBytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      rawBytes[i] = binary.charCodeAt(i);
    }

    const isMp3Mime = /mpeg|mp3/i.test(mimeType);
    const hasId3OrMp3Sync =
      rawBytes.length >= 3 &&
      ((rawBytes[0] === 0x49 && rawBytes[1] === 0x44 && rawBytes[2] === 0x33) ||
        (rawBytes[0] === 0xff && (rawBytes[1] & 0xe0) === 0xe0));
    const isMp3 = isMp3Mime || hasId3OrMp3Sync;

    // Ensure a 44-byte RIFF/WAV header (24kHz 16-bit mono PCM) only if raw PCM arrived without header
    const hasRiffHeader =
      rawBytes.length >= 12 &&
      rawBytes[0] === 0x52 && // R
      rawBytes[1] === 0x49 && // I
      rawBytes[2] === 0x46 && // F
      rawBytes[3] === 0x46;   // F

    let bytes = rawBytes;
    if (!isMp3 && !hasRiffHeader) {
      const pcmLen = rawBytes.length - (rawBytes.length % 2);
      const wavBytes = new Uint8Array(44 + pcmLen);
      const dv = new DataView(wavBytes.buffer);
      const writeAscii = (offset: number, str: string) => {
        for (let i = 0; i < str.length; i++) wavBytes[offset + i] = str.charCodeAt(i);
      };
      writeAscii(0, 'RIFF');
      dv.setUint32(4, 36 + pcmLen, true);
      writeAscii(8, 'WAVE');
      writeAscii(12, 'fmt ');
      dv.setUint32(16, 16, true);
      dv.setUint16(20, 1, true); // PCM
      dv.setUint16(22, 1, true); // Mono
      dv.setUint32(24, 24000, true); // 24kHz
      dv.setUint32(28, 48000, true); // 24000 * 2
      dv.setUint16(32, 2, true);
      dv.setUint16(34, 16, true);
      writeAscii(36, 'data');
      dv.setUint32(40, pcmLen, true);
      wavBytes.set(rawBytes.subarray(0, pcmLen), 44);
      bytes = wavBytes;
    }

    const effectiveMime = isMp3 ? 'audio/mpeg' : 'audio/wav';

    // Primary path: Web Audio API AudioBufferSourceNode on pre-unlocked AudioContext
    // Always keep playbackRate at native 1.0 so human voice pitch & timbre remain 100% natural
    const ctx = this.ensureAudioContext();
    if (ctx) {
      try {
        if (ctx.state === 'suspended') {
          await ctx.resume();
        }
        let audioBuffer: AudioBuffer;
        try {
          const arrayBuffer = bytes.buffer.slice(
            bytes.byteOffset,
            bytes.byteOffset + bytes.byteLength
          );
          audioBuffer = await ctx.decodeAudioData(arrayBuffer);
        } catch (decodeErr) {
          if (isMp3) {
            throw decodeErr;
          }
          console.error('[AudioNarration] AudioContext.decodeAudioData failed, decoding as 24kHz 16-bit mono PCM:', decodeErr);
          const pcmOffset = hasRiffHeader ? 44 : 0;
          const pcmByteLen = Math.max(0, bytes.length - pcmOffset - ((bytes.length - pcmOffset) % 2));
          const sampleCount = pcmByteLen / 2;
          const floatSamples = new Float32Array(sampleCount);
          const dv = new DataView(bytes.buffer, bytes.byteOffset + pcmOffset, pcmByteLen);
          for (let i = 0; i < sampleCount; i++) {
            floatSamples[i] = dv.getInt16(i * 2, true) / 32768;
          }
          audioBuffer = ctx.createBuffer(1, sampleCount, 24000);
          audioBuffer.copyToChannel(floatSamples, 0);
        }
        if (this.playbackToken !== token) return false;

        return await new Promise<boolean>((resolve) => {
          const source = ctx.createBufferSource();
          source.buffer = audioBuffer;
          source.playbackRate.value = 1.0;
          source.connect(ctx.destination);
          this.currentSourceNode = source;
          this.isSpeaking = true;

          source.onended = () => {
            if (this.currentSourceNode === source) {
              this.currentSourceNode = null;
            }
            resolve(this.playbackToken === token);
          };

          if (isFirstChunk) {
            options.onLoadingChange?.(false);
            this.startAmbienceForNarration(options);
            options.onStart?.();
          }
          source.start(0);
        });
      } catch (ctxErr) {
        console.error('[AudioNarration] AudioContext playback error, falling back to HTMLAudioElement:', ctxErr);
      }
    }

    // Secondary path: HTMLAudioElement (preservesPitch enabled natively)
    return await new Promise<boolean>((resolve) => {
      try {
        const blob = new Blob([bytes], { type: effectiveMime });
        const objectUrl = URL.createObjectURL(blob);
        const audio = new Audio(objectUrl);
        audio.playbackRate = 1.0;
        this.currentAudioEl = audio;
        this.isSpeaking = true;

        const cleanup = () => {
          try {
            URL.revokeObjectURL(objectUrl);
          } catch {
            /* ignore */
          }
          if (this.currentAudioEl === audio) {
            this.currentAudioEl = null;
          }
        };

        audio.onplay = () => {
          if (this.playbackToken === token && isFirstChunk) {
            options.onLoadingChange?.(false);
            this.startAmbienceForNarration(options);
            options.onStart?.();
          }
        };

        audio.onended = () => {
          cleanup();
          resolve(this.playbackToken === token);
        };

        audio.onerror = () => {
          console.error('[AudioNarration] HTMLAudioElement playback error:', audio.error);
          cleanup();
          resolve(false);
        };

        audio.play().catch((playErr) => {
          console.error('[AudioNarration] HTMLAudioElement play() rejected:', playErr);
          cleanup();
          resolve(false);
        });
      } catch (err) {
        console.error('[AudioNarration] HTMLAudioElement setup error:', err);
        resolve(false);
      }
    });
  }

  /**
   * Streams 24kHz Int16 LE PCM chunks progressively from /api/gemini/tts-stream and schedules
   * gapless Web Audio API playback in ~1-2s with native 1.0 pitch — never timing out on long narrations.
   */
  private async streamLiveHumanAudio(
    text: string,
    shortLang: string,
    options: SpeakOptions,
    token: number
  ): Promise<boolean> {
    if (this.playbackToken !== token) return false;
    if (typeof navigator !== 'undefined' && navigator.onLine === false) return false;
    const ctx = this.ensureAudioContext();
    if (!ctx) return false;

    const controller = new AbortController();
    this.activeStreamAbort = controller;

    try {
      if (ctx.state === 'suspended') {
        await ctx.resume();
      }

      const { timeOfDay, localTimeStr } = getClientTimeContext();
      const res = await fetch('/api/gemini/tts-stream', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text, language: shortLang, timeOfDay, localTimeStr }),
        signal: controller.signal,
      });

      if (!res.ok) {
        console.error('[AudioNarration] Gemini live TTS request failed', {
          status: res.status,
          response: await res.text(),
        });
        return false;
      }
      if (!res.body) {
        console.error('[AudioNarration] Gemini live TTS response has no body');
        return false;
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let lineBuffer = '';
      let nextStartTime = 0;
      let started = false;
      let receivedAnyAudio = false;
      let streamError: string | null = null;
      let lastScheduledNode: AudioBufferSourceNode | null = null;
      const rawPcmPieces: Uint8Array[] = [];

      const schedulePcm24kChunk = (base64Pcm: string, sampleRate = 24000) => {
        if (this.playbackToken !== token) return;
        const binary = atob(base64Pcm);
        const byteLen = binary.length - (binary.length % 2);
        if (byteLen <= 0) return;

        const bytes = new Uint8Array(byteLen);
        for (let i = 0; i < byteLen; i++) {
          bytes[i] = binary.charCodeAt(i);
        }
        rawPcmPieces.push(bytes);

        const sampleCount = byteLen / 2;
        const floatSamples = new Float32Array(sampleCount);
        const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
        const fadeLen = !started ? Math.min(360, sampleCount) : 0; // Gentle 15ms soft fade-in on entry
        for (let i = 0; i < sampleCount; i++) {
          let sample = view.getInt16(i * 2, true) / 32768;
          if (fadeLen > 0 && i < fadeLen) {
            sample *= i / fadeLen;
          }
          floatSamples[i] = sample;
        }

        const audioBuffer = ctx.createBuffer(1, sampleCount, sampleRate);
        audioBuffer.copyToChannel(floatSamples, 0);

        const source = ctx.createBufferSource();
        source.buffer = audioBuffer;
        source.playbackRate.value = 1.0;
        source.connect(ctx.destination);

        const now = ctx.currentTime;
        if (nextStartTime < now + 0.03) {
          nextStartTime = now + 0.04;
        }
        source.start(nextStartTime);
        nextStartTime += audioBuffer.duration;

        this.activeStreamNodes.push(source);
        lastScheduledNode = source;
        receivedAnyAudio = true;

        source.onended = () => {
          const idx = this.activeStreamNodes.indexOf(source);
          if (idx >= 0) this.activeStreamNodes.splice(idx, 1);
        };

        if (!started) {
          started = true;
          this.isSpeaking = true;
          this.startAmbienceForNarration(options);
          options.onStart?.();
        }
      };

      let directAudioPayload = null as TtsAudioPayload | null;

      const processLine = (line: string) => {
        const trimmed = line.trim();
        if (!trimmed) return;
        try {
          const parsed = JSON.parse(trimmed) as {
            pcm24k?: string;
            audioBase64?: string;
            mimeType?: string;
            sampleRate?: number;
            error?: string;
            done?: boolean;
          };
          if (parsed.pcm24k) {
            schedulePcm24kChunk(parsed.pcm24k, parsed.sampleRate || 24000);
          } else if (parsed.audioBase64) {
            directAudioPayload = {
              audioBase64: parsed.audioBase64,
              mimeType: parsed.mimeType || 'audio/mpeg',
            };
          }
          if (parsed.error) {
            streamError = parsed.error;
          }
        } catch {
          /* ignore partial/malformed chunk */
        }
      };

      while (true) {
        if (this.playbackToken !== token) return false;
        const { done, value } = await reader.read();
        if (done) break;
        lineBuffer += decoder.decode(value, { stream: true });
        const lines = lineBuffer.split('\n');
        lineBuffer = lines.pop() || '';
        for (const line of lines) {
          processLine(line);
        }
      }
      if (lineBuffer.trim()) {
        processLine(lineBuffer);
      }

      if (directAudioPayload && !receivedAnyAudio && this.playbackToken === token) {
        const cacheKey = this.getCacheKey(shortLang, text);
        this.ttsWavCache.set(cacheKey, directAudioPayload);
        return await this.playWavBase64Promise(
          directAudioPayload.audioBase64,
          options,
          token,
          true,
          directAudioPayload.mimeType
        );
      }

      if (!receivedAnyAudio || this.playbackToken !== token) {
        if (streamError) {
          console.error('[AudioNarration] Gemini live TTS produced no audio:', streamError);
        } else if (!receivedAnyAudio) {
          console.error('[AudioNarration] Gemini live TTS stream ended without audio or an error');
        }
        return false;
      }

      // Cache completed WAV in browser memory so replaying the same narration starts in 0ms
      try {
        const totalPcmBytes = rawPcmPieces.reduce((acc, p) => acc + p.length, 0);
        if (totalPcmBytes > 0 && totalPcmBytes < 4 * 1024 * 1024) {
          const wavBytes = new Uint8Array(44 + totalPcmBytes);
          const dv = new DataView(wavBytes.buffer);
          const writeAscii = (offset: number, str: string) => {
            for (let i = 0; i < str.length; i++) wavBytes[offset + i] = str.charCodeAt(i);
          };
          writeAscii(0, 'RIFF');
          dv.setUint32(4, 36 + totalPcmBytes, true);
          writeAscii(8, 'WAVE');
          writeAscii(12, 'fmt ');
          dv.setUint32(16, 16, true);
          dv.setUint16(20, 1, true);
          dv.setUint16(22, 1, true);
          dv.setUint32(24, 24000, true);
          dv.setUint32(28, 48000, true);
          dv.setUint16(32, 2, true);
          dv.setUint16(34, 16, true);
          writeAscii(36, 'data');
          dv.setUint32(40, totalPcmBytes, true);
          let writeOffset = 44;
          for (const piece of rawPcmPieces) {
            wavBytes.set(piece, writeOffset);
            writeOffset += piece.length;
          }
          let binStr = '';
          const step = 0x8000;
          for (let i = 0; i < wavBytes.length; i += step) {
            binStr += String.fromCharCode(...wavBytes.subarray(i, i + step));
          }
          const wavB64 = btoa(binStr);
          const cacheKey = this.getCacheKey(shortLang, text);
          if (this.ttsWavCache.size >= 40) {
            const oldestKey = this.ttsWavCache.keys().next().value;
            if (oldestKey) this.ttsWavCache.delete(oldestKey);
          }
          this.ttsWavCache.set(cacheKey, { audioBase64: wavB64, mimeType: 'audio/wav' });
        }
      } catch {
        /* ignore local cache encoding issues */
      }

      // Wait until the final scheduled buffer finishes playing naturally
      const remainingMs = Math.max(0, Math.round((nextStartTime - ctx.currentTime) * 1000));
      if (lastScheduledNode && remainingMs > 20) {
        await new Promise<void>((resolve) => {
          const fallbackTimer = setTimeout(resolve, remainingMs + 150);
          const prevOnEnded = lastScheduledNode!.onended;
          lastScheduledNode!.onended = (ev) => {
            clearTimeout(fallbackTimer);
            prevOnEnded?.call(lastScheduledNode!, ev);
            resolve();
          };
        });
      }

      return this.playbackToken === token;
    } catch (err: unknown) {
      if (!controller.signal.aborted) {
        console.error('[AudioNarration] Gemini live TTS stream failed', err);
      }
      return false;
    } finally {
      if (this.activeStreamAbort === controller) {
        this.activeStreamAbort = null;
      }
    }
  }

  /**
   * Speaks text immediately using cached WAV or progressive live-streamed warm human audio
   * conditioned on the attached .wav reference samples, avoiding robotic browser voice fallback.
   */
  public speak(text: string, options: SpeakOptions = {}): void {
    // Synchronously unlock Web Audio inside the click gesture before any async step
    this.unlock();
    this.stop();

    const chunks = this.splitIntoSpeechChunks(text);
    if (chunks.length === 0) {
      options.onLoadingChange?.(false);
      options.onEnd?.();
      return;
    }

    const token = ++this.playbackToken;
    const targetLang = options.lang || 'en-IN';
    const shortLang = targetLang.slice(0, 2).toLowerCase();
    this.isSpeaking = true;

    const firstKey = this.getCacheKey(shortLang, chunks[0]);
    const isFirstCached = this.ttsWavCache.has(firstKey);
    const isOnline = typeof navigator === 'undefined' ? true : navigator.onLine;
    options.onLoadingChange?.(!isFirstCached && isOnline);

    // Fetch opening chunk (<= 120 chars, 4s timeout) immediately & pipeline rest if online
    const chunkFetches: Promise<TtsAudioPayload | null>[] = chunks.map((chunk, idx) =>
      this.fetchChunkTts(chunk, shortLang, idx === 0 ? 4000 : 12000)
    );

    const runQueue = async () => {
      for (let i = 0; i < chunks.length; i++) {
        if (this.playbackToken !== token) return;

        const chunk = chunks[i];
        const key = this.getCacheKey(shortLang, chunk);
        const cachedAudio = this.ttsWavCache.get(key) || (await this.getPersistedTtsAudio(key));
        if (this.playbackToken !== token) return;

        if (cachedAudio) {
          options.onLoadingChange?.(false);
          const played = await this.playWavBase64Promise(
            cachedAudio.audioBase64,
            options,
            token,
            i === 0,
            cachedAudio.mimeType
          );
          if (this.playbackToken !== token) return;
          if (played) continue;
        }

        // Primary path: parallel pre-started Gemini TTS / Edge Neural TTS (/api/gemini/tts)
        const ttsPayload = await chunkFetches[i];
        if (this.playbackToken !== token) return;

        if (ttsPayload) {
          options.onLoadingChange?.(false);
          const played = await this.playWavBase64Promise(
            ttsPayload.audioBase64,
            options,
            token,
            i === 0,
            ttsPayload.mimeType
          );
          if (this.playbackToken !== token) return;
          if (played) continue;
        }

        // Stop loading indicator immediately once network TTS fails/times out or offline
        if (i === 0) {
          options.onLoadingChange?.(false);
        }

        // Secondary path: Progressive live 24kHz PCM streaming (/api/gemini/tts-stream) if online
        const streamed = await this.streamLiveHumanAudio(chunk, shortLang, options, token);
        if (this.playbackToken !== token) return;
        if (streamed) continue;

        // Offline fallback: check installed local Web Speech API voice for that language
        const spokenOffline = await this.playOfflineSpeechSynthesis(
          chunk,
          targetLang,
          options,
          token,
          i === 0
        );
        if (this.playbackToken !== token) return;
        if (spokenOffline) continue;

        // No cached audio and no installed local voice for this language offline
        if (this.playbackToken === token) {
          options.onLoadingChange?.(false);
          this.isSpeaking = false;
          if (options.withTanpura === true) {
            this.stopTanpuraDrone();
          }
          this.stopGentleOmSound();
          if (typeof window !== 'undefined') {
            window.dispatchEvent(
              new CustomEvent('jyotirveda:audio-toast', {
                detail: {
                  message:
                    "You're offline — voice narration requires an internet connection for uncached sections",
                },
              })
            );
          }
          options.onError?.();
        }
        return;
      }

      if (this.playbackToken === token) {
        options.onLoadingChange?.(false);
        this.isSpeaking = false;
        if (options.withTanpura === true) {
          this.stopTanpuraDrone();
        }
        this.stopGentleOmSound();
        options.onEnd?.();
      }
    };

    void runQueue();
  }

  private async playOfflineSpeechSynthesis(
    chunk: string,
    targetLang: string,
    options: SpeakOptions,
    token: number,
    isFirstChunk: boolean
  ): Promise<boolean> {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      return false;
    }

    const resolveVoices = async (): Promise<SpeechSynthesisVoice[]> => {
      const initial = window.speechSynthesis.getVoices();
      if (initial && initial.length > 0) return initial;
      return new Promise<SpeechSynthesisVoice[]>((resolve) => {
        let done = false;
        const timer = window.setTimeout(() => {
          if (!done) {
            done = true;
            resolve(window.speechSynthesis.getVoices() || []);
          }
        }, 120);
        window.speechSynthesis.onvoiceschanged = () => {
          if (!done) {
            done = true;
            window.clearTimeout(timer);
            resolve(window.speechSynthesis.getVoices() || []);
          }
        };
      });
    };

    const voices = await resolveVoices();
    if (this.playbackToken !== token) return false;

    const targetLower = (targetLang || 'en-IN').toLowerCase();
    const short = targetLower.slice(0, 2);
    const matchedVoice =
      voices.find((v) => v.lang.toLowerCase() === targetLower) ||
      voices.find((v) => v.lang.toLowerCase().startsWith(`${short}-in`)) ||
      voices.find((v) => v.lang.toLowerCase().startsWith(`${short}-`)) ||
      voices.find((v) => v.lang.toLowerCase() === short) ||
      (short === 'sa' ? voices.find((v) => v.lang.toLowerCase().startsWith('hi')) : undefined);

    if (!matchedVoice) {
      return false;
    }

    return new Promise<boolean>((resolve) => {
      try {
        window.speechSynthesis.cancel();
        const utterance = new SpeechSynthesisUtterance(chunk);
        utterance.voice = matchedVoice;
        utterance.lang = matchedVoice.lang || targetLang || 'en-IN';
        utterance.rate = options.rate ?? 0.95;
        utterance.pitch = options.pitch ?? 1.02;

        let settled = false;
        const finish = (ok: boolean) => {
          if (settled) return;
          settled = true;
          clearTimeout(safetyTimer);
          resolve(ok);
        };

        const safetyTimer = window.setTimeout(() => {
          finish(true);
        }, Math.max(4000, chunk.length * 95));

        utterance.onstart = () => {
          if (this.playbackToken !== token) {
            window.speechSynthesis.cancel();
            finish(false);
            return;
          }
          this.isSpeaking = true;
          if (isFirstChunk) {
            options.onLoadingChange?.(false);
            this.startAmbienceForNarration(options);
            options.onStart?.();
          }
        };

        utterance.onend = () => finish(this.playbackToken === token);
        utterance.onerror = () => finish(false);

        if (isFirstChunk) {
          options.onLoadingChange?.(false);
          this.startAmbienceForNarration(options);
          options.onStart?.();
        }
        window.speechSynthesis.speak(utterance);
      } catch {
        resolve(false);
      }
    });
  }

  public stop(): void {
    this.playbackToken += 1;

    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        /* ignore */
      }
    }

    if (this.activeStreamAbort) {
      try {
        this.activeStreamAbort.abort();
      } catch {
        /* ignore */
      }
      this.activeStreamAbort = null;
    }

    if (this.activeStreamNodes.length > 0) {
      for (const node of this.activeStreamNodes) {
        try {
          node.onended = null;
          node.stop();
          node.disconnect();
        } catch {
          /* ignore */
        }
      }
      this.activeStreamNodes = [];
    }

    if (this.currentSourceNode) {
      try {
        this.currentSourceNode.onended = null;
        this.currentSourceNode.stop();
        this.currentSourceNode.disconnect();
      } catch {
        /* ignore */
      }
      this.currentSourceNode = null;
    }

    if (this.currentAudioEl) {
      try {
        this.currentAudioEl.pause();
        this.currentAudioEl.currentTime = 0;
        this.currentAudioEl.src = '';
      } catch {
        /* ignore */
      }
      this.currentAudioEl = null;
    }

    this.isSpeaking = false;
    this.stopTanpuraDrone();
    this.stopGentleOmSound();
  }

  public getStatus() {
    return {
      isSpeaking: this.isSpeaking,
      isTanpuraActive: this.isTanpuraActive,
    };
  }
}

export const audioNarration = new AudioNarrationService();
