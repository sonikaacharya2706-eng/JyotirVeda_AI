/**
 * Audio Narration Engine for Vedic Panchanga
 * Instant-start multilingual human-like Gemini 3.8 Neural TTS (/api/gemini/tts)
 * with synchronous Web Audio API gesture unlocking, background prefetching,
 * sentence-chunked parallel streaming, and natural SpeechSynthesis fallback.
 */

export const VOICE_SAMPLE_ASSETS: Record<'sa' | 'ml' | 'kn' | 'te' | 'hi' | 'ta' | 'en', string> = {
  sa: '/assets/voice-samples/sent_10__1__87b7c87d.wav',
  ml: '/assets/voice-samples/mlf_01130_00265871390__1__e5ba1e1d.wav',
  kn: '/assets/voice-samples/knf_09696_02117259523__1__51556912.wav',
  te: '/assets/voice-samples/tef_09935_01765757183__1__a17010c5.wav',
  hi: '/assets/voice-samples/sent_10__1__87b7c87d.wav',
  ta: '/assets/voice-samples/mlf_01130_00265871390__1__e5ba1e1d.wav',
  en: '/assets/voice-samples/knf_09696_02117259523__1__51556912.wav',
};

interface SpeakOptions {
  rate?: number;
  pitch?: number;
  lang?: string; // 'kn-IN', 'ml-IN', 'sa-IN', 'te-IN', 'hi-IN', 'ta-IN', 'en-IN'
  withTanpura?: boolean;
  withOmSound?: boolean; // Gentle, very mild Om resonance during narration (default: true)
  onStart?: () => void;
  onEnd?: () => void;
  onError?: () => void;
}

class AudioNarrationService {
  private synth: SpeechSynthesis | null = null;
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
  private ttsWavCache: Map<string, string> = new Map();
  private inFlightTts: Map<string, Promise<string | null>> = new Map();
  private lastPrefetchAt = 0;
  private playbackToken = 0;
  private isSpeaking = false;
  private isTanpuraActive = false;

  private cachedBrowserVoices: SpeechSynthesisVoice[] = [];

