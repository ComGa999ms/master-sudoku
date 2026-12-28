const DIFFICULTIES = {
    easy:   { label: 'Easy',   clues: 40, points: 10 },
    medium: { label: 'Medium', clues: 34, points: 15 },
    hard:   { label: 'Hard',   clues: 30, points: 20 },
    expert: { label: 'Expert', clues: 27, points: 25 },
    master: { label: 'Master', clues: 23, points: 30 },
    insane: { label: 'Insane', clues: 21, points: 40 },
};

const MAX_MISTAKES = 3;
const MAX_HINTS = 3;
const SAVE_KEY = 'master-sudoku-save-v2';
const THEME_KEY = 'master-sudoku-theme';
const DIFFICULTY_KEY = 'master-sudoku-difficulty';
const BEST_KEY = 'master-sudoku-best';

const ICONS = {
    trophy: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"/><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"/><path d="M4 22h16"/><path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22"/><path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22"/><path d="M18 2H6v7a6 6 0 0 0 12 0V2Z"/></svg>',
    xCircle: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="m15 9-6 6"/><path d="m9 9 6 6"/></svg>',
    help: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><path d="M12 17h.01"/></svg>',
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

function shuffle(array) {
    for (let i = array.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [array[i], array[j]] = [array[j], array[i]];
    }
    return array;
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

/* ---------- Sudoku solver helpers ---------- */
const ROW_OF = new Uint8Array(81);
const COL_OF = new Uint8Array(81);
const BOX_OF = new Uint8Array(81);
const POPCOUNT = new Uint8Array(512);
const BIT_VALUE = new Uint8Array(512);

for (let i = 0; i < 81; i++) {
    const r = Math.floor(i / 9);
    const c = i % 9;
    ROW_OF[i] = r;
    COL_OF[i] = c;
    BOX_OF[i] = Math.floor(r / 3) * 3 + Math.floor(c / 3);
}

for (let mask = 1; mask < 512; mask++) {
    POPCOUNT[mask] = POPCOUNT[mask >> 1] + (mask & 1);
    if ((mask & (mask - 1)) === 0) {
        BIT_VALUE[mask] = Math.log2(mask) + 1;
    }
}

function generateSolutionFlat() {
    const board = new Array(81).fill(0);
    const rowMask = new Int16Array(9);
    const colMask = new Int16Array(9);
    const boxMask = new Int16Array(9);

    const search = () => {
        let best = -1;
        let bestAvail = 0;
        let bestCount = 10;

        for (let i = 0; i < 81; i++) {
            if (board[i] !== 0) continue;
            const avail = ~(rowMask[ROW_OF[i]] | colMask[COL_OF[i]] | boxMask[BOX_OF[i]]) & 0x1ff;
            if (avail === 0) return false;
            const count = POPCOUNT[avail];
            if (count < bestCount) {
                best = i;
                bestAvail = avail;
                bestCount = count;
                if (count === 1) break;
            }
        }

        if (best === -1) return true;

        const candidates = [];
        for (let n = 1; n <= 9; n++) {
            if (bestAvail & (1 << (n - 1))) candidates.push(n);
        }
        shuffle(candidates);

        const r = ROW_OF[best];
        const c = COL_OF[best];
        const b = BOX_OF[best];

        for (const num of candidates) {
            const bit = 1 << (num - 1);
            board[best] = num;
            rowMask[r] |= bit;
            colMask[c] |= bit;
            boxMask[b] |= bit;
            if (search()) return true;
            board[best] = 0;
            rowMask[r] ^= bit;
            colMask[c] ^= bit;
            boxMask[b] ^= bit;
        }
        return false;
    };

    search();
    return board;
}

function countSolutions(board, limit = 2) {
    const rowMask = new Int16Array(9);
    const colMask = new Int16Array(9);
    const boxMask = new Int16Array(9);

    for (let i = 0; i < 81; i++) {
        const value = board[i];
        if (!value) continue;
        const bit = 1 << (value - 1);
        const r = ROW_OF[i];
        const c = COL_OF[i];
        const b = BOX_OF[i];
        if ((rowMask[r] & bit) || (colMask[c] & bit) || (boxMask[b] & bit)) return 0;
        rowMask[r] |= bit;
        colMask[c] |= bit;
        boxMask[b] |= bit;
    }

    let count = 0;

    const search = () => {
        let best = -1;
        let bestAvail = 0;
        let bestCount = 10;

        for (let i = 0; i < 81; i++) {
            if (board[i] !== 0) continue;
            const avail = ~(rowMask[ROW_OF[i]] | colMask[COL_OF[i]] | boxMask[BOX_OF[i]]) & 0x1ff;
            if (avail === 0) return false;
            const candidateCount = POPCOUNT[avail];
            if (candidateCount < bestCount) {
                best = i;
                bestAvail = avail;
                bestCount = candidateCount;
                if (candidateCount === 1) break;
            }
        }

        if (best === -1) {
            count++;
            return count >= limit;
        }

        const r = ROW_OF[best];
        const c = COL_OF[best];
        const b = BOX_OF[best];
        let mask = bestAvail;

        while (mask) {
            const bit = mask & -mask;
            mask ^= bit;
            const num = BIT_VALUE[bit];
            board[best] = num;
            rowMask[r] |= bit;
            colMask[c] |= bit;
            boxMask[b] |= bit;
            const stop = search();
            board[best] = 0;
            rowMask[r] ^= bit;
            colMask[c] ^= bit;
            boxMask[b] ^= bit;
            if (stop) return true;
        }
        return false;
    };

    search();
    return count;
}

function generatePuzzleFlat(difficulty) {
    const meta = DIFFICULTIES[difficulty] || DIFFICULTIES.easy;
    const targetRemovals = 81 - meta.clues;
    const maxAttempts = difficulty === 'insane' ? 300 : (difficulty === 'master' ? 100 : 12);
    const budget = difficulty === 'insane' ? 600 : (difficulty === 'master' ? 400 : 300);
    const deadline = performance.now() + budget;
    let best = null;

    for (let attempt = 0; attempt < maxAttempts; attempt++) {
        const solution = generateSolutionFlat();
        const puzzle = solution.slice();
        const order = shuffle(Array.from({ length: 81 }, (_, i) => i));
        let removed = 0;

        for (const index of order) {
            if (removed >= targetRemovals) break;
            const backup = puzzle[index];
            puzzle[index] = 0;
            if (countSolutions(puzzle, 2) === 1) {
                removed++;
            } else {
                puzzle[index] = backup;
            }
        }

        if (!best || removed > best.removed) {
            best = { puzzle: puzzle.slice(), solution: solution.slice(), removed };
        }
        if (removed >= targetRemovals) break;
        if (performance.now() >= deadline) break;
    }

    return best;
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

        this.cacheDom();
        this.buildBoard();
        this.applyInitialTheme();
        this.bindEvents();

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
            const prefersLight = window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches;
            theme = prefersLight ? 'light' : 'dark';
        }
        this.setTheme(theme, false);
    }

    setTheme(theme, persist = true) {
        this.theme = theme;
        document.documentElement.dataset.theme = theme;
        const meta = document.querySelector('meta[name="theme-color"]');
        if (meta) meta.setAttribute('content', theme === 'dark' ? '#070912' : '#eef2ff');
        if (persist) storageSet(THEME_KEY, theme);
    }

    toggleTheme() {
        this.setTheme(this.theme === 'dark' ? 'light' : 'dark');
    }

    bindEvents() {
        this.difficultyTabs.forEach(tab => {
            tab.addEventListener('click', () => {
                const nextDifficulty = tab.dataset.difficulty || 'easy';
                if (nextDifficulty === this.difficulty) return;
                this.difficulty = nextDifficulty;
                this.newGame();
            });
        });

        this.gridEl.addEventListener('click', event => {
            const cell = event.target.closest('.cell');
            if (!cell || !this.gridEl.contains(cell)) return;
            if (this.isPaused || this.modalOpen) return;
            this.selectCell(Number(cell.dataset.row), Number(cell.dataset.col));
        });

        this.numberBtns.forEach(btn => {
            btn.addEventListener('click', () => this.handleNumber(Number(btn.dataset.number)));
        });

        this.undoBtn.addEventListener('click', () => this.undo());
        this.eraseBtn.addEventListener('click', () => this.erase());
        this.notesBtn.addEventListener('click', () => this.toggleNotesMode());
        this.hintBtn.addEventListener('click', () => this.hint());
        this.solveBtn.addEventListener('click', () => this.promptSolve());
        this.newGameBtn.addEventListener('click', () => this.newGame());
        this.themeBtn.addEventListener('click', () => this.toggleTheme());
        this.pauseBtn.addEventListener('click', () => this.togglePause());
        this.resumeBtn.addEventListener('click', () => this.togglePause(false));

        this.modalBackdrop.addEventListener('click', event => {
            if (event.target === this.modalBackdrop && this.modalDismissible) {
                this.hideModal();
            }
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
        this.startTimer();
        this.saveState();
    }

    /* ---------- Rendering ---------- */
    renderAll() {
        this.updateDifficultyTabs();
        this.updateHUD();
        this.renderBoard();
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

        for (let r = 0; r < 9; r++) {
            for (let c = 0; c < 9; c++) {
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

                cell.classList.toggle('given', given);
                cell.classList.toggle('locked', given || correctUser);
                cell.classList.toggle('selected', isSelected);
                cell.classList.toggle('peer', isPeer);
                cell.classList.toggle('same-number', sameNumber);
                cell.classList.toggle('error', wrong);
                cell.classList.toggle('conflict', conflicts.has(r * 9 + c));
                cell.classList.toggle('revealed', this.revealed && !given && value !== 0);
                cell.classList.toggle('has-value', value !== 0);

                this.valueEls[r][c].textContent = value !== 0 ? String(value) : '';
                const noteMask = this.notes[r][c];
                for (let n = 1; n <= 9; n++) {
                    const show = value === 0 && (noteMask & (1 << (n - 1))) !== 0;
                    this.noteEls[r][c][n - 1].classList.toggle('shown', show);
                }

                cell.setAttribute('aria-label', `Row ${r + 1}, column ${c + 1}${value ? `, ${value}` : ', empty'}`);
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
        this.hintStateEl.textContent = `${MAX_HINTS - this.hintsUsed} left`;
    }

    updateNotesButton() {
        this.notesBtn.classList.toggle('active', this.notesMode);
        this.notesBtn.setAttribute('aria-pressed', String(this.notesMode));
        this.notesStateEl.textContent = this.notesMode ? 'On' : 'Off';
    }

    updatePauseUI() {
        this.pauseOverlay.hidden = !this.isPaused;
        this.pauseBtn.classList.toggle('paused', this.isPaused);
        this.pauseBtn.setAttribute('aria-label', this.isPaused ? 'Resume game' : 'Pause game');
        this.pauseBtn.title = this.isPaused ? 'Resume (P)' : 'Pause (P)';
    }

    updateTimerDisplay() {
        this.timerEl.textContent = formatTime(this.timer);
    }

    /* ---------- Selection & input ---------- */
    selectCell(row, col) {
        if (this.isPaused || this.isGameOver) return;
        this.selected = { row, col };
        this.renderBoard();
    }

    moveSelection(dRow, dCol) {
        if (this.isPaused || this.isGameOver) return;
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
            this.showToast('Select a cell first');
            return;
        }
        const target = this.getEditableSelected();
        if (!target) return;

        const { row, col } = target;
        const currentValue = this.grid[row][col];
        const currentNotes = this.notes[row][col];
        const scoreBefore = this.score;

        if (this.notesMode) {
            if (currentValue !== 0) return;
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
        } else {
            this.mistakes++;
            this.score = Math.max(0, this.score - 5);
            this.animateCell(row, col, 'shake');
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
            this.showToast('Nothing to undo');
            return;
        }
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

        const candidates = [];
        for (let r = 0; r < 9; r++) {
            for (let c = 0; c < 9; c++) {
                if (this.puzzle[r][c] === 0 && this.grid[r][c] !== this.solution[r][c]) {
                    candidates.push({ row: r, col: c });
                }
            }
        }
        if (!candidates.length) return;

        let target = null;
        if (this.selected) {
            const { row, col } = this.selected;
            if (this.puzzle[row][col] === 0 && this.grid[row][col] !== this.solution[row][col]) {
                target = { row, col };
            }
        }
        if (!target) {
            target = candidates[Math.floor(Math.random() * candidates.length)];
        }

        const { row, col } = target;
        const prevValue = this.grid[row][col];
        const prevNotes = this.notes[row][col];
        const correctNumber = this.solution[row][col];
        const scoreBefore = this.score;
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
        this.animateCell(row, col, 'pop');
        this.flashCompletedSections(row, col);
        this.renderAll();
        this.saveState();

        if (!this.checkWin()) {
            this.showToast(`Hint used · ${MAX_HINTS - this.hintsUsed} left`);
        }
    }

    /* ---------- Solve / win / game over ---------- */
    promptSolve() {
        if (this.isPaused || this.isSolved || this.isGameOver || this.modalOpen) return;
        this.showModal({
            icon: ICONS.help,
            title: 'Reveal the solution?',
            text: 'This will fill in every remaining cell and end this round.',
            dismissible: true,
            actions: [
                { label: 'Cancel', variant: 'ghost', onClick: () => {} },
                { label: 'Reveal', variant: 'primary', onClick: () => this.revealSolution() },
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
        this.revealed = true;
        this.isSolved = true;
        this.selected = null;
        this.stopTimer();
        this.clearSavedState();
        this.renderAll();
        this.showToast('Solution revealed');
    }

    checkWin() {
        for (let r = 0; r < 9; r++) {
            for (let c = 0; c < 9; c++) {
                if (this.grid[r][c] !== this.solution[r][c]) return false;
            }
        }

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
            title: 'Puzzle solved!',
            text: bestInfo.isNew
                ? `${meta.label} complete — new personal best!`
                : `${meta.label} complete. Every cell is in its place.`,
            dismissible: true,
            stats: [
                { label: 'Time', value: formatTime(this.timer) },
                { label: 'Score', value: String(this.score) },
                { label: 'Mistakes', value: `${this.mistakes}/${MAX_MISTAKES}` },
                { label: 'Best', value: formatTime(bestInfo.best) },
            ],
            actions: [
                { label: 'Close', variant: 'ghost', onClick: () => {} },
                { label: 'New Game', variant: 'primary', onClick: () => this.newGame() },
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
        this.isGameOver = true;
        this.stopTimer();
        this.clearSavedState();
        this.renderAll();

        const meta = DIFFICULTIES[this.difficulty] || DIFFICULTIES.easy;
        this.showModal({
            icon: ICONS.xCircle,
            iconClass: 'danger',
            title: 'Game over',
            text: 'Three mistakes — this round is over.',
            dismissible: false,
            stats: [
                { label: 'Difficulty', value: meta.label },
                { label: 'Time', value: formatTime(this.timer) },
                { label: 'Score', value: String(this.score) },
                { label: 'Mistakes', value: `${this.mistakes}/${MAX_MISTAKES}` },
            ],
            actions: [
                { label: 'Close', variant: 'ghost', onClick: () => {} },
                { label: 'Try Again', variant: 'primary', onClick: () => this.newGame() },
            ],
        });
    }

    /* ---------- Pause / timer ---------- */
    togglePause(force) {
        if (this.isSolved || this.isGameOver) return;
        const next = typeof force === 'boolean' ? force : !this.isPaused;
        if (next === this.isPaused) return;
        this.isPaused = next;
        if (this.isPaused) {
            this.stopTimer();
        } else {
            this.startTimer();
        }
        this.updatePauseUI();
        this.updateControls();
        this.updateNumberPad();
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

        const colors = ['#8b5cf6', '#22d3ee', '#34d399', '#fbbf24', '#f472b6', '#60a5fa'];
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
            if (this.modalOpen) {
                if (this.modalDismissible) this.hideModal();
                return;
            }
            if (this.selected) {
                this.selected = null;
                this.renderBoard();
            }
            return;
        }

        if (this.modalOpen) return;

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
