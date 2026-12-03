import { ProceduralSoundRecipe } from "./soundPresets";

/**
 * AudioSynthesizer
 *
 * Pure Web Audio API synthesizer adhering to the Single Responsibility Principle (SRP).
 * Generates and plays sound effects from a ProceduralSoundRecipe without knowing
 * about UI components or game state.
 */
export class AudioSynthesizer {
  private static audioCtx: AudioContext | null = null;

  /**
   * Lazily initializes AudioContext on user interaction.
   */
  private static getContext(): AudioContext | null {
    if (typeof window === "undefined") return null;

    if (!this.audioCtx) {
      const AudioCtxClass =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext;

      if (AudioCtxClass) {
        this.audioCtx = new AudioCtxClass();
      }
    }

    if (this.audioCtx && this.audioCtx.state === "suspended") {
      this.audioCtx.resume().catch(() => {});
    }

    return this.audioCtx;
  }

  /**
   * Synthesizes and plays the given sound recipe.
   * @param recipe Sound synthesis recipe (frequencies, envelope, noise mix)
   * @param volume Output volume multiplier in the 0.0 - 1.0 range
   */
  public static play(
    recipe: ProceduralSoundRecipe,
    volume: number = 1.0,
  ): void {
    const ctx = this.getContext();
    if (!ctx || volume <= 0) return;

    try {
      const now = ctx.currentTime;
      const duration = Math.max(0.01, recipe.duration);
      const attack = recipe.attackTime ?? 0.002;

      // Subtle random pitch variation for a natural, organic feel
      const randomness = recipe.pitchRandomness ?? 0;
      const pitchFactor = 1 + (Math.random() * 2 - 1) * randomness;

      const baseFreq = recipe.baseFrequency * pitchFactor;
      const endFreq =
        (recipe.endFrequency ?? recipe.baseFrequency) * pitchFactor;

      const noiseMix = Math.max(0, Math.min(1, recipe.noiseMix ?? 0));
      const toneMix = 1 - noiseMix;

      // 1. Tonal Component (Resonant Tone with Pitch Envelope)
      if (toneMix > 0.01) {
        const osc = ctx.createOscillator();
        const toneGain = ctx.createGain();

        osc.type = recipe.oscillatorType ?? "sine";
        osc.frequency.setValueAtTime(baseFreq, now);

        if (recipe.endFrequency !== undefined) {
          osc.frequency.exponentialRampToValueAtTime(
            Math.max(20, endFreq),
            now + duration,
          );
        }

        const peakToneVolume = volume * toneMix * 0.7;
        toneGain.gain.setValueAtTime(0.0001, now);
        toneGain.gain.linearRampToValueAtTime(peakToneVolume, now + attack);
        toneGain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

        osc.connect(toneGain);
        toneGain.connect(ctx.destination);

        osc.start(now);
        osc.stop(now + duration + 0.01);
      }

      // 2. Noise / Transient Component (Bandpassed Noise Burst)
      if (noiseMix > 0.01) {
        const sampleCount = Math.floor(ctx.sampleRate * duration);
        const noiseBuffer = ctx.createBuffer(1, sampleCount, ctx.sampleRate);
        const data = noiseBuffer.getChannelData(0);

        for (let i = 0; i < sampleCount; i++) {
          data[i] = Math.random() * 2 - 1;
        }

        const noiseSource = ctx.createBufferSource();
        noiseSource.buffer = noiseBuffer;

        // Bandpass filter isolates the characteristic transient frequency band
        const filter = ctx.createBiquadFilter();
        filter.type = "bandpass";
        filter.frequency.setValueAtTime(
          (recipe.noiseFrequency ?? 2500) * pitchFactor,
          now,
        );
        filter.Q.value = recipe.noiseQ ?? 3.0;

        const noiseGain = ctx.createGain();
        const peakNoiseVolume = volume * noiseMix * 0.5;

        noiseGain.gain.setValueAtTime(peakNoiseVolume, now);
        noiseGain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

        noiseSource.connect(filter);
        filter.connect(noiseGain);
        noiseGain.connect(ctx.destination);

        noiseSource.start(now);
        noiseSource.stop(now + duration + 0.01);
      }
    } catch (e) {
      console.warn("AudioSynthesizer play error:", e);
    }
  }
}
