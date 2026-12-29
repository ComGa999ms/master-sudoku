(() => {
    'use strict';

    const ROW = new Uint8Array(81);
    const COL = new Uint8Array(81);
    const BOX = new Uint8Array(81);
    for (let i = 0; i < 81; i++) {
        const r = Math.floor(i / 9);
        const c = i % 9;
        ROW[i] = r;
        COL[i] = c;
        BOX[i] = Math.floor(r / 3) * 3 + Math.floor(c / 3);
    }

    const PEERS = Array.from({ length: 81 }, () => []);
    for (let i = 0; i < 81; i++) {
        const seen = new Set();
        const r = ROW[i];
        const c = COL[i];
        const br = Math.floor(r / 3) * 3;
        const bc = Math.floor(c / 3) * 3;
        for (let x = 0; x < 9; x++) {
            if (x !== c) seen.add(r * 9 + x);
            if (x !== r) seen.add(x * 9 + c);
        }
        for (let rr = br; rr < br + 3; rr++) {
            for (let cc = bc; cc < bc + 3; cc++) {
                if (rr !== r || cc !== c) seen.add(rr * 9 + cc);
            }
        }
        PEERS[i] = Array.from(seen);
    }

    const UNITS = [];
    for (let r = 0; r < 9; r++) {
        UNITS.push({ type: 'row', index: r, cells: Array.from({ length: 9 }, (_, c) => r * 9 + c) });
    }
    for (let c = 0; c < 9; c++) {
        UNITS.push({ type: 'col', index: c, cells: Array.from({ length: 9 }, (_, r) => r * 9 + c) });
    }
    for (let b = 0; b < 9; b++) {
        const br = Math.floor(b / 3) * 3;
        const bc = (b % 3) * 3;
        const cells = [];
        for (let r = br; r < br + 3; r++) {
            for (let c = bc; c < bc + 3; c++) cells.push(r * 9 + c);
        }
        UNITS.push({ type: 'box', index: b, cells });
    }

    const POPCOUNT = new Uint8Array(512);
    const BIT_DIGIT = new Uint8Array(512);
    for (let mask = 1; mask < 512; mask++) {
        POPCOUNT[mask] = POPCOUNT[mask >> 1] + (mask & 1);
        if ((mask & (mask - 1)) === 0) BIT_DIGIT[mask] = Math.log2(mask) + 1;
    }

    const bi = (vi, en) => ({ vi, en });
    const bitOf = digit => 1 << (digit - 1);

    function cellV(i) {
        return `ô (hàng ${ROW[i] + 1}, cột ${COL[i] + 1})`;
    }

    function cellE(i) {
        return `cell (row ${ROW[i] + 1}, column ${COL[i] + 1})`;
    }

    function boxV(i) {
        return `khối 3×3 thứ ${BOX[i] + 1}`;
    }

    function boxE(i) {
        return `3×3 box ${BOX[i] + 1}`;
    }

    function unitV(unit) {
        if (unit.type === 'row') return `hàng ${unit.index + 1}`;
        if (unit.type === 'col') return `cột ${unit.index + 1}`;
        return `khối 3×3 thứ ${unit.index + 1}`;
    }

    function unitE(unit) {
        if (unit.type === 'row') return `row ${unit.index + 1}`;
        if (unit.type === 'col') return `column ${unit.index + 1}`;
        return `3×3 box ${unit.index + 1}`;
    }

    function digitsFromMask(mask) {
        const digits = [];
        for (let d = 1; d <= 9; d++) {
            if (mask & bitOf(d)) digits.push(d);
        }
        return digits;
    }

    function computeState(grid, solution) {
        const values = new Array(81).fill(0);
        const editable = [];
        for (let r = 0; r < 9; r++) {
            for (let c = 0; c < 9; c++) {
                const i = r * 9 + c;
                if (grid[r][c] !== 0 && grid[r][c] === solution[r][c]) {
                    values[i] = grid[r][c];
                } else {
                    editable.push(i);
                }
            }
        }
        const masks = new Array(81).fill(0);
        for (const i of editable) {
            let mask = 0x1ff;
            for (const p of PEERS[i]) {
                if (values[p] !== 0) mask &= ~bitOf(values[p]);
            }
            masks[i] = mask;
        }
        return { values, editable, masks, editableSet: new Set(editable) };
    }

    function findSingle(state, selected) {
        const { editable, masks, editableSet } = state;
        if (selected != null && editableSet.has(selected) && POPCOUNT[masks[selected]] === 1) {
            return { type: 'naked', index: selected, digit: BIT_DIGIT[masks[selected]] };
        }
        for (const i of editable) {
            if (POPCOUNT[masks[i]] === 1) {
                return { type: 'naked', index: i, digit: BIT_DIGIT[masks[i]] };
            }
        }
        for (const unit of UNITS) {
            for (let digit = 1; digit <= 9; digit++) {
                const bit = bitOf(digit);
                let found = -1;
                let count = 0;
                for (const i of unit.cells) {
                    if (editableSet.has(i) && (masks[i] & bit)) {
                        found = i;
                        count++;
                        if (count > 1) break;
                    }
                }
                if (count === 1) {
                    return { type: 'hidden', index: found, digit, unit };
                }
            }
        }
        return null;
    }

    function combinations(items, size) {
        const result = [];
        const current = [];
        function walk(start) {
            if (current.length === size) {
                result.push(current.slice());
                return;
            }
            for (let i = start; i < items.length; i++) {
                current.push(items[i]);
                walk(i + 1);
                current.pop();
            }
        }
        walk(0);
        return result;
    }

    function eliminateFromCell(state, cell, removeMask) {
        const before = state.masks[cell];
        const after = before & ~removeMask;
        if (after !== before) {
            state.masks[cell] = after;
            return true;
        }
        return false;
    }

    function eliminateOnce(state) {
        const { masks, editableSet } = state;

        for (const unit of UNITS) {
            const cells = unit.cells.filter(i => editableSet.has(i));
            for (let size = 2; size <= 3; size++) {
                if (cells.length < size) continue;
                for (const combo of combinations(cells, size)) {
                    let union = 0;
                    for (const i of combo) union |= masks[i];
                    if (POPCOUNT[union] !== size) continue;
                    let changed = false;
                    for (const i of cells) {
                        if (!combo.includes(i)) changed = eliminateFromCell(state, i, union) || changed;
                    }
                    if (changed) return true;
                }
            }
        }

        for (const unit of UNITS) {
            const cells = unit.cells.filter(i => editableSet.has(i));
            for (let size = 2; size <= 3; size++) {
                if (cells.length < size) continue;
                const combos = combinations([1, 2, 3, 4, 5, 6, 7, 8, 9], size);
                for (const digits of combos) {
                    const digitMask = digits.reduce((mask, d) => mask | bitOf(d), 0);
                    const matching = cells.filter(i => masks[i] & digitMask);
                    if (matching.length !== size) continue;
                    let changed = false;
                    for (const i of matching) {
                        const before = masks[i];
                        const after = before & digitMask;
                        if (after !== before) {
                            masks[i] = after;
                            changed = true;
                        }
                    }
                    if (changed) return true;
                }
            }
        }

        for (const boxUnit of UNITS.filter(unit => unit.type === 'box')) {
            const cells = boxUnit.cells.filter(i => editableSet.has(i));
            for (let digit = 1; digit <= 9; digit++) {
                const bit = bitOf(digit);
                const places = cells.filter(i => masks[i] & bit);
                if (places.length < 2) continue;
                const rows = new Set(places.map(i => ROW[i]));
                if (rows.size === 1) {
                    const row = Array.from(rows)[0];
                    const rowUnit = UNITS.find(unit => unit.type === 'row' && unit.index === row);
                    let changed = false;
                    for (const i of rowUnit.cells) {
                        if (editableSet.has(i) && BOX[i] !== boxUnit.index) {
                            changed = eliminateFromCell(state, i, bit) || changed;
                        }
                    }
                    if (changed) return true;
                }
                const cols = new Set(places.map(i => COL[i]));
                if (cols.size === 1) {
                    const col = Array.from(cols)[0];
                    const colUnit = UNITS.find(unit => unit.type === 'col' && unit.index === col);
                    let changed = false;
                    for (const i of colUnit.cells) {
                        if (editableSet.has(i) && BOX[i] !== boxUnit.index) {
                            changed = eliminateFromCell(state, i, bit) || changed;
                        }
                    }
                    if (changed) return true;
                }
            }
        }

        for (const lineUnit of UNITS.filter(unit => unit.type === 'row' || unit.type === 'col')) {
            const cells = lineUnit.cells.filter(i => editableSet.has(i));
            for (let digit = 1; digit <= 9; digit++) {
                const bit = bitOf(digit);
                const places = cells.filter(i => masks[i] & bit);
                if (places.length < 2) continue;
                const boxes = new Set(places.map(i => BOX[i]));
                if (boxes.size !== 1) continue;
                const box = Array.from(boxes)[0];
                const boxUnit = UNITS.find(unit => unit.type === 'box' && unit.index === box);
                let changed = false;
                for (const i of boxUnit.cells) {
                    if (editableSet.has(i)) {
                        const onLine = lineUnit.type === 'row' ? ROW[i] === lineUnit.index : COL[i] === lineUnit.index;
                        if (!onLine) changed = eliminateFromCell(state, i, bit) || changed;
                    }
                }
                if (changed) return true;
            }
        }

        return false;
    }

    function wrongCurrentText(grid, index, digit) {
        const r = ROW[index];
        const c = COL[index];
        const current = grid[r][c];
        if (current !== 0 && current !== digit) {
            return {
                vi: ` Ô này đang điền ${current} nhưng chưa đúng.`,
                en: ` This cell currently contains ${current}, which is incorrect.`,
            };
        }
        return { vi: '', en: '' };
    }

    function buildNakedSteps(state, single, grid, usedElimination) {
        const index = single.index;
        const digit = single.digit;
        const r = ROW[index];
        const c = COL[index];
        const area = new Set(PEERS[index]);
        const blockers = new Set(PEERS[index].filter(i => state.values[i] !== 0));
        const wrong = wrongCurrentText(grid, index, digit);
        const mask = state.masks[index];
        return {
            row: r,
            col: c,
            digit,
            steps: [
                {
                    phase: 'analyze',
                    answer: false,
                    text: bi(
                        `Xét ${cellV(index)} — ô này nằm trong hàng ${r + 1}, cột ${c + 1} và ${boxV(index)}. Hãy kiểm tra các số đã xuất hiện trong hàng, cột và khối.${wrong.vi}`,
                        `Look at ${cellE(index)} — it lies in row ${r + 1}, column ${c + 1}, and ${boxE(index)}. Check the digits already present in its row, column, and box.${wrong.en}`
                    ),
                    area,
                    blockers: new Set(),
                    focus: index,
                    notes: null,
                    preview: null,
                },
                {
                    phase: 'eliminate',
                    answer: false,
                    text: bi(
                        usedElimination
                            ? `Sau khi loại các ứng viên bằng các bước logic cơ bản, ${cellV(index)} chỉ còn lại ứng viên ${digit}.`
                            : `Các số đã có trong hàng, cột hoặc khối đã loại hết các khả năng khác. Ô (hàng ${r + 1}, cột ${c + 1}) chỉ còn lại ứng viên ${digit}.`,
                        usedElimination
                            ? `After removing candidates with basic logic, ${cellE(index)} has only candidate ${digit} left.`
                            : `Digits already in the row, column, or box eliminate every other option. Cell (row ${r + 1}, column ${c + 1}) has only candidate ${digit} left.`
                    ),
                    area,
                    blockers,
                    focus: index,
                    notes: { [index]: mask },
                    preview: null,
                },
                {
                    phase: 'answer',
                    answer: true,
                    text: bi(
                        `Vậy ${cellV(index)} phải điền số ${digit}.`,
                        `Therefore ${cellE(index)} must be filled with ${digit}.`
                    ),
                    area,
                    blockers: new Set(),
                    focus: -1,
                    notes: null,
                    preview: { [index]: String(digit) },
                },
            ],
        };
    }

    function buildHiddenSteps(state, single, grid, usedElimination) {
        const index = single.index;
        const digit = single.digit;
        const unit = single.unit;
        const area = new Set(unit.cells);
        const notes = {};
        for (const i of unit.cells) {
            if (state.editableSet.has(i) && state.masks[i]) notes[i] = state.masks[i];
        }
        const wrong = wrongCurrentText(grid, index, digit);
        return {
            row: ROW[index],
            col: COL[index],
            digit,
            steps: [
                {
                    phase: 'analyze',
                    answer: false,
                    text: bi(
                        `Xét ${unitV(unit)}. Ta cần tìm xem trong ${unitV(unit)} có chữ số nào chỉ có thể điền vào đúng một ô.${wrong.vi}`,
                        `Look at ${unitE(unit)}. Find a digit whose only possible cell in ${unitE(unit)} is a single cell.${wrong.en}`
                    ),
                    area,
                    blockers: new Set(),
                    focus: index,
                    notes: null,
                    preview: null,
                },
                {
                    phase: 'eliminate',
                    answer: false,
                    text: bi(
                        usedElimination
                            ? `Sau khi loại ứng viên bằng các bước logic cơ bản, trong ${unitV(unit)} số ${digit} chỉ còn xuất hiện ở ${cellV(index)}.`
                            : `Trong ${unitV(unit)}, số ${digit} chỉ xuất hiện ở ${cellV(index)}; mọi ô khác đều đã bị loại số này.`,
                        usedElimination
                            ? `After basic candidate eliminations, digit ${digit} appears only in ${cellE(index)} within ${unitE(unit)}.`
                            : `Inside ${unitE(unit)}, digit ${digit} appears only in ${cellE(index)}; every other cell has been ruled out for that digit.`
                    ),
                    area,
                    blockers: new Set(),
                    focus: index,
                    notes,
                    preview: null,
                },
                {
                    phase: 'answer',
                    answer: true,
                    text: bi(
                        `Vì ${unitV(unit)} chỉ còn một chỗ cho số ${digit}, ${cellV(index)} phải điền số ${digit}.`,
                        `Since ${unitE(unit)} has only one place left for ${digit}, ${cellE(index)} must be filled with ${digit}.`
                    ),
                    area,
                    blockers: new Set(),
                    focus: -1,
                    notes: null,
                    preview: { [index]: String(digit) },
                },
            ],
        };
    }

    function buildFallbackSteps(state, grid, solution, selected) {
        let target = null;
        if (selected != null && state.editableSet.has(selected)) target = selected;
        else target = state.editable[0];
        if (target == null) return null;
        const r = ROW[target];
        const c = COL[target];
        const digit = solution[r][c];
        let mask = state.masks[target];
        if (!mask) mask = bitOf(digit);
        const area = new Set(PEERS[target]);
        const blockers = new Set(PEERS[target].filter(i => state.values[i] !== 0));
        const candidateList = digitsFromMask(mask).join(', ');
        const wrong = wrongCurrentText(grid, target, digit);
        return {
            row: r,
            col: c,
            digit,
            steps: [
                {
                    phase: 'analyze',
                    answer: false,
                    text: bi(
                        `Xét ${cellV(target)} — ô này nằm trong hàng ${r + 1}, cột ${c + 1} và ${boxV(target)}. Hãy kiểm tra các số đã xuất hiện trong hàng, cột và khối.${wrong.vi}`,
                        `Look at ${cellE(target)} — it lies in row ${r + 1}, column ${c + 1}, and ${boxE(target)}. Check the digits already present in its row, column, and box.${wrong.en}`
                    ),
                    area,
                    blockers: new Set(),
                    focus: target,
                    notes: null,
                    preview: null,
                },
                {
                    phase: 'eliminate',
                    answer: false,
                    text: bi(
                        `Các số đã có giúp thu hẹp ứng viên của ô này. Ở thế hiện tại, ${cellV(target)} còn các ứng viên: ${candidateList}. Cần thêm bước loại ứng viên nâng cao để xác định đáp án.`,
                        `Existing digits narrow down this cell. At this position ${cellE(target)} has candidates: ${candidateList}. More advanced candidate elimination is needed to determine the answer.`
                    ),
                    area,
                    blockers,
                    focus: target,
                    notes: { [target]: mask },
                    preview: null,
                },
                {
                    phase: 'answer',
                    answer: true,
                    text: bi(
                        `Gợi ý đáp án cho ${cellV(target)} là số ${digit}.`,
                        `The answer for ${cellE(target)} is ${digit}.`
                    ),
                    area,
                    blockers: new Set(),
                    focus: -1,
                    notes: null,
                    preview: { [target]: String(digit) },
                },
            ],
        };
    }

    function buildHint({ grid, solution, selected = null }) {
        const state = computeState(grid, solution);
        if (!state.editable.length) return null;
        let single = findSingle(state, selected);
        let usedElimination = false;
        let guard = 0;
        while (!single && guard < 80) {
            if (!eliminateOnce(state)) break;
            usedElimination = true;
            single = findSingle(state, selected);
            guard++;
        }
        if (single) {
            const solutionDigit = solution[ROW[single.index]][COL[single.index]];
            if (solutionDigit === single.digit) {
                return single.type === 'naked'
                    ? buildNakedSteps(state, single, grid, usedElimination)
                    : buildHiddenSteps(state, single, grid, usedElimination);
            }
        }
        return buildFallbackSteps(state, grid, solution, selected);
    }

    window.SUDOKU_HINT_ENGINE = { buildHint };
})();