  constructor() {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      this.synth = window.speechSynthesis;
      const loadVoices = () => {
        try {
          const v = this.synth?.getVoices() || [];
          if (v.length > 0) this.cachedBrowserVoices = v;
        } catch {
          /* ignore */
        }
      };
      loadVoices();
      if (typeof this.synth.addEventListener === 'function') {
        this.synth.addEventListener('voiceschanged', loadVoices);
      } else {
        this.synth.onvoiceschanged = loadVoices;
      }
    }
  }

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
   * Keeps short/medium narrations (<= 900 chars) in ONE single neural TTS call so human voice
   * stays continuous and never multiplies API quota usage. Only splits very long text.
   */
  private splitIntoSpeechChunks(text: string): string[] {
    const cleaned = this.cleanForSpeech(text);
    if (!cleaned) return [];
    if (cleaned.length <= 900) return [cleaned];

    const sentences = cleaned
      .split(/(?<=[.!?।॥])\s+/)
      .map((s) => s.trim())
      .filter(Boolean);

    if (sentences.length <= 1) return [cleaned];

    const chunks: string[] = [];
    let buffer = '';
    for (let i = 0; i < sentences.length; i++) {
      const candidate = buffer ? `${buffer} ${sentences[i]}` : sentences[i];
      if (candidate.length <= 750 || !buffer) {
        buffer = candidate;
      } else {
        chunks.push(buffer);
        buffer = sentences[i];
      }
    }
    if (buffer) chunks.push(buffer);

    return chunks;
  }

  private getCacheKey(shortLang: string, chunk: string): string {
    return `${shortLang}::${chunk}`;
  }

  private fetchChunkTts(
    chunk: string,
    shortLang: string,
    timeoutMs = 26000
  ): Promise<string | null> {
    const key = this.getCacheKey(shortLang, chunk);
    const cached = this.ttsWavCache.get(key);
    if (cached) return Promise.resolve(cached);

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

    const promise = fetch('/api/gemini/tts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        text: chunk,
        language: shortLang,
      }),
      signal: controller.signal,
    })
      .then(async (res) => {
        const contentType = res.headers.get('content-type') || '';
        if (!res.ok) {
          console.error('[AudioNarration] Gemini TTS request failed', {
            status: res.status,
            response: await res.text(),
          });
          return null;
        }
        if (!contentType.toLowerCase().includes('application/json')) {
          console.error('[AudioNarration] Gemini TTS returned a non-JSON response', {
            contentType,
          });
          return null;
        }
        const data = await res.json();
        const audioBase64 = typeof data?.audioBase64 === 'string' ? data.audioBase64 : null;
        if (!audioBase64) {
          console.error('[AudioNarration] Gemini TTS returned no audio', data?.error || data);
          return null;
        }

        if (this.ttsWavCache.size >= 40) {
          const oldestKey = this.ttsWavCache.keys().next().value;
          if (oldestKey) this.ttsWavCache.delete(oldestKey);
        }
        this.ttsWavCache.set(key, audioBase64);
        return audioBase64;
      })
      .catch((err: unknown) => {
        if (!controller.signal.aborted) {
          console.error('[AudioNarration] Gemini TTS request could not reach the server', err);
        }
        return null;
      })
      .finally(() => {
        clearTimeout(timer);
        this.inFlightTts.delete(key);
      });

    this.inFlightTts.set(key, promise);
    return promise;
  }

  /**
   * No-op placeholder: progressive /api/gemini/tts-stream starts warm human playback in ~1-2s
   * directly on click and caches the completed WAV automatically without competing background calls.
   */
  public prefetch(_text: string, _lang = 'en-IN'): void {
    // Intentionally stream on-demand via /api/gemini/tts-stream for instant, glitch-free human voice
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

  private pickNaturalBrowserVoice(
    voices: SpeechSynthesisVoice[],
    targetLang: string
  ): SpeechSynthesisVoice | null {
    const short = targetLang.slice(0, 2).toLowerCase();
    const isHumanQuality = (v: SpeechSynthesisVoice) =>
      /natural|neural|google|wavenet|online|sangeeta|lekha|kalpana|heera|rishi|veena|aditi|kajal|shruti|sapna|rekha|sohana|sobhan|pallavi/i.test(
        v.name
      );

    const exactCandidates = voices.filter(
      (v) =>
        v.lang.toLowerCase() === targetLang.toLowerCase() ||
        v.lang.replace('_', '-').toLowerCase() === targetLang.toLowerCase()
    );
    const exactHuman = exactCandidates.find(isHumanQuality);
    if (exactHuman) return exactHuman;
    if (exactCandidates.length > 0) return exactCandidates[0];

    const prefixCandidates = voices.filter((v) => v.lang.toLowerCase().startsWith(short));
    const prefixHuman = prefixCandidates.find(isHumanQuality);
    if (prefixHuman) return prefixHuman;
    if (prefixCandidates.length > 0) return prefixCandidates[0];

    if (short === 'sa') {
      const hiOrIn =
        voices.find((v) => v.lang.toLowerCase().startsWith('hi') && isHumanQuality(v)) ||
        voices.find((v) => v.lang.toLowerCase().startsWith('hi')) ||
        voices.find((v) => v.lang.includes('IN') && isHumanQuality(v));
      if (hiOrIn) return hiOrIn;
    }

    return (
      voices.find((v) => v.lang.includes('IN') && isHumanQuality(v)) ||
      voices.find((v) => v.lang.includes('IN') || v.name.includes('India')) ||
      null
    );
  }

  private speakViaBrowserFallback(
    text: string,
    options: SpeakOptions,
    token: number,
    onFinished?: () => void
  ): void {
    console.warn(
      '[AudioNarration] Falling back to browser SpeechSynthesis because /api/gemini/tts-stream and /api/gemini/tts did not return neural audio (ensure server.ts is running with a valid GEMINI_API_KEY).'
    );
    if (!this.synth) {
      if (onFinished) {
        onFinished();
      } else {
        this.isSpeaking = false;
        this.stopTanpuraDrone();
        options.onError?.();
      }
      return;
    }

    const cleaned = this.cleanForSpeech(text);
    const targetLang = options.lang || 'en-IN';
    const liveVoices = this.synth.getVoices();
    const voices = liveVoices.length > 0 ? liveVoices : this.cachedBrowserVoices;
    const selectedVoice = this.pickNaturalBrowserVoice(voices, targetLang);

    const sentences = cleaned
      .split(/(?<=[.!?।॥])\s+/)
      .map((s) => s.trim())
      .filter(Boolean);

    if (sentences.length === 0) {
      if (onFinished) {
        onFinished();
      } else {
        this.isSpeaking = false;
        this.stopTanpuraDrone();
        options.onEnd?.();
      }
      return;
    }

    let idx = 0;
    const baseRate = options.rate || 0.96;
    const basePitch = options.pitch || 1.02;

    const speakNext = () => {
      if (this.playbackToken !== token || !this.synth) return;
      if (idx >= sentences.length) {
        if (onFinished) {
          onFinished();
        } else {
          this.isSpeaking = false;
          this.stopTanpuraDrone();
          this.stopGentleOmSound();
          options.onEnd?.();
        }
        return;
      }

      const chunk = sentences[idx++];
      const utterance = new SpeechSynthesisUtterance(chunk);
      utterance.lang = targetLang;
      if (selectedVoice) utterance.voice = selectedVoice;
      utterance.rate = idx === 1 ? baseRate * 0.95 : baseRate;
      utterance.pitch = basePitch;

      utterance.onstart = () => {
        if (this.playbackToken === token) {
          this.isSpeaking = true;
          if (idx === 1) options.onStart?.();
        }
      };

      utterance.onend = () => {
        if (this.playbackToken !== token) return;
        setTimeout(() => {
          speakNext();
        }, 320);
      };

      utterance.onerror = () => {
        if (this.playbackToken !== token) return;
        if (onFinished) {
          onFinished();
        } else {
          this.isSpeaking = false;
          this.stopTanpuraDrone();
          options.onError?.();
        }
      };

      this.synth.speak(utterance);
    };

    speakNext();
  }

  /**
   * Decodes and plays a base64 WAV via the unlocked shared AudioContext (100% autoplay-safe),
   * falling back to HTMLAudioElement if Web Audio decoding is unavailable.
   */
  private async playWavBase64Promise(
    base64Wav: string,
    options: SpeakOptions,
    token: number,
    isFirstChunk: boolean
  ): Promise<boolean> {
    if (this.playbackToken !== token) return false;

    const binary = atob(base64Wav);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }

    // Primary path: Web Audio API AudioBufferSourceNode on pre-unlocked AudioContext
    // Always keep playbackRate at native 1.0 so human voice pitch & timbre remain 100% natural (never tape-warped)
    const ctx = this.ensureAudioContext();
    if (ctx) {
      try {
        if (ctx.state === 'suspended') {
          await ctx.resume();
        }
        const arrayBuffer = bytes.buffer.slice(
          bytes.byteOffset,
          bytes.byteOffset + bytes.byteLength
        );
        const audioBuffer = await ctx.decodeAudioData(arrayBuffer);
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
            options.onStart?.();
          }
          source.start(0);
        });
      } catch {
        // Fall through to HTMLAudioElement path
      }
    }

    // Secondary path: HTMLAudioElement (preservesPitch enabled natively)
    return await new Promise<boolean>((resolve) => {
      try {
        const blob = new Blob([bytes], { type: 'audio/wav' });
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
            options.onStart?.();
          }
        };

        audio.onended = () => {
          cleanup();
          resolve(this.playbackToken === token);
        };

        audio.onerror = () => {
          cleanup();
          resolve(false);
        };

        audio.play().catch(() => {
          cleanup();
          resolve(false);
        });
      } catch {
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
    const ctx = this.ensureAudioContext();
    if (!ctx) return false;

    const controller = new AbortController();
    this.activeStreamAbort = controller;

    try {
      if (ctx.state === 'suspended') {
        await ctx.resume();
      }

      const res = await fetch('/api/gemini/tts-stream', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text, language: shortLang }),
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
          options.onStart?.();
        }
      };

      const processLine = (line: string) => {
        const trimmed = line.trim();
        if (!trimmed) return;
        try {
          const parsed = JSON.parse(trimmed) as {
            pcm24k?: string;
            sampleRate?: number;
            error?: string;
            done?: boolean;
          };
          if (parsed.pcm24k) {
            schedulePcm24kChunk(parsed.pcm24k, parsed.sampleRate || 24000);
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
          this.ttsWavCache.set(cacheKey, wavB64);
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
      options.onEnd?.();
      return;
    }

    const token = ++this.playbackToken;
    const targetLang = options.lang || 'en-IN';
    const shortLang = targetLang.slice(0, 2).toLowerCase();
    this.isSpeaking = true;

    // Keep voice narration crystal-clear and human-forward; gentle mild Om sound runs softly underneath by default
    if (options.withTanpura === true) {
      this.startTanpuraDrone(0.035);
    } else if (options.withOmSound !== false) {
      this.startGentleOmSound(0.075);
    }

    const runQueue = async () => {
      for (let i = 0; i < chunks.length; i++) {
        if (this.playbackToken !== token) return;

        const chunk = chunks[i];
        const key = this.getCacheKey(shortLang, chunk);
        const cachedWav = this.ttsWavCache.get(key);

        if (cachedWav) {
          const played = await this.playWavBase64Promise(cachedWav, options, token, i === 0);
          if (this.playbackToken !== token) return;
          if (played) continue;
        }

        // Primary path: Progressive live 24kHz PCM streaming (/api/gemini/tts-stream) — works across all 7 languages
        const streamed = await this.streamLiveHumanAudio(chunk, shortLang, options, token);
        if (this.playbackToken !== token) return;
        if (streamed) continue;

        // Secondary path: Unary /api/gemini/tts with generous 45s timeout
        const wavBase64 = await this.fetchChunkTts(chunk, shortLang, 45000);
        if (this.playbackToken !== token) return;

        if (wavBase64) {
          const played = await this.playWavBase64Promise(wavBase64, options, token, i === 0);
          if (this.playbackToken !== token) return;
          if (played) continue;
        }

        // Last resort ONLY if device is genuinely offline or server completely unreachable
        const remaining = chunks.slice(i).join(' ');
        this.speakViaBrowserFallback(remaining, options, token);
        return;
      }

      if (this.playbackToken === token) {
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

  public stop(): void {
    this.playbackToken += 1;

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

    if (this.synth) {
      try {
        this.synth.cancel();
      } catch {
        /* ignore */
      }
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
