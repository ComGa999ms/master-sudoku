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
        board.notes[key(r, c)] = { digits: digits.join(''), hot: '', elim: '' };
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
            answers: [key(tr, tc)],
            revealValues: { [key(tr, tc)]: String(digit) },
            prompt: bi(
                `Trong ${boxV(br, bc)} còn thiếu đúng một ô. Hãy bấm vào ô trống đó.`,
                `${boxE(br, bc)} has one empty cell left. Click that empty cell.`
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
                    `Các số đã có trong khối là 1–8; số còn thiếu là ${digit}.`,
                    `The digits already present are 1–8; the missing digit is ${digit}.`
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
            if (val !== digit) positionsByDigit[val] = positionsByDigit[val] || [];
            if (val !== digit && col !== c) positionsByDigit[val].push([r, col]);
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
            answers: [key(r, c)],
            prompt: bi(
                'Bấm vào ô chỉ còn duy nhất một ứng viên.',
                'Click the cell with only one candidate left.'
            ),
            explain: bi(
                `Chính xác! ${cellV(r, c)} chỉ còn ứng viên ${digit} — đó là Naked Single.`,
                `Correct! ${cellE(r, c)} has only candidate ${digit} — a Naked Single.`
            ),
            hints: [
                bi(
                    'Tìm một ô trống có ghi chú ứng viên — nó chỉ có đúng một số.',
                    'Look for an empty cell with candidate notes — it has exactly one digit.'
                ),
                bi(
                    `Các số khác đã bị loại khỏi ô này bởi hàng, cột hoặc khối; chỉ còn ${digit}.`,
                    `Other digits are eliminated from this cell by its row, column, or box; only ${digit} remains.`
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
        const remainingDigits = otherDigits.slice(4);
        notePositions.forEach(pos => {
            const [r, c] = toCoords(pos);
            setNote(board, r, c, shuffle(remainingDigits).slice(0, 2));
        });
        const [tr, tc] = toCoords(targetPos);
        setNote(board, tr, tc, shuffle([digit, ...shuffle(remainingDigits).slice(0, 2)]));
        const lineVi = orientation === 'row' ? `hàng ${line + 1}` : `cột ${line + 1}`;
        const lineEn = orientation === 'row' ? `row ${line + 1}` : `column ${line + 1}`;
        return {
            board,
            answers: [key(tr, tc)],
            prompt: bi(
                `Trong ${lineVi}, số ${digit} chỉ có thể nằm ở một ô. Hãy bấm vào ô đó.`,
                `In ${lineEn}, digit ${digit} can go in only one cell. Click that cell.`
            ),
            explain: bi(
                `Chính xác! ${cellV(tr, tc)} là chỗ duy nhất của số ${digit} trong ${lineVi}.`,
                `Correct! ${cellE(tr, tc)} is the only home for digit ${digit} in ${lineEn}.`
            ),
            hints: [
                bi(
                    `Quét từng ứng viên trong ${lineVi} và để ý số ${digit}.`,
                    `Scan the candidates in ${lineEn} and watch for digit ${digit}.`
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
            answers: [key(tr, tc)],
            prompt: bi(
                `Trong ${boxV(br, bc)}, số ${digit} chỉ có thể nằm ở một ô. Hãy bấm vào ô đó.`,
                `In ${boxE(br, bc)}, digit ${digit} can go in only one cell. Click that cell.`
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
                    `Các số ${digit} ở ngoài khối loại hai hàng và hai cột, chỉ chừa lại một ô.`,
                    `The existing ${digit}s outside block two rows and two columns, leaving one cell.`
                ),
            ],
        };
    }

    function genPencilMarks() {
        const r = rand(9);
        const c = rand(9);
        const count = 2 + rand(3);
        const digits = pickDigits(count);
        const board = emptyBoard();
        setNote(board, r, c, digits);
        return {
            board,
            answers: [key(r, c)],
            prompt: bi(
                'Bấm vào ô đang được ghi chú các ứng viên.',
                'Click the cell that is marked with candidate notes.'
            ),
            explain: bi(
                `Chính xác! ${cellV(r, c)} đang có ghi chú các ứng viên ${digits.join(', ')}.`,
                `Correct! ${cellE(r, c)} has candidate notes ${digits.join(', ')}.`
            ),
            hints: [
                bi(
                    'Tìm ô có các chữ số nhỏ được ghi bên trong thay vì một số lớn.',
                    'Find the cell with small digits written inside instead of one large digit.'
                ),
                bi(
                    `Các ứng viên được ghi là ${digits.join(', ')}.`,
                    `The recorded candidates are ${digits.join(', ')}.`
                ),
            ],
        };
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

    function unitName(type, index) {
        if (type === 'row') return bi(`hàng ${index + 1}`, `row ${index + 1}`);
        if (type === 'col') return bi(`cột ${index + 1}`, `column ${index + 1}`);
        const br = Math.floor(index / 3);
        const bc = index % 3;
        return bi(boxV(br, bc), boxE(br, bc));
    }

    function genNakedPair() {
        const type = pick(['row', 'col', 'box']);
        const unitIndex = rand(9);
        const cells = shuffle(pickUnitCells(type, unitIndex));
        const [a, b] = shuffle(pickDigits(2));
        const pair = cells.slice(0, 2);
        const board = emptyBoard();
        pair.forEach(([r, c]) => setNote(board, r, c, shuffle([a, b])));
        const others = cells.slice(2);
        shuffle(others).slice(0, 2).forEach(([r, c]) => {
            const extra = pickExcluding([a, b]);
            setNote(board, r, c, shuffle([a, b, extra]));
        });
        const unit = unitName(type, unitIndex);
        return {
            board,
            answers: pair.map(([r, c]) => key(r, c)),
            prompt: bi(
                `Trong ${unit.vi}, hai ô nào tạo thành Naked Pair {${a},${b}}? Bấm vào một trong hai ô.`,
                `In ${unit.en}, which two cells form a Naked Pair {${a},${b}}? Click either one.`
            ),
            explain: bi(
                `Chính xác! Hai ô ${cellV(...pair[0])} và ${cellV(...pair[1])} chỉ còn {${a},${b}} nên khoá hai số này lại.`,
                `Correct! Cells ${cellE(...pair[0])} and ${cellE(...pair[1])} hold only {${a},${b}}, locking those digits.`
            ),
            hints: [
                bi(
                    `Tìm hai ô trong cùng một đơn vị chỉ có đúng hai ứng viên giống nhau là ${a} và ${b}.`,
                    `Look in one unit for two cells whose only candidates are ${a} and ${b}.`
                ),
                bi(
                    `Các ô khác có thể chứa ${a} hoặc ${b} nhưng còn ứng viên thừa, nên không tạo thành cặp.`,
                    `Other cells may contain ${a} or ${b} but have extra candidates, so they are not the pair.`
                ),
            ],
        };
    }

    function genHiddenPair() {
        const type = pick(['row', 'col', 'box']);
        const unitIndex = rand(9);
        const cells = shuffle(pickUnitCells(type, unitIndex));
        const [a, b] = shuffle(pickDigits(2));
        const pair = cells.slice(0, 2);
        const restDigits = [1, 2, 3, 4, 5, 6, 7, 8, 9].filter(d => d !== a && d !== b);
        const board = emptyBoard();
        pair.forEach(([r, c]) => {
            const extras = shuffle(restDigits).slice(0, 2);
            setNote(board, r, c, shuffle([a, b, ...extras]));
        });
        cells.slice(2, 5).forEach(([r, c]) => {
            setNote(board, r, c, shuffle(restDigits).slice(0, 2 + rand(2)));
        });
        const unit = unitName(type, unitIndex);
        return {
            board,
            answers: pair.map(([r, c]) => key(r, c)),
            prompt: bi(
                `Hai ô nào đang giữ cặp ẩn {${a},${b}} trong ${unit.vi}? Bấm vào một trong hai ô.`,
                `Which two cells hold the hidden pair {${a},${b}} in ${unit.en}? Click either one.`
            ),
            explain: bi(
                `Chính xác! Số ${a} và ${b} chỉ xuất hiện ở ${cellV(...pair[0])} và ${cellV(...pair[1])}, nên các ứng viên khác bị loại.`,
                `Correct! Digits ${a} and ${b} appear only in ${cellE(...pair[0])} and ${cellE(...pair[1])}, so other candidates are removed.`
            ),
            hints: [
                bi(
                    `Kiểm tra xem số ${a} và ${b} có thể đi đâu trong ${unit.vi}.`,
                    `Check where digits ${a} and ${b} can go inside ${unit.en}.`
                ),
                bi(
                    `Cả ${a} và ${b} đều chỉ xuất hiện trong ghi chú của hai ô giống nhau.`,
                    `Both ${a} and ${b} appear in the notes of the same two cells only.`
                ),
            ],
        };
    }

    function genNakedTriple() {
        const type = pick(['row', 'col', 'box']);
        const unitIndex = rand(9);
        const cells = shuffle(pickUnitCells(type, unitIndex));
        const [a, b, c] = shuffle(pickDigits(3));
        const triple = cells.slice(0, 3);
        const pairs = [[a, b], [b, c], [a, c]];
        const board = emptyBoard();
        triple.forEach(([r, col], i) => setNote(board, r, col, shuffle(pairs[i])));
        const others = cells.slice(3);
        shuffle(others).slice(0, 2).forEach(([r, col]) => {
            const extra = pickExcluding([a, b, c]);
            setNote(board, r, col, shuffle([pick([a, b, c]), extra]));
        });
        const unit = unitName(type, unitIndex);
        return {
            board,
            answers: triple.map(([r, col]) => key(r, col)),
            prompt: bi(
                `Ba ô nào tạo thành Naked Triple {${a},${b},${c}} trong ${unit.vi}? Bấm vào một trong ba ô.`,
                `Which three cells form a Naked Triple {${a},${b},${c}} in ${unit.en}? Click any of them.`
            ),
            explain: bi(
                `Chính xác! Ba ô ${cellV(...triple[0])}, ${cellV(...triple[1])}, ${cellV(...triple[2])} chỉ dùng chung ba số ${a}, ${b}, ${c}.`,
                `Correct! Cells ${cellE(...triple[0])}, ${cellE(...triple[1])}, and ${cellE(...triple[2])} share only digits ${a}, ${b}, ${c}.`
            ),
            hints: [
                bi(
                    `Tìm ba ô trong ${unit.vi} mà hợp các ứng viên của chúng chỉ gồm ${a}, ${b}, ${c}.`,
                    `Look in ${unit.en} for three cells whose combined candidates are only ${a}, ${b}, ${c}.`
                ),
                bi(
                    `Các ô được chọn có từng cặp trong ba số này, không có ứng viên nào khác.`,
                    `The chosen cells contain pairs from those three digits and no other candidates.`
                ),
            ],
        };
    }

    function genPointing() {
        const br = rand(3);
        const bc = rand(3);
        const digit = pickDigits(1)[0];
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
        pairCells.forEach(([r, c]) => {
            const extra = pickExcluding([digit]);
            setNote(board, r, c, shuffle([digit, extra]));
        });
        const outsideCells = orientation === 'row'
            ? [0, 1, 2, 3, 4, 5, 6, 7, 8].filter(c => Math.floor(c / 3) !== bc).slice(0, 2).map(c => [lineIndex, c])
            : [0, 1, 2, 3, 4, 5, 6, 7, 8].filter(r => Math.floor(r / 3) !== br).slice(0, 2).map(r => [r, lineIndex]);
        outsideCells.forEach(([r, c]) => {
            const extra = pickExcluding([digit]);
            setNote(board, r, c, shuffle([digit, extra]));
        });
        const lineVi = orientation === 'row' ? `hàng ${lineIndex + 1}` : `cột ${lineIndex + 1}`;
        const lineEn = orientation === 'row' ? `row ${lineIndex + 1}` : `column ${lineIndex + 1}`;
        return {
            board,
            answers: pairCells.map(([r, c]) => key(r, c)),
            prompt: bi(
                `Trong ${boxV(br, bc)}, số ${digit} chỉ nằm trên ${lineVi} ở hai ô nào? Bấm vào một trong hai ô.`,
                `In ${boxE(br, bc)}, digit ${digit} lies on ${lineEn} in two cells. Click either one.`
            ),
            explain: bi(
                `Chính xác! Ở ${boxV(br, bc)}, ${digit} chỉ nằm trên ${lineVi} nên có thể loại ${digit} khỏi phần còn lại của ${lineVi}.`,
                `Correct! In ${boxE(br, bc)}, ${digit} lies only on ${lineEn}, so ${digit} can be removed from the rest of ${lineEn}.`
            ),
            hints: [
                bi(
                    `Tìm ${boxV(br, bc)} và xem các ứng viên ${digit} bên trong nó.`,
                    `Find ${boxE(br, bc)} and inspect the ${digit} candidates inside it.`
                ),
                bi(
                    `Các ứng viên ${digit} trong khối đều nằm trên cùng một ${lineVi}.`,
                    `The ${digit} candidates in the box all sit on the same ${lineEn}.`
                ),
            ],
        };
    }

    function genClaiming() {
        const orientation = pick(['row', 'col']);
        const line = rand(9);
        const boxIndex = rand(3);
        const digit = pickDigits(1)[0];
        const board = emptyBoard();
        let pairCells;
        if (orientation === 'row') {
            const cols = shuffle([boxIndex * 3, boxIndex * 3 + 1, boxIndex * 3 + 2]).slice(0, 2);
            pairCells = cols.map(c => [line, c]);
        } else {
            const rows = shuffle([boxIndex * 3, boxIndex * 3 + 1, boxIndex * 3 + 2]).slice(0, 2);
            pairCells = rows.map(r => [r, line]);
        }
        pairCells.forEach(([r, c]) => {
            const extra = pickExcluding([digit]);
            setNote(board, r, c, shuffle([digit, extra]));
        });
        const lineCells = pickUnitCells(orientation, line).filter(([r, c]) => {
            if (orientation === 'row') return Math.floor(c / 3) !== boxIndex;
            return Math.floor(r / 3) !== boxIndex;
        });
        shuffle(lineCells).slice(0, 2).forEach(([r, c]) => {
            const first = pickExcluding([digit]);
            const second = pickExcluding([digit, first]);
            setNote(board, r, c, shuffle([first, second]));
        });
        const lineVi = orientation === 'row' ? `hàng ${line + 1}` : `cột ${line + 1}`;
        const lineEn = orientation === 'row' ? `row ${line + 1}` : `column ${line + 1}`;
        const br = orientation === 'row' ? Math.floor(line / 3) : boxIndex;
        const bc = orientation === 'row' ? boxIndex : Math.floor(line / 3);
        return {
            board,
            answers: pairCells.map(([r, c]) => key(r, c)),
            prompt: bi(
                `Trong ${lineVi}, số ${digit} bị giữ trong một khối 3×3 ở hai ô nào? Bấm vào một trong hai ô.`,
                `In ${lineEn}, digit ${digit} is confined to one 3×3 box in two cells. Click either one.`
            ),
            explain: bi(
                `Chính xác! Mọi vị trí của ${digit} trong ${lineVi} đều thuộc ${boxV(br, bc)}, nên loại ${digit} khỏi phần còn lại của khối.`,
                `Correct! Every ${digit} in ${lineEn} sits inside ${boxE(br, bc)}, so ${digit} is removed from the rest of the box.`
            ),
            hints: [
                bi(
                    `Nhìn dọc ${lineVi} và tìm tất cả các ứng viên ${digit}.`,
                    `Scan along ${lineEn} and find every ${digit} candidate.`
                ),
                bi(
                    `Tất cả ứng viên ${digit} trên ${lineVi} đều nằm trong cùng một khối 3×3.`,
                    `Every ${digit} candidate on ${lineEn} sits inside the same 3×3 box.`
                ),
            ],
        };
    }

    function genXWing() {
        const digit = pickDigits(1)[0];
        const [b1, b2] = shuffle([0, 1, 2]).slice(0, 2);
        const r1 = b1 * 3 + rand(3);
        const r2 = b2 * 3 + rand(3);
        const [s1, s2] = shuffle([0, 1, 2]).slice(0, 2);
        const c1 = s1 * 3 + rand(3);
        const c2 = s2 * 3 + rand(3);
        const corners = [[r1, c1], [r1, c2], [r2, c1], [r2, c2]];
        const board = emptyBoard();
        corners.forEach(([r, c]) => setNote(board, r, c, [digit]));
        const distractors = [[rand(9), rand(9)], [rand(9), rand(9)]];
        distractors.forEach(([r, c]) => {
            if (corners.some(([cr, cc]) => cr === r && cc === c)) return;
            if (r === r1 || r === r2) return;
            setNote(board, r, c, shuffle([digit, pickExcluding([digit])]));
        });
        return {
            board,
            answers: corners.map(([r, c]) => key(r, c)),
            prompt: bi(
                `Bấm vào một trong bốn góc của X-Wing dành cho số ${digit}.`,
                `Click any of the four corners of the X-Wing for digit ${digit}.`
            ),
            explain: bi(
                `Chính xác! Bốn góc ở hàng ${r1 + 1}, ${r2 + 1} và cột ${c1 + 1}, ${c2 + 1} tạo thành X-Wing của số ${digit}.`,
                `Correct! The four corners in rows ${r1 + 1}, ${r2 + 1} and columns ${c1 + 1}, ${c2 + 1} form the X-Wing of ${digit}.`
            ),
            hints: [
                bi(
                    `Tìm một số xuất hiện đúng hai lần trong mỗi hàng của hai hàng khác nhau, và cùng hai cột.`,
                    `Look for a digit appearing exactly twice in each of two rows, in the same two columns.`
                ),
                bi(
                    `Số cần tìm là ${digit}; bốn góc của nó nằm ở hai hàng và hai cột tạo thành hình chữ nhật.`,
                    `The digit is ${digit}; its four corners sit in two rows and two columns forming a rectangle.`
                ),
            ],
        };
    }

    function genSwordfish() {
        const digit = pickDigits(1)[0];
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
        const distractors = [[rand(9), cols[0]], [rand(9), cols[1]]];
        distractors.forEach(([r, c]) => {
            if (rows.includes(r) || patternCells.some(([pr, pc]) => pr === r && pc === c)) return;
            setNote(board, r, c, shuffle([digit, pickExcluding([digit])]));
        });
        return {
            board,
            answers: patternCells.map(([r, c]) => key(r, c)),
            prompt: bi(
                `Bấm vào một ô bất kỳ thuộc Swordfish của số ${digit}.`,
                `Click any cell that belongs to the Swordfish of digit ${digit}.`
            ),
            explain: bi(
                `Chính xác! Các ô của số ${digit} trải trên ba hàng ${rows.map(r => r + 1).join(', ')} và ba cột ${cols.map(c => c + 1).sort((a, b) => a - b).join(', ')}, tạo thành Swordfish.`,
                `Correct! The ${digit} cells span rows ${rows.map(r => r + 1).join(', ')} and columns ${cols.map(c => c + 1).sort((a, b) => a - b).join(', ')}, forming a Swordfish.`
            ),
            hints: [
                bi(
                    `Tìm một số bị giới hạn trong tối đa ba cột trên ba hàng.`,
                    `Look for a digit confined to at most three columns across three rows.`
                ),
                bi(
                    `Đó là số ${digit}: mỗi hàng có hai hoặc ba vị trí của ${digit} trong cùng ba cột.`,
                    `It is digit ${digit}: each row has two or three spots for ${digit} within the same three columns.`
                ),
            ],
        };
    }

    function peerCells(r, c) {
        const peers = new Set();
        for (let col = 0; col < 9; col++) if (col !== c) peers.add(key(r, col));
        for (let row = 0; row < 9; row++) if (row !== r) peers.add(key(row, c));
        const br = Math.floor(r / 3) * 3;
        const bc = Math.floor(c / 3) * 3;
        for (let rr = br; rr < br + 3; rr++) {
            for (let cc = bc; cc < bc + 3; cc++) {
                if (rr !== r || cc !== c) peers.add(key(rr, cc));
            }
        }
        return Array.from(peers).map(item => item.split(',').map(Number));
    }

    function genXYWing() {
        const pivot = [rand(9), rand(9)];
        const peers = shuffle(peerCells(pivot[0], pivot[1]));
        const pincer1 = peers[0];
        let pincer2 = peers[1];
        for (const candidate of peers.slice(1)) {
            if (candidate[0] === pincer1[0] && candidate[1] === pincer1[1]) continue;
            pincer2 = candidate;
            break;
        }
        const [x, y, z] = shuffle(pickDigits(3));
        const board = emptyBoard();
        setNote(board, pivot[0], pivot[1], [x, y]);
        setNote(board, pincer1[0], pincer1[1], [x, z]);
        setNote(board, pincer2[0], pincer2[1], [y, z]);
        return {
            board,
            answers: [key(pivot[0], pivot[1])],
            prompt: bi(
                `Bấm vào ô pivot {${x},${y}} của XY-Wing.`,
                `Click the pivot cell {${x},${y}} of the XY-Wing.`
            ),
            explain: bi(
                `Chính xác! Ô pivot ${cellV(...pivot)} nối với hai pincer {${x},${z}} và {${y},${z}}.`,
                `Correct! Pivot ${cellE(...pivot)} links the two pincers {${x},${z}} and {${y},${z}}.`
            ),
            hints: [
                bi(
                    `Tìm một ô có đúng hai ứng viên và nhìn thấy hai ô hai ứng viên khác chia sẻ từng số với nó.`,
                    `Find a two-candidate cell that sees two other bivalue cells sharing one candidate each with it.`
                ),
                bi(
                    `Ô pivot cần tìm có ứng viên {${x},${y}}; hai ô cánh có {${x},${z}} và {${y},${z}}.`,
                    `The pivot has candidates {${x},${y}}; the pincers have {${x},${z}} and {${y},${z}}.`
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
        const chosen = shuffle(cells);
        const [pivot, pincer1, pincer2] = chosen.slice(0, 3);
        const [x, y, z] = shuffle(pickDigits(3));
        const board = emptyBoard();
        setNote(board, pivot[0], pivot[1], [x, y, z]);
        setNote(board, pincer1[0], pincer1[1], [x, z]);
        setNote(board, pincer2[0], pincer2[1], [y, z]);
        chosen.slice(3, 5).forEach(([r, c]) => {
            const extra = pickExcluding([z]);
            setNote(board, r, c, shuffle([z, extra]));
        });
        return {
            board,
            answers: [key(pivot[0], pivot[1])],
            prompt: bi(
                `Bấm vào ô pivot {${x},${y},${z}} của XYZ-Wing.`,
                `Click the pivot cell {${x},${y},${z}} of the XYZ-Wing.`
            ),
            explain: bi(
                `Chính xác! Pivot ${cellV(...pivot)} có ba ứng viên {${x},${y},${z}}, còn hai pincer là {${x},${z}} và {${y},${z}}.`,
                `Correct! Pivot ${cellE(...pivot)} has three candidates {${x},${y},${z}}, with pincers {${x},${z}} and {${y},${z}}.`
            ),
            hints: [
                bi(
                    `Tìm một ô có ba ứng viên và hai ô hai ứng viên cùng đơn vị với nó.`,
                    `Find a three-candidate cell and two two-candidate cells in units with it.`
                ),
                bi(
                    `Pivot cần tìm có {${x},${y},${z}}; hai pincer lần lượt có {${x},${z}} và {${y},${z}}.`,
                    `The pivot holds {${x},${y},${z}}; the pincers hold {${x},${z}} and {${y},${z}}.`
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
        setNote(board, target[0], target[1], shuffle([digit, extra]));
        return {
            board,
            answers: [key(target[0], target[1])],
            prompt: bi(
                `Các ô ứng viên của số ${digit} tạo thành chuỗi strong link. Bấm vào ô có thể loại ${digit} vì nó nhìn thấy cả hai màu.`,
                `The candidate cells for digit ${digit} form a strong-link chain. Click the cell that can eliminate ${digit} because it sees both colours.`
            ),
            explain: bi(
                `Chính xác! ${cellV(target[0], target[1])} nhìn thấy một ô của mỗi màu trong chuỗi strong link nên không thể là ${digit}.`,
                `Correct! ${cellE(target[0], target[1])} sees one cell of each colour in the strong-link chain, so it cannot be ${digit}.`
            ),
            hints: [
                bi(
                    `Nối các cặp ô là hai chỗ duy nhất của số ${digit} trong một hàng, cột hoặc khối.`,
                    `Link pairs of cells that are the only two places for digit ${digit} in a row, column, or box.`
                ),
                bi(
                    `Tô xen kẽ hai màu dọc chuỗi; ô cần tìm nhìn thấy cả một ô mỗi màu.`,
                    `Alternate two colours along the chain; the target sees one cell of each colour.`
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
        const [a, b, c, d] = shuffle(pickDigits(4));
        const extraCorner = pick(corners);
        const board = emptyBoard();
        corners.forEach(([r, col]) => {
            if (r === extraCorner[0] && col === extraCorner[1]) {
                setNote(board, r, col, shuffle([a, b, c, d]));
            } else {
                setNote(board, r, col, shuffle([a, b]));
            }
        });
        return {
            board,
            answers: [key(extraCorner[0], extraCorner[1])],
            prompt: bi(
                `Bấm vào góc thứ tư của Unique Rectangle — nơi có thể loại ${a} và ${b}.`,
                `Click the fourth corner of the Unique Rectangle — where ${a} and ${b} can be removed.`
            ),
            explain: bi(
                `Chính xác! Ba góc kia chỉ còn {${a},${b}}; nếu ${cellV(extraCorner[0], extraCorner[1])} cũng là ${a} hoặc ${b} sẽ tạo deadly rectangle.`,
                `Correct! The other three corners hold only {${a},${b}}; if ${cellE(extraCorner[0], extraCorner[1])} were ${a} or ${b}, it would create a deadly rectangle.`
            ),
            hints: [
                bi(
                    `Tìm hình chữ nhật bốn ô cùng hai hàng, hai cột và thuộc đúng hai khối 3×3.`,
                    `Find a four-cell rectangle sharing two rows, two columns, and exactly two 3×3 boxes.`
                ),
                bi(
                    `Ba góc chỉ chứa {${a},${b}}; góc còn lại có thêm ứng viên và có thể loại ${a}, ${b}.`,
                    `Three corners contain only {${a},${b}}; the remaining corner has extra candidates and can lose ${a} and ${b}.`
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
