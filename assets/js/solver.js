(() => {
    'use strict';

const DIFFICULTIES = {
    easy:   { label: 'Easy',   clues: 40, points: 10 },
    medium: { label: 'Medium', clues: 34, points: 15 },
    hard:   { label: 'Hard',   clues: 30, points: 20 },
    expert: { label: 'Expert', clues: 27, points: 25 },
    master: { label: 'Master', clues: 23, points: 30 },
    insane: { label: 'Insane', clues: 21, points: 40 },
};

function shuffle(array) {
    for (let i = array.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [array[i], array[j]] = [array[j], array[i]];
    }
    return array;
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

    window.SUDOKU_SOLVER = { DIFFICULTIES, generatePuzzleFlat, countSolutions, generateSolutionFlat };
})();
