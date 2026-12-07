/**
 * Audio Narration Engine for Vedic Panchanga
 * Unified single-pipeline Gemini Neural TTS (/api/gemini/tts) with Aoede voice,
 * synchronous Web Audio API gesture unlocking, and WAV/PCM playback across all 7 languages.
 */

import { getClientTimeContext } from './timeOfDayGreeting';

export interface UnifiedNarrationCallbacks {
  onStart?: () => void;
  onLoadingChange?: (isLoading: boolean) => void;
  onEnd?: () => void;
  onError?: () => void;
}

interface SpeakOptions {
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
   * Keeps full narration scripts (<= 1800 chars) in ONE single /api/gemini/tts (Aoede) request
   * with zero mid-speech transitions, only splitting extra-long scripts on sentence boundaries.
   */
  private splitIntoSpeechChunks(text: string): string[] {
    const cleaned = this.cleanForSpeech(text);
    if (!cleaned) return [];
    if (cleaned.length <= 1800) return [cleaned];

    const sentences = cleaned
      .split(/(?<=[.!?।॥])\s+/)
      .map((s) => s.trim())
      .filter(Boolean);

    const chunks: string[] = [];
    let buffer = '';
    for (const part of sentences) {
      const candidate = buffer ? `${buffer} ${part}` : part;
      if (candidate.length <= 1400 || !buffer) {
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
    return `v14::${shortLang}::${chunk}`;
  }

  private async getPersistedTtsAudio(key: string): Promise<TtsAudioPayload | null> {
    if (typeof window === 'undefined' || !('caches' in window)) return null;
    try {
      const cache = await window.caches.open('jyotirveda-tts-audio-v2');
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
      const cache = await window.caches.open('jyotirveda-tts-audio-v2');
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
    timeoutMs = 25000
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
            voiceName: 'Aoede',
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
   * Speaks text across all 7 languages (including English 'en') exclusively via the unified
   * /api/gemini/tts (Aoede) pipeline. Never invokes window.speechSynthesis unless navigator.onLine === false.
   */
  public speak(text: string, options: SpeakOptions = {}): void {
    // Synchronously unlock Web Audio and stop any previous audio or SpeechSynthesis inside click gesture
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

        // Only fetch if online; sequentially synthesize via /api/gemini/tts (Aoede)
        let ttsPayload: TtsAudioPayload | null = null;
        if (typeof navigator === 'undefined' || navigator.onLine !== false) {
          ttsPayload = await this.fetchChunkTts(chunk, shortLang, 25000);
        }
        if (this.playbackToken !== token) return;

        if (ttsPayload) {
          options.onLoadingChange?.(false);
          // Warm next chunk in background strictly AFTER current Gemini Aoede chunk succeeded
          if (i + 1 < chunks.length) {
            void this.fetchChunkTts(chunks[i + 1], shortLang, 25000);
          }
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

        // Fallback to browser SpeechSynthesis strictly when offline OR after /api/gemini/tts explicitly failed;
        // never override active/pending Gemini Aoede playback and never allow robotic en-US voices.
        if (i === 0 && (!ttsPayload || (typeof navigator !== 'undefined' && navigator.onLine === false))) {
          const fullText = chunks.join(' ');
          const spokeOffline = await this.playOfflineSpeechSynthesisOnly(
            fullText,
            targetLang,
            options,
            token
          );
          if (this.playbackToken !== token) return;
          if (spokeOffline) {
            options.onLoadingChange?.(false);
            this.isSpeaking = false;
            this.stopTanpuraDrone();
            this.stopGentleOmSound();
            options.onEnd?.();
            return;
          }
        }

        if (this.playbackToken === token) {
          options.onLoadingChange?.(false);
          this.isSpeaking = false;
          if (options.withTanpura === true) {
            this.stopTanpuraDrone();
          }
          this.stopGentleOmSound();
          if (typeof window !== 'undefined' && navigator.onLine === false) {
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

  private async getLoadedBrowserVoices(): Promise<SpeechSynthesisVoice[]> {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      return [];
    }
    const initial = window.speechSynthesis.getVoices() || [];
    if (initial.length > 0) return initial;

    return await new Promise<SpeechSynthesisVoice[]>((resolve) => {
      let settled = false;
      const finish = () => {
        if (settled) return;
        settled = true;
        try {
          window.speechSynthesis.removeEventListener('voiceschanged', finish);
        } catch {
          /* ignore */
        }
        resolve(window.speechSynthesis.getVoices() || []);
      };

      try {
        window.speechSynthesis.addEventListener('voiceschanged', finish, { once: true });
      } catch {
        window.speechSynthesis.onvoiceschanged = finish;
      }
      setTimeout(finish, 1200);
    });
  }

  private async playOfflineSpeechSynthesisOnly(
    fullText: string,
    targetLang: string,
    options: SpeakOptions,
    token: number
  ): Promise<boolean> {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      return false;
    }
    const voices = await this.getLoadedBrowserVoices();
    if (this.playbackToken !== token) return false;

    const targetLower = (targetLang || 'en-IN').toLowerCase();
    const short = targetLower.slice(0, 2);
    const isBlockedUsVoice = (v: SpeechSynthesisVoice) =>
      /\b(david|mark|zira|george|hazel|susan)\b/i.test(v.name) ||
      (/^(en-us|en_us|en-gb|en_gb)$/i.test(v.lang) && !/india|neerja|heera|priya/i.test(v.name));

    let matchedVoice: SpeechSynthesisVoice | undefined;
    if (short === 'en') {
      const candidates = voices.filter((v) => !isBlockedUsVoice(v));
      matchedVoice =
        candidates.find((v) => /microsoft neerja online/i.test(v.name)) ||
        candidates.find((v) => /\bneerja\b/i.test(v.name)) ||
        candidates.find((v) => /google english.*india/i.test(v.name)) ||
        candidates.find((v) => /google हिन्दी|google hindi/i.test(v.name)) ||
        candidates.find((v) => /\b(heera|priya)\b/i.test(v.name)) ||
        candidates.find(
          (v) =>
            v.lang.toLowerCase().includes('en-in') ||
            v.lang.toLowerCase().includes('en_in') ||
            /india/i.test(v.name)
        );
    } else {
      const candidates = voices.filter((v) => !isBlockedUsVoice(v));
      matchedVoice =
        candidates.find((v) => v.lang.toLowerCase() === targetLower) ||
        candidates.find((v) => v.lang.toLowerCase().startsWith(`${short}-in`)) ||
        candidates.find((v) => v.lang.toLowerCase().startsWith(`${short}-`)) ||
        candidates.find((v) => v.lang.toLowerCase() === short) ||
        (short === 'sa'
          ? candidates.find((v) => v.lang.toLowerCase().startsWith('hi-'))
          : undefined);
    }

    if (!matchedVoice) return false;

    return new Promise<boolean>((resolve) => {
      try {
        window.speechSynthesis.cancel();
        const utterance = new SpeechSynthesisUtterance(fullText);
        utterance.voice = matchedVoice;
        utterance.lang = short === 'en' ? 'en-IN' : matchedVoice.lang || targetLang || 'en-IN';
        utterance.rate = 0.96;
        utterance.onstart = () => {
          if (this.playbackToken !== token) {
            window.speechSynthesis.cancel();
            resolve(false);
            return;
          }
          options.onLoadingChange?.(false);
          options.onStart?.();
        };
        utterance.onend = () => resolve(this.playbackToken === token);
        utterance.onerror = () => resolve(false);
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

const SHORT_LANG_TO_BCP47: Record<string, string> = {
  kn: 'kn-IN',
  te: 'te-IN',
  ml: 'ml-IN',
  ta: 'ta-IN',
  hi: 'hi-IN',
  sa: 'sa-IN',
  en: 'en-IN',
};

function resolveUnifiedSpeechCode(text: string, language: string): string {
  if (/[\u0C80-\u0CFF]/.test(text)) return 'kn-IN';
  if (/[\u0C00-\u0C7F]/.test(text)) return 'te-IN';
  if (/[\u0D00-\u0D7F]/.test(text)) return 'ml-IN';
  if (/[\u0B80-\u0BFF]/.test(text)) return 'ta-IN';
  if (/[\u0900-\u097F]/.test(text)) {
    const hint = String(language || '').toLowerCase();
    return hint.startsWith('sa') ? 'sa-IN' : 'hi-IN';
  }
  const short = String(language || 'en').slice(0, 2).toLowerCase();
  return SHORT_LANG_TO_BCP47[short] || 'en-IN';
}

export function stopUnifiedNarration(): void {
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try {
      window.speechSynthesis.cancel();
    } catch {
      /* ignore */
    }
  }
  audioNarration.stop();
}

/**
 * Single shared narration pipeline used by EVERY audio button in the app
 * (AI Guru "Listen Narration", Today's Panchang Audio button, DailyPanchangaModal, etc.).
 * Immediately cancels any window.speechSynthesis or previous audio, then synthesizes via
 * /api/gemini/tts (Aoede voice) with WAV/PCM playback.
 */
export function playUnifiedNarration(
  text: string,
  language: string,
  callbacks?: UnifiedNarrationCallbacks
): void {
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try {
      window.speechSynthesis.cancel();
    } catch {
      /* ignore */
    }
  }
  audioNarration.unlock();
  const speechReadyText = audioNarration.formatForSpeech(text);
  const resolvedLang = resolveUnifiedSpeechCode(speechReadyText, language);
  audioNarration.speak(speechReadyText, {
    lang: resolvedLang,
    withTanpura: false,
    onStart: callbacks?.onStart,
    onLoadingChange: callbacks?.onLoadingChange,
    onEnd: callbacks?.onEnd,
    onError: callbacks?.onError,
  });
}
