// A Schulte table: finding the numbers in order keeps the eyes on the board.
const order = (() => {
  const LAST = 25
  const isDone = s => s.next > LAST
  const press = (s, i, set) => {
    if (isDone(s)) return
    if (s.cells[i] === s.next) set({ ...s, next: s.next + 1, wrong: -1 })
    else if (s.cells[i] > s.next) set({ ...s, misses: s.misses + 1, wrong: i })
  }

  return {
    id: 'order', name: 'לפי הסדר', columns: 5,
    fresh: () => ({ cells: shuffled(Array.from({ length: LAST }, (_, i) => i + 1)), next: 1, misses: 0, wrong: -1 }),
    valid: s => !!s && Array.isArray(s.cells) && s.cells.length === LAST && Array.from({ length: LAST }, (_, i) => i + 1).every(n => s.cells.includes(n)) &&
      Number.isInteger(s.next) && s.next >= 1 && s.next <= LAST + 1 && isCount(s.misses) && Number.isInteger(s.wrong),
    stats: s => [['הבא', isDone(s) ? '✓' : s.next], ['טעויות', s.misses]],
    message: s => isDone(s) ? 'מצאת את כל המספרים!' : 'לוחצים על המספרים מ-1 עד 25, לפי הסדר.',
    draw: (s, set) => makeGrid('order', 5, s.cells.map((n, i) => {
      const cell = makeButton(n, '', () => press(s, i, set))
      cell.dataset.i = i
      if (i === s.wrong) cell.classList.add('wrong')
      return cell
    })),
  }
})()
