# Master Sudoku

## Introduction

When people think of Sudoku, they usually picture a 9×9 grid. At that size, a simple backtracking solver is fast enough — it can solve a 9×9 board in roughly 100 ms. But what happens when the grid grows to 16×16 or 25×25? Backtracking slows down dramatically: about 10 seconds for 16×16 and more than a minute for 25×25.

In this article, I will present a much faster approach using **Dancing Links (DLX)**. Before diving into DLX, we need to understand two closely related concepts: the **Exact Cover** problem and **Dancing Links**.

## Exact Cover Problem

### Problem Statement

- A set $X$ of elements that must be covered.
- A family of subsets $S = \{S_1, S_2, \dots, S_k\}$, where each $S_i \subseteq X$.

**Goal**: Find an exact cover $S^* \subseteq S$ satisfying:

1. **Disjointness**: every pair of sets in $S^*$ is disjoint:
   $$\forall S_i, S_j \in S^*\ (i \neq j):\ S_i \cap S_j = \emptyset$$
2. **Full coverage**: the union of all sets in $S^*$ equals $X$:
   $$\bigcup_{S_i \in S^*} S_i = X$$

In other words, every element $x \in X$ appears **exactly once** in $S^*$.

### Necessary Conditions

- **Coverage condition**: the union of all subsets must equal the original set. If not, the problem has no solution because some element cannot be covered:
  $$\bigcup_{S_i \in S} S_i = X$$
- **Empty set**: if $\emptyset \in S$, it can be removed from consideration because it does not affect the cover.

### Example

- Set $X = \{1, 2, 3, 4, 5, 6, 7\}$
- Family $S = \{A, B, C, D, E, F\}$ where:
  - $A = \{1, 4, 7\}$
  - $B = \{1, 4\}$
  - $C = \{4, 5, 7\}$
  - $D = \{3, 5, 6\}$
  - $E = \{2, 3, 6, 7\}$
  - $F = \{2, 7\}$

$S^* = \{B, D, F\}$ is the unique solution because:

- $B \cap D = \emptyset$, $B \cap F = \emptyset$, $D \cap F = \emptyset$
- $B \cup D \cup F = \{1, 4\} \cup \{3, 5, 6\} \cup \{2, 7\} = X$

### Incidence Matrix

The problem can be represented as a binary matrix where:

- **Rows** correspond to subsets in $S$.
- **Columns** correspond to elements in $X$.
- **Values**:
  - `1` if the subset contains the element.
  - `0` otherwise.

**Example**: for $X = \{1, 2, 3, 4, 5, 6, 7\}$ and $S = \{A, B, C, D, E, F\}$, the incidence matrix is:

|   | 1 | 2 | 3 | 4 | 5 | 6 | 7 |
|---|---|---|---|---|---|---|---|
| **A** | 1 | 0 | 0 | 1 | 0 | 0 | 1 |
| **B** | 1 | 0 | 0 | 1 | 0 | 0 | 0 |
| **C** | 0 | 0 | 0 | 1 | 1 | 0 | 1 |
| **D** | 0 | 0 | 1 | 0 | 1 | 1 | 0 |
| **E** | 0 | 1 | 1 | 0 | 0 | 1 | 1 |
| **F** | 0 | 1 | 0 | 0 | 0 | 0 | 1 |

Selecting rows $B$, $D$, and $F$ gives exactly one `1` in every column, which is an exact cover.

## Sudoku as an Exact Cover Problem

We will start with a 9×9 board and then generalize the idea to larger boards.

### Overview

A 9×9 Sudoku has the following constraints:

- Each row contains the digits 1–9 without repetition.
- Each column contains the digits 1–9 without repetition.
- Each 3×3 subgrid contains the digits 1–9 without repetition.

These constraints can be modeled as an Exact Cover problem by representing each constraint as an element that must be covered and each valid placement as a subset.

### Modeling

There are 4 groups of constraints (a total of $81 \times 4 = 324$ elements):

- Every cell $(i, j)$ must be filled with exactly one digit from 1 to 9.
- Row $i$ must contain each digit from 1 to 9.
- Column $j$ must contain each digit from 1 to 9.
- Each 3×3 box must contain each digit from 1 to 9.

Each candidate placement of digit $k$ in cell $(i, j)$ corresponds to a subset of 4 constraints:

