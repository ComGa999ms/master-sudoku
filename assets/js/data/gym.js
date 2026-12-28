(() => {
    'use strict';

    const n = (digits, hot = '', elim = '') => ({ digits, hot, elim });

    const GYM_TRICKS = [
        {
            id: 'how-to-play',
            level: 'basic',
            title: 'How to Play',
            subtitle: {
                vi: 'Luật chơi, thao tác và những bước đầu tiên',
                en: 'Rules, controls, and first steps',
            },
            howHeading: 'Goal',
            how: {
                vi: 'Điền các chữ số 1–9 vào bảng 9×9 sao cho mỗi hàng, mỗi cột và mỗi ô 3×3 chứa đủ các số từ 1 đến 9, không lặp lại. Một đề hợp lệ chỉ có duy nhất một lời giải.',
                en: 'Fill the 9×9 grid with digits 1–9 so that every row, every column, and every 3×3 box contains all digits from 1 to 9 without repetition. A proper puzzle has exactly one solution.',
            },
            stepsHeading: 'Rules',
            steps: {
                vi: [
                    'Mỗi hàng ngang chứa đủ 9 số từ 1 đến 9, không trùng nhau.',
                    'Mỗi cột dọc chứa đủ 9 số từ 1 đến 9, không trùng nhau.',
                    'Mỗi ô vuông 3×3 chứa đủ 9 số từ 1 đến 9, không trùng nhau.',
                    'Số màu xanh đen là manh mối cho sẵn (không sửa được); số màu xanh là bạn điền.',
                ],
                en: [
                    'Every row contains the digits 1–9 with no repetition.',
                    'Every column contains the digits 1–9 with no repetition.',
                    'Every 3×3 box contains the digits 1–9 with no repetition.',
                    'Dark blue digits are given clues (locked); brighter blue digits are your entries.',
                ],
            },
            notesHeading: 'Controls',
            notes: {
                vi: [
                    'Bấm một ô rồi bấm số (hoặc phím 1–9) để điền; Backspace/Delete để xoá.',
                    'Phím N bật/tắt ghi chú (Notes); mũi tên di chuyển ô; Ctrl+Z hoàn tác; P tạm dừng.',
                    'Sai quá 3 lần sẽ thua; dùng Hint khi bí, hoặc theo dõi tiến độ và thời gian ở thanh trên.',
                    'Bắt đầu từ Easy rồi tăng dần: Medium, Hard, Expert, Master, Insane.',
                ],
                en: [
                    'Tap a cell then tap a number (or press 1–9) to fill it; Backspace/Delete erases.',
                    'Press N to toggle Notes; arrow keys move the selection; Ctrl+Z undoes; P pauses.',
                    'Three wrong entries end the round; use Hint when stuck and watch progress and time above.',
                    'Start with Easy and climb gradually: Medium, Hard, Expert, Master, Insane.',
                ],
            },
        },
        {
            id: 'naked-single',
            level: 'basic',
            title: 'Naked Single',
            subtitle: {
                vi: 'Ứng viên duy nhất còn lại trong một ô',
                en: 'The only candidate left in a cell',
            },
            how: {
                vi: 'Nếu sau khi loại các số đã xuất hiện trong hàng, cột và ô 3×3, một ô chỉ còn đúng một ứng viên thì ô đó bắt buộc phải điền số đó. Đây là bước cơ bản nhất; sau mỗi lần điền, hãy quét lại toàn bảng.',
                en: 'When eliminating digits already present in the cell row, column, and 3×3 box leaves exactly one candidate, that digit must go in the cell. This is the most basic step; rescan the board after every placement.',
            },
            steps: {
                vi: [
                    'Chọn một ô trống và xem hàng, cột, ô 3×3 chứa nó.',
                    'Gạch các số 1–9 đã có trong các đơn vị đó.',
                    'Nếu chỉ còn một số chưa bị gạch, điền ngay số đó.',
                ],
                en: [
                    'Pick an empty cell and inspect its row, column, and 3×3 box.',
                    'Cross out digits 1–9 that already appear in those units.',
                    'If only one digit remains, place it immediately.',
                ],
            },
            notes: {
                vi: [
                    'Tần suất: rất thường gặp ở mọi mức độ, đặc biệt khi mở màn.',
                    'Đừng nhầm với Hidden Single: Naked Single nhìn từ ô, Hidden Single nhìn từ chữ số.',
                    'Khi bật Notes, ứng viên duy nhất sẽ tự lộ ra; luôn kiểm tra lại sau khi điền số mới.',
                ],
                en: [
                    'Frequency: very common at every level, especially when starting.',
                    'Do not confuse it with Hidden Single: Naked Single is cell-first, Hidden Single is digit-first.',
                    'With Notes enabled the last candidate becomes obvious; always rescan after placing a digit.',
                ],
            },
            diagram: {
                values: {},
                notes: { '4,4': n('7', '7') },
                hot: ['4,4'],
                tint: ['3,3', '3,4', '3,5', '4,3', '4,5', '5,3', '5,4', '5,5'],
                caption: {
                    vi: 'Ô giữa chỉ còn ứng viên 7 — điền 7 vào ô này.',
                    en: 'The center cell has only candidate 7 — place 7 there.',
                },
            },
        },
        {
            id: 'hidden-single',
            level: 'basic',
            title: 'Hidden Single',
            subtitle: {
                vi: 'Một chữ số chỉ có một chỗ trong đơn vị',
                en: 'A digit has only one home in a unit',
            },
            how: {
                vi: 'Trong một hàng, cột hoặc ô 3×3, nếu một chữ số chỉ còn đúng một ô có thể đặt (dù ô đó còn nhiều ứng viên khác) thì chữ số ấy chắc chắn nằm ở ô đó.',
                en: 'In a row, column, or 3×3 box, if a digit can go in only one cell (even when that cell still has other candidates), the digit must occupy that cell.',
            },
            steps: {
                vi: [
                    'Quét từng chữ số 1–9 trong một hàng, cột hoặc ô 3×3.',
                    'Tìm chữ số chỉ xuất hiện ở một ô ứng viên duy nhất.',
                    'Điền chữ số đó; mọi ứng viên khác trong ô bị loại.',
                ],
                en: [
                    'Scan digits 1–9 inside a row, column, or 3×3 box.',
                    'Find a digit that appears in only one candidate cell.',
                    'Place that digit; every other candidate in the cell is removed.',
                ],
            },
            notes: {
                vi: [
                    'Tần suất: rất cao, là kỹ thuật “cơm hàng ngày” của Sudoku.',
                    'Hãy quét theo cả ba hướng: hàng, cột và ô vuông.',
                    'Khi bí, đổi góc nhìn từ “ô này điền gì?” sang “số này đi đâu?”.',
                ],
                en: [
                    'Frequency: very high, the daily bread of Sudoku solving.',
                    'Scan all three unit types: rows, columns, and boxes.',
                    'When stuck, switch from asking “what goes in this cell?” to “where can this digit go?”.',
                ],
            },
            diagram: {
                values: { '4,0': '4', '4,7': '6', '4,8': '9' },
                notes: {
                    '4,1': n('258'),
                    '4,2': n('35'),
                    '4,3': n('135'),
                    '4,4': n('125'),
                    '4,5': n('128'),
                    '4,6': n('147', '7'),
                },
                hot: ['4,6'],
                tint: ['4,1', '4,2', '4,3', '4,4', '4,5'],
                caption: {
                    vi: 'Trong hàng thứ 5, số 7 chỉ có thể nằm ở cột 7 — Hidden Single.',
                    en: 'In row 5, digit 7 can only go in column 7 — a Hidden Single.',
                },
            },
        },
        {
            id: 'cross-hatching',
            level: 'basic',
            title: 'Cross-Hatching',
            subtitle: {
                vi: 'Quét số theo hàng, cột và ô 3×3',
                en: 'Scanning digits across rows, columns, and boxes',
            },
            how: {
                vi: 'Với một chữ số, dùng các số đã có trong hàng và cột để loại dần các ô trong một ô 3×3. Nếu chỉ còn một ô thì đó là chỗ của số đó. Kỹ thuật này giúp mở màn rất nhanh mà chưa cần Notes.',
                en: 'For a chosen digit, use existing copies in rows and columns to eliminate cells inside a 3×3 box. If one cell remains, it must hold the digit. This opens puzzles quickly without pencil marks.',
            },
            steps: {
                vi: [
                    'Chọn một chữ số chưa xuất hiện nhiều trong một ô 3×3.',
                    'Kéo dài các hàng/cột đã có chữ số đó để gạch các ô bị chặn.',
                    'Ô còn lại trong 3×3 (hoặc trong hàng/cột) chính là đích.',
                ],
                en: [
                    'Pick a digit that is missing from a 3×3 box.',
                    'Extend rows and columns that already contain the digit to block cells.',
                    'The remaining cell in the box (or line) is the target.',
                ],
            },
            notes: {
                vi: [
                    'Tần suất: nền tảng của mọi ván Easy và Medium.',
                    'Làm chủ cross-hatch theo từng ô vuông sẽ nhanh hơn quét từng ô.',
                    'Nếu bị kẹt với một chữ số, thử chữ số khác thay vì cố ép.',
                ],
                en: [
                    'Frequency: the foundation of every Easy and Medium puzzle.',
                    'Cross-hatching box by box is faster than checking cell by cell.',
                    'If one digit is stuck, switch to another digit instead of forcing it.',
                ],
            },
            diagram: {
                values: { '0,8': '7', '2,0': '7', '6,3': '7', '5,5': '7' },
                notes: { '1,4': n('7', '7') },
                hot: ['1,4'],
                warm: ['0,8', '2,0', '6,3', '5,5'],
                tint: ['0,3', '0,4', '0,5', '1,3', '1,5', '2,3', '2,4', '2,5'],
                caption: {
                    vi: 'Các số 7 đã có (màu cam) loại hàng 1, hàng 3, cột 4 và cột 6; ô duy nhất còn lại trong khối trên-giữa là (hàng 2, cột 5).',
                    en: 'Existing 7s (amber) block row 1, row 3, column 4, and column 6; the only cell left in the top-middle box is (row 2, column 5).',
                },
            },
        },
        {
            id: 'pencil-marks',
            level: 'basic',
            title: 'Pencil Marks',
            subtitle: {
                vi: 'Ghi chú ứng viên và vệ sinh ứng viên',
                en: 'Candidate notes and keeping them clean',
            },
            how: {
                vi: 'Khi không còn Single, hãy ghi các ứng viên còn lại của từng ô bằng Notes. Ghi chú giúp nhìn thấy Pair, Triple, X-Wing; điều quan trọng là phải cập nhật và xoá ứng viên mỗi khi điền số hoặc loại số.',
                en: 'When no Single remains, write remaining candidates into cells using Notes. Pencil marks reveal Pairs, Triples, and X-Wings; keeping them clean after every placement or elimination is essential.',
            },
            steps: {
                vi: [
                    'Bật Notes (phím N) rồi bấm các số có thể điền vào ô.',
                    'Sau mỗi số đúng, xoá ứng viên đó khỏi hàng, cột, ô 3×3 liên quan.',
                    'Ô nào chỉ còn 1 ứng viên thì quay lại Naked Single; đừng để notes bẩn.',
                ],
                en: [
                    'Turn on Notes (key N) and mark which digits can still go in a cell.',
                    'After each correct placement, remove that candidate from its row, column, and box.',
                    'If a cell has one candidate left, go back to Naked Single; do not keep dirty notes.',
                ],
            },
            notes: {
                vi: [
                    'Tần suất: cần cho mọi kỹ thuật từ Intermediate trở lên.',
                    'Notes bẩn (quên xoá ứng viên) là nguyên nhân phổ biến nhất khiến Pair hoặc X-Wing bị nhìn sai.',
                    'Không cần ghi hết mọi ô ngay từ đầu; chỉ ghi khi thật sự cần.',
                    'Trong game này, điền đúng một số sẽ tự động xoá ứng viên của số đó ở các ô liên quan.',
                ],
                en: [
                    'Frequency: essential for every Intermediate technique and beyond.',
                    'Dirty notes (forgotten eliminations) are the most common reason Pairs or X-Wings look wrong.',
                    'You do not need to note every cell immediately; mark only when needed.',
                    'In this game, a correct entry automatically removes that candidate from peer cells.',
                ],
            },
            diagram: {
                values: {},
                notes: { '4,4': n('1469') },
                hot: ['4,4'],
                caption: {
                    vi: 'Một ô có thể có nhiều ứng viên; hãy ghi chúng bằng Notes thay vì đoán.',
                    en: 'A cell can have many candidates; record them with Notes instead of guessing.',
                },
            },
        },
        {
            id: 'naked-pair',
            level: 'intermediate',
            title: 'Naked Pair',
            subtitle: {
                vi: 'Hai ô, cùng đúng hai ứng viên',
                en: 'Two cells sharing exactly two candidates',
            },
            how: {
                vi: 'Nếu hai ô trong cùng một hàng, cột hoặc ô 3×3 đều chỉ còn đúng hai ứng viên giống nhau (ví dụ {3,8}) thì hai số đó bị khoá vào hai ô này; loại 3 và 8 khỏi mọi ô khác trong cùng đơn vị.',
                en: 'If two cells in the same row, column, or 3×3 box each have exactly the same two candidates (for example {3,8}), those digits are locked into the two cells; remove 3 and 8 from every other cell in that unit.',
            },
            steps: {
                vi: [
                    'Tìm hai ô cùng đơn vị có tập ứng viên giống hệt nhau và chỉ có 2 số.',
                    'Xác nhận không còn ứng viên nào khác trong hai ô đó.',
                    'Gạch hai số này khỏi các ô còn lại của hàng, cột hoặc ô vuông.',
                ],
                en: [
                    'Find two cells in one unit with identical 2-candidate sets.',
                    'Confirm neither cell has any extra candidate.',
                    'Eliminate both digits from all other cells in that unit.',
                ],
            },
            notes: {
                vi: [
                    'Tần suất: cao trong Medium–Hard; mạnh nhất khi hai ô cùng hàng/cột và cùng ô vuông.',
                    'Phải đúng hai ô và đúng hai số; nếu ba ô dùng hai số thì đó là cấu trúc khác (hoặc notes sai).',
                    'Sau khi loại ứng viên, quét lại Singles ngay.',
                ],
                en: [
                    'Frequency: high in Medium–Hard; strongest when both cells share a line and a box.',
                    'It must be exactly two cells and two digits; three cells using two digits is a different (or a broken) pattern.',
                    'After eliminating candidates, scan for Singles again immediately.',
                ],
            },
            diagram: {
                values: { '4,0': '2', '4,4': '5', '4,8': '9' },
                notes: {
                    '4,1': n('38', '38'),
                    '4,5': n('38', '38'),
                    '4,2': n('368', '', '38'),
                    '4,7': n('138', '', '38'),
                },
                hot: ['4,1', '4,5'],
                tint: ['4,2', '4,3', '4,4', '4,6', '4,7'],
                caption: {
                    vi: 'Hai ô (5,2) và (5,6) chỉ còn {3,8} (màu xanh); loại 3 và 8 khỏi các ô khác trong hàng 5 (gạch đỏ).',
                    en: 'Cells (5,2) and (5,6) hold only {3,8} (blue); remove 3 and 8 from other cells in row 5 (red strikethrough).',
                },
            },
        },
        {
            id: 'hidden-pair',
            level: 'intermediate',
            title: 'Hidden Pair',
            subtitle: {
                vi: 'Hai chữ số chỉ nằm trong hai ô',
                en: 'Two digits confined to two cells',
            },
            how: {
                vi: 'Hai chữ số chỉ có thể xuất hiện ở đúng hai ô trong một hàng, cột hoặc ô 3×3, dù hai ô đó còn chứa các ứng viên khác. Khi đó hai chữ số này chiếm hai ô đó; loại mọi ứng viên khác khỏi hai ô.',
                en: 'Two digits can appear only in the same two cells of a row, column, or 3×3 box, even though those cells contain extra candidates. The two digits claim those cells; remove all other candidates from them.',
            },
            steps: {
                vi: [
                    'Trong một đơn vị, tìm hai chữ số chỉ xuất hiện ở đúng hai ô.',
                    'Hai ô đó phải chứa cả hai chữ số mục tiêu trong Notes.',
                    'Loại các ứng viên khác khỏi hai ô này.',
                ],
                en: [
                    'In one unit, find two digits that appear in exactly two cells.',
                    'Those cells must contain both target digits in Notes.',
                    'Remove all other candidates from the two cells.',
                ],
            },
            notes: {
                vi: [
                    'Tần suất: trung bình, hay xuất hiện sau khi dùng Naked Pair/Triple.',
                    'Khác Naked Pair: bạn nhìn từ chữ số (2 số chỉ vào 2 ô), không phải từ ô.',
                    'Cẩn thận đếm thiếu ứng viên của hai số mục tiêu; chúng không được có chỗ nào khác trong đơn vị.',
                ],
                en: [
                    'Frequency: medium; often appears after trying Naked Pair/Triple.',
                    'Unlike Naked Pair, you look digit-first (two digits fit only in two cells).',
                    'Make sure the target digits have no other home in the unit.',
                ],
            },
            diagram: {
                values: { '4,0': '8', '4,7': '9' },
                notes: {
                    '4,1': n('1247', '47', '12'),
                    '4,6': n('347', '47', '3'),
                    '4,2': n('1235'),
                    '4,3': n('235'),
                    '4,4': n('136'),
                    '4,5': n('156'),
                    '4,8': n('35'),
                },
                hot: ['4,1', '4,6'],
                tint: ['4,2', '4,3', '4,4', '4,5', '4,8'],
                caption: {
                    vi: 'Số 4 và 7 chỉ xuất hiện ở hai ô (5,2) và (5,7) trong hàng 5; loại ứng viên khác khỏi hai ô này (gạch đỏ).',
                    en: 'Digits 4 and 7 appear only in cells (5,2) and (5,7) of row 5; remove other candidates from those two cells (red).',
                },
            },
        },
        {
            id: 'naked-triple',
            level: 'intermediate',
            title: 'Naked Triple',
            subtitle: {
                vi: 'Ba ô dùng chung đúng ba ứng viên',
                en: 'Three cells sharing only three candidates',
            },
            how: {
                vi: 'Ba ô trong cùng một đơn vị có tổng cộng đúng ba ứng viên khác nhau (mỗi ô có thể chứa 2–3 số). Ba số này bị khoá vào ba ô; loại chúng khỏi các ô còn lại trong đơn vị.',
                en: 'Three cells in one unit together contain exactly three distinct candidates (each cell may hold 2–3 digits). Those three digits are locked into the three cells; remove them from the rest of the unit.',
            },
            steps: {
                vi: [
                    'Tìm ba ô trong một hàng, cột hoặc ô 3×3 có hợp ứng viên đúng bằng 3 số.',
                    'Không yêu cầu cả ba ô có đủ 3 số — chỉ cần hợp của chúng là 3 số.',
                    'Loại ba số này khỏi các ô còn lại trong đơn vị.',
                ],
                en: [
                    'Find three cells in a unit whose combined candidates equal exactly three digits.',
                    'Cells do not need all three digits; only the union must be three digits.',
                    'Eliminate those three digits from the rest of the unit.',
                ],
            },
            notes: {
                vi: [
                    'Tần suất: hay gặp ở Hard; thường có dạng {X,Y}, {Y,Z}, {X,Z} hoặc các ô có 3 ứng viên.',
                    'Nếu hai ô chỉ dùng hai số, đó là Naked Pair trước.',
                    'Cẩn thận notes thừa: chỉ cần một ứng viên lạ lọt vào là mẫu Triple mất hiệu lực.',
                ],
                en: [
                    'Frequency: common in Hard puzzles; often appears as {X,Y}, {Y,Z}, {X,Z} or three 3-candidate cells.',
                    'If two cells use only two digits, treat it as a Naked Pair first.',
                    'Watch for stray candidates: one extra candidate breaks the Triple.',
                ],
            },
            diagram: {
                values: { '4,0': '1', '4,7': '4' },
                notes: {
                    '4,2': n('25', '25'),
                    '4,4': n('59', '59'),
                    '4,6': n('29', '29'),
                    '4,1': n('2368', '', '2'),
                    '4,3': n('237', '', '2'),
                    '4,5': n('679', '', '9'),
                    '4,8': n('358', '', '5'),
                },
                hot: ['4,2', '4,4', '4,6'],
                tint: ['4,1', '4,3', '4,5', '4,8'],
                caption: {
                    vi: 'Ba ô (5,3), (5,5), (5,7) chỉ dùng ba số 2, 5, 9 (màu xanh); loại 2, 5, 9 khỏi các ô khác trong hàng 5 (gạch đỏ).',
                    en: 'Cells (5,3), (5,5), and (5,7) use only digits 2, 5, 9 (blue); remove 2, 5, 9 from other cells in row 5 (red).',
                },
            },
        },
        {
            id: 'pointing-pair',
            level: 'intermediate',
            title: 'Pointing Pair & Triple',
            subtitle: {
                vi: 'Ô vuông “chĩa” một số ra hàng hoặc cột',
                en: 'A box points a digit along a line',
            },
            how: {
                vi: 'Trong một ô 3×3, nếu mọi vị trí có thể điền của một chữ số đều nằm trên cùng một hàng hoặc cùng một cột thì chữ số đó bị chĩa ra ngoài ô: loại nó khỏi các ô còn lại của hàng/cột đó bên ngoài ô vuông.',
                en: 'Inside a 3×3 box, if every possible cell for a digit lies on a single row or column, the digit points out of the box: remove it from other cells on that row or column outside the box.',
            },
            steps: {
                vi: [
                    'Chọn một ô 3×3 và một chữ số chưa được điền.',
                    'Nếu mọi ứng viên của chữ số đó trong ô chỉ nằm trên một hàng (hoặc một cột), ghi nhớ hàng/cột đó.',
                    'Loại chữ số đó khỏi các ô khác trên hàng/cột đó nhưng nằm ngoài ô 3×3.',
                ],
                en: [
                    'Pick a 3×3 box and a digit that is not placed yet.',
                    'If all candidates for that digit in the box lie on one row or one column, note that line.',
                    'Remove the digit from other cells on that line outside the box.',
                ],
            },
            notes: {
                vi: [
                    'Tần suất: cao trong Medium–Hard, thường là bước đột phá sau khi hết Singles.',
                    'Hai ô là Pointing Pair, ba ô là Pointing Triple — cùng nguyên lý.',
                    'Nếu chữ số còn một ứng viên khác trong ô vuông nằm khác hàng/cột thì không áp dụng được.',
                    'Đây là Locked Candidates Type 1, cùng họ với Claiming (Box-Line Reduction).',
                ],
                en: [
                    'Frequency: high in Medium–Hard; often the breakthrough after Singles run out.',
                    'Two cells make a Pointing Pair, three cells a Pointing Triple — same idea.',
                    'If the digit has another candidate in the box on a different line, the pattern does not apply.',
                    'This is Locked Candidates Type 1, sibling of Claiming (Box-Line Reduction).',
                ],
            },
            diagram: {
                values: {},
                notes: {
                    '1,0': n('36', '6'),
                    '1,2': n('46', '6'),
                    '1,4': n('267', '', '6'),
                    '1,7': n('368', '', '6'),
                },
                hot: ['1,0', '1,2'],
                tint: ['0,0', '0,1', '0,2', '1,1', '2,0', '2,1', '2,2'],
                caption: {
                    vi: 'Trong khối trên-trái, số 6 chỉ nằm ở hàng 2 (hai ô màu xanh); loại 6 khỏi phần còn lại của hàng 2 (gạch đỏ).',
                    en: 'In the top-left box, digit 6 lies only in row 2 (blue cells); remove 6 from the rest of row 2 (red strikethrough).',
                },
            },
        },
        {
            id: 'claiming',
            level: 'intermediate',
            title: 'Box-Line Reduction',
            subtitle: {
                vi: 'Claiming — hàng/cột giữ số trong một ô vuông',
                en: 'Claiming — a line keeps a digit inside one box',
            },
            how: {
                vi: 'Ngược lại với Pointing: nếu trong một hàng hoặc cột, mọi vị trí của một chữ số đều nằm bên trong cùng một ô 3×3 thì chữ số đó chỉ có thể thuộc ô vuông đó; loại nó khỏi các ô còn lại trong ô 3×3 nhưng nằm ngoài hàng/cột.',
                en: 'Mirror of Pointing: if all positions for a digit in a row or column lie inside one 3×3 box, the digit belongs to that box; remove it from other cells of the box outside that row or column.',
            },
            steps: {
                vi: [
                    'Xét một hàng/cột và một chữ số; tìm mọi ứng viên của chữ số đó trên hàng/cột.',
                    'Nếu tất cả đều nằm trong cùng một ô 3×3, khoanh ô vuông đó.',
                    'Loại chữ số đó khỏi các ô khác trong ô 3×3 nhưng nằm ngoài hàng/cột.',
                ],
                en: [
                    'Inspect a row or column for all candidates of one digit.',
                    'If every candidate lies inside the same 3×3 box, mark that box.',
                    'Remove the digit from other cells in the box outside the line.',
                ],
            },
            notes: {
                vi: [
                    'Tần suất: trung bình–cao; là “người anh em sinh đôi” của Pointing (Locked Candidates Type 2).',
                    'Phân biệt nhanh: Pointing = ô vuông chĩa ra hàng/cột; Claiming = hàng/cột giữ số trong ô vuông.',
                    'Thường kết hợp với Pointing để mở khoá các puzzle Hard.',
                ],
                en: [
                    'Frequency: medium–high; twin of Pointing (Locked Candidates Type 2).',
                    'Quick distinction: Pointing goes box to line; Claiming goes line to box.',
                    'Often pairs with Pointing to crack Hard puzzles.',
                ],
            },
            diagram: {
                values: {},
                notes: {
                    '4,3': n('59', '9'),
                    '4,4': n('189', '9'),
                    '3,4': n('239', '', '9'),
                    '5,5': n('379', '', '9'),
                },
                hot: ['4,3', '4,4'],
                tint: ['4,0', '4,1', '4,2', '4,5', '4,6', '4,7', '4,8'],
                caption: {
                    vi: 'Trong hàng 5, mọi ứng viên 9 đều nằm trong khối giữa (hai ô xanh); loại 9 khỏi các ô khác của khối giữa (gạch đỏ).',
                    en: 'In row 5, every 9 candidate lies inside the center box (blue cells); remove 9 from other cells of the center box (red).',
                },
            },
        },
        {
            id: 'x-wing',
            level: 'advanced',
            title: 'X-Wing',
            subtitle: {
                vi: 'Hình chữ nhật của một chữ số trên hai hàng và hai cột',
                en: 'A digit locked to a rectangle across two rows and two columns',
            },
            how: {
                vi: 'Nếu một chữ số chỉ có đúng hai vị trí trong mỗi hàng của hai hàng khác nhau, và hai hàng đó dùng chung đúng hai cột, ta có hình chữ nhật X. Chữ số bị khoá vào bốn góc; loại nó khỏi các ô khác trong hai cột đó.',
                en: 'If a digit has exactly two positions in each of two rows, and those rows share exactly two columns, the four corners form an X-Wing. The digit is locked to the corners; remove it from other cells in the two columns.',
            },
            steps: {
                vi: [
                    'Chọn một chữ số và tìm hai hàng mà chữ số đó chỉ còn 2 vị trí mỗi hàng.',
                    'Kiểm tra bốn vị trí tạo thành hai cột giống nhau.',
                    'Loại chữ số khỏi các ô còn lại trong hai cột (và làm tương tự nếu xét theo cột).',
                ],
                en: [
                    'Pick a digit and find two rows where it has only two spots each.',
                    'Check that the four spots occupy the same two columns.',
                    'Remove the digit from other cells in those two columns (mirror the logic column-first too).',
                ],
            },
            notes: {
                vi: [
                    'Tần suất: xuất hiện ở Hard–Expert; là mẫu “fish” đầu tiên nên học.',
                    'Có thể lật vai trò hàng ↔ cột: tìm hai cột rồi loại theo hàng.',
                    'Không nhầm với Naked Pair: X-Wing chỉ xét một chữ số nhưng trải trên 4 ô.',
                    'Nếu một hàng có thêm vị trí thứ ba, đó có thể là Finned X-Wing (nâng cao hơn).',
                ],
                en: [
                    'Frequency: Hard–Expert; the first fish pattern worth learning.',
                    'You can swap rows and columns: find two columns and eliminate along rows.',
                    'Do not confuse it with Naked Pair: X-Wing tracks one digit across four cells.',
                    'If one row has an extra third spot, it may be a Finned X-Wing (harder).',
                ],
            },
            diagram: {
                values: {},
                notes: {
                    '1,2': n('5', '5'),
                    '1,6': n('5', '5'),
                    '5,2': n('5', '5'),
                    '5,6': n('5', '5'),
                    '3,2': n('45', '', '5'),
                    '7,6': n('56', '', '5'),
                },
                hot: ['1,2', '1,6', '5,2', '5,6'],
                tint: ['1,0', '1,1', '1,3', '1,4', '1,5', '1,7', '1,8', '5,0', '5,1', '5,3', '5,4', '5,5', '5,7', '5,8'],
                caption: {
                    vi: 'Số 5 ở hàng 2 và hàng 6 chỉ nằm ở cột 3 và cột 7 (bốn góc xanh); loại 5 khỏi các ô khác trong hai cột này (gạch đỏ).',
                    en: 'Digit 5 in rows 2 and 6 lies only in columns 3 and 7 (four blue corners); remove 5 from other cells in those columns (red).',
                },
            },
        },
        {
            id: 'swordfish',
            level: 'advanced',
            title: 'Swordfish',
            subtitle: {
                vi: 'X-Wing mở rộng thành ba hàng và ba cột',
                en: 'An X-Wing extended to three rows and three columns',
            },
            how: {
                vi: 'Nếu một chữ số trong ba hàng chỉ xuất hiện trong cùng một tập tối đa ba cột (mỗi hàng 2–3 vị trí), ta có Swordfish. Chữ số bị giới hạn trong ba cột đó; loại nó khỏi các ô còn lại trong ba cột.',
                en: 'If a digit in three rows appears only within the same set of at most three columns (each row has 2–3 spots), it forms a Swordfish. The digit is confined to those three columns; remove it from other cells there.',
            },
            steps: {
                vi: [
                    'Chọn một chữ số và tìm ba hàng mà chữ số đó chỉ xuất hiện trong tối đa 3 cột.',
                    'Kiểm tra hợp các cột đúng bằng 3 cột và mỗi hàng có ít nhất 2 vị trí.',
                    'Loại chữ số khỏi các ô khác trong ba cột (hoặc làm tương tự với 3 cột → 3 hàng).',
                ],
                en: [
                    'Pick a digit and find three rows where it appears in at most three columns.',
                    'Verify the union of columns is exactly three and each row has at least two spots.',
                    'Remove the digit from other cells in those three columns (or swap rows and columns).',
                ],
            },
            notes: {
                vi: [
                    'Tần suất: ít gặp hơn X-Wing nhưng rất mạnh trong Expert/Master.',
                    'Mỗi hàng có thể có 2 hoặc 3 vị trí; điều kiện là hợp cột không vượt quá 3.',
                    'Nếu có hơn 3 cột hoặc thêm vị trí ngoài, có thể là Finned/Sashimi Swordfish (rất nâng cao).',
                    'Luôn quét lại Singles và Pairs sau khi loại ứng viên.',
                ],
                en: [
                    'Frequency: rarer than X-Wing but powerful in Expert/Master puzzles.',
                    'Each row may have 2 or 3 spots; the key is that the column union is at most three.',
                    'Extra columns or spots may indicate Finned/Sashimi Swordfish (much harder).',
                    'Always rescan Singles and Pairs after eliminations.',
                ],
            },
            diagram: {
                values: {},
                notes: {
                    '1,1': n('4', '4'),
                    '1,4': n('4', '4'),
                    '1,7': n('4', '4'),
                    '4,1': n('4', '4'),
                    '4,7': n('4', '4'),
                    '7,4': n('4', '4'),
                    '7,7': n('4', '4'),
                    '2,4': n('24', '', '4'),
                    '6,1': n('49', '', '4'),
                    '8,7': n('48', '', '4'),
                },
                hot: ['1,1', '1,4', '1,7', '4,1', '4,7', '7,4', '7,7'],
                tint: ['1,0', '1,2', '1,3', '1,5', '1,6', '1,8', '4,0', '4,2', '4,3', '4,4', '4,5', '4,6', '4,8', '7,0', '7,1', '7,2', '7,3', '7,5', '7,6', '7,8'],
                caption: {
                    vi: 'Số 4 ở ba hàng 2, 5, 8 chỉ nằm trong ba cột 2, 5, 8 (các ô xanh); loại 4 khỏi các ô khác trong ba cột đó (gạch đỏ).',
                    en: 'Digit 4 in rows 2, 5, and 8 lies only in columns 2, 5, and 8 (blue cells); remove 4 from other cells in those columns (red).',
                },
            },
        },
        {
            id: 'xy-wing',
            level: 'advanced',
            title: 'XY-Wing',
            subtitle: {
                vi: 'Pivot {X,Y} với hai pincer {X,Z} và {Y,Z}',
                en: 'A pivot {X,Y} with pincers {X,Z} and {Y,Z}',
            },
            how: {
                vi: 'Ba ô, mỗi ô đúng hai ứng viên: ô giữa (pivot) chứa X,Y; hai ô cạnh (pincers) chứa X,Z và Y,Z, mỗi ô đều nhìn thấy pivot (cùng hàng, cột hoặc ô). Khi đó bất kỳ ô nào nhìn thấy cả hai pincer không thể là Z — loại Z khỏi ô đó.',
                en: 'Three cells with exactly two candidates each: the pivot holds X,Y; the pincers hold X,Z and Y,Z, and both see the pivot (same row, column, or box). Any cell that sees both pincers cannot be Z — remove Z from it.',
            },
            steps: {
                vi: [
                    'Tìm một ô hai ứng viên làm pivot {X,Y}.',
                    'Tìm pincer 1 {X,Z} và pincer 2 {Y,Z}, cả hai đều cùng hàng/cột/ô với pivot.',
                    'Tìm ô nhìn thấy cả hai pincer (giao nhau của hàng/cột/ô) và loại Z khỏi ô đó.',
                ],
                en: [
                    'Find a 2-candidate cell to be the pivot {X,Y}.',
                    'Find pincer 1 {X,Z} and pincer 2 {Y,Z}, both in a unit with the pivot.',
                    'Find a cell that sees both pincers and remove Z from it.',
                ],
            },
            notes: {
                vi: [
                    'Tần suất: trung bình ở Hard/Expert; còn gọi là Y-Wing.',
                    'Ba ô phải có đúng hai ứng viên mỗi ô và chung một số Z ở hai pincer.',
                    'Pincer không cần nhìn thấy nhau; chỉ cần cả hai đều nhìn thấy pivot.',
                    'Kiểm tra Notes sạch trước khi áp dụng vì XY-Wing rất nhạy với ứng viên thừa.',
                ],
                en: [
                    'Frequency: medium in Hard/Expert; also called Y-Wing.',
                    'All three cells must be bivalue (two candidates) and the pincers share Z.',
                    'The pincers do not need to see each other; both only need to see the pivot.',
                    'Verify clean Notes before applying; XY-Wing is sensitive to extra candidates.',
                ],
            },
            diagram: {
                values: {},
                notes: {
                    '4,4': n('12', '12'),
                    '2,4': n('13', '13'),
                    '4,6': n('23', '23'),
                    '2,6': n('349', '', '3'),
                },
                warm: ['4,4'],
                hot: ['2,4', '4,6'],
                caption: {
                    vi: 'Pivot {1,2} (cam) nối với hai pincer {1,3} và {2,3} (xanh). Ô (3,7) nhìn thấy cả hai pincer nên không thể là 3 — loại 3.',
                    en: 'Pivot {1,2} (amber) links pincers {1,3} and {2,3} (blue). Cell (3,7) sees both pincers and cannot be 3 — eliminate 3.',
                },
            },
        },
        {
            id: 'xyz-wing',
            level: 'advanced',
            title: 'XYZ-Wing',
            subtitle: {
                vi: 'Pivot ba ứng viên và hai pincer hai ứng viên',
                en: 'A three-candidate pivot with two two-candidate pincers',
            },
            how: {
                vi: 'Giống XY-Wing nhưng pivot có ba ứng viên {X,Y,Z}; hai pincer lần lượt là {X,Z} và {Y,Z}. Bất kỳ ô nào nhìn thấy cả ba ô (pivot và hai pincer) đều không thể là Z — thường là các ô khác trong cùng ô 3×3 hoặc giao hàng/cột.',
                en: 'Like XY-Wing but the pivot has three candidates {X,Y,Z}; the pincers are {X,Z} and {Y,Z}. Any cell that sees all three cells (pivot and both pincers) cannot be Z — commonly other cells in the same box or row/column intersections.',
            },
            steps: {
                vi: [
                    'Tìm pivot có 3 ứng viên {X,Y,Z}.',
                    'Tìm hai pincer hai ứng viên {X,Z} và {Y,Z} đều cùng đơn vị với pivot.',
                    'Loại Z khỏi mọi ô nhìn thấy cả pivot lẫn hai pincer.',
                ],
                en: [
                    'Find a pivot with three candidates {X,Y,Z}.',
                    'Find two pincers {X,Z} and {Y,Z}, each sharing a unit with the pivot.',
                    'Remove Z from every cell that sees the pivot and both pincers.',
                ],
            },
            notes: {
                vi: [
                    'Tần suất: thấp hơn XY-Wing, thuộc nhóm Expert/Master.',
                    'Pivot có 3 số (khác XY-Wing chỉ 2 số) — đừng nhầm với Naked Triple.',
                    'Hãy chắc chắn ô bị loại thực sự nhìn thấy cả ba ô theo hàng, cột hoặc ô 3×3.',
                    'Thường xuất hiện khi XY-Wing gần đúng nhưng pivot dư một ứng viên.',
                ],
                en: [
                    'Frequency: rarer than XY-Wing; Expert/Master territory.',
                    'The pivot has three candidates (unlike XY-Wing two) — do not confuse it with Naked Triple.',
                    'Confirm the target cell really sees all three cells by row, column, or box.',
                    'Often appears when an XY-Wing looks almost right but the pivot has one extra candidate.',
                ],
            },
            diagram: {
                values: {},
                notes: {
                    '4,4': n('123', '123'),
                    '3,3': n('13', '13'),
                    '5,5': n('23', '23'),
                    '3,5': n('347', '', '3'),
                    '5,3': n('236', '', '3'),
                },
                warm: ['4,4'],
                hot: ['3,3', '5,5'],
                tint: ['3,4', '4,3', '4,5', '5,4'],
                caption: {
                    vi: 'Pivot {1,2,3} và hai pincer {1,3}, {2,3} cùng nằm trong khối giữa; các ô khác trong khối nhìn thấy cả ba nên loại 3 (gạch đỏ).',
                    en: 'Pivot {1,2,3} and pincers {1,3}, {2,3} share the center box; other cells in the box see all three, so 3 is eliminated (red).',
                },
            },
        },
        {
            id: 'simple-coloring',
            level: 'advanced',
            title: 'Simple Coloring',
            subtitle: {
                vi: 'Tô hai màu chuỗi strong link của một chữ số',
                en: 'Two-colouring a chain of strong links for one digit',
            },
            how: {
                vi: 'Với một chữ số, nối các cặp ô đối kháng (strong link: trong một hàng, cột hoặc ô chỉ có đúng hai chỗ cho số đó). Tô xen kẽ hai màu A/B dọc chuỗi. Một trong hai màu là đúng; vì vậy ô nào nhìn thấy cả một ô màu A và một ô màu B thì không thể chứa số đó.',
                en: 'For one digit, connect opposing pairs (strong links: a row, column, or box where the digit has exactly two spots). Colour the chain alternately A/B. One colour must be true, so any cell that sees both an A cell and a B cell cannot contain the digit.',
            },
            steps: {
                vi: [
                    'Chọn một chữ số và tìm các đơn vị nơi số đó chỉ còn đúng 2 vị trí (strong link).',
                    'Nối các cặp thành chuỗi và tô xen kẽ hai màu (xanh/cam).',
                    'Loại số khỏi ô nhìn thấy cả hai màu; nếu hai ô cùng màu nhìn nhau thì màu đó sai.',
                ],
                en: [
                    'Pick a digit and find units where it has exactly two spots (strong links).',
                    'Link the pairs into a chain and alternate two colours (blue/amber).',
                    'Remove the digit from cells that see both colours; if two same-colour cells see each other, that colour is false.',
                ],
            },
            notes: {
                vi: [
                    'Tần suất: trung bình ở Expert/Master; là bước đệm trước khi học X-Chain/AIC đầy đủ.',
                    'Chuỗi có thể có nhánh; bản Simple Coloring cơ bản thường xét một chuỗi chính.',
                    'Kiểm tra kỹ strong link: phải đúng hai vị trí trong đơn vị, không phải chỉ hai ô có ứng viên do Notes bẩn.',
                    'Nếu rối, hãy vẽ lại chuỗi ra giấy hoặc dùng đầu để đánh màu từng ô.',
                ],
                en: [
                    'Frequency: medium in Expert/Master; a stepping stone to full X-Chains/AIC.',
                    'Chains can branch; basic Simple Coloring follows one main chain.',
                    'Verify strong links: exactly two spots in the unit, not just two cells with dirty Notes.',
                    'When confused, redraw the chain on paper or track the colours carefully.',
                ],
            },
            diagram: {
                values: {},
                notes: {
                    '1,1': n('7', '7'),
                    '0,3': n('7', '7'),
                    '5,7': n('7', '7'),
                    '8,2': n('7', '7'),
                    '1,5': n('7', '7'),
                    '0,7': n('7', '7'),
                    '5,2': n('7', '7'),
                    '4,1': n('47', '', '7'),
                },
                hot: ['1,1', '0,3', '5,7', '8,2'],
                warm: ['1,5', '0,7', '5,2'],
                caption: {
                    vi: 'Chuỗi strong link tô xen kẽ xanh/cam. Ô (5,2) nhìn thấy ô xanh (2,2) cùng cột và ô cam (6,3) cùng khối — nên không thể là 7.',
                    en: 'Strong-link chain coloured alternately blue/amber. Cell (5,2) sees blue (2,2) in its column and amber (6,3) in its box — so it cannot be 7.',
                },
            },
        },
        {
            id: 'unique-rectangle',
            level: 'advanced',
            title: 'Unique Rectangle',
            subtitle: {
                vi: 'Tránh hình chữ nhật “deadly pattern” hai lời giải',
                en: 'Avoiding a deadly rectangle with two solutions',
            },
            how: {
                vi: 'Trong đề Sudoku chuẩn (lời giải duy nhất), nếu bốn ô tạo thành hình chữ nhật nằm gọn trong hai hàng, hai cột và đúng hai ô 3×3, và cả bốn ô đều chỉ còn ứng viên {X,Y}, thì có thể đổi chỗ X/Y giữa bốn ô để tạo lời giải thứ hai — mâu thuẫn. Vì vậy ít nhất một ô phải khác đi (có thêm ứng viên hoặc một trong X/Y bị loại).',
                en: 'In a proper Sudoku (unique solution), if four cells form a rectangle inside two rows, two columns, and exactly two 3×3 boxes, and all four contain only candidates {X,Y}, swapping X and Y yields a second solution — a contradiction. Therefore at least one cell must differ (have extra candidates or lose X/Y).',
            },
            steps: {
                vi: [
                    'Tìm hình chữ nhật 4 ô cùng hai hàng, hai cột và chỉ thuộc hai ô 3×3.',
                    'Kiểm tra ba ô là cặp {X,Y} thuần, ô thứ tư có thêm ứng viên.',
                    'Unique Rectangle Type 1: loại X và Y khỏi ô thứ tư.',
                ],
                en: [
                    'Find a 4-cell rectangle in two rows, two columns, and exactly two 3×3 boxes.',
                    'Check that three corners are pure {X,Y} pairs and the fourth has extra candidates.',
                    'Unique Rectangle Type 1: remove X and Y from the fourth cell.',
                ],
            },
            notes: {
                vi: [
                    'Tần suất: trung bình ở Expert/Master; chỉ dùng khi đề đảm bảo có lời giải duy nhất.',
                    'Có nhiều biến thể (Type 2, 3, 4…); hãy bắt đầu với Type 1 và luôn vẽ đủ 4 góc.',
                    'Đừng dùng cho đề có thể có nhiều lời giải.',
                    'Khi thấy 4 ô chỉ có 2 số tạo hình chữ nhật, hãy nghi ngờ ngay — đó là deadly pattern.',
                ],
                en: [
                    'Frequency: medium in Expert/Master; only valid when the puzzle is guaranteed unique.',
                    'Several variants exist (Type 2, 3, 4, and more); start with Type 1 and always check all four corners.',
                    'Do not use it on puzzles that may have multiple solutions.',
                    'Whenever four cells using only two digits form a rectangle, be suspicious — it is a deadly pattern.',
                ],
            },
            diagram: {
                values: {},
                notes: {
                    '0,2': n('48', '48'),
                    '0,6': n('48', '48'),
                    '1,2': n('48', '48'),
                    '1,6': n('2489', '48', '48'),
                },
                hot: ['0,2', '0,6', '1,2'],
                warm: ['1,6'],
                caption: {
                    vi: 'Ba góc chỉ còn {4,8}; góc thứ tư (màu cam) có thêm ứng viên. Nếu góc đó cũng là 4 hoặc 8, bốn ô sẽ tạo deadly rectangle — vì vậy loại 4 và 8 khỏi góc này.',
                    en: 'Three corners hold only {4,8}; the fourth (amber) has extra candidates. If it were 4 or 8, the four cells would form a deadly rectangle — so remove 4 and 8 from it.',
                },
            },
        },
    ];


    const GYM_GLOSSARY = [
        { term: 'Unit', desc: { vi: 'Một hàng, một cột hoặc một khối 3×3. Mỗi đơn vị phải chứa đủ các số 1–9.', en: 'One row, one column, or one 3×3 box. Every unit must contain digits 1–9.' } },
        { term: 'Peer', desc: { vi: 'Các ô cùng hàng, cùng cột hoặc cùng khối với một ô — chúng không được trùng số.', en: 'Cells sharing a row, column, or box with a given cell — they cannot contain the same digit.' } },
        { term: 'Candidate', desc: { vi: 'Một số có thể điền vào ô mà chưa vi phạm luật Sudoku.', en: 'A digit that could legally go into a cell without breaking Sudoku rules.' } },
        { term: 'Notes', desc: { vi: 'Ghi chú ứng viên vào ô (bật bằng phím N hoặc nút Notes).', en: 'Pencil marks for candidates inside a cell (toggle with N or the Notes button).' } },
        { term: 'Elimination', desc: { vi: 'Loại một ứng viên khỏi ô khi có lý do logic.', en: 'Removing a candidate from a cell based on a logical deduction.' } },
        { term: 'Strong Link', desc: { vi: 'Hai ô là hai chỗ duy nhất của một số trong một đơn vị: một ô sai thì ô kia chắc chắn đúng.', en: 'Two cells are the only places for a digit in a unit: if one is false, the other must be true.' } },
        { term: 'Weak Link', desc: { vi: 'Hai ô cùng chứa một ứng viên trong một đơn vị: chúng không thể cùng đúng.', en: 'Two cells share a candidate in one unit: they cannot both be true.' } },
        { term: 'Pivot & Pincer', desc: { vi: 'Trong XY-Wing/XYZ-Wing: pivot là ô trung tâm, pincer là hai ô cánh nối với pivot.', en: 'In XY-Wing/XYZ-Wing: the pivot is the central cell, and the pincers are the two wings linked to it.' } },
        { term: 'Fish & Wing', desc: { vi: 'Tên gọi các họ mẫu nâng cao: X-Wing, Swordfish (fish) và XY-Wing, XYZ-Wing (wing).', en: 'Family names for advanced patterns: X-Wing and Swordfish are fish; XY-Wing and XYZ-Wing are wings.' } },
        { term: 'Given / Clue', desc: { vi: 'Số cho sẵn trong đề và không thể sửa.', en: 'A digit provided in the starting puzzle; it cannot be changed.' } },
    ];

    window.SUDOKU_GYM_TRICKS = GYM_TRICKS;
    window.SUDOKU_GYM_GLOSSARY = GYM_GLOSSARY;
})();
