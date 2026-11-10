/**
 * Virtuoso Tiles - Core Game Engine (Maestro Edition)
 * Fully responsive, high-performance rhythm game loop with multi-input multiplexing,
 * dynamic theme rendering, acoustic synthesizer binding, hold-note physics,
 * sound preview, search & category filtering, and stage resizing.
 */

const THEME_PALETTES = {
    'theme-obsidian': {
        tileBg: ['#222533', '#161822', '#0c0d12'],
        tileBorder: '#d4af37',
        tileGlow: 'rgba(212, 175, 55, 0.45)',
        laneGlowStart: 'rgba(212, 175, 55, 0.12)',
        laneGlowEnd: 'rgba(212, 175, 55, 0.38)',
        holdGrad: ['#ffd700', '#d4af37', '#2c220a'],
        accent: '#d4af37',
        accentRgb: '212, 175, 55',
        lineColor: 'rgba(212, 175, 55, 0.85)',
        laneDivide: 'rgba(255, 255, 255, 0.08)',
        watermark: 'rgba(255, 255, 255, 0.25)'
    },
    'theme-cyber': {
        tileBg: ['#1d1435', '#120b24', '#090514'],
        tileBorder: '#00f2fe',
        tileGlow: 'rgba(0, 242, 254, 0.65)',
        laneGlowStart: 'rgba(0, 242, 254, 0.15)',
        laneGlowEnd: 'rgba(0, 242, 254, 0.45)',
        holdGrad: ['#00f2fe', '#4facfe', '#120b24'],
        accent: '#00f2fe',
        accentRgb: '0, 242, 254',
        lineColor: 'rgba(0, 242, 254, 0.9)',
        laneDivide: 'rgba(0, 242, 254, 0.18)',
        watermark: 'rgba(0, 242, 254, 0.4)'
    },
    'theme-sakura': {
        tileBg: ['#382d3e', '#261c2b', '#18121c'],
        tileBorder: '#ffb7c5',
        tileGlow: 'rgba(255, 183, 197, 0.55)',
        laneGlowStart: 'rgba(255, 183, 197, 0.15)',
        laneGlowEnd: 'rgba(255, 183, 197, 0.45)',
        holdGrad: ['#ff758c', '#ff7eb3', '#261c2b'],
        accent: '#ffb7c5',
        accentRgb: '255, 183, 197',
        lineColor: 'rgba(255, 183, 197, 0.85)',
        laneDivide: 'rgba(255, 183, 197, 0.15)',
        watermark: 'rgba(255, 183, 197, 0.4)'
    },
    'theme-nebula': {
        tileBg: ['#281a4a', '#181033', '#0a0618'],
        tileBorder: '#c77dff',
        tileGlow: 'rgba(199, 125, 255, 0.65)',
        laneGlowStart: 'rgba(199, 125, 255, 0.15)',
        laneGlowEnd: 'rgba(199, 125, 255, 0.45)',
        holdGrad: ['#c77dff', '#7b2cbf', '#181033'],
        accent: '#c77dff',
        accentRgb: '199, 125, 255',
        lineColor: 'rgba(199, 125, 255, 0.9)',
        laneDivide: 'rgba(157, 78, 221, 0.16)',
        watermark: 'rgba(199, 125, 255, 0.4)'
    },
    'theme-monochrome': {
        tileBg: ['#252525', '#151515', '#080808'],
        tileBorder: '#666666',
        tileGlow: 'rgba(255, 255, 255, 0.3)',
        laneGlowStart: 'rgba(255, 255, 255, 0.1)',
        laneGlowEnd: 'rgba(255, 255, 255, 0.32)',
        holdGrad: ['#666666', '#333333', '#111111'],
        accent: '#ffffff',
        accentRgb: '255, 255, 255',
        lineColor: 'rgba(255, 255, 255, 0.75)',
        laneDivide: 'rgba(255, 255, 255, 0.12)',
        watermark: 'rgba(255, 255, 255, 0.22)'
    }
};

class VirtuosoGame {
    constructor() {
        this.canvas = document.getElementById('game-canvas');
        this.ctx = this.canvas.getContext('2d');
        this.appContainer = document.getElementById('app-container');

        // State Machine
        this.STATE = {
            MENU: 'MENU',
            READY: 'READY',
            PLAYING: 'PLAYING',
            PAUSED: 'PAUSED',
            GAMEOVER: 'GAMEOVER',
            VICTORY: 'VICTORY'
        };
        this.currentState = this.STATE.MENU;

        // Display properties
        this.width = 0;
        this.height = 0;
        this.dpr = window.devicePixelRatio || 1;
        this.numLanes = 4;
        this.laneWidth = 0;
        this.judgmentLineY = 0;
        this.standardTileHeight = 140;

        // Active Song & Gameplay
        this.currentSong = null;
        this.songNotes = [];
        this.activeTiles = [];
        this.nextNoteIndex = 0;
        this.totalNotesInSong = 0;
        this.completedNotesCount = 0;

        // Stats
        this.score = 0;
        this.combo = 0;
        this.maxCombo = 0;
        this.perfectCount = 0;
        this.greatCount = 0;
        this.goodCount = 0;
        this.missCount = 0;
        this.isZenMode = false;
        this.isEndlessMode = false;
        this.endlessGenerator = null;
        this.unlockedStars = [false, false, false];

        // Search & Filters
        this.currentFilter = 'all';
        this.searchQuery = '';

        // Visuals & Particles
        this.particles = [];
        this.floatingTexts = [];
        this.laneRipples = [];
        this.lanePressState = [false, false, false, false];
        this.activeHoldVoices = [null, null, null, null];
        this.activePointers = new Map();
        this.enableCameraShake = true;

        // Camera Shake
        this.shakeTimer = 0;
        this.shakeMagnitude = 0;

        // Timing
        this.lastFrameTime = performance.now();
        this.speed = 400;

        // Controls
        this.keybindings = ['KeyD', 'KeyF', 'KeyJ', 'KeyK'];
        this.keyLabels = ['D', 'F', 'J', 'K'];

        // Theme
        this.activeTheme = 'theme-obsidian';

        // Bindings
        this._bindUIEvents();
        this._setupResize();
        this._loadPreferences();
        this._populateSongList();

        // Start Animation Loop
        requestAnimationFrame((t) => this._gameLoop(t));
    }

