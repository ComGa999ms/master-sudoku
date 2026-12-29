# Master Sudoku

A browser-based **9×9 Sudoku** app with a clean Sudoku.com-inspired interface, bilingual Vietnamese/English content, a **Sudoku Gym** for learning solving techniques, and a **Sudoku Almanac** covering the history, mathematics, computer science, and variants of the puzzle.

## Overview

The app has four sections:

- **Play** — a complete 9×9 Sudoku game with uniquely solvable puzzles, notes, hints, timer, scoring, and progress saving.
- **Sudoku Gym** — 16 interactive lessons grouped into Basic, Intermediate, and Advanced. Each lesson places theory on one side and a dynamically generated practice scenario on the other, with unlimited progressive hints and saved progress.
- **Sudoku Almanac** — a blog-style reference covering Sudoku history, mathematics, computer science, variants, a timeline, and linked sources for further reading.
- **Donate** — MoMo and Vietcombank QR codes for supporting the project, a music reward note, and contact links for Facebook, Instagram, and GitHub.

## Gameplay Features

- Six difficulty levels: Easy, Medium, Hard, Expert, Master, Insane.
- Puzzle generator checks uniqueness with an MRV/bitmask solution counter.
- Pencil notes (candidates), automatic peer-note cleanup, undo, erase, pause, and reveal solution.
- **3-step hint walkthrough in Play**: each hint opens a panel that explains the reasoning in three stages with board highlights (unit/peers, blockers/candidates, final answer preview), and only fills the cell when you press the final button. Gym hints remain unlimited and progressive.
- Score, mistake limit (3), personal best times per difficulty, progress bar, and remaining count per digit.
- Automatic save/restore of the current game in `localStorage`.
- Light and dark themes, persisted between visits.
- Optional synthesized sound effects (Web Audio) with a speaker toggle next to the theme switch; the on/off choice is saved between visits.
- Keyboard support and responsive mobile layout.
- Bilingual interface with a **VI / EN** switch; section headings stay in English while body content translates.
- Animated connected-particle background canvas (`assets/js/background.js`) that adapts to light/dark themes and pointer movement, plus soft hover, ripple, difficulty-select, correct-cell, and completed-section animations.

## Sudoku Gym

Lessons are graded into three tiers:

| Level | Techniques |
|---|---|
| **Basic** | How to Play, Naked Single, Hidden Single, Cross-Hatching, Pencil Marks |
| **Intermediate** | Naked Pair, Hidden Pair, Naked Triple, Pointing Pair & Triple, Box-Line Reduction (Claiming) |
| **Advanced** | X-Wing, Swordfish, XY-Wing, XYZ-Wing, Simple Coloring, Unique Rectangle |

Gym features:

- **Roadmap** at the top to choose a learning track (Basic, Intermediate, or Advanced). The lesson bar below shows only lessons from the selected track, and the choice is saved between visits.
- **Glossary** explaining recurring terms (Unit, Peer, Candidate, Notes, Elimination, Strong/Weak Link, Pivot & Pincer, Fish & Wing, Given/Clue).
- Horizontal lesson bar with no scrolling needed — lessons wrap cleanly and **Previous / Next** moves through the active track while preserving the page scroll position.
- **Theory panel** with an illustrative 9×9 diagram, **How it works**, **How to spot**, and **Notes**.
- **Horizontal lesson bar** across the top for jumping between all 16 lessons, with completion progress and checkmarks.
- **Guided Play panel** (large frame on the right) with a freshly generated 9×9 scenario for every lesson (randomized digits, positions, and board symmetries). Select a cell and enter digits with the on-screen 1–9 number pad or keyboard (`1`–`9`, `Backspace`/`Delete` to erase), just like the Play mode; feedback appears only after a number is entered, so selecting a cell never counts as a wrong answer. **New scenario** regenerates unlimited practice.
- **Unlimited progressive hints**: the Hint button reveals one teaching hint at a time, then the full explanation; there is no hint counter in the Gym.
- **Previous lesson** / **Next lesson** controls and a primary **Next lesson** button after solving, so learners can move continuously from one lesson to the next without leaving the Gym.

## Sudoku Almanac

The Almanac is written as an engaging blog page:

- **Origins** — Latin squares, Number Place, Nikoli, Wayne Gould, and the global Sudoku boom.
- **Mathematics** — counting valid grids, symmetry classes, the 17-clue minimum proof, and difficulty metrics.
- **Computer Science** — NP-completeness, ASP-completeness, Exact Cover, Dancing Links, and puzzle generation.
- **Variants** — Mini, X-Sudoku, Killer, Jigsaw, Odd-Even, Greater Than, Consecutive, Arrow, Thermo, XV, Anti-Knight, Anti-King, Windoku, Samurai, Wordoku, and Non-Consecutive.
- **Timeline** — key milestones from 1783 to 2014.
- **References** — clickable links to journal papers, books, and press articles for readers who want to dig deeper.

## Project Structure

