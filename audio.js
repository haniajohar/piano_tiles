/**
 * Virtuoso Tiles - High Fidelity Grand Piano Audio Engine
 * Built using the Web Audio API with procedural additive harmonics,
 * acoustic hammer-strike transient simulation, stereo spatialization,
 * and polyphonic voice management.
 */

class PianoAudioEngine {
    constructor() {
        this.ctx = null;
        this.masterGain = null;
        this.reverbNode = null;
        this.activeVoices = new Map(); // key -> active voice object
        this.isMuted = false;
        this.volume = 0.85;

        // Note frequencies lookup cache
        this.noteFrequencies = this._buildFrequencyTable();
    }

    /**
     * Initializes the Web Audio context upon first user interaction
     */
    init() {
        if (this.ctx) {
            if (this.ctx.state === 'suspended') {
                this.ctx.resume();
            }
            return;
        }

        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        this.ctx = new AudioCtx();

        // Master gain
        this.masterGain = this.ctx.createGain();
        this.masterGain.gain.setValueAtTime(this.volume, this.ctx.currentTime);

        // Soundboard warmth filter (subtle low-pass at 12kHz to tame harshness)
        this.warmthFilter = this.ctx.createBiquadFilter();
        this.warmthFilter.type = 'lowpass';
        this.warmthFilter.frequency.setValueAtTime(10000, this.ctx.currentTime);
        this.warmthFilter.Q.setValueAtTime(0.7, this.ctx.currentTime);

        // Subtle room reverb impulse generator
        this.reverbGain = this.ctx.createGain();
        this.reverbGain.gain.setValueAtTime(0.25, this.ctx.currentTime);
        this._setupImpulseReverb();

        // Connect master chain
        this.warmthFilter.connect(this.masterGain);
        this.masterGain.connect(this.ctx.destination);
    }

    _setupImpulseReverb() {
        if (!this.ctx) return;
        try {
            // Generate synthetic 1.2s soft concert hall impulse
            const rate = this.ctx.sampleRate;
            const length = rate * 1.2;
            const impulse = this.ctx.createBuffer(2, length, rate);
            const left = impulse.getChannelData(0);
            const right = impulse.getChannelData(1);

            for (let i = 0; i < length; i++) {
                const decay = Math.exp(-i / (rate * 0.35));
                left[i] = (Math.random() * 2 - 1) * decay;
                right[i] = (Math.random() * 2 - 1) * decay;
            }

            this.convolver = this.ctx.createConvolver();
            this.convolver.buffer = impulse;

            this.warmthFilter.connect(this.convolver);
            this.convolver.connect(this.reverbGain);
            this.reverbGain.connect(this.masterGain);
        } catch (e) {
            console.warn('Impulse reverb failed to initialize:', e);
        }
    }

    /**
     * Generates standard 12-TET frequencies from A0 to C8
     */
    _buildFrequencyTable() {
        const table = {};
        const noteNames = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
        const flatMap = { 'Db': 'C#', 'Eb': 'D#', 'Gb': 'F#', 'Ab': 'G#', 'Bb': 'A#' };

        // A4 is MIDI 69 = 440Hz
        for (let midi = 21; midi <= 108; midi++) {
            const noteIndex = midi % 12;
            const octave = Math.floor(midi / 12) - 1;
            const name = noteNames[noteIndex] + octave;
            const freq = 440 * Math.pow(2, (midi - 69) / 12);
            table[name] = freq;

            // Also support flats
            const sharpName = noteNames[noteIndex];
            for (const [flat, sharp] of Object.entries(flatMap)) {
                if (sharp === sharpName) {
                    table[flat + octave] = freq;
                }
            }
        }
        return table;
    }

    getFrequency(note) {
        if (!note) return 440;
        if (typeof note === 'number') return note;
        const cleaned = note.trim();
        return this.noteFrequencies[cleaned] || 440;
    }