$$
S_{(i,j,k)} = \{(p_{i,j}), (r_i, k), (c_j, k), (b_m, k)\}
$$

**Example**: placing digit $5$ in cell $(2, 3)$ gives the subset:

$$
\{(p_{2,3}), (r_2, 5), (c_3, 5), (b_1, 5)\}
$$

### Incidence Matrix

The Sudoku problem becomes a large binary matrix with:

- **729 rows**: one for each possible placement (9 digits × 9 rows × 9 columns).
- **324 columns**: 4 constraint types × 81 cells each.

Each row contains exactly 4 ones:

- Cell $(i, j)$ is filled.
- Row $i$ contains digit $k$.
- Column $j$ contains digit $k$.
- The 3×3 box contains digit $k$.

**Example**:

| Choice | p₁₁ | r₁₁ | c₁₁ | b₁₁ | ... | p₂₃ | r₂₅ | c₃₅ | b₁₅ | ... |
|---|---|---|---|---|---|---|---|---|---|---|
| **Place 1 at (1, 1)** | 1 | 1 | 1 | 1 | ... | 0 | 0 | 0 | 0 | ... |
| **Place 5 at (2, 3)** | 0 | 0 | 0 | 0 | ... | 1 | 1 | 1 | 1 | ... |

The puzzle has a solution if and only if we can select rows so that every column contains exactly one `1`.

**Observation**: the matrix is very sparse — each row has only 4 ones out of 324 columns.

## Dancing Links (DLX)

DLX (Dancing Links with Algorithm X) is an efficient algorithm for solving Exact Cover problems, including Sudoku, Pentominoes, and many others.

### Structure

DLX represents the 0–1 matrix using a four-way linked structure (`left`, `right`, `up`, `down`):

![DLX structure](image.png)

- **Node**:
  - Each node has 4 links: `left`, `right`, `up`, `down`.
  - Each node belongs to a column header.
  - Column headers additionally store `size` (the number of nodes in the column).
- **Main structure**:
  - The root header links to all column headers.
  - Each column header represents a constraint to be satisfied.
  - Each node represents a `1` entry in the matrix.

### Algorithm

The DLX search works as follows:

- Choose the column with the fewest ones.
- If no columns remain, a solution has been found.
- For each row containing a `1` in the chosen column:
  - Add the row to the solution.
  - Cover all conflicting columns and rows (remove all columns that share a `1` with the chosen row).
  - Recursively solve the subproblem.
  - If it succeeds, return the solution.
  - Otherwise, uncover the removed columns and backtrack.

## Repository Contents

| File | Description |
|---|---|
| `index.html` | Browser Sudoku game interface |
| `styles.css` | Game styling, themes, and animations |
| `script.js` | Game logic, unique puzzle generator, notes, hints, timer, and persistence |
| `DLX.py` | Exact Cover / Dancing Links solver for 16×16 Sudoku |
| `gen.py` | 16×16 Sudoku puzzle generator |
| `chall.txt` | Sample 16×16 puzzle input |
| `sol.txt` | Solution for `chall.txt` |
| `image.png` | Illustration of the DLX structure |

### Running the Python Solver

```bash
python gen.py   # generate a new 16x16 puzzle into chall.txt
python DLX.py   # solve chall.txt and write the answer to sol.txt
```

Both scripts require `numpy`.

### Web Game Features

- 6 difficulty levels with uniquely solvable puzzles
- Light / dark themes
- Pencil notes mode
- Undo, erase, hints, pause, and solution reveal
- Keyboard controls
- Timer, score, mistakes, progress, and personal best times
- Automatic save and restore of the current game

## References

- Donald E. Knuth, *Dancing Links* — https://arxiv.org/abs/cs/0011047
- Exact Cover — https://en.wikipedia.org/wiki/Exact_cover
- Algorithm X — https://en.wikipedia.org/wiki/Algorithm_X
- Dancing Links — https://en.wikipedia.org/wiki/Dancing_Links
- Sudoku — https://en.wikipedia.org/wiki/Sudoku
- Mathematics of Sudoku — https://en.wikipedia.org/wiki/Mathematics_of_Sudoku
- Sudoku solving algorithms — https://en.wikipedia.org/wiki/Sudoku_solving_algorithms
- Sudoku.com — https://sudoku.com/
- NYT Sudoku — https://www.nytimes.com/puzzles/sudoku
- Sudoku Coach — https://sudoku.coach/
