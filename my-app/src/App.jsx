import { useState } from "react";
import "./App.css";

const ROWS = 9;
const COLS = 9;
const MINES = 10; // ★ 地雷の数

// ★ 地雷をランダムに置く関数
function placeMines(board, mineCount) {
  let placed = 0; // 置いた地雷の数（let は中身を変えられる箱）

  while (placed < mineCount) {
    const r = Math.floor(Math.random() * ROWS); // ランダムな行
    const c = Math.floor(Math.random() * COLS); // ランダムな列

    if (!board[r][c].isMine) {   // まだ地雷がないマスなら
      board[r][c].isMine = true; // 地雷を置く
      placed++;                  // 置いた数を1増やす
    }
    // もう地雷があるマスだったら、何もせずにもう一度選び直す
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

  placeMines(board, MINES); // ★ 盤面ができたら地雷を置く

  return board;
}

function Cell({ cell, onClick }) {
  return (
    <button
      className="cell"
      onClick={() => onClick(cell.row, cell.col)}
    >
      {cell.isMine ? "💣" : ""} {/* ★ 確認用：地雷を表示 */}
    </button>
  );
}

export default function App() {
  const [board] = useState(() => createBoard(ROWS, COLS));

  function handleClick(row, col) {
    console.log(`クリック: ${row}行 ${col}列`);
  }

  return (
    <div className="app">
      <h1>マインスイーパー</h1>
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