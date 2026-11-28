// All sound is synthesized with the Web Audio API: no audio files, no network.
// A little beep engine with named effects, plus a mute toggle (M).

const NOTE = {
  jump: [520, 780],
  doubleJump: [660, 990],
  corn: [880, 1174],
  golden: [660, 880, 1320],
  pie: [523, 659, 784, 1046],
  hit: [140, 90],
  caught: [392, 330, 262, 196],
  escaped: [523, 659, 784, 1046, 1318],
  click: [700],
  stage: [440, 587, 880],
};

export class SoundBank {
  constructor() {
    this.context = null;
    this.master = null;
    this.muted = false;
  }

  // Browsers only allow audio after a user gesture; call from the first input.
  unlock() {
    if (this.context) {
      if (this.context.state === 'suspended') this.context.resume();
      return;
    }
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return;
    this.context = new AudioContext();
    this.master = this.context.createGain();
    this.master.gain.value = 0.22;
    this.master.connect(this.context.destination);
  }

  toggleMute() {
    this.muted = !this.muted;
    if (this.master) this.master.gain.value = this.muted ? 0 : 0.22;
    return this.muted;
  }

  tone(freq, startAt, length, type, volume) {
    if (!this.context || this.muted) return;
    const osc = this.context.createOscillator();
    const gain = this.context.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, this.context.currentTime + startAt);
    gain.gain.setValueAtTime(0, this.context.currentTime + startAt);
    gain.gain.linearRampToValueAtTime(volume || 0.5, this.context.currentTime + startAt + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.001, this.context.currentTime + startAt + length);
    osc.connect(gain);
    gain.connect(this.master);
    osc.start(this.context.currentTime + startAt);
    osc.stop(this.context.currentTime + startAt + length + 0.05);
  }

  play(name) {
    if (!this.context || this.muted) return;
    const notes = NOTE[name];
    if (!notes) return;
    const type = name === 'hit' || name === 'caught' ? 'sawtooth' : 'triangle';
    notes.forEach((freq, index) => {
      this.tone(freq, index * 0.09, 0.16, type, name === 'hit' ? 0.7 : 0.45);
    });
    if (name === 'hit') this.tone(70, 0, 0.22, 'sine', 0.8);
  }

  gobble() {
    // The farmer's taunt: three short low clucks.
    if (!this.context || this.muted) return;
    [0, 0.14, 0.28].forEach((at) => this.tone(220, at, 0.09, 'square', 0.25));
  }
}
