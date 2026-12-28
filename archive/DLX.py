import numpy as np


class DLXNode:
    def __init__(self, col_idx=None, row=None, col=None, num=None):
        # DLX node with left/right/up/down links and a pointer to its column
        self.L = self.R = self.U = self.D = self.C = self
        self.S = 0  # Number of nodes in the column
        self.col_idx = col_idx  # Column index
        self.row = row  # Sudoku row
        self.col = col  # Sudoku column
        self.num = num  # Filled digit


class DLXSolver:
    def __init__(self, cols):
        # Initialize the DLX matrix with a given number of columns
        self.root = DLXNode()  # Root node
        self.columns = [DLXNode(i) for i in range(cols)]  # Column headers
        self.solution = []  # Stores the current solution

        # Link the column headers together
        prev = self.root
        for col in self.columns:
            col.L = prev
            prev.R = col
            prev = col
        prev.R = self.root
        self.root.L = prev

    def cover(self, col):
        # Remove column col from the matrix
        col.R.L = col.L
        col.L.R = col.R
        i = col.D
        while i != col:
            j = i.R
            while j != i:
                j.D.U = j.U
                j.U.D = j.D
                j.C.S -= 1
                j = j.R
            i = i.D

    def uncover(self, col):
        # Restore column col in the matrix
        i = col.U
        while i != col:
            j = i.L
            while j != i:
                j.C.S += 1
                j.D.U = j
                j.U.D = j
                j = j.L
            i = i.U
        col.R.L = col
        col.L.R = col

    def add_row(self, row_indices, row_info):
        # Add one row to the DLX matrix
        if not row_indices:
            return
        nodes = []
        r, c, num = row_info
        for col_idx in sorted(row_indices):
            col = self.columns[col_idx]
            node = DLXNode(col_idx, r, c, num)
            node.C = col
            col.S += 1
            node.U = col.U
            node.D = col
            col.U.D = node
            col.U = node
            if nodes:
                node.L = nodes[-1]
                node.R = nodes[-1].R
                nodes[-1].R.L = node
                nodes[-1].R = node
            else:
                node.L = node.R = node
            nodes.append(node)

    def search(self):
        # Recursive search for a solution
        if self.root.R == self.root:  # Solution found
            return True

        # Choose the column with the fewest nodes
        col = self.root.R
        min_size = col.S
        current = col.R
        while current != self.root:
            if current.S < min_size:
                col = current
                min_size = current.S
            current = current.R

        if min_size == 0:  # No solution
            return False

        self.cover(col)
        row_node = col.D
        while row_node != col:
            self.solution.append(row_node)
            right_node = row_node.R
            while right_node != row_node:
                self.cover(right_node.C)
                right_node = right_node.R

            if self.search():
                return True

            # Backtrack
            self.solution.pop()
            left_node = row_node.L
            while left_node != row_node:
                self.uncover(left_node.C)
                left_node = left_node.L
            row_node = row_node.D

        self.uncover(col)
        return False


def sudoku_to_exact_cover(grid):
    # Convert a Sudoku grid into an Exact Cover problem
    n = 16
    box_size = 4
    cover_matrix = []

    for r in range(n):
        for c in range(n):
            if grid[r][c] == 0:  # Empty cell
                for num in range(1, n + 1):
                    # Compute constraint columns
                    box = (r // box_size) * box_size + (c // box_size)
                    row_col = r * n + c
                    row_num = n * n + r * n + (num - 1)
                    col_num = 2 * n * n + c * n + (num - 1)
                    box_num = 3 * n * n + box * n + (num - 1)
                    cover_matrix.append(([row_col, row_num, col_num, box_num], (r, c, num)))
            else:  # Filled cell
                num = grid[r][c]
                box = (r // box_size) * box_size + (c // box_size)
                row_col = r * n + c
                row_num = n * n + r * n + (num - 1)
                col_num = 2 * n * n + c * n + (num - 1)
                box_num = 3 * n * n + box * n + (num - 1)
                cover_matrix.append(([row_col, row_num, col_num, box_num], (r, c, num)))
    return cover_matrix


def solve_sudoku(grid):
    # Solve the puzzle using DLX
    n = 16
    cover_matrix = sudoku_to_exact_cover(grid)
    solver = DLXSolver(4 * n * n)  # Four constraint families

    for row, row_info in cover_matrix:
        solver.add_row(row, row_info)

    if solver.search():
        solution_grid = np.copy(grid)
        for node in solver.solution:
            r, c, num = node.row, node.col, node.num
            solution_grid[r][c] = num
        return True, solution_grid
    return False, grid


def print_sudoku(grid):
    # Print the puzzle in a readable format
    h_line = "+" + ("-" * 6 + "+") * 8
    for i in range(16):
        if i % 4 == 0:
            print(h_line)
        row_str = "| "
        for j in range(16):
            if j % 4 == 0 and j != 0:
                row_str += "| "
            val = grid[i][j]
            row_str += f"{val:2d} " if val != 0 else " . "
        row_str += "|"
        print(row_str)
    print(h_line)


def read_sudoku_from_file(filename="chall.txt"):
    # Read a puzzle from a text file
    grid = np.zeros((16, 16), dtype=int)
    try:
        with open(filename, "r") as f:
            for i, line in enumerate(f):
                values = line.strip().split()
                if len(values) != 16:
                    raise ValueError(f"Line {i + 1} does not contain 16 values")
                for j, val in enumerate(values):
                    grid[i][j] = int(val)
                if i >= 15:
                    break
        return grid
    except FileNotFoundError:
        print(f"File not found: {filename}")
        return None
    except Exception as exc:
        print(f"Error reading file: {exc}")
        return None


def write_sudoku_to_file(grid, filename="sol.txt"):
    try:
        with open(filename, "w") as f:
            for i in range(16):
                row = [str(grid[i][j]) for j in range(16)]
                f.write(" ".join(row) + "\n")
        print(f"Wrote solution to {filename}")
    except Exception as exc:
        print(f"Error writing file: {exc}")


if __name__ == "__main__":
    grid = read_sudoku_from_file()
    if grid is not None:
        print("Input Sudoku:")
        print_sudoku(grid)
        solved, solution = solve_sudoku(grid)
        if solved:
            print("\nSolution:")
            print_sudoku(solution)
            write_sudoku_to_file(solution)
        else:
            print("\nNo solution found")
