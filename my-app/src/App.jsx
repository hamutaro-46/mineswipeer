import { useCallback, useEffect, useState } from 'react'
import './App.css'

const LEVELS = {
  easy: { label: 'はじまりの森', rows: 9, cols: 9, mines: 10 },
  normal: { label: 'まよいの洞窟', rows: 16, cols: 16, mines: 40 },
  hard: { label: '魔王の城', rows: 16, cols: 30, mines: 99 },
}

const MAX_HP = 3

function createBoard(rows, cols) {
  return Array.from({ length: rows * cols }, () => ({
    mine: false,
    open: false,
    flag: false,
    count: 0,
  }))
}

function neighbors(i, rows, cols) {
  const r = Math.floor(i / cols)
  const c = i % cols
  const result = []
  for (let dr = -1; dr <= 1; dr++) {
    for (let dc = -1; dc <= 1; dc++) {
      if (dr === 0 && dc === 0) continue
      const nr = r + dr
      const nc = c + dc
      if (nr >= 0 && nr < rows && nc >= 0 && nc < cols) result.push(nr * cols + nc)
    }
  }
  return result
}

// 最初のマスとその周囲には魔物を置かない
function placeMines(board, safe, rows, cols, mines) {
  const banned = new Set([safe, ...neighbors(safe, rows, cols)])
  const candidates = board.map((_, i) => i).filter((i) => !banned.has(i))
  for (let k = 0; k < mines && candidates.length; k++) {
    const j = Math.floor(Math.random() * candidates.length)
    board[candidates[j]].mine = true
    candidates.splice(j, 1)
  }
  board.forEach((cell, i) => {
    cell.count = neighbors(i, rows, cols).filter((n) => board[n].mine).length
  })
}

function flood(board, start, rows, cols) {
  const stack = [start]
  while (stack.length) {
    const i = stack.pop()
    const cell = board[i]
    if (cell.open || cell.flag) continue
    cell.open = true
    if (cell.count === 0 && !cell.mine) {
      neighbors(i, rows, cols).forEach((n) => {
        if (!board[n].open) stack.push(n)
      })
    }
  }
}

