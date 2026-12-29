const MAX_MISTAKES = 3;
const MAX_HINTS = 3;
const SAVE_KEY = 'master-sudoku-save-v2';
const THEME_KEY = 'master-sudoku-theme';
const DIFFICULTY_KEY = 'master-sudoku-difficulty';
const BEST_KEY = 'master-sudoku-best';
const LANG_KEY = 'master-sudoku-lang';
const GYM_LEVEL_KEY = 'master-sudoku-gym-level-v1';

const I18N = window.SUDOKU_I18N;
const LEVEL_LABELS = window.SUDOKU_LEVEL_LABELS;
const GYM_TRICKS = window.SUDOKU_GYM_TRICKS;
const GYM_GLOSSARY = window.SUDOKU_GYM_GLOSSARY;
const ALMANAC_DATA = window.SUDOKU_ALMANAC_DATA;
const { DIFFICULTIES, generatePuzzleFlat } = window.SUDOKU_SOLVER;
const { generateScenario } = window.SUDOKU_GYM_GENERATOR;

const ICONS = {
    trophy: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"/><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"/><path d="M4 22h16"/><path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22"/><path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22"/><path d="M18 2H6v7a6 6 0 0 0 12 0V2Z"/></svg>',
    xCircle: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="m15 9-6 6"/><path d="m9 9 6 6"/></svg>',
    help: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><path d="M12 17h.01"/></svg>',
    bulb: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18h6"/><path d="M10 22h4"/><path d="M15.09 14c.18-.98.65-1.74 1.41-2.5A4.65 4.65 0 0 0 18 8 6 6 0 0 0 6 8c0 1 .23 2.23 1.5 3.5A4.61 4.61 0 0 1 8.91 14"/></svg>',
    eraser: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m7 21-4.3-4.3a1 1 0 0 1 0-1.4l10-10a1 1 0 0 1 1.4 0l5.6 5.6a1 1 0 0 1 0 1.4L12 21"/><path d="M22 21H7"/><path d="m5 11 9 9"/></svg>',
    eye: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2.5 12S6 5 12 5s9.5 7 9.5 7S18 19 12 19s-9.5-7-9.5-7Z"/><circle cx="12" cy="12" r="3"/></svg>',
    refresh: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a9 9 0 1 1-2.64-6.36"/><path d="M21 3v6h-6"/></svg>',
};

/* ---------- Small helpers ---------- */
function storageGet(key) {
    try {
        return localStorage.getItem(key);
    } catch (error) {
        return null;
    }
}

function storageSet(key, value) {
    try {
        localStorage.setItem(key, value);
    } catch (error) {
        /* Storage may be unavailable (private mode, quota, ...) */
    }
}

function storageRemove(key) {
    try {
        localStorage.removeItem(key);
    } catch (error) {
        /* ignore */
    }
}

function formatTime(totalSeconds) {
    const minutes = Math.floor(totalSeconds / 60).toString().padStart(2, '0');
    const seconds = (totalSeconds % 60).toString().padStart(2, '0');
    return `${minutes}:${seconds}`;
}

