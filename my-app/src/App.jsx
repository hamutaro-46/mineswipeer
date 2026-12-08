import { useState } from "react";
import "./App.css";

const ROWS = 9;
const COLS = 9;
const MINES = 10;

function placeMines(board, mineCount) {
  let placed = 0;

  while (placed < mineCount) {
    const r = Math.floor(Math.random() * ROWS);
    const c = Math.floor(Math.random() * COLS);

    if (!board[r][c].isMine) {
      board[r][c].isMine = true;
      placed++;
    }
  }
}

function countMines(board) {
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      if (board[r][c].isMine) {
        continue;
      }

      let count = 0;
      for (let dr = -1; dr <= 1; dr++) {
        for (let dc = -1; dc <= 1; dc++) {
          const nr = r + dr;
          const nc = c + dc;
          if (nr >= 0 && nr < ROWS && nc >= 0 && nc < COLS && board[nr][nc].isMine) {
            count++;
          }
        }
      }
      board[r][c].count = count;
    }
  }
}

function createBoard(rows, cols) {
  const board = [];

  for (let r = 0; r < rows; r++) {
    const line = [];
    for (let c = 0; c < cols; c++) {
      line.push({
        row: r,
        col: c,
        isMine: false,
        count: 0,
        isOpen: false,
        isFlagged: false,
      });
    }
    board.push(line);
  }

  placeMines(board, MINES);
  countMines(board);

  return board;
}

function Cell({ cell, onClick }) {
  let text = "";
  let className = "cell";

  // ★ 開いているときだけ、中身を見せる
  if (cell.isOpen) {
    className = "cell open";

    if (cell.isMine) {
      text = "💣";
      className = "cell open mine";
    } else if (cell.count > 0) {
      text = cell.count;
    }
  }

  return (
    <button
      className={className}
      onClick={() => onClick(cell.row, cell.col)}
    >
      {text}
    </button>
  );
}

export default function App() {
  const [board, setBoard] = useState(() => createBoard(ROWS, COLS)); // ★ setBoard も使う
  const [gameOver, setGameOver] = useState(false); // ★ ゲームオーバーかどうか

  // ★ マスがクリックされたときの処理
  function handleClick(row, col) {
    // ゲームオーバーなら、何もしない
    if (gameOver) {
      return; // return = 「ここで関数を終わる」
    }

    // もう開いているマスなら、何もしない
    if (board[row][col].isOpen) {
      return;
    }

    const newBoard = structuredClone(board); // 盤面をコピー

    // 地雷を踏んだら
    if (newBoard[row][col].isMine) {
      // 全部の地雷を開いて見せる
      for (let r = 0; r < ROWS; r++) {
        for (let c = 0; c < COLS; c++) {
          if (newBoard[r][c].isMine) {
            newBoard[r][c].isOpen = true;
          }
        }
      }
      setBoard(newBoard);
      setGameOver(true);
      return;
    }

    // 地雷じゃなければ、そのマスを開く
    newBoard[row][col].isOpen = true;
    setBoard(newBoard);
  }

  return (
    <div className="app">
      <h1>マインスイーパー</h1>

      {/* ★ ゲームオーバーのときだけメッセージを出す */}
      {gameOver && <p className="message">💥 ゲームオーバー</p>}

      <div
        className="board"
        style={{ gridTemplateColumns: `repeat(${COLS}, 32px)` }}
      >
        {board.flat().map((cell) => (
          <Cell
            key={`${cell.row}-${cell.col}`}
            cell={cell}
            onClick={handleClick}
          />
        ))}
      </div>
    </div>
  );
}