import { safeStorage } from './storage.js';

const SOUND_KEY = 'duplostim.sound.v1';

export class AudioService {
  constructor() {
    this.muted = safeStorage.get(SOUND_KEY, 'on') === 'off';
    this.context = null;
    this.master = null;
  }

  unlock() {
    if (this.muted) return null;
    try {
      if (!this.context) {
        const AudioContextClass = window.AudioContext || window.webkitAudioContext;
        if (!AudioContextClass) return null;
        this.context = new AudioContextClass();
        this.master = this.context.createGain();
        this.master.gain.value = 0.35;
        this.master.connect(this.context.destination);
      }
      if (this.context.state === 'suspended') this.context.resume().catch(() => {});
      return this.context;
    } catch {
      return null;
    }
  }

  toggle() {
    this.muted = !this.muted;
    safeStorage.set(SOUND_KEY, this.muted ? 'off' : 'on');
    if (!this.muted) this.unlock();
    return this.muted;
  }

  setMuted(muted) {
    this.muted = Boolean(muted);
    safeStorage.set(SOUND_KEY, this.muted ? 'off' : 'on');
    if (!this.muted) this.unlock();
    return this.muted;
  }

  tone({ frequency, duration = 0.12, type = 'sine', volume = 0.2, delay = 0, slideTo = null }) {
    const context = this.unlock();
    if (!context || this.muted) return;
    const start = context.currentTime + delay;
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(frequency, start);
    if (slideTo) oscillator.frequency.exponentialRampToValueAtTime(slideTo, start + duration);
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(volume, start + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    oscillator.connect(gain);
    gain.connect(this.master);
    oscillator.start(start);
    oscillator.stop(start + duration + 0.02);
    oscillator.onended = () => {
      oscillator.disconnect();
      gain.disconnect();
    };
  }

  flip() {
    this.tone({ frequency: 540, slideTo: 720, duration: 0.08, type: 'triangle', volume: 0.12 });
  }

  match(streak = 1) {
    const base = 620 + Math.min(streak, 6) * 40;
    this.tone({ frequency: base, duration: 0.12, type: 'sine', volume: 0.18 });
    this.tone({ frequency: base * 1.25, duration: 0.16, type: 'sine', volume: 0.16, delay: 0.09 });
    if (streak >= 3) {
      this.tone({ frequency: base * 1.5, duration: 0.2, type: 'triangle', volume: 0.12, delay: 0.18 });
    }
  }

  error() {
    this.tone({ frequency: 260, slideTo: 190, duration: 0.22, type: 'sine', volume: 0.1 });
  }

  pause() {
    this.tone({ frequency: 440, slideTo: 330, duration: 0.12, type: 'triangle', volume: 0.08 });
  }

  win() {
    const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5];
    notes.forEach((frequency, index) => {
      this.tone({
        frequency,
        duration: index === notes.length - 1 ? 0.45 : 0.2,
        type: index % 2 ? 'triangle' : 'sine',
        volume: 0.17,
        delay: index * 0.11,
      });
    });
    this.tone({ frequency: 261.63, duration: 0.5, type: 'sine', volume: 0.08, delay: 0.1 });
  }
}
