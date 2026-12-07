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

// ★ 全部のマスについて、周りの地雷を数える関数
function countMines(board) {
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {

      // 自分が地雷のマスは、数えなくていいので飛ばす
      if (board[r][c].isMine) {
        continue; // continue = 「このマスは終わり、次のマスへ」
      }

      let count = 0;

      // 周りの9マス（自分を含む）を調べる
      for (let dr = -1; dr <= 1; dr++) {
        for (let dc = -1; dc <= 1; dc++) {
          const nr = r + dr; // 調べる行
          const nc = c + dc; // 調べる列

          // 盤面の中で、かつ地雷なら数える
          if (nr >= 0 && nr < ROWS && nc >= 0 && nc < COLS && board[nr][nc].isMine) {
            count++;
          }
        }
      }

      board[r][c].count = count; // 数えた結果をマスにしまう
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
  countMines(board); // ★ 地雷を置いたあとに数える

  return board;
}

function Cell({ cell, onClick }) {
  // ★ マスに表示する文字を決める
  let text = "";
  if (cell.isMine) {
    text = "💣";
  } else if (cell.count > 0) {
    text = cell.count;
  }
  // どちらでもない（地雷じゃなくて、周りに0個）なら空っぽのまま

  return (
    <button
      className="cell"
      onClick={() => onClick(cell.row, cell.col)}
    >
      {text}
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