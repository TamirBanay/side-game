// One line leans differently. The gap narrows each round, for ten short rounds.
const odd = (() => {
  const CELLS = 36, ROUNDS = 10
  const isDone = s => s.round > ROUNDS
  const gapOf = round => Math.round(45 * .85 ** (round - 1))
  const deal = round => ({
    round, at: Math.floor(Math.random() * CELLS), base: Math.floor(Math.random() * 180),
    gap: gapOf(round) * pickRandom([-1, 1]), wrong: -1,
  })
  const press = (s, i, set) => {
    if (!isDone(s)) set(i === s.at ? deal(s.round + 1) : { ...s, wrong: i })
  }

  return {
    id: 'odd', name: 'Odd One Out', columns: 6,
    fresh: () => deal(1),
    valid: s => !!s && Number.isInteger(s.round) && s.round >= 1 && s.round <= ROUNDS + 1 && isCount(s.at) && s.at < CELLS &&
      isCount(s.base) && s.base < 180 && Number.isInteger(s.gap) && s.gap !== 0 && Math.abs(s.gap) <= 45 && Number.isInteger(s.wrong),
    stats: s => [['Round', `${Math.min(s.round, ROUNDS)}/${ROUNDS}`]],
    message: s => isDone(s) ? 'All rounds done!' : s.wrong >= 0 ? 'Not that one. Keep looking.' : 'One line leans differently. Which one?',
    draw: (s, set) => makeGrid('odd', 6, Array.from({ length: CELLS }, (_, i) => {
      const angle = (s.base + (i === s.at && !isDone(s) ? s.gap : 0) + 180) % 180
      const cell = makeButton('', `Line at ${angle} degrees`, () => press(s, i, set)), line = document.createElement('i')
      line.style.transform = `rotate(${angle}deg)`
      cell.append(line)
      cell.dataset.i = i
      if (i === s.wrong) cell.classList.add('wrong')
      return cell
    })),
  }
})()