```
.
├── index.html                  # App shell: header, Play / Gym / Almanac / Donate views, modal, canvas
├── assets/
│   ├── css/
│   │   └── main.css            # Theme, layout, game board, Gym, Almanac, and Donate styles
│   ├── img/
│   │   ├── momo-qr.jpg         # MoMo donation QR code
│   │   └── vietcombank-qr.jpg  # Vietcombank donation QR code
│   └── js/
│       ├── i18n.js             # Bilingual UI strings (VI / EN)
│       ├── data/
│       │   ├── gym.js          # Lessons, glossary, and 9×9 theory diagrams
│       │   └── almanac.js      # Blog sections, variants, timeline, and linked references
│       ├── solver.js           # 9×9 solution generator and uniqueness counter
│       ├── hint-engine.js      # 3-step reasoning walkthrough for Play hints
│       ├── gym-generator.js    # Randomized scenario generator for every Gym lesson
│       ├── background.js       # Theme-aware particle-network background canvas
│       ├── sound.js            # Synthesized sound effects and mute preference
│       └── app.js              # Game logic, i18n switching, views, Gym/Almanac rendering
├── archive/                    # Legacy experiments kept for reference; not loaded by the app
└── README.md
```

## Running Locally

No build step is required. Open `index.html` directly in a browser, or serve the folder locally:

```bash
python -m http.server 8000
```

Then visit `http://localhost:8000/`.

## Keyboard Controls

| Key | Action |
|---|---|
| `1`–`9` | Fill the selected cell |
| `Backspace` / `Delete` / `0` | Erase the selected cell |
| Arrow keys | Move selection |
| `N` | Toggle Notes mode |
| `H` | Use a hint |
| `P` | Pause / resume |
| `Ctrl+Z` / `Cmd+Z` | Undo |
| `Esc` | Close modal or clear selection |

## References

1. Hayes, B. (2006). [Unwed Numbers](https://www.americanscientist.org/article/unwed-numbers). *American Scientist*, 94(1), 12–15.
2. Delahaye, J.-P. (2006). [The Science behind Sudoku](https://www.scientificamerican.com/article/the-science-behind-sudoku/). *Scientific American*, 294(6), 80–87.
3. Smith, D. (2005, May 15). [So you thought Sudoku came from the Land of the Rising Sun...](https://www.theguardian.com/media/2005/may/15/pressandpublishing.usnews) *The Guardian*.
4. BBC News. (2006, March 11). [Sudoku title for Czech accountant](http://news.bbc.co.uk/1/hi/world/europe/4797540.stm).
5. Felgenhauer, B., & Jarvis, F. (2006). [Mathematics of Sudoku I](https://www.afjarvis.org.uk/sudoku/felgenhauer_jarvis_spec1.pdf). *Mathematical Spectrum*, 39(1), 15–22.
6. Russell, E., & Jarvis, F. (2006/2007). [Mathematics of Sudoku II](https://www.afjarvis.org.uk/sudoku/russell_jarvis_spec2.pdf). *Mathematical Spectrum*, 39(2), 54–58.
7. McGuire, G., Tugemann, B., & Civario, G. (2014). [There Is No 16-Clue Sudoku: Solving the Sudoku Minimum Number of Clues Problem via Hitting Set Enumeration](https://doi.org/10.1080/10586458.2013.870056). *Experimental Mathematics*, 23(2), 190–217.
8. Yato, T., & Seta, T. (2003). [Complexity and Completeness of Finding Another Solution and Its Application to Puzzles](https://globals.ieice.org/en_transactions/fundamentals/10.1587/e86-a_5_1052/_p). *IEICE Transactions on Fundamentals of Electronics, Communications and Computer Sciences*, E86-A(5), 1052–1060.
9. Knuth, D. E. (2000). [Dancing Links](https://arxiv.org/abs/cs/0011047). arXiv:cs/0011047.
10. Rosenhouse, J., & Taalman, L. (2011). [Taking Sudoku Seriously: The Math Behind the World's Most Popular Pencil Puzzle](https://global.oup.com/academic/product/taking-sudoku-seriously-9780199756568). Oxford University Press. ISBN 978-0-19-975656-8.
11. Pelánek, R. (2014). [Difficulty Rating of Sudoku Puzzles: An Overview and Evaluation](https://arxiv.org/abs/1403.7373). arXiv:1403.7373.
12. Ercsey-Ravasz, M., & Toroczkai, Z. (2012). [The Chaos Within Sudoku](https://www.nature.com/articles/srep00725). *Scientific Reports*, 2, 725.
13. Herzberg, A. M., & Murty, M. R. (2007). [Sudoku Squares and Chromatic Polynomials](https://www.ams.org/notices/200706/tx070600708p.pdf). *Notices of the AMS*, 54(6), 708–717.
14. Colbourn, C. J. (1984). [The complexity of completing partial Latin squares](https://doi.org/10.1016/0166-218X(84)90075-1). *Discrete Applied Mathematics*, 8(1), 25–30.
15. Karp, R. M. (1972). [Reducibility Among Combinatorial Problems](https://doi.org/10.1007/978-1-4684-2001-2_9). In *Complexity of Computer Computations* (pp. 85–103). Plenum Press.
