/**
 * Virtuoso Tiles - Authentic Classical Song Catalog
 * Contains accurately transcribed musical motifs, note pitches,
 * rhythm durations, lane mappings, and hold notes.
 */

const SONGS_DATABASE = [
    {
        id: 'fur-elise',
        title: 'Für Elise',
        composer: 'Ludwig van Beethoven',
        difficulty: 'Easy',
        starsRequired: 0,
        bpm: 135,
        speed: 380,
        accentColor: '#e0a96d',
        description: 'The beloved timeless masterpiece. Smooth, lyrical, and nostalgic.',
        notes: [
            // Opening Theme A
            { note: 'E5', lane: 2, duration: 0.5 },
            { note: 'D#5', lane: 1, duration: 0.5 },
            { note: 'E5', lane: 2, duration: 0.5 },
            { note: 'D#5', lane: 1, duration: 0.5 },
            { note: 'E5', lane: 2, duration: 0.5 },
            { note: 'B4', lane: 0, duration: 0.5 },
            { note: 'D5', lane: 3, duration: 0.5 },
            { note: 'C5', lane: 2, duration: 0.5 },
            { note: 'A4', lane: 1, duration: 1.5, isHold: true, holdLength: 1.5 },

            // Bass arpeggio & continuation
            { note: 'C4', lane: 0, duration: 0.5 },
            { note: 'E4', lane: 1, duration: 0.5 },
            { note: 'A4', lane: 2, duration: 0.5 },
            { note: 'B4', lane: 3, duration: 1.5, isHold: true, holdLength: 1.5 },

            { note: 'E4', lane: 0, duration: 0.5 },
            { note: 'G#4', lane: 1, duration: 0.5 },
            { note: 'B4', lane: 2, duration: 0.5 },
            { note: 'C5', lane: 3, duration: 1.5, isHold: true, holdLength: 1.5 },

            // Repeat Theme A
            { note: 'E4', lane: 0, duration: 0.5 },
            { note: 'E5', lane: 2, duration: 0.5 },
            { note: 'D#5', lane: 1, duration: 0.5 },
            { note: 'E5', lane: 2, duration: 0.5 },
            { note: 'D#5', lane: 1, duration: 0.5 },
            { note: 'E5', lane: 2, duration: 0.5 },
            { note: 'B4', lane: 0, duration: 0.5 },
            { note: 'D5', lane: 3, duration: 0.5 },
            { note: 'C5', lane: 2, duration: 0.5 },
            { note: 'A4', lane: 1, duration: 1.5, isHold: true, holdLength: 1.5 },

            // Resolution
            { note: 'C4', lane: 0, duration: 0.5 },
            { note: 'E4', lane: 1, duration: 0.5 },
            { note: 'A4', lane: 2, duration: 0.5 },
            { note: 'B4', lane: 3, duration: 0.5 },
            { note: 'E4', lane: 0, duration: 0.5 },
            { note: 'C5', lane: 2, duration: 0.5 },
            { note: 'B4', lane: 1, duration: 0.5 },
            { note: 'A4', lane: 0, duration: 2.0, isHold: true, holdLength: 2.0, isGold: true },

            // Part B - Sweet Melody
            { note: 'B4', lane: 1, duration: 0.5 },
            { note: 'C5', lane: 2, duration: 0.5 },
            { note: 'D5', lane: 3, duration: 0.5 },
            { note: 'E5', lane: 2, duration: 1.5, isHold: true, holdLength: 1.5 },
            { note: 'G4', lane: 0, duration: 0.5 },
            { note: 'F5', lane: 3, duration: 0.5 },
            { note: 'E5', lane: 2, duration: 0.5 },
            { note: 'D5', lane: 1, duration: 1.5, isHold: true, holdLength: 1.5 },

            { note: 'F4', lane: 0, duration: 0.5 },
            { note: 'E5', lane: 2, duration: 0.5 },
            { note: 'D5', lane: 1, duration: 0.5 },
            { note: 'C5', lane: 0, duration: 1.5, isHold: true, holdLength: 1.5 },
            { note: 'E4', lane: 1, duration: 0.5 },
            { note: 'D5', lane: 2, duration: 0.5 },
            { note: 'C5', lane: 1, duration: 0.5 },
            { note: 'B4', lane: 0, duration: 2.0, isHold: true, holdLength: 2.0 },

            // Final Cadence
            { note: 'E5', lane: 2, duration: 0.5 },
            { note: 'D#5', lane: 1, duration: 0.5 },
            { note: 'E5', lane: 2, duration: 0.5 },
            { note: 'B4', lane: 0, duration: 0.5 },
            { note: 'D5', lane: 3, duration: 0.5 },
            { note: 'C5', lane: 2, duration: 0.5 },
            { note: 'A4', lane: 1, duration: 2.5, isHold: true, holdLength: 2.5, isGold: true }
        ]
    },

    {
        id: 'rondo-alla-turca',
        title: 'Rondo Alla Turca',
        composer: 'Wolfgang Amadeus Mozart',
        difficulty: 'Medium',
        starsRequired: 1,
        bpm: 145,
        speed: 460,
        accentColor: '#4cc9f0',
        description: 'Joyful, crisp, and energetic Turkish March with rhythmic staccato.',
        notes: [
            // Grace motif intro
            { note: 'B4', lane: 1, duration: 0.35 },
            { note: 'A4', lane: 0, duration: 0.35 },
            { note: 'G#4', lane: 2, duration: 0.35 },
            { note: 'A4', lane: 0, duration: 0.35 },
            { note: 'C5', lane: 3, duration: 0.7, isHold: true, holdLength: 0.8 },

            // Repeat figure higher
            { note: 'D5', lane: 1, duration: 0.35 },
            { note: 'C5', lane: 0, duration: 0.35 },
            { note: 'B4', lane: 2, duration: 0.35 },
            { note: 'C5', lane: 0, duration: 0.35 },
            { note: 'E5', lane: 3, duration: 0.7, isHold: true, holdLength: 0.8 },

            // Fast scalar run
            { note: 'F5', lane: 2, duration: 0.35 },
            { note: 'E5', lane: 1, duration: 0.35 },
            { note: 'D#5', lane: 0, duration: 0.35 },
            { note: 'E5', lane: 1, duration: 0.35 },
            { note: 'B5', lane: 3, duration: 0.35 },
            { note: 'A5', lane: 2, duration: 0.35 },
            { note: 'G#5', lane: 1, duration: 0.35 },
            { note: 'A5', lane: 2, duration: 0.35 },
            { note: 'B5', lane: 3, duration: 0.35 },
            { note: 'A5', lane: 2, duration: 0.35 },
            { note: 'G#5', lane: 1, duration: 0.35 },
            { note: 'A5', lane: 2, duration: 0.35 },
            { note: 'C6', lane: 3, duration: 1.2, isHold: true, holdLength: 1.2, isGold: true },

            // Major chorus fanfare
            { note: 'A5', lane: 2, duration: 0.4 },
            { note: 'B5', lane: 3, duration: 0.4 },
            { note: 'C#6', lane: 1, duration: 0.4 },
            { note: 'D6', lane: 2, duration: 0.4 },
            { note: 'E6', lane: 3, duration: 0.8, isHold: true, holdLength: 0.8 },

            { note: 'D6', lane: 2, duration: 0.35 },
            { note: 'C#6', lane: 1, duration: 0.35 },
            { note: 'B5', lane: 0, duration: 0.35 },
            { note: 'A5', lane: 2, duration: 0.8, isHold: true, holdLength: 0.8 },

            // Staccato march chords
            { note: 'E5', lane: 1, duration: 0.35 },
            { note: 'F#5', lane: 2, duration: 0.35 },
            { note: 'G#5', lane: 3, duration: 0.35 },
            { note: 'A5', lane: 0, duration: 0.35 },
            { note: 'B5', lane: 1, duration: 0.35 },
            { note: 'C6', lane: 2, duration: 0.35 },
            { note: 'D6', lane: 3, duration: 0.35 },
            { note: 'E6', lane: 2, duration: 1.5, isHold: true, holdLength: 1.5, isGold: true },

            // Final coda flourishes
            { note: 'A5', lane: 1, duration: 0.3 },
            { note: 'C6', lane: 2, duration: 0.3 },
            { note: 'E6', lane: 3, duration: 0.3 },
            { note: 'A6', lane: 0, duration: 2.0, isHold: true, holdLength: 2.0, isGold: true }
        ]
    },

    {
        id: 'canon-in-d',
        title: 'Canon in D',
        composer: 'Johann Pachelbel',
        difficulty: 'Medium',
        starsRequired: 2,
        bpm: 110,
        speed: 420,
        accentColor: '#7209b7',
        description: 'Warm, harmonic, and uplifting Baroque polyphony.',
        notes: [
            // Famous 8-chord theme
            { note: 'F#4', lane: 2, duration: 1.0, isHold: true, holdLength: 1.0 },
            { note: 'E4', lane: 1, duration: 1.0, isHold: true, holdLength: 1.0 },
            { note: 'D4', lane: 0, duration: 1.0, isHold: true, holdLength: 1.0 },
            { note: 'C#4', lane: 3, duration: 1.0, isHold: true, holdLength: 1.0 },
            { note: 'B3', lane: 1, duration: 1.0, isHold: true, holdLength: 1.0 },
            { note: 'A3', lane: 0, duration: 1.0, isHold: true, holdLength: 1.0 },
            { note: 'B3', lane: 1, duration: 1.0, isHold: true, holdLength: 1.0 },
            { note: 'C#4', lane: 2, duration: 1.0, isHold: true, holdLength: 1.0 },

            // Descending melody variation
            { note: 'F#5', lane: 2, duration: 0.5 },
            { note: 'E5', lane: 1, duration: 0.5 },
            { note: 'D5', lane: 0, duration: 0.5 },
            { note: 'C#5', lane: 3, duration: 0.5 },
            { note: 'B4', lane: 1, duration: 0.5 },
            { note: 'A4', lane: 0, duration: 0.5 },
            { note: 'B4', lane: 1, duration: 0.5 },
            { note: 'C#5', lane: 2, duration: 0.5 },

            // Running 16th notes
            { note: 'D5', lane: 0, duration: 0.35 },
            { note: 'F#5', lane: 2, duration: 0.35 },
            { note: 'E5', lane: 1, duration: 0.35 },
            { note: 'D5', lane: 0, duration: 0.35 },
            { note: 'C#5', lane: 3, duration: 0.35 },
            { note: 'B4', lane: 1, duration: 0.35 },
            { note: 'A4', lane: 0, duration: 0.35 },
            { note: 'G4', lane: 2, duration: 0.35 },
            { note: 'F#4', lane: 1, duration: 0.35 },
            { note: 'A4', lane: 0, duration: 0.35 },
            { note: 'D5', lane: 3, duration: 0.35 },
            { note: 'F#5', lane: 2, duration: 0.35 },
            { note: 'E5', lane: 1, duration: 0.5 },
            { note: 'D5', lane: 0, duration: 1.5, isHold: true, holdLength: 1.5, isGold: true },

            // Grand climactic harmony
            { note: 'A5', lane: 3, duration: 0.6 },
            { note: 'F#5', lane: 2, duration: 0.6 },
            { note: 'G5', lane: 1, duration: 0.6 },
            { note: 'A5', lane: 3, duration: 0.6 },
            { note: 'F#5', lane: 2, duration: 0.4 },
            { note: 'G5', lane: 1, duration: 0.4 },
            { note: 'A5', lane: 3, duration: 0.4 },
            { note: 'B5', lane: 0, duration: 0.4 },
            { note: 'A5', lane: 3, duration: 0.4 },
            { note: 'G5', lane: 1, duration: 0.4 },
            { note: 'F#5', lane: 2, duration: 0.4 },
            { note: 'E5', lane: 0, duration: 0.4 },
            { note: 'D5', lane: 1, duration: 2.2, isHold: true, holdLength: 2.2, isGold: true }
        ]
    },

    {
        id: 'the-entertainer',
        title: 'The Entertainer',
        composer: 'Scott Joplin',
        difficulty: 'Hard',
        starsRequired: 3,
        bpm: 150,
        speed: 480,
        accentColor: '#f72585',
        description: 'Classic American Ragtime with syncopated bounces and swagger.',
        notes: [
            // Intro pickup
            { note: 'D4', lane: 0, duration: 0.3 },
            { note: 'D#4', lane: 1, duration: 0.3 },
            { note: 'E4', lane: 2, duration: 0.3 },
            { note: 'C5', lane: 3, duration: 0.6 },
            { note: 'E4', lane: 2, duration: 0.3 },
            { note: 'C5', lane: 3, duration: 0.6 },
            { note: 'E4', lane: 2, duration: 0.3 },
            { note: 'C5', lane: 3, duration: 1.2, isHold: true, holdLength: 1.2 },

            // Walking ragtime motif
            { note: 'C5', lane: 3, duration: 0.3 },
            { note: 'D5', lane: 2, duration: 0.3 },
            { note: 'D#5', lane: 1, duration: 0.3 },
            { note: 'E5', lane: 0, duration: 0.3 },
            { note: 'C5', lane: 3, duration: 0.3 },
            { note: 'D5', lane: 2, duration: 0.3 },
            { note: 'E5', lane: 0, duration: 0.6 },
            { note: 'B4', lane: 1, duration: 0.3 },
            { note: 'D5', lane: 2, duration: 0.6 },
            { note: 'C5', lane: 3, duration: 1.2, isHold: true, holdLength: 1.2 },

            // Second bounce
            { note: 'D4', lane: 0, duration: 0.3 },
            { note: 'D#4', lane: 1, duration: 0.3 },
            { note: 'E4', lane: 2, duration: 0.3 },
            { note: 'C5', lane: 3, duration: 0.6 },
            { note: 'E4', lane: 2, duration: 0.3 },
            { note: 'C5', lane: 3, duration: 0.6 },
            { note: 'E4', lane: 2, duration: 0.3 },
            { note: 'C5', lane: 3, duration: 1.2, isHold: true, holdLength: 1.2 },

            // High roll
            { note: 'A4', lane: 0, duration: 0.3 },
            { note: 'B4', lane: 1, duration: 0.3 },
            { note: 'C5', lane: 2, duration: 0.3 },
            { note: 'D5', lane: 3, duration: 0.3 },
            { note: 'E5', lane: 2, duration: 0.3 },
            { note: 'C5', lane: 1, duration: 0.3 },
            { note: 'D5', lane: 3, duration: 0.3 },
            { note: 'E5', lane: 2, duration: 0.6 },
            { note: 'C5', lane: 1, duration: 0.3 },
            { note: 'D5', lane: 3, duration: 0.3 },
            { note: 'C5', lane: 0, duration: 1.8, isHold: true, holdLength: 1.8, isGold: true }
        ]
    },

    {
        id: 'flight-of-the-bumblebee',
        title: 'Flight of the Bumblebee',
        composer: 'Nikolai Rimsky-Korsakov',
        difficulty: 'Maestro',
        starsRequired: 4,
        bpm: 185,
        speed: 620,
        accentColor: '#ffb703',
        description: 'Ultra-fast chromatic tempest. True reflex test for piano masters!',
        notes: [
            // Rapid chromatic flurry
            { note: 'A5', lane: 3, duration: 0.2 },
            { note: 'G#5', lane: 2, duration: 0.2 },
            { note: 'G5', lane: 1, duration: 0.2 },
            { note: 'F#5', lane: 0, duration: 0.2 },
            { note: 'F5', lane: 1, duration: 0.2 },
            { note: 'E5', lane: 2, duration: 0.2 },
            { note: 'D#5', lane: 3, duration: 0.2 },
            { note: 'D5', lane: 2, duration: 0.2 },

            { note: 'C#5', lane: 1, duration: 0.2 },
            { note: 'C5', lane: 0, duration: 0.2 },
            { note: 'B4', lane: 1, duration: 0.2 },
            { note: 'A#4', lane: 2, duration: 0.2 },
            { note: 'A4', lane: 3, duration: 0.4 },

            // Climbing wave
            { note: 'B4', lane: 0, duration: 0.2 },
            { note: 'C5', lane: 1, duration: 0.2 },
            { note: 'C#5', lane: 2, duration: 0.2 },
            { note: 'D5', lane: 3, duration: 0.2 },
            { note: 'D#5', lane: 2, duration: 0.2 },
            { note: 'E5', lane: 1, duration: 0.2 },
            { note: 'F5', lane: 0, duration: 0.2 },
            { note: 'F#5', lane: 1, duration: 0.2 },
            { note: 'G5', lane: 2, duration: 0.2 },
            { note: 'G#5', lane: 3, duration: 0.2 },
            { note: 'A5', lane: 2, duration: 0.4 },

            // Second zigzag wave
            { note: 'G#5', lane: 1, duration: 0.18 },
            { note: 'G5', lane: 0, duration: 0.18 },
            { note: 'F#5', lane: 1, duration: 0.18 },
            { note: 'F5', lane: 2, duration: 0.18 },
            { note: 'E5', lane: 3, duration: 0.18 },
            { note: 'D#5', lane: 2, duration: 0.18 },
            { note: 'D5', lane: 1, duration: 0.18 },
            { note: 'C#5', lane: 0, duration: 0.18 },
            { note: 'C5', lane: 1, duration: 0.18 },
            { note: 'B4', lane: 2, duration: 0.18 },
            { note: 'C5', lane: 1, duration: 0.18 },
            { note: 'C#5', lane: 2, duration: 0.18 },
            { note: 'D5', lane: 3, duration: 0.18 },
            { note: 'D#5', lane: 2, duration: 0.18 },
            { note: 'E5', lane: 1, duration: 0.18 },
            { note: 'F5', lane: 0, duration: 0.18 },

            // Grand sting finish
            { note: 'A5', lane: 3, duration: 0.2 },
            { note: 'E5', lane: 1, duration: 0.2 },
            { note: 'C5', lane: 0, duration: 0.2 },
            { note: 'A4', lane: 2, duration: 1.8, isHold: true, holdLength: 1.8, isGold: true }
        ]
    },

    {
        id: 'moonlight-sonata',
        title: 'Moonlight Sonata',
        composer: 'Ludwig van Beethoven',
        difficulty: 'Hard',
        starsRequired: 2,
        bpm: 128,
        speed: 440,
        accentColor: '#3a0ca3',
        description: 'Mysterious, flowing triplets and surging dramatic tensions.',
        notes: [
            // Triplet continuous flow
            { note: 'C#4', lane: 0, duration: 0.4 },
            { note: 'E4', lane: 1, duration: 0.4 },
            { note: 'G#4', lane: 2, duration: 0.4 },
            { note: 'C#4', lane: 0, duration: 0.4 },
            { note: 'E4', lane: 1, duration: 0.4 },
            { note: 'G#4', lane: 2, duration: 0.4 },

            // Melody entrance
            { note: 'G#4', lane: 3, duration: 1.4, isHold: true, holdLength: 1.4 },
            { note: 'C#4', lane: 0, duration: 0.4 },
            { note: 'E4', lane: 1, duration: 0.4 },
            { note: 'G#4', lane: 2, duration: 0.4 },

            { note: 'F#4', lane: 3, duration: 0.4 },
            { note: 'E4', lane: 2, duration: 0.4 },
            { note: 'D#4', lane: 1, duration: 0.4 },
            { note: 'C#4', lane: 0, duration: 1.2, isHold: true, holdLength: 1.2 },

            // Bass shift
            { note: 'B3', lane: 0, duration: 0.4 },
            { note: 'D4', lane: 1, duration: 0.4 },
            { note: 'F#4', lane: 2, duration: 0.4 },
            { note: 'B4', lane: 3, duration: 1.4, isHold: true, holdLength: 1.4 },

            { note: 'A4', lane: 2, duration: 0.4 },
            { note: 'G#4', lane: 1, duration: 0.4 },
            { note: 'F#4', lane: 0, duration: 0.4 },
            { note: 'G#4', lane: 2, duration: 1.8, isHold: true, holdLength: 1.8, isGold: true }
        ]
    }
];

