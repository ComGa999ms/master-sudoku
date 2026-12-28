(() => {
    'use strict';

    const ALMANAC_DATA = {
        facts: [
            {
                value: '81',
                label: { vi: 'ô trên bàn cờ 9×9', en: 'cells on a 9×9 board' },
                sub: { vi: '9 hàng × 9 cột, chia thành 9 ô 3×3', en: '9 rows × 9 columns split into nine 3×3 boxes' },
            },
            {
                value: { vi: '6,67 × 10²¹', en: '6.67 × 10²¹' },
                label: { vi: 'bảng Sudoku hoàn chỉnh hợp lệ', en: 'valid completed Sudoku grids' },
                sub: { vi: '6.670.903.752.021.072.936.960 cách điền [5]', en: '6,670,903,752,021,072,936,960 ways to fill [5]' },
            },
            {
                value: { vi: '5.472.730.538', en: '5,472,730,538' },
                label: { vi: 'bảng khác nhau về bản chất', en: 'essentially different grids' },
                sub: { vi: 'sau khi tính các phép đối xứng [6]', en: 'after accounting for symmetries [6]' },
            },
            {
                value: '17',
                label: { vi: 'manh mối tối thiểu cho lời giải duy nhất', en: 'minimum clues for a unique solution' },
                sub: { vi: 'Không tồn tại đề 16 manh mối [7]', en: 'No 16-clue puzzle exists [7]' },
            },
            {
                value: '729 × 324',
                label: { vi: 'ma trận Exact Cover của Sudoku 9×9', en: 'Exact Cover matrix for 9×9 Sudoku' },
                sub: { vi: '729 hàng ứng viên, 324 cột ràng buộc [9]', en: '729 candidate rows, 324 constraint columns [9]' },
            },
        ],
        sections: [
            {
                id: 'origins',
                title: 'Origins',
                kicker: { vi: 'Từ Latin square đến cơn sốt toàn cầu', en: 'From Latin squares to a global craze' },
                paragraphs: {
                    vi: [
                        'Sudoku không phải trò chơi thuần Nhật. Tổ tiên trực tiếp của nó là hình vuông Latin (Latin square): bảng n×n điền n ký hiệu sao cho mỗi ký hiệu xuất hiện đúng một lần trên mỗi hàng và mỗi cột. Leonhard Euler đã nghiên cứu loại bảng này từ thế kỷ 18, nhưng Latin square không có ràng buộc ô 3×3 [2][10].',
                        'Dạng Sudoku hiện đại xuất hiện lần đầu năm 1979 trên tạp chí Dell Pencil Puzzles and Word Games với tên Number Place, thường được cho là do Howard Garns — kiến trúc sư đã nghỉ hưu ở Indiana — sáng tạo. Will Shortz, biên tập viên đố chữ của The New York Times, đã lần ra tên Garns qua danh sách cộng tác viên của Dell [1][2][3].',
                        'Năm 1984, nhà xuất bản Nikoli ở Nhật đưa Number Place vào tạp chí Monthly Nikolist với tên Sūji wa dokushin ni kagiru (数字は独身に限る, “các chữ số phải độc thân”), rồi rút gọn thành Sudoku; Maki Kaji gắn liền với việc phổ biến tên gọi này [1][3].',
                        'Năm 1997, cựu thẩm phán Wayne Gould gặp Sudoku tại Tokyo, viết chương trình tạo đề và thuyết phục The Times (London) đăng lần đầu ngày 12/11/2004. Từ đó trò chơi lan nhanh khắp các báo Anh và Mỹ trong 2004–2005 [1][2][3].',
                        'Giải vô địch Sudoku thế giới đầu tiên do World Puzzle Federation tổ chức tại Lucca (Ý) tháng 3/2006. Jana Tylová (CH Czech) giành chức vô địch sau khi vượt qua 85 đối thủ từ 22 quốc gia [4].',
                    ],
                    en: [
                        'Sudoku is not originally Japanese. Its direct ancestor is the Latin square: an n×n grid filled with n symbols so each symbol appears once per row and once per column. Leonhard Euler studied such squares in the 18th century, but Latin squares have no 3×3 box constraint [2][10].',
                        'The modern Sudoku form first appeared in 1979 in Dell Pencil Puzzles and Word Games as Number Place, usually attributed to retired Indiana architect Howard Garns. Will Shortz, crossword editor of The New York Times, identified Garns through Dell contributor lists [1][2][3].',
                        'In 1984, Japanese publisher Nikoli brought Number Place to Monthly Nikolist as Sūji wa dokushin ni kagiru (“the digits must remain single”), later shortened to Sudoku; Maki Kaji is closely associated with popularising the name [1][3].',
                        'In 1997, former judge Wayne Gould encountered Sudoku in Tokyo, wrote a puzzle-generating program, and persuaded The Times of London to publish it on 12 November 2004. The puzzle then spread rapidly through British and American newspapers in 2004–2005 [1][2][3].',
                        'The first World Sudoku Championship was organised by the World Puzzle Federation in Lucca, Italy, in March 2006. Jana Tylová of the Czech Republic won against 85 competitors from 22 countries [4].',
                    ],
                },
            },
            {
                id: 'mathematics',
                title: 'Mathematics',
                kicker: { vi: 'Đếm, đối xứng và độ khó', en: 'Counting, symmetry, and difficulty' },
                paragraphs: {
                    vi: [
                        'Bàn 9×9 có 81 ô; lời giải điền chữ số 1–9 sao cho mỗi hàng, cột và ô 3×3 chứa đủ 1–9. Về toán học, Sudoku là bài toán lấp hình vuông Latin có thêm ràng buộc ô, đồng thời có thể nhìn như bài toán tô màu đồ thị với các ràng buộc tương ứng [10][13].',
                        'Bertram Felgenhauer và Frazer Jarvis (2006) tính được 6.670.903.752.021.072.936.960 ≈ 6,67×10²¹ bảng Sudoku hoàn chỉnh hợp lệ [5]. Nếu coi hai bảng là tương đương khi đổi tên số, quay/đối xứng hoặc hoán vị các dải – hàng – cột, Ed Russell và Frazer Jarvis còn lại 5.472.730.538 bảng “khác nhau về bản chất” [6].',
                        'Bài toán số manh mối tối thiểu được Gary McGuire, Bastian Tugemann và Gilles Civario (2014) giải quyết bằng chứng minh có trợ giúp máy tính: không tồn tại đề 16 manh mối có lời giải duy nhất, nên 17 là tối thiểu [7]. Nhóm dùng hitting set enumeration, chạy khoảng 7 triệu giờ CPU (tương đương ~800 năm CPU) và ghi nhận danh sách khoảng 49.151 đề 17 manh mối của Gordon Royle gần như đầy đủ [7][15].',
                        'Độ khó không chỉ do số manh mối. Pelánek (2014) tổng hợp và đánh giá nhiều thước đo, cho thấy mô hình mô phỏng quá trình giải của con người — độ phức tạp từng bước logic và cấu trúc phụ thuộc giữa các bước — tương quan mạnh với thời gian giải thực tế [11]. Ercsey-Ravasz và Toroczkai (2012) ánh xạ Sudoku vào hệ động lực hỗn loạn và đề xuất thang đo độ khó kiểu “Richter” [12].',
                        'Herzberg và Murty (2007) liên hệ Sudoku với đa thức tô màu (chromatic polynomials) của đồ thị, cho thấy số cách hoàn thành bảng có thể biểu diễn qua tô màu đồ thị [13].',
                    ],
                    en: [
                        'A 9×9 board has 81 cells; a solution fills digits 1–9 so every row, column, and 3×3 box contains 1–9. Mathematically, Sudoku is a Latin-square completion problem with added box constraints, and can also be viewed as a graph-colouring problem [10][13].',
                        'Bertram Felgenhauer and Frazer Jarvis (2006) computed 6,670,903,752,021,072,936,960 ≈ 6.67×10²¹ valid completed Sudoku grids [5]. Counting grids equivalent under digit relabelling, rotations/reflections, and band–row–column permutations, Ed Russell and Frazer Jarvis obtained 5,472,730,538 essentially different grids [6].',
                        'The minimum-clue question was settled by Gary McGuire, Bastian Tugemann, and Gilles Civario (2014) with a computer-assisted proof: no proper 16-clue puzzle exists, so 17 is minimal [7]. Their hitting-set enumeration took about 7 million CPU hours (~800 CPU-years) and noted that Gordon Royle list of about 49,151 17-clue puzzles is nearly complete [7][15].',
                        'Difficulty is not only about clue count. Pelánek (2014) surveyed and evaluated difficulty metrics, finding that a computational model of human solving — step complexity plus dependency structure — correlates strongly with real solving time [11]. Ercsey-Ravasz and Toroczkai (2012) mapped Sudoku to a chaotic dynamical system and proposed a “Richter-type” hardness scale [12].',
                        'Herzberg and Murty (2007) connected Sudoku with graph chromatic polynomials, showing that solution counts can be expressed through graph colouring [13].',
                    ],
                },
            },
            {
                id: 'computer-science',
                title: 'Computer Science',
                kicker: { vi: 'NP-complete, Exact Cover và Dancing Links', en: 'NP-completeness, Exact Cover, and Dancing Links' },
                paragraphs: {
                    vi: [
                        'Với bàn n²×n² tổng quát, quyết định Sudoku có lời giải hay không là NP-complete. Yato và Seta (2003) chứng minh kết quả mạnh hơn: bài toán tìm lời giải thứ hai (Another Solution Problem) là ASP-complete với Number Place/Sudoku, dựa trên kết quả NP-complete của Colbourn (1984) về hoàn thiện Latin square bị khuyết [8][14].',
                        'Bàn 9×9 cố định nên từng đề cụ thể giải rất nhanh; thách thức nằm ở tìm lời giải, đếm nghiệm và tạo đề. Các hướng phổ biến gồm backtracking kèm lan truyền ràng buộc, quy hoạch ràng buộc (CSP), SAT/SMT, tìm kiếm cục bộ và Exact Cover [8][10][12].',
                        'Mô hình Exact Cover cho Sudoku 9×9 có 729 hàng ứng viên (9 chữ số × 81 ô) và 324 cột ràng buộc (4 nhóm × 81 ô); mỗi hàng có đúng 4 số 1. Dancing Links (Knuth, 2000) — cài đặt Algorithm X bằng danh sách liên kết bốn chiều — là kỹ thuật kinh điển để giải Exact Cover và Sudoku [9].',
                        'Tạo đề thường gồm hai bước: sinh một bảng đầy đủ rồi xoá dần các ô, dùng bộ đếm nghiệm kiểm tra đề vẫn có lời giải duy nhất. Với độ khó cao, cần nhiều lần thử hoặc tiêu chí kỹ thuật giải thay vì chỉ đếm manh mối; các kỹ thuật giải được tổng hợp trong Sudoku Gym.',
                        'Chứng minh không có đề 16 manh mối của McGuire và cộng sự (2014) là ví dụ lớn của lập trình tối ưu: biến bài toán thành hitting set (một trong 21 bài toán NP-complete của Karp [15]), dùng unavoidable sets để thu hẹp, rồi kiểm tra từng ứng viên bằng solver [7].',
                    ],
                    en: [
                        'For generalized n²×n² grids, deciding whether a Sudoku has a solution is NP-complete. Yato and Seta (2003) proved a stronger result: the Another Solution Problem is ASP-complete for Number Place/Sudoku, building on Colbourn (1984) on completing partial Latin squares [8][14].',
                        'The fixed 9×9 board is tiny for computers; the real challenges are solving, counting solutions, and generating puzzles. Common approaches include backtracking with constraint propagation, constraint satisfaction (CSP), SAT/SMT, local search, and Exact Cover [8][10][12].',
                        'The 9×9 Exact Cover formulation has 729 candidate rows (9 digits × 81 cells) and 324 constraint columns (4 families × 81 cells); every row has exactly four 1s. Dancing Links (Knuth, 2000) — an implementation of Algorithm X with four-way linked lists — is the classic technique for Exact Cover and Sudoku [9].',
                        'Puzzle generation typically fills a complete grid, then removes cells one by one while a solution counter verifies uniqueness. Harder difficulties need multiple attempts or technique-based rating rather than clue count alone; the solving techniques are collected in Sudoku Gym.',
                        'McGuire et al. (2014) proof that no 16-clue puzzle exists is a major optimisation story: reduce to hitting sets (one of Karp 21 NP-complete problems [15]), prune with unavoidable sets, and test candidates with a solver [7].',
                    ],
                },
            },
            {
                id: 'variants',
                title: 'Variants',
                kicker: { vi: 'Nhiều cách chơi Sudoku khác nhau', en: 'Many ways to play Sudoku' },
                paragraphs: {
                    vi: [
                        'Bên cạnh Sudoku 9×9 cổ điển, cộng đồng còn tạo ra rất nhiều biến thể — một số đã xuất hiện tại giải vô địch thế giới 2006 như Diagonal, Irregular, Sum, Toroidal hay Odd/Even [4]. Mỗi biến thể thay đổi luật, hình học hoặc thêm ràng buộc mới; dưới đây là những dạng phổ biến nhất [10].',
                    ],
                    en: [
                        'Beyond classic 9×9 Sudoku, the community has created many variants — some already appeared at the 2006 World Championship such as Diagonal, Irregular, Sum, Toroidal, and Odd/Even [4]. Each variant changes the rules, geometry, or adds constraints; here are the most popular forms [10].',
                    ],
                },
                variants: [
                    { name: 'Mini Sudoku', desc: { vi: 'Bàn nhỏ 4×4 hoặc 6×6 với các ô 2×2 / 2×3; phù hợp cho người mới và trẻ em.', en: 'Smaller 4×4 or 6×6 grids with 2×2 or 2×3 boxes; ideal for beginners and children.' } },
                    { name: 'X-Sudoku (Diagonal)', desc: { vi: 'Hai đường chéo chính cũng phải chứa đủ các số từ 1 đến 9.', en: 'Both main diagonals must also contain every digit 1–9 exactly once.' } },
                    { name: 'Killer Sudoku', desc: { vi: 'Các ô được chia thành lồng (cage) có tổng cho trước; không lặp số trong cùng lồng.', en: 'Cells are grouped into dashed cages with given sums; no digit repeats inside a cage.' } },
                    { name: 'Jigsaw Sudoku (Irregular)', desc: { vi: 'Thay 9 ô 3×3 bằng 9 vùng có hình dạng bất kỳ, mỗi vùng chứa đủ 1–9.', en: 'Replaces the nine 3×3 boxes with nine irregular regions, each containing 1–9.' } },
                    { name: 'Odd-Even Sudoku', desc: { vi: 'Một số ô được đánh dấu chỉ điền số chẵn hoặc chỉ điền số lẻ.', en: 'Marked cells accept only even digits or only odd digits.' } },
                    { name: 'Greater Than Sudoku', desc: { vi: 'Các dấu bất đẳng thức giữa ô kề nhau quy định số nào lớn hơn.', en: 'Inequality signs between adjacent cells specify which digit is larger.' } },
                    { name: 'Consecutive Sudoku', desc: { vi: 'Dấu giữa hai ô giáp nhau nghĩa là hai số đó liên tiếp; không có dấu thì không liên tiếp.', en: 'A marker between adjacent cells means their digits are consecutive; no mark means they are not.' } },
                    { name: 'Arrow Sudoku', desc: { vi: 'Số trong ô tròn bằng tổng các số nằm dọc theo đường mũi tên.', en: 'The digit in a circle equals the sum of digits along its arrow.' } },
                    { name: 'Thermo Sudoku', desc: { vi: 'Các số dọc theo hình nhiệt kế tăng dần từ bầu tròn đến đầu mút.', en: 'Digits along each thermometer strictly increase from bulb to tip.' } },
                    { name: 'XV Sudoku', desc: { vi: 'X giữa hai ô nghĩa là tổng bằng 10, V nghĩa là tổng bằng 5; không có dấu thì tổng khác 5 và 10.', en: 'X between adjacent cells means sum 10, V means sum 5; unmarked pairs are neither.' } },
                    { name: 'Anti-Knight Sudoku', desc: { vi: 'Hai ô cách nhau một nước mã (knight) không được chứa cùng một số.', en: 'Cells a knight move apart cannot contain the same digit.' } },
                    { name: 'Anti-King Sudoku', desc: { vi: 'Hai ô kề nhau theo 8 hướng (kể cả chéo) không được chứa cùng một số.', en: 'Cells touching in any of the eight directions (including diagonally) cannot share a digit.' } },
                    { name: 'Windoku (Hyper Sudoku)', desc: { vi: 'Thêm bốn vùng 3×3 tô màu, mỗi vùng cũng phải chứa đủ 1–9.', en: 'Four extra shaded 3×3 regions must each contain 1–9 as well.' } },
                    { name: 'Samurai Sudoku', desc: { vi: 'Năm bàn 9×9 chồng lên nhau tại các góc tạo thành một lưới lớn.', en: 'Five overlapping 9×9 grids joined at their corners form one large puzzle.' } },
                    { name: 'Wordoku / Symbol Sudoku', desc: { vi: 'Dùng chữ cái hoặc ký hiệu thay cho chữ số; luật chơi vẫn tương tự.', en: 'Uses letters or symbols instead of digits while keeping the same placement rules.' } },
                    { name: 'Non-Consecutive Sudoku', desc: { vi: 'Hai ô giáp nhau không được chứa hai số liên tiếp.', en: 'Orthogonally adjacent cells cannot contain consecutive digits.' } },
                ],
            },
        ],
        timelineTitle: 'Timeline',
        timeline: [
            { year: '1783', text: { vi: 'Leonhard Euler nghiên cứu hình vuông Latin — tổ tiên toán học của Sudoku, nhưng chưa có ràng buộc ô 3×3 [2][10].', en: 'Leonhard Euler studies Latin squares — Sudoku mathematical ancestor, without 3×3 boxes [2][10].' } },
            { year: '1979', text: { vi: 'Number Place xuất hiện trên Dell Pencil Puzzles and Word Games; thường được cho là của Howard Garns [1][2][3].', en: 'Number Place appears in Dell Pencil Puzzles and Word Games, usually attributed to Howard Garns [1][2][3].' } },
            { year: '1984', text: { vi: 'Nikoli đưa trò chơi vào Nhật với tên Sūji wa dokushin ni kagiru, sau rút gọn thành Sudoku [1][3].', en: 'Nikoli brings the puzzle to Japan as Sūji wa dokushin ni kagiru, later shortened to Sudoku [1][3].' } },
            { year: '2004', text: { vi: 'The Times (London) đăng Sudoku lần đầu ngày 12/11/2004; trò chơi lan nhanh khắp thế giới [1][2][3].', en: 'The Times of London publishes Sudoku on 12 November 2004; the puzzle spreads rapidly worldwide [1][2][3].' } },
            { year: '2006', text: { vi: 'Felgenhauer & Jarvis đếm 6,67×10²¹ bảng; Russell & Jarvis đếm 5.472.730.538 bảng khác biệt; World Sudoku Championship đầu tiên diễn ra ở Lucca, Ý [4][5][6].', en: 'Felgenhauer & Jarvis count 6.67×10²¹ grids; Russell & Jarvis count 5,472,730,538 essentially different grids; the first World Sudoku Championship is held in Lucca, Italy [4][5][6].' } },
            { year: '2012', text: { vi: 'Ercsey-Ravasz & Toroczkai liên hệ độ khó Sudoku với hành vi hỗn loạn và đề xuất thang đo kiểu Richter [12].', en: 'Ercsey-Ravasz & Toroczkai link Sudoku difficulty to transient chaos and propose a Richter-like hardness scale [12].' } },
            { year: '2014', text: { vi: 'McGuire, Tugemann & Civario chứng minh không có đề 16 manh mối; 17 là số manh mối tối thiểu [7].', en: 'McGuire, Tugemann & Civario prove no 16-clue Sudoku exists; 17 is the minimum number of clues [7].' } },
        ],
        referencesTitle: 'References',
        referencesNote: {
            vi: 'Trích dẫn theo chuẩn học thuật (bài báo khoa học, sách, báo chí); không dùng liên kết trang web thông thường.',
            en: 'Citations follow academic style (journal articles, books, press); ordinary website links are intentionally omitted.',
        },
        references: [
            'Hayes, B. (2006). Unwed Numbers. American Scientist, 94(1), 12–15. DOI: 10.1511/2006.57.12.',
            'Delahaye, J.-P. (2006). The Science behind Sudoku. Scientific American, 294(6), 80–87. DOI: 10.1038/scientificamerican0606-80.',
            'Smith, D. (2005, May 15). So you thought Sudoku came from the Land of the Rising Sun... The Guardian.',
            'BBC News. (2006, March 11). Sudoku title for Czech accountant.',
            'Felgenhauer, B., & Jarvis, F. (2006). Mathematics of Sudoku I. Mathematical Spectrum, 39(1), 15–22.',
            'Russell, E., & Jarvis, F. (2006/2007). Mathematics of Sudoku II. Mathematical Spectrum, 39(2), 54–58.',
            'McGuire, G., Tugemann, B., & Civario, G. (2014). There Is No 16-Clue Sudoku: Solving the Sudoku Minimum Number of Clues Problem via Hitting Set Enumeration. Experimental Mathematics, 23(2), 190–217. DOI: 10.1080/10586458.2013.870056.',
            'Yato, T., & Seta, T. (2003). Complexity and Completeness of Finding Another Solution and Its Application to Puzzles. IEICE Transactions on Fundamentals of Electronics, Communications and Computer Sciences, E86-A(5), 1052–1060.',
            'Knuth, D. E. (2000). Dancing Links. arXiv:cs/0011047.',
            "Rosenhouse, J., & Taalman, L. (2011). Taking Sudoku Seriously: The Math Behind the World's Most Popular Pencil Puzzle. Oxford University Press. ISBN 978-0-19-975656-8.",
            'Pelánek, R. (2014). Difficulty Rating of Sudoku Puzzles: An Overview and Evaluation. arXiv:1403.7373. DOI: 10.48550/arXiv.1403.7373.',
            'Ercsey-Ravasz, M., & Toroczkai, Z. (2012). The Chaos Within Sudoku. Scientific Reports, 2, 725. DOI: 10.1038/srep00725.',
            'Herzberg, A. M., & Murty, M. R. (2007). Sudoku Squares and Chromatic Polynomials. Notices of the AMS, 54(6), 708–717.',
            'Colbourn, C. J. (1984). The complexity of completing partial Latin squares. Discrete Applied Mathematics, 8(1), 25–30. DOI: 10.1016/0166-218X(84)90075-1.',
            'Karp, R. M. (1972). Reducibility Among Combinatorial Problems. In Complexity of Computer Computations (pp. 85–103). Plenum Press.',
        ],
    };

    window.SUDOKU_ALMANAC_DATA = ALMANAC_DATA;
})();
