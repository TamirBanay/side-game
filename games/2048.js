const isCount = n => Number.isSafeInteger(n) && n >= 0
const makeGrid = (name, columns, cells) => {
  const grid = document.createElement('div')
  grid.className = 'grid ' + name
  grid.style.gridTemplateColumns = `repeat(${columns}, 1fr)`
  grid.append(...cells)
  return grid
}
const makeButton = (text, label, onclick) => {
  const button = document.createElement('button')
  button.textContent = text
  if (label) button.setAttribute('aria-label', label)
  button.onclick = onclick
  return button
}
const pickRandom = list => list[Math.floor(Math.random() * list.length)]
const shuffled = list => {
  const next = [...list]
  for (let i = next.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [next[i], next[j]] = [next[j], next[i]]
  }
  return next
}

const game2048 = (() => {
  const DIRECTIONS = [['left', '←', 'שמאלה'], ['up', '↑', 'למעלה'], ['down', '↓', 'למטה'], ['right', '→', 'ימינה']]
  const COLORS = {2:['#eee4da','#5f574f'],4:['#ede0c8','#5f574f'],8:['#f2b179','#3d2a14'],16:['#f59563','#3d1f0c'],32:['#c9441f','#fff'],64:['#a82d15','#fff'],128:['#edcf72','#4a3a08'],256:['#edcc61','#4a3a08'],512:['#e5bd3c','#403104'],1024:['#d9a92a','#332703'],2048:['#2f7d5b','#fff']}

  const spawn = cells => {
    const at = pickRandom(cells.flatMap((c, i) => c ? [] : [i]))
    return { cells: cells.with(at, Math.random() < .9 ? 2 : 4), at }
  }
  const slide = (cells, direction) => {
    const next = Array(16).fill(0), across = direction === 'left' || direction === 'right'
    const steps = direction === 'left' || direction === 'up' ? [0, 1, 2, 3] : [3, 2, 1, 0]
    let gained = 0
    for (let line = 0; line < 4; line++) {
      const at = steps.map(s => across ? line * 4 + s : s * 4 + line)
      const tiles = at.map(i => cells[i]).filter(Boolean)
      for (let i = 0, to = 0; i < tiles.length; i++) {
        let tile = tiles[i]
        if (tile === tiles[i + 1]) { tile *= 2; gained += tile; i++ }
        next[at[to++]] = tile
      }
    }
    return { cells: next, gained, moved: next.some((c, i) => c !== cells[i]) }
  }
  const play = (state, direction, set) => {
    const { cells, gained, moved } = slide(state.cells, direction)
    if (!moved) return
    const next = spawn(cells), score = state.score + gained
    set({ cells: next.cells, score, best: Math.max(state.best, score) }, { hint: next.at })
  }

  return {
    id: '2048', name: '2048', undoable: true, controlColumns: 4, nudgeAfter: 60,
    isOver: s => DIRECTIONS.every(([d]) => !slide(s.cells, d).moved),
    fresh: prev => ({ cells: spawn(spawn(Array(16).fill(0)).cells).cells, score: 0, best: prev ? prev.best : 0 }),
    valid: s => !!s && Array.isArray(s.cells) && s.cells.length === 16 && s.cells.some(Boolean) &&
      s.cells.every(n => isCount(n) && (n === 0 || (n > 1 && Number.isInteger(Math.log2(n))))) && isCount(s.score) && isCount(s.best),
    restore: (last, now) => ({ ...last, best: Math.max(last.best, now.best) }),
    stats: s => [['ניקוד', s.score], ['שיא', s.best]],
    message: s => game2048.isOver(s)
      ? 'אין יותר מהלכים. אפשר לבטל מהלך או להתחיל מחדש.' : 'חצים או גרירה. אריחים זהים מתחברים.',
    key: (s, key, set) => DIRECTIONS.some(([d]) => d === key) && (play(s, key, set), true),
    controls: (s, set) => DIRECTIONS.map(([d, arrow, label]) => makeButton(arrow, label, () => play(s, d, set))),
    draw: (s, set, added) => {
      const grid = makeGrid('g2048 swipe', 4, s.cells.map((n, i) => {
        const el = document.createElement('div')
        if (n) { el.textContent = n; [el.style.background, el.style.color] = COLORS[n] || ['#3c3a32', '#fff'] }
        if (n > 999) el.classList.add('long')
        if (i === added) el.classList.add('new')
        return el
      }))
      grid.setAttribute('role', 'img')
      grid.setAttribute('aria-label', 'לוח: ' + [0, 4, 8, 12].map(r => s.cells.slice(r, r + 4).join(' ')).join(' / '))
      let start = null
      grid.onpointerdown = e => { start = [e.clientX, e.clientY]; grid.setPointerCapture(e.pointerId) }
      grid.onpointercancel = () => { start = null }
      grid.onpointerup = e => {
        if (!start) return
        const dx = e.clientX - start[0], dy = e.clientY - start[1]
        start = null
        if (Math.max(Math.abs(dx), Math.abs(dy)) < 24) return
        play(s, Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up'), set)
      }
      return grid
    },
  }
})()
