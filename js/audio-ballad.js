/* ==========================================================================
   CLEAN SINGLE-TRACK BALLAD AUDIO ENGINE — 《月亮代表我的心》
   - Zero echo / zero delay slap-back (pure clean direct tone)
   - Single unified beat scheduler (impossible to drift or overlap)
   - Tracks & stops all active oscillators immediately on pause/switch
   - Strict single-source lock: either clean Piano Ballad OR loaded MP3 (never both)
   ========================================================================== */

(function () {
  const NOTE_FREQ = {
    C3: 130.81, D3: 146.83, E3: 164.81, F3: 174.61, G3: 196.00, A3: 220.00, B3: 246.94,
    C4: 261.63, D4: 293.66, E4: 329.63, F4: 349.23, G4: 392.00, A4: 440.00, B4: 493.88,
    C5: 523.25, D5: 587.33, E5: 659.25, F5: 698.46, G5: 783.99,
  };

  // Unified Single-Clock Score of 《月亮代表我的心》 (1 = C, 4/4, 66 BPM)
  // Format: [melodyNote | null, beats, optionalLeftHandChordNotes]
  const SCORE = [
    // Pickup
    ['G3', 0.5, null],

    // Verse A1: 你问我爱你有多深 / 我爱你有几分
    ['C4', 1.5, ['C3', 'G3']], ['E4', 0.5, null], ['G4', 1.5, null], ['C4', 0.5, null],
    ['B3', 1.5, ['E3', 'B3']], ['E4', 0.5, null], ['G4', 2.0, null],
    ['A4', 1.5, ['F3', 'C4']], ['B4', 0.5, null], ['C5', 1.5, null], ['A4', 0.5, null],
    ['G4', 3.0, ['C3', 'G3']], ['E4', 0.5, null], ['D4', 0.5, null],

    // 我的情也真 / 我的爱也真 / 月亮代表我的心
    ['C4', 1.5, ['D3', 'A3']], ['C4', 0.5, null], ['C4', 1.0, null], ['E4', 0.5, null], ['D4', 0.5, null],
    ['C4', 1.5, ['F3', 'C4']], ['C4', 0.5, null], ['C4', 1.0, null], ['D4', 0.5, null], ['E4', 0.5, null],
    ['D4', 1.5, ['G3', 'B3']], ['C4', 0.5, null], ['A3', 1.0, null], ['E4', 0.5, null], ['D4', 0.5, null],
    ['D4', 3.5, ['G3', 'B3']], ['G3', 0.5, null],

    // Verse A2: 你问我爱你有多深 / 我爱你有几分
    ['C4', 1.5, ['C3', 'G3']], ['E4', 0.5, null], ['G4', 1.5, null], ['C4', 0.5, null],
    ['B3', 1.5, ['E3', 'B3']], ['E4', 0.5, null], ['G4', 2.0, null],
    ['A4', 1.5, ['F3', 'C4']], ['B4', 0.5, null], ['C5', 1.5, null], ['A4', 0.5, null],
    ['G4', 3.0, ['C3', 'G3']], ['E4', 0.5, null], ['D4', 0.5, null],

    // 我的情不移 / 我的爱不变 / 月亮代表我的心
    ['C4', 1.5, ['D3', 'A3']], ['C4', 0.5, null], ['C4', 1.0, null], ['E4', 0.5, null], ['D4', 0.5, null],
    ['C4', 1.5, ['F3', 'C4']], ['C4', 0.5, null], ['C4', 1.0, null], ['D4', 0.5, null], ['E4', 0.5, null],
    ['D4', 1.5, ['G3', 'B3']], ['C4', 0.5, null], ['A3', 1.0, null], ['B3', 1.0, null],
    ['C4', 3.5, ['C3', 'G3']], ['E4', 0.5, null],

    // Bridge: 轻轻的一个吻 / 已经打动我的心 / 深深的一段情 / 教我思念到如今
    ['G4', 1.0, ['E3', 'B3']], ['E4', 0.5, null], ['D4', 0.5, null], ['C4', 1.0, null], ['D4', 0.5, null], ['E4', 0.5, null],
    ['E4', 1.5, ['A3', 'E4']], ['D4', 0.5, null], ['C4', 1.0, null], ['A3', 1.0, null],
    ['F4', 1.0, ['F3', 'C4']], ['A4', 0.5, null], ['G4', 0.5, null], ['E4', 1.0, null], ['D4', 0.5, null], ['C4', 0.5, null],
    ['D4', 3.5, ['G3', 'B3']], ['G3', 0.5, null],

    // Final Refrain: 你去想一想 / 你去看一看 / 月亮代表我的心
    ['C4', 1.5, ['C3', 'G3']], ['E4', 0.5, null], ['G4', 1.5, null], ['C4', 0.5, null],
    ['B3', 1.5, ['E3', 'B3']], ['E4', 0.5, null], ['G4', 2.0, null],
    ['A4', 1.5, ['F3', 'C4']], ['B4', 0.5, null], ['C5', 1.5, null], ['A4', 0.5, null],
    ['G4', 3.0, ['C3', 'G3']], ['E4', 0.5, null], ['D4', 0.5, null],
    ['C4', 1.5, ['D3', 'A3']], ['C4', 0.5, null], ['C4', 1.0, null], ['E4', 0.5, null], ['D4', 0.5, null],
    ['C4', 1.5, ['F3', 'C4']], ['C4', 0.5, null], ['C4', 1.0, null], ['D4', 0.5, null], ['E4', 0.5, null],
    ['D4', 1.5, ['G3', 'B3']], ['C4', 0.5, null], ['A3', 1.0, null], ['B3', 1.0, null],
    ['C4', 3.5, ['C3', 'G3']], [null, 1.0, null],
  ];

  const BalladAudio = {
    ctx: null,
    masterGain: null,
    activeOscs: [],
    stepTimer: null,
    stepIdx: 0,
    bpm: 66,
    isPlaying: false,
    volume: 0.65,
    mode: 'synth', // strictly 'synth' OR 'mp3' (never both!)
    htmlAudio: null,
    customTrackName: '',
    sessionToken: 0,

    initCtx: function () {
      if (this.ctx) return;
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.volume;
      // Direct clean output — ZERO echo / ZERO delay overlap
      this.masterGain.connect(this.ctx.destination);
    },

    stopAllOscs: function () {
      for (let i = 0; i < this.activeOscs.length; i++) {
        try {
          this.activeOscs[i].stop();
          this.activeOscs[i].disconnect();
        } catch (e) {
          // Already stopped
        }
      }
      this.activeOscs = [];
    },

    // Clean Warm Solo Piano Note (No echo, natural soft acoustic decay)
    playTone: function (freq, durationSec, peakGain, isBass) {
      if (!this.ctx || !freq) return;
      const now = this.ctx.currentTime;

      const osc = this.ctx.createOscillator();
      osc.type = isBass ? 'sine' : 'triangle';
      osc.frequency.setValueAtTime(freq, now);

      const filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(isBass ? 480 : 1650, now);
      filter.frequency.exponentialRampToValueAtTime(isBass ? 240 : 520, now + Math.max(durationSec, 0.5));

      const env = this.ctx.createGain();
      env.gain.setValueAtTime(0.0001, now);
      env.gain.linearRampToValueAtTime(peakGain, now + 0.022);
      env.gain.exponentialRampToValueAtTime(0.0001, now + durationSec + 0.28);

      osc.connect(filter);
      filter.connect(env);
      env.connect(this.masterGain);

      const endT = now + durationSec + 0.32;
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
            this.playTone(NOTE_FREQ[cn], beatSec * 3.6, 0.07, true);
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
      // Strictly play ONLY the single active source (MP3 if loaded, else single Piano Ballad)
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
      // Stop everything cleanly first so zero overlap can occur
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

    // Keep silent on Spacebar resonance so it never layers extra notes over the song!
    playResonanceChime: function () {},
  };

  window.BalladAudio = BalladAudio;
})();
