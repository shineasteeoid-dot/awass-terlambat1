/**
 * SCHOOL SURVIVAL - Web Audio Chiptune Synthesizer
 * Zero external audio assets required; works offline & online reliably.
 */
(function (global) {
  'use strict';

  const { STORAGE_KEYS } = global.SchoolSurvival.CONFIG;

  class SoundManager {
    constructor() {
      this.ctx = null;
      this.musicTimer = null;
      this.stepIndex = 0;
      this.isPlayingMusic = false;

      // Load persisted preferences
      const saved = this._loadPrefs();
      this.muted = Boolean(saved.muted);
      this.musicEnabled = saved.musicEnabled !== undefined ? Boolean(saved.musicEnabled) : true;
      this.sfxEnabled = saved.sfxEnabled !== undefined ? Boolean(saved.sfxEnabled) : true;

      // Cheerful 16-bar school arcade melody (MIDI note numbers, 0 = rest)
      this.melody = [
        72, 0, 76, 79, 84, 0, 79, 76,
        74, 0, 77, 81, 79, 0, 76, 0,
        72, 0, 76, 79, 84, 0, 86, 84,
        79, 77, 76, 74, 72, 0, 0, 0
      ];
      this.bass = [
        48, 0, 55, 0, 48, 0, 55, 0,
        53, 0, 60, 0, 55, 0, 48, 0,
        48, 0, 55, 0, 53, 0, 57, 0,
        55, 0, 55, 0, 48, 0, 55, 0
      ];
    }

    _loadPrefs() {
      try {
        const raw = localStorage.getItem(STORAGE_KEYS.SOUND_PREFS);
        return raw ? JSON.parse(raw) : {};
      } catch (_) {
        return {};
      }
    }

    _savePrefs() {
      try {
        localStorage.setItem(
          STORAGE_KEYS.SOUND_PREFS,
          JSON.stringify({
            muted: this.muted,
            musicEnabled: this.musicEnabled,
            sfxEnabled: this.sfxEnabled
          })
        );
      } catch (_) {
        // Ignore storage quota errors
      }
    }

    unlock() {
      if (!this.ctx) {
        const AudioCtx = global.AudioContext || global.webkitAudioContext;
        if (!AudioCtx) return;
        this.ctx = new AudioCtx();
      }
      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
    }

    _midiToFreq(midi) {
      return 440 * Math.pow(2, (midi - 69) / 12);
    }

    _playTone(freq, duration, type, volume, startDelay = 0, slideTo = null) {
      if (!this.ctx || this.muted) return;
      const now = this.ctx.currentTime + startDelay;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      if (slideTo) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(40, slideTo), now + duration);
      }

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(volume, now + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start(now);
      osc.stop(now + duration + 0.02);
    }

    playClick() {
      this.unlock();
      if (!this.sfxEnabled || this.muted) return;
      this._playTone(620, 0.06, 'square', 0.06, 0, 780);
    }

    playCatch(points) {
      this.unlock();
      if (!this.sfxEnabled || this.muted) return;

      if (points >= 20) {
        // A+ Report Card fanfare
        this._playTone(587.33, 0.08, 'triangle', 0.13, 0);
        this._playTone(739.99, 0.08, 'triangle', 0.13, 0.06);
        this._playTone(880, 0.16, 'square', 0.08, 0.12);
      } else if (points >= 15) {
        // Lunch snack
        this._playTone(523.25, 0.07, 'triangle', 0.12, 0);
        this._playTone(783.99, 0.12, 'triangle', 0.12, 0.06);
      } else if (points >= 10) {
        // Golden star
        this._playTone(659.25, 0.07, 'square', 0.07, 0);
        this._playTone(987.77, 0.11, 'triangle', 0.11, 0.05);
      } else {
        // Pencil
        this._playTone(523.25, 0.06, 'triangle', 0.1, 0, 680);
      }
    }

    playLoseLife(reason) {
      this.unlock();
      if (!this.sfxEnabled || this.muted) return;
      if (reason === 'miss') {
        this._playTone(340, 0.14, 'triangle', 0.12, 0, 170);
        this._playTone(210, 0.18, 'sawtooth', 0.06, 0.08, 120);
      } else {
        // Hit by bad item
        this._playTone(280, 0.1, 'sawtooth', 0.09, 0, 140);
        this._playTone(170, 0.18, 'square', 0.08, 0.07, 90);
      }
    }

    playGameOver() {
      this.unlock();
      this.stopMusic();
      if (!this.sfxEnabled || this.muted) return;
      const notes = [
        { f: 440, d: 0.15, t: 0 },
        { f: 415.3, d: 0.15, t: 0.16 },
        { f: 392, d: 0.15, t: 0.32 },
        { f: 329.63, d: 0.42, t: 0.48 }
      ];
      for (const n of notes) {
        this._playTone(n.f, n.d, 'square', 0.08, n.t);
        this._playTone(n.f / 2, n.d, 'triangle', 0.09, n.t);
      }
    }

    startMusic() {
      this.unlock();
      if (this.isPlayingMusic) return;
      this.isPlayingMusic = true;
      this.stepIndex = 0;

      const stepMs = 175;
      this.musicTimer = global.setInterval(() => {
        if (!this.isPlayingMusic || !this.musicEnabled || this.muted || !this.ctx) return;
        if (this.ctx.state !== 'running') return;

        const mNote = this.melody[this.stepIndex % this.melody.length];
        const bNote = this.bass[this.stepIndex % this.bass.length];

        if (mNote > 0) {
          this._playTone(this._midiToFreq(mNote), 0.13, 'triangle', 0.045);
        }
        if (bNote > 0) {
          this._playTone(this._midiToFreq(bNote), 0.14, 'sine', 0.05);
        }
        this.stepIndex += 1;
      }, stepMs);
    }

    stopMusic() {
      this.isPlayingMusic = false;
      if (this.musicTimer) {
        global.clearInterval(this.musicTimer);
        this.musicTimer = null;
      }
    }

    toggleMute() {
      this.muted = !this.muted;
      this._savePrefs();
      return this.muted;
    }

    setMusicEnabled(enabled) {
      this.musicEnabled = Boolean(enabled);
      this._savePrefs();
    }

    setSfxEnabled(enabled) {
      this.sfxEnabled = Boolean(enabled);
      this._savePrefs();
    }
  }

  global.SchoolSurvival = global.SchoolSurvival || {};
  global.SchoolSurvival.SoundManager = SoundManager;
})(window);
