export const ROWS = 9;
export const COLS = 9;
export const MINES = 10;

const DIRS = [
    [-1, -1],[-1, 0],[-1, 1],
    [0, -1],         [0, 1],
    [1, -1],[1, 0],[1, 1]
]

function inBounds(board, r, c){
    return r >= 0 && r < board.length && c >= 0 && c < board[0].length;
}

// 盤面を作る
export function createBoard(rows, cols, mines) {
  // 1. 空の盤面
  const board = Array.from({ length: rows }, () =>
    Array.from({ length: cols }, () => ({
      isMine: false, isOpen: false, isFlagged: false, adjacent: 0,
    }))
  );

  let placed = 0;
  while (placed < mines) {
    const r = Math.floor(Math.random() * rows);
    const c = Math.floor(Math.random() * cols);
    if (!board[r][c].isMine){
        board[r][c].isMine = true;
        placed++;
    }
  }

  for (let r = 0; r < rows; r++){
    for(let c = 0; c < cols; c++){
        board[r][c].adjacent = DIRS.filter(([dr, dc]) =>
            inBounds(board, r + dr, c + dc) && board[r + dr][c + dc].isMine).length;
    }
  }
  return board;
}

// 盤面をコピーする（理由は第4回で説明）
function cloneBoard(board) {
    return board.map(row => row.map(cell => ({ ...cell })));
}