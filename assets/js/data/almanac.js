(() => {
    'use strict';

    const ALMANAC_DATA = {
        sections: [
            {
                id: 'origins',
                title: 'Origins',
                kicker: { vi: 'Từ hình vuông Latin đến cơn sốt toàn cầu', en: 'From Latin squares to a global craze' },
                paragraphs: {
                    vi: [
                        'Ít ai nghĩ Sudoku lại có gốc gác toán học từ thế kỷ 18. Nếu bỏ chín khối 3×3 đi, Sudoku chỉ còn là một hình vuông Latin — bảng điền ký hiệu sao cho mỗi hàng và mỗi cột không lặp. Leonhard Euler đã nghiên cứu những bảng như vậy từ lâu, nhưng phải đợi đến thế kỷ 20 người ta mới nghĩ ra cách thêm các khối 3×3 vào cho... khó hơn.',
                        'Năm 1979, một kiến trúc sư đã nghỉ hưu ở Indiana tên Howard Garns ghép các khối 3×3 vào bảng số và cho ra đời Number Place trên tạp chí Dell Pencil Puzzles and Word Games. Ông mất năm 1989, trước khi kịp chứng kiến trò chơi của mình thành hiện tượng toàn cầu.',
                        'Năm 1984, nhà xuất bản Nikoli ở Nhật đưa Number Place về với cái tên dài Sūji wa dokushin ni kagiru — đại ý "các chữ số phải độc thân" — rồi rút gọn thành Sudoku. Maki Kaji là người gắn liền với việc phổ biến cái tên ngắn gọn này.',
                        'Cơn sốt thật sự nổ ra năm 2004. Cựu thẩm phán Wayne Gould gặp Sudoku ở Tokyo, viết chương trình tạo đề rồi thuyết phục The Times ở London đăng lần đầu ngày 12/11/2004. Chỉ vài tháng sau, báo chí khắp thế giới đua nhau in Sudoku, kèm theo vô số sách và tạp chí chuyên đề.',
                        'Năm 2006, giải vô địch Sudoku thế giới đầu tiên được tổ chức tại Lucca (Ý). Jana Tylová, nữ kế toán 31 tuổi người Cộng hòa Czech, vượt qua 85 đối thủ từ 22 quốc gia để giành chức vô địch — một chiến thắng khá bất ngờ và đầy cảm hứng.',
                    ],
                    en: [
                        'It is easy to forget that Sudoku has mathematical roots going back to the 18th century. Remove the nine 3×3 boxes and Sudoku becomes a Latin square — a grid filled so that no symbol repeats in any row or column. Leonhard Euler studied such squares long ago, but it took until the 20th century for someone to add the 3×3 boxes and make the puzzle harder.',
                        'In 1979, Howard Garns, a retired architect from Indiana, combined those boxes with a number grid and created Number Place for Dell Pencil Puzzles and Word Games. He died in 1989, before seeing his puzzle become a worldwide phenomenon.',
                        'In 1984, Japanese publisher Nikoli brought Number Place to its magazine under the long name Sūji wa dokushin ni kagiru — roughly "the digits must remain single" — soon shortened to Sudoku. Maki Kaji is the name most associated with popularising the shorter title.',
                        'The real boom began in 2004. Former judge Wayne Gould encountered Sudoku in Tokyo, wrote a program to generate puzzles, and persuaded The Times of London to publish one on 12 November 2004. Within months newspapers around the world were printing Sudoku, followed by stacks of books and magazines.',
                        'In 2006, the first World Sudoku Championship took place in Lucca, Italy. Jana Tylová, a 31-year-old accountant from the Czech Republic, beat 85 competitors from 22 countries to take the title — a surprising and inspiring win.',
                    ],
                },
            },
            {
                id: 'mathematics',
                title: 'Mathematics',
                kicker: { vi: '81 ô, những con số khổng lồ và câu hỏi 17 manh mối', en: '81 cells, giant numbers, and the 17-clue question' },
                paragraphs: {
                    vi: [
                        'Nhìn qua Sudoku chỉ là 81 ô số, nhưng thật ra đây là một bài toán tổ hợp khổng lồ. Mỗi hàng, mỗi cột và mỗi khối 3×3 đều phải là một hoán vị của 1–9, tức có 9! cách sắp xếp cho mỗi đơn vị. Ràng buộc khối 3×3 khiến Sudoku khác hẳn hình vuông Latin thông thường, và cũng làm số lời giải ít đi đáng kể.',
                        'Ít đi nhưng vẫn cực kỳ lớn: năm 2006, Bertram Felgenhauer và Frazer Jarvis đếm được chính xác 6.670.903.752.021.072.936.960 bảng Sudoku hoàn chỉnh hợp lệ, tức khoảng 6,67×10²¹ bảng. Con số này nhiều hơn hẳn mọi thứ bạn có thể tưởng tượng trong một bàn cờ 9×9.',
                        'Nếu coi những bảng có thể biến đổi qua lại bằng cách đổi tên số, xoay, lật hoặc hoán vị các dải – hàng – cột là "cùng một bảng", Ed Russell và Frazer Jarvis cho thấy chỉ còn 5.472.730.538 bảng thực sự khác nhau. Nghe vẫn nhiều, nhưng đã giảm đi hàng nghìn tỷ lần so với con số ban đầu.',
                        'Câu hỏi mà nhiều người tò mò: cần ít nhất bao nhiêu manh mối để đề có lời giải duy nhất? Suốt nhiều năm người ta tin đáp án là 17, nhưng chưa ai chứng minh được không tồn tại đề 16 manh mối. Năm 2014, Gary McGuire, Bastian Tugemann và Gilles Civario đã dùng máy tính kiểm tra gần như toàn bộ không gian có thể: sau khoảng 7 triệu giờ CPU (tương đương gần 800 năm chạy liên tục), họ không tìm thấy đề 16 manh mối nào. Vậy 17 chính thức là ngưỡng tối thiểu — và cũng là một trong những câu trả lời thú vị nhất của toán học giải trí.',
                        'Thú vị hơn, ít manh mối không có nghĩa là khó hơn. Một đề 24–25 manh mối vẫn có thể khiến bạn phải dùng X-Wing hay Swordfish, trong khi đề 30 manh mối có thể giải xong chỉ bằng Hidden Single. Radek Pelánek đã tổng hợp nhiều cách đo độ khó và chỉ ra rằng mô phỏng quá trình giải của con người — từng bước logic và mức phụ thuộc giữa các bước — dự đoán thời gian giải tốt hơn hẳn việc đếm manh mối. Thậm chí Mária Ercsey-Ravasz và Zoltán Toroczkai còn ánh xạ Sudoku thành một hệ động lực hỗn loạn và tạo ra "thang Richter" cho độ khó của Sudoku.',
                        'Còn Agnes M. Herzberg và M. Ram Murty thì nối Sudoku với đa thức tô màu của đồ thị — một góc nhìn đại số rất đẹp, cho thấy đằng sau những ô số là cả một mạng kết nối toán học.',
                    ],
                    en: [
                        'At first glance Sudoku is just 81 numbered cells, but it is a huge combinatorial object. Every row, column, and 3×3 box must be a permutation of 1–9, giving 9! possible arrangements per unit. The box constraint makes Sudoku far stricter than an ordinary Latin square — and cuts the number of solutions dramatically.',
                        'Still enormous: in 2006 Bertram Felgenhauer and Frazer Jarvis computed exactly 6,670,903,752,021,072,936,960 valid completed grids, about 6.67×10²¹. That is a mind-bending number for a small 9×9 board.',
                        'If grids that can be transformed into each other by relabelling digits, rotating, reflecting, or permuting bands, rows, stacks, and columns are considered equivalent, Ed Russell and Frazer Jarvis found only 5,472,730,538 essentially different grids. Still a lot — but thousands of billions of times smaller than the raw count.',
                        'How few clues can a proper puzzle have? For years people suspected the answer was 17 but nobody could rule out a 16-clue puzzle. In 2014 Gary McGuire, Bastian Tugemann, and Gilles Civario ran an exhaustive computer search: about 7 million CPU hours (roughly 800 CPU-years) and no 16-clue puzzle turned up. So 17 is the proven minimum — one of the most satisfying answers in recreational mathematics.',
                        'Here is the twist: fewer clues do not automatically mean harder. A 24-clue puzzle can demand X-Wing or Swordfish, while a 30-clue puzzle may fall to Hidden Singles alone. Radek Pelánek surveyed difficulty metrics and showed that human-solving models — step complexity plus dependency structure — predict solving time much better than clue count. Mária Ercsey-Ravasz and Zoltán Toroczkai even mapped Sudoku to a chaotic dynamical system and proposed a Richter-style hardness scale.',
                        'Agnes M. Herzberg and M. Ram Murty connected Sudoku with graph chromatic polynomials — a beautiful algebraic angle showing how much mathematics hides behind the little boxes.',
                    ],
                },
            },
            {
                id: 'computer-science',
                title: 'Computer Science',
                kicker: { vi: 'NP-complete, Exact Cover và những con trỏ biết nhảy múa', en: 'NP-completeness, Exact Cover, and dancing pointers' },
                paragraphs: {
                    vi: [
                        'Với dân lập trình, Sudoku là bài toán ràng buộc cổ điển: 81 biến, mỗi biến nhận giá trị 1–9, cộng một loạt ràng buộc "khác nhau" trên hàng, cột và khối. Nếu tổng quát hóa bàn thành n²×n², việc quyết định đề có lời giải hay không là bài toán NP-complete. Takayuki Yato và Takahiro Seta còn chứng minh kết quả mạnh hơn vào năm 2003: bài toán tìm lời giải thứ hai (Another Solution Problem) là ASP-complete với Number Place/Sudoku, dựa trên kết quả của Charles Colbourn về hoàn thiện hình vuông Latin bị khuyết.',
                        'Nghe đáng sợ vậy thôi chứ bàn 9×9 chỉ có 81 ô cố định, nên máy tính giải một đề cụ thể gần như tức thì. Thử thách thật sự nằm ở chỗ tạo đề, đếm nghiệm và giải thích vì sao một đề lại khó. Những hướng tiếp cận quen thuộc gồm backtracking kết hợp lan truyền ràng buộc, quy hoạch ràng buộc (CSP), SAT/SMT, tìm kiếm cục bộ và Exact Cover.',
                        'Cách biểu diễn Exact Cover cho Sudoku 9×9 đẹp đến bất ngờ: 729 hàng ứng viên (9 chữ số × 81 ô) và 324 cột ràng buộc (4 nhóm × 81 ô), mỗi hàng đúng bốn số 1. Năm 2000, Donald Knuth giới thiệu Dancing Links — cài đặt Algorithm X bằng danh sách liên kết bốn chiều — biến việc chọn hàng thành thao tác "nhảy múa" các con trỏ. Trên thực tế thuật toán này giải Sudoku 9×9 cực nhanh và là nguồn cảm hứng cho rất nhiều bộ giải.',
                        'Tạo đề cũng là một bài toán thú vị: sinh một bảng đầy đủ, rồi xoá dần từng ô và dùng bộ đếm nghiệm kiểm tra đề vẫn chỉ có một lời giải. Muốn tăng độ khó thì không chỉ xoá nhiều ô hơn, mà còn phải tính xem người giải cần những kỹ thuật nào — vì thế các bài trong Sudoku Gym mới hữu ích.',
                        'Còn câu chuyện không có đề 16 manh mối của McGuire và cộng sự là một ví dụ đẹp về lập trình tối ưu: biến bài toán thành hitting set, dùng unavoidable sets để thu hẹp không gian tìm kiếm, rồi kiểm tra từng ứng viên bằng solver. Mất khoảng 7 triệu giờ CPU — hóa ra để chứng minh một câu đố "chỉ để chơi" cũng cần tới siêu máy tính.',
                    ],
                    en: [
                        'For programmers, Sudoku is a textbook constraint problem: 81 variables, values 1–9, plus all-different constraints on rows, columns, and boxes. If you generalize the board to n²×n², deciding whether a puzzle has a solution is NP-complete. Takayuki Yato and Takahiro Seta proved something stronger in 2003: the Another Solution Problem is ASP-complete for Number Place/Sudoku, building on the 1984 result by Charles Colbourn about completing partial Latin squares.',
                        'That sounds scary, but a 9×9 board has only 81 fixed cells, so a computer solves any specific puzzle almost instantly. The real challenges are generating puzzles, counting solutions, and explaining why one puzzle feels harder than another. Familiar approaches include backtracking with constraint propagation, constraint satisfaction (CSP), SAT/SMT, local search, and Exact Cover.',
                        'The Exact Cover formulation of 9×9 Sudoku is surprisingly elegant: 729 candidate rows (9 digits × 81 cells) and 324 constraint columns (4 families × 81 cells), with exactly four 1s per row. In 2000 Donald Knuth introduced Dancing Links — an implementation of Algorithm X using four-way linked lists — turning row selection into a dance of pointers. In practice it solves 9×9 Sudoku extremely fast and has inspired countless solvers.',
                        'Puzzle generation is a nice problem too: fill a complete grid, then remove cells one by one while a solution counter verifies that the puzzle still has exactly one solution. To make puzzles harder you cannot just remove more clues; you have to consider which techniques a human solver will need — which is exactly what the Sudoku Gym lessons are about.',
                        'And the no-16-clue proof by McGuire and colleagues is a beautiful optimisation story: reduce the problem to hitting sets, prune the search with unavoidable sets, and test candidates with a solver. About 7 million CPU hours went into proving a fact about a puzzle "you just play" — sometimes even fun needs a supercomputer.',
                    ],
                },
            },
            {
                id: 'variants',
                title: 'Variants',
                kicker: { vi: 'Nhiều cách chơi Sudoku khác nhau', en: 'Many ways to play Sudoku' },
                paragraphs: {
                    vi: [
                        'Bên cạnh Sudoku 9×9 cổ điển, cộng đồng còn tạo ra rất nhiều biến thể — một số đã xuất hiện tại giải vô địch thế giới 2006 như Diagonal, Irregular, Sum, Toroidal hay Odd/Even. Mỗi biến thể thay đổi luật, hình học hoặc thêm ràng buộc mới; dưới đây là những dạng phổ biến nhất.',
                    ],
                    en: [
                        'Beyond classic 9×9 Sudoku, the community has created many variants — some already appeared at the 2006 World Championship such as Diagonal, Irregular, Sum, Toroidal, and Odd/Even. Each variant changes the rules, geometry, or adds constraints; here are the most popular forms.',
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
            { year: '1783', text: { vi: 'Leonhard Euler nghiên cứu hình vuông Latin — tổ tiên toán học của Sudoku, nhưng chưa có ràng buộc ô 3×3.', en: 'Leonhard Euler studies Latin squares — the mathematical ancestor of Sudoku, without 3×3 boxes.' } },
            { year: '1979', text: { vi: 'Number Place xuất hiện trên Dell Pencil Puzzles and Word Games; thường được cho là của Howard Garns.', en: 'Number Place appears in Dell Pencil Puzzles and Word Games, usually attributed to Howard Garns.' } },
            { year: '1984', text: { vi: 'Nikoli đưa trò chơi vào Nhật với tên Sūji wa dokushin ni kagiru, sau rút gọn thành Sudoku.', en: 'Nikoli brings the puzzle to Japan as Sūji wa dokushin ni kagiru, later shortened to Sudoku.' } },
            { year: '2004', text: { vi: 'The Times (London) đăng Sudoku lần đầu ngày 12/11/2004; trò chơi lan nhanh khắp thế giới.', en: 'The Times of London publishes Sudoku on 12 November 2004; the puzzle spreads rapidly worldwide.' } },
            { year: '2006', text: { vi: 'Felgenhauer & Jarvis đếm 6,67×10²¹ bảng; Russell & Jarvis đếm 5.472.730.538 bảng khác biệt; World Sudoku Championship đầu tiên diễn ra ở Lucca, Ý.', en: 'Felgenhauer & Jarvis count 6.67×10²¹ grids; Russell & Jarvis count 5,472,730,538 essentially different grids; the first World Sudoku Championship is held in Lucca, Italy.' } },
            { year: '2012', text: { vi: 'Ercsey-Ravasz & Toroczkai liên hệ độ khó Sudoku với hành vi hỗn loạn và đề xuất thang đo kiểu Richter.', en: 'Ercsey-Ravasz & Toroczkai link Sudoku difficulty to transient chaos and propose a Richter-like hardness scale.' } },
            { year: '2014', text: { vi: 'McGuire, Tugemann & Civario chứng minh không có đề 16 manh mối; 17 là số manh mối tối thiểu.', en: 'McGuire, Tugemann & Civario prove no 16-clue Sudoku exists; 17 is the minimum number of clues.' } },
        ],
        referencesTitle: 'References',
        referencesNote: {
            vi: 'Tài liệu tham khảo — dành cho ai muốn đọc sâu hơn.',
            en: 'References — for readers who want to dig deeper.',
        },
        references: [
            { text: 'Hayes, B. (2006). Unwed Numbers. American Scientist, 94(1), 12–15.', url: 'https://www.americanscientist.org/article/unwed-numbers' },
            { text: 'Delahaye, J.-P. (2006). The Science behind Sudoku. Scientific American, 294(6), 80–87.', url: 'https://www.scientificamerican.com/article/the-science-behind-sudoku/' },
            { text: 'Smith, D. (2005, May 15). So you thought Sudoku came from the Land of the Rising Sun... The Guardian.', url: 'https://www.theguardian.com/media/2005/may/15/pressandpublishing.usnews' },
            { text: 'BBC News. (2006, March 11). Sudoku title for Czech accountant.', url: 'http://news.bbc.co.uk/1/hi/world/europe/4797540.stm' },
            { text: 'Felgenhauer, B., & Jarvis, F. (2006). Mathematics of Sudoku I. Mathematical Spectrum, 39(1), 15–22.', url: 'https://www.afjarvis.org.uk/sudoku/felgenhauer_jarvis_spec1.pdf' },
            { text: 'Russell, E., & Jarvis, F. (2006/2007). Mathematics of Sudoku II. Mathematical Spectrum, 39(2), 54–58.', url: 'https://www.afjarvis.org.uk/sudoku/russell_jarvis_spec2.pdf' },
            { text: 'McGuire, G., Tugemann, B., & Civario, G. (2014). There Is No 16-Clue Sudoku: Solving the Sudoku Minimum Number of Clues Problem via Hitting Set Enumeration. Experimental Mathematics, 23(2), 190–217.', url: 'https://doi.org/10.1080/10586458.2013.870056' },
            { text: 'Yato, T., & Seta, T. (2003). Complexity and Completeness of Finding Another Solution and Its Application to Puzzles. IEICE Transactions on Fundamentals of Electronics, Communications and Computer Sciences, E86-A(5), 1052–1060.', url: 'https://globals.ieice.org/en_transactions/fundamentals/10.1587/e86-a_5_1052/_p' },
            { text: 'Knuth, D. E. (2000). Dancing Links. arXiv:cs/0011047.', url: 'https://arxiv.org/abs/cs/0011047' },
            { text: "Rosenhouse, J., & Taalman, L. (2011). Taking Sudoku Seriously: The Math Behind the World's Most Popular Pencil Puzzle. Oxford University Press. ISBN 978-0-19-975656-8.", url: 'https://global.oup.com/academic/product/taking-sudoku-seriously-9780199756568' },
            { text: 'Pelánek, R. (2014). Difficulty Rating of Sudoku Puzzles: An Overview and Evaluation. arXiv:1403.7373.', url: 'https://arxiv.org/abs/1403.7373' },
            { text: 'Ercsey-Ravasz, M., & Toroczkai, Z. (2012). The Chaos Within Sudoku. Scientific Reports, 2, 725.', url: 'https://www.nature.com/articles/srep00725' },
            { text: 'Herzberg, A. M., & Murty, M. R. (2007). Sudoku Squares and Chromatic Polynomials. Notices of the AMS, 54(6), 708–717.', url: 'https://www.ams.org/notices/200706/tx070600708p.pdf' },
            { text: 'Colbourn, C. J. (1984). The complexity of completing partial Latin squares. Discrete Applied Mathematics, 8(1), 25–30.', url: 'https://doi.org/10.1016/0166-218X(84)90075-1' },
            { text: 'Karp, R. M. (1972). Reducibility Among Combinatorial Problems. In Complexity of Computer Computations (pp. 85–103). Plenum Press.', url: 'https://doi.org/10.1007/978-1-4684-2001-2_9' },
        ],
    };

    window.SUDOKU_ALMANAC_DATA = ALMANAC_DATA;
})();