function escapeHtml(value) {
    return String(value)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

function isInteger(value) {
    return typeof value === 'number' && Number.isInteger(value);
}

function isMatrix(matrix) {
    return Array.isArray(matrix) &&
        matrix.length === 9 &&
        matrix.every(row =>
            Array.isArray(row) &&
            row.length === 9 &&
            row.every(isInteger)
        );
}

function to2D(flat) {
    const grid = [];
    for (let r = 0; r < 9; r++) {
        grid.push(flat.slice(r * 9, r * 9 + 9));
    }
    return grid;
}

/* ---------- Game ---------- */
class SudokuGame {
    constructor() {
        this.cellEls = [];
        this.valueEls = [];
        this.noteEls = [];
        this.timerInterval = null;
        this.toastTimer = null;
        this.confettiFrame = null;
        this.modalOpen = false;
        this.modalDismissible = true;
        this.activeHint = null;
        this.currentView = 'play';
        this.quizState = this.createQuizState();
        this.completedLessons = this.loadGymProgress();
        const savedLevel = storageGet(GYM_LEVEL_KEY);
        this.gymLevel = ['basic', 'intermediate', 'advanced'].includes(savedLevel)
            ? savedLevel
            : this.findDefaultGymLevel();
        this.lessonIndex = this.findFirstIncompleteLesson(this.gymLevel);
        this.gymScenario = null;
        this.scenarioLessonId = null;

        const savedLang = storageGet(LANG_KEY);
        this.lang = savedLang === 'en' || savedLang === 'vi' ? savedLang : 'vi';

        this.cacheDom();
        this.buildBoard();
        this.applyInitialTheme();
        this.bindEvents();
        this.applyLanguage();

        if (!this.restoreSavedState()) {
            const savedDifficulty = storageGet(DIFFICULTY_KEY);
            this.difficulty = DIFFICULTIES[savedDifficulty] ? savedDifficulty : 'easy';
            this.newGame();
        }
    }

    cacheDom() {
        this.gridEl = document.getElementById('grid');
        this.pauseOverlay = document.getElementById('pause-overlay');
        this.resumeBtn = document.getElementById('resume-btn');
        this.themeBtn = document.getElementById('theme-btn');
        this.soundBtn = document.getElementById('sound-btn');
        this.newGameBtn = document.getElementById('new-game-btn');
        this.difficultyTabs = Array.from(document.querySelectorAll('.difficulty-tab'));
        this.scoreEl = document.getElementById('score');
        this.mistakesEl = document.getElementById('mistakes');
        this.mistakesCard = document.getElementById('mistakes-card');
        this.timerEl = document.getElementById('timer');
        this.pauseBtn = document.getElementById('pause-btn');
        this.progressFill = document.getElementById('progress-fill');
        this.progressTrack = document.getElementById('progress-track');
        this.undoBtn = document.getElementById('undo-btn');
        this.eraseBtn = document.getElementById('erase-btn');
        this.notesBtn = document.getElementById('notes-btn');
        this.notesStateEl = document.getElementById('notes-state');
        this.hintBtn = document.getElementById('hint-btn');
        this.hintStateEl = document.getElementById('hint-state');
        this.hintPanel = document.getElementById('hint-panel');
        this.hintStepBadge = document.getElementById('hint-step-badge');
        this.hintText = document.getElementById('hint-text');
        this.hintSteps = document.getElementById('hint-steps');
        this.hintNextBtn = document.getElementById('hint-next-btn');
        this.hintCloseBtn = document.getElementById('hint-close-btn');
        this.solveBtn = document.getElementById('solve-btn');
        this.numberBtns = Array.from(document.querySelectorAll('.number-btn'));
        this.modalBackdrop = document.getElementById('modal-backdrop');
        this.modalIcon = document.getElementById('modal-icon');
        this.modalTitle = document.getElementById('modal-title');
        this.modalText = document.getElementById('modal-text');
        this.modalStats = document.getElementById('modal-stats');
        this.modalActions = document.getElementById('modal-actions');
        this.toastEl = document.getElementById('toast');
        this.confettiCanvas = document.getElementById('confetti-canvas');
        this.navTabs = Array.from(document.querySelectorAll('.nav-tab'));
        this.views = Array.from(document.querySelectorAll('.page-view'));
        this.langBtns = Array.from(document.querySelectorAll('.lang-btn'));
        this.gymLead = document.getElementById('gym-lead');
        this.gymRoadmap = document.getElementById('gym-roadmap');
        this.gymGlossary = document.getElementById('gym-glossary');
        this.lessonNav = document.getElementById('lesson-nav');
        this.lessonStage = document.getElementById('lesson-stage');
        this.almanacBody = document.getElementById('almanac-body');
        this.tipEl = document.getElementById('tip-text');
    }

    buildBoard() {
        this.gridEl.innerHTML = '';
        this.cellEls = [];
        this.valueEls = [];
        this.noteEls = [];

        for (let r = 0; r < 9; r++) {
            this.cellEls[r] = [];
            this.valueEls[r] = [];
            this.noteEls[r] = [];
            for (let c = 0; c < 9; c++) {
                const cell = document.createElement('div');
                cell.className = 'cell';
                cell.dataset.row = r;
                cell.dataset.col = c;
                cell.setAttribute('role', 'gridcell');

                const valueEl = document.createElement('span');
                valueEl.className = 'cell-value';

                const notesEl = document.createElement('div');
                notesEl.className = 'cell-notes';
                const noteEls = [];
                for (let n = 1; n <= 9; n++) {
                    const note = document.createElement('span');
                    note.className = 'cell-note';
                    note.textContent = n;
                    notesEl.appendChild(note);
                    noteEls.push(note);
                }

                cell.appendChild(valueEl);
                cell.appendChild(notesEl);
                this.gridEl.appendChild(cell);

                this.cellEls[r][c] = cell;
                this.valueEls[r][c] = valueEl;
                this.noteEls[r][c] = noteEls;
            }
        }
    }

    applyInitialTheme() {
        let theme = storageGet(THEME_KEY);
        if (theme !== 'light' && theme !== 'dark') {
            theme = 'light';
        }
        this.setTheme(theme, false);
    }

    setTheme(theme, persist = true) {
        this.theme = theme;
        document.documentElement.dataset.theme = theme;
        const meta = document.querySelector('meta[name="theme-color"]');
        if (meta) meta.setAttribute('content', theme === 'dark' ? '#1b202b' : '#ffffff');
        if (persist) storageSet(THEME_KEY, theme);
    }

    toggleTheme() {
        this.playSound('click');
        this.setTheme(this.theme === 'dark' ? 'light' : 'dark');
    }

    playSound(name) {
        if (window.SudokuSound) window.SudokuSound.play(name);
    }

    updateSoundUI(enabled) {
        if (!this.soundBtn) return;
        const isEnabled = enabled !== undefined
            ? enabled
            : (window.SudokuSound ? window.SudokuSound.isEnabled() : true);
        this.soundBtn.classList.toggle('muted', !isEnabled);
        this.soundBtn.setAttribute('aria-pressed', String(isEnabled));
        const title = this.t(isEnabled ? 'soundOnTitle' : 'soundOffTitle');
        this.soundBtn.title = title;
        this.soundBtn.setAttribute('aria-label', title);
    }

    toggleSound() {
        if (!window.SudokuSound) return;
        const enabled = window.SudokuSound.toggle();
        this.updateSoundUI(enabled);
        this.showToast(this.t(enabled ? 'soundOnToast' : 'soundOffToast'));
    }

    /* ---------- Language, views, Gym, Almanac ---------- */
    t(key, vars) {
        const dict = I18N[this.lang] || I18N.vi;
        let text = dict[key] !== undefined ? dict[key] : (I18N.en[key] !== undefined ? I18N.en[key] : key);
        if (vars) {
            for (const [name, value] of Object.entries(vars)) {
                text = text.replace(new RegExp(`\\{${name}\\}`, 'g'), value);
            }
        }
        return text;
    }

    pickLang(value) {
        if (value && typeof value === 'object' && !Array.isArray(value)) {
            if (value[this.lang] !== undefined) return value[this.lang];
            if (value.vi !== undefined) return value.vi;
            if (value.en !== undefined) return value.en;
        }
        return value;
    }

    setLanguage(lang) {
        if (lang !== 'vi' && lang !== 'en') return;
        if (lang === this.lang) return;
        this.lang = lang;
        storageSet(LANG_KEY, lang);
        this.applyLanguage();
    }

    applyLanguage() {
        document.documentElement.lang = this.lang;
        this.langBtns.forEach(btn => {
            const active = btn.dataset.lang === this.lang;
            btn.classList.toggle('active', active);
            btn.setAttribute('aria-pressed', String(active));
        });
        document.querySelectorAll('[data-i18n]').forEach(el => {
            el.textContent = this.t(el.dataset.i18n);
        });
        document.querySelectorAll('[data-i18n-title]').forEach(el => {
            const text = this.t(el.dataset.i18nTitle);
            el.title = text;
            el.setAttribute('aria-label', text);
        });
        if (this.tipEl) this.tipEl.innerHTML = this.t('tip');
        this.updateSoundUI();
        this.renderGym();
        this.renderAlmanac();
        if (this.solution) {
            this.updateHintPanel();
            this.updateControls();
            this.updateNotesButton();
            this.updatePauseUI();
        }
    }

    switchView(view) {
        if (!['play', 'gym', 'almanac', 'donate'].includes(view) || this.currentView === view) return;
        if (this.currentView === 'play' && view !== 'play') {
            if (this.activeHint) {
                this.activeHint = null;
                this.renderAll();
            }
            if (this.puzzle && !this.isPaused && !this.isSolved && !this.isGameOver) {
                this.togglePause(true);
            }
        }
        this.currentView = view;
        this.navTabs.forEach(tab => {
            const active = tab.dataset.view === view;
            tab.classList.toggle('active', active);
            if (active) tab.setAttribute('aria-current', 'page');
            else tab.removeAttribute('aria-current');
        });
        this.views.forEach(section => {
            section.hidden = section.id !== `view-${view}`;
        });
        if (view === 'gym') this.renderGym();
        if (view === 'almanac') this.renderAlmanac();
        window.scrollTo({ top: 0, behavior: 'auto' });
    }

    /* ---------- Sudoku Gym lessons ---------- */
    createQuizState() {
        return {
            solved: false,
            revealed: false,
            hintStep: 0,
            selected: null,
            entries: {},
            wrong: {},
            feedback: '',
        };
    }

    ensureGymScenario() {
        const trick = this.getCurrentLesson();
        if (!trick) return;
        if (!this.gymScenario || this.scenarioLessonId !== trick.id) {
            this.gymScenario = generateScenario(trick.id);
            this.scenarioLessonId = trick.id;
        }
    }

    newGymScenario() {
        const trick = this.getCurrentLesson();
        if (!trick) return;
        this.playSound('click');
        this.gymScenario = generateScenario(trick.id);
        this.scenarioLessonId = trick.id;
        this.quizState = this.createQuizState();
        this.renderGym();
    }

    showGymHint() {
        if (!this.gymScenario || this.quizState.solved || this.quizState.revealed) return;
        this.playSound('hint');
        const hints = this.gymScenario.hints || [];
        if (this.quizState.hintStep < hints.length) {
            this.quizState.hintStep += 1;
        } else {
            this.quizState.revealed = true;
            this.quizState.entries = {};
            this.quizState.wrong = {};
            this.quizState.selected = null;
        }
        this.renderGym();
    }

    loadGymProgress() {
        const raw = storageGet('master-sudoku-gym-progress-v1');
        if (!raw) return new Set();
        try {
            const parsed = JSON.parse(raw);
            if (!Array.isArray(parsed)) return new Set();
            const validIds = new Set(GYM_TRICKS.map(trick => trick.id));
            return new Set(parsed.filter(id => validIds.has(id)));
        } catch (error) {
            return new Set();
        }
    }

    saveGymProgress() {
        storageSet('master-sudoku-gym-progress-v1', JSON.stringify(Array.from(this.completedLessons)));
    }

    getLevelLessons(level = this.gymLevel) {
        return GYM_TRICKS
            .map((trick, index) => ({ trick, index }))
            .filter(item => item.trick.level === level);
    }

    findDefaultGymLevel() {
        const firstIncomplete = GYM_TRICKS.find(trick => !this.completedLessons.has(trick.id));
        return firstIncomplete ? firstIncomplete.level : 'basic';
    }

    findFirstIncompleteLesson(level = this.gymLevel) {
        const items = this.getLevelLessons(level);
        const found = items.find(item => !this.completedLessons.has(item.trick.id));
        return (found || items[0]).index;
    }

    getCurrentLesson() {
        return GYM_TRICKS[this.lessonIndex] || GYM_TRICKS[0];
    }

    selectGymLevel(level) {
        if (!['basic', 'intermediate', 'advanced'].includes(level)) return;
        if (level === this.gymLevel) {
            const activeCard = this.gymRoadmap?.querySelector('.roadmap-card.active');
            if (activeCard) {
                activeCard.classList.remove('just-chosen');
                void activeCard.offsetWidth;
                activeCard.classList.add('just-chosen');
                setTimeout(() => activeCard.classList.remove('just-chosen'), 500);
            }
            return;
        }
        this.gymLevel = level;
        storageSet(GYM_LEVEL_KEY, level);
        this.lessonIndex = this.findFirstIncompleteLesson(level);
        this.gymScenario = null;
        this.scenarioLessonId = null;
        this.quizState = this.createQuizState();
        this.renderGym();
        const activeCard = this.gymRoadmap?.querySelector('.roadmap-card.active');
        if (activeCard) {
            activeCard.classList.remove('just-chosen');
            void activeCard.offsetWidth;
            activeCard.classList.add('just-chosen');
            setTimeout(() => activeCard.classList.remove('just-chosen'), 500);
        }
    }

    openLesson(lessonId) {
        const found = GYM_TRICKS.findIndex(trick => trick.id === lessonId);
        if (found === -1 || found === this.lessonIndex) return;
        if (GYM_TRICKS[found].level !== this.gymLevel) return;
        const scrollY = window.scrollY;
        this.lessonIndex = found;
        this.gymScenario = null;
        this.scenarioLessonId = null;
        this.quizState = this.createQuizState();
        this.renderGym();
        if (window.scrollY !== scrollY) window.scrollTo({ top: scrollY, behavior: 'auto' });
    }

    goToLesson(index) {
        const items = this.getLevelLessons(this.gymLevel);
        if (!items.length) return;
        const first = items[0].index;
        const last = items[items.length - 1].index;
        const clamped = Math.max(first, Math.min(last, index));
        if (clamped === this.lessonIndex) return;
        this.playSound('click');
        const scrollY = window.scrollY;
        this.lessonIndex = clamped;
        this.gymScenario = null;
        this.scenarioLessonId = null;
        this.quizState = this.createQuizState();
        this.renderGym();
        if (window.scrollY !== scrollY) window.scrollTo({ top: scrollY, behavior: 'auto' });
    }

    selectGuidedCell(cellKey) {
        if (!this.gymScenario) return;
        if (this.quizState.solved || this.quizState.revealed) return;
        this.playSound('select');
        this.quizState.selected = cellKey;
        this.quizState.feedback = '';
        this.renderGym();
    }

    handleGuidedNumber(num) {
        const trick = this.getCurrentLesson();
        const scenario = this.gymScenario;
        if (!trick || !scenario) return;
        if (this.quizState.solved || this.quizState.revealed) return;
        if (!this.quizState.selected) {
            this.playSound('click');
            this.showToast(this.t('selectCellFirst'));
            return;
        }
        const cellKey = this.quizState.selected;
        const expected = scenario.solution ? scenario.solution[cellKey] : undefined;
        this.quizState.entries[cellKey] = String(num);
        if (expected !== undefined && String(expected) === String(num)) {
            delete this.quizState.wrong[cellKey];
            this.quizState.solved = true;
            this.quizState.revealed = false;
            this.quizState.feedback = 'success';
            this.completedLessons.add(trick.id);
            this.saveGymProgress();
            this.playSound('correct');
        } else {
            this.quizState.wrong[cellKey] = true;
            this.quizState.feedback = 'wrong';
            this.playSound('wrong');
        }
        this.renderGym();
    }

    eraseGuidedCell() {
        if (this.quizState.solved || this.quizState.revealed) return;
        if (!this.quizState.selected) return;
        this.playSound('click');
        const cellKey = this.quizState.selected;
        delete this.quizState.entries[cellKey];
        delete this.quizState.wrong[cellKey];
        this.quizState.feedback = '';
        this.renderGym();
    }

    revealQuiz() {
        if (this.quizState.solved) return;
        this.playSound('click');
        this.quizState.revealed = true;
        this.quizState.entries = {};
        this.quizState.wrong = {};
        this.quizState.selected = null;
        this.renderGym();
    }

    renderRoadmap() {
        if (!this.gymRoadmap) return;
        const levels = ['basic', 'intermediate', 'advanced'];
        const descKeys = {
            basic: 'levelBasicDesc',
            intermediate: 'levelIntermediateDesc',
            advanced: 'levelAdvancedDesc',
        };
        const cards = levels.map(level => {
            const items = GYM_TRICKS.filter(trick => trick.level === level);
            const done = items.filter(trick => this.completedLessons.has(trick.id)).length;
            const total = items.length;
            const active = level === this.gymLevel;
            const complete = total > 0 && done === total;
            const percent = total ? Math.round((done / total) * 100) : 0;
            const status = active
                ? this.t('studying')
                : complete
                    ? `✓ ${this.t('levelComplete')}`
                    : this.t('selectLevel');
            return `<button class="roadmap-card${active ? ' active' : ''}${complete ? ' complete' : ''}" type="button" data-level="${level}" aria-pressed="${active}">
                <span class="roadmap-card-head">
                    <span class="roadmap-level">${escapeHtml(LEVEL_LABELS[level] || level)}</span>
                    <span class="roadmap-count">${done}/${total}</span>
                </span>
                <span class="roadmap-desc">${escapeHtml(this.t(descKeys[level]))}</span>
                <span class="roadmap-progress"><span class="roadmap-progress-fill" style="width: ${percent}%"></span></span>
                <span class="roadmap-status">${escapeHtml(status)}</span>
            </button>`;
        }).join('');
        this.gymRoadmap.innerHTML = `<div class="roadmap-head">
            <h3 class="roadmap-title">Roadmap</h3>
            <p class="roadmap-lead">${escapeHtml(this.t('roadmapLead'))}</p>
        </div>
        <div class="roadmap-grid">${cards}</div>`;
    }

    renderGlossary() {
        if (!this.gymGlossary) return;
        const items = GYM_GLOSSARY.map(item => `<div class="glossary-item">
            <h4 class="glossary-term">${escapeHtml(item.term)}</h4>
            <p class="glossary-desc">${escapeHtml(this.pickLang(item.desc))}</p>
        </div>`).join('');
        this.gymGlossary.innerHTML = `<div class="glossary-head">
            <h3 class="glossary-title">Glossary</h3>
            <p class="glossary-lead">${escapeHtml(this.t('glossaryLead'))}</p>
        </div>
        <div class="glossary-grid">${items}</div>`;
    }

    renderLessonNav() {
        if (!this.lessonNav) return;
        const items = this.getLevelLessons(this.gymLevel);
        const total = items.length;
        const doneCount = items.filter(item => this.completedLessons.has(item.trick.id)).length;
        const buttons = items.map(({ trick, index }, localIndex) => {
            const active = index === this.lessonIndex;
            const done = this.completedLessons.has(trick.id);
            return `<button class="lesson-nav-btn${active ? ' active' : ''}${done ? ' done' : ''}" type="button" role="tab" aria-selected="${active}" data-lesson-id="${escapeHtml(trick.id)}">
                <span class="lesson-nav-index">${localIndex + 1}</span>
                <span class="lesson-nav-name">${escapeHtml(trick.title)}</span>
                <span class="lesson-nav-check" aria-hidden="true">${done ? '✓' : ''}</span>
            </button>`;
        }).join('');
        this.lessonNav.innerHTML = `<div class="lesson-progress-row">
            <span class="lesson-progress-label">${doneCount} / ${total} ${escapeHtml(this.t('completedLabel'))}</span>
            <div class="progress-track"><div class="progress-fill" style="width: ${total ? Math.round((doneCount / total) * 100) : 0}%"></div></div>
        </div>
        <div class="lesson-strip" role="tablist" aria-label="Lessons">
            <span class="lesson-strip-label">${escapeHtml(LEVEL_LABELS[this.gymLevel] || this.gymLevel)}</span>
            ${buttons}
        </div>`;
    }

    renderLessonTheory(trick, index) {
        const subtitle = this.pickLang(trick.subtitle);
        const how = this.pickLang(trick.how);
        const steps = this.pickLang(trick.steps) || [];
        const notes = this.pickLang(trick.notes) || [];
        const mediaHtml = trick.diagram
            ? `<div class="trick-media">${this.renderDiagram(trick.diagram)}</div>`
            : '';
        const stepsHtml = steps.length
            ? `<div class="trick-block"><h4 class="trick-block-title">${escapeHtml(trick.stepsHeading || 'How to spot')}</h4><ol class="trick-list">${steps.map(item => `<li>${escapeHtml(item)}</li>`).join('')}</ol></div>`
            : '';
        const notesHtml = notes.length
            ? `<div class="trick-block trick-notes"><h4 class="trick-block-title">${escapeHtml(trick.notesHeading || 'Notes')}</h4><ul class="trick-list">${notes.map(item => `<li>${escapeHtml(item)}</li>`).join('')}</ul></div>`
            : '';
        const levelItems = this.getLevelLessons(this.gymLevel);
        const localIndex = levelItems.findIndex(item => item.index === index);
        return `<article class="lesson-card theory-panel">
            <div class="trick-head">
                <span class="level-pill ${trick.level}">${escapeHtml(LEVEL_LABELS[trick.level] || trick.level)}</span>
                <span class="lesson-number">Lesson ${localIndex + 1} / ${levelItems.length}</span>
            </div>
            <h3 class="trick-title">${escapeHtml(trick.title)}</h3>
            <p class="trick-subtitle">${escapeHtml(subtitle)}</p>
            ${mediaHtml}
            <div class="trick-block"><h4 class="trick-block-title">${escapeHtml(trick.howHeading || 'How it works')}</h4><p class="trick-text">${escapeHtml(how)}</p></div>
            ${stepsHtml}
            ${notesHtml}
        </article>`;
    }

    renderLessonGuided(trick) {
        const scenario = this.gymScenario || generateScenario(trick.id);
        const boardSpec = scenario.board;
        const state = this.quizState;
        const wrongKeys = Object.keys(state.wrong || {}).filter(key => state.wrong[key]);
        const boardHtml = boardSpec
            ? this.renderDiagram(boardSpec, {
                plain: true,
                solution: scenario.solution || {},
                entries: state.entries || {},
                wrong: wrongKeys,
                selected: state.selected,
                solved: state.solved,
                revealed: state.revealed,
            })
            : '';
        const hints = scenario.hints || [];
        const shownHints = hints.slice(0, state.hintStep || 0);
        const hintsHtml = shownHints.length
            ? `<div class="quiz-hints">${shownHints.map((hint, idx) => `<div class="quiz-hint-item">
                <span class="quiz-hint-label">${escapeHtml(this.t('hintTitle', { n: idx + 1 }))}</span>
                <span class="quiz-hint-text">${escapeHtml(this.pickLang(hint))}</span>
            </div>`).join('')}</div>`
            : '';
        const explanation = this.pickLang(scenario.explain).replace(/^(Chính xác!|Correct!)\s*/i, '');
        let feedbackClass = '';
        let feedbackHtml = `<span class="quiz-feedback-title">${escapeHtml(this.t('quizChoose'))}</span>`;
        const levelItems = this.getLevelLessons(this.gymLevel);
        const localIndex = levelItems.findIndex(item => item.index === this.lessonIndex);
        if (state.solved) {
            feedbackClass = ' success';
            feedbackHtml = `<span class="quiz-feedback-title">${escapeHtml(this.t('quizCorrect'))}</span> ${escapeHtml(explanation)}`;
            if (localIndex === levelItems.length - 1 && levelItems.every(item => this.completedLessons.has(item.trick.id))) {
                const allDone = GYM_TRICKS.every(trickItem => this.completedLessons.has(trickItem.id));
                const doneMessage = allDone
                    ? this.t('allDone')
                    : this.t('levelDone', { level: LEVEL_LABELS[this.gymLevel] || this.gymLevel });
                feedbackHtml += `<p class="quiz-all-done">${escapeHtml(doneMessage)}</p>`;
            }
        } else if (state.revealed) {
            feedbackClass = ' revealed';
            feedbackHtml = `<span class="quiz-feedback-title">${escapeHtml(this.t('quizRevealed'))}</span> ${escapeHtml(explanation)}`;
        } else if (state.feedback === 'wrong') {
            feedbackClass = ' error';
            feedbackHtml = `<span class="quiz-feedback-title">${escapeHtml(this.t('quizWrong'))}</span>`;
        }
        const locked = state.solved || state.revealed;
        const numberPadHtml = `<div class="guided-number-pad" role="group" aria-label="Numbers">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map(num => `<button class="guided-num-btn" type="button" data-number="${num}"${locked ? ' disabled' : ''}>${num}</button>`).join('')}</div>`;
        const nextAction = state.solved && localIndex < levelItems.length - 1
            ? `<button class="quiz-action primary-action" type="button" data-action="next">${escapeHtml(this.t('nextLesson'))} →</button>`
            : '';
        const hintTitle = escapeHtml(this.t('hintAction'));
        const eraseTitle = escapeHtml(this.t('eraseAction'));
        const revealTitle = escapeHtml(this.t('showAnswer'));
        const newTitle = escapeHtml(this.t('newScenario'));
        return `<aside class="lesson-card guided-panel">
            <div class="trick-head"><span class="level-pill ${trick.level}">Guided Play</span></div>
            <h3 class="guided-title">Guided Play</h3>
            <p class="guided-prompt">${escapeHtml(this.pickLang(scenario.prompt))}</p>
            <div class="quiz-board">${boardHtml}</div>
            ${numberPadHtml}
            ${hintsHtml}
            <div class="quiz-feedback${feedbackClass}" role="status" aria-live="polite">${feedbackHtml}</div>
            <div class="quiz-actions">
                <button class="quiz-action guided-tool" type="button" data-action="hint" title="${hintTitle}" aria-label="${hintTitle}"${locked ? ' disabled' : ''}>${ICONS.bulb}</button>
                <button class="quiz-action guided-tool" type="button" data-action="erase" title="${eraseTitle}" aria-label="${eraseTitle}"${locked ? ' disabled' : ''}>${ICONS.eraser}</button>
                <button class="quiz-action guided-tool" type="button" data-action="reveal" title="${revealTitle}" aria-label="${revealTitle}"${locked ? ' disabled' : ''}>${ICONS.eye}</button>
                <button class="quiz-action guided-tool" type="button" data-action="new" title="${newTitle}" aria-label="${newTitle}">${ICONS.refresh}</button>
                ${nextAction}
            </div>
            ${this.renderLessonControls()}
        </aside>`;
    }

    renderLessonControls() {
        const items = this.getLevelLessons(this.gymLevel);
        const total = items.length;
        const localIndex = items.findIndex(item => item.index === this.lessonIndex);
        return `<div class="lesson-controls">
            <button class="lesson-step-btn" type="button" data-step="-1"${localIndex <= 0 ? ' disabled' : ''}>← ${escapeHtml(this.t('prevLesson'))}</button>
            <span class="lesson-step-info">Lesson ${localIndex + 1} / ${total}</span>
            <button class="lesson-step-btn primary" type="button" data-step="1"${localIndex >= total - 1 ? ' disabled' : ''}>${escapeHtml(this.t('nextLesson'))} →</button>
        </div>`;
    }

    renderGym() {
        if (!this.lessonStage || !this.lessonNav || !GYM_TRICKS.length) return;
        if (this.lessonIndex < 0 || this.lessonIndex >= GYM_TRICKS.length) this.lessonIndex = 0;
        this.ensureGymScenario();
        const trick = this.getCurrentLesson();
        this.gymLead.textContent = this.t('gymLead');
        this.renderRoadmap();
        this.renderGlossary();
        this.renderLessonNav();
        this.lessonStage.innerHTML = this.renderLessonTheory(trick, this.lessonIndex) + this.renderLessonGuided(trick);
    }

    renderDiagram(diagram, options = {}) {
        const plain = Boolean(options.plain);
        const givenValues = diagram.values || {};
        const notes = diagram.notes || {};
        const hot = new Set(diagram.hot || []);
        const tint = new Set(diagram.tint || []);
        const warm = new Set(diagram.warm || []);
        const solutionMap = options.solution || {};
        const entries = options.entries || {};
        const wrong = new Set(options.wrong || []);
        const selectedKey = options.selected || null;
        const showAnswer = plain && (options.solved || options.revealed);
        const lockedGrid = plain && (options.solved || options.revealed);
        let cells = '';

        for (let r = 0; r < 9; r++) {
            for (let c = 0; c < 9; c++) {
                const cellKey = `${r},${c}`;
                const classes = ['mini-cell'];
                const given = givenValues[cellKey] !== undefined;
                let displayValue = givenValues[cellKey];
                if (plain) {
                    if (given) classes.push('given');
                    else classes.push('quiz-cell');
                    if (selectedKey === cellKey) classes.push('selected');
                    if (wrong.has(cellKey)) classes.push('wrong');
                    if (showAnswer && solutionMap[cellKey] !== undefined) {
                        displayValue = solutionMap[cellKey];
                        classes.push('hot');
                    } else if (!given && entries[cellKey] !== undefined) {
                        displayValue = entries[cellKey];
                    }
                } else {
                    if (tint.has(cellKey)) classes.push('tint');
                    if (warm.has(cellKey)) classes.push('warm');
                    if (hot.has(cellKey)) classes.push('hot');
                }
                let inner = '';
                if (displayValue !== undefined) {
                    inner = `<span class="mini-digit">${escapeHtml(String(displayValue))}</span>`;
                } else if (notes[cellKey]) {
                    const spec = typeof notes[cellKey] === 'string'
                        ? { digits: notes[cellKey], hot: '', elim: '' }
                        : notes[cellKey];
                    const digits = String(spec.digits || '').replace(/[^1-9]/g, '');
                    const hotDigits = String(spec.hot || '').replace(/[^1-9]/g, '');
                    const elimDigits = String(spec.elim || '').replace(/[^1-9]/g, '');
                    let noteHtml = '<span class="mini-notes">';
                    for (let value = 1; value <= 9; value++) {
                        const ch = String(value);
                        const cls = ['mini-note'];
                        if (digits.includes(ch)) cls.push('shown');
                        if (!plain && hotDigits.includes(ch)) cls.push('note-hot');
                        if (!plain && elimDigits.includes(ch)) cls.push('note-elim');
                        noteHtml += `<span class="${cls.join(' ')}">${value}</span>`;
                    }
                    noteHtml += '</span>';
                    inner = noteHtml;
                }
                const dataAttr = plain && !given ? ` data-cell="${cellKey}"` : '';
                cells += `<div class="${classes.join(' ')}"${dataAttr}>${inner}</div>`;
            }
        }

        const caption = !plain && diagram.caption
            ? `<p class="mini-caption">${escapeHtml(this.pickLang(diagram.caption))}</p>`
            : '';
        const aria = plain ? '' : ' aria-hidden="true"';
        return `<figure class="trick-diagram"><div class="mini-grid${plain ? ` quiz-grid${lockedGrid ? ' locked' : ''}` : ''}"${aria}>${cells}</div>${caption}</figure>`;
    }

    renderAlmanac() {
        if (!this.almanacBody) return;
        const sectionsHtml = ALMANAC_DATA.sections.map(section => {
            const paragraphs = (this.pickLang(section.paragraphs) || [])
                .map(paragraph => `<p>${escapeHtml(paragraph)}</p>`)
                .join('');
            const kicker = this.pickLang(section.kicker);
            const variantsHtml = section.variants
                ? `<div class="variant-grid">${section.variants.map(variant => `<div class="variant-card">
                    <h4 class="variant-name">${escapeHtml(variant.name)}</h4>
                    <p class="variant-desc">${escapeHtml(this.pickLang(variant.desc))}</p>
                </div>`).join('')}</div>`
                : '';
            return `<article class="almanac-card" id="almanac-${section.id}">
                <div class="almanac-card-head">
                    <h3 class="almanac-card-title">${escapeHtml(section.title)}</h3>
                    ${kicker ? `<p class="almanac-kicker">${escapeHtml(kicker)}</p>` : ''}
                </div>
                <div class="almanac-prose">${paragraphs}</div>${variantsHtml}
            </article>`;
        }).join('');

        const timelineHtml = ALMANAC_DATA.timeline.map(item => `<li class="timeline-item">
            <span class="timeline-year">${escapeHtml(item.year)}</span>
            <span class="timeline-text">${escapeHtml(this.pickLang(item.text))}</span>
        </li>`).join('');

        const referencesHtml = ALMANAC_DATA.references.map(ref => `<li><a href="${escapeHtml(ref.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(ref.text)}</a></li>`).join('');

        this.almanacBody.innerHTML = `${sectionsHtml}
            <article class="almanac-card">
                <div class="almanac-card-head"><h3 class="almanac-card-title">${escapeHtml(ALMANAC_DATA.timelineTitle)}</h3></div>
                <ol class="timeline">${timelineHtml}</ol>
            </article>
            <article class="almanac-card almanac-references" id="almanac-references">
                <div class="almanac-card-head">
                    <h3 class="almanac-card-title">${escapeHtml(ALMANAC_DATA.referencesTitle)}</h3>
                    <p class="almanac-kicker">${escapeHtml(this.pickLang(ALMANAC_DATA.referencesNote))}</p>
                </div>
                <ul class="reference-list">${referencesHtml}</ul>
            </article>`;
    }

    bindEvents() {
        this.difficultyTabs.forEach(tab => {
            tab.addEventListener('click', () => {
                const nextDifficulty = tab.dataset.difficulty || 'easy';
                this.playSound('select');
                tab.classList.remove('just-selected');
                void tab.offsetWidth;
                tab.classList.add('just-selected');
                setTimeout(() => tab.classList.remove('just-selected'), 450);
                if (nextDifficulty === this.difficulty) return;
                this.difficulty = nextDifficulty;
                this.newGame();
            });
        });

        const rippleSelector = '.roadmap-card, .difficulty-tab, .nav-tab, .primary-btn, .quiz-action, .lesson-step-btn, .lesson-nav-btn, .number-btn, .guided-num-btn, .lang-btn, .modal-actions button';
        document.addEventListener('pointerdown', event => {
            const host = event.target.closest(rippleSelector);
            if (!host || host.disabled) return;
            const rect = host.getBoundingClientRect();
            if (!rect.width || !rect.height) return;
            const wave = document.createElement('span');
            wave.className = 'ripple-wave';
            const size = Math.max(rect.width, rect.height) * 1.7;
            wave.style.width = `${size}px`;
            wave.style.height = `${size}px`;
            wave.style.left = `${event.clientX - rect.left - size / 2}px`;
            wave.style.top = `${event.clientY - rect.top - size / 2}px`;
            host.appendChild(wave);
            wave.addEventListener('animationend', () => wave.remove());
        });

        this.gridEl.addEventListener('click', event => {
            const cell = event.target.closest('.cell');
            if (!cell || !this.gridEl.contains(cell)) return;
            if (this.isPaused || this.modalOpen) return;
            this.playSound('select');
            this.selectCell(Number(cell.dataset.row), Number(cell.dataset.col));
        });

        this.numberBtns.forEach(btn => {
            btn.addEventListener('click', () => this.handleNumber(Number(btn.dataset.number)));
        });

        this.undoBtn.addEventListener('click', () => {
            this.playSound('click');
            this.undo();
        });
        this.eraseBtn.addEventListener('click', () => {
            this.playSound('click');
            this.erase();
        });
        this.notesBtn.addEventListener('click', () => {
            this.playSound('click');
            this.toggleNotesMode();
        });
        this.hintBtn.addEventListener('click', () => this.hint());
        this.hintNextBtn.addEventListener('click', () => this.advanceHint());
        this.hintCloseBtn.addEventListener('click', () => {
            this.playSound('click');
            this.closeHintWalkthrough();
        });
        this.solveBtn.addEventListener('click', () => {
            this.playSound('click');
            this.promptSolve();
        });
        this.newGameBtn.addEventListener('click', () => {
            this.playSound('click');
            this.newGame();
        });
        this.themeBtn.addEventListener('click', () => this.toggleTheme());
        this.soundBtn.addEventListener('click', () => this.toggleSound());
        this.pauseBtn.addEventListener('click', () => this.togglePause());
        this.resumeBtn.addEventListener('click', () => this.togglePause(false));

        this.modalBackdrop.addEventListener('click', event => {
            if (event.target === this.modalBackdrop && this.modalDismissible) {
                this.hideModal();
            }
        });

        this.navTabs.forEach(tab => {
            tab.addEventListener('click', () => {
                this.playSound('click');
                this.switchView(tab.dataset.view);
            });
        });

        this.langBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                this.playSound('click');
                this.setLanguage(btn.dataset.lang);
            });
        });

        this.gymRoadmap.addEventListener('click', event => {
            const card = event.target.closest('.roadmap-card');
            if (!card) return;
            this.playSound('select');
            this.selectGymLevel(card.dataset.level);
        });

        this.lessonNav.addEventListener('click', event => {
            const btn = event.target.closest('.lesson-nav-btn');
            if (!btn) return;
            this.openLesson(btn.dataset.lessonId);
        });

        this.lessonStage.addEventListener('click', event => {
            const cell = event.target.closest('.quiz-cell');
            if (cell) {
                this.selectGuidedCell(cell.dataset.cell);
                return;
            }
            const numberBtn = event.target.closest('.guided-num-btn');
            if (numberBtn) {
                this.handleGuidedNumber(Number(numberBtn.dataset.number));
                return;
            }
            const stepBtn = event.target.closest('.lesson-step-btn');
            if (stepBtn) {
                if (!stepBtn.disabled) this.goToLesson(this.lessonIndex + Number(stepBtn.dataset.step));
                return;
            }
            const action = event.target.closest('.quiz-action');
            if (!action || action.disabled) return;
            if (action.dataset.action === 'hint') this.showGymHint();
            if (action.dataset.action === 'erase') this.eraseGuidedCell();
            if (action.dataset.action === 'reveal') this.revealQuiz();
            if (action.dataset.action === 'new') this.newGymScenario();
            if (action.dataset.action === 'next') this.goToLesson(this.lessonIndex + 1);
        });

        document.addEventListener('keydown', event => this.handleKeydown(event));
        document.addEventListener('visibilitychange', () => {
            if (document.hidden && !this.isPaused && !this.isSolved && !this.isGameOver && !this.modalOpen) {
                this.togglePause(true);
            }
        });
        window.addEventListener('beforeunload', () => this.saveState());
    }

    newGame() {
        this.activeHint = null;
        this.stopTimer();
        this.hideModal();
        this.isPaused = false;
        this.isSolved = false;
        this.isGameOver = false;
        this.revealed = false;
        this.mistakes = 0;
        this.score = 0;
        this.hintsUsed = 0;
        this.timer = 0;
        this.notesMode = false;
        this.selected = null;
        this.history = [];

        const { puzzle, solution } = generatePuzzleFlat(this.difficulty);
        this.puzzle = to2D(puzzle);
        this.solution = to2D(solution);
        this.grid = this.puzzle.map(row => row.slice());
        this.notes = Array.from({ length: 9 }, () => new Array(9).fill(0));

        storageSet(DIFFICULTY_KEY, this.difficulty);
        this.renderAll();
        this.gridEl.classList.remove('board-enter');
        void this.gridEl.offsetWidth;
        this.gridEl.classList.add('board-enter');
        setTimeout(() => this.gridEl.classList.remove('board-enter'), 480);
        this.startTimer();
        this.saveState();
    }

    /* ---------- Rendering ---------- */
    renderAll() {
        this.updateDifficultyTabs();
        this.updateHUD();
        this.renderBoard();
        this.updateHintPanel();
        this.updateNumberPad();
        this.updateControls();
        this.updateNotesButton();
        this.updatePauseUI();
        this.updateTimerDisplay();
    }

    updateDifficultyTabs() {
        this.difficultyTabs.forEach(tab => {
            tab.classList.toggle('active', tab.dataset.difficulty === this.difficulty);
        });
    }

    updateHUD() {
        this.scoreEl.textContent = String(this.score);
        this.mistakesEl.textContent = `${this.mistakes}/${MAX_MISTAKES}`;
        this.mistakesCard.classList.toggle('danger', this.mistakes > 0 && this.mistakes >= MAX_MISTAKES - 1);

        let total = 0;
        let correct = 0;
        for (let r = 0; r < 9; r++) {
            for (let c = 0; c < 9; c++) {
                if (this.puzzle[r][c] !== 0) continue;
                total++;
                if (this.grid[r][c] === this.solution[r][c]) correct++;
            }
        }
        const percent = total === 0 ? 100 : Math.round((correct / total) * 100);
        this.progressFill.style.width = `${percent}%`;
        this.progressTrack.setAttribute('aria-valuenow', String(percent));
    }

    findConflicts() {
        const conflicts = new Set();

        const addGroup = indices => {
            const seen = new Map();
            for (const index of indices) {
                const r = Math.floor(index / 9);
                const c = index % 9;
                const value = this.grid[r][c];
                if (!value) continue;
                if (seen.has(value)) {
                    conflicts.add(index);
                    conflicts.add(seen.get(value));
                } else {
                    seen.set(value, index);
                }
            }
        };

        for (let r = 0; r < 9; r++) {
            addGroup(Array.from({ length: 9 }, (_, c) => r * 9 + c));
        }
        for (let c = 0; c < 9; c++) {
            addGroup(Array.from({ length: 9 }, (_, r) => r * 9 + c));
        }
        for (let br = 0; br < 3; br++) {
            for (let bc = 0; bc < 3; bc++) {
                const indices = [];
                for (let r = br * 3; r < br * 3 + 3; r++) {
                    for (let c = bc * 3; c < bc * 3 + 3; c++) {
                        indices.push(r * 9 + c);
                    }
                }
                addGroup(indices);
            }
        }
        return conflicts;
    }

    renderBoard() {
        const conflicts = this.findConflicts();
        const selected = this.selected;
        const selectedValue = selected ? this.grid[selected.row][selected.col] : 0;
        const hint = this.activeHint;
        const hintStep = hint && hint.steps[hint.stepIndex] ? hint.steps[hint.stepIndex] : null;
        const hintArea = hintStep && hintStep.area ? hintStep.area : null;
        const hintBlockers = hintStep && hintStep.blockers ? hintStep.blockers : null;
        const hintNotes = hintStep && hintStep.notes ? hintStep.notes : null;
        const hintPreview = hintStep && hintStep.preview ? hintStep.preview : null;
        const hintFocus = hintStep && typeof hintStep.focus === 'number' && hintStep.focus >= 0 ? hintStep.focus : -1;
        const hintAnswerIndex = hintStep && hintStep.answer && hintPreview
            ? Number(Object.keys(hintPreview)[0])
            : -1;

        for (let r = 0; r < 9; r++) {
            for (let c = 0; c < 9; c++) {
                const index = r * 9 + c;
                const cell = this.cellEls[r][c];
                const value = this.grid[r][c];
                const given = this.puzzle[r][c] !== 0;
                const wrong = value !== 0 && value !== this.solution[r][c];
                const correctUser = value !== 0 && !given && value === this.solution[r][c];
                const isSelected = !!selected && selected.row === r && selected.col === c;
                const isPeer = !!selected && !isSelected && (
                    selected.row === r ||
                    selected.col === c ||
                    (Math.floor(selected.row / 3) === Math.floor(r / 3) &&
                        Math.floor(selected.col / 3) === Math.floor(c / 3))
                );
                const sameNumber = selectedValue !== 0 && value === selectedValue && !isSelected;
                const previewValue = hintPreview && hintPreview[index] !== undefined ? hintPreview[index] : null;
                const displayValue = value !== 0 ? String(value) : (previewValue !== null ? String(previewValue) : '');
                const hintNoteMask = hintNotes && hintNotes[index] !== undefined ? hintNotes[index] : null;
                const noteMask = hintNoteMask !== null ? hintNoteMask : this.notes[r][c];
                const hasHintNote = hintNoteMask !== null && displayValue === '';

                cell.classList.toggle('given', given);
                cell.classList.toggle('locked', given || correctUser);
                cell.classList.toggle('selected', isSelected);
                cell.classList.toggle('peer', isPeer);
                cell.classList.toggle('same-number', sameNumber);
                cell.classList.toggle('error', wrong);
                cell.classList.toggle('conflict', conflicts.has(index));
                cell.classList.toggle('revealed', this.revealed && !given && value !== 0);
                cell.classList.toggle('has-value', displayValue !== '');
                cell.classList.toggle('hint-area', !!(hintArea && hintArea.has(index)));
                cell.classList.toggle('hint-blocker', !!(hintBlockers && hintBlockers.has(index)));
                cell.classList.toggle('hint-focus', hintFocus === index);
                cell.classList.toggle('hint-answer', hintAnswerIndex === index);
                cell.classList.toggle('hint-notes', hasHintNote);

                this.valueEls[r][c].textContent = displayValue;
                for (let n = 1; n <= 9; n++) {
                    const show = displayValue === '' && (noteMask & (1 << (n - 1))) !== 0;
                    this.noteEls[r][c][n - 1].classList.toggle('shown', show);
                }

                cell.setAttribute('aria-label', `Row ${r + 1}, column ${c + 1}${displayValue ? `, ${displayValue}` : ', empty'}`);
            }
        }
    }

    updateNumberPad() {
        const counts = new Array(10).fill(0);
        for (let r = 0; r < 9; r++) {
            for (let c = 0; c < 9; c++) {
                const value = this.grid[r][c];
                if (value !== 0 && value === this.solution[r][c]) counts[value]++;
            }
        }
        const locked = this.isSolved || this.isGameOver || this.isPaused;
        this.numberBtns.forEach(btn => {
            const num = Number(btn.dataset.number);
            const remaining = Math.max(0, 9 - counts[num]);
            const completed = remaining === 0;
            btn.disabled = locked || completed;
            btn.classList.toggle('completed', completed);
            const countEl = btn.querySelector('.num-count');
            if (countEl) countEl.textContent = completed ? '✓' : String(remaining);
        });
    }

    updateControls() {
        const locked = this.isSolved || this.isGameOver || this.isPaused;
        this.undoBtn.disabled = locked || this.history.length === 0;
        this.eraseBtn.disabled = locked;
        this.notesBtn.disabled = locked;
        this.hintBtn.disabled = locked || this.hintsUsed >= MAX_HINTS;
        this.solveBtn.disabled = locked;
        this.pauseBtn.disabled = this.isSolved || this.isGameOver;
        const hintsLeft = MAX_HINTS - this.hintsUsed;
        this.hintStateEl.textContent = String(hintsLeft);
        this.hintBtn.classList.toggle('active', !!this.activeHint);
        const hintTitle = this.t('hintTitleWithLeft', { left: hintsLeft });
        this.hintBtn.title = hintTitle;
        this.hintBtn.setAttribute('aria-label', hintTitle);
    }

    updateHintPanel() {
        if (!this.hintPanel) return;
        const hint = this.activeHint;
        if (!hint) {
            this.hintPanel.hidden = true;
            this.hintText.textContent = '';
            this.hintSteps.innerHTML = '';
            this.hintNextBtn.textContent = '';
            return;
        }
        const step = hint.steps[hint.stepIndex];
        const total = hint.steps.length;
        this.hintPanel.hidden = false;
        this.hintStepBadge.textContent = this.t('hintStepLabel', { n: hint.stepIndex + 1, total });
        this.hintText.textContent = this.pickLang(step.text);
        this.hintSteps.innerHTML = hint.steps
            .map((_, i) => `<span class="hint-dot${i === hint.stepIndex ? ' active' : ''}${i < hint.stepIndex ? ' done' : ''}"></span>`)
            .join('');
        const finalStep = hint.stepIndex === total - 1;
        this.hintNextBtn.textContent = finalStep
            ? this.t('hintApply', { digit: hint.digit })
            : this.t('hintNext');
        const closeLabel = this.t('hintCloseTitle');
        this.hintCloseBtn.title = closeLabel;
        this.hintCloseBtn.setAttribute('aria-label', closeLabel);
    }

    updateNotesButton() {
        this.notesBtn.classList.toggle('active', this.notesMode);
        this.notesBtn.setAttribute('aria-pressed', String(this.notesMode));
        this.notesStateEl.textContent = this.notesMode ? 'On' : 'Off';
    }

    updatePauseUI() {
        this.pauseOverlay.hidden = !this.isPaused;
        this.pauseBtn.classList.toggle('paused', this.isPaused);
        const label = this.t(this.isPaused ? 'resumeTitle' : 'pauseTitle');
        this.pauseBtn.setAttribute('aria-label', label);
        this.pauseBtn.title = label;
    }

    updateTimerDisplay() {
        this.timerEl.textContent = formatTime(this.timer);
    }

    /* ---------- Selection & input ---------- */
    selectCell(row, col) {
        if (this.isPaused || this.isGameOver) return;
        if (this.activeHint && (!this.selected || this.selected.row !== row || this.selected.col !== col)) {
            this.activeHint = null;
            this.selected = { row, col };
            this.renderAll();
            return;
        }
        this.selected = { row, col };
        this.renderBoard();
    }

    moveSelection(dRow, dCol) {
        if (this.isPaused || this.isGameOver) return;
        this.playSound('select');
        if (!this.selected) {
            for (let r = 0; r < 9; r++) {
                for (let c = 0; c < 9; c++) {
                    if (this.puzzle[r][c] === 0 && this.grid[r][c] !== this.solution[r][c]) {
                        this.selectCell(r, c);
                        return;
                    }
                }
            }
            this.selectCell(0, 0);
            return;
        }
        const row = (this.selected.row + dRow + 9) % 9;
        const col = (this.selected.col + dCol + 9) % 9;
        this.selectCell(row, col);
    }

    getEditableSelected() {
        if (!this.selected) return null;
        const { row, col } = this.selected;
        if (this.puzzle[row][col] !== 0) return null;
        const value = this.grid[row][col];
        if (value !== 0 && value === this.solution[row][col]) return null;
        return { row, col };
    }

    handleNumber(num) {
        if (this.isPaused || this.isSolved || this.isGameOver || this.modalOpen) return;
        if (!this.selected) {
            this.showToast(this.t('selectCellFirst'));
            return;
        }
        const target = this.getEditableSelected();
        if (!target) return;

        this.activeHint = null;
        const { row, col } = target;
        const currentValue = this.grid[row][col];
        const currentNotes = this.notes[row][col];
        const scoreBefore = this.score;

        if (this.notesMode) {
            if (currentValue !== 0) return;
            this.playSound('click');
            const bit = 1 << (num - 1);
            this.history.push({
                type: 'note',
                row,
                col,
                prevValue: 0,
                prevNotes: currentNotes,
                newValue: 0,
                scoreBefore,
            });
            this.notes[row][col] = currentNotes ^ bit;
            this.renderAll();
            this.saveState();
            return;
        }

        if (currentValue === num) return;

        const prevValue = currentValue;
        const prevNotes = currentNotes;
        this.grid[row][col] = num;
        this.notes[row][col] = 0;

        const correct = num === this.solution[row][col];
        const move = {
            type: 'place',
            row,
            col,
            prevValue,
            prevNotes,
            newValue: num,
            scoreBefore,
            correct,
            notesChanges: [],
        };

        if (correct) {
            const meta = DIFFICULTIES[this.difficulty] || DIFFICULTIES.easy;
            this.score += meta.points;
            move.notesChanges = this.clearPeerNotes(row, col, num);
            this.animateCell(row, col, 'pop');
            this.flashCompletedSections(row, col);
            this.playSound('correct');
        } else {
            this.mistakes++;
            this.score = Math.max(0, this.score - 5);
            this.animateCell(row, col, 'shake');
            this.playSound('wrong');
        }

        this.history.push(move);
        this.renderAll();
        this.saveState();

        if (this.checkWin()) return;
        if (this.mistakes >= MAX_MISTAKES) this.gameOver();
    }

    clearPeerNotes(row, col, num) {
        const bit = 1 << (num - 1);
        const changes = [];
        const seen = new Set();

        const tryClear = (r, c) => {
            if (r === row && c === col) return;
            const key = r * 9 + c;
            if (seen.has(key)) return;
            seen.add(key);
            if (this.notes[r][c] & bit) {
                changes.push({ row: r, col: c, prevNotes: this.notes[r][c] });
                this.notes[r][c] &= ~bit;
            }
        };

        for (let i = 0; i < 9; i++) {
            tryClear(row, i);
            tryClear(i, col);
        }
        const boxRow = Math.floor(row / 3) * 3;
        const boxCol = Math.floor(col / 3) * 3;
        for (let r = boxRow; r < boxRow + 3; r++) {
            for (let c = boxCol; c < boxCol + 3; c++) {
                tryClear(r, c);
            }
        }
        return changes;
    }

    animateCell(row, col, className) {
        const cell = this.cellEls[row][col];
        cell.classList.remove(className);
        void cell.offsetWidth;
        cell.classList.add(className);
        const timerKey = `_timer_${className}`;
        clearTimeout(cell[timerKey]);
        cell[timerKey] = setTimeout(() => cell.classList.remove(className), 700);
    }

    flashCompletedSections(row, col) {
        const flash = new Set();

        let rowDone = true;
        for (let c = 0; c < 9; c++) {
            if (this.grid[row][c] !== this.solution[row][c]) {
                rowDone = false;
                break;
            }
        }
        if (rowDone) {
            for (let c = 0; c < 9; c++) flash.add(row * 9 + c);
        }

        let colDone = true;
        for (let r = 0; r < 9; r++) {
            if (this.grid[r][col] !== this.solution[r][col]) {
                colDone = false;
                break;
            }
        }
        if (colDone) {
            for (let r = 0; r < 9; r++) flash.add(r * 9 + col);
        }

        let boxDone = true;
        const boxRow = Math.floor(row / 3) * 3;
        const boxCol = Math.floor(col / 3) * 3;
        boxCheck: for (let r = boxRow; r < boxRow + 3; r++) {
            for (let c = boxCol; c < boxCol + 3; c++) {
                if (this.grid[r][c] !== this.solution[r][c]) {
                    boxDone = false;
                    break boxCheck;
                }
            }
        }
        if (boxDone) {
            for (let r = boxRow; r < boxRow + 3; r++) {
                for (let c = boxCol; c < boxCol + 3; c++) flash.add(r * 9 + c);
            }
        }

        flash.forEach(index => {
            const r = Math.floor(index / 9);
            const c = index % 9;
            const cell = this.cellEls[r][c];
            cell.classList.remove('section-flash');
            void cell.offsetWidth;
            cell.classList.add('section-flash');
            setTimeout(() => cell.classList.remove('section-flash'), 700);
        });
    }

    toggleNotesMode() {
        if (this.isPaused || this.isSolved || this.isGameOver) return;
        this.notesMode = !this.notesMode;
        this.updateNotesButton();
        this.saveState();
    }

    erase() {
        if (this.isPaused || this.isSolved || this.isGameOver || this.modalOpen) return;
        const target = this.getEditableSelected();
        if (!target) return;
        const { row, col } = target;
        const prevValue = this.grid[row][col];
        const prevNotes = this.notes[row][col];
        if (prevValue === 0 && prevNotes === 0) return;
        this.activeHint = null;

        this.history.push({
            type: 'erase',
            row,
            col,
            prevValue,
            prevNotes,
            newValue: 0,
            scoreBefore: this.score,
        });
        this.grid[row][col] = 0;
        this.notes[row][col] = 0;
        this.renderAll();
        this.saveState();
    }

    undo() {
        if (this.isPaused || this.isSolved || this.isGameOver || this.modalOpen) return;
        const move = this.history.pop();
        if (!move) {
            this.showToast(this.t('nothingToUndo'));
            return;
        }
        this.activeHint = null;
        this.grid[move.row][move.col] = move.prevValue;
        this.notes[move.row][move.col] = move.prevNotes;
        if (Array.isArray(move.notesChanges)) {
            for (const change of move.notesChanges) {
                this.notes[change.row][change.col] = change.prevNotes;
            }
        }
        this.score = move.scoreBefore;
        this.selected = { row: move.row, col: move.col };
        this.renderAll();
        this.saveState();
    }

    hint() {
        if (this.isPaused || this.isSolved || this.isGameOver || this.modalOpen) return;
        if (this.hintsUsed >= MAX_HINTS) return;
        if (this.activeHint) {
            this.advanceHint();
            return;
        }
        this.playSound('hint');
        const selectedIndex = this.selected ? this.selected.row * 9 + this.selected.col : null;
        const walkthrough = window.SUDOKU_HINT_ENGINE.buildHint({
            grid: this.grid,
            solution: this.solution,
            selected: selectedIndex,
        });
        if (!walkthrough) return;
        this.activeHint = {
            ...walkthrough,
            stepIndex: 0,
            steps: walkthrough.steps.map(step => ({
                ...step,
                area: step.area instanceof Set ? step.area : new Set(step.area || []),
                blockers: step.blockers instanceof Set ? step.blockers : new Set(step.blockers || []),
            })),
        };
        this.selected = { row: walkthrough.row, col: walkthrough.col };
        this.renderAll();
    }

    advanceHint() {
        if (!this.activeHint) return;
        if (this.activeHint.stepIndex < this.activeHint.steps.length - 1) {
            this.playSound('hint');
            this.activeHint.stepIndex++;
            this.renderAll();
        } else {
            this.applyHintWalkthrough();
        }
    }

    closeHintWalkthrough() {
        if (!this.activeHint) return;
        this.activeHint = null;
        this.renderAll();
    }

    applyHintWalkthrough() {
        const hint = this.activeHint;
        if (!hint) return;
        const { row, col, digit } = hint;
        const prevValue = this.grid[row][col];
        const prevNotes = this.notes[row][col];
        const scoreBefore = this.score;
        const correctNumber = digit;
        const notesChanges = this.clearPeerNotes(row, col, correctNumber);

        this.grid[row][col] = correctNumber;
        this.notes[row][col] = 0;
        this.hintsUsed++;
        this.history.push({
            type: 'hint',
            row,
            col,
            prevValue,
            prevNotes,
            newValue: correctNumber,
            scoreBefore,
            notesChanges,
        });
        this.selected = { row, col };
        this.activeHint = null;
        this.playSound('correct');
        this.animateCell(row, col, 'pop');
        this.flashCompletedSections(row, col);
        this.renderAll();
        this.saveState();

        if (!this.checkWin()) {
            this.showToast(this.t('hintUsedToast', { left: MAX_HINTS - this.hintsUsed }));
        }
    }

    /* ---------- Solve / win / game over ---------- */
    promptSolve() {
        if (this.isPaused || this.isSolved || this.isGameOver || this.modalOpen) return;
        this.showModal({
            icon: ICONS.help,
            title: this.t('revealTitle'),
            text: this.t('revealText'),
            dismissible: true,
            actions: [
                { label: this.t('cancel'), variant: 'ghost', onClick: () => {} },
                { label: this.t('reveal'), variant: 'primary', onClick: () => this.revealSolution() },
            ],
        });
    }

    revealSolution() {
        for (let r = 0; r < 9; r++) {
            for (let c = 0; c < 9; c++) {
                if (this.puzzle[r][c] === 0 && this.grid[r][c] !== this.solution[r][c]) {
                    this.grid[r][c] = this.solution[r][c];
                }
                this.notes[r][c] = 0;
            }
        }
        this.activeHint = null;
        this.revealed = true;
        this.isSolved = true;
        this.selected = null;
        this.stopTimer();
        this.clearSavedState();
        this.renderAll();
        this.showToast(this.t('solutionRevealed'));
    }

    checkWin() {
        for (let r = 0; r < 9; r++) {
            for (let c = 0; c < 9; c++) {
                if (this.grid[r][c] !== this.solution[r][c]) return false;
            }
        }

        this.activeHint = null;
        this.playSound('win');
        this.isSolved = true;
        this.selected = null;
        this.stopTimer();
        const bestInfo = this.recordBestTime(this.difficulty, this.timer);
        this.clearSavedState();
        this.renderAll();
        this.launchConfetti();

        const meta = DIFFICULTIES[this.difficulty] || DIFFICULTIES.easy;
        this.showModal({
            icon: ICONS.trophy,
            iconClass: 'success',
            title: this.t('solvedTitle'),
            text: bestInfo.isNew
                ? this.t('solvedNewBest', { level: meta.label })
                : this.t('solvedNormal', { level: meta.label }),
            dismissible: true,
            stats: [
                { label: this.t('statTime'), value: formatTime(this.timer) },
                { label: this.t('statScore'), value: String(this.score) },
                { label: this.t('statMistakes'), value: `${this.mistakes}/${MAX_MISTAKES}` },
                { label: this.t('statBest'), value: formatTime(bestInfo.best) },
            ],
            actions: [
                { label: this.t('close'), variant: 'ghost', onClick: () => {} },
                { label: this.t('newGame'), variant: 'primary', onClick: () => this.newGame() },
            ],
        });
        return true;
    }

    recordBestTime(difficulty, seconds) {
        let best = {};
        try {
            best = JSON.parse(storageGet(BEST_KEY) || '{}') || {};
        } catch (error) {
            best = {};
        }
        const previous = Number.isFinite(best[difficulty]) ? best[difficulty] : null;
        const isNew = previous === null || seconds < previous;
        if (isNew) {
            best[difficulty] = seconds;
            storageSet(BEST_KEY, JSON.stringify(best));
        }
        return { best: isNew ? seconds : previous, isNew };
    }

    gameOver() {
        if (this.isGameOver) return;
        this.playSound('error');
        this.activeHint = null;
        this.isGameOver = true;
        this.stopTimer();
        this.clearSavedState();
        this.renderAll();

        const meta = DIFFICULTIES[this.difficulty] || DIFFICULTIES.easy;
        this.showModal({
            icon: ICONS.xCircle,
            iconClass: 'danger',
            title: this.t('gameOverTitle'),
            text: this.t('gameOverText'),
            dismissible: false,
            stats: [
                { label: this.t('statDifficulty'), value: meta.label },
                { label: this.t('statTime'), value: formatTime(this.timer) },
                { label: this.t('statScore'), value: String(this.score) },
                { label: this.t('statMistakes'), value: `${this.mistakes}/${MAX_MISTAKES}` },
            ],
            actions: [
                { label: this.t('close'), variant: 'ghost', onClick: () => {} },
                { label: this.t('tryAgain'), variant: 'primary', onClick: () => this.newGame() },
            ],
        });
    }

    /* ---------- Pause / timer ---------- */
    togglePause(force) {
        if (this.isSolved || this.isGameOver) return;
        const next = typeof force === 'boolean' ? force : !this.isPaused;
        if (next === this.isPaused) return;
        this.isPaused = next;
        this.playSound('pause');
        if (this.isPaused) {
            this.activeHint = null;
            this.stopTimer();
        } else {
            this.startTimer();
        }
        this.renderAll();
        this.saveState();
    }

    startTimer() {
        this.stopTimer();
        if (this.isPaused || this.isSolved || this.isGameOver) return;
        this.timerInterval = setInterval(() => {
            if (this.isPaused || this.isSolved || this.isGameOver) return;
            this.timer++;
            this.updateTimerDisplay();
            if (this.timer % 5 === 0) this.saveState();
        }, 1000);
    }

    stopTimer() {
        if (this.timerInterval) {
            clearInterval(this.timerInterval);
            this.timerInterval = null;
        }
    }

    /* ---------- Persistence ---------- */
    saveState() {
        if (this.isSolved || this.isGameOver) return;
        if (!this.puzzle || !this.solution || !this.grid || !this.notes) return;
        const state = {
            version: 2,
            difficulty: this.difficulty,
            puzzle: this.puzzle,
            solution: this.solution,
            grid: this.grid,
            notes: this.notes,
            mistakes: this.mistakes,
            score: this.score,
            hintsUsed: this.hintsUsed,
            timer: this.timer,
            notesMode: this.notesMode,
            history: this.history,
        };
        storageSet(SAVE_KEY, JSON.stringify(state));
    }

    clearSavedState() {
        storageRemove(SAVE_KEY);
    }

    restoreSavedState() {
        const raw = storageGet(SAVE_KEY);
        if (!raw) return false;
        let state;
        try {
            state = JSON.parse(raw);
        } catch (error) {
            return false;
        }
        if (!state || state.version !== 2 || !DIFFICULTIES[state.difficulty]) return false;
        if (!isMatrix(state.puzzle) || !isMatrix(state.solution) || !isMatrix(state.grid) || !isMatrix(state.notes)) return false;
        if (!isInteger(state.mistakes) || state.mistakes < 0 || state.mistakes >= MAX_MISTAKES) return false;
        if (!isInteger(state.score) || !isInteger(state.hintsUsed) || !isInteger(state.timer)) return false;
        if (state.score < 0 || state.timer < 0) return false;

        let complete = true;
        for (let r = 0; r < 9; r++) {
            for (let c = 0; c < 9; c++) {
                const puzzleValue = state.puzzle[r][c];
                const gridValue = state.grid[r][c];
                const solutionValue = state.solution[r][c];
                if (puzzleValue < 0 || puzzleValue > 9 || gridValue < 0 || gridValue > 9) return false;
                if (solutionValue < 1 || solutionValue > 9) return false;
                if (puzzleValue !== 0 && (puzzleValue !== solutionValue || gridValue !== puzzleValue)) return false;
                if (gridValue !== solutionValue) complete = false;
            }
        }
        if (complete) return false;

        this.difficulty = state.difficulty;
        this.puzzle = state.puzzle.map(row => row.slice());
        this.solution = state.solution.map(row => row.slice());
        this.grid = state.grid.map(row => row.slice());
        this.notes = state.notes.map(row => row.map(value => value & 0x1ff));
        this.mistakes = state.mistakes;
        this.score = state.score;
        this.hintsUsed = Math.min(state.hintsUsed, MAX_HINTS);
        this.timer = state.timer;
        this.notesMode = Boolean(state.notesMode);
        this.history = Array.isArray(state.history)
            ? state.history
                .filter(move => move && isInteger(move.row) && isInteger(move.col) &&
                    move.row >= 0 && move.row < 9 && move.col >= 0 && move.col < 9)
                .map(move => ({
                    type: String(move.type || 'place'),
                    row: move.row,
                    col: move.col,
                    prevValue: isInteger(move.prevValue) ? move.prevValue : 0,
                    prevNotes: isInteger(move.prevNotes) ? (move.prevNotes & 0x1ff) : 0,
                    newValue: isInteger(move.newValue) ? move.newValue : 0,
                    scoreBefore: Number.isFinite(move.scoreBefore) ? move.scoreBefore : 0,
                    correct: Boolean(move.correct),
                    notesChanges: Array.isArray(move.notesChanges)
                        ? move.notesChanges
                            .filter(change => change && isInteger(change.row) && isInteger(change.col) &&
                                change.row >= 0 && change.row < 9 && change.col >= 0 && change.col < 9)
                            .map(change => ({
                                row: change.row,
                                col: change.col,
                                prevNotes: isInteger(change.prevNotes) ? (change.prevNotes & 0x1ff) : 0,
                            }))
                        : [],
                }))
            : [];

        this.selected = null;
        this.isPaused = false;
        this.isSolved = false;
        this.isGameOver = false;
        this.revealed = false;
        this.activeHint = null;

        this.renderAll();
        this.startTimer();
        return true;
    }

    /* ---------- Modal / toast / confetti ---------- */
    showModal({ icon = '', iconClass = '', title = '', text = '', stats = null, actions = [], dismissible = true }) {
        this.modalOpen = true;
        this.modalDismissible = dismissible;
        this.modalIcon.innerHTML = icon;
        this.modalIcon.className = `modal-icon${iconClass ? ` ${iconClass}` : ''}`;
        this.modalTitle.textContent = title;
        this.modalText.textContent = text;

        if (stats && stats.length) {
            this.modalStats.hidden = false;
            this.modalStats.innerHTML = stats
                .map(item => `<div class="modal-stat"><span class="label">${escapeHtml(item.label)}</span><span class="value">${escapeHtml(item.value)}</span></div>`)
                .join('');
        } else {
            this.modalStats.hidden = true;
            this.modalStats.innerHTML = '';
        }

        this.modalActions.innerHTML = '';
        let primaryBtn = null;
        actions.forEach(action => {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = action.variant === 'primary' ? 'primary' : 'ghost';
            btn.textContent = action.label;
            btn.addEventListener('click', () => {
                this.playSound('click');
                this.hideModal();
                if (typeof action.onClick === 'function') action.onClick();
            });
            this.modalActions.appendChild(btn);
            if (action.variant === 'primary') primaryBtn = btn;
        });

        this.modalBackdrop.hidden = false;
        requestAnimationFrame(() => {
            if (primaryBtn) primaryBtn.focus();
        });
    }

    hideModal() {
        this.modalBackdrop.hidden = true;
        this.modalOpen = false;
        this.modalDismissible = true;
    }

    showToast(message) {
        this.toastEl.textContent = message;
        this.toastEl.classList.add('show');
        clearTimeout(this.toastTimer);
        this.toastTimer = setTimeout(() => this.toastEl.classList.remove('show'), 1800);
    }

    launchConfetti() {
        if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
        const canvas = this.confettiCanvas;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        const dpr = window.devicePixelRatio || 1;
        const width = window.innerWidth;
        const height = window.innerHeight;
        canvas.width = width * dpr;
        canvas.height = height * dpr;
        canvas.style.width = `${width}px`;
        canvas.style.height = `${height}px`;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

        const colors = ['#5a7bc0', '#7091d5', '#bbdefb', '#009f27', '#f2c94c', '#e55c6c'];
        const particles = Array.from({ length: 150 }, () => ({
            x: Math.random() * width,
            y: -20 - Math.random() * height * 0.55,
            w: 6 + Math.random() * 8,
            h: 8 + Math.random() * 10,
            color: colors[Math.floor(Math.random() * colors.length)],
            vx: -1.2 + Math.random() * 2.4,
            vy: 2 + Math.random() * 3,
            rotation: Math.random() * Math.PI,
            spin: -0.16 + Math.random() * 0.32,
        }));

        const start = performance.now();
        const duration = 3200;

        if (this.confettiFrame) cancelAnimationFrame(this.confettiFrame);

        const animate = now => {
            const elapsed = now - start;
            ctx.clearRect(0, 0, width, height);
            ctx.globalAlpha = elapsed > duration - 600 ? Math.max(0, (duration - elapsed) / 600) : 1;

            for (const p of particles) {
                p.x += p.vx;
                p.y += p.vy;
                p.vy += 0.06;
                p.rotation += p.spin;
                ctx.save();
                ctx.translate(p.x, p.y);
                ctx.rotate(p.rotation);
                ctx.fillStyle = p.color;
                ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
                ctx.restore();
            }

            if (elapsed < duration) {
                this.confettiFrame = requestAnimationFrame(animate);
            } else {
                ctx.clearRect(0, 0, width, height);
                ctx.globalAlpha = 1;
                this.confettiFrame = null;
            }
        };

        this.confettiFrame = requestAnimationFrame(animate);
    }

    /* ---------- Keyboard ---------- */
    handleKeydown(event) {
        if (event.key === 'Escape') {
            if (this.activeHint) {
                this.closeHintWalkthrough();
                return;
            }
            if (this.modalOpen) {
                if (this.modalDismissible) this.hideModal();
                return;
            }
            if (this.currentView === 'gym') {
                if (this.quizState.selected) {
                    this.quizState.selected = null;
                    this.quizState.feedback = '';
                    this.renderGym();
                }
                return;
            }
            if (this.selected) {
                this.selected = null;
                this.renderBoard();
            }
            return;
        }

        if (this.modalOpen) return;
        if (this.currentView === 'gym') {
            if (event.ctrlKey || event.metaKey || event.altKey) return;
            const key = event.key;
            if (key >= '1' && key <= '9') {
                event.preventDefault();
                this.handleGuidedNumber(Number(key));
            } else if (key === 'Backspace' || key === 'Delete' || key === '0') {
                event.preventDefault();
                this.eraseGuidedCell();
            }
            return;
        }
        if (this.currentView !== 'play') return;

        if (event.ctrlKey || event.metaKey) {
            if (event.key.toLowerCase() === 'z') {
                event.preventDefault();
                this.undo();
            }
            return;
        }
        if (event.altKey) return;

        const key = event.key;
        if (key >= '1' && key <= '9') {
            event.preventDefault();
            this.handleNumber(Number(key));
            return;
        }

        switch (key) {
            case 'Backspace':
            case 'Delete':
            case '0':
                event.preventDefault();
                this.erase();
                break;
            case 'ArrowUp':
                event.preventDefault();
                this.moveSelection(-1, 0);
                break;
            case 'ArrowDown':
                event.preventDefault();
                this.moveSelection(1, 0);
                break;
            case 'ArrowLeft':
                event.preventDefault();
                this.moveSelection(0, -1);
                break;
            case 'ArrowRight':
                event.preventDefault();
                this.moveSelection(0, 1);
                break;
            case 'n':
            case 'N':
                this.playSound('click');
                this.toggleNotesMode();
                break;
            case 'h':
            case 'H':
                this.hint();
                break;
            case 'p':
            case 'P':
                this.togglePause();
                break;
            default:
                break;
        }
    }
}

const game = new SudokuGame();