    _loadPreferences() {
        const savedTheme = localStorage.getItem('virtuoso_theme') || 'theme-obsidian';
        this.setTheme(savedTheme);

        const savedZen = localStorage.getItem('virtuoso_zen') === 'true';
        this.isZenMode = savedZen;
        const zenToggle = document.getElementById('zen-mode-toggle');
        if (zenToggle) zenToggle.checked = savedZen;

        const savedVol = localStorage.getItem('virtuoso_vol');
        if (savedVol !== null) {
            const vol = parseFloat(savedVol);
            window.audioEngine.setVolume(vol);
            const slider = document.getElementById('volume-slider');
            if (slider) slider.value = vol;
            const pct = document.getElementById('vol-percentage');
            if (pct) pct.textContent = `${Math.round(vol * 100)}%`;
        }

        const savedKeys = localStorage.getItem('virtuoso_keys');
        if (savedKeys) {
            try {
                const parsed = JSON.parse(savedKeys);
                if (Array.isArray(parsed) && parsed.length === 4) {
                    this.keybindings = parsed.map(k => k.code);
                    this.keyLabels = parsed.map(k => k.label);
                    this._updateKeyChips();
                }
            } catch (e) {
                console.warn('Failed to parse saved keys:', e);
            }
        }
    }

    setTheme(themeName) {
        document.body.className = themeName;
        this.activeTheme = themeName;
        localStorage.setItem('virtuoso_theme', themeName);

        // Update active class on settings buttons and quick chips
        document.querySelectorAll('.theme-btn, .quick-theme-chip').forEach(btn => {
            btn.classList.toggle('active', btn.dataset.theme === themeName);
        });
    }

    _setupResize() {
        const rect = this.canvas.parentElement.getBoundingClientRect();
        this.width = rect.width;
        this.height = rect.height;

        this.canvas.width = Math.floor(this.width * this.dpr);
        this.canvas.height = Math.floor(this.height * this.dpr);

        this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);