    /**
     * Plays a single piano note with physical overtone harmonics and hammer strike
     * @param {string|number} note - Note name e.g. "E5", "C#4", or frequency in Hz
     * @param {number} duration - Desired duration in seconds (optional)
     * @param {number} velocity - Note velocity/force (0.1 to 1.0)
     * @param {boolean} isHold - If true, sound sustains until releaseNote is called
     * @returns {object} Voice handle with .release() method
     */
    playNote(note, duration = 1.8, velocity = 0.85, isHold = false) {
        if (this.isMuted) return null;
        if (!this.ctx) this.init();
        if (this.ctx.state === 'suspended') this.ctx.resume();

        const now = this.ctx.currentTime;
        const freq = this.getFrequency(note);

        // Acoustic Grand Piano Multi-Harmonic Overtone Profile
        // Higher register notes decay significantly faster than low register
        const octaveEstimate = Math.log2(freq / 55); // A1 is ~55Hz
        const durationScale = Math.max(0.6, 2.5 - octaveEstimate * 0.35);
        const effectiveDuration = duration * durationScale;

        // Voice master gain node
        const voiceGain = this.ctx.createGain();
        voiceGain.gain.setValueAtTime(0.0001, now);

        // Stereo Panning (Grand piano key spatialization: bass left, treble right)
        let panNode = null;
        if (this.ctx.createStereoPanner) {
            panNode = this.ctx.createStereoPanner();
            const pan = Math.max(-0.6, Math.min(0.6, (freq - 440) / 1000));
            panNode.pan.setValueAtTime(pan, now);
        }

        // --- 1. Hammer Strike Percussive Transient (Felt hitting metal) ---
        this._playHammerTransient(now, voiceGain, velocity);

        // --- 2. String Harmonics (Fundamental + Overtones with Inharmonicity) ---
        // Pianos have slight inharmonicity: overtones are slightly sharper than pure integers
        const harmonics = [
            { mult: 1.0, gain: 1.0, decay: 1.0 },      // Fundamental
            { mult: 2.001, gain: 0.65, decay: 0.8 },  // 2nd harmonic (octave)
            { mult: 3.003, gain: 0.35, decay: 0.6 },  // 3rd harmonic (fifth)
            { mult: 4.008, gain: 0.18, decay: 0.45 }, // 4th harmonic (2 octaves)
            { mult: 5.015, gain: 0.09, decay: 0.35 }, // 5th harmonic (major third)
            { mult: 6.025, gain: 0.04, decay: 0.25 }  // 6th harmonic (fifth)
        ];

        const oscillators = [];

        harmonics.forEach(h => {
            const osc = this.ctx.createOscillator();
            const hGain = this.ctx.createGain();

            // Blend of sine and triangle for warm wooden piano body
            osc.type = h.mult === 1.0 ? 'sine' : (h.mult <= 2 ? 'triangle' : 'sine');
            osc.frequency.setValueAtTime(freq * h.mult, now);

            // Envelope for this specific harmonic overtone
            const hVelocityGain = h.gain * velocity;
            const hDecayTime = isHold 
                ? effectiveDuration * h.decay * 1.5 
                : effectiveDuration * h.decay;

            hGain.gain.setValueAtTime(0.0001, now);
            // Ultra-snappy attack (2.5ms)
            hGain.gain.exponentialRampToValueAtTime(Math.max(0.001, hVelocityGain), now + 0.003);
            // Fast hammer-drop phase (first 80ms)
            hGain.gain.exponentialRampToValueAtTime(Math.max(0.001, hVelocityGain * 0.75), now + 0.08);

            if (!isHold) {
                // Natural string vibration decay
                hGain.gain.exponentialRampToValueAtTime(0.0001, now + hDecayTime);
            } else {
                // Sustain at audible plateau for hold tiles
                hGain.gain.exponentialRampToValueAtTime(Math.max(0.001, hVelocityGain * 0.45), now + 0.35);
            }

            osc.connect(hGain);
            hGain.connect(voiceGain);

            osc.start(now);
            if (!isHold) {
                osc.stop(now + hDecayTime + 0.05);
            }
            oscillators.push({ osc, hGain, hVelocityGain, hDecayTime });
        });

        // Master voice gain envelope
        voiceGain.gain.setValueAtTime(0.0001, now);
        voiceGain.gain.linearRampToValueAtTime(velocity, now + 0.003);

        if (!isHold) {
            voiceGain.gain.exponentialRampToValueAtTime(0.0001, now + effectiveDuration);
        }

        // Routing
        if (panNode) {
            voiceGain.connect(panNode);
            panNode.connect(this.warmthFilter);
        } else {
            voiceGain.connect(this.warmthFilter);
        }

        // Voice Handle for hold notes and release
        const voiceHandle = {
            note,
            freq,
            startTime: now,
            released: false,
            release: () => {
                if (voiceHandle.released) return;
                voiceHandle.released = true;
                const relTime = this.ctx.currentTime;
                const damperCutoff = 0.14; // Damper felt touches string

                voiceGain.gain.cancelScheduledValues(relTime);
                voiceGain.gain.setValueAtTime(Math.max(0.0001, voiceGain.gain.value), relTime);
                voiceGain.gain.exponentialRampToValueAtTime(0.0001, relTime + damperCutoff);

                oscillators.forEach(({ osc, hGain }) => {
                    hGain.gain.cancelScheduledValues(relTime);
                    hGain.gain.setValueAtTime(Math.max(0.0001, hGain.gain.value), relTime);
                    hGain.gain.exponentialRampToValueAtTime(0.0001, relTime + damperCutoff);
                    osc.stop(relTime + damperCutoff + 0.02);
                });
            }
        };

        if (isHold) {
            // Auto-release after safety timeout (5 seconds max)
            setTimeout(() => {
                voiceHandle.release();
            }, 5000);
        }

        return voiceHandle;
    }

