(() => {
    'use strict';

    const { generateSolutionFlat } = window.SUDOKU_SOLVER;

    const bi = (vi, en) => ({ vi, en });
    const rand = n => Math.floor(Math.random() * n);
    const pick = array => array[rand(array.length)];

    function shuffle(array) {
        const copy = array.slice();
        for (let i = copy.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [copy[i], copy[j]] = [copy[j], copy[i]];
        }
        return copy;
    }

    function pickDigits(count) {
        return shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, count);
    }

    function pickExcluding(excluded) {
        const set = new Set(excluded);
        return pick([1, 2, 3, 4, 5, 6, 7, 8, 9].filter(digit => !set.has(digit)));
    }

    function key(r, c) {
        return `${r},${c}`;
    }

    function emptyBoard() {
        return { values: {}, notes: {} };
    }

    function setNote(board, r, c, digits) {
        const unique = Array.from(new Set(digits.map(Number)));
        board.notes[key(r, c)] = { digits: unique.join(''), hot: '', elim: '' };
    }

    function cellV(r, c) {
        return `ô (${r + 1}, ${c + 1})`;
    }

    function cellE(r, c) {
        return `cell (${r + 1}, ${c + 1})`;
    }

    function boxV(br, bc) {
        return `khối 3×3 ở hàng ${br * 3 + 1}–${br * 3 + 3}, cột ${bc * 3 + 1}–${bc * 3 + 3}`;
    }

    function boxE(br, bc) {
        return `the 3×3 box at rows ${br * 3 + 1}–${br * 3 + 3}, columns ${bc * 3 + 1}–${bc * 3 + 3}`;
    }

    function lineV(type, index) {
        return type === 'row' ? `hàng ${index + 1}` : `cột ${index + 1}`;
    }

    function lineE(type, index) {
        return type === 'row' ? `row ${index + 1}` : `column ${index + 1}`;
    }

    function unitName(type, index) {
        if (type === 'row') return bi(`hàng ${index + 1}`, `row ${index + 1}`);
        if (type === 'col') return bi(`cột ${index + 1}`, `column ${index + 1}`);
        const br = Math.floor(index / 3);
        const bc = index % 3;
        return bi(boxV(br, bc), boxE(br, bc));
    }

    function pickUnitCells(type, index) {
        if (type === 'row') return Array.from({ length: 9 }, (_, c) => [index, c]);
        if (type === 'col') return Array.from({ length: 9 }, (_, r) => [r, index]);
        const br = Math.floor(index / 3);
        const bc = index % 3;
        const cells = [];
        for (let r = br * 3; r < br * 3 + 3; r++) {
            for (let c = bc * 3; c < bc * 3 + 3; c++) cells.push([r, c]);
        }
        return cells;
    }

    function randomSudokuTransform() {
        const bands = shuffle([0, 1, 2]);
        const rowsInBand = [shuffle([0, 1, 2]), shuffle([0, 1, 2]), shuffle([0, 1, 2])];
        const stacks = shuffle([0, 1, 2]);
        const colsInStack = [shuffle([0, 1, 2]), shuffle([0, 1, 2]), shuffle([0, 1, 2])];
        const transpose = Math.random() < 0.5;
        return (r, c) => {
            const band = Math.floor(r / 3);
            const stack = Math.floor(c / 3);
            const nr = bands[band] * 3 + rowsInBand[band][r % 3];
            const nc = stacks[stack] * 3 + colsInStack[stack][c % 3];
            return transpose ? [nc, nr] : [nr, nc];
        };
    }

    function randomDigitMap() {
        const permutation = shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]);
        return digit => permutation[digit - 1];
    }

    function genHowToPlay() {
        const solution = generateSolutionFlat();
        const br = rand(3);
        const bc = rand(3);
        const tr = br * 3 + rand(3);
        const tc = bc * 3 + rand(3);
        const digit = solution[tr * 9 + tc];
        const board = emptyBoard();
        for (let r = br * 3; r < br * 3 + 3; r++) {
            for (let c = bc * 3; c < bc * 3 + 3; c++) {
                if (r === tr && c === tc) continue;
                board.values[key(r, c)] = String(solution[r * 9 + c]);
            }
        }
        return {
            board,
            solution: { [key(tr, tc)]: String(digit) },
            prompt: bi(
                `Trong ${boxV(br, bc)} còn thiếu đúng một ô. Hãy chọn ô trống rồi điền số còn thiếu.`,
                `${boxE(br, bc)} has one empty cell left. Select that cell and enter the missing digit.`
            ),
            explain: bi(
                `Chính xác! Các ô còn lại đã có đủ 1–8, nên ${cellV(tr, tc)} phải là số ${digit}.`,
                `Correct! The other cells already contain 1–8, so ${cellE(tr, tc)} must be ${digit}.`
            ),
            hints: [
                bi(
                    `Nhìn vào ${boxV(br, bc)} và tìm ô duy nhất còn trống.`,
                    `Look at ${boxE(br, bc)} and find its only empty cell.`
                ),
                bi(
                    'Đếm các số đã có trong khối — chỉ còn một số từ 1–9 chưa xuất hiện.',
                    'Count the digits already in the box — only one digit from 1–9 is missing.'
                ),
            ],
        };
    }

    function genNakedSingle() {
        const solution = generateSolutionFlat();
        const r = rand(9);
        const c = rand(9);
        const digit = solution[r * 9 + c];
        const board = emptyBoard();
        const positionsByDigit = {};
        for (let col = 0; col < 9; col++) {
            const val = solution[r * 9 + col];
            if (val !== digit && col !== c) {
                positionsByDigit[val] = positionsByDigit[val] || [];
                positionsByDigit[val].push([r, col]);
            }
        }
        for (let row = 0; row < 9; row++) {
            const val = solution[row * 9 + c];
            if (val !== digit && row !== r) {
                positionsByDigit[val] = positionsByDigit[val] || [];
                positionsByDigit[val].push([row, c]);
            }
        }
        const br = Math.floor(r / 3) * 3;
        const bc = Math.floor(c / 3) * 3;
        for (let rr = br; rr < br + 3; rr++) {
            for (let cc = bc; cc < bc + 3; cc++) {
                if (rr === r && cc === c) continue;
                const val = solution[rr * 9 + cc];
                if (val !== digit) {
                    positionsByDigit[val] = positionsByDigit[val] || [];
                    positionsByDigit[val].push([rr, cc]);
                }
            }
        }
        for (let d = 1; d <= 9; d++) {
            if (d === digit) continue;
            const options = positionsByDigit[d] || [];
            if (!options.length) continue;
            const [pr, pc] = pick(options);
            board.values[key(pr, pc)] = String(d);
        }
        setNote(board, r, c, [digit]);
        return {
            board,
            solution: { [key(r, c)]: String(digit) },
            prompt: bi(
                'Có một ô chỉ còn đúng một ứng viên. Hãy chọn ô đó và điền số còn thiếu.',
                'One cell has only one candidate left. Select it and enter the missing digit.'
            ),
            explain: bi(
                `Chính xác! ${cellV(r, c)} chỉ còn ứng viên ${digit} — đó là Naked Single.`,
                `Correct! ${cellE(r, c)} has only candidate ${digit} — a Naked Single.`
            ),
            hints: [
                bi(
                    'Tìm ô trống có ghi chú ứng viên — nó chỉ có đúng một số.',
                    'Look for an empty cell with candidate notes — it has exactly one digit.'
                ),
                bi(
                    'Các số khác đã bị loại khỏi ô này bởi hàng, cột hoặc khối; chỉ còn một số.',
                    'Other digits are eliminated by the cell row, column, or box; only one digit remains.'
                ),
            ],
        };
    }

    function genHiddenSingle() {
        const orientation = pick(['row', 'col']);
        const line = rand(9);
        const targetPos = rand(9);
        const digit = pick([1, 2, 3, 4, 5, 6, 7, 8, 9]);
        const otherDigits = shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9].filter(d => d !== digit));
        const positions = shuffle([0, 1, 2, 3, 4, 5, 6, 7, 8]).filter(p => p !== targetPos);
        const givenPositions = positions.slice(0, 4);
        const notePositions = positions.slice(4, 7);
        const board = emptyBoard();
        const toCoords = pos => (orientation === 'row' ? [line, pos] : [pos, line]);
        givenPositions.forEach((pos, index) => {
            const [r, c] = toCoords(pos);
            board.values[key(r, c)] = String(otherDigits[index]);
        });
        const remaining = otherDigits.slice(4);
        notePositions.forEach(pos => {
            const [r, c] = toCoords(pos);
            setNote(board, r, c, shuffle(remaining).slice(0, 2));
        });
        const [tr, tc] = toCoords(targetPos);
        setNote(board, tr, tc, shuffle([digit, ...shuffle(remaining).slice(0, 2)]));
        const lineVi = lineV(orientation, line);
        const lineEn = lineE(orientation, line);
        return {
            board,
            solution: { [key(tr, tc)]: String(digit) },
            prompt: bi(
                `Trong ${lineVi}, hãy tìm ô duy nhất có thể điền số ${digit} rồi chọn ô đó và điền ${digit}.`,
                `In ${lineEn}, find the only cell where digit ${digit} can go, select it, and enter ${digit}.`
            ),
            explain: bi(
                `Chính xác! ${cellV(tr, tc)} là chỗ duy nhất của số ${digit} trong ${lineVi}.`,
                `Correct! ${cellE(tr, tc)} is the only home for digit ${digit} in ${lineEn}.`
            ),
            hints: [
                bi(
                    `Quét các ghi chú ứng viên trong ${lineVi} và để ý số ${digit}.`,
                    `Scan the candidate notes in ${lineEn} and watch for digit ${digit}.`
                ),
                bi(
                    `Số ${digit} chỉ xuất hiện trong ghi chú của đúng một ô trên ${lineVi}.`,
                    `Digit ${digit} appears in the notes of exactly one cell on ${lineEn}.`
                ),
            ],
        };
    }

    function genCrossHatching() {
        const br = rand(3);
        const bc = rand(3);
        const tr = br * 3 + rand(3);
        const tc = bc * 3 + rand(3);
        const digit = pick([1, 2, 3, 4, 5, 6, 7, 8, 9]);
        const board = emptyBoard();
        const insideRows = [br * 3, br * 3 + 1, br * 3 + 2].filter(r => r !== tr);
        const insideCols = [bc * 3, bc * 3 + 1, bc * 3 + 2].filter(c => c !== tc);
        const outsideRows = shuffle([0, 1, 2, 3, 4, 5, 6, 7, 8].filter(r => Math.floor(r / 3) !== br));
        const outsideCols = shuffle([0, 1, 2, 3, 4, 5, 6, 7, 8].filter(c => Math.floor(c / 3) !== bc));
        insideRows.forEach((r, i) => {
            board.values[key(r, outsideCols[i])] = String(digit);
        });
        insideCols.forEach((c, i) => {
            board.values[key(outsideRows[i], c)] = String(digit);
        });
        return {
            board,
            solution: { [key(tr, tc)]: String(digit) },
            prompt: bi(
                `Trong ${boxV(br, bc)}, hãy tìm ô duy nhất có thể điền số ${digit} rồi chọn ô đó và điền ${digit}.`,
                `In ${boxE(br, bc)}, find the only cell where digit ${digit} can go, select it, and enter ${digit}.`
            ),
            explain: bi(
                `Chính xác! Các số ${digit} đã có loại hết các ô khác trong khối, chỉ còn ${cellV(tr, tc)}.`,
                `Correct! Existing ${digit}s block every other cell in the box, leaving ${cellE(tr, tc)}.`
            ),
            hints: [
                bi(
                    `Nhìn vào ${boxV(br, bc)} và các số ${digit} đã có bên ngoài khối.`,
                    `Look at ${boxE(br, bc)} and the ${digit}s already placed outside it.`
                ),
                bi(
                    'Các số đã có loại dần các hàng và cột của khối — chỉ chừa lại một ô.',
                    'Existing copies block rows and columns of the box — only one cell remains.'
                ),
            ],
        };
    }

    function genPencilMarks() {
        const r = rand(9);
        const c = rand(9);
        const [digit, invalidRow, invalidCol] = shuffle(pickDigits(3));
        const board = emptyBoard();
        let rowCol = rand(9);
        while (rowCol === c) rowCol = rand(9);
        let colRow = rand(9);
        while (colRow === r) colRow = rand(9);
        board.values[key(r, rowCol)] = String(invalidRow);
        board.values[key(colRow, c)] = String(invalidCol);
        setNote(board, r, c, shuffle([digit, invalidRow, invalidCol]));
        return {
            board,
            solution: { [key(r, c)]: String(digit) },
            prompt: bi(
                'Một ô đang ghi chú ứng viên nhưng có ứng viên trùng với số đã có ở hàng hoặc cột. Hãy chọn ô đó, loại ứng viên không hợp lệ và điền ứng viên còn lại.',
                'One cell has candidate notes, but some candidates already appear in its row or column. Select that cell, discard the invalid candidates, and enter the remaining one.'
            ),
            explain: bi(
                `Chính xác! ${cellV(r, c)} không thể là ${invalidRow} (đã có trong hàng) hay ${invalidCol} (đã có trong cột), nên chỉ còn ${digit}.`,
                `Correct! ${cellE(r, c)} cannot be ${invalidRow} (already in its row) or ${invalidCol} (already in its column), so only ${digit} remains.`
            ),
            hints: [
                bi(
                    'Tìm ô có ghi chú ứng viên; kiểm tra từng số xem nó đã xuất hiện trong hàng hoặc cột chưa.',
                    'Find the cell with candidate notes; check whether each digit already appears in its row or column.'
                ),
                bi(
                    `Hai ứng viên bị loại vì trùng hàng/cột; chỉ còn một ứng viên hợp lệ để điền.`,
                    `Two candidates are invalid because they duplicate digits in the row or column; one valid candidate remains.`
                ),
            ],
        };
    }

    function genNakedPair() {
        const type = pick(['row', 'col', 'box']);
        const unitIndex = rand(9);
        const cells = shuffle(pickUnitCells(type, unitIndex));
        const [a, b, c] = shuffle(pickDigits(3));
        const [pair1, pair2, target] = cells.slice(0, 3);
        const board = emptyBoard();
        setNote(board, pair1[0], pair1[1], [a, b]);
        setNote(board, pair2[0], pair2[1], [a, b]);
        setNote(board, target[0], target[1], [a, b, c]);
        const unit = unitName(type, unitIndex);
        return {
            board,
            solution: { [key(target[0], target[1])]: String(c) },
            prompt: bi(
                `Trong ${unit.vi}, hãy dùng Naked Pair để loại ứng viên khỏi ô mục tiêu rồi điền số còn lại vào ô đó.`,
                `In ${unit.en}, use the Naked Pair to eliminate candidates from the target cell, then enter the remaining digit there.`
            ),
            explain: bi(
                `Chính xác! Hai ô ${cellV(pair1[0], pair1[1])} và ${cellV(pair2[0], pair2[1])} giữ cặp {${a},${b}}, nên ${cellV(target[0], target[1])} chỉ còn ${c}.`,
                `Correct! Cells ${cellE(pair1[0], pair1[1])} and ${cellE(pair2[0], pair2[1])} lock the pair {${a},${b}}, leaving only ${c} in ${cellE(target[0], target[1])}.`
            ),
            hints: [
                bi(
                    `Tìm hai ô trong ${unit.vi} chỉ có đúng hai ứng viên giống nhau.`,
                    `Find two cells in ${unit.en} that have exactly the same two candidates.`
                ),
                bi(
                    `Cặp đó khoá hai số lại; ô còn lại chứa thêm một ứng viên thứ ba sẽ thành ứng viên duy nhất còn lại để điền.`,
                    `The pair locks two digits; the other cell with a third candidate is reduced to a single remaining digit.`
                ),
            ],
        };
    }

    function genHiddenPair() {
        const br = rand(3);
        const bc = rand(3);
        const row = br * 3 + rand(3);
        const rowCols = shuffle([bc * 3, bc * 3 + 1, bc * 3 + 2]);
        const pair1 = [row, rowCols[0]];
        const pair2 = [row, rowCols[1]];
        const boxCells = [];
        for (let r = br * 3; r < br * 3 + 3; r++) {
            for (let c = bc * 3; c < bc * 3 + 3; c++) boxCells.push([r, c]);
        }
        const targetCandidates = boxCells.filter(([r, c]) => r !== row && !(r === pair1[0] && c === pair1[1]) && !(r === pair2[0] && c === pair2[1]));
        const target = pick(targetCandidates);
        const [a, b, c, d, e] = shuffle(pickDigits(5));
        const board = emptyBoard();
        setNote(board, pair1[0], pair1[1], [a, b, c]);
        setNote(board, pair2[0], pair2[1], [a, b, d]);
        setNote(board, target[0], target[1], [a, b, e]);
        return {
            board,
            solution: { [key(target[0], target[1])]: String(e) },
            prompt: bi(
                `Dùng Hidden Pair trong hàng ${row + 1} để làm sạch hai ô, rồi dùng Naked Pair trong ${boxV(br, bc)} để loại ứng viên khỏi ô mục tiêu và điền số còn lại.`,
                `Use the Hidden Pair in row ${row + 1} to clean two cells, then the Naked Pair in ${boxE(br, bc)} to eliminate candidates from the target cell and enter the remaining digit.`
            ),
            explain: bi(
                `Chính xác! Hidden Pair trong hàng ${row + 1} làm hai ô thành cặp {${a},${b}}; Naked Pair trong khối loại ${a},${b} khỏi ${cellV(target[0], target[1])}, chỉ còn ${e}.`,
                `Correct! The Hidden Pair in row ${row + 1} turns two cells into the pair {${a},${b}}; the Naked Pair in the box removes ${a},${b} from ${cellE(target[0], target[1])}, leaving only ${e}.`
            ),
            hints: [
                bi(
                    `Trong hàng ${row + 1}, tìm hai chữ số chỉ xuất hiện ở cùng hai ô.`,
                    `In row ${row + 1}, find two digits that appear only in the same two cells.`
                ),
                bi(
                    'Sau khi loại ứng viên thừa khỏi hai ô đó, chúng tạo thành một cặp khoá trong khối; ô mục tiêu là ô khác có chứa hai số của cặp cùng một ứng viên thứ ba.',
                    'After removing extra candidates, those cells form a locked pair in the box; the target is the other cell containing both pair digits plus a third candidate.'
                ),
            ],
        };
    }

    function genNakedTriple() {
        const type = pick(['row', 'col', 'box']);
        const unitIndex = rand(9);
        const cells = shuffle(pickUnitCells(type, unitIndex));
        const [a, b, c, d] = shuffle(pickDigits(4));
        const triple = cells.slice(0, 3);
        const target = cells[3];
        const pairs = [[a, b], [b, c], [a, c]];
        const board = emptyBoard();
        triple.forEach(([r, col], i) => setNote(board, r, col, shuffle(pairs[i])));
        setNote(board, target[0], target[1], [a, b, c, d]);
        const unit = unitName(type, unitIndex);
        return {
            board,
            solution: { [key(target[0], target[1])]: String(d) },
            prompt: bi(
                `Trong ${unit.vi}, hãy dùng Naked Triple để loại ứng viên khỏi ô mục tiêu rồi điền số còn lại.`,
                `In ${unit.en}, use the Naked Triple to eliminate candidates from the target cell, then enter the remaining digit.`
            ),
            explain: bi(
                `Chính xác! Ba ô ${cellV(...triple[0])}, ${cellV(...triple[1])}, ${cellV(...triple[2])} giữ ba số ${a}, ${b}, ${c}, nên ${cellV(target[0], target[1])} chỉ còn ${d}.`,
                `Correct! Cells ${cellE(...triple[0])}, ${cellE(...triple[1])}, and ${cellE(...triple[2])} lock ${a}, ${b}, ${c}, leaving only ${d} in ${cellE(target[0], target[1])}.`
            ),
            hints: [
                bi(
                    `Tìm ba ô trong ${unit.vi} có hợp ứng viên chỉ gồm ba số.`,
                    `Find three cells in ${unit.en} whose combined candidates are exactly three digits.`
                ),
                bi(
                    'Ba ô đó khoá ba số lại; ô mục tiêu chứa cả ba số cộng thêm một ứng viên — hãy điền ứng viên còn lại.',
                    'Those three cells lock three digits; the target contains all three plus one extra candidate — enter the remaining digit.'
                ),
            ],
        };
    }

    function genPointing() {
        const br = rand(3);
        const bc = rand(3);
        const [digit, answerDigit] = shuffle(pickDigits(2));
        const orientation = pick(['row', 'col']);
        const lineInBox = rand(3);
        const board = emptyBoard();
        let pairCells;
        let lineIndex;
        if (orientation === 'row') {
            lineIndex = br * 3 + lineInBox;
            const cols = shuffle([bc * 3, bc * 3 + 1, bc * 3 + 2]).slice(0, 2);
            pairCells = cols.map(c => [lineIndex, c]);
        } else {
            lineIndex = bc * 3 + lineInBox;
            const rows = shuffle([br * 3, br * 3 + 1, br * 3 + 2]).slice(0, 2);
            pairCells = rows.map(r => [r, lineIndex]);
        }
        pairCells.forEach(([r, c]) => setNote(board, r, c, [digit, pickExcluding([digit, answerDigit])]));
        const outsideCells = orientation === 'row'
            ? [0, 1, 2, 3, 4, 5, 6, 7, 8].filter(c => Math.floor(c / 3) !== bc).map(c => [lineIndex, c])
            : [0, 1, 2, 3, 4, 5, 6, 7, 8].filter(r => Math.floor(r / 3) !== br).map(r => [r, lineIndex]);
        const target = pick(outsideCells);
        setNote(board, target[0], target[1], [digit, answerDigit]);
        return {
            board,
            solution: { [key(target[0], target[1])]: String(answerDigit) },
            prompt: bi(
                `Trong ${boxV(br, bc)}, số ${digit} chỉ nằm trên ${lineV(orientation, lineIndex)}. Hãy loại ${digit} khỏi ô mục tiêu trên ${lineV(orientation, lineIndex)} rồi điền số còn lại.`,
                `In ${boxE(br, bc)}, digit ${digit} lies only on ${lineE(orientation, lineIndex)}. Eliminate ${digit} from the target cell on ${lineE(orientation, lineIndex)} and enter the remaining digit.`
            ),
            explain: bi(
                `Chính xác! Ở ${boxV(br, bc)}, ${digit} chỉ nằm trên ${lineV(orientation, lineIndex)}, nên ${cellV(target[0], target[1])} không thể là ${digit} và chỉ còn ${answerDigit}.`,
                `Correct! In ${boxE(br, bc)}, ${digit} lies only on ${lineE(orientation, lineIndex)}, so ${cellE(target[0], target[1])} cannot be ${digit} and must be ${answerDigit}.`
            ),
            hints: [
                bi(
                    `Tìm ${boxV(br, bc)} và xem tất cả ứng viên ${digit} bên trong khối.`,
                    `Find ${boxE(br, bc)} and inspect the ${digit} candidates inside it.`
                ),
                bi(
                    `Các ứng viên ${digit} trong khối cùng nằm trên ${lineV(orientation, lineIndex)}; ô mục tiêu nằm trên ${lineV(orientation, lineIndex)} nhưng ngoài khối.`,
                    `The ${digit} candidates in the box share ${lineE(orientation, lineIndex)}; the target lies on ${lineE(orientation, lineIndex)} outside the box.`
                ),
            ],
        };
    }

    function genClaiming() {
        const orientation = pick(['row', 'col']);
        const line = rand(9);
        const boxIndex = rand(3);
        const [digit, answerDigit] = shuffle(pickDigits(2));
        const board = emptyBoard();
        let pairCells;
        let br;
        let bc;
        if (orientation === 'row') {
            br = Math.floor(line / 3);
            bc = boxIndex;
            const cols = shuffle([boxIndex * 3, boxIndex * 3 + 1, boxIndex * 3 + 2]).slice(0, 2);
            pairCells = cols.map(c => [line, c]);
        } else {
            br = boxIndex;
            bc = Math.floor(line / 3);
            const rows = shuffle([boxIndex * 3, boxIndex * 3 + 1, boxIndex * 3 + 2]).slice(0, 2);
            pairCells = rows.map(r => [r, line]);
        }
        pairCells.forEach(([r, c]) => setNote(board, r, c, [digit, pickExcluding([digit, answerDigit])]));
        const boxCells = pickUnitCells('box', br * 3 + bc);
        const targetCandidates = boxCells.filter(([r, c]) => {
            if (orientation === 'row') return r !== line;
            return c !== line;
        });
        const target = pick(targetCandidates);
        setNote(board, target[0], target[1], [digit, answerDigit]);
        return {
            board,
            solution: { [key(target[0], target[1])]: String(answerDigit) },
            prompt: bi(
                `Trong ${lineV(orientation, line)}, số ${digit} chỉ nằm trong ${boxV(br, bc)}. Hãy loại ${digit} khỏi ô mục tiêu trong khối rồi điền số còn lại.`,
                `In ${lineE(orientation, line)}, digit ${digit} lies only inside ${boxE(br, bc)}. Eliminate ${digit} from the target cell in the box and enter the remaining digit.`
            ),
            explain: bi(
                `Chính xác! Mọi vị trí của ${digit} trong ${lineV(orientation, line)} đều thuộc ${boxV(br, bc)}, nên ${cellV(target[0], target[1])} không thể là ${digit} và chỉ còn ${answerDigit}.`,
                `Correct! Every ${digit} in ${lineE(orientation, line)} lies inside ${boxE(br, bc)}, so ${cellE(target[0], target[1])} cannot be ${digit} and must be ${answerDigit}.`
            ),
            hints: [
                bi(
                    `Nhìn dọc ${lineV(orientation, line)} và tìm tất cả ứng viên ${digit}.`,
                    `Scan along ${lineE(orientation, line)} and find every ${digit} candidate.`
                ),
                bi(
                    `Các ứng viên ${digit} trên ${lineV(orientation, line)} đều nằm trong cùng một khối; ô mục tiêu ở trong khối nhưng ngoài ${lineV(orientation, line)}.`,
                    `The ${digit} candidates on ${lineE(orientation, line)} all sit in one box; the target is in that box but off ${lineE(orientation, line)}.`
                ),
            ],
        };
    }

    function genXWing() {
        const [digit, answerDigit] = shuffle(pickDigits(2));
        const [b1, b2] = shuffle([0, 1, 2]).slice(0, 2);
        const r1 = b1 * 3 + rand(3);
        const r2 = b2 * 3 + rand(3);
        const [s1, s2] = shuffle([0, 1, 2]).slice(0, 2);
        const c1 = s1 * 3 + rand(3);
        const c2 = s2 * 3 + rand(3);
        const corners = [[r1, c1], [r1, c2], [r2, c1], [r2, c2]];
        const board = emptyBoard();
        corners.forEach(([r, c]) => setNote(board, r, c, [digit]));
        const targetCol = pick([c1, c2]);
        const targetRow = pick([0, 1, 2, 3, 4, 5, 6, 7, 8].filter(r => r !== r1 && r !== r2));
        const target = [targetRow, targetCol];
        setNote(board, target[0], target[1], [digit, answerDigit]);
        return {
            board,
            solution: { [key(target[0], target[1])]: String(answerDigit) },
            prompt: bi(
                `Dùng X-Wing của số ${digit} để loại ${digit} khỏi ô mục tiêu rồi điền số còn lại vào ô đó.`,
                `Use the X-Wing of digit ${digit} to eliminate ${digit} from the target cell, then enter the remaining digit there.`
            ),
            explain: bi(
                `Chính xác! Bốn góc ở hàng ${r1 + 1}, ${r2 + 1} và cột ${c1 + 1}, ${c2 + 1} tạo thành X-Wing của ${digit}, nên ${cellV(target[0], target[1])} chỉ còn ${answerDigit}.`,
                `Correct! The four corners in rows ${r1 + 1}, ${r2 + 1} and columns ${c1 + 1}, ${c2 + 1} form the X-Wing of ${digit}, so ${cellE(target[0], target[1])} must be ${answerDigit}.`
            ),
            hints: [
                bi(
                    `Tìm số ${digit} xuất hiện đúng hai lần trong mỗi hàng của hai hàng khác nhau và cùng hai cột.`,
                    `Find digit ${digit} appearing exactly twice in each of two rows, in the same two columns.`
                ),
                bi(
                    `Ô mục tiêu nằm trong một trong hai cột của X-Wing nhưng ngoài hai hàng của nó; hãy loại ${digit} rồi điền số còn lại.`,
                    `The target lies in one X-Wing column but outside its two rows; remove ${digit} and enter the remaining digit.`
                ),
            ],
        };
    }

    function genSwordfish() {
        const [digit, answerDigit] = shuffle(pickDigits(2));
        const rows = [0, 1, 2].map(band => band * 3 + rand(3));
        const cols = shuffle([0, 1, 2].map(stack => stack * 3 + rand(3)));
        const patterns = [
            [[0, 1], [1, 2], [0, 2]],
            [[0, 1, 2], [0, 1], [1, 2]],
            [[0, 1], [0, 1, 2], [0, 2]],
            [[0, 1, 2], [0, 2], [1, 2]],
        ];
        const pattern = shuffle(pick(patterns)).map((rowPattern, i) => rowPattern.map(idx => [rows[i], cols[idx]]));
        const board = emptyBoard();
        const patternCells = pattern.flat();
        patternCells.forEach(([r, c]) => setNote(board, r, c, [digit]));
        const targetCol = pick(cols);
        const targetRow = pick([0, 1, 2, 3, 4, 5, 6, 7, 8].filter(r => !rows.includes(r)));
        const target = [targetRow, targetCol];
        setNote(board, target[0], target[1], [digit, answerDigit]);
        return {
            board,
            solution: { [key(target[0], target[1])]: String(answerDigit) },
            prompt: bi(
                `Dùng Swordfish của số ${digit} để loại ${digit} khỏi ô mục tiêu rồi điền số còn lại.`,
                `Use the Swordfish of digit ${digit} to eliminate ${digit} from the target cell, then enter the remaining digit.`
            ),
            explain: bi(
                `Chính xác! Các ô của số ${digit} trải trên ba hàng ${rows.map(r => r + 1).join(', ')} và ba cột ${cols.map(c => c + 1).sort((a, b) => a - b).join(', ')}; ${cellV(target[0], target[1])} chỉ còn ${answerDigit}.`,
                `Correct! The ${digit} cells span rows ${rows.map(r => r + 1).join(', ')} and columns ${cols.map(c => c + 1).sort((a, b) => a - b).join(', ')}; ${cellE(target[0], target[1])} must be ${answerDigit}.`
            ),
            hints: [
                bi(
                    `Tìm số ${digit} bị giới hạn trong tối đa ba cột trên ba hàng.`,
                    `Look for digit ${digit} confined to at most three columns across three rows.`
                ),
                bi(
                    `Ô mục tiêu nằm trong một cột của Swordfish nhưng ngoài ba hàng của nó; loại ${digit} khỏi ô và điền số còn lại.`,
                    `The target sits in a Swordfish column but outside its three rows; remove ${digit} and enter the remaining digit.`
                ),
            ],
        };
    }

    function genXYWing() {
        const br = rand(3);
        const bc = rand(3);
        const cells = [];
        for (let r = br * 3; r < br * 3 + 3; r++) {
            for (let c = bc * 3; c < bc * 3 + 3; c++) cells.push([r, c]);
        }
        const [pivot, pincer1, pincer2, target] = shuffle(cells).slice(0, 4);
        const [x, y, z, e] = shuffle(pickDigits(4));
        const board = emptyBoard();
        setNote(board, pivot[0], pivot[1], [x, y]);
        setNote(board, pincer1[0], pincer1[1], [x, z]);
        setNote(board, pincer2[0], pincer2[1], [y, z]);
        setNote(board, target[0], target[1], [z, e]);
        return {
            board,
            solution: { [key(target[0], target[1])]: String(e) },
            prompt: bi(
                `Dùng XY-Wing để loại ${z} khỏi ô mục tiêu rồi điền số còn lại vào ô đó.`,
                `Use the XY-Wing to eliminate ${z} from the target cell, then enter the remaining digit there.`
            ),
            explain: bi(
                `Chính xác! Pivot ${cellV(...pivot)} là {${x},${y}}, hai pincer là {${x},${z}} và {${y},${z}}; ${cellV(target[0], target[1])} không thể là ${z} nên phải là ${e}.`,
                `Correct! Pivot ${cellE(...pivot)} is {${x},${y}} with pincers {${x},${z}} and {${y},${z}}; ${cellE(target[0], target[1])} cannot be ${z}, so it must be ${e}.`
            ),
            hints: [
                bi(
                    'Tìm một ô hai ứng viên làm pivot và hai ô hai ứng viên khác cùng khối chia sẻ từng số với pivot.',
                    'Find a two-candidate pivot and two other two-candidate cells in the same box sharing one digit with it.'
                ),
                bi(
                    `Hai pincer đều chứa ${z}; ô mục tiêu cũng chứa ${z} cùng một ứng viên khác — hãy loại ${z} và điền số còn lại.`,
                    `Both pincers contain ${z}; the target also contains ${z} plus another candidate — remove ${z} and enter the remaining digit.`
                ),
            ],
        };
    }

    function genXYZWing() {
        const br = rand(3);
        const bc = rand(3);
        const cells = [];
        for (let r = br * 3; r < br * 3 + 3; r++) {
            for (let c = bc * 3; c < bc * 3 + 3; c++) cells.push([r, c]);
        }
        const [pivot, pincer1, pincer2, target] = shuffle(cells).slice(0, 4);
        const [x, y, z, e] = shuffle(pickDigits(4));
        const board = emptyBoard();
        setNote(board, pivot[0], pivot[1], [x, y, z]);
        setNote(board, pincer1[0], pincer1[1], [x, z]);
        setNote(board, pincer2[0], pincer2[1], [y, z]);
        setNote(board, target[0], target[1], [z, e]);
        return {
            board,
            solution: { [key(target[0], target[1])]: String(e) },
            prompt: bi(
                `Dùng XYZ-Wing để loại ${z} khỏi ô mục tiêu rồi điền số còn lại vào ô đó.`,
                `Use the XYZ-Wing to eliminate ${z} from the target cell, then enter the remaining digit there.`
            ),
            explain: bi(
                `Chính xác! Pivot ${cellV(...pivot)} là {${x},${y},${z}}, hai pincer là {${x},${z}} và {${y},${z}}; ${cellV(target[0], target[1])} không thể là ${z} nên phải là ${e}.`,
                `Correct! Pivot ${cellE(...pivot)} is {${x},${y},${z}} with pincers {${x},${z}} and {${y},${z}}; ${cellE(target[0], target[1])} cannot be ${z}, so it must be ${e}.`
            ),
            hints: [
                bi(
                    'Tìm một ô ba ứng viên và hai ô hai ứng viên cùng khối với nó.',
                    'Find a three-candidate cell and two two-candidate cells in the same box.'
                ),
                bi(
                    `Hai pincer đều chứa ${z}; ô mục tiêu chứa ${z} và một ứng viên khác — loại ${z} rồi điền số còn lại.`,
                    `Both pincers contain ${z}; the target contains ${z} and another candidate — remove ${z} and enter the remaining digit.`
                ),
            ],
        };
    }

    function genSimpleColoring() {
        const transform = randomSudokuTransform();
        const digitMap = randomDigitMap();
        const digit = digitMap(7);
        const extra = shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9].filter(d => d !== digit))[0];
        const baseA = [[1, 1], [0, 3], [5, 7], [8, 2]];
        const baseB = [[1, 5], [0, 7], [5, 2]];
        const target = transform(4, 1);
        const board = emptyBoard();
        baseA.forEach(([r, c]) => {
            const [nr, nc] = transform(r, c);
            setNote(board, nr, nc, [digit]);
        });
        baseB.forEach(([r, c]) => {
            const [nr, nc] = transform(r, c);
            setNote(board, nr, nc, [digit]);
        });
        setNote(board, target[0], target[1], [digit, extra]);
        return {
            board,
            solution: { [key(target[0], target[1])]: String(extra) },
            prompt: bi(
                `Dùng Simple Coloring cho số ${digit} để loại ${digit} khỏi ô mục tiêu rồi điền số còn lại.`,
                `Use Simple Coloring for digit ${digit} to eliminate ${digit} from the target cell, then enter the remaining digit.`
            ),
            explain: bi(
                `Chính xác! ${cellV(target[0], target[1])} nhìn thấy cả hai màu trong chuỗi strong link của ${digit} nên không thể là ${digit}; ô này phải là ${extra}.`,
                `Correct! ${cellE(target[0], target[1])} sees both colours in the strong-link chain of ${digit}, so it cannot be ${digit}; the cell must be ${extra}.`
            ),
            hints: [
                bi(
                    `Nối các cặp ô là hai chỗ duy nhất của số ${digit} trong một hàng, cột hoặc khối.`,
                    `Link pairs of cells that are the only two places for digit ${digit} in a row, column, or box.`
                ),
                bi(
                    `Tô xen kẽ hai màu dọc chuỗi; ô mục tiêu nhìn thấy một ô mỗi màu nên loại ${digit} và điền số còn lại.`,
                    `Alternate two colours along the chain; the target sees one cell of each colour, so remove ${digit} and enter the remaining digit.`
                ),
            ],
        };
    }

    function genUniqueRectangle() {
        const band = rand(3);
        const rows = shuffle([band * 3, band * 3 + 1, band * 3 + 2]).slice(0, 2);
        const [s1, s2] = shuffle([0, 1, 2]).slice(0, 2);
        const c1 = s1 * 3 + rand(3);
        const c2 = s2 * 3 + rand(3);
        const corners = [[rows[0], c1], [rows[0], c2], [rows[1], c1], [rows[1], c2]];
        const [a, b, c] = shuffle(pickDigits(3));
        const target = pick(corners);
        const board = emptyBoard();
        corners.forEach(([r, col]) => {
            if (r === target[0] && col === target[1]) {
                setNote(board, r, col, [a, b, c]);
            } else {
                setNote(board, r, col, [a, b]);
            }
        });
        return {
            board,
            solution: { [key(target[0], target[1])]: String(c) },
            prompt: bi(
                `Dùng Unique Rectangle để loại ${a} và ${b} khỏi góc mục tiêu rồi điền số còn lại vào góc đó.`,
                `Use the Unique Rectangle to eliminate ${a} and ${b} from the target corner, then enter the remaining digit there.`
            ),
            explain: bi(
                `Chính xác! Ba góc kia chỉ còn {${a},${b}}; nếu ${cellV(target[0], target[1])} cũng là ${a} hoặc ${b} sẽ tạo deadly rectangle, nên ô này phải là ${c}.`,
                `Correct! The other three corners hold only {${a},${b}}; if ${cellE(target[0], target[1])} were ${a} or ${b} it would create a deadly rectangle, so it must be ${c}.`
            ),
            hints: [
                bi(
                    'Tìm hình chữ nhật bốn ô cùng hai hàng, hai cột và thuộc đúng hai khối 3×3.',
                    'Find a four-cell rectangle sharing two rows, two columns, and exactly two 3×3 boxes.'
                ),
                bi(
                    `Ba góc chỉ chứa {${a},${b}}; góc còn lại có thêm ứng viên và có thể loại ${a}, ${b} để điền số còn lại.`,
                    `Three corners contain only {${a},${b}}; the remaining corner has an extra candidate and can lose ${a} and ${b}.`
                ),
            ],
        };
    }

    const GENERATORS = {
        'how-to-play': genHowToPlay,
        'naked-single': genNakedSingle,
        'hidden-single': genHiddenSingle,
        'cross-hatching': genCrossHatching,
        'pencil-marks': genPencilMarks,
        'naked-pair': genNakedPair,
        'hidden-pair': genHiddenPair,
        'naked-triple': genNakedTriple,
        'pointing-pair': genPointing,
        'claiming': genClaiming,
        'x-wing': genXWing,
        'swordfish': genSwordfish,
        'xy-wing': genXYWing,
        'xyz-wing': genXYZWing,
        'simple-coloring': genSimpleColoring,
        'unique-rectangle': genUniqueRectangle,
    };

    function generateScenario(lessonId) {
        const generator = GENERATORS[lessonId] || genHowToPlay;
        return generator();
    }

    window.SUDOKU_GYM_GENERATOR = { generateScenario };
})();