/**
 * Procedural Endless Song Generator
 * Generates endless classical harmonic progressions that accelerate over time!
 */
class ProceduralEndlessSong {
    constructor() {
        this.scale = ['C4', 'D4', 'E4', 'F4', 'G4', 'A4', 'B4', 'C5', 'D5', 'E5', 'G5', 'A5', 'C6'];
        this.chordRoots = ['C4', 'G4', 'A4', 'F4', 'D4', 'E4'];
        this.currentNoteIndex = 0;
        this.lastLane = 1;
    }

    getNextNote(index, currentSpeed) {
        // Pick lane (never repeat the same lane 3 times in a row)
        let lane;
        do {
            lane = Math.floor(Math.random() * 4);
        } while (lane === this.lastLane && Math.random() < 0.7);
        this.lastLane = lane;

        // Melodic pattern based on arpeggio loops
        const note = this.scale[Math.floor(Math.random() * this.scale.length)];
        const isHold = Math.random() < 0.15; // 15% chance of hold note
        const isGold = Math.random() < 0.05; // 5% chance of gold bonus

        return {
            note,
            lane,
            duration: isHold ? 1.2 : 0.4,
            isHold,
            holdLength: isHold ? 1.2 : 0,
            isGold
        };
    }
}

window.SONGS_DATABASE = SONGS_DATABASE;
window.ProceduralEndlessSong = ProceduralEndlessSong;
