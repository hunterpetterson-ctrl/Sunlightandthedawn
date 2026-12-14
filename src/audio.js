// Procedural Retro-Modern Web Audio Synthesizer & Musical Storytelling Engine
// Warm low-pass filtered SNES/Indie RPG tones (Zelda: A Link to the Past / Chrono Trigger / Secret of Mana)
class SoundEngine {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.warmFilter = null;
    this.muted = false;
    this.musicPlaying = false;
    this.musicTimer = null;
    this.step = 0;
    this.mode = 'title'; // 'title' | 'fantasy' | 'suburbs' | 'boss'
  }

  init() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      this.ctx = new AudioCtx();

      // Warm Low-Pass Filter so melodies sound rich, woody, and musical (zero harsh piercing buzz!)
      this.warmFilter = this.ctx.createBiquadFilter();
      this.warmFilter.type = 'lowpass';
      this.warmFilter.frequency.value = 1850;
      this.warmFilter.Q.value = 0.7;

      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0.85;

      this.warmFilter.connect(this.masterGain);
      this.masterGain.connect(this.ctx.destination);
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  toggleMute() {
    this.muted = !this.muted;
    return this.muted;
  }

  setMode(mode) {
    if (this.mode !== mode) {
      this.mode = mode;
      this.step = 0;
    }
  }

  startMusic() {
    this.init();
    if (this.musicPlaying) return;
    this.musicPlaying = true;
    // Slower, expressive storytelling tempo (~98 BPM eighth-notes = 285ms per step)
    const tempoMs = 285;
    this.musicTimer = setInterval(() => {
      if (this.muted || !this.ctx || this.ctx.state !== 'running') return;
      this.playMusicStep(this.step++);
    }, tempoMs);
  }

  stopMusic() {
    this.musicPlaying = false;
    if (this.musicTimer) {
      clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
  }

  playMusicStep(step) {
    const now = this.ctx.currentTime;
    const idx = step % 32;

    // Note frequency lookup table (D Minor / F Major / G Dorian storytelling palette)
    const N = {
      D2: 73.42, F2: 87.31, G2: 98.00, A2: 110.00, Bb2: 116.54, C3: 130.81,
      D3: 146.83, E3: 164.81, F3: 174.61, G3: 196.00, A3: 220.00, Bb3: 233.08, C4: 261.63,
      D4: 293.66, E4: 329.63, F4: 349.23, G4: 392.00, A4: 440.00, Bb4: 466.16, C5: 523.25,
      D5: 587.33, E5: 659.25, F5: 698.46, G5: 783.99, A5: 880.00
    };

    if (this.mode === 'fantasy' || this.mode === 'title') {
      // "Ballad of the Sacred Juniper Tree" — 32-step lyrical flute & harp theme (0 means sustain/rest)
      const melody = [
        // Bar 1 (Dm): Rising heroic call
        N.D4, N.F4, N.A4, 0, N.G4, N.F4, N.E4, N.D4,
        // Bar 2 (BbMaj7): Soaring elven answer
        N.F4, N.A4, N.D5, 0, N.C5, N.A4, N.G4, 0,
        // Bar 3 (F -> C): Warm harmonic resolution (NO jarring pitch shift!)
        N.A4, N.C5, N.F5, 0, N.E5, N.C5, N.D5, N.A4,
        // Bar 4 (Gm -> A7 -> Dm): Mystical cadence back to the Juniper Grove
        N.Bb4, N.A4, N.G4, N.F4, N.E4, 0, N.D4, 0
      ];
      const harpArp = [
        N.A3, N.D4, N.F4, N.D4, N.A3, N.D4, N.F4, N.D4,
        N.Bb3, N.D4, N.F4, N.D4, N.Bb3, N.D4, N.F4, N.D4,
        N.F3, N.A3, N.C4, N.A3, N.G3, N.C4, N.E4, N.C4,
        N.G3, N.Bb3, N.D4, N.Bb3, N.A3, N.C4, N.E4, N.A3
      ];
      const bassLine = [
        N.D3, 0, 0, 0, N.D3, 0, N.A2, 0,
        N.Bb2, 0, 0, 0, N.Bb2, 0, N.F2, 0,
        N.F2, 0, 0, 0, N.C3, 0, N.G2, 0,
        N.G2, 0, N.A2, 0, N.D3, 0, 0, 0
      ];

      // 1. Expressive Ocarina / Flute Lead (warm sine + triangle blend)
      const mNote = melody[idx];
      if (mNote) {
        this.warmTone(mNote, 'sine', 0.48, 0.065, now);
        this.warmTone(mNote * 0.5, 'triangle', 0.42, 0.025, now);
      }

      // 2. Gentle Celtic Harp Arpeggio
      const hNote = harpArp[idx];
      if (hNote) {
        this.warmTone(hNote, 'triangle', 0.24, 0.028, now);
      }

      // 3. Deep Warm Cello Bass
      const bNote = bassLine[idx];
      if (bNote) {
        this.warmTone(bNote, 'triangle', 0.55, 0.06, now);
      }
    } else if (this.mode === 'suburbs') {
      // "Twilight on Juniper Lane" — Nostalgic EarthBound / Stranger Things warm synth-wave groove
      const melody = [
        N.D4, 0, N.F4, N.G4, N.A4, 0, N.G4, N.F4,
        N.D4, 0, N.C4, N.D4, N.F4, 0, 0, 0,
        N.G4, 0, N.A4, N.C5, N.D5, 0, N.C5, N.A4,
        N.G4, N.F4, N.D4, N.F4, N.G4, 0, 0, 0
      ];
      const bassLine = [
        N.D2, N.D3, N.D2, N.D3, N.F2, N.F3, N.G2, N.G3,
        N.Bb2, N.Bb3, N.Bb2, N.Bb3, N.C3, N.C4, N.A2, N.A3,
        N.G2, N.G3, N.G2, N.G3, N.Bb2, N.Bb3, N.C3, N.C4,
        N.D2, N.D3, N.F2, N.G2, N.D2, 0, N.D3, 0
      ];

      const mNote = melody[idx];
      if (mNote) {
        this.warmTone(mNote, 'triangle', 0.36, 0.06, now);
        this.warmTone(mNote * 1.003, 'sine', 0.36, 0.04, now);
      }
      const bNote = bassLine[idx];
      if (bNote) {
        this.warmTone(bNote, 'triangle', 0.25, 0.055, now);
      }
      if (idx % 4 === 2) {
        this.noise(0.03, 0.015);
      }
    } else {
      // "Clash of the Eternal Ember" — Dramatic Orchestral SNES Boss Theme
      const melody = [
        N.D4, N.F4, N.A4, N.D4, N.Bb4, N.A4, N.G4, N.F4,
        N.E4, N.G4, N.Bb4, N.A4, N.F4, N.E4, N.D4, 0,
        N.D5, N.C5, N.Bb4, N.A4, N.G4, N.F4, N.E4, N.D4,
        N.F4, N.E4, N.D4, N.C4, N.D4, 0, 0, 0
      ];
      const bassLine = [
        N.D2, N.D2, N.A2, N.D2, N.Bb2, N.Bb2, N.F2, N.G2,
        N.A2, N.A2, N.E2 || 82.41, N.A2, N.D2, N.F2, N.G2, N.A2
      ];
      const mNote = melody[idx];
      if (mNote) {
        this.warmTone(mNote, 'triangle', 0.28, 0.065, now);
        this.warmTone(mNote * 0.5, 'sine', 0.28, 0.04, now);
      }
      const bNote = bassLine[idx % bassLine.length];
      if (bNote) {
        this.warmTone(bNote, 'triangle', 0.24, 0.065, now);
      }
    }
  }

  warmTone(freq, type = 'triangle', duration = 0.25, gainVal = 0.06, startTime = null) {
    if (this.muted) return;
    this.init();
    if (!this.ctx) return;
    const t = startTime || this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);

    // Smooth attack & warm release envelope (no harsh clicks)
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.linearRampToValueAtTime(gainVal, t + 0.025);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + duration);

    osc.connect(gain);
    gain.connect(this.warmFilter || this.ctx.destination);
    osc.start(t);
    osc.stop(t + duration + 0.02);
  }

  tone(freq, type = 'triangle', duration = 0.12, gainVal = 0.08, startTime = null, slideTo = null) {
    if (this.muted) return;
    this.init();
    if (!this.ctx) return;
    const t = startTime || this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    if (slideTo) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t + duration);
    }
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.linearRampToValueAtTime(gainVal, t + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + duration);
    osc.connect(gain);
    gain.connect(this.warmFilter || this.ctx.destination);
    osc.start(t);
    osc.stop(t + duration + 0.015);
  }

  noise(duration = 0.1, gainVal = 0.06) {
    if (this.muted) return;
    this.init();
    if (!this.ctx) return;
    const bufferSize = Math.floor(this.ctx.sampleRate * duration);
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    const noiseNode = this.ctx.createBufferSource();
    noiseNode.buffer = buffer;
    const gain = this.ctx.createGain();
    const t = this.ctx.currentTime;
    gain.gain.setValueAtTime(gainVal, t);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + duration);
    noiseNode.connect(gain);
    gain.connect(this.warmFilter || this.ctx.destination);
    noiseNode.start(t);
  }

  // Zelda / Chrono Trigger Storybook Page-Turn Chime between Dialogue Boxes!
  sfxDialoguePage() {
    if (this.muted) return;
    this.init();
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    this.warmTone(587.33, 'sine', 0.14, 0.07, t);        // D5
    this.warmTone(880.00, 'triangle', 0.18, 0.07, t + 0.055); // A5
    this.warmTone(1174.66, 'sine', 0.24, 0.06, t + 0.11);     // D6
  }

  // Soft Typewriter Voice Tick for Dialogue Characters
  sfxDialogueTick(isBoss = false) {
    if (this.muted) return;
    this.init();
    if (!this.ctx) return;
    const base = isBoss ? 190 : 480;
    this.warmTone(base + Math.random() * 90, 'sine', 0.035, 0.025);
  }

  sfxJump(isDouble = false) {
    this.tone(isDouble ? 440 : 280, 'triangle', 0.14, 0.08, null, isDouble ? 880 : 580);
  }

  sfxBounce() {
    if (this.muted) return;
    this.init();
    const t = this.ctx.currentTime;
    this.tone(210, 'sine', 0.22, 0.11, t, 720);
    this.warmTone(523.25, 'triangle', 0.14, 0.06, t + 0.05);
  }

  sfxGateUnlock() {
    if (this.muted) return;
    this.init();
    const t = this.ctx.currentTime;
    this.noise(0.18, 0.05);
    this.tone(120, 'triangle', 0.35, 0.08, t, 85);
    this.warmTone(587.33, 'triangle', 0.11, 0.09, t);
    this.warmTone(880.0, 'triangle', 0.13, 0.1, t + 0.08);
    this.warmTone(1174.66, 'sine', 0.28, 0.11, t + 0.16);
  }

  sfxGateLocked() {
    if (this.muted) return;
    this.init();
    const t = this.ctx.currentTime;
    this.tone(260, 'triangle', 0.06, 0.07, t, 180);
    this.tone(195, 'triangle', 0.07, 0.06, t + 0.05, 140);
  }

  sfxDash() {
    this.noise(0.09, 0.045);
    this.tone(620, 'triangle', 0.12, 0.08, null, 210);
  }

  sfxSwap() {
    if (this.muted) return;
    this.init();
    const t = this.ctx.currentTime;
    this.warmTone(330, 'sine', 0.11, 0.09, t);
    this.warmTone(660, 'triangle', 0.16, 0.09, t + 0.06);
  }

  sfxArrow(comboStep = 1) {
    if (comboStep === 3) {
      this.tone(880, 'triangle', 0.32, 0.11, null, 240);
      this.tone(1320, 'sine', 0.32, 0.08, null, 440);
    } else {
      this.tone(720 + comboStep * 90, 'triangle', 0.09, 0.08, null, 310);
    }
  }

  sfxBatSwing(comboStep = 1, sweetSpot = false) {
    if (sweetSpot) {
      this.noise(0.14, 0.1);
      this.warmTone(523.25, 'triangle', 0.14, 0.11);
      if (this.ctx) {
        const t = this.ctx.currentTime;
        this.warmTone(659.25, 'triangle', 0.14, 0.11, t + 0.07);
        this.warmTone(783.99, 'triangle', 0.18, 0.12, t + 0.14);
        this.warmTone(1046.5, 'sine', 0.35, 0.13, t + 0.21);
      }
    } else {
      this.noise(0.06, 0.05);
      this.tone(240 - comboStep * 30, 'triangle', 0.11, 0.09, null, 90);
    }
  }

  sfxParry() {
    if (this.muted) return;
    this.init();
    const t = this.ctx.currentTime;
    this.warmTone(880, 'triangle', 0.1, 0.11, t);
    this.warmTone(1320, 'sine', 0.22, 0.12, t + 0.05);
  }

  sfxHit() {
    this.noise(0.05, 0.06);
    this.tone(170, 'triangle', 0.08, 0.08, null, 75);
  }

  sfxGem() {
    if (this.muted) return;
    this.init();
    const t = this.ctx.currentTime;
    this.warmTone(987.77, 'sine', 0.09, 0.08, t);
    this.warmTone(1318.51, 'sine', 0.16, 0.09, t + 0.06);
  }

  sfxBunnyPurify() {
    if (this.muted) return;
    this.init();
    const t = this.ctx.currentTime;
    this.warmTone(587.33, 'triangle', 0.1, 0.08, t);
    this.warmTone(880.0, 'triangle', 0.14, 0.09, t + 0.07);
    this.warmTone(1174.66, 'sine', 0.2, 0.1, t + 0.14);
  }

  sfxSkillCast() {
    if (this.muted) return;
    this.init();
    const t = this.ctx.currentTime;
    this.warmTone(440, 'triangle', 0.14, 0.09, t);
    this.warmTone(660, 'sine', 0.24, 0.1, t + 0.06);
  }

  sfxBossRoar() {
    this.noise(0.22, 0.08);
    this.tone(110, 'triangle', 0.42, 0.12, null, 48);
  }

  sfxPurchase() {
    if (this.muted) return;
    this.init();
    const t = this.ctx.currentTime;
    // Zelda-style 4-note Treasure & Cash Register Fanfare!
    this.warmTone(587.33, 'triangle', 0.11, 0.1, t);
    this.warmTone(739.99, 'triangle', 0.11, 0.1, t + 0.07);
    this.warmTone(880.0, 'triangle', 0.13, 0.11, t + 0.14);
    this.warmTone(1174.66, 'sine', 0.35, 0.13, t + 0.21);
  }
}

window.sound = new SoundEngine();
