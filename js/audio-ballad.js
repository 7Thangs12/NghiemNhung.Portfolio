/* ==========================================================================
   CLEAN SINGLE-TRACK K-POP SYNTH-PIANO ENGINE — "Love Options" (연애의 조건 · BESTie)
   - Key: G Minor (Eb – F – Gm – Dm progression), upbeat ~120 BPM
   - Zero echo / zero delay overlap (crisp bright pop-piano + soft warm pad)
   - Tracks & stops all active oscillators cleanly on pause/switch
   - Strict single-source lock: either built-in Love Options synth OR loaded MP3
   ========================================================================== */

(function () {
  const NOTE_FREQ = {
    D3: 146.83, Eb3: 155.56, F3: 174.61, G3: 196.00, A3: 220.00, Bb3: 233.08, C4: 261.63,
    D4: 293.66, Eb4: 311.13, F4: 349.23, G4: 392.00, A4: 440.00, Bb4: 466.16, C5: 523.25,
    D5: 587.33, Eb5: 622.25, F5: 698.46, G5: 783.99,
  };

  // Upbeat Catchy Pop Arrangement inspired by "Love Options" (연애의 조건 · BESTie, G minor, 120 BPM)
  // Progression: Eb -> F -> Gm -> Dm
  // Format: [melodyNote | null, beats, optionalChordNotes]
  const SCORE = [
    // Intro Brass-Pop Hook (Eb -> F -> Gm -> Dm)
    ['G4', 0.5, ['Eb3', 'Bb3']], ['Bb4', 0.5, null], ['D5', 0.75, null], ['C5', 0.75, null], ['Bb4', 0.5, null], ['G4', 1.0, null],
    ['A4', 0.5, ['F3', 'C4']], ['C5', 0.5, null], ['F5', 0.75, null], ['Eb5', 0.75, null], ['D5', 0.5, null], ['C5', 1.0, null],
    ['Bb4', 0.5, ['G3', 'D4']], ['D5', 0.5, null], ['G5', 0.75, null], ['F5', 0.75, null], ['D5', 0.5, null], ['Bb4', 1.0, null],
    ['A4', 1.0, ['D3', 'A3']], ['G4', 0.5, null], ['F4', 0.5, null], ['D4', 1.5, null], [null, 0.5, null],

    // Verse A — Bouncy Rhythmic Phrasing
    ['Bb4', 0.5, ['Eb3', 'Bb3']], ['Bb4', 0.5, null], ['G4', 0.5, null], ['Bb4', 0.5, null], ['C5', 1.0, null], ['Bb4', 0.5, null], ['G4', 0.5, null],
    ['A4', 0.5, ['F3', 'C4']], ['A4', 0.5, null], ['F4', 0.5, null], ['A4', 0.5, null], ['C5', 1.0, null], ['Bb4', 0.5, null], ['A4', 0.5, null],
    ['G4', 0.5, ['G3', 'D4']], ['G4', 0.5, null], ['Bb4', 0.5, null], ['D5', 0.5, null], ['C5', 0.75, null], ['Bb4', 0.75, null], ['G4', 0.5, null],
    ['A4', 1.5, ['D3', 'A3']], ['F4', 0.5, null], ['G4', 1.5, null], [null, 0.5, null],

    // Pre-Chorus Lift
    ['Eb4', 0.5, ['Eb3', 'Bb3']], ['G4', 0.5, null], ['Bb4', 0.5, null], ['C5', 0.5, null], ['D5', 1.5, null], ['C5', 0.5, null],
    ['F4', 0.5, ['F3', 'C4']], ['A4', 0.5, null], ['C5', 0.5, null], ['D5', 0.5, null], ['Eb5', 1.5, null], ['D5', 0.5, null],
    ['D5', 0.5, ['G3', 'D4']], ['C5', 0.5, null], ['Bb4', 0.5, null], ['C5', 0.5, null], ['D5', 1.0, null], ['G5', 1.0, null],
    ['F5', 1.5, ['D3', 'A3']], ['D5', 0.5, null], ['A4', 1.5, null], [null, 0.5, null],

    // Chorus — Bright Memorable Love Options Refrain
    ['G5', 0.5, ['Eb3', 'Bb3']], ['F5', 0.5, null], ['Eb5', 0.5, null], ['D5', 0.5, null], ['Bb4', 0.75, null], ['C5', 0.75, null], ['D5', 0.5, null],
    ['F5', 0.5, ['F3', 'C4']], ['Eb5', 0.5, null], ['D5', 0.5, null], ['C5', 0.5, null], ['A4', 0.75, null], ['Bb4', 0.75, null], ['C5', 0.5, null],
    ['D5', 0.5, ['G3', 'D4']], ['D5', 0.5, null], ['Bb4', 0.5, null], ['G4', 0.5, null], ['Bb4', 0.75, null], ['D5', 0.75, null], ['C5', 0.5, null],
    ['A4', 1.0, ['D3', 'A3']], ['Bb4', 0.5, null], ['C5', 0.5, null], ['D5', 1.5, null], [null, 0.5, null],

    // Chorus Tag Resolution
    ['Eb5', 0.5, ['Eb3', 'Bb3']], ['D5', 0.5, null], ['C5', 0.5, null], ['Bb4', 0.5, null], ['G4', 1.0, null], ['Bb4', 1.0, null],
    ['C5', 0.5, ['F3', 'C4']], ['D5', 0.5, null], ['Eb5', 0.5, null], ['C5', 0.5, null], ['A4', 1.0, null], ['C5', 1.0, null],
    ['Bb4', 0.5, ['G3', 'D4']], ['A4', 0.5, null], ['G4', 0.5, null], ['Bb4', 0.5, null], ['D5', 1.5, null], ['C5', 0.5, null],
    ['G4', 2.5, ['G3', 'D4']], [null, 1.5, null],
  ];

  const BalladAudio = {
    ctx: null,
    masterGain: null,
    activeOscs: [],
    stepTimer: null,
    stepIdx: 0,
    bpm: 120,
    isPlaying: false,
    volume: 0.65,
    mode: 'synth', // strictly 'synth' OR 'mp3' (never both)
    htmlAudio: null,
    customTrackName: '',
    sessionToken: 0,

    initCtx: function () {
      if (this.ctx) return;
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.volume;
      this.masterGain.connect(this.ctx.destination);
    },

    stopAllOscs: function () {
      for (let i = 0; i < this.activeOscs.length; i++) {
        try {
          this.activeOscs[i].stop();
          this.activeOscs[i].disconnect();
        } catch (e) {}
      }
      this.activeOscs = [];
    },

    // Bright Pop Electric-Piano / Soft Brass-Synth Tone
    playTone: function (freq, durationSec, peakGain, isBass) {
      if (!this.ctx || !freq) return;
      const now = this.ctx.currentTime;

      const osc = this.ctx.createOscillator();
      osc.type = isBass ? 'sine' : 'triangle';
      osc.frequency.setValueAtTime(freq, now);

      const filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(isBass ? 520 : 2400, now);
      filter.frequency.exponentialRampToValueAtTime(isBass ? 260 : 780, now + Math.max(durationSec, 0.35));

      const env = this.ctx.createGain();
      env.gain.setValueAtTime(0.0001, now);
      env.gain.linearRampToValueAtTime(peakGain, now + 0.015);
      env.gain.exponentialRampToValueAtTime(0.0001, now + durationSec + 0.22);

      osc.connect(filter);
      filter.connect(env);
      env.connect(this.masterGain);

      const endT = now + durationSec + 0.26;
      osc.start(now);
      osc.stop(endT);

      this.activeOscs.push(osc);
      osc.onended = () => {
        const idx = this.activeOscs.indexOf(osc);
        if (idx !== -1) this.activeOscs.splice(idx, 1);
      };
    },

    scheduleNextStep: function (token) {
      if (!this.isPlaying || this.mode !== 'synth' || token !== this.sessionToken) return;

      const beatSec = 60 / this.bpm;
      const [note, beats, chord] = SCORE[this.stepIdx];
      const durSec = beats * beatSec;

      if (note && NOTE_FREQ[note]) {
        this.playTone(NOTE_FREQ[note], durSec, 0.24, false);
      }
      if (chord && chord.length) {
        chord.forEach((cn) => {
          if (NOTE_FREQ[cn]) {
            this.playTone(NOTE_FREQ[cn], beatSec * 3.4, 0.08, true);
          }
        });
      }

      this.stepIdx = (this.stepIdx + 1) % SCORE.length;
      this.stepTimer = setTimeout(() => this.scheduleNextStep(token), durSec * 1000);
    },

    startSynth: function () {
      this.stop();
      this.initCtx();
      if (this.ctx.state === 'suspended') this.ctx.resume();

      this.mode = 'synth';
      this.isPlaying = true;
      this.stepIdx = 0;
      const token = ++this.sessionToken;
      this.scheduleNextStep(token);
    },

    start: function () {
      if (this.mode === 'mp3' && this.htmlAudio) {
        this.stopAllOscs();
        clearTimeout(this.stepTimer);
        this.stepTimer = null;
        this.htmlAudio.volume = this.volume;
        this.isPlaying = true;
        this.htmlAudio.play().catch(() => this.startSynth());
        return;
      }
      this.startSynth();
    },

    stop: function () {
      this.isPlaying = false;
      this.sessionToken++;
      clearTimeout(this.stepTimer);
      this.stepTimer = null;
      this.stopAllOscs();
      if (this.htmlAudio) {
        this.htmlAudio.pause();
      }
    },

    toggle: function () {
      if (this.isPlaying) {
        this.stop();
        return false;
      }
      this.start();
      return true;
    },

    setVolume: function (val) {
      this.volume = Math.max(0, Math.min(1, Number(val)));
      if (this.masterGain) this.masterGain.gain.value = this.volume;
      if (this.htmlAudio) this.htmlAudio.volume = this.volume;
    },

    loadLocalMp3File: function (file, onLoaded) {
      if (!file) return;
      this.stop();
      if (this.htmlAudio) {
        this.htmlAudio.pause();
        this.htmlAudio.src = '';
      }
      const url = URL.createObjectURL(file);
      this.htmlAudio = new Audio(url);
      this.htmlAudio.loop = true;
      this.htmlAudio.volume = this.volume;
      this.mode = 'mp3';
      this.customTrackName = file.name.replace(/\.[^.]+$/, '');
      this.isPlaying = true;
      this.htmlAudio.play().then(() => {
        if (typeof onLoaded === 'function') onLoaded(this.customTrackName);
      }).catch(() => {
        this.startSynth();
      });
    },

    playResonanceChime: function () {},
  };

  window.BalladAudio = BalladAudio;
})();
