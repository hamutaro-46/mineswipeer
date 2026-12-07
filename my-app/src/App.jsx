import { useState } from "react";
import "./App.css";

const ROWS = 9;
const COLS = 9;

// 盤面のデータを作る関数（2次元配列）
function createBoard(rows, cols) {
  return Array.from({ length: rows }, (_, row) =>
    Array.from({ length: cols }, (_, col) => ({
      row,
      col,
      isMine: false,    // 地雷か（第2回で使う）
      count: 0,         // 周りの地雷の数（第3回で使う）
      isOpen: false,    // 開いているか（第4回で使う）
      isFlagged: false, // 旗が立っているか（第6回で使う）
    }))
  );
}

// 1マス分の部品
function Cell({ cell, onClick }) {
  return (
    <button
      className="cell"
      onClick={() => onClick(cell.row, cell.col)}
    />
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