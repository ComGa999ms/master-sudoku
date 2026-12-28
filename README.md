# Master Sudoku

A browser-based **9×9 Sudoku** app with a clean Sudoku.com-inspired interface, bilingual Vietnamese/English content, a **Sudoku Gym** for learning solving techniques, and a **Sudoku Almanac** covering the history, mathematics, computer science, and variants of the puzzle.

## Overview

The app has three sections:

- **Play** — a complete 9×9 Sudoku game with uniquely solvable puzzles, notes, hints, timer, scoring, and progress saving.
- **Sudoku Gym** — 16 guides and solving techniques grouped into Basic, Intermediate, and Advanced, each with an illustrative 9×9 board, how it works, how to spot it, practical notes, and a practice button.
- **Sudoku Almanac** — cited notes on Sudoku history, mathematics, computer science, variants, a timeline, and a formal reference list.

## Gameplay Features

- Six difficulty levels: Easy, Medium, Hard, Expert, Master, Insane.
- Puzzle generator checks uniqueness with an MRV/bitmask solution counter.
- Pencil notes (candidates), automatic peer-note cleanup, undo, erase, hints, pause, and reveal solution.
- Score, mistake limit (3), personal best times per difficulty, progress bar, and remaining count per digit.
- Automatic save/restore of the current game in `localStorage`.
- Light and dark themes, persisted between visits.
- Keyboard support and responsive mobile layout.
- Bilingual interface with a **VI / EN** switch; section headings stay in English while body content translates.

## Sudoku Gym

Techniques are graded into three tiers:

| Level | Techniques |
|---|---|
| **Basic** | How to Play, Naked Single, Hidden Single, Cross-Hatching, Pencil Marks |
| **Intermediate** | Naked Pair, Hidden Pair, Naked Triple, Pointing Pair & Triple, Box-Line Reduction (Claiming) |
| **Advanced** | X-Wing, Swordfish, XY-Wing, XYZ-Wing, Simple Coloring, Unique Rectangle |

Every card includes:

- Level badge and short description.
- Mini 9×9 diagram highlighting the pattern, candidates, and eliminations.
- **How it works**, **How to spot**, and **Notes** sections.
- A **Practice** button that starts a new game at a matching difficulty.

## Sudoku Almanac

The Almanac is a bilingual reference page with inline numeric citations:

- **Origins** — Latin squares, Number Place, Nikoli, Wayne Gould, and the global Sudoku boom.
- **Mathematics** — counting valid grids, symmetry classes, the 17-clue minimum proof, and difficulty metrics.
- **Computer Science** — NP-completeness, ASP-completeness, Exact Cover, Dancing Links, and puzzle generation.
- **Variants** — a list of popular rule and geometry variants such as Mini, X-Sudoku, Killer, Jigsaw, Odd-Even, Greater Than, Consecutive, Arrow, Thermo, XV, Anti-Knight, Anti-King, Windoku, Samurai, Wordoku, and Non-Consecutive.
- **Timeline** — key milestones from 1783 to 2014.
- **References** — journal papers, books, and press articles (no ordinary website links).

Quick facts highlighted in the page:

- 81 cells on a 9×9 board.
- 6,670,903,752,021,072,936,960 valid completed grids (≈ 6.67 × 10²¹).
- 5,472,730,538 essentially different grids up to symmetry.
- 17 minimum clues for a unique solution; no 16-clue puzzle exists.
- 729 candidate rows × 324 constraint columns in the 9×9 Exact Cover matrix.

## Project Structure

```
.
├── index.html                  # App shell: header, Play / Gym / Almanac views, modal, canvas
├── assets/
│   ├── css/
│   │   └── main.css            # Theme, layout, game board, Gym, and Almanac styles
│   └── js/
│       ├── i18n.js             # Bilingual UI strings (VI / EN)
│       ├── data/
│       │   ├── gym.js          # Gym cards, options, and 9×9 diagrams
│       │   └── almanac.js      # Almanac facts, sections, variants, timeline, references
│       ├── solver.js           # 9×9 solution generator and uniqueness counter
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

1. Hayes, B. (2006). Unwed Numbers. *American Scientist*, 94(1), 12–15. DOI: 10.1511/2006.57.12.
2. Delahaye, J.-P. (2006). The Science behind Sudoku. *Scientific American*, 294(6), 80–87. DOI: 10.1038/scientificamerican0606-80.
3. Smith, D. (2005, May 15). So you thought Sudoku came from the Land of the Rising Sun... *The Guardian*.
4. BBC News. (2006, March 11). Sudoku title for Czech accountant.
5. Felgenhauer, B., & Jarvis, F. (2006). Mathematics of Sudoku I. *Mathematical Spectrum*, 39(1), 15–22.
6. Russell, E., & Jarvis, F. (2006/2007). Mathematics of Sudoku II. *Mathematical Spectrum*, 39(2), 54–58.
7. McGuire, G., Tugemann, B., & Civario, G. (2014). There Is No 16-Clue Sudoku: Solving the Sudoku Minimum Number of Clues Problem via Hitting Set Enumeration. *Experimental Mathematics*, 23(2), 190–217. DOI: 10.1080/10586458.2013.870056.
8. Yato, T., & Seta, T. (2003). Complexity and Completeness of Finding Another Solution and Its Application to Puzzles. *IEICE Transactions on Fundamentals of Electronics, Communications and Computer Sciences*, E86-A(5), 1052–1060.
9. Knuth, D. E. (2000). Dancing Links. arXiv:cs/0011047.
10. Rosenhouse, J., & Taalman, L. (2011). *Taking Sudoku Seriously: The Math Behind the World's Most Popular Pencil Puzzle*. Oxford University Press. ISBN 978-0-19-975656-8.
11. Pelánek, R. (2014). Difficulty Rating of Sudoku Puzzles: An Overview and Evaluation. arXiv:1403.7373. DOI: 10.48550/arXiv.1403.7373.
12. Ercsey-Ravasz, M., & Toroczkai, Z. (2012). The Chaos Within Sudoku. *Scientific Reports*, 2, 725. DOI: 10.1038/srep00725.
13. Herzberg, A. M., & Murty, M. R. (2007). Sudoku Squares and Chromatic Polynomials. *Notices of the AMS*, 54(6), 708–717.
14. Colbourn, C. J. (1984). The complexity of completing partial Latin squares. *Discrete Applied Mathematics*, 8(1), 25–30. DOI: 10.1016/0166-218X(84)90075-1.
15. Karp, R. M. (1972). Reducibility Among Combinatorial Problems. In *Complexity of Computer Computations* (pp. 85–103). Plenum Press.
