const sudoku = (() => {
  const CLUES = 36
  const ALL = Array.from({ length: 81 }, (_, i) => i)
  const box = i => Math.floor(i / 27) * 3 + Math.floor(i % 9 / 3)
  const PEERS = ALL.map(i => ALL.filter(j => j !== i &&
    (i % 9 === j % 9 || Math.floor(i / 9) === Math.floor(j / 9) || box(i) === box(j))))
  const options = (cells, i) => {
    const used = new Set(PEERS[i].map(j => cells[j]))
    return [1, 2, 3, 4, 5, 6, 7, 8, 9].filter(n => !used.has(n))
  }

  // Fills the tightest cell first. Returns up to `limit` solutions.
  const solve = (cells, limit, found = []) => {
    let at = -1, best = null
    for (const i of ALL) {
      if (cells[i]) continue
      const can = options(cells, i)
      if (!best || can.length < best.length) { at = i; best = can }
      if (can.length < 2) break
    }
    if (at < 0) { found.push([...cells]); return found }
    for (const n of shuffled(best)) {
      cells[at] = n
      solve(cells, limit, found)
      cells[at] = 0
      if (found.length >= limit) break
    }
    return found
  }
  const generate = () => {
    const given = [...solve(Array(81).fill(0), 1)[0]]
    let clues = 81
    for (const i of shuffled(ALL)) {
      if (clues === CLUES) break
      const n = given[i]
      given[i] = 0
      if (solve([...given], 2).length === 1) clues--
      else given[i] = n
    }
    return given
  }

  const isBad = (cells, i) => cells[i] !== 0 && PEERS[i].some(j => cells[j] === cells[i])
  const isDone = cells => cells.every((n, i) => n !== 0 && !isBad(cells, i))
  const enter = (s, n, set) => {
    if (s.given[s.pick] || isDone(s.cells)) return
    if (s.noting && n) {
      if (s.cells[s.pick]) return
      return set({ ...s, notes: s.notes.with(s.pick, s.notes[s.pick] ^ (1 << n)) })
    }
    const value = s.cells[s.pick] === n ? 0 : n
    if (!value && !s.cells[s.pick] && !s.notes[s.pick]) return
    // A placed number leaves the notes of the cells it rules it out of.
    const notes = s.notes.map((bits, i) => i === s.pick ? 0 : value && PEERS[s.pick].includes(i) ? bits & ~(1 << value) : bits)
    set({ ...s, cells: s.cells.with(s.pick, value), notes })
  }
  const STEPS = { left: -1, right: 1, up: -9, down: 9 }
  const digits = list => Array.isArray(list) && list.length === 81 && list.every(n => isCount(n) && n < 10)

  return {
    id: 'sudoku', name: 'סודוקו', undoable: true, controlColumns: 6, nudgeAfter: 12, isOver: s => isDone(s.cells),
    fresh: () => {
      const given = generate()
      return { given, cells: given, notes: Array(81).fill(0), pick: given.indexOf(0), noting: false }
    },
    valid: s => !!s && digits(s.given) && digits(s.cells) && s.given.every((n, i) => !n || n === s.cells[i]) &&
      Array.isArray(s.notes) && s.notes.length === 81 && s.notes.every(n => isCount(n) && n < 1024) && isCount(s.pick) && s.pick < 81,
    restore: (last, now) => last.given.join() === now.given.join() ? { ...last, noting: now.noting } : last,
    picked: s => s.pick,
    stats: s => [['נשארו', s.cells.filter(n => !n).length]],
    message: s => isDone(s.cells) ? 'פתרת את הסודוקו!' : s.cells.some((_, i) => isBad(s.cells, i))
      ? 'יש מספר שחוזר באותה שורה, עמודה או ריבוע.' : 'בוחרים תא ומקלידים מספר.',
    key: (s, key, set) => {
      if (STEPS[key]) {
        const row = Math.floor(s.pick / 9), to = s.pick + STEPS[key]
        if (to >= 0 && to < 81 && (key === 'up' || key === 'down' || Math.floor(to / 9) === row)) set({ ...s, pick: to }, { quiet: true })
        return true
      }
      if (/^[1-9]$/.test(key)) return enter(s, Number(key), set), true
      if (key === 'Backspace' || key === 'Delete' || key === '0') return enter(s, 0, set), true
      return false
    },
    controls: (s, set) => {
      const notes = makeButton('הערות', '', () => set({ ...s, noting: !s.noting }, { quiet: true }))
      notes.setAttribute('aria-pressed', s.noting)
      notes.style.gridColumn = 'span 2'
      return [...[1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => makeButton(n, '', () => enter(s, n, set))),
        makeButton('⌫', 'מחיקה', () => enter(s, 0, set)), notes]
    },
    draw: (s, set) => makeGrid('sudoku', 9, s.cells.map((n, i) => {
      const cell = makeButton(n || '', `שורה ${Math.floor(i / 9) + 1}, עמודה ${i % 9 + 1}: ${n || 'ריק'}`, () => set({ ...s, pick: i }, { quiet: true }))
      cell.dataset.i = i
      if (!n && s.notes[i]) {
        const small = document.createElement('small')
        small.textContent = [1, 4, 7].map(r => [r, r + 1, r + 2].map(d => s.notes[i] & (1 << d) ? d : '\u2007').join('')).join('\n')
        cell.append(small)
      }
      if (s.given[i]) cell.classList.add('given')
      if (i === s.pick) cell.classList.add('pick')
      else if (PEERS[s.pick].includes(i)) cell.classList.add('peer')
      if (n && i !== s.pick && n === s.cells[s.pick]) cell.classList.add('same')
      if (isBad(s.cells, i)) cell.classList.add('bad')
      if (i % 9 === 2 || i % 9 === 5) cell.classList.add('right')
      if (Math.floor(i / 9) === 2 || Math.floor(i / 9) === 5) cell.classList.add('bottom')
      return cell
    })),
  }
})()