    /**
     * Synthesizes short hammer knock transient
     */
    _playHammerTransient(now, destination, velocity) {
        if (!this.ctx) return;
        const transientDuration = 0.015; // 15ms
        const bufferSize = Math.floor(this.ctx.sampleRate * transientDuration);
        const noiseBuffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
        const output = noiseBuffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
            output[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize);
        }

        const whiteNoise = this.ctx.createBufferSource();
        whiteNoise.buffer = noiseBuffer;

        const bandpass = this.ctx.createBiquadFilter();
        bandpass.type = 'bandpass';
        bandpass.frequency.setValueAtTime(1400, now);
        bandpass.Q.setValueAtTime(2.5, now);

        const transientGain = this.ctx.createGain();
        transientGain.gain.setValueAtTime(velocity * 0.22, now);
        transientGain.gain.exponentialRampToValueAtTime(0.0001, now + transientDuration);

        whiteNoise.connect(bandpass);
        bandpass.connect(transientGain);
        transientGain.connect(destination);

        whiteNoise.start(now);
        whiteNoise.stop(now + transientDuration + 0.01);
    }

    /**
     * Plays a dramatic dissonant chord for game over / wrong tap
     */
    playErrorSound() {
        if (this.isMuted) return;
        if (!this.ctx) this.init();
        if (this.ctx.state === 'suspended') this.ctx.resume();

        const now = this.ctx.currentTime;
        const clusterFrequencies = [65.41, 69.30, 73.42, 98.00]; // Low C2, C#2, D2, G2

        clusterFrequencies.forEach((freq, idx) => {
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            const filter = this.ctx.createBiquadFilter();

            osc.type = 'sawtooth';
            osc.frequency.setValueAtTime(freq, now);

            filter.type = 'lowpass';
            filter.frequency.setValueAtTime(800, now);
            filter.frequency.exponentialRampToValueAtTime(100, now + 0.6);

            gain.gain.setValueAtTime(0.35, now);
            gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.65);

            osc.connect(filter);
            filter.connect(gain);
            gain.connect(this.masterGain);

            osc.start(now + idx * 0.015);
            osc.stop(now + 0.7);
        });
    }

    /**
     * Plays a celebratory arpeggiated chime for victory
     */
    playVictoryFanfare() {
        if (this.isMuted) return;
        const arpeggio = ['C5', 'E5', 'G5', 'C6', 'E6', 'G6'];
        arpeggio.forEach((note, index) => {
            setTimeout(() => {
                this.playNote(note, 1.4, 0.9);
            }, index * 90);
        });
    }

    /**
     * Plays a sparkling star unlock chime
     */
    playStarChime() {
        if (this.isMuted) return;
        ['E6', 'G#6', 'B6'].forEach((note, idx) => {
            setTimeout(() => {
                this.playNote(note, 0.8, 0.7);
            }, idx * 60);
        });
    }

    /**
     * Plays a short preview snippet of a song
     */
    playSongPreview(notes) {
        if (this.isMuted || !notes || notes.length === 0) return;
        this.stopPreview();

        const previewNotes = notes.slice(0, 6);
        this._previewTimeouts = [];

        previewNotes.forEach((n, idx) => {
            const tid = setTimeout(() => {
                this.playNote(n.note, 0.9, 0.8);
            }, idx * 160);
            this._previewTimeouts.push(tid);
        });
    }

    stopPreview() {
        if (this._previewTimeouts) {
            this._previewTimeouts.forEach(tid => clearTimeout(tid));
            this._previewTimeouts = [];
        }
    }

    /**
     * Set master volume (0.0 to 1.0)
     */
    setVolume(vol) {
        this.volume = Math.max(0, Math.min(1, vol));
        if (this.masterGain && this.ctx) {
            this.masterGain.gain.setValueAtTime(this.isMuted ? 0 : this.volume, this.ctx.currentTime);
        }
    }

    /**
     * Toggle mute state
     */
    toggleMute() {
        this.isMuted = !this.isMuted;
        if (this.masterGain && this.ctx) {
            this.masterGain.gain.setValueAtTime(this.isMuted ? 0 : this.volume, this.ctx.currentTime);
        }
        return this.isMuted;
    }
}

// Global singleton instance
window.audioEngine = new PianoAudioEngine();
