const mines = (() => {
  const N = 9, COUNT = 10, ALL = Array.from({ length: N * N }, (_, i) => i)
  const NEAR = ALL.map(i => ALL.filter(j => j !== i &&
    Math.abs(i % N - j % N) < 2 && Math.abs(Math.floor(i / N) - Math.floor(j / N)) < 2))
  const around = (s, i) => NEAR[i].filter(j => s.mines.includes(j)).length
  const isLost = s => s.open.some((o, i) => o && s.mines.includes(i))
  const isWon = s => s.mines.length > 0 && !isLost(s) && s.open.filter(Boolean).length === N * N - COUNT

  const reveal = (s, starts) => {
    const open = [...s.open], queue = [...starts]
    while (queue.length) {
      const i = queue.pop()
      if (open[i] || s.flags[i]) continue
      open[i] = true
      if (!s.mines.includes(i) && around(s, i) === 0) queue.push(...NEAR[i])
    }
    return { ...s, open }
  }
  const flag = (s, i, set) => {
    if (!s.open[i] && !isLost(s) && !isWon(s)) set({ ...s, flags: s.flags.with(i, !s.flags[i]) })
  }
  const press = (s, i, set) => {
    if (isLost(s) || isWon(s)) return
    if (s.open[i]) {
      // An open number with all its flags placed opens the rest around it.
      const n = around(s, i)
      if (n && NEAR[i].filter(j => s.flags[j]).length === n && NEAR[i].some(j => !s.open[j] && !s.flags[j])) set(reveal(s, NEAR[i]))
      return
    }
    if (s.flagging) return flag(s, i, set)
    if (s.flags[i]) return
    // Mines are laid after the first press, so it always opens an area.
    const laid = s.mines.length ? s : { ...s, mines: shuffled(ALL.filter(j => j !== i && !NEAR[i].includes(j))).slice(0, COUNT) }
    set(reveal(laid, [i]))
  }
  const flagsOf = list => Array.isArray(list) && list.length === N * N && list.every(v => typeof v === 'boolean')

  return {
    id: 'mines', name: 'שולה מוקשים', columns: N, nudgeAfter: 15, isOver: s => isLost(s) || isWon(s),
    fresh: () => ({ mines: [], open: Array(N * N).fill(false), flags: Array(N * N).fill(false), flagging: false }),
    valid: s => !!s && Array.isArray(s.mines) && [0, COUNT].includes(s.mines.length) && s.mines.every(i => isCount(i) && i < N * N) && flagsOf(s.open) && flagsOf(s.flags),
    stats: s => [['מוקשים', COUNT - s.flags.filter(Boolean).length]],
    message: s => isLost(s) ? 'היה שם מוקש. אפשר להתחיל משחק חדש.' : isWon(s) ? 'ניקית את כל השדה!'
      : 'לחיצה פותחת. לחיצה ימנית, או F, מסמנת דגל.',
    key: (s, key, set) => {
      const i = document.activeElement?.dataset.i
      if (!['f', 'F', 'כ'].includes(key)) return false
      if (i !== undefined) flag(s, Number(i), set)
      return true
    },
    controls: (s, set) => {
      const button = makeButton('⚑ מצב סימון דגלים', '', () => set({ ...s, flagging: !s.flagging }, { quiet: true }))
      button.setAttribute('aria-pressed', s.flagging)
      return [button]
    },
    draw: (s, set) => makeGrid('mines', N, ALL.map(i => {
      const over = isLost(s), mine = s.mines.includes(i), n = s.open[i] && !mine ? around(s, i) : 0
      const shown = s.open[i] || (over && mine && !s.flags[i])
      const text = shown ? (mine ? '✹' : n || '') : s.flags[i] ? '⚑' : ''
      const state = shown ? (mine ? 'מוקש' : n || 'ריק') : s.flags[i] ? 'דגל' : 'סגור'
      const cell = makeButton(text, `שורה ${Math.floor(i / N) + 1}, עמודה ${i % N + 1}: ${state}`, () => press(s, i, set))
      cell.dataset.i = i
      cell.oncontextmenu = e => { e.preventDefault(); flag(s, i, set) }
      if (shown) cell.classList.add('open')
      if (n > 2) cell.classList.add('n3')
      if (s.open[i] && mine) cell.classList.add('boom')
      return cell
    })),
  }
})()