function App() {
  const [levelKey, setLevelKey] = useState('easy')
  const level = LEVELS[levelKey]
  const [board, setBoard] = useState(() => createBoard(level.rows, level.cols))
  const [status, setStatus] = useState('ready') // ready | playing | won | lost
  const [hp, setHp] = useState(MAX_HP)
  const [time, setTime] = useState(0)
  const [message, setMessage] = useState('ダンジョンに足をふみいれた。\nマスをしらべて 魔物をさけよ！')

  const reset = useCallback((key = levelKey) => {
    const lv = LEVELS[key]
    setLevelKey(key)
    setBoard(createBoard(lv.rows, lv.cols))
    setStatus('ready')
    setHp(MAX_HP)
    setTime(0)
    setMessage(`${lv.label} に たどりついた。\n魔物が ${lv.mines}ひき ひそんでいる…！`)
  }, [levelKey])

  useEffect(() => {
    if (status !== 'playing') return
    const id = setInterval(() => setTime((t) => Math.min(t + 1, 999)), 1000)
    return () => clearInterval(id)
  }, [status])

  const flags = board.filter((c) => c.flag).length
  const finished = status === 'won' || status === 'lost'

  const checkWin = (next) =>
    next.every((c) => c.mine || c.open)

  const reveal = (i) => {
    if (finished) return
    const cell = board[i]
    if (cell.flag) return

    const next = board.map((c) => ({ ...c }))
    const { rows, cols, mines } = level

    if (status === 'ready') {
      placeMines(next, i, rows, cols, mines)
      setStatus('playing')
    }

    // 開いた数字マスをクリック → 周囲の旗が数字と一致していれば周りを一気に開く
    const targets = cell.open
      ? (() => {
          const around = neighbors(i, rows, cols)
          const flagged = around.filter((n) => next[n].flag).length
          return flagged === cell.count ? around.filter((n) => !next[n].open && !next[n].flag) : []
        })()
      : [i]

    if (targets.length === 0) return

    let damage = 0
    targets.forEach((t) => {
      if (next[t].mine) {
        next[t].open = true
        next[t].flag = true // 見つけた魔物は旗扱いにして続行
        damage++
      } else {
        flood(next, t, rows, cols)
      }
    })

    const newHp = Math.max(hp - damage, 0)
    setHp(newHp)

    if (newHp === 0) {
      next.forEach((c) => {
        if (c.mine) c.open = true
      })
      setBoard(next)
      setStatus('lost')
      setMessage('ゆうしゃは ちからつきた…。\nもういちど ちょうせんしますか？')
      return
    }

    setBoard(next)
    if (checkWin(next)) {
      setStatus('won')
      setMessage(`すべての魔物を みやぶった！\n${time}びょうで ダンジョンを とうはした！`)
    } else if (damage > 0) {
      setMessage(`魔物が あらわれた！\nゆうしゃは ${damage}ポイントの ダメージを うけた！`)
    } else if (targets.length === 1 && next[i].count === 0) {
      setMessage('あたりは しずかだ…。\nみちが ひらけた！')
    }
  }

  const toggleFlag = (e, i) => {
    e.preventDefault()
    if (finished || board[i].open) return
    const next = board.map((c, idx) => (idx === i ? { ...c, flag: !c.flag } : c))
    setBoard(next)
    setMessage(next[i].flag ? 'ここに 魔物の けはいを かんじる…。\n旗を たてた。' : '旗を ひっこぬいた。')
  }

  const cellContent = (c) => {
    if (c.open && c.mine) return '👾'
    if (c.flag) return '🚩'
    if (c.open && c.count > 0) return c.count
    return ''
  }

  return (
    <main className="game">
      <h1 className="title">
        <span className="title-sub">〜 魔物さがしの伝説 〜</span>
        MINE QUEST
      </h1>

      <section className="window status-window">
        <div className="stat">
          <span className="stat-label">HP</span>
          <span className="hearts" aria-label={`HP ${hp} / ${MAX_HP}`}>
            {Array.from({ length: MAX_HP }, (_, k) => (
              <span key={k} className={k < hp ? 'heart' : 'heart empty'}>♥</span>
            ))}
          </span>
        </div>
        <div className="stat">
          <span className="stat-label">のこり魔物</span>
          <span className="stat-value">{level.mines - flags}</span>
        </div>
        <div className="stat">
          <span className="stat-label">じかん</span>
          <span className="stat-value">{String(time).padStart(3, '0')}</span>
        </div>
      </section>

      <nav className="window command-window" aria-label="ダンジョン選択">
        {Object.entries(LEVELS).map(([key, lv]) => (
          <button
            key={key}
            type="button"
            className={`command ${key === levelKey ? 'selected' : ''}`}
            onClick={() => reset(key)}
          >
            {lv.label}
          </button>
        ))}
        <button type="button" className="command" onClick={() => reset()}>
          やりなおす
        </button>
      </nav>

      <div className="board-wrap window">
        <div
          className={`board ${status}`}
          style={{ gridTemplateColumns: `repeat(${level.cols}, var(--cell))` }}
          onContextMenu={(e) => e.preventDefault()}
        >
          {board.map((c, i) => (
            <button
              key={i}
              type="button"
              className={[
                'cell',
                c.open && 'open',
                c.open && c.mine && 'mine',
                c.flag && !c.open && 'flag',
                c.open && !c.mine && c.count > 0 && `n${c.count}`,
              ]
                .filter(Boolean)
                .join(' ')}
              onClick={() => reveal(i)}
              onContextMenu={(e) => toggleFlag(e, i)}
              aria-label={`マス ${Math.floor(i / level.cols) + 1}-${(i % level.cols) + 1}`}
            >
              {cellContent(c)}
            </button>
          ))}
        </div>
      </div>

      <section className="window message-window" aria-live="polite">
        <p className="message">{message}</p>
        {finished && (
          <button type="button" className="command next" onClick={() => reset()}>
            ▶ {status === 'won' ? 'つぎの ぼうけんへ' : 'コンティニュー'}
          </button>
        )}
      </section>

      <p className="help">左クリック：しらべる ／ 右クリック：旗をたてる ／ 数字マスをクリック：まわりを一気にしらべる</p>
    </main>
  )
}

export default App