        this.laneWidth = this.width / this.numLanes;
        // Judgment line parked ~105px from container bottom
        this.judgmentLineY = this.height - 105;
        this.standardTileHeight = Math.max(110, Math.min(160, this.height * 0.18));
    }

    _populateSongList() {
        const container = document.getElementById('song-list-container');
        if (!container) return;
        container.innerHTML = '';

        const query = this.searchQuery.toLowerCase().trim();
        const filter = this.currentFilter;

        // 1. Endless Mode Card (shown if filter is 'all' or 'Maestro' or matches search)
        const showEndless = (filter === 'all' || filter === 'Maestro') &&
            ('endless maestro procedural classical'.includes(query) || query === '');

        if (showEndless) {
            const endlessCard = document.createElement('div');
            endlessCard.className = 'song-card';
            endlessCard.style.setProperty('--card-color', '#ff007f');
            const endlessHighScore = localStorage.getItem('virtuoso_hs_endless') || '0';
            endlessCard.innerHTML = `
                <div class="song-card-accent-bar"></div>
                <div class="song-disc-thumb">⚡</div>
                <div class="song-info">
                    <h3>Endless Maestro</h3>
                    <p>Procedural accelerating classical motifs</p>
                    <div class="song-meta-row">
                        <span class="badge badge-maestro">ENDLESS</span>
                        <span class="song-stats-text">Best Score: ${endlessHighScore}</span>
                    </div>
                </div>
                <div class="song-card-actions">
                    <button class="card-play-btn" title="Play Endless">▶</button>
                </div>
            `;
            endlessCard.addEventListener('click', () => {
                this.startEndlessMode();
            });
            container.appendChild(endlessCard);
        }

        // 2. Filter Catalog Songs
        const filteredSongs = SONGS_DATABASE.filter(song => {
            const matchesFilter = (filter === 'all' || song.difficulty.toLowerCase() === filter.toLowerCase());
            const matchesQuery = !query ||
                song.title.toLowerCase().includes(query) ||
                song.composer.toLowerCase().includes(query) ||
                song.difficulty.toLowerCase().includes(query);
            return matchesFilter && matchesQuery;
        });

        if (filteredSongs.length === 0 && !showEndless) {
            const emptyState = document.createElement('div');
            emptyState.style.cssText = 'text-align:center; padding: 30px 10px; color: var(--text-secondary); font-size: 13px;';
            emptyState.innerHTML = `No pieces found matching "${this.searchQuery}".<br><span style="color:var(--accent); cursor:pointer; font-weight:700; margin-top:8px; display:inline-block;" id="btn-reset-search">Clear Search</span>`;
            container.appendChild(emptyState);
            document.getElementById('btn-reset-search')?.addEventListener('click', () => {
                this.searchQuery = '';
                const input = document.getElementById('song-search-input');
                if (input) input.value = '';
                document.getElementById('search-clear-btn').style.display = 'none';
                this._populateSongList();
            });
            return;
        }

        filteredSongs.forEach(song => {
            const card = document.createElement('div');
            card.className = 'song-card';
            card.style.setProperty('--card-color', song.accentColor);

            const hs = localStorage.getItem(`virtuoso_hs_${song.id}`) || '0';
            const stars = parseInt(localStorage.getItem(`virtuoso_stars_${song.id}`) || '0', 10);
            const starsDisplay = '★'.repeat(stars) + '☆'.repeat(3 - stars);

            let diffBadge = 'badge-easy';
            if (song.difficulty === 'Medium') diffBadge = 'badge-medium';
            if (song.difficulty === 'Hard') diffBadge = 'badge-hard';
            if (song.difficulty === 'Maestro') diffBadge = 'badge-maestro';

            card.innerHTML = `
                <div class="song-card-accent-bar"></div>
                <div class="song-disc-thumb">♪</div>
                <div class="song-info">
                    <h3>${song.title}</h3>
                    <p>${song.composer}</p>
                    <div class="song-meta-row">
                        <span class="badge ${diffBadge}">${song.difficulty}</span>
                        <span class="song-stats-text">${song.notes.length} notes • ${song.bpm} BPM</span>
                        <span style="color:#ffd700; font-size:11px; margin-left:auto;">${starsDisplay}</span>
                    </div>
                </div>
                <div class="song-card-actions">
                    <button class="btn-preview-sound" title="Preview Melody">🎵</button>
                    <button class="card-play-btn" title="Play Masterpiece">▶</button>
                </div>
            `;

            // Card click plays the song
            card.addEventListener('click', (e) => {
                if (e.target.closest('.btn-preview-sound')) return;
                window.audioEngine.stopPreview();
                this.startSong(song);
            });

            // Preview button triggers short sample
            const previewBtn = card.querySelector('.btn-preview-sound');
            previewBtn?.addEventListener('click', (e) => {
                e.stopPropagation();
                window.audioEngine.init();
                window.audioEngine.playSongPreview(song.notes);
            });

            container.appendChild(card);
        });
    }

    _bindUIEvents() {
        window.addEventListener('resize', () => this._setupResize());

        // Keyboard inputs
        window.addEventListener('keydown', (e) => {
            if (this._listeningForKeyIndex !== undefined) {
                this._handleKeyRemap(e);
                return;
            }

            if (e.repeat) return;

            // Retry shortcut in Game Over
            if (e.code === 'KeyR' && this.currentState === this.STATE.GAMEOVER) {
                this._closeAllOverlays();
                if (this.isEndlessMode) this.startEndlessMode();
                else this.startSong(this.currentSong);
                return;
            }

            const laneIndex = this.keybindings.indexOf(e.code);
            if (laneIndex !== -1 && (this.currentState === this.STATE.PLAYING || this.currentState === this.STATE.READY)) {
                e.preventDefault();
                this._handleLanePress(laneIndex);
            }

            if ((e.code === 'Escape' || e.code === 'Space') && (this.currentState === this.STATE.PLAYING || this.currentState === this.STATE.PAUSED)) {
                this.togglePause();
            }
        });

        window.addEventListener('keyup', (e) => {
            const laneIndex = this.keybindings.indexOf(e.code);
            if (laneIndex !== -1 && (this.currentState === this.STATE.PLAYING || this.currentState === this.STATE.READY)) {
                this._handleLaneRelease(laneIndex);
            }
        });

        // Pointer / Touch on Canvas
        this.canvas.addEventListener('pointerdown', (e) => {
            if (this.currentState !== this.STATE.PLAYING && this.currentState !== this.STATE.READY) return;
            const rect = this.canvas.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const lane = Math.min(3, Math.max(0, Math.floor(x / this.laneWidth)));

            this.activePointers.set(e.pointerId, lane);
            this._handleLanePress(lane);
        });

        const pointerEnd = (e) => {
            if (this.activePointers.has(e.pointerId)) {
                const lane = this.activePointers.get(e.pointerId);
                this.activePointers.delete(e.pointerId);
                this._handleLaneRelease(lane);
            }
        };

        this.canvas.addEventListener('pointerup', pointerEnd);
        this.canvas.addEventListener('pointercancel', pointerEnd);

        // 3D Piano Key Pedals Direct Interaction
        for (let i = 0; i < 4; i++) {
            const pedal = document.getElementById(`key-chip-${i}`);
            if (pedal) {
                pedal.addEventListener('pointerdown', (e) => {
                    e.stopPropagation();
                    if (this.currentState !== this.STATE.PLAYING && this.currentState !== this.STATE.READY) return;
                    this.activePointers.set(e.pointerId, i);
                    this._handleLanePress(i);
                });
                pedal.addEventListener('pointerup', pointerEnd);
                pedal.addEventListener('pointercancel', pointerEnd);
            }
        }

        // Quick Themes Chip Bar
        document.querySelectorAll('.quick-theme-chip').forEach(chip => {
            chip.addEventListener('click', () => {
                this.setTheme(chip.dataset.theme);
            });
        });

        // Search Input
        const searchInput = document.getElementById('song-search-input');
        const clearBtn = document.getElementById('search-clear-btn');
        if (searchInput) {
            searchInput.addEventListener('input', (e) => {
                this.searchQuery = e.target.value;
                if (clearBtn) clearBtn.style.display = this.searchQuery ? 'block' : 'none';
                this._populateSongList();
            });
        }
        if (clearBtn) {
            clearBtn.addEventListener('click', () => {
                this.searchQuery = '';
                if (searchInput) searchInput.value = '';
                clearBtn.style.display = 'none';
                this._populateSongList();
            });
        }

        // Filter Chips (All, Easy, Medium, Hard, Maestro)
        document.querySelectorAll('.filter-chip').forEach(chip => {
            chip.addEventListener('click', () => {
                document.querySelectorAll('.filter-chip').forEach(c => c.classList.remove('active'));
                chip.classList.add('active');
                this.currentFilter = chip.dataset.filter;
                this._populateSongList();
            });
        });

        // Desktop View Mode Switcher (Arcade 480px vs Concert 660px)
        const btnCompact = document.getElementById('btn-view-compact');
        const btnWide = document.getElementById('btn-view-wide');
        btnCompact?.addEventListener('click', () => {
            btnCompact.classList.add('active');
            btnWide?.classList.remove('active');
            this.appContainer.classList.remove('mode-wide');
            this.appContainer.classList.add('mode-compact');
            setTimeout(() => this._setupResize(), 250);
        });
        btnWide?.addEventListener('click', () => {
            btnWide.classList.add('active');
            btnCompact?.classList.remove('active');
            this.appContainer.classList.remove('mode-compact');
            this.appContainer.classList.add('mode-wide');
            setTimeout(() => this._setupResize(), 250);
        });

        // Fullscreen Toggle
        document.getElementById('btn-fullscreen')?.addEventListener('click', () => {
            if (!document.fullscreenElement) {
                document.documentElement.requestFullscreen().catch(() => {});
            } else {
                document.exitFullscreen().catch(() => {});
            }
        });

        // Zen Mode Toggle
        const zenToggle = document.getElementById('zen-mode-toggle');
        if (zenToggle) {
            zenToggle.addEventListener('change', (e) => {
                this.isZenMode = e.target.checked;
                localStorage.setItem('virtuoso_zen', this.isZenMode);
            });
        }

        // HUD Controls
        document.getElementById('btn-hud-pause')?.addEventListener('click', () => this.togglePause());
        document.getElementById('btn-hud-mute')?.addEventListener('click', () => {
            const muted = window.audioEngine.toggleMute();
            const btn = document.getElementById('btn-hud-mute');
            if (btn) btn.textContent = muted ? '🔇' : '🔊';
        });

        // Pause Screen buttons
        document.getElementById('btn-resume')?.addEventListener('click', () => this.togglePause());
        document.getElementById('btn-restart')?.addEventListener('click', () => {
            this._closeAllOverlays();
            if (this.isEndlessMode) this.startEndlessMode();
            else this.startSong(this.currentSong);
        });
        document.getElementById('btn-quit')?.addEventListener('click', () => this.goToMenu());

        // Game Over Buttons
        document.getElementById('btn-retry')?.addEventListener('click', () => {
            this._closeAllOverlays();
            if (this.isEndlessMode) this.startEndlessMode();
            else this.startSong(this.currentSong);
        });
        document.getElementById('btn-gameover-menu')?.addEventListener('click', () => this.goToMenu());

        // Victory Buttons
        document.getElementById('btn-victory-replay')?.addEventListener('click', () => {
            this._closeAllOverlays();
            this.startSong(this.currentSong);
        });
        document.getElementById('btn-victory-menu')?.addEventListener('click', () => this.goToMenu());
        document.getElementById('btn-next-song')?.addEventListener('click', () => {
            this._closeAllOverlays();
            const curIdx = SONGS_DATABASE.findIndex(s => s.id === this.currentSong?.id);
            const nextSong = SONGS_DATABASE[(curIdx + 1) % SONGS_DATABASE.length];
            this.startSong(nextSong);
        });
        document.getElementById('btn-copy-result')?.addEventListener('click', () => {
            const text = `🎹 Virtuoso Tiles - ${this.currentSong?.title}\nRating: ${document.getElementById('victory-rating')?.textContent}\nScore: ${this.score.toLocaleString()}\nMax Streak: ${this.maxCombo}\nAccuracy: ${document.getElementById('victory-accuracy')?.textContent}`;
            navigator.clipboard.writeText(text).then(() => {
                const btn = document.getElementById('btn-copy-result');
                if (btn) btn.textContent = '✓ Copied to Clipboard!';
                setTimeout(() => { if (btn) btn.textContent = '📋 Copy Result'; }, 2000);
            });
        });

        // Settings Modal
        document.getElementById('btn-open-settings')?.addEventListener('click', () => {
            document.getElementById('screen-settings').classList.add('active');
        });
        document.getElementById('btn-close-settings')?.addEventListener('click', () => {
            document.getElementById('screen-settings').classList.remove('active');
        });

        // Theme Switchers
        document.querySelectorAll('.theme-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                this.setTheme(btn.dataset.theme);
            });
        });

        // Volume Slider & Test Chime
        document.getElementById('volume-slider')?.addEventListener('input', (e) => {
            const vol = parseFloat(e.target.value);
            window.audioEngine.setVolume(vol);
            localStorage.setItem('virtuoso_vol', vol);
            const pct = document.getElementById('vol-percentage');
            if (pct) pct.textContent = `${Math.round(vol * 100)}%`;
        });
        document.getElementById('btn-test-sound')?.addEventListener('click', () => {
            window.audioEngine.init();
            window.audioEngine.playStarChime();
        });

        // Camera Shake Toggle
        document.getElementById('toggle-shake')?.addEventListener('change', (e) => {
            this.enableCameraShake = e.target.checked;
        });

        // Keybindings Presets
        document.getElementById('btn-preset-dfjk')?.addEventListener('click', () => {
            this._applyKeyPreset(['KeyD', 'KeyF', 'KeyJ', 'KeyK'], ['D', 'F', 'J', 'K']);
        });
        document.getElementById('btn-preset-asdf')?.addEventListener('click', () => {
            this._applyKeyPreset(['KeyA', 'KeyS', 'KeyK', 'KeyL'], ['A', 'S', 'K', 'L']);
        });
        document.getElementById('btn-preset-1234')?.addEventListener('click', () => {
            this._applyKeyPreset(['Digit1', 'Digit2', 'Digit3', 'Digit4'], ['1', '2', '3', '4']);
        });

        // Key inputs custom click
        for (let i = 0; i < 4; i++) {
            const input = document.getElementById(`keybind-${i}`);
            input?.addEventListener('click', () => {
                input.value = '...';
                this._listeningForKeyIndex = i;
            });
        }
    }

    _handleKeyRemap(e) {
        if (this._listeningForKeyIndex === undefined) return;
        const index = this._listeningForKeyIndex;
        let label = e.key.toUpperCase();
        if (e.code.startsWith('Key')) label = e.code.replace('Key', '');
        if (e.code.startsWith('Digit')) label = e.code.replace('Digit', '');

        this.keybindings[index] = e.code;
        this.keyLabels[index] = label;

        const input = document.getElementById(`keybind-${index}`);
        if (input) input.value = label;

        this._updateKeyChips();
        localStorage.setItem('virtuoso_keys', JSON.stringify(
            this.keybindings.map((code, i) => ({ code, label: this.keyLabels[i] }))
        ));

        delete this._listeningForKeyIndex;
    }

    _applyKeyPreset(codes, labels) {
        this.keybindings = codes;
        this.keyLabels = labels;
        for (let i = 0; i < 4; i++) {
            const input = document.getElementById(`keybind-${i}`);
            if (input) input.value = labels[i];
        }
        this._updateKeyChips();
        localStorage.setItem('virtuoso_keys', JSON.stringify(
            codes.map((code, i) => ({ code, label: labels[i] }))
        ));
    }

    _updateKeyChips() {
        for (let i = 0; i < 4; i++) {
            const pedal = document.getElementById(`key-chip-${i}`);
            if (pedal) {
                const labelEl = pedal.querySelector('.pedal-key-label');
                if (labelEl) labelEl.textContent = this.keyLabels[i];
            }
        }
    }

    _closeAllOverlays() {
        document.querySelectorAll('.screen-overlay').forEach(el => el.classList.remove('active'));
    }

    goToMenu() {
        window.audioEngine.stopPreview();
        this.currentState = this.STATE.MENU;
        this._closeAllOverlays();
        document.getElementById('screen-menu').classList.add('active');
        document.getElementById('game-hud').classList.remove('active');
        this._populateSongList();
    }

    togglePause() {
        if (this.currentState === this.STATE.PLAYING) {
            this.currentState = this.STATE.PAUSED;
            document.getElementById('screen-pause').classList.add('active');
        } else if (this.currentState === this.STATE.PAUSED) {
            this.currentState = this.STATE.PLAYING;
            document.getElementById('screen-pause').classList.remove('active');
            this.lastFrameTime = performance.now();
        }
    }

    // ==========================================
    // Gameplay Lifecycle & Start Runway
    // ==========================================

    startSong(song) {
        window.audioEngine.init();
        window.audioEngine.stopPreview();
        this._closeAllOverlays();
        document.getElementById('game-hud').classList.add('active');

        // Set song title in HUD
        const nameEl = document.getElementById('hud-song-name');
        if (nameEl) nameEl.textContent = song.title;

        this.currentSong = song;
        this.isEndlessMode = false;
        this.songNotes = [...song.notes];
        this.totalNotesInSong = this.songNotes.length;
        this.completedNotesCount = 0;
        this.nextNoteIndex = 0;
        this.activeTiles = [];

        this.score = 0;
        this.combo = 0;
        this.maxCombo = 0;
        this.perfectCount = 0;
        this.greatCount = 0;
        this.goodCount = 0;
        this.missCount = 0;
        this.speed = song.speed;
        this.unlockedStars = [false, false, false];

        this._updateHUD();
        this._spawnInitialRunway();

        this.currentState = this.STATE.READY;
        this.lastFrameTime = performance.now();
    }

    startEndlessMode() {
        window.audioEngine.init();
        window.audioEngine.stopPreview();
        this._closeAllOverlays();
        document.getElementById('game-hud').classList.add('active');

        const nameEl = document.getElementById('hud-song-name');
        if (nameEl) nameEl.textContent = 'Endless Maestro';

        this.currentSong = {
            id: 'endless',
            title: 'Endless Maestro',
            composer: 'Procedural Classical',
            bpm: 140,
            accentColor: '#ff007f'
        };
        this.isEndlessMode = true;
        this.endlessGenerator = new ProceduralEndlessSong();
        this.totalNotesInSong = 9999;
        this.completedNotesCount = 0;
        this.nextNoteIndex = 0;
        this.activeTiles = [];

        this.score = 0;
        this.combo = 0;
        this.maxCombo = 0;
        this.perfectCount = 0;
        this.greatCount = 0;
        this.goodCount = 0;
        this.missCount = 0;
        this.speed = 420;
        this.unlockedStars = [false, false, false];

        this._updateHUD();
        this._spawnInitialRunway();

        this.currentState = this.STATE.READY;
        this.lastFrameTime = performance.now();
    }

    _spawnInitialRunway() {
        const firstTileY = this.judgmentLineY - this.standardTileHeight;
        this._spawnNextTile(firstTileY, true);

        let currentY = firstTileY;
        for (let i = 1; i < 5; i++) {
            const nextNote = this.isEndlessMode 
                ? this.endlessGenerator.getNextNote(this.nextNoteIndex, this.speed)
                : this.songNotes[this.nextNoteIndex];
            if (!nextNote) break;

            const nextH = nextNote.isHold 
                ? Math.max(this.standardTileHeight * 1.8, (nextNote.holdLength || 1.5) * (this.speed * 0.4))
                : this.standardTileHeight;

            currentY -= nextH + 30;
            this._spawnNextTile(currentY, false);
        }
    }

    _spawnNextTile(forcedY = null, isStart = false) {
        let noteData = null;

        if (this.isEndlessMode) {
            noteData = this.endlessGenerator.getNextNote(this.nextNoteIndex, this.speed);
        } else {
            if (this.nextNoteIndex >= this.songNotes.length) return;
            noteData = this.songNotes[this.nextNoteIndex];
        }

        let tileHeight = this.standardTileHeight;
        if (noteData.isHold) {
            tileHeight = Math.max(this.standardTileHeight * 1.8, (noteData.holdLength || 1.5) * (this.speed * 0.4));
        }

        let topY = forcedY;
        if (topY === null) {
            if (this.activeTiles.length > 0) {
                const topmostTile = this.activeTiles[this.activeTiles.length - 1];
                topY = topmostTile.y - tileHeight - 30;
            } else {
                topY = -tileHeight;
            }
        }

        const tile = {
            id: this.nextNoteIndex,
            note: noteData.note,
            lane: noteData.lane,
            y: topY,
            height: tileHeight,
            duration: noteData.duration,
            isHold: !!noteData.isHold,
            holdLength: noteData.holdLength || 1.0,
            isGold: !!noteData.isGold,
            isStart: isStart,
            state: 'active',
            holdProgress: 0,
            voiceHandle: null
        };

        this.activeTiles.push(tile);
        this.nextNoteIndex++;
    }

    // ==========================================
    // Input & Hit Evaluation
    // ==========================================

    _handleLanePress(lane) {
        this.lanePressState[lane] = true;
        this._animateKeyChip(lane, true);
        this._addLaneRipple(lane);

        const candidates = this.activeTiles.filter(t => t.lane === lane && (t.state === 'active' || t.state === 'holding'));

        if (candidates.length === 0) {
            this._handleEmptyTap(lane);
            return;
        }

        // Sort: lowest on screen first
        candidates.sort((a, b) => (b.y + b.height) - (a.y + a.height));
        const targetTile = candidates[0];

        // Ready state start trigger
        if (this.currentState === this.STATE.READY) {
            if (targetTile.isStart) {
                this.currentState = this.STATE.PLAYING;
                this.lastFrameTime = performance.now();
            } else {
                this._handleEmptyTap(lane);
                return;
            }
        }

        const tileTop = targetTile.y;
        const tileBottom = targetTile.y + targetTile.height;
        const timingDiff = tileBottom - this.judgmentLineY;
        const absDiff = Math.abs(timingDiff);

        const perfectWindow = 65;
        const greatWindow = 125;
        const goodWindow = 180;

        const isCrossing = targetTile.isHold && tileBottom >= this.judgmentLineY && tileTop <= this.judgmentLineY;

        if (absDiff <= goodWindow || isCrossing) {
            let judgment = 'GOOD';
            let baseScore = 50;

            if (absDiff <= perfectWindow) {
                judgment = 'PERFECT!';
                baseScore = 300;
                this.perfectCount++;
            } else if (absDiff <= greatWindow) {
                judgment = 'GREAT!';
                baseScore = 150;
                this.greatCount++;
            } else {
                this.goodCount++;
            }

            if (targetTile.isGold) baseScore *= 2;

            if (targetTile.isHold) {
                targetTile.state = 'holding';
                const voice = window.audioEngine.playNote(targetTile.note, targetTile.holdLength * 1.5, 0.9, true);
                targetTile.voiceHandle = voice;
                this.activeHoldVoices[lane] = { tile: targetTile, voiceHandle: voice };
            } else {
                targetTile.state = 'completed';
                window.audioEngine.playNote(targetTile.note, targetTile.duration * 1.6, 0.85);
                this.completedNotesCount++;
            }

            this.combo++;
            if (this.combo > this.maxCombo) this.maxCombo = this.combo;

            const comboMultiplier = Math.min(4, 1 + Math.floor(this.combo / 10) * 0.25);
            const addedScore = Math.round(baseScore * comboMultiplier);
            this.score += addedScore;

            // Visual feedback
            this._spawnHitParticles(lane, this.judgmentLineY, targetTile.isGold);
            this._spawnFloatingText(lane, judgment, absDiff <= perfectWindow ? '#ffd700' : '#00f2fe');
            this._punchComboBadge();
            this._updateHUD();

            this._checkProgress();
        } else if (tileBottom < this.judgmentLineY - goodWindow) {
            this._handleEmptyTap(lane);
        } else {
            this._handleEmptyTap(lane);
        }
    }

    _handleLaneRelease(lane) {
        this.lanePressState[lane] = false;
        this._animateKeyChip(lane, false);

        const activeHold = this.activeHoldVoices[lane];
        if (activeHold) {
            const { tile, voiceHandle } = activeHold;
            if (voiceHandle) voiceHandle.release();

            if (tile.state === 'holding') {
                tile.state = 'completed';
                this.completedNotesCount++;

                if (tile.y >= this.judgmentLineY - 60) {
                    this._spawnFloatingText(lane, 'PERFECT HOLD!', '#ffd700');
                    this.score += 200;
                } else {
                    this._spawnFloatingText(lane, 'EARLY RELEASE', '#a0a5c0');
                }

                this._checkProgress();
            }
            this.activeHoldVoices[lane] = null;
        }
    }

    _handleEmptyTap(lane) {
        if (this.isZenMode) return;

        this._triggerCameraShake(16, 0.45);
        window.audioEngine.playErrorSound();
        this._showGameOver('Tapped empty lane!');
    }

    _animateKeyChip(lane, isPressed) {
        const pedal = document.getElementById(`key-chip-${lane}`);
        if (pedal) {
            pedal.classList.toggle('pressed', isPressed);
        }
    }

    _addLaneRipple(lane) {
        this.laneRipples.push({
            lane,
            y: this.judgmentLineY,
            radius: 10,
            alpha: 0.8
        });
    }

    _triggerCameraShake(magnitude = 10, durationSec = 0.3) {
        if (!this.enableCameraShake) return;
        this.shakeMagnitude = magnitude;
        this.shakeTimer = durationSec;
    }

    // ==========================================
    // Game Loop & Update Logic
    // ==========================================

    _gameLoop(timestamp) {
        const delta = Math.min(0.08, (timestamp - this.lastFrameTime) / 1000);
        this.lastFrameTime = timestamp;

        if (this.currentState === this.STATE.PLAYING) {
            this._update(delta);
        }

        this._render();
        requestAnimationFrame((t) => this._gameLoop(t));
    }

    _update(delta) {
        if (this.isEndlessMode) {
            this.speed += delta * 4;
        }

        if (this.shakeTimer > 0) {
            this.shakeTimer -= delta;
            if (this.shakeTimer <= 0) this.shakeMagnitude = 0;
        }

        // Update Tiles position
        for (let i = 0; i < this.activeTiles.length; i++) {
            const tile = this.activeTiles[i];
            tile.y += this.speed * delta;

            if (tile.state === 'holding') {
                if (Math.random() < 0.6) {
                    this._spawnHitParticles(tile.lane, this.judgmentLineY, tile.isGold, 2);
                }
                this.score += Math.round(delta * 220);
                this._updateHUD();

                if (tile.y >= this.judgmentLineY) {
                    tile.state = 'completed';
                    if (tile.voiceHandle) tile.voiceHandle.release();
                    this.activeHoldVoices[tile.lane] = null;
                    this.completedNotesCount++;
                    this._spawnFloatingText(tile.lane, 'PERFECT HOLD!', '#ffd700');
                    this._checkProgress();
                }
            }

            if (tile.state === 'active') {
                if (tile.y > this.judgmentLineY + 50) {
                    tile.state = 'missed';
                    this.missCount++;
                    this.combo = 0;
                    this._updateHUD();

                    if (!this.isZenMode) {
                        this._triggerCameraShake(18, 0.45);
                        window.audioEngine.playErrorSound();
                        this._showGameOver('Tile missed!');
                        return;
                    } else {
                        window.audioEngine.playNote('C3', 0.5, 0.3);
                        this._spawnFloatingText(tile.lane, 'MISSED', '#ef4444');
                    }
                }
            }
        }

        this.activeTiles = this.activeTiles.filter(t => t.y < this.height + 150);

        const highestTileY = this.activeTiles.length > 0 
            ? Math.min(...this.activeTiles.map(t => t.y)) 
            : 0;

        if (highestTileY > -this.standardTileHeight * 2) {
            this._spawnNextTile();
        }

        // Particles
        for (let i = this.particles.length - 1; i >= 0; i--) {
            const p = this.particles[i];
            p.x += p.vx * delta * 60;
            p.y += p.vy * delta * 60;
            p.alpha -= p.decay * delta * 60;
            if (p.alpha <= 0) {
                this.particles.splice(i, 1);
            }
        }

        // Floating texts
        for (let i = this.floatingTexts.length - 1; i >= 0; i--) {
            const ft = this.floatingTexts[i];
            ft.y -= 40 * delta;
            ft.alpha -= 1.2 * delta;
            ft.scale = Math.min(1.3, ft.scale + 0.4 * delta);
            if (ft.alpha <= 0) {
                this.floatingTexts.splice(i, 1);
            }
        }

        // Lane Ripples
        for (let i = this.laneRipples.length - 1; i >= 0; i--) {
            const rip = this.laneRipples[i];
            rip.radius += 180 * delta;
            rip.alpha -= 2.0 * delta;
            if (rip.alpha <= 0) {
                this.laneRipples.splice(i, 1);
            }
        }
    }

    _checkProgress() {
        if (this.isEndlessMode) return;

        if (this.completedNotesCount >= this.totalNotesInSong && this.activeTiles.every(t => t.state === 'completed' || t.state === 'missed')) {
            setTimeout(() => {
                this._showVictory();
            }, 600);
        }
    }

    // ==========================================
    // Render
    // ==========================================

    _render() {
        this.ctx.save();

        if (this.shakeMagnitude > 0) {
            const ox = (Math.random() * 2 - 1) * this.shakeMagnitude;
            const oy = (Math.random() * 2 - 1) * this.shakeMagnitude;
            this.ctx.translate(ox, oy);
        }

        this.ctx.clearRect(0, 0, this.width, this.height);

        const palette = THEME_PALETTES[this.activeTheme] || THEME_PALETTES['theme-obsidian'];

        this._renderLanes(palette);
        this._renderJudgmentLine(palette);
        this._renderTiles(palette);
        this._renderRipples(palette);
        this._renderParticles();
        this._renderFloatingTexts();

        if (this.currentState === this.STATE.READY) {
            this._renderReadyPrompt(palette);
        }

        this.ctx.restore();
    }

    _renderLanes(palette) {
        for (let i = 0; i < this.numLanes; i++) {
            const x = i * this.laneWidth;

            if (this.lanePressState[i]) {
                const grad = this.ctx.createLinearGradient(0, this.judgmentLineY - 140, 0, this.judgmentLineY + 60);
                grad.addColorStop(0, 'rgba(0, 0, 0, 0)');
                grad.addColorStop(0.7, palette.laneGlowStart);
                grad.addColorStop(1, palette.laneGlowEnd);

                this.ctx.fillStyle = grad;
                this.ctx.fillRect(x, 0, this.laneWidth, this.height);
            }

            this.ctx.strokeStyle = palette.laneDivide;
            this.ctx.lineWidth = 1;
            this.ctx.beginPath();
            this.ctx.moveTo(x, 0);
            this.ctx.lineTo(x, this.height);
            this.ctx.stroke();
        }
    }

    _renderJudgmentLine(palette) {
        const y = this.judgmentLineY;
        const grad = this.ctx.createLinearGradient(0, y - 3, 0, y + 3);
        grad.addColorStop(0, 'rgba(255, 255, 255, 0.05)');
        grad.addColorStop(0.5, palette.lineColor);
        grad.addColorStop(1, 'rgba(255, 255, 255, 0.05)');

        this.ctx.fillStyle = grad;
        this.ctx.fillRect(0, y - 3, this.width, 6);

        for (let i = 0; i <= this.numLanes; i++) {
            this.ctx.fillStyle = palette.accent;
            this.ctx.beginPath();
            this.ctx.arc(i * this.laneWidth, y, 3, 0, Math.PI * 2);
            this.ctx.fill();
        }
    }

    _renderTiles(palette) {
        const padding = 3;

        this.activeTiles.forEach(tile => {
            const x = tile.lane * this.laneWidth + padding;
            const w = this.laneWidth - padding * 2;
            const y = tile.y;
            const h = tile.height;

            if (y + h < -50 || y > this.height + 50) return;

            this.ctx.save();

            if (tile.isHold) {
                this._renderHoldTile(x, y, w, h, tile, palette);
            } else {
                this._renderStandardTile(x, y, w, h, tile, palette);
            }

            this.ctx.restore();
        });
    }

    _renderStandardTile(x, y, w, h, tile, palette) {
        const radius = 8;

        if (tile.state === 'completed') {
            this.ctx.fillStyle = 'rgba(255, 255, 255, 0.12)';
        } else if (tile.state === 'missed') {
            this.ctx.fillStyle = 'rgba(239, 68, 68, 0.65)';
        } else if (tile.isGold) {
            const grad = this.ctx.createLinearGradient(x, y, x + w, y + h);
            grad.addColorStop(0, '#ffd700');
            grad.addColorStop(0.5, '#ffa500');
            grad.addColorStop(1, '#ff8c00');
            this.ctx.fillStyle = grad;
            this.ctx.shadowColor = 'rgba(255, 215, 0, 0.7)';
            this.ctx.shadowBlur = 18;
        } else {
            const grad = this.ctx.createLinearGradient(x, y, x, y + h);
            grad.addColorStop(0, palette.tileBg[0]);
            grad.addColorStop(0.5, palette.tileBg[1]);
            grad.addColorStop(1, palette.tileBg[2]);
            this.ctx.fillStyle = grad;
            this.ctx.shadowColor = palette.tileGlow;
            this.ctx.shadowBlur = 10;
        }

        this._roundRect(this.ctx, x, y, w, h, radius, true, false);

        this.ctx.shadowBlur = 0;
        this.ctx.strokeStyle = tile.isGold ? '#ffffff' : palette.tileBorder;
        this.ctx.lineWidth = tile.isGold ? 2 : 1;
        this._roundRect(this.ctx, x, y, w, h, radius, false, true);

        if (tile.isStart && this.currentState === this.STATE.READY) {
            const pulse = 1 + Math.sin(performance.now() * 0.007) * 0.12;
            this.ctx.save();
            this.ctx.translate(x + w / 2, y + h / 2);
            this.ctx.scale(pulse, pulse);
            this.ctx.fillStyle = '#ffffff';
            this.ctx.font = '800 16px "Outfit", sans-serif';
            this.ctx.textAlign = 'center';
            this.ctx.textBaseline = 'middle';
            this.ctx.shadowColor = palette.accent;
            this.ctx.shadowBlur = 14;
            this.ctx.fillText('START', 0, 0);
            this.ctx.restore();
        } else {
            this.ctx.fillStyle = tile.isGold ? '#000000' : palette.watermark;
            this.ctx.font = 'bold 15px sans-serif';
            this.ctx.textAlign = 'center';
            this.ctx.textBaseline = 'middle';
            this.ctx.fillText(tile.isGold ? '★' : '♪', x + w / 2, y + h / 2);
        }
    }

    _renderHoldTile(x, y, w, h, tile, palette) {
        const radius = 8;
        const grad = this.ctx.createLinearGradient(x, y, x, y + h);

        if (tile.state === 'holding') {
            grad.addColorStop(0, '#ffd700');
            grad.addColorStop(1, '#ff6b6b');
            this.ctx.shadowColor = 'rgba(255, 215, 0, 0.8)';
            this.ctx.shadowBlur = 20;
        } else if (tile.state === 'completed') {
            grad.addColorStop(0, 'rgba(255, 255, 255, 0.12)');
            grad.addColorStop(1, 'rgba(255, 255, 255, 0.04)');
        } else {
            grad.addColorStop(0, palette.holdGrad[0]);
            grad.addColorStop(0.3, palette.holdGrad[1]);
            grad.addColorStop(1, palette.holdGrad[2]);
        }

        this.ctx.fillStyle = grad;
        this._roundRect(this.ctx, x, y, w, h, radius, true, false);

        this.ctx.strokeStyle = 'rgba(255, 255, 255, 0.6)';
        this.ctx.lineWidth = 3;
        this.ctx.beginPath();
        this.ctx.moveTo(x + w / 2, y + 10);
        this.ctx.lineTo(x + w / 2, y + h - 10);
        this.ctx.stroke();

        this.ctx.fillStyle = '#ffffff';
        this.ctx.font = '800 11px "Outfit", sans-serif';
        this.ctx.textAlign = 'center';
        this.ctx.fillText('HOLD', x + w / 2, y + h - 18);
    }

    _renderReadyPrompt(palette) {
        const promptY = this.judgmentLineY - this.standardTileHeight - 45;
        const bounce = Math.sin(performance.now() * 0.006) * 4;

        this.ctx.save();
        this.ctx.fillStyle = 'rgba(10, 12, 18, 0.85)';
        this.ctx.strokeStyle = palette.accent;
        this.ctx.lineWidth = 1.5;

        const w = 240;
        const h = 34;
        const x = (this.width - w) / 2;
        const y = promptY + bounce;

        this._roundRect(this.ctx, x, y, w, h, 17, true, true);

        this.ctx.fillStyle = '#ffffff';
        this.ctx.font = '700 12px "Outfit", sans-serif';
        this.ctx.textAlign = 'center';
        this.ctx.textBaseline = 'middle';
        this.ctx.fillText('👆 Tap START tile to begin', this.width / 2, y + h / 2);
        this.ctx.restore();
    }

    _roundRect(ctx, x, y, width, height, radius, fill, stroke) {
        ctx.beginPath();
        ctx.moveTo(x + radius, y);
        ctx.lineTo(x + width - radius, y);
        ctx.quadraticCurveTo(x + width, y, x + width, y + radius);
        ctx.lineTo(x + width, y + height - radius);
        ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
        ctx.lineTo(x + radius, y + height);
        ctx.quadraticCurveTo(x, y + height, x, y + height - radius);
        ctx.lineTo(x, y + radius);
        ctx.quadraticCurveTo(x, y, x + radius, y);
        ctx.closePath();
        if (fill) ctx.fill();
        if (stroke) ctx.stroke();
    }

    _renderRipples(palette) {
        this.laneRipples.forEach(rip => {
            const centerX = rip.lane * this.laneWidth + this.laneWidth / 2;
            this.ctx.save();
            this.ctx.strokeStyle = `rgba(${palette.accentRgb}, ${Math.max(0, Math.min(1, rip.alpha))})`;
            this.ctx.lineWidth = 3;
            this.ctx.beginPath();
            this.ctx.arc(centerX, rip.y, rip.radius, 0, Math.PI * 2);
            this.ctx.stroke();
            this.ctx.restore();
        });
    }

    _renderParticles() {
        this.particles.forEach(p => {
            this.ctx.save();
            this.ctx.fillStyle = p.color;
            this.ctx.globalAlpha = Math.max(0, p.alpha);
            this.ctx.beginPath();
            this.ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
            this.ctx.fill();
            this.ctx.restore();
        });
    }

    _renderFloatingTexts() {
        this.floatingTexts.forEach(ft => {
            const centerX = ft.lane * this.laneWidth + this.laneWidth / 2;
            this.ctx.save();
            this.ctx.globalAlpha = Math.max(0, ft.alpha);
            this.ctx.translate(centerX, ft.y);
            this.ctx.scale(ft.scale, ft.scale);
            this.ctx.fillStyle = ft.color;
            this.ctx.shadowColor = ft.color;
            this.ctx.shadowBlur = 14;
            this.ctx.font = '900 16px "Outfit", sans-serif';
            this.ctx.textAlign = 'center';
            this.ctx.fillText(ft.text, 0, 0);
            this.ctx.restore();
        });
    }

    _spawnHitParticles(lane, y, isGold, count = 12) {
        const centerX = lane * this.laneWidth + this.laneWidth / 2;
        const colors = isGold 
            ? ['#ffd700', '#ffa500', '#ffffff', '#ffea00'] 
            : ['#d4af37', '#ffffff', '#00f2fe', '#c77dff'];

        for (let i = 0; i < count; i++) {
            const angle = Math.random() * Math.PI * 2;
            const speed = 2 + Math.random() * 5;
            this.particles.push({
                x: centerX + (Math.random() - 0.5) * 40,
                y: y + (Math.random() - 0.5) * 15,
                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed - 1.5,
                radius: 1.5 + Math.random() * 3,
                color: colors[Math.floor(Math.random() * colors.length)],
                alpha: 1.0,
                decay: 0.02 + Math.random() * 0.03
            });
        }
    }

    _spawnFloatingText(lane, text, color) {
        this.floatingTexts.push({
            lane,
            text,
            color,
            y: this.judgmentLineY - 30,
            alpha: 1.0,
            scale: 0.8
        });
    }

    _punchComboBadge() {
        const badge = document.getElementById('hud-combo');
        if (!badge) return;
        badge.classList.remove('punch');
        void badge.offsetWidth;
        badge.classList.add('punch');
    }

    _updateHUD() {
        const scoreEl = document.getElementById('hud-score');
        if (scoreEl) scoreEl.textContent = this.score.toLocaleString();

        const comboEl = document.getElementById('hud-combo');
        const comboNum = document.getElementById('combo-number');
        if (comboEl && comboNum) {
            comboNum.textContent = this.combo;
            comboEl.style.display = this.combo > 1 ? 'inline-flex' : 'none';
        }

        const fillEl = document.getElementById('hud-progress-fill');
        if (fillEl && !this.isEndlessMode && this.totalNotesInSong > 0) {
            const pct = Math.min(100, Math.round((this.completedNotesCount / this.totalNotesInSong) * 100));
            fillEl.style.width = `${pct}%`;

            // Star milestone chimes and visual pops
            if (pct >= 30 && !this.unlockedStars[0]) {
                this.unlockedStars[0] = true;
                window.audioEngine.playStarChime();
                this._spawnHitParticles(1, this.judgmentLineY, true, 16);
            }
            if (pct >= 70 && !this.unlockedStars[1]) {
                this.unlockedStars[1] = true;
                window.audioEngine.playStarChime();
                this._spawnHitParticles(2, this.judgmentLineY, true, 16);
            }
            if (pct >= 100 && !this.unlockedStars[2]) {
                this.unlockedStars[2] = true;
                window.audioEngine.playStarChime();
                this._spawnHitParticles(3, this.judgmentLineY, true, 20);
            }

            document.getElementById('star-mark-1')?.classList.toggle('active', pct >= 30);
            document.getElementById('star-mark-2')?.classList.toggle('active', pct >= 70);
            document.getElementById('star-mark-3')?.classList.toggle('active', pct >= 100);
        }
    }

    _showGameOver(reason) {
        this.currentState = this.STATE.GAMEOVER;

        const songKey = this.isEndlessMode ? 'endless' : this.currentSong.id;
        const prevHS = parseInt(localStorage.getItem(`virtuoso_hs_${songKey}`) || '0', 10);
        if (this.score > prevHS) {
            localStorage.setItem(`virtuoso_hs_${songKey}`, this.score);
        }

        const pct = this.isEndlessMode 
            ? '100%' 
            : `${Math.round((this.completedNotesCount / this.totalNotesInSong) * 100)}%`;

        document.getElementById('gameover-reason').textContent = reason;
        document.getElementById('gameover-score').textContent = this.score.toLocaleString();
        document.getElementById('gameover-combo').textContent = this.maxCombo;
        document.getElementById('gameover-progress').textContent = pct;
        document.getElementById('gameover-highscore').textContent = Math.max(this.score, prevHS).toLocaleString();

        document.getElementById('screen-gameover').classList.add('active');
    }

    _showVictory() {
        this.currentState = this.STATE.VICTORY;
        window.audioEngine.playVictoryFanfare();

        const totalHits = this.perfectCount + this.greatCount + this.goodCount + this.missCount;
        const accuracy = totalHits > 0 
            ? Math.round(((this.perfectCount * 1.0 + this.greatCount * 0.75 + this.goodCount * 0.5) / totalHits) * 100) 
            : 100;

        let stars = 1;
        if (accuracy >= 80) stars = 2;
        if (accuracy >= 94 && this.missCount === 0) stars = 3;

        let rating = 'A';
        if (accuracy >= 90) rating = 'S';
        if (accuracy >= 96) rating = 'SS';
        if (accuracy >= 99 && this.missCount === 0) rating = 'SSS';

        const songKey = this.currentSong.id;
        const prevHS = parseInt(localStorage.getItem(`virtuoso_hs_${songKey}`) || '0', 10);
        if (this.score > prevHS) {
            localStorage.setItem(`virtuoso_hs_${songKey}`, this.score);
        }

        const prevStars = parseInt(localStorage.getItem(`virtuoso_stars_${songKey}`) || '0', 10);
        if (stars > prevStars) {
            localStorage.setItem(`virtuoso_stars_${songKey}`, stars);
        }

        document.getElementById('victory-stars').textContent = '★'.repeat(stars) + '☆'.repeat(3 - stars);
        document.getElementById('victory-score').textContent = this.score.toLocaleString();
        document.getElementById('victory-accuracy').textContent = `${accuracy}%`;
        document.getElementById('victory-maxcombo').textContent = this.maxCombo;
        document.getElementById('victory-rating').textContent = rating;

        const perfEl = document.getElementById('victory-perfects');
        if (perfEl) perfEl.textContent = this.perfectCount;

        for (let i = 0; i < 4; i++) {
            this._spawnHitParticles(i, this.height * 0.5, true, 20);
        }

        document.getElementById('screen-victory').classList.add('active');
    }
}

window.addEventListener('DOMContentLoaded', () => {
    window.game = new VirtuosoGame();
});
