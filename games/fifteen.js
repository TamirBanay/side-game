const fifteen = (() => {
  const GOAL = [...Array.from({ length: 15 }, (_, i) => i + 1), 0]
  const isDone = s => s.cells.every((n, i) => n === GOAL[i])
  // Slides every tile between the pressed one and the gap.
  const slide = (cells, i) => {
    const gap = cells.indexOf(0)
    const inRow = Math.floor(i / 4) === Math.floor(gap / 4), inColumn = i % 4 === gap % 4
    if (i === gap || (!inRow && !inColumn)) return null
    const step = (inRow ? 1 : 4) * Math.sign(i - gap), next = [...cells]
    for (let at = gap; at !== i; at += step) next[at] = next[at + step]
    next[i] = 0
    return next
  }
  const press = (s, i, set) => {
    const cells = !isDone(s) && slide(s.cells, i)
    if (cells) set({ ...s, cells, moves: s.moves + 1 })
  }
  // An arrow moves a tile that way, into the gap.
  const from = (cells, direction) => {
    const gap = cells.indexOf(0), x = gap % 4, y = Math.floor(gap / 4)
    if (direction === 'left') return x < 3 ? gap + 1 : -1
    if (direction === 'right') return x > 0 ? gap - 1 : -1
    if (direction === 'up') return y < 3 ? gap + 4 : -1
    return y > 0 ? gap - 4 : -1
  }

  return {
    id: 'fifteen', name: 'פאזל 15', undoable: true, nudgeAfter: 50, isOver: isDone,
    // Shuffled by legal moves alone, so it can always be solved.
    fresh: () => {
      let cells = GOAL
      do for (let k = 0; k < 300; k++) cells = slide(cells, Math.floor(Math.random() * 16)) || cells
      while (isDone({ cells }))
      return { cells, moves: 0 }
    },
    valid: s => !!s && Array.isArray(s.cells) && s.cells.length === 16 && GOAL.every(n => s.cells.includes(n)) && isCount(s.moves),
    stats: s => [['מהלכים', s.moves]],
    message: s => isDone(s) ? `סידרת הכול ב-${s.moves} מהלכים!` : 'מסדרים מ-1 עד 15. לחיצה או חצים מזיזים לתא הריק.',
    key: (s, key, set) => {
      if (!['left', 'right', 'up', 'down'].includes(key)) return false
      const i = from(s.cells, key)
      if (i >= 0) press(s, i, set)
      return true
    },
    draw: (s, set) => makeGrid('fifteen', 4, s.cells.map((n, i) => {
      if (!n) { const gap = document.createElement('div'); gap.className = 'gap'; return gap }
      const tile = makeButton(n, '', () => press(s, i, set))
      tile.dataset.i = i
      return tile
    })),
  }
})()
